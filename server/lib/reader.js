import dns from 'node:dns/promises';
import net from 'node:net';
import { cleanText, fetchJson } from './fetcher.js';

const ARTICLE_CACHE_TTL_MS = 15 * 60 * 1000;
const MAX_ARTICLE_CACHE = 200;
const MAX_HTML_BYTES = 1_200_000;

const articleCache = new Map();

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

async function assertSafePublicUrl(rawUrl) {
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

function decodeHtml(str) {
  return cleanText(str, 0);
}

function extractMeta(html, names) {
  for (const key of names) {
    const re1 = new RegExp(
      `<meta[^>]+(?:property|name)=["']${key}["'][^>]+content=["']([^"']+)["']`,
      'i'
    );
    const re2 = new RegExp(
      `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${key}["']`,
      'i'
    );
    const m = html.match(re1) || html.match(re2);
    if (m?.[1]) return cleanText(m[1], 500);
  }
  return null;
}

function extractReadableBlocks(html) {
  // Prefer <article> or <main> container if present
  const articleMatch = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i);
  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  let body = articleMatch?.[1] || mainMatch?.[1] || html;

  // Strip non-article chrome
  body = body
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<nav\b[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<header\b[\s\S]*?<\/header>/gi, ' ')
    .replace(/<footer\b[\s\S]*?<\/footer>/gi, ' ')
    .replace(/<aside\b[\s\S]*?<\/aside>/gi, ' ')
    .replace(/<form\b[\s\S]*?<\/form>/gi, ' ');

  const blocks = [];
  const blockRegex = /<(h1|h2|h3|h4|p|blockquote|pre|ul|ol)\b[^>]*>([\s\S]*?)<\/\1>/gi;
  let match;
  while ((match = blockRegex.exec(body)) !== null && blocks.length < 75) {
    const tag = match[1].toLowerCase();
    const inner = match[2];

    if (tag === 'ul' || tag === 'ol') {
      const listItems = [];
      const liRegex = /<li\b[^>]*>([\s\S]*?)<\/li>/gi;
      let li;
      while ((li = liRegex.exec(inner)) !== null && listItems.length < 15) {
        const text = decodeHtml(li[1]);
        if (text.length > 8) listItems.push(text);
      }
      if (listItems.length > 0) {
        blocks.push({ type: 'list', items: listItems });
      }
      continue;
    }

    if (tag === 'pre') {
      const codeText = inner.replace(/<[^>]+>/g, '').trim();
      if (codeText.length > 6 && codeText.length < 2500) {
        blocks.push({ type: 'code', text: codeText });
      }
      continue;
    }

    const text = decodeHtml(inner);
    if (!text) continue;
    if (tag.startsWith('h')) {
      if (text.length >= 4 && text.length <= 200) {
        blocks.push({ type: 'heading', text });
      }
    } else if (tag === 'blockquote') {
      if (text.length >= 16) blocks.push({ type: 'quote', text });
    } else if (text.length >= 28) {
      // Filter common cookie/nav boilerplate
      if (!/^(cookie|subscribe|sign up|log in|accept all|privacy policy|terms of service|advertisement)/i.test(text)) {
        blocks.push({ type: 'paragraph', text });
      }
    }
  }

  return blocks;
}

async function fetchHnDiscussion(discussionUrl) {
  const m = String(discussionUrl || '').match(/id=(\d+)/);
  if (!m?.[1]) return [];
  try {
    const { data } = await fetchJson(`https://hn.algolia.com/api/v1/items/${m[1]}`, {}, 4500);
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

async function fetchGitHubReadmeSummary(parsedUrl) {
  const parts = parsedUrl.pathname.split('/').filter(Boolean);
  if (parts.length < 2) return null;
  const owner = parts[0];
  const repo = parts[1];
  try {
    const [repoRes, readmeRes] = await Promise.allSettled([
      fetchJson(`https://api.github.com/repos/${owner}/${repo}`, {
        headers: { Accept: 'application/vnd.github+json' },
      }, 4500),
      fetchJson(`https://api.github.com/repos/${owner}/${repo}/readme`, {
        headers: { Accept: 'application/vnd.github+json' },
      }, 4500),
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
        .replace(/!\[[^\]]*\]\([^)]+\)/g, '')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith('<') && !l.startsWith('---') && !l.startsWith('[!['));

      for (const line of lines.slice(0, 40)) {
        if (line.startsWith('#')) {
          blocks.push({ type: 'heading', text: line.replace(/^#+\s*/, '') });
        } else if (line.length > 24) {
          blocks.push({ type: 'paragraph', text: cleanText(line.replace(/[*`]/g, ''), 550) });
        }
      }
    }

    if (blocks.length === 0) return null;
    return { meta, blocks };
  } catch {
    return null;
  }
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
        leadImage: null,
        readMinutes: Math.max(1, Math.ceil(gh.blocks.length / 6)),
        blocks: gh.blocks,
        hnComments,
        partialFallback: false,
      };
      cacheArticle(cacheKey, data);
      return data;
    }
  }

  // Special clean path for arXiv PDF -> arXiv abstract page
  let targetFetchUrl = normalizedUrl;
  if (safeParsed.hostname.endsWith('arxiv.org') && safeParsed.pathname.startsWith('/pdf/')) {
    targetFetchUrl = `https://arxiv.org/abs/${safeParsed.pathname.replace(/^\/pdf\//, '').replace(/\.pdf$/, '')}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);

  let blocks = [];
  let title = fallbackTitle;
  let siteName = safeParsed.hostname.replace(/^www\./, '');
  let author = null;
  let publishedAt = null;
  let leadImage = null;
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
        const reader = res.body?.getReader();
        let html = '';
        if (reader) {
          const decoder = new TextDecoder();
          while (html.length < MAX_HTML_BYTES) {
            const { done, value } = await reader.read();
            if (done) break;
            html += decoder.decode(value, { stream: true });
          }
          await reader.cancel().catch(() => {});
        } else {
          html = (await res.text()).slice(0, MAX_HTML_BYTES);
        }

        const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
        title =
          extractMeta(html, ['og:title', 'twitter:title']) ||
          (titleMatch?.[1] ? cleanText(titleMatch[1], 220) : '') ||
          fallbackTitle;
        siteName = extractMeta(html, ['og:site_name']) || siteName;
        author = extractMeta(html, ['author', 'article:author']);
        publishedAt = extractMeta(html, ['article:published_time', 'og:updated_time']);
        const rawImg = extractMeta(html, ['og:image', 'og:image:secure_url', 'twitter:image']);
        if (rawImg && /^https?:\/\//i.test(rawImg)) leadImage = rawImg;

        // arXiv abstract extractor
        if (safeParsed.hostname.endsWith('arxiv.org')) {
          const absMatch = html.match(/<blockquote\s+class=["']abstract[^"']*["'][^>]*>([\s\S]*?)<\/blockquote>/i);
          if (absMatch?.[1]) {
            const abstractText = decodeHtml(absMatch[1].replace(/^Abstract:\s*/i, ''));
            blocks = [
              { type: 'heading', text: 'Research Abstract' },
              { type: 'paragraph', text: abstractText },
            ];
          }
        }

        if (blocks.length === 0) {
          blocks = extractReadableBlocks(html);
        }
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
    const desc = fallbackSummary || 'Full article body was restricted by the remote host, so the synced summary and discussion are shown here inside Aetheria.';
    blocks = [{ type: 'paragraph', text: desc }];
  }

  const wordCount = blocks
    .map((b) => (b.text ? b.text : (b.items || []).join(' ')))
    .join(' ')
    .split(/\s+/).length;

  const data = {
    url: normalizedUrl,
    title: title || fallbackTitle || normalizedUrl,
    siteName,
    author,
    publishedAt,
    leadImage,
    readMinutes: Math.max(1, Math.ceil(wordCount / 220)),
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
