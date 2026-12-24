import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Bookmark,
  Check,
  Copy,
  ExternalLink,
  PlusCircle,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import type { PromptVaultItem, SavedBookmark } from '../types/pulse';
import { BrandBadge } from './BrandLogos';

interface PromptStudioModalProps {
  item: PromptVaultItem | null;
  onClose: () => void;
  isSaved?: (id: string) => boolean;
  onToggleSave?: (bookmark: Omit<SavedBookmark, 'savedAt'>) => void;
}

export function PromptStudioModal({
  item,
  onClose,
  isSaved,
  onToggleSave,
}: PromptStudioModalProps) {
  const [varsMap, setVarsMap] = useState<Record<string, string>>({});
  const [extraContext, setExtraContext] = useState('');
  const [copied, setCopied] = useState(false);

  const placeholders = useMemo(() => {
    if (!item) return [];
    const found = new Set<string>();
    const matches = item.prompt.matchAll(/\[([A-Z0-9_ ]{2,32})\]|\{([a-zA-Z0-9_ ]{2,32})\}/g);
    for (const m of matches) {
      const key = (m[1] || m[2] || '').trim();
      if (key) found.add(key);
    }
    return Array.from(found).slice(0, 5);
  }, [item]);

  useEffect(() => {
    setVarsMap({});
    setExtraContext('');
    setCopied(false);
  }, [item?.id]);

  if (!item) return null;

  let compiledPrompt = item.prompt;
  for (const key of placeholders) {
    const val = varsMap[key]?.trim();
    if (val) {
      compiledPrompt = compiledPrompt
        .replaceAll(`[${key}]`, val)
        .replaceAll(`{${key}}`, val);
    }
  }
  if (extraContext.trim()) {
    compiledPrompt = `${compiledPrompt}\n\nContext / Input:\n${extraContext.trim()}`;
  }

  const saved = isSaved ? isSaved(item.id) : false;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(compiledPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const encodedPrompt = encodeURIComponent(compiledPrompt.slice(0, 1500));

  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-2 backdrop-blur-md sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
    >
      <div
        className="glass-surface-strong flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2.5 border-b border-purple-400/20 px-4 py-3.5 sm:gap-3 sm:px-6 sm:py-4">
          <div className="flex items-center gap-3">
            <BrandBadge hint={`${item.recommendedModel} ${item.category}`} size="md" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-xl border border-purple-400/35 bg-purple-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase text-purple-200">
                  {item.category}
                </span>
                <span className="rounded-xl border border-fuchsia-400/30 bg-fuchsia-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-fuchsia-200">
                  Best on: {item.recommendedModel}
                </span>
              </div>
              <h3 className="mt-1 font-display text-lg font-extrabold text-white sm:text-xl">
                {item.title}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {onToggleSave && (
              <button
                type="button"
                onClick={() =>
                  onToggleSave({
                    id: item.id,
                    kind: 'tool',
                    title: `Prompt: ${item.title}`,
                    subtitle: item.summary,
                    url: item.url,
                    source: item.source,
                    tags: item.tags,
                  })
                }
                className={`rounded-xl p-2 transition ${
                  saved ? 'bg-purple-600 text-white' : 'glass-pill text-slate-300 hover:text-white'
                }`}
                title="Save prompt to watchlist"
              >
                <Bookmark className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close prompt studio"
              className="glass-pill rounded-xl p-2 text-slate-300 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
          {item.imageUrl && (
            <div className="glass-inset relative overflow-hidden rounded-2xl">
              <img
                src={item.imageUrl}
                alt={item.title}
                className="max-h-56 w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-4 py-2.5 text-[11px] font-medium text-purple-100">
                Visual Style &amp; Example Preview · {item.source} ({item.author})
              </div>
            </div>
          )}

          {/* Overview & Expected Output */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="glass-inset rounded-2xl p-3.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-purple-300">
                What This Prompt Does
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-200">{item.summary}</p>
            </div>
            <div className="glass-inset rounded-2xl p-3.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                Expected Output
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-200">{item.exampleOutput}</p>
            </div>
          </div>

          {/* Interactive Variable Fillers */}
          <div className="glass-inset space-y-3 rounded-2xl p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-purple-200">
              <Wand2 className="h-3.5 w-3.5 text-fuchsia-300" />
              <span>Customize Prompt Live</span>
            </div>

            {placeholders.length > 0 && (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {placeholders.map((key) => (
                  <label key={key} className="block space-y-1">
                    <span className="font-mono-num text-[10px] font-semibold text-purple-300">
                      {key}
                    </span>
                    <input
                      type="text"
                      value={varsMap[key] || ''}
                      onChange={(e) =>
                        setVarsMap((prev) => ({ ...prev, [key]: e.target.value }))
                      }
                      placeholder={`Enter ${key.toLowerCase()}...`}
                      className="glass-inset w-full rounded-xl px-3 py-2 text-base text-white placeholder-slate-400 outline-none focus:border-purple-400 sm:text-xs"
                    />
                  </label>
                ))}
              </div>
            )}

            <label className="block space-y-1">
              <span className="text-[10px] font-semibold text-slate-300">
                Optional Extra Context / Your Text / Code
              </span>
              <textarea
                rows={2}
                value={extraContext}
                onChange={(e) => setExtraContext(e.target.value)}
                placeholder="Paste extra context, code snippet, or target audience here..."
                className="glass-inset w-full rounded-xl px-3 py-2 text-base text-white placeholder-slate-400 outline-none focus:border-purple-400 sm:text-xs"
              />
            </label>
          </div>

          {/* Full Live Prompt Preview */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-purple-200">
                <Sparkles className="h-3.5 w-3.5 text-purple-300" />
                Live Ready Prompt
              </span>
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="purple-accent-btn inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied!' : 'Copy Prompt'}
              </button>
            </div>
            <pre className="glass-inset max-h-56 overflow-auto rounded-2xl p-4 font-mono-num text-xs leading-relaxed whitespace-pre-wrap text-purple-100">
              {compiledPrompt}
            </pre>
          </div>
        </div>

        {/* One-Click Launch Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-purple-400/20 px-4 py-3 sm:px-6 sm:py-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`https://chatgpt.com/?q=${encodedPrompt}`}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-pill inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-semibold text-emerald-200 hover:text-white"
            >
              Run in ChatGPT <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href={`https://claude.ai/new?q=${encodedPrompt}`}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-pill inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-semibold text-amber-200 hover:text-white"
            >
              Run in Claude <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href={`https://www.perplexity.ai/search?q=${encodedPrompt}`}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-pill inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-semibold text-sky-200 hover:text-white"
            >
              Run in Perplexity <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="glass-pill rounded-2xl px-4 py-1.5 text-xs font-semibold text-slate-200 hover:text-white"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

export function CreatePromptModal({
  open,
  onClose,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (item: PromptVaultItem) => void;
}) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Coding & Dev');
  const [recommendedModel, setRecommendedModel] = useState('Claude / Antigravity / Gemini');
  const [summary, setSummary] = useState('');
  const [prompt, setPrompt] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !prompt.trim()) return;
    onCreate({
      id: `custom-prompt-${Date.now()}`,
      title: title.trim(),
      category,
      badge: 'My Custom Prompt',
      recommendedModel,
      summary: summary.trim() || 'Saved personal prompt inside Aetheria Prompt Vault.',
      exampleOutput: 'Ready for instant customization & 1-click launching.',
      imageUrl: '/images/mascot-fox.jpg',
      source: 'Personal Vault',
      author: 'You',
      url: 'https://antigravity.google/',
      tags: ['Custom', category.split(' ')[0]],
      prompt: prompt.trim(),
      isCustom: true,
    });
    setTitle('');
    setSummary('');
    setPrompt('');
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-2.5 backdrop-blur-md sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="glass-surface-strong max-h-[92dvh] w-full max-w-xl space-y-4 overflow-y-auto rounded-2xl p-4 sm:rounded-3xl sm:p-6"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PlusCircle className="h-5 w-5 text-purple-300" />
            <h3 className="font-display text-lg font-extrabold text-white">
              Add Custom Prompt to Your Vault
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="glass-pill rounded-xl p-1.5 text-slate-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-300">Prompt Title</span>
            <input
              required
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Fast API Code Reviewer"
              className="glass-inset w-full rounded-xl px-3 py-2 text-base text-white placeholder-slate-400 outline-none focus:border-purple-400 sm:text-xs"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-300">Category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="glass-inset w-full rounded-xl bg-[#0e0a1e] px-3 py-2 text-base text-white outline-none focus:border-purple-400 sm:text-xs"
            >
              <option>Coding &amp; Dev</option>
              <option>Image &amp; 3D Visuals</option>
              <option>Research &amp; Learning</option>
              <option>Business &amp; Strategy</option>
              <option>Writing &amp; Personas</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-300">Best Model</span>
            <input
              type="text"
              value={recommendedModel}
              onChange={(e) => setRecommendedModel(e.target.value)}
              className="glass-inset w-full rounded-xl px-3 py-2 text-base text-white outline-none focus:border-purple-400 sm:text-xs"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-300">Short Description</span>
            <input
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="What does it achieve?"
              className="glass-inset w-full rounded-xl px-3 py-2 text-base text-white placeholder-slate-400 outline-none focus:border-purple-400 sm:text-xs"
            />
          </label>
        </div>

        <label className="block space-y-1">
          <span className="text-xs font-semibold text-slate-300">
            Prompt Template (tip: use [VARIABLE] brackets for live interactive inputs!)
          </span>
          <textarea
            required
            rows={5}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Write your prompt here... Use [TOPIC] or [CODE] for interactive placeholders!"
            className="glass-inset w-full rounded-xl px-3 py-2 font-mono-num text-base text-white placeholder-slate-400 outline-none focus:border-purple-400 sm:text-xs"
          />
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="glass-pill rounded-2xl px-4 py-2 text-xs font-semibold text-slate-300"
          >
            Cancel
          </button>
          <button type="submit" className="purple-accent-btn rounded-2xl px-5 py-2 text-xs font-semibold">
            Save to Prompt Vault
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
}
