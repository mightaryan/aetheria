import { XMLParser } from 'fast-xml-parser';
import {
  buildSummary100to200,
  countWords,
  decodeImageUrl,
  extractKeyPoints,
} from './summarizer.js';

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  textNodeName: '#text',
  trimValues: true,
});

const DEFAULT_HEADERS = {
  'User-Agent': 'AetherAIPulse/1.0 (+https://localhost; AI Aggregator)',
  Accept: 'application/json, application/xml, text/xml, application/rss+xml, application/atom+xml;q=0.9, */*;q=0.8',
};

const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const DEFAULT_TIMEOUT_MS = IS_SERVERLESS ? 5000 : 12000;

export async function fetchWithTimeout(url, options = {}, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const effectiveTimeout = IS_SERVERLESS ? Math.min(timeoutMs, 5200) : timeoutMs;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), effectiveTimeout);
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...DEFAULT_HEADERS,
        ...(options.headers || {}),
      },
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timer);
  }
}

const RETRYABLE_STATUS = new Set([429, 502, 503, 504]);

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry(url, options = {}, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const maxAttempts = IS_SERVERLESS ? 2 : 3;
  const baseDelayMs = IS_SERVERLESS ? 200 : 320;
  let lastError = null;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    try {
      const response = await fetchWithTimeout(url, options, timeoutMs);
      if (response.ok) return response;
      lastError = new Error(`HTTP ${response.status} ${response.statusText}`);
      if (!RETRYABLE_STATUS.has(response.status) || attempt === maxAttempts - 1) {
        throw lastError;
      }
    } catch (error) {
      lastError = error;
      if (attempt === maxAttempts - 1 || error?.name === 'AbortError') {
        throw error;
      }
    }
    await delay(baseDelayMs * (attempt + 1) + Math.floor(Math.random() * 140));
  }

  throw lastError || new Error('Request failed');
}

export async function fetchJson(url, options = {}, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const start = Date.now();
  const response = await fetchWithRetry(url, options, timeoutMs);
  const data = await response.json();
  return { data, latencyMs: Date.now() - start };
}

export async function fetchXml(url, timeoutMs = DEFAULT_TIMEOUT_MS, maxBytes = 3_800_000) {
  const start = Date.now();
  const response = await fetchWithRetry(url, {}, timeoutMs);
  const contentLength = Number(response.headers.get('content-length') || 0);
  if (contentLength > maxBytes) {
    throw new Error(`Feed too large (${Math.round(contentLength / 1024)}KB)`);
  }
  const reader = response.body?.getReader();
  let text = '';
  if (reader) {
    const decoder = new TextDecoder();
    while (text.length < maxBytes) {
      const { done, value } = await reader.read();
      if (done) break;
      text += decoder.decode(value, { stream: true });
    }
    await reader.cancel().catch(() => {});
  } else {
    text = (await response.text()).slice(0, maxBytes);
  }
  const parsed = xmlParser.parse(text);
  return { parsed, latencyMs: Date.now() - start };
}

const NAMED_ENTITIES = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&nbsp;': ' ',
  '&mdash;': '—',
  '&ndash;': '–',
  '&hellip;': '…',
};

export function cleanText(input, maxLength = 260) {
  if (!input) return '';
  let str = typeof input === 'string' ? input : String(input?.['#text'] ?? input ?? '');
  str = str.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
  str = str.replace(/<[^>]+>/g, ' ');
  str = str.replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)));
  str = str.replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
  str = str.replace(/&(amp|lt|gt|quot|#39|apos|nbsp|mdash|ndash|hellip);/gi, (m) => NAMED_ENTITIES[m.toLowerCase()] ?? m);
  str = str.replace(/\s+/g, ' ').trim();
  if (maxLength && str.length > maxLength) {
    return `${str.slice(0, maxLength - 1).trimEnd()}…`;
  }
  return str;
}

export function asArray(value) {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

export function extractLink(linkNode) {
  if (!linkNode) return '';
  if (typeof linkNode === 'string') return linkNode;
  if (Array.isArray(linkNode)) {
    const alternate = linkNode.find((item) => item?.['@_rel'] === 'alternate' && item?.['@_href']);
    if (alternate) return alternate['@_href'];
    const firstHref = linkNode.find((item) => item?.['@_href']);
    if (firstHref) return firstHref['@_href'];
    return extractLink(linkNode[0]);
  }
  if (typeof linkNode === 'object') {
    return linkNode['@_href'] || linkNode['#text'] || '';
  }
  return '';
}

export function classifyAiDomains(text = '') {
  const lower = text.toLowerCase();
  const tags = [];
  if (/(agent|agentic|mcp|workflow|autogpt|crewai|langgraph|tool use|tool-use|autonomous)/i.test(lower)) {
    tags.push('Agents');
  }
  if (/(llm|gpt|claude|gemini|llama|deepseek|qwen|mistral|transformer|reasoning|language model)/i.test(lower)) {
    tags.push('LLMs');
  }
  if (/(code|coding|copilot|cursor|ide|developer|github|typescript|python|swe-bench|programming)/i.test(lower)) {
    tags.push('Coding');
  }
  if (/(video|sora|runway|kling|veo|image|flux|diffusion|midjourney|3d|multimodal|vision)/i.test(lower)) {
    tags.push('Multimodal');
  }
  if (/(voice|audio|speech|tts|whisper|music|realtime audio|elevenlabs)/i.test(lower)) {
    tags.push('Voice & Audio');
  }
  if (/(funding|valuation|billion|million|ipo|acquisition|revenue|stock|nvidia|market|chip|gpu)/i.test(lower)) {
    tags.push('Market & VC');
  }
  if (/(paper|arxiv|benchmark|training|rlhf|eval|alignment|safety)/i.test(lower)) {
    tags.push('Research');
  }
  if (/(open-source|open source|open-weight|open weights|hugging face|local|ollama|gguf)/i.test(lower)) {
    tags.push('Open Source');
  }
  if (tags.length === 0) tags.push('AI Pulse');
  return tags.slice(0, 3);
}

function extractHtmlImageUrl(rawHtml) {
  if (!rawHtml) return null;
  const text = typeof rawHtml === 'string' ? rawHtml : String(rawHtml?.['#text'] ?? rawHtml ?? '');
  const matches = text.matchAll(/<img[^>]+src=["'](https?:\/\/[^"']+)["'][^>]*>/gi);
  for (const match of matches) {
    const candidate = decodeImageUrl(match[1]);
    if (!candidate) continue;
    if (/(pixel|1x1|feedburner|doubleclick|scorecardresearch|gravatar\.com\/avatar\/\?d=blank)/i.test(candidate)) {
      continue;
    }
    return candidate;
  }
  return null;
}

function extractRssImageUrl(raw) {
  const mediaContents = asArray(raw['media:content']).concat(
    asArray(raw['media:group']?.['media:content'])
  );
  for (const mc of mediaContents) {
    const u = decodeImageUrl(mc?.['@_url']);
    const medium = String(mc?.['@_medium'] || '').toLowerCase();
    const type = String(mc?.['@_type'] || '').toLowerCase();
    if (u && (!medium || medium === 'image' || type.startsWith('image/') || /\.(jpg|jpeg|png|webp|avif)/i.test(u))) {
      return u;
    }
  }

  const thumbnails = asArray(raw['media:thumbnail']).concat(
    asArray(raw['media:group']?.['media:thumbnail'])
  );
  for (const th of thumbnails) {
    const u = decodeImageUrl(th?.['@_url']);
    if (u) return u;
  }

  for (const enc of asArray(raw.enclosure)) {
    const u = decodeImageUrl(enc?.['@_url']);
    const type = String(enc?.['@_type'] || '').toLowerCase();
    if (u && (type.startsWith('image/') || /\.(jpg|jpeg|png|webp|avif)/i.test(u))) {
      return u;
    }
  }

  return (
    extractHtmlImageUrl(raw['content:encoded']) ||
    extractHtmlImageUrl(raw.content) ||
    extractHtmlImageUrl(raw.description) ||
    extractHtmlImageUrl(raw.summary) ||
    null
  );
}

export function parseRssOrAtomItems(parsed, sourceMeta) {
  const items = [];

  if (parsed?.rss?.channel?.item) {
    for (const raw of asArray(parsed.rss.channel.item)) {
      const title = cleanText(raw.title, 180);
      const url = extractLink(raw.link) || cleanText(raw.guid, 400);
      if (!title || !url) continue;
      const fullEncoded = cleanText(raw['content:encoded'] || '', 6500);
      const descText = cleanText(raw.description || raw.summary || '', 4500);
      const bodyCombined = fullEncoded.length >= descText.length ? fullEncoded : descText;
      const summary = buildSummary100to200([fullEncoded, descText], {
        title,
        minWords: 100,
        maxWords: 200,
      });
      const summaryWordCount = countWords(summary);
      const articleWordCount = Math.max(countWords(bodyCombined), summaryWordCount);
      const keyPoints = articleWordCount >= 40 ? extractKeyPoints(bodyCombined || summary, 3, title) : [];
      const publishedAt = safeIsoDate(raw.pubDate || raw['dc:date']);
      const author = cleanText(raw['dc:creator'] || raw.author || sourceMeta.name, 80);
      const imageUrl = extractRssImageUrl(raw);

      items.push({
        id: `${sourceMeta.id}-${hashCode(url)}`,
        title,
        url,
        summary,
        summaryWordCount,
        contentText: bodyCombined.slice(0, 2200),
        articleWordCount,
        keyPoints,
        readMinutes: Math.max(1, Math.ceil(articleWordCount / 220)),
        contentFetched: articleWordCount >= 110,
        source: sourceMeta.name,
        sourceId: sourceMeta.id,
        category: sourceMeta.category,
        region: sourceMeta.region || 'global',
        regionLabel: sourceMeta.regionLabel || 'Global',
        lang: sourceMeta.lang || 'en',
        author,
        publishedAt,
        imageUrl,
        tags: classifyAiDomains(`${title} ${summary}`),
      });
    }
    return items;
  }

  if (parsed?.feed?.entry) {
    for (const raw of asArray(parsed.feed.entry)) {
      const title = cleanText(raw.title, 180);
      const url = extractLink(raw.link);
      if (!title || !url) continue;
      const fullContent = cleanText(raw.content || '', 6500);
      const summaryRaw = cleanText(raw.summary || '', 4500);
      const bodyCombined = fullContent.length >= summaryRaw.length ? fullContent : summaryRaw;
      const summary = buildSummary100to200([fullContent, summaryRaw], {
        title,
        minWords: 100,
        maxWords: 200,
      });
      const summaryWordCount = countWords(summary);
      const articleWordCount = Math.max(countWords(bodyCombined), summaryWordCount);
      const keyPoints = articleWordCount >= 40 ? extractKeyPoints(bodyCombined || summary, 3, title) : [];
      const publishedAt = safeIsoDate(raw.published || raw.updated);
      const author = cleanText(raw.author?.name || sourceMeta.name, 80);
      const imageUrl = extractRssImageUrl(raw);

      items.push({
        id: `${sourceMeta.id}-${hashCode(url)}`,
        title,
        url,
        summary,
        summaryWordCount,
        contentText: bodyCombined.slice(0, 2200),
        articleWordCount,
        keyPoints,
        readMinutes: Math.max(1, Math.ceil(articleWordCount / 220)),
        contentFetched: articleWordCount >= 110,
        source: sourceMeta.name,
        sourceId: sourceMeta.id,
        category: sourceMeta.category,
        region: sourceMeta.region || 'global',
        regionLabel: sourceMeta.regionLabel || 'Global',
        lang: sourceMeta.lang || 'en',
        author,
        publishedAt,
        imageUrl,
        tags: classifyAiDomains(`${title} ${summary}`),
      });
    }
  }

  return items;
}

export function safeIsoDate(rawDate) {
  if (!rawDate) return new Date().toISOString();
  const ts = Date.parse(String(rawDate));
  if (Number.isNaN(ts)) return new Date().toISOString();
  return new Date(ts).toISOString();
}

export function hashCode(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash).toString(36);
}

export async function extractOpenGraphImage(pageUrl, timeoutMs = 2600) {
  if (!pageUrl || !/^https?:\/\//i.test(pageUrl)) return null;
  if (/(arxiv\.org\/(pdf|abs)|news\.google\.com|x\.com|twitter\.com|\.pdf($|\?))/i.test(pageUrl)) {
    return null;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(pageUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; AetherAIPulseBot/1.0)',
        Accept: 'text/html,application/xhtml+xml',
      },
      redirect: 'follow',
      signal: controller.signal,
    });

    if (!res.ok) return null;
    const contentType = String(res.headers.get('content-type') || '').toLowerCase();
    if (!contentType.includes('text/html') && !contentType.includes('xhtml')) return null;

    // Stream only up to ~36 KB of HTML head so large pages don't waste bandwidth
    const reader = res.body?.getReader();
    let html = '';
    if (reader) {
      const decoder = new TextDecoder();
      while (html.length < 36_000) {
        const { done, value } = await reader.read();
        if (done) break;
        html += decoder.decode(value, { stream: true });
        if (html.includes('</head>')) break;
      }
      await reader.cancel().catch(() => {});
    } else {
      html = (await res.text()).slice(0, 36_000);
    }

    const ogMatch =
      html.match(/<meta[^>]+(?:property|name)=["'](?:og:image|og:image:secure_url|twitter:image|twitter:image:src)["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["'](?:og:image|og:image:secure_url|twitter:image|twitter:image:src)["']/i);

    if (!ogMatch?.[1]) return null;
    const rawImg = decodeImageUrl(ogMatch[1]);
    if (!rawImg || /(1x1|pixel|blank|favicon)/i.test(rawImg)) return null;

    if (rawImg.startsWith('http://') || rawImg.startsWith('https://')) return rawImg;
    if (rawImg.startsWith('//')) return `https:${rawImg}`;
    return new URL(rawImg, pageUrl).toString();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
