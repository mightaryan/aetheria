import { useMemo, useState } from 'react';
import { Binary, Cpu, Dices, Flame, Sliders } from 'lucide-react';
import { GlassCard3D } from '../GlassCard3D';

interface LiveTokenPlaygroundProps {
  onInteract?: (reason: string) => void;
}

const TOKEN_BADGE_COLORS = [
  'bg-purple-500/25 border-purple-400/50 text-purple-100',
  'bg-fuchsia-500/25 border-fuchsia-400/50 text-fuchsia-100',
  'bg-sky-500/25 border-sky-400/50 text-sky-100',
  'bg-emerald-500/25 border-emerald-400/50 text-emerald-100',
  'bg-indigo-500/25 border-indigo-400/50 text-indigo-100',
];

const TOKENIZER_PRESETS = [
  'Attention is all you need for scaling transformers!',
  'def attention(q, k, v): return softmax((q @ k.T) / d**0.5) @ v',
  'Why does "strawberry" have tricky subword tokens?',
];

const BASE_CANDIDATES = [
  { token: 'reasoning', logit: 4.8 },
  { token: 'multimodal', logit: 4.1 },
  { token: 'reinforcement', logit: 3.6 },
  { token: 'agents', logit: 3.1 },
  { token: 'quantum', logit: 1.7 },
  { token: 'poetry', logit: 1.2 },
];

function tokenizePreview(text: string): { chunk: string; id: number }[] {
  if (!text) return [];
  const rawParts = text.match(/[A-Za-z]{1,4}|[0-9]{1,3}|[^\sA-Za-z0-9]|\s+/g) || [];
  return rawParts.slice(0, 48).map((chunk) => {
    let hash = 2166136261;
    for (let i = 0; i < chunk.length; i += 1) {
      hash ^= chunk.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return { chunk, id: Math.abs(hash) % 98000 };
  });
}

function geluApprox(z: number): number {
  return 0.5 * z * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (z + 0.044715 * z ** 3)));
}

export function LiveTokenPlayground({ onInteract }: LiveTokenPlaygroundProps) {
  const [activeLab, setActiveLab] = useState<'tokenizer' | 'sampling' | 'neuron'>('tokenizer');

  // Tokenizer state
  const [sampleText, setSampleText] = useState(TOKENIZER_PRESETS[0]);
  const tokens = useMemo(() => tokenizePreview(sampleText), [sampleText]);

  // Sampling state
  const [temperature, setTemperature] = useState(0.65);
  const [topP, setTopP] = useState(0.9);
  const [sampledWord, setSampledWord] = useState<string | null>(null);

  // Neuron state
  const [x1, setX1] = useState(0.8);
  const [x2, setX2] = useState(0.4);
  const [w1, setW1] = useState(1.2);
  const [w2, setW2] = useState(-0.6);
  const [bias, setBias] = useState(0.1);
  const [actFn, setActFn] = useState<'ReLU' | 'Sigmoid' | 'GELU'>('ReLU');

  const distribution = useMemo(() => {
    const t = Math.max(0.05, temperature);
    const exps = BASE_CANDIDATES.map((c) => ({
      ...c,
      exp: Math.exp(c.logit / t),
    }));
    const sumExp = exps.reduce((acc, cur) => acc + cur.exp, 0);
    const sorted = exps
      .map((c) => ({ ...c, prob: c.exp / sumExp }))
      .sort((a, b) => b.prob - a.prob);

    let cumulative = 0;
    return sorted.map((item, idx) => {
      const kept = idx === 0 || cumulative < topP;
      cumulative += item.prob;
      return { ...item, kept };
    });
  }, [temperature, topP]);

  const neuronZ = w1 * x1 + w2 * x2 + bias;
  const neuronOut =
    actFn === 'ReLU'
      ? Math.max(0, neuronZ)
      : actFn === 'Sigmoid'
        ? 1 / (1 + Math.exp(-neuronZ))
        : geluApprox(neuronZ);

  const handleSampleToken = () => {
    const activePool = distribution.filter((d) => d.kept);
    const poolSum = activePool.reduce((s, d) => s + d.prob, 0);
    let r = Math.random() * poolSum;
    for (const candidate of activePool) {
      r -= candidate.prob;
      if (r <= 0) {
        setSampledWord(candidate.token);
        onInteract?.('Sampled token from softmax distribution');
        return;
      }
    }
    setSampledWord(activePool[0]?.token || 'reasoning');
  };

  return (
    <GlassCard3D className="p-4 sm:p-6" strong tiltMax={1.4}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/35 bg-purple-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-purple-200">
            <Sliders className="h-3 w-3 text-fuchsia-300" />
            Hands-On AI Playgrounds
          </span>
          <h3 className="mt-1 font-display text-lg font-extrabold text-white sm:text-xl">
            Experiment Live Inside the Engine
          </h3>
        </div>

        <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'tokenizer' as const, label: '1. Live Tokenizer', icon: Binary },
            { id: 'sampling' as const, label: '2. Temp & Top-P', icon: Flame },
            { id: 'neuron' as const, label: '3. Neuron Math', icon: Cpu },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveLab(id)}
              className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-2xl px-3.5 py-1.5 text-xs font-semibold transition ${
                activeLab === id
                  ? 'purple-accent-btn'
                  : 'glass-pill text-slate-300 hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* LAB 1: TOKENIZER */}
      {activeLab === 'tokenizer' && (
        <div className="mt-4 space-y-3">
          <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1">
            <span className="shrink-0 text-[10px] font-bold uppercase text-slate-400">
              Presets:
            </span>
            {TOKENIZER_PRESETS.map((preset, i) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setSampleText(preset);
                  onInteract?.('Tested live tokenizer');
                }}
                className="glass-pill shrink-0 rounded-xl px-2.5 py-1 text-[11px] font-semibold text-purple-200 hover:text-white"
              >
                Sample #{i + 1}
              </button>
            ))}
          </div>

          <textarea
            rows={2}
            value={sampleText}
            onChange={(e) => setSampleText(e.target.value)}
            placeholder="Type any sentence or code to split into subword tokens..."
            className="glass-inset w-full rounded-2xl p-3 font-mono-num text-base text-white placeholder-slate-400 outline-none focus:border-purple-400 sm:text-xs"
          />

          <div className="grid grid-cols-3 gap-2.5 text-center sm:max-w-lg">
            <div className="glass-inset rounded-2xl p-2.5">
              <div className="font-mono-num text-lg font-extrabold text-white">
                {tokens.length}
              </div>
              <div className="text-[10px] font-semibold text-slate-400">Tokens</div>
            </div>
            <div className="glass-inset rounded-2xl p-2.5">
              <div className="font-mono-num text-lg font-extrabold text-purple-300">
                {sampleText.length}
              </div>
              <div className="text-[10px] font-semibold text-slate-400">Characters</div>
            </div>
            <div className="glass-inset rounded-2xl p-2.5">
              <div className="font-mono-num text-lg font-extrabold text-emerald-300">
                {tokens.length ? (sampleText.length / tokens.length).toFixed(1) : '0'}x
              </div>
              <div className="text-[10px] font-semibold text-slate-400">Chars / Token</div>
            </div>
          </div>

          <div className="glass-inset rounded-2xl p-3.5">
            <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-purple-300">
              Subword Token Chunks &amp; Deterministic IDs
            </div>
            <div className="flex flex-wrap gap-1.5">
              {tokens.map((tok, i) => (
                <span
                  key={`${tok.id}-${i}`}
                  className={`inline-flex items-baseline gap-1 rounded-xl border px-2 py-1 font-mono-num text-xs ${
                    TOKEN_BADGE_COLORS[i % TOKEN_BADGE_COLORS.length]
                  }`}
                >
                  <span>{tok.chunk === ' ' ? '·' : tok.chunk}</span>
                  <span className="text-[9px] opacity-70">#{tok.id}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* LAB 2: TEMPERATURE & TOP-P */}
      {activeLab === 'sampling' && (
        <div className="mt-4 space-y-4">
          <div className="glass-inset rounded-2xl p-3 text-xs text-slate-200">
            Prompt context:{' '}
            <span className="font-semibold text-white">
              &ldquo;Modern frontier AI models primarily think using&nbsp;
            </span>
            <span className="rounded-lg border border-fuchsia-400/50 bg-fuchsia-500/20 px-2 py-0.5 font-mono-num font-bold text-fuchsia-200">
              {sampledWord || '???'}
            </span>
            <span className="font-semibold text-white">&rdquo;</span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="glass-inset block rounded-2xl p-3">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-purple-200">Temperature (T)</span>
                <span className="font-mono-num text-white">{temperature.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.05"
                max="1.6"
                step="0.05"
                value={temperature}
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                className="mt-2 w-full accent-purple-500"
              />
              <div className="mt-1 flex justify-between text-[10px] text-slate-400">
                <span>0.05 Deterministic Code</span>
                <span>1.60 Wild Creative</span>
              </div>
            </label>

            <label className="glass-inset block rounded-2xl p-3">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-sky-200">Nucleus Cutoff (Top-P)</span>
                <span className="font-mono-num text-white">{topP.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.3"
                max="1.0"
                step="0.05"
                value={topP}
                onChange={(e) => setTopP(parseFloat(e.target.value))}
                className="mt-2 w-full accent-sky-400"
              />
              <div className="mt-1 flex justify-between text-[10px] text-slate-400">
                <span>Narrow Focus</span>
                <span>Full Vocabulary</span>
              </div>
            </label>
          </div>

          <div className="space-y-2">
            {distribution.map((item) => (
              <div key={item.token} className="flex items-center gap-2.5 text-xs">
                <span
                  className={`w-28 truncate font-mono-num font-semibold ${
                    item.kept ? 'text-white' : 'text-slate-500 line-through'
                  }`}
                >
                  {item.token}
                </span>
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-white/5">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      item.kept
                        ? 'bg-gradient-to-r from-violet-500 to-fuchsia-400'
                        : 'bg-slate-600/40'
                    }`}
                    style={{ width: `${Math.max(2, item.prob * 100)}%` }}
                  />
                </div>
                <span className="font-mono-num w-14 text-right text-[11px] text-slate-300">
                  {(item.prob * 100).toFixed(1)}%
                </span>
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSampleToken}
              className="purple-accent-btn inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-bold"
            >
              <Dices className="h-4 w-4" /> Sample Next Token
            </button>
          </div>
        </div>
      )}

      {/* LAB 3: SINGLE NEURON SANDBOX */}
      {activeLab === 'neuron' && (
        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {(['ReLU', 'Sigmoid', 'GELU'] as const).map((fn) => (
                <button
                  key={fn}
                  type="button"
                  onClick={() => setActFn(fn)}
                  className={`rounded-xl px-3 py-1 text-xs font-semibold ${
                    actFn === fn ? 'purple-accent-btn' : 'glass-pill text-slate-300'
                  }`}
                >
                  {fn}
                </button>
              ))}
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setW1(1.5);
                  setW2(1.5);
                  setBias(-2.0);
                }}
                className="glass-pill rounded-xl px-2.5 py-1 text-[11px] font-semibold text-purple-200"
              >
                AND Preset
              </button>
              <button
                type="button"
                onClick={() => {
                  setW1(1.5);
                  setW2(1.5);
                  setBias(-0.4);
                }}
                className="glass-pill rounded-xl px-2.5 py-1 text-[11px] font-semibold text-purple-200"
              >
                OR Preset
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { label: 'Input x1', val: x1, set: setX1, min: -1, max: 1 },
              { label: 'Weight w1', val: w1, set: setW1, min: -2, max: 2 },
              { label: 'Input x2', val: x2, set: setX2, min: -1, max: 1 },
              { label: 'Weight w2', val: w2, set: setW2, min: -2, max: 2 },
              { label: 'Bias b', val: bias, set: setBias, min: -2.5, max: 2.5 },
            ].map((ctrl) => (
              <label key={ctrl.label} className="glass-inset block rounded-2xl p-3">
                <div className="flex justify-between text-[11px] font-semibold">
                  <span className="text-slate-300">{ctrl.label}</span>
                  <span className="font-mono-num text-purple-200">{ctrl.val.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={ctrl.min}
                  max={ctrl.max}
                  step="0.1"
                  value={ctrl.val}
                  onChange={(e) => {
                    ctrl.set(parseFloat(e.target.value));
                    onInteract?.('Adjusted single neuron weights');
                  }}
                  className="mt-2 w-full accent-purple-500"
                />
              </label>
            ))}
          </div>

          <div className="glass-inset flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
            <div className="font-mono-num text-xs text-slate-300">
              z = ({w1.toFixed(1)} × {x1.toFixed(1)}) + ({w2.toFixed(1)} × {x2.toFixed(1)}) + (
              {bias.toFixed(1)}) = <strong className="text-white">{neuronZ.toFixed(3)}</strong>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-purple-300">
                {actFn}(z) Output:
              </span>
              <span
                className={`font-mono-num rounded-xl border px-3 py-1 text-sm font-extrabold ${
                  neuronOut > 0.5
                    ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                    : 'border-purple-400/40 bg-purple-500/15 text-purple-200'
                }`}
              >
                {neuronOut.toFixed(3)}
              </span>
            </div>
          </div>
        </div>
      )}
    </GlassCard3D>
  );
}
