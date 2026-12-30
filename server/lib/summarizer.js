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
  '&rsquo;': '’',
  '&lsquo;': '‘',
  '&rdquo;': '”',
  '&ldquo;': '“',
  '&middot;': '·',
};

const STOP_WORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'also', 'am', 'an', 'and', 'any',
  'are', 'as', 'at', 'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both',
  'but', 'by', 'can', 'could', 'did', 'do', 'does', 'doing', 'down', 'during', 'each', 'few',
  'for', 'from', 'further', 'get', 'got', 'had', 'has', 'have', 'having', 'he', 'her', 'here',
  'hers', 'him', 'his', 'how', 'if', 'in', 'into', 'is', 'it', 'its', 'just', 'like', 'make',
  'may', 'me', 'more', 'most', 'much', 'my', 'new', 'no', 'not', 'now', 'of', 'off', 'on',
  'once', 'only', 'or', 'other', 'our', 'out', 'over', 'own', 'same', 'she', 'should', 'so',
  'some', 'such', 'than', 'that', 'the', 'their', 'them', 'then', 'there', 'these', 'they',
  'this', 'those', 'through', 'to', 'too', 'under', 'until', 'up', 'very', 'was', 'we', 'were',
  'what', 'when', 'where', 'which', 'while', 'who', 'why', 'will', 'with', 'would', 'you', 'your',
]);

const HIGH_VALUE_TERMS = new Set([
  'ai', 'llm', 'llms', 'model', 'models', 'agent', 'agents', 'agentic', 'benchmark', 'benchmarks',
  'training', 'inference', 'reasoning', 'safety', 'alignment', 'security', 'exploit', 'attack',
  'valuation', 'billion', 'million', 'revenue', 'funding', 'pricing', 'cost', 'gpu', 'gpus',
  'nvidia', 'openai', 'anthropic', 'claude', 'gemini', 'deepseek', 'llama', 'qwen', 'mistral',
  'open-source', 'weights', 'dataset', 'paper', 'research', 'study', 'results', 'accuracy',
  'latency', 'throughput', 'tokens', 'context', 'memory', 'rag', 'mcp', 'api', 'developer',
  'developers', 'enterprise', 'release', 'released', 'launched', 'update', 'browser', 'coding',
  'code', 'hallucination', 'evaluation', 'evals', 'policy', 'regulation', 'copyright', 'privacy',
]);

const BOILERPLATE_PATTERNS = [
  /^(cookie|cookies|we use cookies|accept all|manage preferences)/i,
  /^(subscribe|sign up|log in|login|register|create an account|join our newsletter)/i,
  /^(privacy policy|terms of service|terms of use|all rights reserved|copyright ©)/i,
  /^(advertisement|sponsored content|promoted|read more:|related articles:|share this)/i,
  /^(follow us on|click here to|continue reading on medium|view the full article)/i,
  /^(image credit|photo by|illustration by|credit:|source:)/i,
  /^(skip to content|table of contents|comments are closed|loading\.\.\.)/i,
  /^(editor in chief|vp\s*&\s*gm|senior reporter|staff writer|managing editor)\b/i,
  /\b(techcrunch disrupt|startup battlefield|early peek at the next|be at the front of the line)\b/i,
  /\b(subscribe to our newsletter|enter your email address|turn on javascript|enable cookies)\b/i,
  /\b(appeared first on|continue reading\s*→?|read the full story at)\b/i,
];

const ABBREVIATIONS = new Set([
  'mr', 'mrs', 'ms', 'dr', 'prof', 'sr', 'jr', 'st', 'vs', 'etc', 'eg', 'ie', 'fig', 'eq', 'inc',
  'ltd', 'co', 'corp', 'jan', 'feb', 'mar', 'apr', 'jun', 'jul', 'aug', 'sep', 'sept', 'oct',
  'nov', 'dec', 'no', 'vol', 'pp', 'al', 'ed',
]);

export function decodeHtmlText(input, maxLength = 0) {
  if (!input) return '';
  let str = typeof input === 'string' ? input : String(input?.['#text'] ?? input ?? '');
  str = str.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
  str = str.replace(/<script\b[\s\S]*?<\/script>/gi, ' ');
  str = str.replace(/<style\b[\s\S]*?<\/style>/gi, ' ');
  str = str.replace(/<br\s*\/?>/gi, ' ');
  str = str.replace(/<\/(p|div|li|h[1-6]|blockquote|tr)>/gi, '. ');
  str = str.replace(/<[^>]+>/g, ' ');
  str = str.replace(/&#(\d+);/g, (_, dec) => {
    const code = Number(dec);
    return Number.isFinite(code) && code > 0 && code < 0x10ffff ? String.fromCharCode(code) : ' ';
  });
  str = str.replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
    const code = parseInt(hex, 16);
    return Number.isFinite(code) && code > 0 && code < 0x10ffff ? String.fromCharCode(code) : ' ';
  });
  str = str.replace(
    /&(amp|lt|gt|quot|#39|apos|nbsp|mdash|ndash|hellip|rsquo|lsquo|rdquo|ldquo|middot);/gi,
    (m) => NAMED_ENTITIES[m.toLowerCase()] ?? m
  );
  // Collapse double punctuation created by block boundary replacement
  str = str.replace(/([.!?])\s*\./g, '$1');
  str = str.replace(/\s+/g, ' ').trim();
  if (maxLength && str.length > maxLength) {
    return `${str.slice(0, maxLength - 1).trimEnd()}…`;
  }
  return str;
}

export function decodeImageUrl(raw, baseUrl = '') {
  if (!raw || typeof raw !== 'string') return null;
  let cleaned = raw
    .replace(/&#0*38;|&#x0*26;|&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .trim();
  if (!cleaned || /(1x1|pixel|blank|favicon|doubleclick|scorecardresearch|feedburner)/i.test(cleaned)) {
    return null;
  }
  if (cleaned.startsWith('//')) {
    cleaned = `https:${cleaned}`;
  } else if (!/^https?:\/\//i.test(cleaned)) {
    if (!baseUrl) return null;
    try {
      cleaned = new URL(cleaned, baseUrl).toString();
    } catch {
      return null;
    }
  }
  return /^https?:\/\//i.test(cleaned) ? cleaned : null;
}

export function countWords(text = '') {
  if (!text || typeof text !== 'string') return 0;
  const matches = text.match(/[A-Za-z0-9][A-Za-z0-9'’.-]*/g);
  return matches ? matches.length : 0;
}

export function extractMeta(html, names) {
  if (!html) return null;
  for (const key of names) {
    const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re1 = new RegExp(
      `<meta[^>]+(?:property|name)=["']${escaped}["'][^>]+content=["']([^"']+)["']`,
      'i'
    );
    const re2 = new RegExp(
      `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${escaped}["']`,
      'i'
    );
    const m = html.match(re1) || html.match(re2);
    if (m?.[1]) return decodeHtmlText(m[1], 500);
  }
  return null;
}

function isBoilerplateLine(text) {
  if (!text) return true;
  const trimmed = text.trim();
  if (trimmed.length < 18) return true;
  return BOILERPLATE_PATTERNS.some((re) => re.test(trimmed));
}

export function extractReadableBlocks(html, pageUrl = '', allowFallback = true) {
  if (!html || typeof html !== 'string') return [];

  // Special clean extractor for arXiv abstract pages
  if (/arxiv\.org/i.test(pageUrl)) {
    const absMatch = html.match(/<blockquote\s+class=["']abstract[^"']*["'][^>]*>([\s\S]*?)<\/blockquote>/i);
    if (absMatch?.[1]) {
      const abstractText = decodeHtmlText(absMatch[1].replace(/<span[^>]*class=["']descriptor["'][^>]*>[\s\S]*?<\/span>/i, '').replace(/^Abstract:\s*/i, ''));
      if (abstractText.length >= 40) {
        const blocks = [
          { type: 'heading', text: 'Research Abstract' },
          { type: 'paragraph', text: abstractText },
        ];
        const subjMatch = html.match(/<td[^>]*class=["']tablecell subjects["'][^>]*>([\s\S]*?)<\/td>/i);
        if (subjMatch?.[1]) {
          const subjects = decodeHtmlText(subjMatch[1], 240);
          if (subjects) blocks.push({ type: 'quote', text: `Subjects: ${subjects}` });
        }
        return blocks;
      }
    }
  }

  // Prefer <article> or <main> container if substantive
  const articleMatch = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i);
  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  const pickCandidate = (candidate) => (candidate && candidate.length > 500 ? candidate : null);
  let body = pickCandidate(articleMatch?.[1]) || pickCandidate(mainMatch?.[1]) || html;

  // Strip non-article chrome
  body = body
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<nav\b[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<footer\b[\s\S]*?<\/footer>/gi, ' ')
    .replace(/<aside\b[\s\S]*?<\/aside>/gi, ' ')
    .replace(/<form\b[\s\S]*?<\/form>/gi, ' ')
    .replace(/<header\b[\s\S]*?<\/header>/gi, ' ');

  const blocks = [];
  const blockRegex = /<(h1|h2|h3|h4|p|blockquote|pre|ul|ol)\b[^>]*>([\s\S]*?)<\/\1>/gi;
  let match;
  while ((match = blockRegex.exec(body)) !== null && blocks.length < 85) {
    const tag = match[1].toLowerCase();
    const inner = match[2];

    if (tag === 'ul' || tag === 'ol') {
      const listItems = [];
      const liRegex = /<li\b[^>]*>([\s\S]*?)<\/li>/gi;
      let li;
      while ((li = liRegex.exec(inner)) !== null && listItems.length < 15) {
        const text = decodeHtmlText(li[1]);
        if (text.length > 10 && !isBoilerplateLine(text)) listItems.push(text);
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

    const text = decodeHtmlText(inner);
    if (!text) continue;
    if (tag.startsWith('h')) {
      if (text.length >= 4 && text.length <= 200 && !isBoilerplateLine(text)) {
        blocks.push({ type: 'heading', text });
      }
    } else if (tag === 'blockquote') {
      if (text.length >= 20 && !isBoilerplateLine(text)) {
        blocks.push({ type: 'quote', text });
      }
    } else if (text.length >= 30 && !isBoilerplateLine(text)) {
      blocks.push({ type: 'paragraph', text });
    }
  }

  // Fallback for pages where <article>/<main> holds only a teaser (< 70 words)
  const bodyWords = countWords(blocksToPlainText(blocks));
  if (allowFallback && bodyWords < 70 && body !== html) {
    const strippedFallback = extractReadableBlocks(
      html.replace(/<article\b[^>]*>[\s\S]*?<\/article>/i, ' '),
      '',
      false
    );
    if (countWords(blocksToPlainText(strippedFallback)) > bodyWords + 40) {
      return strippedFallback;
    }
  }

  return blocks;
}

export function blocksToPlainText(blocks, includeHeadings = false) {
  if (!Array.isArray(blocks) || blocks.length === 0) return '';
  const parts = [];
  for (const b of blocks) {
    if (!b) continue;
    if (b.type === 'paragraph' || b.type === 'quote') {
      if (b.text) parts.push(b.text);
    } else if (b.type === 'list' && Array.isArray(b.items)) {
      parts.push(b.items.map((it) => (/[.!?]$/.test(it.trim()) ? it.trim() : `${it.trim()}.`)).join(' '));
    } else if (includeHeadings && b.type === 'heading' && b.text) {
      parts.push(b.text);
    }
  }
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

function splitIntoSentences(text) {
  if (!text) return [];
  const normalized = text
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!normalized) return [];

  const sentences = [];
  let buf = '';
  for (let i = 0; i < normalized.length; i += 1) {
    const ch = normalized[i];
    buf += ch;
    if (ch !== '.' && ch !== '!' && ch !== '?') continue;

    const next = normalized[i + 1] || '';
    const next2 = normalized[i + 2] || '';
    // Keep decimals/versions/abbreviations intact
    if (ch === '.') {
      const prevWordMatch = buf.match(/([A-Za-z]+)\.$/);
      const prevWord = prevWordMatch?.[1]?.toLowerCase() || '';
      const prevChar = normalized[i - 1] || '';
      if (/\d/.test(prevChar) && /\d/.test(next)) continue;
      if (ABBREVIATIONS.has(prevWord)) continue;
      if (prevWord.length === 1 && /\s/.test(next) && /[A-Z]/.test(next2)) continue;
    }

    if (next === '' || /\s/.test(next) || (next === '"' || next === '”' || next === '’')) {
      if (next === '"' || next === '”' || next === '’') {
        buf += next;
        i += 1;
      }
      const candidate = buf.trim();
      if (candidate.length >= 20) {
        sentences.push(candidate);
      }
      buf = '';
    }
  }
  const tail = buf.trim();
  if (tail.length >= 20) {
    sentences.push(/[.!?…]$/.test(tail) ? tail : `${tail}.`);
  }
  return sentences;
}

function tokenizeContentWords(text) {
  return (text.toLowerCase().match(/[a-z0-9][a-z0-9-]{2,}/g) || []).filter(
    (w) => !STOP_WORDS.has(w) && w.length >= 3
  );
}

function jaccardSimilarity(tokensA, tokensB) {
  if (tokensA.size === 0 || tokensB.size === 0) return 0;
  let shared = 0;
  for (const t of tokensA) {
    if (tokensB.has(t)) shared += 1;
  }
  const union = tokensA.size + tokensB.size - shared;
  return union > 0 ? shared / union : 0;
}

function trimToMaxWords(text, maxWords) {
  const words = text.trim().split(/\s+/);
  if (words.length <= maxWords) return text.trim();
  const sliced = words.slice(0, maxWords).join(' ');
  // Prefer stopping at a clause boundary near the end
  const boundaryIdx = Math.max(
    sliced.lastIndexOf('; '),
    sliced.lastIndexOf(' — '),
    sliced.lastIndexOf(', ')
  );
  if (boundaryIdx > sliced.length * 0.65) {
    return `${sliced.slice(0, boundaryIdx).trimEnd()}…`;
  }
  return `${sliced.replace(/[,;:\s]+$/, '')}…`;
}

function stripMarkdownArtifacts(text) {
  return text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[\s*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/(?:^|\s)>\s*#+\s*/g, ' ')
    .replace(/(?:^|\s)#{1,6}\s+/g, ' ')
    .replace(/\[\s*\]\(/g, ' ')
    .replace(/\*{1,3}([^*]+)\*{1,3}/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildSummary100to200(sources, { title = '', minWords = 100, maxWords = 200 } = {}) {
  const list = Array.isArray(sources) ? sources : [sources];
  const combinedRaw = list
    .filter((s) => typeof s === 'string' && s.trim().length > 0)
    .map((s) => stripMarkdownArtifacts(decodeHtmlText(s)))
    .join(' ');

  if (!combinedRaw) return '';

  const rawSentences = splitIntoSentences(combinedRaw);
  const titleTokens = new Set(tokenizeContentWords(title));

  // Filter boilerplate, duplicates, and ultra-short/run-on noise
  const candidates = [];
  const seenSets = [];

  for (let i = 0; i < rawSentences.length; i += 1) {
    let sentence = rawSentences[i].replace(/\s+/g, ' ').trim();
    // Clean stray orphan closing quotes or trailing ellipsis noise from RSS/HTML extraction
    sentence = sentence
      .replace(/^[”"’']\s+(?=[A-Z])/g, '')
      .replace(/\s*\[\.\.\.\]\s*$/g, '…')
      .replace(/\s*Read more.*$/i, '')
      .replace(/^(?:Figure|Fig\.)\s+\d+:[^.!?]{0,120}(?=\b[A-Z][a-z]+(?:-[a-z]+)?\s+(?:already|now|is|are|was|were|supports|delivers|uses|shows|has|have)\b)/i, '')
      .trim();
    const wc = countWords(sentence);
    if (wc < 5 || isBoilerplateLine(sentence)) continue;
    // Drop sentences that just mirror the headline verbatim
    const tokens = tokenizeContentWords(sentence);
    const tokenSet = new Set(tokens);
    if (titleTokens.size >= 4 && jaccardSimilarity(tokenSet, titleTokens) > 0.85 && rawSentences.length > 2) {
      continue;
    }
    // Skip near-duplicates
    const dup = seenSets.some((prev) => jaccardSimilarity(tokenSet, prev) > 0.72);
    if (dup) continue;
    seenSets.push(tokenSet);

    candidates.push({
      index: candidates.length,
      text: sentence,
      wordCount: wc,
      tokens,
      tokenSet,
    });
  }

  if (candidates.length === 0) {
    const cleanedFallback = combinedRaw.trim();
    return countWords(cleanedFallback) > maxWords
      ? trimToMaxWords(cleanedFallback, maxWords)
      : cleanedFallback;
  }

  // If total unique text already fits cleanly inside maxWords, return all of it in reading order
  const totalAvailableWords = candidates.reduce((sum, c) => sum + c.wordCount, 0);
  if (totalAvailableWords <= maxWords) {
    return candidates.map((c) => c.text).join(' ');
  }

  // Build normalized term frequencies across all candidates
  const tf = new Map();
  for (const c of candidates) {
    for (const tok of c.tokens) {
      tf.set(tok, (tf.get(tok) || 0) + 1);
    }
  }
  const maxTf = Math.max(1, ...tf.values());

  // Score every sentence for informativeness, novelty, position, and title relevance
  for (const c of candidates) {
    const tfScore =
      c.tokens.length > 0
        ? c.tokens.reduce((sum, tok) => sum + (tf.get(tok) || 0) / maxTf, 0) /
          Math.pow(c.tokens.length, 0.7)
        : 0;

    let titleOverlap = 0;
    for (const tok of c.tokenSet) {
      if (titleTokens.has(tok)) titleOverlap += 1;
    }
    const titleScore = titleTokens.size > 0 ? Math.min(1, titleOverlap / Math.max(2, titleTokens.size * 0.6)) : 0;

    let posBoost = 0;
    if (c.index === 0) posBoost = 1.45;
    else if (c.index === 1) posBoost = 1.05;
    else if (c.index === 2) posBoost = 0.7;
    else if (c.index === candidates.length - 1 && candidates.length >= 6) posBoost = 0.35;

    let infoBonus = 0;
    if (/\d+(?:\.\d+)?%|\$\d|\b\d+\s*(?:billion|million|thousand|x|ms|gb|tb|b|m)\b/i.test(c.text)) {
      infoBonus += 0.48;
    }
    const domainHits = c.tokens.filter((tok) => HIGH_VALUE_TERMS.has(tok)).length;
    infoBonus += Math.min(0.65, domainHits * 0.16);

    // Sweet-spot length reward (11–36 words read cleanly)
    const lenFactor =
      c.wordCount >= 11 && c.wordCount <= 36
        ? 1.0
        : c.wordCount < 11
          ? 0.72
          : Math.max(0.58, 1 - (c.wordCount - 36) / 90);

    c.score = (tfScore * 1.15 + titleScore * 0.8 + posBoost + infoBonus) * lenFactor;
  }

  // Target ~155 words (dead center of 100–200) while strictly respecting [minWords, maxWords]
  const targetMax = maxWords;
  const selected = [];
  const chosenIndices = new Set();
  let currentWords = 0;

  // Always seed with the opening context sentence if it's crisp (<= 55 words)
  if (candidates[0] && candidates[0].wordCount <= 55) {
    selected.push(candidates[0]);
    chosenIndices.add(0);
    currentWords += candidates[0].wordCount;
  }

  const byScore = [...candidates].sort((a, b) => b.score - a.score);

  for (const cand of byScore) {
    if (chosenIndices.has(cand.index)) continue;
    // Slight redundancy check against already chosen sentences
    const tooSimilar = selected.some((s) => jaccardSimilarity(cand.tokenSet, s.tokenSet) > 0.56);
    if (tooSimilar) continue;
    if (currentWords + cand.wordCount <= targetMax) {
      selected.push(cand);
      chosenIndices.add(cand.index);
      currentWords += cand.wordCount;
      if (currentWords >= 165) break;
    }
  }

  // If still below minWords, top up with unused natural-order sentences that fit cleanly
  if (currentWords < minWords) {
    for (const cand of candidates) {
      if (chosenIndices.has(cand.index)) continue;
      if (currentWords + cand.wordCount <= targetMax) {
        selected.push(cand);
        chosenIndices.add(cand.index);
        currentWords += cand.wordCount;
        if (currentWords >= minWords + 25) break;
      }
    }
  }

  // Restore original reading order for smooth prose flow
  selected.sort((a, b) => a.index - b.index);
  let output = selected.map((s) => s.text).join(' ').replace(/\s+/g, ' ').trim();

  // Last-resort trim if the very first selected sentence itself exceeded maxWords
  if (countWords(output) > maxWords) {
    output = trimToMaxWords(output, maxWords);
  }
  return output;
}

export function extractKeyPoints(sources, maxPoints = 3, title = '') {
  const text = Array.isArray(sources) ? sources.filter(Boolean).join(' ') : String(sources || '');
  const sentences = splitIntoSentences(decodeHtmlText(text));
  const titleTokens = new Set(tokenizeContentWords(title));
  const chosen = [];
  const chosenSets = [];

  for (const raw of sentences) {
    const clean = raw.replace(/\s+/g, ' ').trim();
    const wc = countWords(clean);
    if (wc < 8 || wc > 34 || isBoilerplateLine(clean)) continue;
    const set = new Set(tokenizeContentWords(clean));
    if (titleTokens.size >= 4 && jaccardSimilarity(set, titleTokens) > 0.85) continue;
    if (chosenSets.some((prev) => jaccardSimilarity(set, prev) > 0.45)) continue;
    chosen.push(clean);
    chosenSets.push(set);
    if (chosen.length >= maxPoints) break;
  }

  return chosen;
}

export function extractPageDigestFromHtml(html, pageUrl, { fallbackTitle = '', fallbackSummary = '' } = {}) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title =
    extractMeta(html, ['og:title', 'twitter:title']) ||
    (titleMatch?.[1] ? decodeHtmlText(titleMatch[1], 220) : '') ||
    fallbackTitle;
  const siteName = extractMeta(html, ['og:site_name']) || safeHost(pageUrl);
  const author = extractMeta(html, ['author', 'article:author', 'twitter:creator']);
  const publishedAt = extractMeta(html, ['article:published_time', 'og:updated_time', 'pubdate']);
  const rawImg = extractMeta(html, ['og:image', 'og:image:secure_url', 'twitter:image', 'twitter:image:src']);
  const imageUrl = decodeImageUrl(rawImg, pageUrl);

  const metaDesc = extractMeta(html, ['og:description', 'description', 'twitter:description']) || '';
  const blocks = extractReadableBlocks(html, pageUrl);
  const bodyPlainText = blocksToPlainText(blocks);
  const rawWordCount = countWords(bodyPlainText);

  const summarySources = [];
  if (bodyPlainText.length > 0) summarySources.push(bodyPlainText);
  if (rawWordCount < 110 && metaDesc.length > 40) summarySources.push(metaDesc);
  if (rawWordCount < 110 && fallbackSummary && fallbackSummary.length > 35) summarySources.push(fallbackSummary);

  const summary = buildSummary100to200(summarySources, { title, minWords: 100, maxWords: 200 });
  const summaryWordCount = countWords(summary);
  const keyPoints = extractKeyPoints(bodyPlainText || summary, 3, title);
  const effectiveWordCount = Math.max(rawWordCount, summaryWordCount);

  return {
    title,
    siteName,
    author,
    publishedAt,
    imageUrl,
    blocks,
    contentText: bodyPlainText.slice(0, 2200),
    articleWordCount: effectiveWordCount,
    summary,
    summaryWordCount,
    keyPoints,
    readMinutes: Math.max(1, Math.ceil(effectiveWordCount / 220)),
  };
}

function safeHost(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}
