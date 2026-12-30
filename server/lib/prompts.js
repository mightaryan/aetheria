import { CURATED_PRO_PROMPTS } from '../config/sources.js';
import { cleanText, fetchJson, fetchWithTimeout, hashCode, safeIsoDate } from './fetcher.js';

const AWESOME_PROMPTS_CSV_URL =
  'https://raw.githubusercontent.com/f/awesome-chatgpt-prompts/main/prompts.csv';
const CHUNK_BYTES = 110_000;
const PROMPT_CACHE_TTL_MS = 10 * 60 * 1000;

let awesomeChunksLoaded = 0;
let cachedAwesomePrompts = [];
let cachedDevToGuides = [];
let cachedHfDatasets = [];
let lastPromptSyncTs = 0;
let inFlightPromptFetch = null;

function parseCsvRows(csvText, hasHeader) {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i += 1) {
    const ch = csvText[i];
    const next = csvText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && next === '\n') i += 1;
      row.push(cell);
      if (row.length >= 2 && row.some((v) => v.trim())) {
        rows.push(row);
      }
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  // Note: purposefully drop trailing incomplete row on byte-range chunk boundaries
  if (rows.length > 0 && hasHeader) {
    rows.shift();
  }
  return rows;
}

function classifyPromptCategory(act = '', promptText = '', forDevs = false) {
  const hay = `${act} ${promptText}`.toLowerCase();
  if (/(midjourney|dall-e|image|svg|design|art|video|3d|cinematic|photo|logo|render)/i.test(hay)) {
    return 'Image & 3D Visuals';
  }
  if (forDevs || /(developer|terminal|linux|python|javascript|sql|code|regex|git|docker|api|ethereum|debug|engineer)/i.test(hay)) {
    return 'Coding & Dev';
  }
  if (/(research|academic|paper|tutor|teacher|math|science|explain|study|historian|philosopher)/i.test(hay)) {
    return 'Research & Learning';
  }
  if (/(marketing|seo|business|startup|product manager|sales|recruiter|finance|advisor|consultant)/i.test(hay)) {
    return 'Business & Strategy';
  }
  return 'Writing & Personas';
}

function pickVisualForCategory(category, idx) {
  if (category === 'Image & 3D Visuals') {
    return idx % 2 === 0 ? '/images/mascot-shiba-clay.jpg' : '/images/mascot-fox-clay.jpg';
  }
  if (category === 'Coding & Dev') return '/images/mascot-fox-clay.jpg';
  if (category === 'Research & Learning') return '/images/mascot-owl-clay.jpg';
  if (category === 'Business & Strategy') return '/images/mascot-gift-clay.jpg';
  return null;
}

async function fetchAwesomeChunk(chunkIndex) {
  const start = chunkIndex * CHUNK_BYTES;
  const end = start + CHUNK_BYTES - 1;
  const res = await fetchWithTimeout(
    AWESOME_PROMPTS_CSV_URL,
    { headers: { Range: `bytes=${start}-${end}` } },
    5500
  );
  if (!res.ok && res.status !== 206) {
    throw new Error(`HTTP ${res.status}`);
  }
  const text = await res.text();
  // On subsequent chunks, skip any partial first line before the first clean newline
  const cleanSlice = chunkIndex === 0 ? text : text.slice(text.indexOf('\n') + 1);
  const rows = parseCsvRows(cleanSlice, chunkIndex === 0);

  return rows
    .filter((cols) => cols[0] && cols[1] && cols[1].length > 25)
    .map((cols, idx) => {
      const act = cleanText(cols[0], 110);
      const promptText = cols[1].trim();
      const forDevs = String(cols[2] || '').toUpperCase() === 'TRUE';
      const contributor = cleanText(cols[4] || 'community', 50);
      const category = classifyPromptCategory(act, promptText, forDevs);
      const hasCover = idx % 3 === 0 ? pickVisualForCategory(category, idx) : null;

      return {
        id: `awesome-${hashCode(`${act}-${promptText.slice(0, 40)}`)}`,
        title: act,
        category,
        badge: forDevs ? 'Dev Prompt' : 'Community Role',
        recommendedModel: forDevs ? 'Claude / Antigravity / GPT' : 'ChatGPT / Claude / Gemini',
        summary: cleanText(promptText, 165),
        exampleOutput: `Activates specialized "${act}" persona & constraints inside any LLM.`,
        imageUrl: hasCover,
        source: 'Awesome AI Prompts (GitHub)',
        author: contributor ? `@${contributor}` : 'Open Source',
        url: 'https://github.com/f/awesome-chatgpt-prompts',
        tags: [category.split(' ')[0], forDevs ? 'Developer' : 'Workflow'],
        prompt: promptText,
      };
    });
}

async function fetchDevToPromptGuides() {
  const [r1, r2] = await Promise.allSettled([
    fetchJson('https://dev.to/api/articles?tag=prompts&per_page=18', {}, 5500),
    fetchJson('https://dev.to/api/articles?tag=promptengineering&per_page=12', {}, 5500),
  ]);

  const combined = [];
  for (const res of [r1, r2]) {
    if (res.status === 'fulfilled' && Array.isArray(res.value.data)) {
      for (const a of res.value.data) {
        combined.push({
          id: `prompt-guide-${a.id}`,
          title: cleanText(a.title, 160),
          url: a.url,
          summary: cleanText(a.description, 220),
          source: 'Dev.to Prompts',
          author: a.user?.name || a.user?.username || 'Dev.to',
          avatarUrl: a.user?.profile_image_90 || a.user?.profile_image || null,
          imageUrl: a.cover_image || a.social_image || null,
          publishedAt: safeIsoDate(a.published_at),
          reactions: a.positive_reactions_count ?? 0,
          tags: Array.isArray(a.tag_list) ? a.tag_list.slice(0, 3) : ['prompts'],
        });
      }
    }
  }

  const seen = new Set();
  return combined.filter((g) => {
    if (seen.has(g.url)) return false;
    seen.add(g.url);
    return true;
  });
}

async function fetchHfPromptDatasets() {
  try {
    const { data } = await fetchJson(
      'https://huggingface.co/api/datasets?search=prompts&sort=downloads&limit=8',
      {},
      5000
    );
    if (!Array.isArray(data)) return [];
    return data.map((d) => ({
      id: `hf-prompt-ds-${hashCode(d.id)}`,
      name: d.id,
      downloads: d.downloads ?? 0,
      likes: d.likes ?? 0,
      url: `https://huggingface.co/datasets/${d.id}`,
    }));
  } catch {
    return [];
  }
}

async function ensurePromptsLoaded({ fetchNextChunk = false } = {}) {
  const isFresh =
    cachedAwesomePrompts.length > 0 && Date.now() - lastPromptSyncTs < PROMPT_CACHE_TTL_MS;

  if (isFresh && !fetchNextChunk) {
    return;
  }

  if (inFlightPromptFetch) {
    return inFlightPromptFetch;
  }

  inFlightPromptFetch = (async () => {
    try {
      if (!isFresh) {
        const [chunk0, guides, hfDs] = await Promise.allSettled([
          fetchAwesomeChunk(0),
          fetchDevToPromptGuides(),
          fetchHfPromptDatasets(),
        ]);

        if (chunk0.status === 'fulfilled' && chunk0.value.length > 0) {
          cachedAwesomePrompts = chunk0.value;
          awesomeChunksLoaded = 1;
        }
        if (guides.status === 'fulfilled') cachedDevToGuides = guides.value;
        if (hfDs.status === 'fulfilled') cachedHfDatasets = hfDs.value;
        lastPromptSyncTs = Date.now();
      } else if (fetchNextChunk && awesomeChunksLoaded < 6) {
        const nextItems = await fetchAwesomeChunk(awesomeChunksLoaded);
        if (nextItems.length > 0) {
          const existingIds = new Set(cachedAwesomePrompts.map((p) => p.id));
          const uniqueNew = nextItems.filter((p) => !existingIds.has(p.id));
          cachedAwesomePrompts = [...cachedAwesomePrompts, ...uniqueNew];
          awesomeChunksLoaded += 1;
        }
      }
    } finally {
      inFlightPromptFetch = null;
    }
  })();

  return inFlightPromptFetch;
}

export async function getPromptsCatalog({
  category = 'all',
  q = '',
  page = 1,
  limit = 18,
  fetchMore = false,
} = {}) {
  await ensurePromptsLoaded({ fetchNextChunk: fetchMore });

  const allPrompts = [
    ...CURATED_PRO_PROMPTS.map((p) => ({
      ...p,
      url: 'https://antigravity.google/',
    })),
    ...cachedAwesomePrompts,
  ];

  const catLower = String(category || 'all').toLowerCase();
  const qLower = String(q || '').trim().toLowerCase();

  let filtered = allPrompts;
  if (catLower !== 'all') {
    filtered = filtered.filter((p) => {
      if (catLower === 'pro') return p.source.includes('Aetheria');
      return `${p.category} ${(p.tags || []).join(' ')} ${p.badge}`.toLowerCase().includes(catLower);
    });
  }
  if (qLower) {
    filtered = filtered.filter((p) =>
      `${p.title} ${p.summary} ${p.prompt} ${p.category} ${p.recommendedModel} ${(p.tags || []).join(' ')}`
        .toLowerCase()
        .includes(qLower)
    );
  }

  const total = filtered.length;
  const start = (page - 1) * limit;
  const items = filtered.slice(start, start + limit);

  return {
    total,
    totalCatalog: allPrompts.length,
    chunksLoaded: awesomeChunksLoaded,
    canFetchMoreChunks: awesomeChunksLoaded < 6,
    page,
    limit,
    items,
    guides: cachedDevToGuides,
    datasets: cachedHfDatasets,
  };
}
