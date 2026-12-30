import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Calculator,
  DollarSign,
  Eye,
  Globe2,
  Loader2,
  RefreshCw,
  Search,
  Sparkles,
  Wrench,
} from 'lucide-react';
import type { PricingModelItem, PricingPayload } from '../types/pulse';
import { formatRelativeTime } from '../utils/format';

const REGION_FILTERS = [
  { id: 'all', label: 'All Regions' },
  { id: 'us', label: 'US' },
  { id: 'china', label: 'China' },
  { id: 'korea', label: 'Korea' },
  { id: 'europe', label: 'Europe' },
  { id: 'japan', label: 'Japan' },
  { id: 'canada-uk', label: 'Canada / UK' },
  { id: 'india', label: 'India' },
  { id: 'sea', label: 'SE Asia' },
  { id: 'middle-east', label: 'Middle East' },
];

const TIERS = [
  { id: 'all', label: 'All Tiers' },
  { id: 'free', label: 'Free ($0)' },
  { id: 'budget', label: 'Budget (<$0.50)' },
  { id: 'mid', label: 'Mid ($0.50–$3)' },
  { id: 'frontier', label: 'Frontier ($3+)' },
];

function fmtUsd(v: number | null, allowFree = true) {
  if (v === null || v === undefined) return '—';
  if (v === 0 && allowFree) return 'Free';
  if (v < 0.01) return `$${v.toFixed(4)}`;
  if (v < 1) return `$${v.toFixed(3)}`;
  return `$${v.toFixed(2)}`;
}

function fmtCtx(tokens: number) {
  if (!tokens) return '—';
  if (tokens >= 1_000_000) return `${(tokens / 1_000_000).toFixed(tokens % 1_000_000 === 0 ? 0 : 1)}M`;
  if (tokens >= 1_000) return `${Math.round(tokens / 1_000)}K`;
  return String(tokens);
}

function calcMonthlyCost(
  m: PricingModelItem,
  inputM: number,
  outputM: number,
  cachePct: number
) {
  const hitFrac = Math.min(0.95, Math.max(0, cachePct / 100));
  const cacheRate = m.cacheReadPer1M !== null ? m.cacheReadPer1M : m.inputPer1M;
  const effInput = inputM * ((1 - hitFrac) * m.inputPer1M + hitFrac * cacheRate);
  const effOutput = outputM * m.outputPer1M;
  return effInput + effOutput;
}

export function PricingHubSection({ onOpenBenchmarks }: { onOpenBenchmarks?: () => void }) {
  const [data, setData] = useState<PricingPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [inputM, setInputM] = useState(10);
  const [outputM, setOutputM] = useState(3);
  const [cachePct, setCachePct] = useState(30);
  const [baselineId, setBaselineId] = useState('');

  const [region, setRegion] = useState('all');
  const [provider, setProvider] = useState('all');
  const [tier, setTier] = useState('all');
  const [minCtx, setMinCtx] = useState(0);
  const [onlyVision, setOnlyVision] = useState(false);
  const [onlyReasoning, setOnlyReasoning] = useState(false);
  const [onlyTools, setOnlyTools] = useState(false);
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [onlyBench, setOnlyBench] = useState(false);
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<
    'monthly' | 'input' | 'output' | 'blended' | 'context' | 'benchmark' | 'value'
  >('monthly');
  const [pageSize, setPageSize] = useState(80);

  const loadData = async (force = false) => {
    if (force) setRefreshing(true);
    else setLoading(true);
    try {
      const res = await fetch(`/api/pricing${force ? '?refresh=1' : ''}`);
      if (res.ok) {
        const json = (await res.json()) as PricingPayload;
        setData(json);
        // Default baseline to a flagship paid model (~$10+ blended or Claude Opus / GPT)
        const def =
          json.items.find((i) => /claude.*opus|gpt-5|gpt-4\.1/i.test(i.id) && !i.isFree) ||
          json.items.find((i) => i.blendedPer1M >= 5) ||
          json.items.find((i) => !i.isFree);
        if (def && !baselineId) setBaselineId(def.id);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void loadData(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const baselineModel = useMemo(
    () => data?.items.find((i) => i.id === baselineId) || null,
    [data, baselineId]
  );

  const baselineMonthly = useMemo(
    () =>
      baselineModel
        ? calcMonthlyCost(baselineModel, inputM, outputM, cachePct)
        : 0,
    [baselineModel, inputM, outputM, cachePct]
  );

  const filtered = useMemo(() => {
    let list = [...(data?.items || [])];
    if (region !== 'all') list = list.filter((i) => i.region === region);
    if (provider !== 'all') list = list.filter((i) => i.provider === provider);
    if (tier === 'free') list = list.filter((i) => i.isFree);
    else if (tier === 'budget') list = list.filter((i) => !i.isFree && i.blendedPer1M < 0.5);
    else if (tier === 'mid') list = list.filter((i) => i.blendedPer1M >= 0.5 && i.blendedPer1M <= 3);
    else if (tier === 'frontier') list = list.filter((i) => i.blendedPer1M > 3);
    if (minCtx > 0) list = list.filter((i) => i.contextLength >= minCtx);
    if (onlyVision) list = list.filter((i) => i.supportsVision);
    if (onlyReasoning) list = list.filter((i) => i.supportsReasoning);
    if (onlyTools) list = list.filter((i) => i.supportsTools);
    if (onlyOpen) list = list.filter((i) => i.isOpenWeight);
    if (onlyBench) list = list.filter((i) => i.benchmarkScore !== null);
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter((i) =>
        `${i.name} ${i.id} ${i.provider} ${i.originLabel}`.toLowerCase().includes(q)
      );
    }

    const enriched = list.map((item) => ({
      item,
      monthly: calcMonthlyCost(item, inputM, outputM, cachePct),
    }));

    enriched.sort((a, b) => {
      if (sortBy === 'input') return a.item.inputPer1M - b.item.inputPer1M;
      if (sortBy === 'output') return a.item.outputPer1M - b.item.outputPer1M;
      if (sortBy === 'blended') return a.item.blendedPer1M - b.item.blendedPer1M;
      if (sortBy === 'context') return b.item.contextLength - a.item.contextLength;
      if (sortBy === 'benchmark') return (b.item.benchmarkScore || -1) - (a.item.benchmarkScore || -1);
      if (sortBy === 'value') return (b.item.valueIndex || -1) - (a.item.valueIndex || -1);
      return a.monthly - b.monthly;
    });

    return enriched;
  }, [
    data,
    region,
    provider,
    tier,
    minCtx,
    onlyVision,
    onlyReasoning,
    onlyTools,
    onlyOpen,
    onlyBench,
    query,
    sortBy,
    inputM,
    outputM,
    cachePct,
  ]);

  const barCompare = useMemo(() => {
    const scoredPaid = (data?.items || [])
      .filter((i) => !i.isFree && i.blendedPer1M > 0 && i.benchmarkScore !== null)
      .sort((a, b) => (b.valueIndex || 0) - (a.valueIndex || 0))
      .slice(0, 8);
    if (scoredPaid.length >= 4) return scoredPaid;
    return (data?.items || [])
      .filter((i) => !i.isFree && i.blendedPer1M > 0)
      .sort((a, b) => a.blendedPer1M - b.blendedPer1M)
      .slice(0, 8);
  }, [data]);
  const maxBar = Math.max(0.01, ...barCompare.map((m) => m.blendedPer1M));

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-zinc-200">
            <DollarSign className="h-3.5 w-3.5 text-[#ef233c]" />
            <span>Live Global LLM Token Price Engine</span>
          </div>
          <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
            Token <span className="text-[#ef233c]">Price Comparison</span> Hub
          </h2>
          <p className="mt-1 max-w-2xl text-xs text-zinc-400 sm:text-sm">
            Real-time input, output, cached read, and blended token costs per 1M tokens across US,
            China, Korea, Europe, and global providers — synced automatically from OpenRouter &amp;
            LiteLLM.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenBenchmarks && (
            <button
              type="button"
              onClick={onOpenBenchmarks}
              className="glass-pill rounded-2xl px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:text-white"
            >
              Accuracy Benchmarks →
            </button>
          )}
          <button
            type="button"
            onClick={() => void loadData(true)}
            disabled={refreshing}
            className="crimson-accent-btn inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-semibold disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Syncing…' : 'Refresh Prices'}
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="glass-surface rounded-2xl p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Live Models Tracked
          </div>
          <div className="mt-1 font-display text-2xl font-extrabold text-white">
            {data?.totalModels ?? '—'}
          </div>
          <div className="text-[10px] text-zinc-500">
            {data?.providers.length ?? 0} global providers
          </div>
        </div>
        <div className="glass-surface rounded-2xl p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Free ($0) Endpoints
          </div>
          <div className="mt-1 font-display text-2xl font-extrabold text-white">
            {data?.freeCount ?? '—'}
          </div>
          <div className="text-[10px] text-zinc-500">Zero-cost prototyping APIs</div>
        </div>
        <div className="glass-surface rounded-2xl p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Median Blended / 1M
          </div>
          <div className="mt-1 font-display text-2xl font-extrabold text-white">
            {data ? fmtUsd(data.medianBlendedPer1M, false) : '—'}
          </div>
          <div className="text-[10px] text-zinc-500">3:1 input-to-output ratio</div>
        </div>
        <div className="glass-surface rounded-2xl p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Last Sync
          </div>
          <div className="mt-1 font-display text-xl font-extrabold text-white">
            {data?.fetchedAt ? formatRelativeTime(data.fetchedAt) : '—'}
          </div>
          <div className="text-[10px] text-zinc-500">
            Cheapest paid: {data ? fmtUsd(data.cheapestPaidPer1M, false) : '—'}/1M
          </div>
        </div>
      </div>

      {/* Interactive Monthly Cost Calculator */}
      <div className="glass-surface rounded-2xl p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-[#ef233c]" />
            <h3 className="font-display text-sm font-bold text-white sm:text-base">
              Interactive Monthly Token Cost Calculator
            </h3>
          </div>
          {baselineModel && (
            <span className="glass-inset rounded-xl px-3 py-1 font-mono-num text-[11px] text-zinc-200">
              Baseline ({baselineModel.name}):{' '}
              <strong className="text-white">{fmtUsd(baselineMonthly, false)}/mo</strong>
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="glass-inset block rounded-xl p-3">
            <div className="flex items-center justify-between text-[11px] text-zinc-400">
              <span>Input Tokens / mo</span>
              <span className="font-mono-num font-bold text-white">{inputM}M</span>
            </div>
            <input
              type="range"
              min={1}
              max={200}
              value={inputM}
              onChange={(e) => setInputM(Number(e.target.value))}
              className="mt-2 w-full accent-[#ef233c]"
            />
          </label>

          <label className="glass-inset block rounded-xl p-3">
            <div className="flex items-center justify-between text-[11px] text-zinc-400">
              <span>Output Tokens / mo</span>
              <span className="font-mono-num font-bold text-white">{outputM}M</span>
            </div>
            <input
              type="range"
              min={1}
              max={100}
              value={outputM}
              onChange={(e) => setOutputM(Number(e.target.value))}
              className="mt-2 w-full accent-[#ef233c]"
            />
          </label>

          <label className="glass-inset block rounded-xl p-3">
            <div className="flex items-center justify-between text-[11px] text-zinc-400">
              <span>Prompt Cache Hit %</span>
              <span className="font-mono-num font-bold text-white">{cachePct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={90}
              step={5}
              value={cachePct}
              onChange={(e) => setCachePct(Number(e.target.value))}
              className="mt-2 w-full accent-[#ef233c]"
            />
          </label>

          <label className="glass-inset block rounded-xl p-3">
            <div className="text-[11px] text-zinc-400">Compare Savings Against</div>
            <select
              value={baselineId}
              onChange={(e) => setBaselineId(e.target.value)}
              className="mt-2 w-full rounded-lg bg-black/50 px-2 py-1 text-xs text-white outline-none"
            >
              {(data?.items || [])
                .filter((i) => !i.isFree)
                .slice(0, 60)
                .map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({fmtUsd(m.blendedPer1M, false)}/1M)
                  </option>
                ))}
            </select>
          </label>
        </div>
      </div>

      {/* Top Value Bar Chart */}
      {barCompare.length > 0 && (
        <div className="glass-surface rounded-2xl p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="font-display text-sm font-bold text-white">
              Best Accuracy-Per-Dollar Models (Blended $/1M)
            </h3>
            <span className="text-[11px] text-zinc-500">Live joined to benchmark scores</span>
          </div>
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            {barCompare.map((m) => (
              <div key={m.id} className="glass-inset rounded-xl px-3 py-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-semibold text-white">
                    <span className="mr-1.5 font-mono-num text-[10px] text-[#ef233c]">{m.flag}</span>
                    {m.name}
                  </span>
                  <span className="shrink-0 font-mono-num text-zinc-200">
                    {fmtUsd(m.blendedPer1M, false)}/1M
                    {m.benchmarkScore !== null && (
                      <span className="ml-1.5 text-zinc-400">· {m.benchmarkScore}%</span>
                    )}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-zinc-300 to-[#ef233c]"
                    style={{ width: `${Math.max(4, (m.blendedPer1M / maxBar) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="glass-surface space-y-3 rounded-2xl p-4">
        <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto">
          <Globe2 className="mr-1 h-3.5 w-3.5 shrink-0 text-zinc-400" />
          {REGION_FILTERS.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRegion(r.id)}
              className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                region === r.id
                  ? 'border border-[#ef233c]/60 bg-[#ef233c]/20 text-white'
                  : 'glass-inset text-zinc-400 hover:text-white'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {TIERS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTier(t.id)}
              className={`rounded-xl px-3 py-1 text-[11px] font-semibold transition ${
                tier === t.id ? 'crimson-accent-btn' : 'glass-pill text-zinc-300 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}

          <span className="mx-1 hidden h-4 w-px bg-white/10 sm:inline-block" />

          {[
            { label: 'Vision', active: onlyVision, toggle: () => setOnlyVision((v) => !v) },
            { label: 'Reasoning', active: onlyReasoning, toggle: () => setOnlyReasoning((v) => !v) },
            { label: 'Tools', active: onlyTools, toggle: () => setOnlyTools((v) => !v) },
            { label: 'Open Weights', active: onlyOpen, toggle: () => setOnlyOpen((v) => !v) },
            { label: 'Benchmarked', active: onlyBench, toggle: () => setOnlyBench((v) => !v) },
          ].map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={chip.toggle}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                chip.active
                  ? 'border border-white/35 bg-white/12 text-white'
                  : 'glass-inset text-zinc-400 hover:text-white'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search model, provider (DeepSeek, Qwen, Claude, GPT, Upstage...)"
              className="glass-inset w-full rounded-xl py-1.5 pr-3 pl-8 text-xs text-white placeholder-zinc-500 outline-none focus:border-white/30"
            />
          </div>
          <select
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            className="glass-inset rounded-xl px-2.5 py-1.5 text-xs text-zinc-200 outline-none"
          >
            <option value="all">All Providers</option>
            {(data?.providers || []).map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <select
            value={minCtx}
            onChange={(e) => setMinCtx(Number(e.target.value))}
            className="glass-inset rounded-xl px-2.5 py-1.5 text-xs text-zinc-200 outline-none"
          >
            <option value={0}>Any Context</option>
            <option value={32000}>32K+ Context</option>
            <option value={128000}>128K+ Context</option>
            <option value={500000}>500K+ Context</option>
            <option value={1000000}>1M+ Context</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(
                e.target.value as
                  | 'monthly'
                  | 'input'
                  | 'output'
                  | 'blended'
                  | 'context'
                  | 'benchmark'
                  | 'value'
              )
            }
            className="glass-inset rounded-xl px-2.5 py-1.5 text-xs text-zinc-200 outline-none"
          >
            <option value="monthly">Sort: Est. Monthly $</option>
            <option value="blended">Sort: Blended $/1M</option>
            <option value="input">Sort: Input $/1M</option>
            <option value="output">Sort: Output $/1M</option>
            <option value="context">Sort: Context Window</option>
            <option value="benchmark">Sort: Accuracy %</option>
            <option value="value">Sort: Value Index</option>
          </select>
        </div>
      </div>

      {/* Pricing Table */}
      {loading ? (
        <div className="glass-surface flex items-center justify-center gap-2 rounded-2xl p-12 text-sm text-zinc-300">
          <Loader2 className="h-5 w-5 animate-spin text-[#ef233c]" />
          Loading live token pricing across OpenRouter &amp; LiteLLM…
        </div>
      ) : (
        <div className="space-y-3">
          <div className="text-xs text-zinc-400">
            Showing <strong className="text-white">{Math.min(pageSize, filtered.length)}</strong> of{' '}
            <strong className="text-white">{filtered.length}</strong> matching models
          </div>
          <div className="glass-surface overflow-x-auto rounded-2xl">
            <table className="w-full min-w-[960px] text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  <th className="px-4 py-3">Model / Provider</th>
                  <th className="px-2.5 py-3">Origin</th>
                  <th className="px-2.5 py-3 text-right">Context</th>
                  <th className="px-2.5 py-3 text-right">Input $/1M</th>
                  <th className="px-2.5 py-3 text-right">Output $/1M</th>
                  <th className="px-2.5 py-3 text-right">Cache $/1M</th>
                  <th className="px-2.5 py-3 text-right">Blended $/1M</th>
                  <th className="px-3 py-3 text-right">Monthly Est.</th>
                  <th className="px-2.5 py-3 text-right">vs Base</th>
                  <th className="px-2.5 py-3 text-right">Accuracy</th>
                  <th className="px-3 py-3">Caps</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filtered.slice(0, pageSize).map(({ item, monthly }) => {
                  const savingsPct =
                    baselineMonthly > 0
                      ? Math.round(((baselineMonthly - monthly) / baselineMonthly) * 100)
                      : 0;
                  return (
                    <tr key={item.id} className="transition hover:bg-white/[0.03]">
                      <td className="px-4 py-2.5">
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-white hover:text-[#ef233c]"
                        >
                          <span className="max-w-[230px] truncate">{item.name}</span>
                          <ArrowUpRight className="h-3 w-3 shrink-0 opacity-60" />
                        </a>
                        <div className="text-[10px] text-zinc-500">
                          {item.provider}
                          {item.isOpenWeight ? ' · Open Weights' : ''}
                        </div>
                      </td>
                      <td className="px-2.5 py-2.5">
                        <span className="glass-inset inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono-num text-[10px] font-semibold text-zinc-200">
                          <span className="text-[#ef233c]">{item.flag}</span> {item.originLabel}
                        </span>
                      </td>
                      <td className="px-2.5 py-2.5 text-right font-mono-num text-zinc-300">
                        {fmtCtx(item.contextLength)}
                      </td>
                      <td className="px-2.5 py-2.5 text-right font-mono-num text-zinc-200">
                        {fmtUsd(item.inputPer1M)}
                      </td>
                      <td className="px-2.5 py-2.5 text-right font-mono-num text-zinc-200">
                        {fmtUsd(item.outputPer1M)}
                      </td>
                      <td className="px-2.5 py-2.5 text-right font-mono-num text-zinc-400">
                        {fmtUsd(item.cacheReadPer1M)}
                      </td>
                      <td className="px-2.5 py-2.5 text-right font-mono-num font-bold text-white">
                        {fmtUsd(item.blendedPer1M)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono-num font-bold text-white">
                        {monthly === 0 ? 'Free' : fmtUsd(monthly, false)}
                      </td>
                      <td className="px-2.5 py-2.5 text-right font-mono-num">
                        {baselineMonthly > 0 ? (
                          <span
                            className={
                              savingsPct > 0
                                ? 'text-emerald-400'
                                : savingsPct < 0
                                  ? 'text-rose-400'
                                  : 'text-zinc-500'
                            }
                          >
                            {savingsPct > 0 ? `-${savingsPct}%` : savingsPct < 0 ? `+${Math.abs(savingsPct)}%` : '0%'}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="px-2.5 py-2.5 text-right font-mono-num">
                        {item.benchmarkScore !== null ? (
                          <span className="rounded bg-[#ef233c]/18 px-1.5 py-0.5 font-bold text-zinc-100">
                            {item.benchmarkScore}%
                          </span>
                        ) : (
                          <span className="text-zinc-600">—</span>
                        )}
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-1 text-zinc-400">
                          {item.supportsVision && <span title="Vision"><Eye className="h-3.5 w-3.5" /></span>}
                          {item.supportsReasoning && <span title="Reasoning"><Sparkles className="h-3.5 w-3.5 text-[#ef233c]" /></span>}
                          {item.supportsTools && <span title="Tool Calling"><Wrench className="h-3.5 w-3.5" /></span>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {filtered.length > pageSize && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setPageSize((p) => p + 120)}
                className="glass-pill rounded-2xl px-5 py-2 text-xs font-semibold text-zinc-200 hover:text-white"
              >
                Load More Models ({filtered.length - pageSize} remaining)
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
