import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  CURATED_AI_OFFERS,
  CURATED_AI_TRICKS,
  CURATED_ECOSYSTEM_TOOLS,
  OFFER_KEYWORDS,
  REGIONAL_HF_ORGS,
  RSS_NEWS_SOURCES,
  SKEPTIC_KEYWORDS,
  X_LIVE_SEARCH_TOPICS,
  YOUTUBE_CHANNELS,
} from '../config/sources.js';
import { getBenchmarksAndPricing } from './benchmarksAndPricing.js';
import {
  asArray,
  classifyAiDomains,
  cleanText,
  extractLink,
  fetchJson,
  fetchXml,
  hashCode,
  parseRssOrAtomItems,
  safeIsoDate,
} from './fetcher.js';
import { fetchArticleDigest } from './reader.js';
import { buildSummary100to200, countWords, extractKeyPoints } from './summarizer.js';
import {
  FALLBACK_MODELS,
  FALLBACK_NEWS,
  FALLBACK_TOOLS,
  FALLBACK_VIDEOS,
} from './snapshot.js';

const CACHE_SOFT_TTL_MS = 4 * 60 * 1000;
const CACHE_HARD_TTL_MS = 20 * 60 * 1000;
const FORCE_REFRESH_COOLDOWN_MS = 45 * 1000;
const SEARCH_CACHE_TTL_MS = 2 * 60 * 1000;
const MAX_SEARCH_CACHE_ENTRIES = 500;

let cachedPayload = null;
let cacheTimestamp = 0;
let lastForceRefreshAt = 0;
let inFlightRefresh = null;

const searchCache = new Map();
const inFlightSearches = new Map();
const lastGoodSourceResults = new Map();
const MAX_SOURCE_CACHE_ENTRIES = 100;
const SOURCE_DISK_CACHE_PATH = path.join(os.tmpdir(), 'aetheria-pulse-source-cache.json');

try {
  if (fs.existsSync(SOURCE_DISK_CACHE_PATH)) {
    const raw = JSON.parse(fs.readFileSync(SOURCE_DISK_CACHE_PATH, 'utf8'));
    if (raw && typeof raw === 'object') {
      for (const [key, val] of Object.entries(raw)) {
        if (val?.items?.length && val?.health) {
          lastGoodSourceResults.set(key, val);
        }
      }
    }
  }
} catch {
  // Ignore corrupted/missing tmp source cache
}

function persistSourceDiskCache() {
  try {
    const payload = {};
    for (const [k, v] of lastGoodSourceResults.entries()) {
      payload[k] = v;
    }
    fs.writeFileSync(SOURCE_DISK_CACHE_PATH, JSON.stringify(payload), 'utf8');
  } catch {
    // Non-fatal on read-only environments
  }
}

const runtimeMetrics = {
  startedAt: Date.now(),
  requestsTotal: 0,
  cacheHits: 0,
  cacheMisses: 0,
  backgroundRefreshes: 0,
  searchCacheHits: 0,
};

export function recordHttpRequest() {
  runtimeMetrics.requestsTotal += 1;
}

export function getRuntimeMetrics() {
  return {
    uptimeSeconds: Math.floor((Date.now() - runtimeMetrics.startedAt) / 1000),
    requestsTotal: runtimeMetrics.requestsTotal,
    cacheHits: runtimeMetrics.cacheHits,
    cacheMisses: runtimeMetrics.cacheMisses,
    backgroundRefreshes: runtimeMetrics.backgroundRefreshes,
    searchCacheHits: runtimeMetrics.searchCacheHits,
    searchCacheSize: searchCache.size,
    memoryRssMb: Math.round(process.memoryUsage().rss / (1024 * 1024)),
    lastSyncedAt: cachedPayload?.fetchedAt || null,
  };
}

function makeHealth(
  id,
  name,
  category,
  status,
  latencyMs,
  itemCount,
  error = null,
  note = undefined,
  region = 'global',
  regionLabel = 'Global'
) {
  return {
    id,
    name,
    category,
    region,
    regionLabel,
    status,
    latencyMs,
    itemCount,
    error,
    note,
    checkedAt: new Date().toISOString(),
  };
}

async function fetchHackerNewsStories() {
  const url =
    'https://hn.algolia.com/api/v1/search_by_date?query=AI&tags=story&hitsPerPage=35&numericFilters=points>=3';
  const { data, latencyMs } = await fetchJson(url);
  const hits = Array.isArray(data?.hits) ? data.hits : [];
  const items = hits
    .filter((h) => h.title && (h.url || h.objectID))
    .map((h) => {
      const targetUrl = h.url || `https://news.ycombinator.com/item?id=${h.objectID}`;
      return {
        id: `hn-news-${h.objectID}`,
        title: cleanText(h.title, 180),
        url: targetUrl,
        discussionUrl: `https://news.ycombinator.com/item?id=${h.objectID}`,
        summary: `${h.points ?? 0} points · ${h.num_comments ?? 0} comments on Hacker News`,
        summaryWordCount: 9,
        articleWordCount: 9,
        readMinutes: 1,
        contentFetched: false,
        source: 'Hacker News',
        sourceId: 'hn-news',
        category: 'Community Wire',
        author: h.author || 'HN',
        publishedAt: safeIsoDate(h.created_at),
        points: h.points ?? 0,
        comments: h.num_comments ?? 0,
        imageUrl: null,
        tags: classifyAiDomains(h.title),
      };
    });
  return { items, health: makeHealth('hn-news', 'Hacker News AI', 'news', 'live', latencyMs, items.length) };
}

async function fetchShowHnTools() {
  const url =
    'https://hn.algolia.com/api/v1/search_by_date?query=AI&tags=show_hn&hitsPerPage=36';
  const { data, latencyMs } = await fetchJson(url);
  const hits = Array.isArray(data?.hits) ? data.hits : [];
  const items = hits
    .filter((h) => h.title)
    .map((h) => {
      const targetUrl = h.url || `https://news.ycombinator.com/item?id=${h.objectID}`;
      return {
        id: `showhn-${h.objectID}`,
        title: cleanText(h.title.replace(/^Show HN:\s*/i, ''), 160),
        url: targetUrl,
        discussionUrl: `https://news.ycombinator.com/item?id=${h.objectID}`,
        summary:
          cleanText(h.story_text, 220) ||
          `Launched on Show HN with ${h.points ?? 0} upvotes and ${h.num_comments ?? 0} comments.`,
        source: 'Show HN',
        sourceId: 'show-hn',
        category: 'New Launch',
        author: h.author || 'Builder',
        publishedAt: safeIsoDate(h.created_at),
        metricLabel: 'Points',
        metricValue: h.points ?? 0,
        tags: classifyAiDomains(`${h.title} ${h.story_text || ''}`),
      };
    });
  return { items, health: makeHealth('show-hn', 'Show HN AI Launches', 'tools', 'live', latencyMs, items.length) };
}

async function fetchGitHubAiBucket(topic, minStars, perPage, labelId, labelName) {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const query = encodeURIComponent(`topic:${topic} pushed:>${thirtyDaysAgo} stars:>${minStars}`);
  const url = `https://api.github.com/search/repositories?q=${query}&sort=stars&order=desc&per_page=${perPage}`;
  const { data, latencyMs } = await fetchJson(url, {
    headers: { Accept: 'application/vnd.github+json' },
  });
  const repos = Array.isArray(data?.items) ? data.items : [];
  const items = repos.map((r) => ({
    id: `gh-${r.id}`,
    title: r.full_name,
    url: r.html_url,
    summary: cleanText(r.description, 220) || 'Open-source AI repository trending on GitHub.',
    source: 'GitHub',
    sourceId: 'github-ai',
    category: 'Open Source',
    author: r.owner?.login || 'GitHub',
    avatarUrl: r.owner?.avatar_url || null,
    language: r.language || 'Multi',
    publishedAt: safeIsoDate(r.pushed_at || r.updated_at),
    metricLabel: 'Stars',
    metricValue: r.stargazers_count ?? 0,
    forks: r.forks_count ?? 0,
    tags: classifyAiDomains(`${r.full_name} ${r.description || ''} ${(r.topics || []).join(' ')}`),
  }));
  return { items, health: makeHealth(labelId, labelName, 'tools', 'live', latencyMs, items.length) };
}

async function fetchHuggingFaceSpaces(sortMode, limit, healthId, healthName) {
  const url = `https://huggingface.co/api/spaces?sort=${sortMode}&limit=${limit}`;
  const { data, latencyMs } = await fetchJson(url);
  const list = Array.isArray(data) ? data : [];
  const items = list.map((s) => {
    const [org, ...rest] = (s.id || '').split('/');
    const shortName = rest.join('/') || s.id;
    return {
      id: `hf-space-${hashCode(s.id)}`,
      title: shortName,
      fullName: s.id,
      url: `https://huggingface.co/spaces/${s.id}`,
      summary: `Interactive ${s.sdk || 'AI'} Space by ${org || 'community'}${(s.tags || []).length ? ` · ${s.tags.slice(0, 4).join(', ')}` : ''}`,
      source: 'HF Spaces',
      sourceId: 'hf-spaces',
      category: 'Live App',
      author: org || 'Hugging Face',
      publishedAt: safeIsoDate(s.lastModified || s.createdAt),
      metricLabel: 'Likes',
      metricValue: s.likes ?? 0,
      sdk: s.sdk || 'app',
      tags: classifyAiDomains(`${s.id} ${(s.tags || []).join(' ')}`),
    };
  });
  return { items, health: makeHealth(healthId, healthName, 'tools', 'live', latencyMs, items.length) };
}

async function fetchHuggingFaceModels(sortMode, limit, healthId, healthName) {
  const url = `https://huggingface.co/api/models?sort=${sortMode}&limit=${limit}`;
  const { data, latencyMs } = await fetchJson(url);
  const list = Array.isArray(data) ? data : [];
  const items = list.map((m) => {
    const [org, ...rest] = (m.id || '').split('/');
    return {
      id: `hf-model-${hashCode(m.id)}`,
      name: rest.join('/') || m.id,
      fullName: m.id,
      org: org || 'community',
      pipelineTag: m.pipeline_tag || 'multimodal',
      likes: m.likes ?? 0,
      downloads: m.downloads ?? 0,
      url: `https://huggingface.co/${m.id}`,
      lastModified: safeIsoDate(m.lastModified || m.createdAt),
      tags: classifyAiDomains(`${m.id} ${m.pipeline_tag || ''} ${(m.tags || []).join(' ')}`),
    };
  });
  return { items, health: makeHealth(healthId, healthName, 'market', 'live', latencyMs, items.length) };
}

async function fetchHuggingFaceDatasets() {
  const url = 'https://huggingface.co/api/datasets?sort=trendingScore&limit=24';
  const { data, latencyMs } = await fetchJson(url);
  const list = Array.isArray(data) ? data : [];
  const items = list.map((d) => {
    const [org, ...rest] = (d.id || '').split('/');
    return {
      id: `hf-dataset-${hashCode(d.id)}`,
      name: rest.join('/') || d.id,
      fullName: d.id,
      org: org || 'community',
      likes: d.likes ?? 0,
      downloads: d.downloads ?? 0,
      url: `https://huggingface.co/datasets/${d.id}`,
      lastModified: safeIsoDate(d.lastModified || d.createdAt),
      tags: classifyAiDomains(`${d.id} ${(d.tags || []).join(' ')}`),
    };
  });
  return {
    items,
    health: makeHealth('hf-datasets', 'HF Trending Datasets', 'datasets', 'live', latencyMs, items.length),
  };
}

async function fetchHuggingFaceDailyPapers() {
  const url = 'https://huggingface.co/api/daily_papers';
  const { data, latencyMs } = await fetchJson(url);
  const list = Array.isArray(data) ? data.slice(0, 16) : [];
  const items = list.map((entry) => {
    const p = entry.paper || entry;
    const paperId = p.id || '';
    const fullAbstract = cleanText(p.summary, 4500);
    const title = cleanText(p.title, 180);
    const summary = buildSummary100to200([fullAbstract], { title, minWords: 100, maxWords: 200 });
    const summaryWordCount = countWords(summary);
    const articleWordCount = Math.max(countWords(fullAbstract), summaryWordCount);
    return {
      id: `hf-paper-${paperId || hashCode(p.title || '')}`,
      title,
      url: paperId ? `https://huggingface.co/papers/${paperId}` : 'https://huggingface.co/papers',
      summary,
      summaryWordCount,
      contentText: fullAbstract.slice(0, 2200),
      articleWordCount,
      keyPoints: articleWordCount >= 40 ? extractKeyPoints(fullAbstract || summary, 3, title) : [],
      readMinutes: Math.max(1, Math.ceil(articleWordCount / 220)),
      contentFetched: articleWordCount >= 100,
      source: 'HF Daily Papers',
      sourceId: 'hf-papers',
      category: 'Research Papers',
      author: (p.authors || []).slice(0, 2).map((a) => a.name).join(', ') || 'AI Researchers',
      publishedAt: safeIsoDate(entry.publishedAt || p.publishedAt),
      upvotes: p.upvotes ?? 0,
      imageUrl: entry.thumbnail || null,
      tags: classifyAiDomains(`${p.title || ''} ${fullAbstract}`),
    };
  });
  return { items, health: makeHealth('hf-papers', 'HF Daily Papers', 'news', 'live', latencyMs, items.length) };
}

async function fetchDevToTag(tag, perPage, healthId, healthName) {
  const url = `https://dev.to/api/articles?tag=${tag}&per_page=${perPage}`;
  const { data, latencyMs } = await fetchJson(url);
  const list = Array.isArray(data) ? data : [];
  const items = list.map((a) => {
    const desc = cleanText(a.description, 1500);
    return {
      id: `devto-${a.id}`,
      title: cleanText(a.title, 170),
      url: a.url,
      summary: desc,
      summaryWordCount: countWords(desc),
      contentText: desc,
      articleWordCount: countWords(desc),
      readMinutes: Math.max(1, Number(a.reading_time_minutes) || 2),
      contentFetched: false,
      source: 'Dev.to AI',
      sourceId: 'devto-ai',
      category: 'Builder Guide',
      author: a.user?.name || a.user?.username || 'Dev.to',
      publishedAt: safeIsoDate(a.published_at),
      metricLabel: 'Reactions',
      metricValue: a.positive_reactions_count ?? 0,
      avatarUrl: a.user?.profile_image_90 || a.user?.profile_image || null,
      imageUrl: a.cover_image || a.social_image || null,
      tags: classifyAiDomains(`${a.title} ${a.description || ''} ${(a.tag_list || []).join(' ')}`),
    };
  });
  return { items, health: makeHealth(healthId, healthName, 'tools', 'live', latencyMs, items.length) };
}

async function fetchArxivPapers() {
  const url =
    'https://export.arxiv.org/api/query?search_query=cat:cs.AI+OR+cat:cs.CL+OR+cat:cs.LG&sortBy=submittedDate&sortOrder=descending&max_results=16';
  const { parsed, latencyMs } = await fetchXml(url);
  const entries = asArray(parsed?.feed?.entry);
  const items = entries
    .map((e) => {
      const title = cleanText(e.title, 180);
      const link = extractLink(e.link) || cleanText(e.id, 300);
      const authors = asArray(e.author)
        .slice(0, 2)
        .map((a) => a?.name)
        .filter(Boolean)
        .join(', ');
      const fullAbstract = cleanText(e.summary, 4500);
      const summary = buildSummary100to200([fullAbstract], { title, minWords: 100, maxWords: 200 });
      const summaryWordCount = countWords(summary);
      const articleWordCount = Math.max(countWords(fullAbstract), summaryWordCount);
      return {
        id: `arxiv-${hashCode(link)}`,
        title,
        url: link,
        summary,
        summaryWordCount,
        contentText: fullAbstract.slice(0, 2200),
        articleWordCount,
        keyPoints: articleWordCount >= 40 ? extractKeyPoints(fullAbstract || summary, 3, title) : [],
        readMinutes: Math.max(1, Math.ceil(articleWordCount / 220)),
        contentFetched: articleWordCount >= 100,
        source: 'arXiv AI',
        sourceId: 'arxiv-ai',
        category: 'Research Papers',
        author: authors || 'arXiv Authors',
        publishedAt: safeIsoDate(e.published || e.updated),
        imageUrl: null,
        tags: classifyAiDomains(`${title} ${fullAbstract}`),
      };
    })
    .filter((item) => item.title && item.url);

  return { items, health: makeHealth('arxiv-ai', 'arXiv AI / ML', 'news', 'live', latencyMs, items.length) };
}

const NON_ENGLISH_SCRIPT_RE = /[\p{Script=Han}\p{Script=Hangul}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Cyrillic}\p{Script=Arabic}\p{Script=Devanagari}\p{Script=Thai}]/u;

const STRICT_AI_TOPIC_RE =
  /\b(ai|artificial intelligence|llm|llms|large language model|language model|gpt-?\d*|chatgpt|claude|opus|sonnet|haiku|gemini|gemma|deepseek|qwen|glm-?\d*|zhipu|kimi|moonshot|minimax|doubao|bytedance seed|hunyuan|hyperclova|exaone|upstage|solar pro|solar mini|kakao kanana|kanana-?\d|sakana ai|tsuzumi|mistral|codestral|devstral|magistral|pixtral|kyutai|aleph alpha|silo ai|flux model|black forest labs|sarvam|krutrim|bharatgen|ai4bharat|indiaai|llama|nemotron|grok|xai|openai|anthropic|deepmind|hugging ?face|neural net\w*|transformer|diffusion model|machine learning|deep learning|reinforcement learning|rlhf|benchmark|swe-bench|mmlu|gpqa|arc-agi|livecodebench|terminal-bench|aider|leaderboard|lmarena|chatbot arena|humanity's last exam|evals?|inference|fine-tun\w*|open-weight|open weight|gguf|quantiz\w*|rag|retrieval-augmented|mcp|model context protocol|agentic|ai agent|agents|copilot|cursor|devin|gpu|gpus|tpu|npu|nvidia|cuda|ascend|tsmc|rebellions|furiosa\w*|tokens?|reasoning model|hallucinat\w*|alignment|ai safety|red[- ]team\w*|ai act|jamba|ai21|taide|sea-lion|falcon llm|jais|kling ai|sora|veo|runway|midjourney|whisper|tts|text-to-speech|speech-to-text|multimodal|vlm|vision-language|robotics|foundation model|frontier model|generative ai|genai|mlops|aiops|pytorch|vllm|ollama|langchain|llamaindex|embeddings?|vector db|vector database|ai chip|ai startup|ai lab|ai model|ai tool|ai coding|ai search|ai video|ai image|ai voice)\b/i;

function isEnglishOnlyText(text = '') {
  if (!text) return true;
  return !NON_ENGLISH_SCRIPT_RE.test(text);
}

function isStrictAiNews(item) {
  const hay = `${item?.title || ''} ${item?.summary || ''}`;
  if (!isEnglishOnlyText(item?.title || '')) return false;
  if (!isEnglishOnlyText((item?.summary || '').slice(0, 600))) return false;
  // Research paper feeds are already strictly AI/CS categories
  if (item?.sourceId === 'arxiv-ai' || item?.sourceId === 'hf-papers') return true;
  return STRICT_AI_TOPIC_RE.test(hay);
}

async function fetchRssSource(sourceMeta) {
  const timeoutMs = IS_SERVERLESS ? 4200 : 7500;
  const { parsed, latencyMs } = await fetchXml(sourceMeta.url, timeoutMs);
  const rawItems = parseRssOrAtomItems(parsed, sourceMeta).slice(0, 24);
  // Strict English-only AND strict AI-only filtering (never fall back to off-topic/non-English items)
  const items = rawItems.filter((item) => isStrictAiNews(item));
  const finalItems = items.slice(0, 10);
  return {
    items: finalItems,
    health: makeHealth(
      sourceMeta.id,
      sourceMeta.name,
      'news',
      'live',
      latencyMs,
      finalItems.length,
      null,
      finalItems.length === 0 ? '0 English AI matches today' : undefined,
      sourceMeta.region || 'global',
      sourceMeta.regionLabel || 'Global'
    ),
  };
}

async function fetchRegionalHfOrg(orgMeta) {
  const url = `https://huggingface.co/api/models?author=${encodeURIComponent(orgMeta.org)}&sort=lastModified&limit=5`;
  const { data, latencyMs } = await fetchJson(url, {}, IS_SERVERLESS ? 4000 : 7000);
  const list = Array.isArray(data) ? data : [];
  const items = list.map((m) => {
    const [org, ...rest] = String(m.id || '').split('/');
    const shortName = rest.join('/') || m.id;
    return {
      id: `hf-org-${hashCode(m.id)}`,
      name: shortName,
      fullName: m.id,
      org: org || orgMeta.org,
      labLabel: orgMeta.label,
      region: orgMeta.region,
      regionLabel: orgMeta.regionLabel,
      pipelineTag: m.pipeline_tag || 'multimodal',
      likes: m.likes ?? 0,
      downloads: m.downloads ?? 0,
      url: `https://huggingface.co/${m.id}`,
      lastModified: safeIsoDate(m.lastModified || m.createdAt),
      tags: classifyAiDomains(`${m.id} ${m.pipeline_tag || ''} ${(m.tags || []).join(' ')}`),
    };
  });
  return {
    items,
    health: makeHealth(
      `hf-org-${orgMeta.org}`,
      `HF Lab: ${orgMeta.label}`,
      'models',
      'live',
      latencyMs,
      items.length,
      null,
      undefined,
      orgMeta.region,
      orgMeta.regionLabel
    ),
  };
}

async function fetchLobstersAi() {
  const url = 'https://lobste.rs/t/ai.rss';
  const { parsed, latencyMs } = await fetchXml(url);
  const items = parseRssOrAtomItems(parsed, {
    id: 'lobsters-ai',
    name: 'Lobste.rs AI',
    category: 'Engineering Pulse',
  }).slice(0, 16);
  return {
    items,
    health: makeHealth('lobsters-ai', 'Lobste.rs AI', 'community', 'live', latencyMs, items.length),
  };
}

async function fetchYouTubeChannel(channel) {
  const url = `https://www.youtube.com/feeds/videos.xml?channel_id=${channel.id}`;
  const { parsed, latencyMs } = await fetchXml(url);
  const entries = asArray(parsed?.feed?.entry).slice(0, 6);
  const videos = entries
    .map((entry) => {
      const videoId = cleanText(entry['yt:videoId'], 60);
      const title = cleanText(entry.title, 160);
      const watchUrl = extractLink(entry.link) || (videoId ? `https://www.youtube.com/watch?v=${videoId}` : '');
      const mediaGroup = entry['media:group'] || {};
      const thumbnail =
        mediaGroup['media:thumbnail']?.['@_url'] ||
        (videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : '');
      const description = cleanText(mediaGroup['media:description'], 240);
      const viewsRaw = mediaGroup['media:community']?.['media:statistics']?.['@_views'];
      const views = Number(viewsRaw) || 0;
      const likesRaw = mediaGroup['media:community']?.['media:starRating']?.['@_count'];
      const likes = Number(likesRaw) || 0;

      const isShort =
        watchUrl.includes('/shorts/') ||
        /(#short|shorts|in 100 seconds|60 seconds|in 2 minutes|quick)/i.test(`${title} ${description}`);
      const isExplainer =
        Boolean(channel.isExplainer) ||
        channel.id === 'UCbfYPyITQ-7l4upoX8nvctg' ||
        channel.id === 'UCsBjURrPoezykLs9EqgamOA' ||
        channel.id === 'UCXUPKJO5MZQN11PqgIvyuvQ' ||
        /(visual|animat|explain|how .* works|100 seconds|two minute|neural|attention|transformer|intuitive)/i.test(
          `${title} ${description}`
        );

      return {
        id: `yt-${videoId || hashCode(title)}`,
        videoId,
        title,
        channelName: channel.name,
        channelId: channel.id,
        channelHandle: channel.handle,
        channelFocus: channel.focus,
        accent: channel.accent,
        url: watchUrl,
        thumbnail,
        publishedAt: safeIsoDate(entry.published || entry.updated),
        views,
        likes,
        isShort,
        isExplainer,
        summary: description || `${channel.name} — ${channel.focus}`,
        tags: classifyAiDomains(`${title} ${description}`),
      };
    })
    .filter((v) => v.title && v.videoId);

  return {
    items: videos,
    health: makeHealth(`yt-${channel.id}`, `YouTube: ${channel.name}`, 'videos', 'live', latencyMs, videos.length),
  };
}

function deduplicateByKey(items, keyFn) {
  const seen = new Set();
  const out = [];
  for (const item of items) {
    const key = keyFn(item);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

function buildSectorPulse(allItems) {
  const counts = {
    Agents: 0,
    LLMs: 0,
    Coding: 0,
    Multimodal: 0,
    'Voice & Audio': 0,
    'Open Source': 0,
    'Market & VC': 0,
    Research: 0,
  };

  for (const item of allItems) {
    for (const tag of item.tags || []) {
      if (tag in counts) counts[tag] += 1;
    }
  }

  const total = Object.values(counts).reduce((sum, n) => sum + n, 0) || 1;
  return Object.entries(counts)
    .map(([sector, count]) => ({
      sector,
      count,
      sharePct: Math.max(4, Math.round((count / total) * 100)),
    }))
    .sort((a, b) => b.count - a.count);
}

function extractLiveOffers(candidates) {
  const matched = [];
  const seenUrls = new Set();
  const seenTitles = new Set();

  for (const item of candidates) {
    const text = `${item.title} ${item.summary}`.toLowerCase();
    const matchedKeywords = OFFER_KEYWORDS.filter((kw) => text.includes(kw));
    if (matchedKeywords.length === 0) continue;
    const urlKey = item.url || item.title;
    const titleKey = (item.title || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    if (seenUrls.has(urlKey) || (titleKey && seenTitles.has(titleKey))) continue;
    seenUrls.add(urlKey);
    if (titleKey) seenTitles.add(titleKey);

    matched.push({
      id: `live-offer-${hashCode(urlKey)}`,
      title: item.title,
      provider: item.source,
      offerType: 'Live Community Find',
      perk: item.summary || `Matched live AI signal: ${matchedKeywords.slice(0, 3).join(', ')}`,
      badge: matchedKeywords[0].toUpperCase(),
      url: item.url,
      discussionUrl: item.discussionUrl || null,
      publishedAt: item.publishedAt,
      tags: item.tags || ['AI Deal'],
      kind: 'live-scanned',
      matchedKeywords: matchedKeywords.slice(0, 3),
    });
  }

  return matched.slice(0, 20);
}

function classifySkepticLens(text) {
  if (/(evad|oversight|safety|align|exploit|risk|warn)/i.test(text)) return 'Safety & Alignment';
  if (/(bubble|hype|overhyped|valuation|burn|cost|slop)/i.test(text)) return 'Hype & Cost Reality';
  if (/(benchmark|hallucinat|flaw|fail|limitation|audit|critique)/i.test(text)) return 'Benchmark Scrutiny';
  return 'Policy & Governance';
}

function extractSkepticSignals(candidates) {
  const matched = [];
  const seenTitles = new Set();

  for (const item of candidates) {
    const text = `${item.title} ${item.summary}`.toLowerCase();
    const hits = SKEPTIC_KEYWORDS.filter((kw) => text.includes(kw));
    if (hits.length === 0) continue;
    const normTitle = (item.title || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    if (!normTitle || seenTitles.has(normTitle)) continue;
    seenTitles.add(normTitle);

    matched.push({
      id: `skeptic-${hashCode(item.url || item.title)}`,
      title: item.title,
      url: item.url,
      discussionUrl: item.discussionUrl || null,
      summary: item.summary,
      summaryWordCount: item.summaryWordCount ?? countWords(item.summary),
      contentText: item.contentText,
      articleWordCount: item.articleWordCount,
      keyPoints: item.keyPoints,
      readMinutes: item.readMinutes,
      contentFetched: item.contentFetched,
      source: item.source,
      publishedAt: item.publishedAt,
      lens: classifySkepticLens(text),
      matchedSignals: hits.slice(0, 3),
      tags: item.tags || ['Research'],
      imageUrl: item.imageUrl || null,
    });
  }

  return matched.slice(0, 18);
}

async function fetchGoogleNewsXSignal() {
  const url =
    'https://news.google.com/rss/search?q=site:x.com+AI+tools+OR+Claude+OR+Antigravity+OR+OpenAI&hl=en-US&gl=US&ceid=US:en';
  const { parsed, latencyMs } = await fetchXml(url);
  const items = parseRssOrAtomItems(parsed, {
    id: 'x-social-index',
    name: 'X / Twitter AI Pulse',
    category: 'Social & X Wire',
  })
    .slice(0, 18)
    .map((item) => ({
      ...item,
      toolTag: /(antigravity)/i.test(item.title)
        ? 'Google Antigravity'
        : /(claude)/i.test(item.title)
          ? 'Claude Code'
          : 'X / AI Tools',
    }));
  return {
    items,
    health: makeHealth('x-social-index', 'X / Twitter AI Index', 'social', 'live', latencyMs, items.length),
  };
}

async function fetchGoogleNewsTricks() {
  const url =
    'https://news.google.com/rss/search?q=(%22Claude+Code%22+OR+%22Google+Antigravity%22+OR+%22Cursor+AI%22)+tips+OR+tricks+OR+skills+OR+workflow&hl=en-US&gl=US&ceid=US:en';
  const { parsed, latencyMs } = await fetchXml(url);
  const items = parseRssOrAtomItems(parsed, {
    id: 'ai-tricks-wire',
    name: 'AI Tricks & Workflows',
    category: 'Tips & Playbooks',
  })
    .slice(0, 16)
    .map((item) => ({
      ...item,
      toolTag: /(antigravity)/i.test(item.title)
        ? 'Google Antigravity'
        : /(claude)/i.test(item.title)
          ? 'Claude Code'
          : /(cursor)/i.test(item.title)
            ? 'Cursor & IDEs'
            : 'Gemini & Other AI',
    }));
  return {
    items,
    health: makeHealth('ai-tricks-wire', 'Antigravity & Claude Tricks', 'social', 'live', latencyMs, items.length),
  };
}

async function fetchHackerNewsTricks() {
  const url =
    'https://hn.algolia.com/api/v1/search_by_date?query=Claude+OR+Antigravity+OR+Cursor+OR+MCP&tags=story&hitsPerPage=18';
  const { data, latencyMs } = await fetchJson(url, {}, 14000);
  const hits = Array.isArray(data?.hits) ? data.hits : [];
  const items = hits
    .filter((h) => h.title)
    .map((h) => ({
      id: `hn-trick-${h.objectID}`,
      title: cleanText(h.title, 180),
      url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
      discussionUrl: `https://news.ycombinator.com/item?id=${h.objectID}`,
      summary: `${h.points ?? 0} pts · ${h.num_comments ?? 0} comments on Hacker News`,
      source: 'Hacker News',
      sourceId: 'hn-tricks',
      category: 'Dev Workflows',
      author: h.author || 'HN',
      publishedAt: safeIsoDate(h.created_at),
      toolTag: /(antigravity)/i.test(h.title)
        ? 'Google Antigravity'
        : /(claude)/i.test(h.title)
          ? 'Claude Code'
          : /(cursor)/i.test(h.title)
            ? 'Cursor & IDEs'
            : 'MCP & Agents',
      tags: classifyAiDomains(h.title),
    }));
  return {
    items,
    health: makeHealth('hn-tricks', 'HN Claude / Antigravity / MCP', 'social', 'live', latencyMs, items.length),
  };
}

async function fetchOptionalOfficialXApi() {
  const token = process.env.X_BEARER_TOKEN;
  if (!token) return null;
  const query = encodeURIComponent('("Claude Code" OR "Google Antigravity" OR "AI tool" OR "Hugging Face") -is:retweet lang:en');
  const url = `https://api.x.com/2/tweets/search/recent?query=${query}&max_results=15&tweet.fields=created_at,public_metrics,author_id`;
  const { data, latencyMs } = await fetchJson(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const list = Array.isArray(data?.data) ? data.data : [];
  const items = list.map((t) => ({
    id: `x-api-${t.id}`,
    title: cleanText(t.text, 160),
    url: `https://x.com/i/web/status/${t.id}`,
    summary: `${t.public_metrics?.like_count ?? 0} likes · ${t.public_metrics?.retweet_count ?? 0} reposts on X`,
    source: 'X Live API',
    sourceId: 'x-live-api',
    category: 'Live X Post',
    author: t.author_id || 'X User',
    publishedAt: safeIsoDate(t.created_at),
    toolTag: /(antigravity)/i.test(t.text)
      ? 'Google Antigravity'
      : /(claude)/i.test(t.text)
        ? 'Claude Code'
        : 'X / AI Tools',
    tags: classifyAiDomains(t.text),
  }));
  return {
    items,
    health: makeHealth('x-live-api', 'X API v2 Live', 'social', 'live', latencyMs, items.length),
  };
}

const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);

function getGithubOgImage(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const match = rawUrl.match(/^https?:\/\/(?:www\.)?github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)(?:[/?#]|$)/i);
  if (!match) return null;
  const owner = match[1];
  const repo = match[2].replace(/\.git$/i, '');
  if (!owner || !repo) return null;
  const reserved = new Set(['topics', 'features', 'explore', 'trending', 'sponsors', 'pricing', 'settings', 'marketplace']);
  if (reserved.has(owner.toLowerCase())) return null;
  return `https://opengraph.githubassets.com/1/${owner}/${repo}`;
}

function isEnrichableArticleUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string' || !/^https?:\/\//i.test(rawUrl)) return false;
  if (/(^|\/\/)(?:www\.)?(twitter\.com|x\.com|t\.co|news\.ycombinator\.com|news\.google\.com|medium\.com|[^/]+\.medium\.com)/i.test(rawUrl)) {
    return false;
  }
  return true;
}

function applyGithubCovers(items) {
  for (const item of items) {
    if (!item.imageUrl) {
      const ghImg = getGithubOgImage(item.url);
      if (ghImg) item.imageUrl = ghImg;
    }
  }
}

function applyDigestToItem(item, digest) {
  if (!digest) return;
  if (!item.imageUrl && digest.imageUrl) {
    item.imageUrl = digest.imageUrl;
  }
  const currentWc = item.summaryWordCount ?? countWords(item.summary);
  if (digest.summary && digest.summaryWordCount > 0 && isEnglishOnlyText(digest.summary.slice(0, 600))) {
    const shouldUpgradeSummary =
      currentWc < 100
        ? digest.summaryWordCount > currentWc
        : digest.articleWordCount >= (item.articleWordCount || 0) + 60 && digest.summaryWordCount >= 100;
    if (shouldUpgradeSummary) {
      item.summary = digest.summary;
      item.summaryWordCount = digest.summaryWordCount;
    }
  }
  if (digest.contentText && (!item.contentText || digest.contentText.length > item.contentText.length)) {
    item.contentText = digest.contentText;
  }
  if (digest.articleWordCount && digest.articleWordCount > (item.articleWordCount || 0)) {
    item.articleWordCount = digest.articleWordCount;
    item.readMinutes = Math.max(1, digest.readMinutes || Math.ceil(digest.articleWordCount / 220));
  }
  if (Array.isArray(digest.keyPoints) && digest.keyPoints.length > 0 && (!item.keyPoints || item.keyPoints.length < 2)) {
    item.keyPoints = digest.keyPoints;
  }
  if (digest.contentFetched) {
    item.contentFetched = true;
  }
}

async function enrichArticlesWithDigests(
  itemGroups,
  { maxUrls = 110, concurrency = 18, timeoutMs = 4200, deadlineMs = 14500 } = {}
) {
  // Index all items by URL so each upstream article is fetched at most once per cycle
  const byUrl = new Map();
  for (const group of itemGroups) {
    for (const item of group) {
      if (!isEnrichableArticleUrl(item?.url)) continue;
      if (!byUrl.has(item.url)) byUrl.set(item.url, []);
      byUrl.get(item.url).push(item);
    }
  }

  // Prioritize items needing summaries (< 100 words), then cover images
  const pendingUrls = [];
  for (const [url, groupItems] of byUrl.entries()) {
    const needsSummary = groupItems.some((it) => (it.summaryWordCount ?? countWords(it.summary)) < 100);
    const needsImage = groupItems.some((it) => !it.imageUrl);
    if (needsSummary || needsImage) {
      const hasSkepticOrNews = groupItems.some((it) => it.sourceId !== 'mastodon-ai' && it.sourceId !== 'mastodon-llm');
      pendingUrls.push({
        url,
        items: groupItems,
        priority: needsSummary ? (hasSkepticOrNews ? 0 : 1) : 2,
      });
    }
  }
  pendingUrls.sort((a, b) => a.priority - b.priority);
  const targets = pendingUrls.slice(0, maxUrls);
  if (targets.length === 0) return;

  // True sliding concurrency pool: slow hosts never stall fast workers
  const deadlineAt = Date.now() + deadlineMs;
  let nextIdx = 0;

  async function worker() {
    while (nextIdx < targets.length && Date.now() < deadlineAt) {
      const current = targets[nextIdx];
      nextIdx += 1;
      const remainingMs = Math.max(900, deadlineAt - Date.now());
      const effectiveTimeout = Math.min(timeoutMs, remainingMs);
      const rep = current.items[0];
      try {
        const digest = await fetchArticleDigest(current.url, {
          timeoutMs: effectiveTimeout,
          fallbackTitle: rep.title,
          fallbackSummary: rep.summary,
          discussionUrl: rep.discussionUrl || '',
        });
        if (digest) {
          for (const item of current.items) {
            applyDigestToItem(item, digest);
          }
        }
      } catch {
        // non-fatal per-URL failure
      }
    }
  }

  const workerCount = Math.min(concurrency, targets.length);
  await Promise.race([
    Promise.allSettled(Array.from({ length: workerCount }, () => worker())),
    new Promise((resolve) => setTimeout(resolve, deadlineMs + 200)),
  ]);
}

async function fetchMastodonTag(tag, id, name) {
  const url = `https://mastodon.social/api/v1/timelines/tag/${encodeURIComponent(tag)}?limit=15`;
  const { data, latencyMs } = await fetchJson(url);
  const statuses = Array.isArray(data) ? data : [];
  const items = statuses
    .filter((s) => s?.content && !s?.reblog)
    .slice(0, 14)
    .map((s) => {
      const fullPostText = cleanText(s.content, 2400);
      const acct = s.account?.display_name || s.account?.username || 'Fediverse Builder';
      const firstMedia = Array.isArray(s.media_attachments)
        ? s.media_attachments.find((m) => m.type === 'image' && (m.preview_url || m.url))
        : null;
      const summarySources =
        countWords(fullPostText) >= 40
          ? [fullPostText]
          : [fullPostText, `${acct} on Mastodon · ${s.favourites_count ?? 0} favs · ${s.reblogs_count ?? 0} boosts.`];
      const summaryText = buildSummary100to200(summarySources, {
        title: cleanText(fullPostText, 120),
        minWords: 100,
        maxWords: 200,
      });
      const swc = countWords(summaryText);
      const awc = Math.max(countWords(fullPostText), swc);
      return {
        id: `${id}-${s.id}`,
        title: cleanText(fullPostText, 140),
        url: s.url || `https://mastodon.social/@${s.account?.acct}/${s.id}`,
        discussionUrl: s.url || null,
        summary: summaryText,
        summaryWordCount: swc,
        contentText: fullPostText.slice(0, 2200),
        articleWordCount: awc,
        readMinutes: 1,
        contentFetched: awc >= 60,
        source: name,
        sourceId: id,
        category: 'Open Social AI',
        author: acct,
        publishedAt: safeIsoDate(s.created_at),
        imageUrl: firstMedia?.preview_url || firstMedia?.url || null,
        toolTag: /(antigravity)/i.test(fullPostText)
          ? 'Google Antigravity'
          : /(claude)/i.test(fullPostText)
            ? 'Claude Code'
            : /(rag|agent|mcp)/i.test(fullPostText)
              ? 'MCP & Agents'
              : 'X / AI Tools',
        tags: classifyAiDomains(fullPostText),
      };
    });
  return {
    items,
    health: makeHealth(id, name, 'social', 'live', latencyMs, items.length),
  };
}

async function runBatchedSettled(items, worker, batchSize = 4, pauseMs = 150) {
  const results = [];
  for (let i = 0; i < items.length; i += batchSize) {
    const chunk = items.slice(i, i + batchSize);
    const chunkSettled = await Promise.allSettled(chunk.map((item) => worker(item)));
    results.push(...chunkSettled);
    if (i + batchSize < items.length && pauseMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, pauseMs));
    }
  }
  return results;
}

async function runLiveAggregation() {
  const tasks = [
    fetchHackerNewsStories(),
    fetchShowHnTools(),
    fetchGitHubAiBucket('ai', 200, 30, 'github-ai', 'GitHub AI Repos'),
    fetchGitHubAiBucket('llm', 150, 30, 'github-llm', 'GitHub LLM Repos'),
    fetchGitHubAiBucket('machine-learning', 250, 30, 'github-ml', 'GitHub ML Tools'),
    fetchHuggingFaceSpaces('trendingScore', 90, 'hf-spaces-trending', 'HF Trending Spaces'),
    fetchHuggingFaceSpaces('likes', 80, 'hf-spaces-top', 'HF Top Spaces'),
    fetchHuggingFaceModels('trendingScore', 55, 'hf-models-trending', 'HF Trending Models'),
    fetchHuggingFaceModels('downloads', 45, 'hf-models-popular', 'HF Most Downloaded'),
    fetchHuggingFaceDatasets(),
    fetchHuggingFaceDailyPapers(),
    fetchDevToTag('ai', 30, 'devto-ai', 'Dev.to AI Builders'),
    fetchDevToTag('machinelearning', 20, 'devto-ml', 'Dev.to ML Tools'),
    fetchDevToTag('claude', 15, 'devto-claude', 'Dev.to Claude & Tricks'),
    fetchArxivPapers(),
    fetchLobstersAi(),
    fetchGoogleNewsXSignal(),
    fetchGoogleNewsTricks(),
    fetchHackerNewsTricks(),
    fetchMastodonTag('ai', 'mastodon-ai', 'Mastodon #AI'),
    fetchMastodonTag('llm', 'mastodon-llm', 'Mastodon #LLM'),
  ];

  const labels = [
    { id: 'hn-news', name: 'Hacker News AI', category: 'news', region: 'us', regionLabel: 'US / Global' },
    { id: 'show-hn', name: 'Show HN AI Launches', category: 'tools', region: 'us', regionLabel: 'US / Global' },
    { id: 'github-ai', name: 'GitHub AI Repos', category: 'tools', region: 'global', regionLabel: 'Global' },
    { id: 'github-llm', name: 'GitHub LLM Repos', category: 'tools', region: 'global', regionLabel: 'Global' },
    { id: 'github-ml', name: 'GitHub ML Tools', category: 'tools', region: 'global', regionLabel: 'Global' },
    { id: 'hf-spaces-trending', name: 'HF Trending Spaces', category: 'tools', region: 'global', regionLabel: 'Global' },
    { id: 'hf-spaces-top', name: 'HF Top Spaces', category: 'tools', region: 'global', regionLabel: 'Global' },
    { id: 'hf-models-trending', name: 'HF Trending Models', category: 'market', region: 'global', regionLabel: 'Global' },
    { id: 'hf-models-popular', name: 'HF Most Downloaded', category: 'market', region: 'global', regionLabel: 'Global' },
    { id: 'hf-datasets', name: 'HF Trending Datasets', category: 'datasets', region: 'global', regionLabel: 'Global' },
    { id: 'hf-papers', name: 'HF Daily Papers', category: 'news', region: 'global', regionLabel: 'Global' },
    { id: 'devto-ai', name: 'Dev.to AI Builders', category: 'tools', region: 'global', regionLabel: 'Global' },
    { id: 'devto-ml', name: 'Dev.to ML Tools', category: 'tools', region: 'global', regionLabel: 'Global' },
    { id: 'devto-claude', name: 'Dev.to Claude & Tricks', category: 'social', region: 'global', regionLabel: 'Global' },
    { id: 'arxiv-ai', name: 'arXiv AI / ML', category: 'news', region: 'global', regionLabel: 'Global' },
    { id: 'lobsters-ai', name: 'Lobste.rs AI', category: 'community', region: 'global', regionLabel: 'Global' },
    { id: 'x-social-index', name: 'X / Twitter AI Index', category: 'social', region: 'global', regionLabel: 'Global' },
    { id: 'ai-tricks-wire', name: 'Antigravity & Claude Tricks', category: 'social', region: 'global', regionLabel: 'Global' },
    { id: 'hn-tricks', name: 'HN Claude / Antigravity / MCP', category: 'social', region: 'us', regionLabel: 'US / Global' },
    { id: 'mastodon-ai', name: 'Mastodon #AI', category: 'social', region: 'global', regionLabel: 'Global' },
    { id: 'mastodon-llm', name: 'Mastodon #LLM', category: 'social', region: 'global', regionLabel: 'Global' },
  ];

  if (process.env.X_BEARER_TOKEN) {
    tasks.push(fetchOptionalOfficialXApi());
    labels.push({ id: 'x-live-api', name: 'X API v2 Live', category: 'social', region: 'global', regionLabel: 'Global' });
  }

  const rssLabels = RSS_NEWS_SOURCES.map((s) => ({
    id: s.id,
    name: s.name,
    category: 'news',
    region: s.region || 'global',
    regionLabel: s.regionLabel || 'Global',
  }));
  const hfOrgLabels = REGIONAL_HF_ORGS.map((o) => ({
    id: `hf-org-${o.org}`,
    name: `HF Lab: ${o.label}`,
    category: 'models',
    region: o.region,
    regionLabel: o.regionLabel,
  }));
  const ytLabels = YOUTUBE_CHANNELS.map((c) => ({
    id: `yt-${c.id}`,
    name: `YouTube: ${c.name}`,
    category: 'videos',
    region: 'global',
    regionLabel: 'Global',
  }));

  const [settledMain, settledRss, settledHfOrgs, settledYt, benchPriceData] = await Promise.all([
    Promise.allSettled(tasks),
    runBatchedSettled(
      RSS_NEWS_SOURCES,
      fetchRssSource,
      IS_SERVERLESS ? 12 : 18,
      IS_SERVERLESS ? 40 : 60
    ),
    runBatchedSettled(
      REGIONAL_HF_ORGS,
      fetchRegionalHfOrg,
      IS_SERVERLESS ? 8 : 14,
      IS_SERVERLESS ? 40 : 50
    ),
    runBatchedSettled(
      YOUTUBE_CHANNELS,
      fetchYouTubeChannel,
      IS_SERVERLESS ? 3 : 2,
      IS_SERVERLESS ? 110 : 380
    ),
    getBenchmarksAndPricing().catch(() => null),
  ]);

  const allLabels = [...labels, ...rssLabels, ...hfOrgLabels, ...ytLabels];
  const allSettled = [...settledMain, ...settledRss, ...settledHfOrgs, ...settledYt];

  const sourceHealth = [];
  const newsItems = [];
  const toolItems = [];
  const marketModels = [];
  const regionalModels = [];
  const hfDatasets = [];
  const communityItems = [];
  const socialItems = [];
  const videoItems = [];

  const routeCategoryItems = (category, items) => {
    if (category === 'news') newsItems.push(...items);
    else if (category === 'tools') toolItems.push(...items);
    else if (category === 'market') marketModels.push(...items);
    else if (category === 'models') regionalModels.push(...items);
    else if (category === 'datasets') hfDatasets.push(...items);
    else if (category === 'community') communityItems.push(...items);
    else if (category === 'social') socialItems.push(...items);
    else if (category === 'videos') videoItems.push(...items);
  };

  if (benchPriceData?.sourceHealth?.length) {
    sourceHealth.push(...benchPriceData.sourceHealth);
  }

  allSettled.forEach((result, idx) => {
    const meta = allLabels[idx];
    if (result.status === 'fulfilled' && result.value) {
      const { items, health } = result.value;
      if (lastGoodSourceResults.size >= MAX_SOURCE_CACHE_ENTRIES && !lastGoodSourceResults.has(meta.id)) {
        const oldestKey = lastGoodSourceResults.keys().next().value;
        if (oldestKey) lastGoodSourceResults.delete(oldestKey);
      }
      lastGoodSourceResults.set(meta.id, { items, health });
      sourceHealth.push({
        ...health,
        region: health.region || meta.region || 'global',
        regionLabel: health.regionLabel || meta.regionLabel || 'Global',
      });
      routeCategoryItems(meta.category, items);
    } else if (result.status === 'rejected') {
      const cachedSource = lastGoodSourceResults.get(meta.id);
      if (cachedSource?.items?.length) {
        sourceHealth.push({
          ...cachedSource.health,
          region: cachedSource.health.region || meta.region || 'global',
          regionLabel: cachedSource.health.regionLabel || meta.regionLabel || 'Global',
          status: 'fallback',
          error: null,
          note: `Cached (${result.reason?.message || 'transient error'})`,
        });
        routeCategoryItems(meta.category, cachedSource.items);
      } else if (meta.category === 'videos') {
        const chId = meta.id.replace(/^yt-/, '');
        const channelBackup = FALLBACK_VIDEOS.filter((v) => v.channelId === chId);
        const backupCount = channelBackup.length || FALLBACK_VIDEOS.length;
        if (channelBackup.length > 0) {
          routeCategoryItems('videos', channelBackup);
        }
        sourceHealth.push(
          makeHealth(
            meta.id,
            meta.name,
            meta.category,
            'fallback',
            0,
            backupCount,
            null,
            `Snapshot backup (${result.reason?.message || 'YouTube rate limit'})`,
            meta.region || 'global',
            meta.regionLabel || 'Global'
          )
        );
      } else {
        sourceHealth.push(
          makeHealth(
            meta.id,
            meta.name,
            meta.category,
            'error',
            0,
            0,
            result.reason?.message || 'Fetch failed',
            undefined,
            meta.region || 'global',
            meta.regionLabel || 'Global'
          )
        );
      }
    }
  });

  if (lastGoodSourceResults.size > 0) {
    persistSourceDiskCache();
  }

  // Ensure balanced global news coverage (US, China, Korea, Japan, Europe, India, MENA/SEA/CA/AU/LATAM)
  const allNewsPool = deduplicateByKey(
    [...newsItems, ...communityItems]
      .filter((item) => isStrictAiNews(item))
      .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)),
    (item) => item.url
  );
  const regionQuota = {
    china: 28,
    korea: 24,
    japan: 20,
    europe: 20,
    india: 18,
    'middle-east': 10,
    sea: 8,
    'canada-uk': 8,
    australia: 8,
    latam: 6,
    other: 6,
  };
  const balancedRegional = [];
  const usedUrls = new Set();
  for (const [reg, cap] of Object.entries(regionQuota)) {
    const bucket = allNewsPool.filter((n) => n.region === reg).slice(0, cap);
    for (const item of bucket) {
      if (!usedUrls.has(item.url)) {
        usedUrls.add(item.url);
        balancedRegional.push(item);
      }
    }
  }
  const restGlobal = allNewsPool.filter((n) => !usedUrls.has(n.url)).slice(0, 72);
  const sortedNews = deduplicateByKey(
    [...balancedRegional, ...restGlobal].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)),
    (item) => item.url
  ).slice(0, 180);

  const sortedRegionalModels = deduplicateByKey(
    regionalModels
      .filter((m) => isEnglishOnlyText(m.fullName || m.name))
      .sort((a, b) => Date.parse(b.lastModified) - Date.parse(a.lastModified)),
    (m) => (m.fullName || m.name).toLowerCase()
  ).slice(0, 120);

  const sortedSocial = deduplicateByKey(
    socialItems
      .filter((item) => isEnglishOnlyText(`${item.title} ${(item.summary || '').slice(0, 400)}`) && STRICT_AI_TOPIC_RE.test(`${item.title} ${item.summary}`))
      .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)),
    (item) => item.url
  ).slice(0, 60);

  // Instant deterministic OpenGraph banners for GitHub repos across news/social/tools
  applyGithubCovers(sortedNews);
  applyGithubCovers(sortedSocial);
  applyGithubCovers(toolItems);
  applyGithubCovers(newsItems);
  applyGithubCovers(communityItems);

  const preSkeptic = extractSkepticSignals([...sortedNews, ...newsItems, ...communityItems, ...toolItems]);

  // Single-pass concurrent fetch for og:image + full article text + 100-200 word summary
  // across Reality Checks, News stories, and Social wire links (deduplicated by URL)
  await enrichArticlesWithDigests([preSkeptic, sortedNews, sortedSocial], {
    maxUrls: IS_SERVERLESS ? 28 : 110,
    concurrency: IS_SERVERLESS ? 8 : 18,
    timeoutMs: IS_SERVERLESS ? 1900 : 4200,
    deadlineMs: IS_SERVERLESS ? 3400 : 14500,
  });

  const curatedToolsFormatted = CURATED_ECOSYSTEM_TOOLS.map((t) => ({
    id: `curated-${hashCode(t.url)}`,
    title: t.title,
    url: t.url,
    summary: t.summary,
    source: 'Verified Stack',
    sourceId: 'verified-stack',
    category: t.category,
    author: t.author,
    publishedAt: new Date().toISOString(),
    metricLabel: 'Flagship',
    metricValue: 0,
    tags: t.tags,
  }));

  const dedupedLiveTools = deduplicateByKey(toolItems, (t) => (t.fullName || t.url || t.title).toLowerCase());
  const sortedLiveTools = dedupedLiveTools.sort((a, b) => {
    const scoreA = (a.metricValue || 0) * 0.01 + Date.parse(a.publishedAt) / 1e10;
    const scoreB = (b.metricValue || 0) * 0.01 + Date.parse(b.publishedAt) / 1e10;
    return scoreB - scoreA;
  });

  const combinedTools = deduplicateByKey(
    [...sortedLiveTools, ...curatedToolsFormatted],
    (t) => t.title.toLowerCase()
  ).slice(0, 320);

  const dedupedModels = deduplicateByKey(marketModels, (m) => (m.fullName || m.name).toLowerCase()).slice(0, 85);

  const sortedVideos = deduplicateByKey(
    videoItems.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)),
    (v) => v.videoId
  ).slice(0, 72);

  const finalNews =
    sortedNews.length >= 16
      ? sortedNews
      : deduplicateByKey([...sortedNews, ...FALLBACK_NEWS], (item) => item.url);
  const finalTools = combinedTools.length > 0 ? combinedTools : FALLBACK_TOOLS;
  const finalModels = dedupedModels.length > 0 ? dedupedModels : FALLBACK_MODELS;
  const finalVideos =
    sortedVideos.length >= 24
      ? sortedVideos
      : deduplicateByKey([...sortedVideos, ...FALLBACK_VIDEOS], (v) => v.videoId).slice(0, 72);
  const finalSpaces = finalTools.filter((t) => t.sourceId === 'hf-spaces');

  const liveOffers = extractLiveOffers([...communityItems, ...dedupedLiveTools, ...newsItems]);
  const curatedOffers = CURATED_AI_OFFERS.map((o) => ({
    ...o,
    kind: 'verified-tier',
    publishedAt: new Date().toISOString(),
  }));

  const preSkepticByUrl = new Map(preSkeptic.map((s) => [s.url, s]));
  const skepticSignals = extractSkepticSignals([...sortedNews, ...newsItems, ...communityItems, ...dedupedLiveTools]).map(
    (s) => {
      const enriched = preSkepticByUrl.get(s.url);
      if (!enriched) {
        return s.imageUrl ? s : { ...s, imageUrl: getGithubOgImage(s.url) || null };
      }
      const useEnrichedSummary = (enriched.summaryWordCount || 0) >= (s.summaryWordCount || 0);
      return {
        ...s,
        imageUrl: s.imageUrl || enriched.imageUrl || getGithubOgImage(s.url) || null,
        summary: useEnrichedSummary ? enriched.summary : s.summary,
        summaryWordCount: useEnrichedSummary ? enriched.summaryWordCount : s.summaryWordCount,
        contentText: enriched.contentText || s.contentText,
        articleWordCount: Math.max(enriched.articleWordCount || 0, s.articleWordCount || 0) || undefined,
        keyPoints: enriched.keyPoints?.length ? enriched.keyPoints : s.keyPoints,
        readMinutes: enriched.readMinutes || s.readMinutes,
        contentFetched: Boolean(enriched.contentFetched || s.contentFetched),
      };
    }
  );

  const marketBuzz = finalNews
    .filter(
      (n) =>
        (n.tags || []).includes('Market & VC') ||
        /(funding|billion|million|nvidia|valuation|stock|ipo|acquisition|chip|revenue|pricing|enterprise|openai|anthropic|google|microsoft|meta)/i.test(
          `${n.title} ${n.summary}`
        )
    )
    .slice(0, 16);

  const allTaggedItems = [...finalNews, ...finalTools, ...finalModels];
  const sectorPulse = buildSectorPulse(allTaggedItems);

  const ticker = [
    ...finalModels.slice(0, 5).map((m) => ({
      id: `tick-${m.id}`,
      label: 'HF MODEL',
      text: `${m.fullName || m.name} (${m.pipelineTag}) · ${(m.likes || 0).toLocaleString()} likes`,
      url: m.url,
    })),
    ...finalNews.slice(0, 5).map((n) => ({
      id: `tick-${n.id}`,
      label: n.source.toUpperCase(),
      text: n.title,
      url: n.url,
    })),
    ...finalSpaces.slice(0, 4).map((s) => ({
      id: `tick-${s.id}`,
      label: 'HF SPACE',
      text: `${s.fullName || s.title} · ${(s.metricValue || 0).toLocaleString()} likes`,
      url: s.url,
    })),
    ...finalTools.filter((t) => t.sourceId === 'github-ai').slice(0, 4).map((t) => ({
      id: `tick-${t.id}`,
      label: 'GITHUB',
      text: `${t.title} · ${t.metricValue.toLocaleString()} stars`,
      url: t.url,
    })),
  ];

  const liveCount = sourceHealth.filter((s) => s.status === 'live').length;

  return {
    fetchedAt: new Date().toISOString(),
    stats: {
      liveSources: liveCount,
      totalSources: sourceHealth.length,
      toolsCount: finalTools.length,
      hfSpacesCount: finalSpaces.length,
      hfDatasetsCount: hfDatasets.length,
      newsCount: finalNews.length,
      modelsCount: finalModels.length,
      offersCount: liveOffers.length + curatedOffers.length,
      videosCount: finalVideos.length,
      skepticCount: skepticSignals.length,
      tricksCount: CURATED_AI_TRICKS.length + sortedSocial.length,
      globalModelsCount: sortedRegionalModels.length,
      benchmarkSuitesCount: benchPriceData?.benchmarks?.totalSuites || 0,
      pricingModelsCount: benchPriceData?.pricing?.totalModels || 0,
    },
    sourceHealth,
    ticker,
    news: finalNews,
    globalModels: sortedRegionalModels,
    benchmarksSummary: benchPriceData?.benchmarks
      ? {
          fetchedAt: benchPriceData.benchmarks.fetchedAt,
          totalSuites: benchPriceData.benchmarks.totalSuites,
          totalModelsTested: benchPriceData.benchmarks.totalModelsTested,
          topModel: benchPriceData.benchmarks.topModel,
          topPreview: benchPriceData.benchmarks.unifiedModels.slice(0, 10),
        }
      : null,
    pricingSummary: benchPriceData?.pricing
      ? {
          fetchedAt: benchPriceData.pricing.fetchedAt,
          totalModels: benchPriceData.pricing.totalModels,
          freeCount: benchPriceData.pricing.freeCount,
          medianBlendedPer1M: benchPriceData.pricing.medianBlendedPer1M,
          cheapestPaidPer1M: benchPriceData.pricing.cheapestPaidPer1M,
          topValuePreview: benchPriceData.pricing.items
            .filter((p) => !p.isFree && p.blendedPer1M !== null)
            .sort((a, b) => (b.valueIndex || 0) - (a.valueIndex || 0))
            .slice(0, 8),
        }
      : null,
    tools: finalTools,
    huggingface: {
      spaces: finalSpaces,
      models: finalModels,
      datasets: hfDatasets,
    },
    tricksAndSocial: {
      liveSocialPosts: sortedSocial,
      curatedTricks: CURATED_AI_TRICKS,
      xSearchTopics: X_LIVE_SEARCH_TOPICS,
    },
    skepticSignals,
    market: {
      topModels: finalModels,
      topRepos: finalTools.filter((t) => t.sourceId === 'github-ai').slice(0, 14),
      marketNews: marketBuzz.length > 0 ? marketBuzz : finalNews.slice(0, 10),
      sectorPulse,
    },
    offers: {
      liveScanned: liveOffers,
      curatedTiers: curatedOffers,
      all: [...liveOffers, ...curatedOffers],
    },
    videos: {
      channels: YOUTUBE_CHANNELS,
      items: finalVideos,
    },
  };
}

function triggerBackgroundRefresh() {
  if (inFlightRefresh) return inFlightRefresh;
  runtimeMetrics.backgroundRefreshes += 1;
  inFlightRefresh = (async () => {
    try {
      const data = await runLiveAggregation();
      cachedPayload = data;
      cacheTimestamp = Date.now();
      return data;
    } finally {
      inFlightRefresh = null;
    }
  })();
  return inFlightRefresh;
}

export async function warmCache({ background = false } = {}) {
  try {
    if (!cachedPayload) {
      await getAggregatedPulse({ forceRefresh: false });
      return;
    }
    if (background && Date.now() - cacheTimestamp >= CACHE_SOFT_TTL_MS) {
      await triggerBackgroundRefresh();
    }
  } catch (err) {
    console.error('Cache warm failed:', err?.message || err);
  }
}

export async function getAggregatedPulse({ forceRefresh = false } = {}) {
  const age = Date.now() - cacheTimestamp;

  // Enforce global cooldown on ?refresh=1 so 100k users cannot stampede upstream APIs
  if (forceRefresh) {
    if (cachedPayload && Date.now() - lastForceRefreshAt < FORCE_REFRESH_COOLDOWN_MS) {
      runtimeMetrics.cacheHits += 1;
      return { ...cachedPayload, cached: true, cooldownActive: true };
    }
    lastForceRefreshAt = Date.now();
    runtimeMetrics.cacheMisses += 1;
    const data = await triggerBackgroundRefresh();
    return { ...data, cached: false };
  }

  // Fast-path: fresh cache
  if (cachedPayload && age < CACHE_SOFT_TTL_MS) {
    runtimeMetrics.cacheHits += 1;
    return { ...cachedPayload, cached: true };
  }

  // Stale-While-Revalidate: serve stale payload in <1ms while refreshing asynchronously
  if (cachedPayload && age < CACHE_HARD_TTL_MS) {
    runtimeMetrics.cacheHits += 1;
    void triggerBackgroundRefresh().catch(() => {});
    return { ...cachedPayload, cached: true, staleRefreshing: true };
  }

  // Cold start or hard expiration
  runtimeMetrics.cacheMisses += 1;
  const data = await triggerBackgroundRefresh();
  return { ...data, cached: false };
}

export async function searchAllSources(query) {
  const q = cleanText(query, 120).trim();
  const pulse = await getAggregatedPulse();

  if (!q) {
    return {
      query: '',
      localMatches: {
        tools: pulse.tools.slice(0, 12),
        news: pulse.news.slice(0, 8),
        videos: pulse.videos.items.slice(0, 6),
        offers: pulse.offers.all.slice(0, 6),
        models: pulse.market.topModels.slice(0, 8),
      },
      liveApiMatches: [],
    };
  }

  const lower = q.toLowerCase();

  // Check LRU search cache first (prevents hammering upstream APIs on popular queries)
  const cachedSearch = searchCache.get(lower);
  if (cachedSearch && Date.now() - cachedSearch.ts < SEARCH_CACHE_TTL_MS) {
    runtimeMetrics.searchCacheHits += 1;
    return cachedSearch.value;
  }

  // Single-flight concurrent identical search queries
  if (inFlightSearches.has(lower)) {
    return inFlightSearches.get(lower);
  }

  const searchPromise = (async () => {
    const matchFn = (item) =>
      `${item.title || item.name || item.fullName || ''} ${item.summary || item.perk || ''} ${item.source || item.provider || item.channelName || ''} ${(item.tags || []).join(' ')}`
        .toLowerCase()
        .includes(lower);

    const localMatches = {
      tools: pulse.tools.filter(matchFn).slice(0, 24),
      news: pulse.news.filter(matchFn).slice(0, 12),
      videos: pulse.videos.items.filter(matchFn).slice(0, 12),
      offers: pulse.offers.all.filter(matchFn).slice(0, 10),
      models: pulse.market.topModels.filter(matchFn).slice(0, 12),
    };

    const encoded = encodeURIComponent(q);
    const [hnRes, hfModelRes, hfSpaceRes, ghRes] = await Promise.allSettled([
      fetchJson(`https://hn.algolia.com/api/v1/search?query=${encoded}&tags=story&hitsPerPage=8`, {}, 6000),
      fetchJson(`https://huggingface.co/api/models?search=${encoded}&sort=downloads&limit=8`, {}, 6000),
      fetchJson(`https://huggingface.co/api/spaces?search=${encoded}&sort=likes&limit=8`, {}, 6000),
      fetchJson(
        `https://api.github.com/search/repositories?q=${encoded}+AI&sort=stars&order=desc&per_page=8`,
        { headers: { Accept: 'application/vnd.github+json' } },
        6000
      ),
    ]);

    const liveApiMatches = [];

    if (hnRes.status === 'fulfilled') {
      for (const h of hnRes.value.data?.hits || []) {
        liveApiMatches.push({
          id: `search-hn-${h.objectID}`,
          kind: 'News / Discussion',
          title: cleanText(h.title, 160),
          url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
          source: 'Hacker News Live Search',
          metric: `${h.points ?? 0} pts`,
          publishedAt: safeIsoDate(h.created_at),
        });
      }
    }

    if (hfSpaceRes.status === 'fulfilled' && Array.isArray(hfSpaceRes.value.data)) {
      for (const s of hfSpaceRes.value.data) {
        liveApiMatches.push({
          id: `search-hfs-${hashCode(s.id)}`,
          kind: 'HF Space App',
          title: s.id,
          url: `https://huggingface.co/spaces/${s.id}`,
          source: 'Hugging Face Spaces',
          metric: `${(s.likes ?? 0).toLocaleString()} likes`,
          publishedAt: safeIsoDate(s.lastModified),
        });
      }
    }

    if (hfModelRes.status === 'fulfilled' && Array.isArray(hfModelRes.value.data)) {
      for (const m of hfModelRes.value.data) {
        liveApiMatches.push({
          id: `search-hf-${hashCode(m.id)}`,
          kind: 'HF Model',
          title: m.id,
          url: `https://huggingface.co/${m.id}`,
          source: 'Hugging Face Models',
          metric: `${(m.downloads ?? 0).toLocaleString()} downloads`,
          publishedAt: safeIsoDate(m.lastModified),
        });
      }
    }

    if (ghRes.status === 'fulfilled') {
      for (const r of ghRes.value.data?.items || []) {
        liveApiMatches.push({
          id: `search-gh-${r.id}`,
          kind: 'GitHub Tool',
          title: r.full_name,
          url: r.html_url,
          source: 'GitHub Live Search',
          metric: `${(r.stargazers_count ?? 0).toLocaleString()} stars`,
          publishedAt: safeIsoDate(r.pushed_at),
        });
      }
    }

    const result = {
      query: q,
      localMatches,
      liveApiMatches,
    };

    if (searchCache.size >= MAX_SEARCH_CACHE_ENTRIES) {
      const oldest = searchCache.keys().next().value;
      if (oldest) searchCache.delete(oldest);
    }
    searchCache.set(lower, { ts: Date.now(), value: result });
    return result;
  })();

  inFlightSearches.set(lower, searchPromise);
  try {
    return await searchPromise;
  } finally {
    inFlightSearches.delete(lower);
  }
}
