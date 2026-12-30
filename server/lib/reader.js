import dns from 'node:dns/promises';
import net from 'node:net';
import { cleanText, fetchJson } from './fetcher.js';
import {
  blocksToPlainText,
  buildSummary100to200,
  countWords,
  decodeImageUrl,
  extractKeyPoints,
  extractPageDigestFromHtml,
} from './summarizer.js';

const ARTICLE_CACHE_TTL_MS = 15 * 60 * 1000;
const DIGEST_CACHE_TTL_MS = 30 * 60 * 1000;
const MAX_ARTICLE_CACHE = 240;
const MAX_DIGEST_CACHE = 500;
const MAX_HTML_BYTES = 1_200_000;
const MAX_DIGEST_HTML_BYTES = 750_000;

const articleCache = new Map();
const digestCache = new Map();

function isPrivateOrBlockedIp(ip) {
  if (!ip) return true;
  if (ip === '::1' || ip === '0:0:0:0:0:0:0:1') return true;
  if (ip.startsWith('::ffff:')) {
    return isPrivateOrBlockedIp(ip.slice(7));
  }
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    if (parts[0] === 10) return true;
    if (parts[0] === 127) return true;
    if (parts[0] === 0) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127) return true;
    return false;
  }
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    if (lower.startsWith('fc') || lower.startsWith('fd') || lower.startsWith('fe80') || lower === '::') {
      return true;
    }
    return false;
  }
  return true;
}

export async function assertSafePublicUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('Invalid article URL');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Unsupported URL protocol');
  }
  const hostname = parsed.hostname.toLowerCase();
  if (
    hostname === 'localhost' ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal') ||
    hostname.endsWith('.localhost')
  ) {
    throw new Error('Blocked local hostname');
  }
  if (net.isIP(hostname) && isPrivateOrBlockedIp(hostname)) {
    throw new Error('Blocked private IP');
  }
  const records = await dns.lookup(hostname, { all: true });
  if (!records || records.length === 0) {
    throw new Error('Could not resolve host');
  }
  for (const rec of records) {
    if (isPrivateOrBlockedIp(rec.address)) {
      throw new Error('Blocked private network address');
    }
  }
  return parsed;
}

async function streamHtml(res, maxBytes) {
  const reader = res.body?.getReader();
  let html = '';
  if (reader) {
    const decoder = new TextDecoder();
    while (html.length < maxBytes) {
      const { done, value } = await reader.read();
      if (done) break;
      html += decoder.decode(value, { stream: true });
    }
    await reader.cancel().catch(() => {});
  } else {
    html = (await res.text()).slice(0, maxBytes);
  }
  return html;
}

function normalizeFetchTargetUrl(safeParsed) {
  if (safeParsed.hostname.endsWith('arxiv.org') && safeParsed.pathname.startsWith('/pdf/')) {
    return `https://arxiv.org/abs/${safeParsed.pathname.replace(/^\/pdf\//, '').replace(/\.pdf$/, '')}`;
  }
  return safeParsed.toString();
}

async function fetchHnDiscussion(discussionUrl, timeoutMs = 4500) {
  const m = String(discussionUrl || '').match(/id=(\d+)/);
  if (!m?.[1]) return [];
  try {
    const { data } = await fetchJson(`https://hn.algolia.com/api/v1/items/${m[1]}`, {}, timeoutMs);
    const children = Array.isArray(data?.children) ? data.children : [];
    return children
      .filter((c) => c && c.text && !c.deleted)
      .slice(0, 12)
      .map((c) => ({
        id: String(c.id),
        author: c.author || 'hn-user',
        createdAt: c.created_at || new Date().toISOString(),
        text: cleanText(c.text, 900),
      }));
  } catch {
    return [];
  }
}

async function fetchGitHubReadmeSummary(parsedUrl, timeoutMs = 4500) {
  const parts = parsedUrl.pathname.split('/').filter(Boolean);
  if (parts.length < 2) return null;
  const owner = parts[0];
  const repo = parts[1].replace(/\.git$/i, '');
  if (!owner || !repo) return null;
  try {
    const [repoRes, readmeRes] = await Promise.allSettled([
      fetchJson(`https://api.github.com/repos/${owner}/${repo}`, {
        headers: { Accept: 'application/vnd.github+json' },
      }, timeoutMs),
      fetchJson(`https://api.github.com/repos/${owner}/${repo}/readme`, {
        headers: { Accept: 'application/vnd.github+json' },
      }, timeoutMs),
    ]);

    const blocks = [];
    let meta = {};
    if (repoRes.status === 'fulfilled') {
      const r = repoRes.value.data;
      meta = {
        title: r.full_name,
        description: r.description,
        stars: r.stargazers_count,
        forks: r.forks_count,
        language: r.language,
        topics: r.topics || [],
      };
      if (r.description) {
        blocks.push({ type: 'quote', text: r.description });
      }
      if ((r.topics || []).length > 0) {
        blocks.push({
          type: 'list',
          items: [
            `Stars: ${(r.stargazers_count || 0).toLocaleString()} · Forks: ${(r.forks_count || 0).toLocaleString()} · Primary Language: ${r.language || 'Multi'}`,
            `Topics: ${r.topics.slice(0, 8).join(', ')}`,
          ],
        });
      }
    }

    if (readmeRes.status === 'fulfilled' && readmeRes.value.data?.content) {
      const md = Buffer.from(readmeRes.value.data.content, 'base64').toString('utf8');
      const lines = md
        .replace(/```[\s\S]*?```/g, '')
        .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
        .replace(/\[\s*\]\([^)]*\)/g, '')
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .split(/\r?\n/)
        .map((l) => l.replace(/^>\s*/, '').trim())
        .filter((l) => l && !l.startsWith('<') && !l.startsWith('---') && !l.startsWith('[![') && !/^\|[-:\s|]+\|$/.test(l));

      for (const line of lines.slice(0, 45)) {
        if (line.startsWith('#')) {
          blocks.push({ type: 'heading', text: line.replace(/^#+\s*/, '') });
        } else if (line.length > 24) {
          blocks.push({ type: 'paragraph', text: cleanText(line.replace(/[*`]/g, ''), 550) });
        }
      }
    }

    if (blocks.length === 0) return null;
    const plain = blocksToPlainText(blocks);
    const summary = buildSummary100to200([meta.description, plain], {
      title: meta.title || `${owner}/${repo}`,
      minWords: 100,
      maxWords: 200,
    });
    const summaryWordCount = countWords(summary);
    const articleWordCount = Math.max(countWords(plain), summaryWordCount);
    const keyPoints = extractKeyPoints(plain || summary, 3, meta.title || '');
    return {
      meta,
      blocks,
      imageUrl: `https://opengraph.githubassets.com/1/${owner}/${repo}`,
      summary,
      summaryWordCount,
      contentText: plain.slice(0, 2200),
      articleWordCount,
      keyPoints,
      readMinutes: Math.max(1, Math.ceil(articleWordCount / 220)),
    };
  } catch {
    return null;
  }
}

export async function fetchArticleDigest(rawUrl, { timeoutMs = 3400, fallbackTitle = '', fallbackSummary = '', discussionUrl = '' } = {}) {
  if (!rawUrl || typeof rawUrl !== 'string' || !/^https?:\/\//i.test(rawUrl)) return null;

  let safeParsed;
  try {
    safeParsed = await assertSafePublicUrl(rawUrl);
  } catch {
    return null;
  }
  const normalizedUrl = safeParsed.toString();

  const cached = digestCache.get(normalizedUrl);
  if (cached && Date.now() - cached.ts < DIGEST_CACHE_TTL_MS) {
    return cached.data;
  }

  let digest = null;

  // Fast structured path for GitHub repositories
  if (safeParsed.hostname === 'github.com' && safeParsed.pathname.split('/').filter(Boolean).length >= 2) {
    const gh = await fetchGitHubReadmeSummary(safeParsed, Math.min(timeoutMs, 3000));
    if (gh) {
      digest = {
        url: normalizedUrl,
        imageUrl: gh.imageUrl,
        summary: gh.summary,
        summaryWordCount: gh.summaryWordCount,
        contentText: gh.contentText,
        articleWordCount: gh.articleWordCount,
        keyPoints: gh.keyPoints,
        readMinutes: gh.readMinutes,
        contentFetched: gh.summaryWordCount >= 40,
      };
    }
  } else if (!/\.(pdf|zip|png|jpg|jpeg|webp|mp4|mp3)$/i.test(safeParsed.pathname) || safeParsed.hostname.endsWith('arxiv.org')) {
    const targetFetchUrl = normalizeFetchTargetUrl(safeParsed);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(targetFetchUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        },
        redirect: 'follow',
        signal: controller.signal,
      });

      if (res.ok) {
        const ctype = String(res.headers.get('content-type') || '').toLowerCase();
        if (ctype.includes('text/html') || ctype.includes('xhtml')) {
          const html = await streamHtml(res, MAX_DIGEST_HTML_BYTES);
          const extracted = extractPageDigestFromHtml(html, targetFetchUrl, {
            fallbackTitle,
            fallbackSummary,
          });
          digest = {
            url: normalizedUrl,
            imageUrl: extracted.imageUrl,
            summary: extracted.summary,
            summaryWordCount: extracted.summaryWordCount,
            contentText: extracted.contentText,
            articleWordCount: extracted.articleWordCount,
            keyPoints: extracted.keyPoints,
            readMinutes: extracted.readMinutes,
            contentFetched: extracted.articleWordCount >= 60,
          };

          // Prime the in-app reader cache too when rich blocks were extracted
          if (extracted.blocks.length >= 2 && extracted.articleWordCount >= 100) {
            cacheArticle(`${normalizedUrl}|`, {
              url: normalizedUrl,
              title: extracted.title || fallbackTitle || normalizedUrl,
              siteName: extracted.siteName || safeParsed.hostname.replace(/^www\./, ''),
              author: extracted.author,
              publishedAt: extracted.publishedAt,
              leadImage: extracted.imageUrl,
              readMinutes: extracted.readMinutes,
              wordCount: extracted.articleWordCount,
              summary: extracted.summary,
              summaryWordCount: extracted.summaryWordCount,
              keyPoints: extracted.keyPoints,
              blocks: extracted.blocks,
              hnComments: [],
              partialFallback: false,
            });
          }
        }
      }
    } catch {
      // swallow upstream errors gracefully
    } finally {
      clearTimeout(timer);
    }
  }

  // If primary page was paywalled / JS-only and yielded < 80 words, pull real HN discussion context
  if ((!digest || digest.summaryWordCount < 80) && discussionUrl && /news\.ycombinator\.com\/item\?id=\d+/i.test(discussionUrl)) {
    const comments = await fetchHnDiscussion(discussionUrl, Math.min(timeoutMs, 2600));
    if (comments.length > 0) {
      const commentCorpus = comments.map((c) => c.text).join(' ');
      const mergedSummary = buildSummary100to200(
        [digest?.summary || '', fallbackSummary || '', commentCorpus],
        { title: fallbackTitle, minWords: 100, maxWords: 200 }
      );
      const mergedCount = countWords(mergedSummary);
      if (mergedCount > (digest?.summaryWordCount || 0)) {
        digest = {
          url: normalizedUrl,
          imageUrl: digest?.imageUrl || null,
          summary: mergedSummary,
          summaryWordCount: mergedCount,
          contentText: (digest?.contentText || commentCorpus).slice(0, 2200),
          articleWordCount: Math.max(digest?.articleWordCount || 0, countWords(commentCorpus), mergedCount),
          keyPoints: extractKeyPoints(commentCorpus || mergedSummary, 3, fallbackTitle),
          readMinutes: Math.max(1, Math.ceil(Math.max(digest?.articleWordCount || 0, countWords(commentCorpus)) / 220)),
          contentFetched: mergedCount >= 60,
        };
      }
    }
  }

  if (digest) {
    cacheDigest(normalizedUrl, digest);
  }
  return digest;
}

export async function readArticleInApp({ url, fallbackSummary = '', fallbackTitle = '', discussionUrl = '' }) {
  const safeParsed = await assertSafePublicUrl(url);
  const normalizedUrl = safeParsed.toString();
  const cacheKey = `${normalizedUrl}|${discussionUrl || ''}`;

  const cached = articleCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < ARTICLE_CACHE_TTL_MS) {
    return { ...cached.data, cached: true };
  }

  const hnPromise = discussionUrl ? fetchHnDiscussion(discussionUrl) : Promise.resolve([]);

  // Special fast path for GitHub repositories
  if (safeParsed.hostname === 'github.com' && safeParsed.pathname.split('/').filter(Boolean).length >= 2) {
    const [gh, hnComments] = await Promise.all([fetchGitHubReadmeSummary(safeParsed), hnPromise]);
    if (gh) {
      const data = {
        url: normalizedUrl,
        title: gh.meta.title || fallbackTitle || normalizedUrl,
        siteName: 'GitHub',
        author: safeParsed.pathname.split('/').filter(Boolean)[0],
        publishedAt: null,
        leadImage: gh.imageUrl,
        readMinutes: gh.readMinutes,
        wordCount: gh.articleWordCount,
        summary: gh.summary,
        summaryWordCount: gh.summaryWordCount,
        keyPoints: gh.keyPoints,
        blocks: gh.blocks,
        hnComments,
        partialFallback: false,
      };
      cacheArticle(cacheKey, data);
      return data;
    }
  }

  const targetFetchUrl = normalizeFetchTargetUrl(safeParsed);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5800);

  let blocks = [];
  let title = fallbackTitle;
  let siteName = safeParsed.hostname.replace(/^www\./, '');
  let author = null;
  let publishedAt = null;
  let leadImage = null;
  let summary = '';
  let summaryWordCount = 0;
  let keyPoints = [];
  let wordCount = 0;
  let partialFallback = false;

  try {
    const res = await fetch(targetFetchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      redirect: 'follow',
      signal: controller.signal,
    });

    if (res.ok) {
      const ctype = String(res.headers.get('content-type') || '').toLowerCase();
      if (ctype.includes('text/html') || ctype.includes('xhtml')) {
        const html = await streamHtml(res, MAX_HTML_BYTES);
        const extracted = extractPageDigestFromHtml(html, targetFetchUrl, {
          fallbackTitle,
          fallbackSummary,
        });
        title = extracted.title || fallbackTitle;
        siteName = extracted.siteName || siteName;
        author = extracted.author;
        publishedAt = extracted.publishedAt;
        leadImage = decodeImageUrl(extracted.imageUrl, targetFetchUrl);
        blocks = extracted.blocks;
        summary = extracted.summary;
        summaryWordCount = extracted.summaryWordCount;
        keyPoints = extracted.keyPoints;
        wordCount = extracted.articleWordCount;
      }
    }
  } catch {
    partialFallback = true;
  } finally {
    clearTimeout(timer);
  }

  const hnComments = await hnPromise;

  if (blocks.length === 0) {
    partialFallback = true;
    const desc =
      fallbackSummary ||
      'Full article body was restricted by the remote host, so the synced summary and discussion are shown here inside Aetheria.';
    blocks = [{ type: 'paragraph', text: desc }];
  }

  if (!summary || summaryWordCount < 85) {
    const bodyText = blocksToPlainText(blocks);
    const hnCorpus = hnComments.map((c) => c.text).join(' ');
    summary = buildSummary100to200([bodyText, fallbackSummary, hnCorpus], {
      title: title || fallbackTitle,
      minWords: 100,
      maxWords: 200,
    });
    summaryWordCount = countWords(summary);
    if (keyPoints.length < 2) {
      keyPoints = extractKeyPoints([bodyText, hnCorpus, summary], 3, title || fallbackTitle);
    }
  }

  const calculatedWordCount = Math.max(wordCount, countWords(blocksToPlainText(blocks)), summaryWordCount);

  const data = {
    url: normalizedUrl,
    title: title || fallbackTitle || normalizedUrl,
    siteName,
    author,
    publishedAt,
    leadImage,
    readMinutes: Math.max(1, Math.ceil(calculatedWordCount / 220)),
    wordCount: calculatedWordCount,
    summary,
    summaryWordCount,
    keyPoints,
    blocks,
    hnComments,
    partialFallback,
  };

  cacheArticle(cacheKey, data);
  return data;
}

function cacheArticle(key, data) {
  if (articleCache.size >= MAX_ARTICLE_CACHE) {
    const oldest = articleCache.keys().next().value;
    if (oldest) articleCache.delete(oldest);
  }
  articleCache.set(key, { ts: Date.now(), data });
}

function cacheDigest(key, data) {
  if (digestCache.size >= MAX_DIGEST_CACHE) {
    const oldest = digestCache.keys().next().value;
    if (oldest) digestCache.delete(oldest);
  }
  digestCache.set(key, { ts: Date.now(), data });
}
