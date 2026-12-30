import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fetchWithTimeout } from './fetcher.js';

const CACHE_TTL_MS = 15 * 60 * 1000;
const DISK_CACHE_PATH = path.join(os.tmpdir(), 'aetheria-benchmarks-pricing-v1.json');

let memoryCache = null;
let cacheTs = 0;
let inFlight = null;

try {
  if (fs.existsSync(DISK_CACHE_PATH)) {
    const parsed = JSON.parse(fs.readFileSync(DISK_CACHE_PATH, 'utf8'));
    if (parsed?.pricing?.items?.length && parsed?.benchmarks?.suites?.length) {
      memoryCache = parsed;
      cacheTs = Date.parse(parsed.fetchedAt || '') || 0;
    }
  }
} catch {
  // Ignore invalid disk cache
}

function persistDiskCache(payload) {
  try {
    fs.writeFileSync(DISK_CACHE_PATH, JSON.stringify(payload), 'utf8');
  } catch {
    // Non-fatal in read-only environments
  }
}

function makeHealth(id, name, category, status, latencyMs, itemCount, error = null, note = undefined) {
  return {
    id,
    name,
    category,
    region: 'global',
    regionLabel: 'Global',
    status,
    latencyMs,
    itemCount,
    error,
    note,
    checkedAt: new Date().toISOString(),
  };
}

export function classifyModelOrigin(text = '') {
  const s = text.toLowerCase();
  // China (strict word boundaries to prevent substring collisions like 'kling' in 'inkling')
  if (/(\bdeepseek|\bqwen|\balibaba|\bzhipu|\bglm-|\bzai-org|\bmoonshot|\bkimi\b|\bminimax|\bdoubao|\bbytedance|\bseed-|\bhunyuan|\btencent|\bbaichuan|\b01-ai|\byi-[a-z0-9]|\bstepfun|\bxiaomi|\bmimo\b|\binternlm|\bbaidu|\bernie|\bsensetime|\bkling\b|\bwan\d|\bhy4|\bhy\d)/i.test(s)) {
    return { region: 'china', originLabel: 'China', flag: 'CN' };
  }
  // Korea
  if (/(\bnaver|\bhyperclova|\bupstage|\bsolar\b|\bexaone|\blgai|\bkakao|\bkanana|\brebellions|\bwrtn|\bkorea)/i.test(s)) {
    return { region: 'korea', originLabel: 'Korea', flag: 'KR' };
  }
  // Japan
  if (/(\bsakana|\brakuten|\bpfnet|\bpreferred|\belyza|\bntt\b|\btsuzumi|\bcyberagent|\bjapan)/i.test(s)) {
    return { region: 'japan', originLabel: 'Japan', flag: 'JP' };
  }
  // Europe
  if (/(\bmistral|\bcodestral|\bdevstral|\bpixtral|\bmagistral|\bblack-forest|\bflux\b|\bkyutai|\bstability|\baleph|\bsilo\b|\bpoolside)/i.test(s)) {
    return { region: 'europe', originLabel: 'Europe', flag: 'EU' };
  }
  // India
  if (/(\bsarvam|\bkrutrim|\bai4bharat|\bbharatgen|\bindiaai)/i.test(s)) {
    return { region: 'india', originLabel: 'India', flag: 'IN' };
  }
  // SEA
  if (/(\bsea-lion|\baisingapore|\bsail\b|\bsea-llm)/i.test(s)) {
    return { region: 'sea', originLabel: 'SE Asia', flag: 'SG' };
  }
  // Middle East
  if (/(\btiiuae|\bfalcon|\bjais\b|\binceptionai|\bg42\b|\bhumain)/i.test(s)) {
    return { region: 'middle-east', originLabel: 'Middle East', flag: 'AE' };
  }
  // Canada / UK
  if (/(\bcohere|\bcommand-|\baya-|\bdeepmind)/i.test(s)) {
    return { region: 'canada-uk', originLabel: 'Canada / UK', flag: 'CA' };
  }
  // US Frontier Labs
  if (/(\bopenai|\bgpt-|\bo1\b|\bo3\b|\bo4\b|\bchatgpt|\banthropic|\bclaude|\bgoogle|\bgemini|\bgemma|\bmeta-llama|\bmeta:|\bllama|\bx-ai|\bxai|\bgrok|\bnvidia|\bnemotron|\bamazon|\bnova-|\ballenai|\bolmo|\btulu|\bmicrosoft|\bphi-|\bperplexity|\bsonar\b|\barcee|\bnousresearch|\bhermes|\bdatabricks|\bibm\b|\bgranite|\bthinking ?machines|\binkling)/i.test(s)) {
    return { region: 'us', originLabel: 'US', flag: 'US' };
  }
  return { region: 'global', originLabel: 'Global', flag: 'GL' };
}

function inferProviderName(id = '', fallback = 'Other') {
  const prefix = String(id).split('/')[0]?.toLowerCase() || '';
  const map = {
    openai: 'OpenAI',
    anthropic: 'Anthropic',
    google: 'Google',
    deepseek: 'DeepSeek',
    'deepseek-ai': 'DeepSeek',
    qwen: 'Qwen (Alibaba)',
    'z-ai': 'Zhipu GLM',
    'zai-org': 'Zhipu GLM',
    thudm: 'Zhipu GLM',
    moonshotai: 'Moonshot Kimi',
    minimax: 'MiniMax',
    minimaxai: 'MiniMax',
    bytedance: 'ByteDance',
    'bytedance-seed': 'ByteDance',
    tencent: 'Tencent',
    mistralai: 'Mistral AI',
    'meta-llama': 'Meta',
    'x-ai': 'xAI',
    nvidia: 'NVIDIA',
    cohere: 'Cohere',
    amazon: 'Amazon',
    microsoft: 'Microsoft',
    upstage: 'Upstage (KR)',
    'naver-hyperclovax': 'Naver (KR)',
    'lgai-exaone': 'LG AI (KR)',
    perplexity: 'Perplexity',
    allenai: 'AllenAI',
    nousresearch: 'Nous Research',
    stepfun: 'StepFun',
    '01-ai': '01.AI',
    xiaomi: 'Xiaomi',
  };
  if (map[prefix]) return map[prefix];
  if (prefix) return prefix.charAt(0).toUpperCase() + prefix.slice(1);
  return fallback;
}

function normalizeModelKey(raw = '') {
  return String(raw)
    .toLowerCase()
    .replace(/^(openrouter|openai|anthropic|google|deepseek|qwen|moonshotai|z-ai|zai-org|minimax|mistralai|meta-llama|x-ai|amazon|cohere|nvidia|microsoft|upstage)\//, '')
    .replace(/[:_]/g, '-')
    .replace(/\b(instruct|preview|latest|free|beta|alpha|medium|high|low|thinking|non-thinking|reasoning|base|chat|fp8|bf16|exp|experimental|20\d{6}|20\d{2}-\d{2}-\d{2})\b/g, ' ')
    .replace(/[^a-z0-9.]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractBenchmarkMatchTokens(raw = '') {
  const norm = normalizeModelKey(raw);
  return norm.split(' ').filter((t) => t.length >= 2);
}

function roundPrice(val) {
  if (!Number.isFinite(val) || val < 0) return null;
  if (val === 0) return 0;
  if (val < 0.01) return Number(val.toFixed(5));
  if (val < 1) return Number(val.toFixed(4));
  return Number(val.toFixed(2));
}

function parseAiderYaml(yamlText) {
  const rows = [];
  const blocks = String(yamlText || '').split(/\r?\n(?=- dirname:)/);
  for (const block of blocks) {
    if (!block.trim().startsWith('- dirname:')) continue;
    const getStr = (key) => {
      const m = block.match(new RegExp(`^\\s*-?\\s*${key}:\\s*(.+)$`, 'm'));
      return m ? m[1].trim().replace(/^["']|["']$/g, '') : '';
    };
    const getNum = (key) => {
      const s = getStr(key);
      const n = Number(s);
      return Number.isFinite(n) ? n : null;
    };
    const model = getStr('model');
    const dirname = getStr('dirname');
    const pass2 = getNum('pass_rate_2');
    if (!model || pass2 === null) continue;
    const dateMatch = dirname.match(/^(\d{4}-\d{2}-\d{2})/);
    rows.push({
      model,
      date: dateMatch ? dateMatch[1] : null,
      passRate1: getNum('pass_rate_1'),
      passRate2: pass2,
      testCases: getNum('test_cases'),
      totalCost: getNum('total_cost'),
      wellFormedPct: getNum('percent_cases_well_formed'),
      editFormat: getStr('edit_format') || 'diff',
    });
  }
  return rows;
}

async function fetchOpenRouterPricing() {
  const t0 = Date.now();
  const res = await fetchWithTimeout('https://openrouter.ai/api/v1/models', {}, 12000);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  const list = Array.isArray(json?.data) ? json.data : [];

  const items = [];
  for (const m of list) {
    if (!m?.id || !m?.pricing) continue;
    // Skip duplicate OpenRouter routing variants like :batch / :tee while keeping :free
    if (/:(batch|tee|exacto|extended|floor|nitro)$/i.test(m.id)) continue;
    const rawPrompt = Number(m.pricing.prompt);
    const rawCompletion = Number(m.pricing.completion);
    if (!Number.isFinite(rawPrompt) || !Number.isFinite(rawCompletion)) continue;
    if (rawPrompt < 0 || rawCompletion < 0) continue;

    const inputPer1M = roundPrice(rawPrompt * 1_000_000);
    const outputPer1M = roundPrice(rawCompletion * 1_000_000);
    const cacheRaw = Number(m.pricing.input_cache_read);
    const cacheReadPer1M = Number.isFinite(cacheRaw) && cacheRaw >= 0 ? roundPrice(cacheRaw * 1_000_000) : null;
    const imageRaw = Number(m.pricing.image);
    const imagePerUnit = Number.isFinite(imageRaw) && imageRaw > 0 ? roundPrice(imageRaw) : null;
    const blendedPer1M = roundPrice((3 * inputPer1M + outputPer1M) / 4);

    const inputModalities = Array.isArray(m.architecture?.input_modalities)
      ? m.architecture.input_modalities
      : ['text'];
    const outputModalities = Array.isArray(m.architecture?.output_modalities)
      ? m.architecture.output_modalities
      : ['text'];
    const supportedParams = Array.isArray(m.supported_parameters) ? m.supported_parameters : [];
    const origin = classifyModelOrigin(`${m.id} ${m.name || ''}`);
    const isFree = inputPer1M === 0 && outputPer1M === 0;
    const lowerDesc = `${m.id} ${m.name || ''} ${m.description || ''}`.toLowerCase();

    items.push({
      id: m.id,
      name: m.name || m.id,
      provider: inferProviderName(m.id),
      region: origin.region,
      originLabel: origin.originLabel,
      flag: origin.flag,
      contextLength: Number(m.context_length) || 0,
      maxOutputTokens: Number(m.top_provider?.max_completion_tokens) || 0,
      inputPer1M,
      outputPer1M,
      cacheReadPer1M,
      blendedPer1M,
      imagePerUnit,
      isFree,
      isOpenWeight: Boolean(m.is_open_weight) || /(llama|qwen|deepseek|gemma|mistral|mixtral|glm|exaone|hyperclova|falcon|olmo|phi-|yi-)/i.test(lowerDesc),
      modalities: [...new Set([...inputModalities, ...outputModalities.filter((x) => x !== 'text')])],
      supportsVision: inputModalities.includes('image') || inputModalities.includes('video'),
      supportsAudio: inputModalities.includes('audio'),
      supportsReasoning:
        supportedParams.includes('reasoning') ||
        /(reasoning|think|r1|o1|o3|o4|reasoner|deepseek-r)/i.test(lowerDesc),
      supportsTools: supportedParams.includes('tools') || supportedParams.includes('tool_choice'),
      source: 'OpenRouter Live',
      url: `https://openrouter.ai/${m.id}`,
      createdAt: m.created ? new Date(Number(m.created) * 1000).toISOString() : null,
      benchmarkScore: null,
      benchmarkBreakdown: {},
      valueIndex: null,
    });
  }

  return {
    items,
    health: makeHealth(
      'openrouter-pricing',
      'OpenRouter Models & Token Pricing',
      'pricing',
      'live',
      Date.now() - t0,
      items.length
    ),
  };
}

async function fetchLiteLlmPricingSupplement() {
  const t0 = Date.now();
  const res = await fetchWithTimeout(
    'https://raw.githubusercontent.com/BerriAI/litellm/main/model_prices_and_context_window.json',
    {},
    12000
  );
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const entries = Object.entries(data || {});

  const supplements = [];
  const allowedSlashProvider = /^(openai|anthropic|gemini|google|deepseek|dashscope|qwen|moonshot|zhipu|zai|minimax|mistral|cohere|xai|upstage|naver|lgai|amazon|meta|nvidia)\//i;
  const keepPattern = /^(gpt-|o[134]-|claude-|gemini-|deepseek-|qwen|glm-|kimi|minimax|mistral|codestral|devstral|command-|nova-|solar|grok-|hyperclova|exaone)/i;

  for (const [key, val] of entries) {
    if (!val || typeof val !== 'object') continue;
    // Only pull canonical root keys or official first-party provider prefixes (no third-party resellers)
    if (key.includes('/') && !allowedSlashProvider.test(key)) continue;
    const cleanKey = key.replace(/^[^/]+\//, '');
    if (!keepPattern.test(cleanKey) && !keepPattern.test(key)) continue;
    if (val.mode && !['chat', 'completion', 'responses'].includes(val.mode)) continue;
    if (typeof val.input_cost_per_token !== 'number' || typeof val.output_cost_per_token !== 'number') continue;

    const inputPer1M = roundPrice(val.input_cost_per_token * 1_000_000);
    const outputPer1M = roundPrice(val.output_cost_per_token * 1_000_000);
    if (inputPer1M === null || outputPer1M === null) continue;
    const cacheReadPer1M =
      typeof val.cache_read_input_token_cost === 'number'
        ? roundPrice(val.cache_read_input_token_cost * 1_000_000)
        : null;
    const origin = classifyModelOrigin(`${key} ${val.litellm_provider || ''}`);

    supplements.push({
      id: `litellm:${key}`,
      name: key,
      provider: inferProviderName(val.litellm_provider || key, val.litellm_provider || 'Direct'),
      region: origin.region,
      originLabel: origin.originLabel,
      flag: origin.flag,
      contextLength: Number(val.max_input_tokens || val.max_tokens) || 0,
      maxOutputTokens: Number(val.max_output_tokens) || 0,
      inputPer1M,
      outputPer1M,
      cacheReadPer1M,
      blendedPer1M: roundPrice((3 * inputPer1M + outputPer1M) / 4),
      imagePerUnit: null,
      isFree: inputPer1M === 0 && outputPer1M === 0,
      isOpenWeight: /(deepseek|qwen|glm|mistral|codestral|exaone|llama)/i.test(key),
      modalities: ['text', ...(val.supports_vision ? ['image'] : []), ...(val.supports_audio_input ? ['audio'] : [])],
      supportsVision: Boolean(val.supports_vision),
      supportsAudio: Boolean(val.supports_audio_input),
      supportsReasoning: Boolean(val.supports_reasoning) || /(^o[134]|reasoner|r1|think)/i.test(key),
      supportsTools: Boolean(val.supports_function_calling),
      source: 'LiteLLM Direct Matrix',
      url: 'https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json',
      createdAt: null,
      benchmarkScore: null,
      benchmarkBreakdown: {},
      valueIndex: null,
    });
  }

  return {
    items: supplements,
    rawCount: entries.length,
    health: makeHealth(
      'litellm-pricing',
      'LiteLLM Global Price Matrix',
      'pricing',
      'live',
      Date.now() - t0,
      entries.length
    ),
  };
}

async function fetchSweBenchSuites() {
  const t0 = Date.now();
  const res = await fetchWithTimeout(
    'https://raw.githubusercontent.com/SWE-bench/swe-bench.github.io/master/data/leaderboards.json',
    {},
    12000
  );
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const leaderboards = Array.isArray(data?.leaderboards) ? data.leaderboards : [];
  const wanted = ['Verified', 'Multimodal', 'Multilingual', 'Lite'];
  const suites = [];
  let totalRows = 0;

  for (const name of wanted) {
    const board = leaderboards.find((b) => b.name === name);
    if (!board || !Array.isArray(board.results)) continue;
    const rows = board.results
      .filter((r) => r?.name && typeof r.resolved === 'number')
      .sort((a, b) => b.resolved - a.resolved)
      .slice(0, 60)
      .map((r, idx) => {
        const origin = classifyModelOrigin(`${r.name} ${r.agent_org || ''}`);
        return {
          rank: idx + 1,
          model: r.name,
          org: r.agent_org || origin.originLabel,
          region: origin.region,
          originLabel: origin.originLabel,
          flag: origin.flag,
          score: Number(r.resolved.toFixed(2)),
          secondaryMetric: r.cost ? `$${Number(r.cost).toFixed(2)} run cost` : r.instance_cost ? `$${Number(r.instance_cost).toFixed(3)}/task` : null,
          date: r.date || null,
          url: r.site || 'https://www.swebench.com/',
        };
      });
    totalRows += rows.length;
    suites.push({
      id: `swe-${name.toLowerCase()}`,
      name: `SWE-bench ${name}`,
      category: 'Agentic Coding',
      metricLabel: '% Resolved',
      description: `Real-world GitHub issue resolution accuracy on the SWE-bench ${name} suite.`,
      sourceUrl: 'https://www.swebench.com/',
      count: rows.length,
      entries: rows,
    });
  }

  return {
    suites,
    health: makeHealth(
      'swe-bench',
      'SWE-bench Leaderboards (Verified/MM/ML)',
      'benchmarks',
      'live',
      Date.now() - t0,
      totalRows
    ),
  };
}

async function fetchAiderSuite(file, id, name, description) {
  const t0 = Date.now();
  const res = await fetchWithTimeout(
    `https://raw.githubusercontent.com/Aider-AI/aider/main/aider/website/_data/${file}`,
    {},
    10000
  );
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const text = await res.text();
  const parsed = parseAiderYaml(text);
  // Deduplicate keeping best score per model name
  const bestByModel = new Map();
  for (const r of parsed) {
    const k = r.model.toLowerCase().trim();
    const prev = bestByModel.get(k);
    if (!prev || r.passRate2 > prev.passRate2) bestByModel.set(k, r);
  }
  const entries = [...bestByModel.values()]
    .sort((a, b) => b.passRate2 - a.passRate2)
    .slice(0, 60)
    .map((r, idx) => {
      const origin = classifyModelOrigin(r.model);
      return {
        rank: idx + 1,
        model: r.model,
        org: inferProviderName(r.model, origin.originLabel),
        region: origin.region,
        originLabel: origin.originLabel,
        flag: origin.flag,
        score: Number(r.passRate2.toFixed(1)),
        pass1: r.passRate1 !== null ? Number(r.passRate1.toFixed(1)) : null,
        secondaryMetric:
          r.totalCost !== null
            ? `$${r.totalCost.toFixed(2)} eval cost`
            : r.wellFormedPct !== null
              ? `${r.wellFormedPct.toFixed(0)}% valid`
              : null,
        date: r.date,
        url: 'https://aider.chat/docs/leaderboards/',
      };
    });

  return {
    suite: {
      id,
      name,
      category: 'Code Editing',
      metricLabel: '% Pass@2',
      description,
      sourceUrl: 'https://aider.chat/docs/leaderboards/',
      count: entries.length,
      entries,
    },
    health: makeHealth(id, name, 'benchmarks', 'live', Date.now() - t0, entries.length),
  };
}

async function fetchOpenLlmLeaderboard() {
  const t0 = Date.now();
  const res = await fetchWithTimeout(
    'https://datasets-server.huggingface.co/rows?dataset=open-llm-leaderboard%2Fcontents&config=default&split=train&offset=0&length=100',
    {},
    12000
  );
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const rows = Array.isArray(data?.rows) ? data.rows : [];
  const entries = rows
    .map((wrap) => wrap?.row)
    .filter((r) => r && r.fullname && typeof r['Average ⬆️'] === 'number')
    .sort((a, b) => b['Average ⬆️'] - a['Average ⬆️'])
    .slice(0, 60)
    .map((r, idx) => {
      const origin = classifyModelOrigin(r.fullname);
      return {
        rank: idx + 1,
        model: r.fullname,
        org: inferProviderName(r.fullname, origin.originLabel),
        region: origin.region,
        originLabel: origin.originLabel,
        flag: origin.flag,
        score: Number(r['Average ⬆️'].toFixed(2)),
        ifeval: typeof r.IFEval === 'number' ? Number(r.IFEval.toFixed(1)) : null,
        bbh: typeof r.BBH === 'number' ? Number(r.BBH.toFixed(1)) : null,
        math: typeof r['MATH Lvl 5'] === 'number' ? Number(r['MATH Lvl 5'].toFixed(1)) : null,
        gpqa: typeof r.GPQA === 'number' ? Number(r.GPQA.toFixed(1)) : null,
        musr: typeof r.MUSR === 'number' ? Number(r.MUSR.toFixed(1)) : null,
        mmluPro: typeof r['MMLU-PRO'] === 'number' ? Number(r['MMLU-PRO'].toFixed(1)) : null,
        paramsB: typeof r['#Params (B)'] === 'number' ? Number(r['#Params (B)'].toFixed(1)) : null,
        secondaryMetric: typeof r['#Params (B)'] === 'number' ? `${r['#Params (B)'].toFixed(1)}B params` : r.Precision || null,
        date: r['Submission Date'] || null,
        url: `https://huggingface.co/${r.fullname}`,
      };
    });

  return {
    suite: {
      id: 'open-llm-lb',
      name: 'HF Open LLM Leaderboard',
      category: 'General & Reasoning',
      metricLabel: 'Avg Score',
      description: 'Open-weight evaluation scores across MMLU-Pro, GPQA, MATH Lvl 5, BBH, IFEval & MuSR.',
      sourceUrl: 'https://huggingface.co/spaces/open-llm-leaderboard/open_llm_leaderboard',
      count: entries.length,
      entries,
    },
    health: makeHealth(
      'open-llm-leaderboard',
      'HF Open LLM Leaderboard',
      'benchmarks',
      'live',
      Date.now() - t0,
      entries.length
    ),
  };
}

async function fetchLiveCodeBench() {
  const t0 = Date.now();
  const res = await fetchWithTimeout(
    'https://livecodebench.github.io/performances_generation.json',
    {},
    12000
  );
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const modelsMeta = new Map((data?.models || []).map((m) => [m.model_repr, m]));
  const stats = new Map();

  for (const p of data?.performances || []) {
    if (!p?.model || typeof p['pass@1'] !== 'number') continue;
    if (!stats.has(p.model)) stats.set(p.model, { sum: 0, count: 0, hardSum: 0, hardCount: 0 });
    const st = stats.get(p.model);
    st.sum += p['pass@1'];
    st.count += 1;
    if (p.difficulty === 'hard') {
      st.hardSum += p['pass@1'];
      st.hardCount += 1;
    }
  }

  const entries = [...stats.entries()]
    .filter(([, st]) => st.count >= 50)
    .map(([model, st]) => {
      const meta = modelsMeta.get(model);
      const origin = classifyModelOrigin(`${model} ${meta?.link || ''}`);
      const avg = st.sum / st.count;
      const hardAvg = st.hardCount > 0 ? st.hardSum / st.hardCount : null;
      return {
        model,
        org: inferProviderName(model, meta?.model_style || origin.originLabel),
        region: origin.region,
        originLabel: origin.originLabel,
        flag: origin.flag,
        score: Number(avg.toFixed(1)),
        hardScore: hardAvg !== null ? Number(hardAvg.toFixed(1)) : null,
        secondaryMetric: hardAvg !== null ? `Hard: ${hardAvg.toFixed(1)}% · ${st.count} problems` : `${st.count} problems`,
        date: meta?.release_date ? new Date(meta.release_date).toISOString().slice(0, 10) : null,
        url: meta?.link || 'https://livecodebench.github.io/leaderboard.html',
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 50)
    .map((row, idx) => ({ rank: idx + 1, ...row }));

  return {
    suite: {
      id: 'livecodebench',
      name: 'LiveCodeBench',
      category: 'Competitive Coding',
      metricLabel: '% Pass@1',
      description: 'Contamination-free competitive coding accuracy across LeetCode, AtCoder & Codeforces.',
      sourceUrl: 'https://livecodebench.github.io/leaderboard.html',
      count: entries.length,
      entries,
    },
    health: makeHealth(
      'livecodebench',
      'LiveCodeBench (Coding Pass@1)',
      'benchmarks',
      'live',
      Date.now() - t0,
      entries.length
    ),
  };
}

function attachBenchmarksToPricing(pricingItems, suites) {
  // Build lookup of best score per normalized suite token set
  const suiteEntries = [];
  for (const suite of suites) {
    for (const entry of suite.entries) {
      suiteEntries.push({
        suiteId: suite.id,
        score: entry.score,
        tokens: new Set(extractBenchmarkMatchTokens(entry.model)),
        norm: normalizeModelKey(entry.model),
      });
    }
  }

  for (const item of pricingItems) {
    const modelNorm = normalizeModelKey(item.name || item.id);
    const idNorm = normalizeModelKey(item.id);
    const modelTokens = new Set(modelNorm.split(' ').filter((t) => t.length >= 2));
    if (modelTokens.size === 0) continue;

    const matched = {};
    for (const se of suiteEntries) {
      if (!se.norm || se.tokens.size === 0) continue;
      const exact = se.norm === modelNorm || se.norm === idNorm;
      const contains =
        !exact &&
        se.norm.length >= 7 &&
        (modelNorm.includes(se.norm) || se.norm.includes(modelNorm));
      if (!exact && !contains) continue;
      // Avoid short noisy cross-matches like matching "gpt 4" to "gpt 4o mini"
      if (!exact) {
        let shared = 0;
        for (const t of modelTokens) if (se.tokens.has(t)) shared += 1;
        const ratio = shared / Math.max(modelTokens.size, se.tokens.size);
        if (ratio < 0.72) continue;
      }
      if (matched[se.suiteId] === undefined || se.score > matched[se.suiteId]) {
        matched[se.suiteId] = se.score;
      }
    }

    const vals = Object.values(matched);
    if (vals.length > 0) {
      const avg = vals.reduce((s, n) => s + n, 0) / vals.length;
      item.benchmarkScore = Number(avg.toFixed(1));
      item.benchmarkBreakdown = matched;
      const denom = item.blendedPer1M !== null ? Math.max(0.08, Math.log10(1 + item.blendedPer1M * 6) * 2.2) : null;
      item.valueIndex = denom ? Number((item.benchmarkScore / denom).toFixed(1)) : null;
    }
  }
}

function buildUnifiedBenchmarkRows(suites, pricingItems) {
  const byKey = new Map();

  for (const suite of suites) {
    for (const e of suite.entries.slice(0, 45)) {
      const key = normalizeModelKey(e.model);
      if (!key || key.length < 3) continue;
      if (!byKey.has(key)) {
        byKey.set(key, {
          key,
          model: e.model,
          org: e.org,
          region: e.region,
          originLabel: e.originLabel,
          flag: e.flag,
          date: e.date || null,
          url: e.url,
          scores: {},
          blendedPer1M: null,
          inputPer1M: null,
          outputPer1M: null,
        });
      }
      const row = byKey.get(key);
      if (row.scores[suite.id] === undefined || e.score > row.scores[suite.id]) {
        row.scores[suite.id] = e.score;
      }
      if (!row.date && e.date) row.date = e.date;
    }
  }

  // Link pricing info to unified benchmark rows using exact + fuzzy token matching
  const pricingCandidates = pricingItems.map((p) => ({
    item: p,
    norm: normalizeModelKey(p.name || p.id),
    tokens: new Set(extractBenchmarkMatchTokens(p.name || p.id)),
  }));

  const findBestPriceMatch = (rowKey) => {
    const rowTokens = new Set(rowKey.split(' ').filter((t) => t.length >= 2));
    if (rowTokens.size === 0) return null;
    let best = null;
    let bestScore = 0;
    for (const pc of pricingCandidates) {
      if (!pc.norm || pc.tokens.size === 0) continue;
      if (pc.norm === rowKey) {
        if (!best || bestScore < 2 || (pc.item.blendedPer1M ?? 999) < (best.blendedPer1M ?? 999)) {
          best = pc.item;
          bestScore = 2;
        }
        continue;
      }
      if (pc.norm.length < 6 || rowKey.length < 6) continue;
      if (!pc.norm.includes(rowKey) && !rowKey.includes(pc.norm)) continue;
      let shared = 0;
      for (const t of rowTokens) if (pc.tokens.has(t)) shared += 1;
      const ratio = shared / Math.max(rowTokens.size, pc.tokens.size);
      if (ratio >= 0.7 && ratio > bestScore) {
        best = pc.item;
        bestScore = ratio;
      }
    }
    return best;
  };

  const rows = [...byKey.values()].map((row) => {
    const matchPrice = findBestPriceMatch(row.key);
    if (matchPrice) {
      row.inputPer1M = matchPrice.inputPer1M;
      row.outputPer1M = matchPrice.outputPer1M;
      row.blendedPer1M = matchPrice.blendedPer1M;
    }
    const vals = Object.values(row.scores);
    const overallScore = vals.length > 0 ? Number((vals.reduce((s, v) => s + v, 0) / vals.length).toFixed(1)) : 0;
    const denom = row.blendedPer1M !== null ? Math.max(0.08, Math.log10(1 + row.blendedPer1M * 6) * 2.2) : null;
    return {
      ...row,
      suiteCount: vals.length,
      overallScore,
      valueIndex: denom ? Number((overallScore / denom).toFixed(1)) : null,
    };
  });

  return rows
    .sort((a, b) => (b.suiteCount - a.suiteCount) * 8 + (b.overallScore - a.overallScore))
    .slice(0, 120);
}

async function computeBenchmarksAndPricing() {
  const [orRes, llmRes, sweRes, aiderPolyRes, aiderEditRes, ollRes, lcbRes] = await Promise.allSettled([
    fetchOpenRouterPricing(),
    fetchLiteLlmPricingSupplement(),
    fetchSweBenchSuites(),
    fetchAiderSuite('polyglot_leaderboard.yml', 'aider-polyglot', 'Aider Polyglot', 'Multi-language coding accuracy (Python, Rust, Go, JS, C++, Java) across 225 Exercism tasks.'),
    fetchAiderSuite('edit_leaderboard.yml', 'aider-edit', 'Aider Code Edit', 'Focused Python code-editing accuracy across 133 real refactoring tests.'),
    fetchOpenLlmLeaderboard(),
    fetchLiveCodeBench(),
  ]);

  const sourceHealth = [];
  const suites = [];
  const pricingMap = new Map();

  // Primary OpenRouter models
  if (orRes.status === 'fulfilled') {
    sourceHealth.push(orRes.value.health);
    for (const item of orRes.value.items) {
      pricingMap.set(normalizeModelKey(item.id) || item.id, item);
    }
  } else {
    sourceHealth.push(makeHealth('openrouter-pricing', 'OpenRouter Models & Token Pricing', 'pricing', 'error', 0, 0, orRes.reason?.message || 'Fetch failed'));
  }

  // LiteLLM supplement (adds missing official models & fills cache/maxOutput gaps)
  if (llmRes.status === 'fulfilled') {
    sourceHealth.push(llmRes.value.health);
    for (const sup of llmRes.value.items) {
      const k = normalizeModelKey(sup.name);
      if (!k) continue;
      const existing = pricingMap.get(k);
      if (existing) {
        if (existing.cacheReadPer1M === null && sup.cacheReadPer1M !== null) {
          existing.cacheReadPer1M = sup.cacheReadPer1M;
        }
        if (!existing.maxOutputTokens && sup.maxOutputTokens) {
          existing.maxOutputTokens = sup.maxOutputTokens;
        }
      } else {
        pricingMap.set(k, sup);
      }
    }
  } else {
    sourceHealth.push(makeHealth('litellm-pricing', 'LiteLLM Global Price Matrix', 'pricing', 'error', 0, 0, llmRes.reason?.message || 'Fetch failed'));
  }

  if (sweRes.status === 'fulfilled') {
    suites.push(...sweRes.value.suites);
    sourceHealth.push(sweRes.value.health);
  } else {
    sourceHealth.push(makeHealth('swe-bench', 'SWE-bench Leaderboards', 'benchmarks', 'error', 0, 0, sweRes.reason?.message || 'Fetch failed'));
  }

  if (aiderPolyRes.status === 'fulfilled') {
    suites.push(aiderPolyRes.value.suite);
    sourceHealth.push(aiderPolyRes.value.health);
  } else {
    sourceHealth.push(makeHealth('aider-polyglot', 'Aider Polyglot', 'benchmarks', 'error', 0, 0, aiderPolyRes.reason?.message || 'Fetch failed'));
  }

  if (aiderEditRes.status === 'fulfilled') {
    suites.push(aiderEditRes.value.suite);
    sourceHealth.push(aiderEditRes.value.health);
  } else {
    sourceHealth.push(makeHealth('aider-edit', 'Aider Code Edit', 'benchmarks', 'error', 0, 0, aiderEditRes.reason?.message || 'Fetch failed'));
  }

  if (ollRes.status === 'fulfilled') {
    suites.push(ollRes.value.suite);
    sourceHealth.push(ollRes.value.health);
  } else {
    sourceHealth.push(makeHealth('open-llm-leaderboard', 'HF Open LLM Leaderboard', 'benchmarks', 'error', 0, 0, ollRes.reason?.message || 'Fetch failed'));
  }

  if (lcbRes.status === 'fulfilled') {
    suites.push(lcbRes.value.suite);
    sourceHealth.push(lcbRes.value.health);
  } else {
    sourceHealth.push(makeHealth('livecodebench', 'LiveCodeBench', 'benchmarks', 'error', 0, 0, lcbRes.reason?.message || 'Fetch failed'));
  }

  const pricingItems = [...pricingMap.values()]
    .sort((a, b) => {
      // Surface benchmarked & recent major models near the top by default
      const scoreA = (a.benchmarkScore || 0) * 2 + (a.source === 'OpenRouter Live' ? 10 : 0) + (a.createdAt ? Date.parse(a.createdAt) / 1e11 : 0);
      const scoreB = (b.benchmarkScore || 0) * 2 + (b.source === 'OpenRouter Live' ? 10 : 0) + (b.createdAt ? Date.parse(b.createdAt) / 1e11 : 0);
      return scoreB - scoreA;
    });

  attachBenchmarksToPricing(pricingItems, suites);
  const unifiedModels = buildUnifiedBenchmarkRows(suites, pricingItems);

  const providers = [...new Set(pricingItems.map((p) => p.provider))].sort();
  const regions = [...new Set(pricingItems.map((p) => p.region))].sort();
  const paidPrices = pricingItems.filter((p) => !p.isFree && p.blendedPer1M !== null).map((p) => p.blendedPer1M).sort((a, b) => a - b);
  const freeCount = pricingItems.filter((p) => p.isFree).length;
  const medianBlended = paidPrices[Math.floor(paidPrices.length / 2)] || 0;
  const cheapestPaid = paidPrices[0] || 0;

  const payload = {
    fetchedAt: new Date().toISOString(),
    sourceHealth,
    benchmarks: {
      fetchedAt: new Date().toISOString(),
      totalSuites: suites.length,
      totalModelsTested: unifiedModels.length,
      topModel: suites[0]?.entries?.[0] || unifiedModels[0] || null,
      suites,
      unifiedModels,
    },
    pricing: {
      fetchedAt: new Date().toISOString(),
      totalModels: pricingItems.length,
      freeCount,
      medianBlendedPer1M: medianBlended,
      cheapestPaidPer1M: cheapestPaid,
      providers,
      regions,
      items: pricingItems,
    },
  };

  if (pricingItems.length > 0 || suites.length > 0) {
    memoryCache = payload;
    cacheTs = Date.now();
    persistDiskCache(payload);
  }
  return payload;
}

export async function getBenchmarksAndPricing({ forceRefresh = false } = {}) {
  const age = Date.now() - cacheTs;
  if (!forceRefresh && memoryCache && age < CACHE_TTL_MS) {
    return memoryCache;
  }
  if (!forceRefresh && memoryCache && age < CACHE_TTL_MS * 4) {
    // Serve stale immediately while refreshing in background
    if (!inFlight) {
      inFlight = computeBenchmarksAndPricing().finally(() => {
        inFlight = null;
      });
    }
    return memoryCache;
  }
  if (inFlight) return inFlight;
  inFlight = computeBenchmarksAndPricing().finally(() => {
    inFlight = null;
  });
  return inFlight;
}
