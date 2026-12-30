import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BarChart3,
  Globe2,
  Loader2,
  RefreshCw,
  Search,
  Trophy,
} from 'lucide-react';
import type { BenchmarksPayload, UnifiedBenchmarkRow } from '../types/pulse';
import { formatRelativeTime } from '../utils/format';

const REGION_OPTIONS = [
  { id: 'all', label: 'All Countries' },
  { id: 'us', label: 'US' },
  { id: 'china', label: 'China' },
  { id: 'korea', label: 'Korea' },
  { id: 'japan', label: 'Japan' },
  { id: 'europe', label: 'Europe' },
  { id: 'canada-uk', label: 'Canada / UK' },
  { id: 'india', label: 'India' },
  { id: 'sea', label: 'SE Asia' },
  { id: 'middle-east', label: 'Middle East' },
];

const SUITE_SHORT_LABELS: Record<string, string> = {
  'swe-verified': 'SWE-V',
  'swe-multimodal': 'SWE-MM',
  'swe-multilingual': 'SWE-ML',
  'swe-lite': 'SWE-Lite',
  'aider-polyglot': 'Aider-P',
  'aider-edit': 'Aider-E',
  'open-llm-lb': 'OpenLLM',
  livecodebench: 'LCB',
};

function fmtPrice(v: number | null) {
  if (v === null || v === undefined) return '—';
  if (v === 0) return 'Free';
  return v < 1 ? `$${v.toFixed(3)}` : `$${v.toFixed(2)}`;
}

function ParetoChart({ rows }: { rows: UnifiedBenchmarkRow[] }) {
  const [hovered, setHovered] = useState<UnifiedBenchmarkRow | null>(null);
  const points = useMemo(
    () =>
      rows.filter(
        (r) => r.blendedPer1M !== null && r.blendedPer1M > 0 && r.overallScore > 0
      ),
    [rows]
  );

  if (points.length < 3) return null;

  const width = 760;
  const height = 240;
  const pad = { l: 46, r: 24, t: 18, b: 34 };
  const plotW = width - pad.l - pad.r;
  const plotH = height - pad.t - pad.b;

  const prices = points.map((p) => p.blendedPer1M!);
  const minLog = Math.log10(Math.max(0.02, Math.min(...prices)));
  const maxLog = Math.log10(Math.max(1, Math.max(...prices)));
  const scores = points.map((p) => p.overallScore);
  const minScore = Math.max(0, Math.floor(Math.min(...scores) / 5) * 5 - 3);
  const maxScore = Math.min(100, Math.ceil(Math.max(...scores) / 5) * 5 + 2);

  const xOf = (price: number) => {
    const lp = Math.log10(Math.max(0.02, price));
    return pad.l + ((lp - minLog) / Math.max(0.1, maxLog - minLog)) * plotW;
  };
  const yOf = (score: number) =>
    pad.t + plotH - ((score - minScore) / Math.max(1, maxScore - minScore)) * plotH;

  const xTicks = [0.05, 0.2, 0.5, 1, 3, 10, 30].filter(
    (t) => Math.log10(t) >= minLog - 0.1 && Math.log10(t) <= maxLog + 0.1
  );
  const yTicks = [minScore, (minScore + maxScore) / 2, maxScore].map((v) =>
    Math.round(v)
  );

  return (
    <div className="glass-surface rounded-2xl p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-sm font-bold text-white sm:text-base">
            Accuracy vs. Blended Token Price ($/1M)
          </h3>
          <p className="text-[11px] text-zinc-400">
            Top-left models deliver the highest benchmark accuracy at the lowest cost (log price scale).
          </p>
        </div>
        {hovered ? (
          <div className="glass-inset rounded-xl px-3 py-1.5 font-mono-num text-[11px] text-white">
            <span className="font-bold">{hovered.model}</span> · {hovered.originLabel} ·{' '}
            <span className="text-[#ef233c]">{hovered.overallScore}%</span> ·{' '}
            {fmtPrice(hovered.blendedPer1M)}/1M
          </div>
        ) : (
          <span className="font-mono-num text-[10px] text-zinc-500">
            Hover a dot to inspect · {points.length} matched models
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full overflow-visible"
        role="img"
        aria-label="Accuracy versus cost scatter plot"
      >
        {yTicks.map((yt) => (
          <g key={yt}>
            <line
              x1={pad.l}
              x2={width - pad.r}
              y1={yOf(yt)}
              y2={yOf(yt)}
              stroke="rgba(255,255,255,0.08)"
              strokeDasharray="3 4"
            />
            <text
              x={pad.l - 8}
              y={yOf(yt) + 3}
              textAnchor="end"
              fill="#a1a1aa"
              fontSize="10"
              fontFamily="monospace"
            >
              {yt}%
            </text>
          </g>
        ))}
        {xTicks.map((xt) => (
          <g key={xt}>
            <line
              x1={xOf(xt)}
              x2={xOf(xt)}
              y1={pad.t}
              y2={height - pad.b}
              stroke="rgba(255,255,255,0.06)"
            />
            <text
              x={xOf(xt)}
              y={height - 12}
              textAnchor="middle"
              fill="#a1a1aa"
              fontSize="10"
              fontFamily="monospace"
            >
              ${xt}
            </text>
          </g>
        ))}
        {points.map((pt) => {
          const isHot = hovered?.key === pt.key;
          const isTopValue = (pt.valueIndex || 0) >= 35 || pt.region === 'china' || pt.region === 'korea';
          return (
            <circle
              key={pt.key}
              cx={xOf(pt.blendedPer1M!)}
              cy={yOf(pt.overallScore)}
              r={isHot ? 7 : isTopValue ? 5.2 : 4}
              fill={isHot || isTopValue ? '#ef233c' : '#d4d4d8'}
              fillOpacity={isHot ? 1 : 0.78}
              stroke="#0a0a0e"
              strokeWidth="1.5"
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHovered(pt)}
              onMouseLeave={() => setHovered(null)}
            />
          );
        })}
      </svg>
    </div>
  );
}

export function BenchmarksHubSection({ onOpenPricing }: { onOpenPricing?: () => void }) {
  const [data, setData] = useState<BenchmarksPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeSuite, setActiveSuite] = useState('unified');
  const [region, setRegion] = useState('all');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'score' | 'value' | 'date'>('score');

  const loadData = async (force = false) => {
    if (force) setRefreshing(true);
    else setLoading(true);
    try {
      const res = await fetch(`/api/benchmarks${force ? '?refresh=1' : ''}`);
      if (res.ok) {
        setData((await res.json()) as BenchmarksPayload);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void loadData(false);
  }, []);

  const selectedSuite = useMemo(
    () => data?.suites.find((s) => s.id === activeSuite) || null,
    [data, activeSuite]
  );

  const filteredUnified = useMemo(() => {
    let rows = [...(data?.unifiedModels || [])];
    if (region !== 'all') rows = rows.filter((r) => r.region === region);
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      rows = rows.filter((r) =>
        `${r.model} ${r.org} ${r.originLabel}`.toLowerCase().includes(q)
      );
    }
    if (sortBy === 'value') {
      rows.sort((a, b) => (b.valueIndex || -1) - (a.valueIndex || -1));
    } else if (sortBy === 'date') {
      rows.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    } else {
      rows.sort((a, b) => b.overallScore - a.overallScore);
    }
    return rows;
  }, [data, region, query, sortBy]);

  const filteredSuiteEntries = useMemo(() => {
    let rows = [...(selectedSuite?.entries || [])];
    if (region !== 'all') rows = rows.filter((r) => r.region === region);
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      rows = rows.filter((r) =>
        `${r.model} ${r.org} ${r.originLabel}`.toLowerCase().includes(q)
      );
    }
    if (sortBy === 'date') {
      rows.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    } else {
      rows.sort((a, b) => b.score - a.score);
    }
    return rows;
  }, [selectedSuite, region, query, sortBy]);

  const topSingleScore = filteredSuiteEntries[0]?.score || 100;

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-zinc-200">
            <Trophy className="h-3.5 w-3.5 text-[#ef233c]" />
            <span>Auto-Updated AI Model Evaluation Hub</span>
          </div>
          <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
            Live Model <span className="text-[#ef233c]">Benchmarks</span> &amp; Accuracy Matrix
          </h2>
          <p className="mt-1 max-w-2xl text-xs text-zinc-400 sm:text-sm">
            Automatically aggregates SWE-bench (Verified, Multimodal, Multilingual, Lite), Aider
            Polyglot &amp; Code Edit, LiveCodeBench, and Hugging Face Open LLM Leaderboard — joined
            live to token pricing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenPricing && (
            <button
              type="button"
              onClick={onOpenPricing}
              className="glass-pill rounded-2xl px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:text-white"
            >
              Compare Token Prices →
            </button>
          )}
          <button
            type="button"
            onClick={() => void loadData(true)}
            disabled={refreshing}
            className="crimson-accent-btn inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-semibold disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Updating…' : 'Refresh Scores'}
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="glass-surface rounded-2xl p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Live Eval Suites
          </div>
          <div className="mt-1 font-display text-2xl font-extrabold text-white">
            {data?.totalSuites ?? '—'}
          </div>
          <div className="text-[10px] text-zinc-500">Auto-synced every 15 min</div>
        </div>
        <div className="glass-surface rounded-2xl p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Models Ranked
          </div>
          <div className="mt-1 font-display text-2xl font-extrabold text-white">
            {data?.totalModelsTested ?? '—'}
          </div>
          <div className="text-[10px] text-zinc-500">Cross-matched US · CN · KR · EU · JP</div>
        </div>
        <div className="glass-surface rounded-2xl p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Top Leader
          </div>
          <div className="mt-1 truncate font-display text-base font-bold text-white">
            {data?.suites?.[0]?.entries?.[0]?.model || '—'}
          </div>
          <div className="font-mono-num text-[11px] text-[#ef233c]">
            {data?.suites?.[0]?.entries?.[0]?.score !== undefined
              ? `${data.suites[0].entries[0].score}% · ${data.suites[0].name}`
              : 'Loading'}
          </div>
        </div>
        <div className="glass-surface rounded-2xl p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Last Sync
          </div>
          <div className="mt-1 font-display text-xl font-extrabold text-white">
            {data?.fetchedAt ? formatRelativeTime(data.fetchedAt) : '—'}
          </div>
          <div className="text-[10px] text-zinc-500">GitHub + HF Datasets live JSON</div>
        </div>
      </div>

      {/* Pareto Scatter */}
      {data && activeSuite === 'unified' && <ParetoChart rows={filteredUnified} />}

      {/* Controls */}
      <div className="glass-surface space-y-3 rounded-2xl p-4">
        <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          <button
            type="button"
            onClick={() => setActiveSuite('unified')}
            className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              activeSuite === 'unified'
                ? 'crimson-accent-btn'
                : 'glass-pill text-zinc-300 hover:text-white'
            }`}
          >
            Unified Matrix
          </button>
          {(data?.suites || []).map((suite) => (
            <button
              key={suite.id}
              type="button"
              onClick={() => setActiveSuite(suite.id)}
              className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                activeSuite === suite.id
                  ? 'crimson-accent-btn'
                  : 'glass-pill text-zinc-300 hover:text-white'
              }`}
            >
              {suite.name}{' '}
              <span className="ml-1 font-mono-num opacity-70">{suite.count}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto">
            <Globe2 className="mr-1 h-3.5 w-3.5 shrink-0 text-zinc-400" />
            {REGION_OPTIONS.map((r) => (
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

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter model or lab..."
                className="glass-inset w-44 rounded-xl py-1.5 pr-3 pl-8 text-xs text-white placeholder-zinc-500 outline-none focus:border-white/30"
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'score' | 'value' | 'date')}
              className="glass-inset rounded-xl px-2.5 py-1.5 text-xs text-zinc-200 outline-none"
            >
              <option value="score">Sort: Accuracy</option>
              {activeSuite === 'unified' && <option value="value">Sort: Value / $</option>}
              <option value="date">Sort: Latest Date</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="glass-surface flex items-center justify-center gap-2 rounded-2xl p-12 text-sm text-zinc-300">
          <Loader2 className="h-5 w-5 animate-spin text-[#ef233c]" />
          Pulling live SWE-bench, Aider, LiveCodeBench &amp; Open LLM scores…
        </div>
      ) : activeSuite === 'unified' ? (
        <div className="glass-surface overflow-x-auto rounded-2xl">
          <table className="w-full min-w-[820px] text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Model / Agent</th>
                <th className="px-3 py-3">Origin</th>
                {(data?.suites || []).slice(0, 6).map((s) => (
                  <th key={s.id} className="px-2.5 py-3 text-right">
                    {SUITE_SHORT_LABELS[s.id] || s.name.slice(0, 6)}
                  </th>
                ))}
                <th className="px-3 py-3 text-right">Avg %</th>
                <th className="px-3 py-3 text-right">Blended $/1M</th>
                <th className="px-4 py-3 text-right">Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {filteredUnified.slice(0, 80).map((row, idx) => (
                <tr key={row.key} className="transition hover:bg-white/[0.03]">
                  <td className="px-4 py-2.5 font-mono-num text-zinc-500">{idx + 1}</td>
                  <td className="px-4 py-2.5">
                    <a
                      href={row.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-white hover:text-[#ef233c]"
                    >
                      <span className="max-w-[260px] truncate">{row.model}</span>
                      <ArrowUpRight className="h-3 w-3 shrink-0 opacity-60" />
                    </a>
                    <div className="text-[10px] text-zinc-500">
                      {row.org} {row.date ? `· ${row.date}` : ''}
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="glass-inset inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono-num text-[10px] font-semibold text-zinc-200">
                      <span className="text-[#ef233c]">{row.flag}</span> {row.originLabel}
                    </span>
                  </td>
                  {(data?.suites || []).slice(0, 6).map((s) => (
                    <td key={s.id} className="px-2.5 py-2.5 text-right font-mono-num text-zinc-200">
                      {row.scores[s.id] !== undefined ? `${row.scores[s.id].toFixed(1)}` : '—'}
                    </td>
                  ))}
                  <td className="px-3 py-2.5 text-right font-mono-num font-bold text-white">
                    {row.overallScore.toFixed(1)}%
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-num text-zinc-300">
                    {fmtPrice(row.blendedPer1M)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono-num">
                    {row.valueIndex !== null ? (
                      <span className="rounded bg-[#ef233c]/18 px-1.5 py-0.5 font-bold text-zinc-100">
                        {row.valueIndex}
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-3">
          {selectedSuite && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
              <span>
                <BarChart3 className="mr-1 inline h-3.5 w-3.5 text-[#ef233c]" />
                {selectedSuite.description}
              </span>
              <a
                href={selectedSuite.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-zinc-200 hover:text-white"
              >
                Official Leaderboard <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {filteredSuiteEntries.map((entry, idx) => {
              const barPct = Math.max(4, Math.min(100, (entry.score / Math.max(1, topSingleScore)) * 100));
              return (
                <a
                  key={`${selectedSuite?.id}-${entry.model}-${idx}`}
                  href={entry.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-surface group block rounded-2xl p-3.5 transition hover:border-white/25"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-num text-[11px] font-bold text-zinc-500">
                          #{idx + 1}
                        </span>
                        <span className="truncate font-display text-sm font-bold text-white group-hover:text-[#ef233c]">
                          {entry.model}
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] text-zinc-400">
                        <span className="glass-inset rounded px-1.5 py-0.5 font-mono-num text-zinc-200">
                          {entry.flag} {entry.originLabel}
                        </span>
                        {entry.secondaryMetric && <span>· {entry.secondaryMetric}</span>}
                        {entry.date && <span className="font-mono-num">· {entry.date}</span>}
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="font-mono-num text-base font-extrabold text-white">
                        {entry.score.toFixed(1)}
                        {selectedSuite?.metricLabel.includes('%') ? '%' : ''}
                      </div>
                      <div className="text-[10px] text-zinc-500">{selectedSuite?.metricLabel}</div>
                    </div>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-zinc-400 via-zinc-200 to-[#ef233c] transition-all duration-300"
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                  {entry.mmluPro !== undefined && entry.mmluPro !== null && (
                    <div className="mt-2 flex flex-wrap gap-2 font-mono-num text-[10px] text-zinc-400">
                      <span>MMLU-Pro: {entry.mmluPro}</span>
                      {entry.gpqa !== null && <span>GPQA: {entry.gpqa}</span>}
                      {entry.math !== null && <span>MATH: {entry.math}</span>}
                      {entry.ifeval !== null && <span>IFEval: {entry.ifeval}</span>}
                      {entry.bbh !== null && <span>BBH: {entry.bbh}</span>}
                    </div>
                  )}
                </a>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
