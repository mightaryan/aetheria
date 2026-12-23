import { useState, type ReactNode } from 'react';

export interface BrandMatch {
  key: string;
  label: string;
  bg: string;
  ring: string;
  renderSvg: () => ReactNode;
}

const BRAND_DEFS: Record<string, BrandMatch> = {
  huggingface: {
    key: 'huggingface',
    label: 'Hugging Face',
    bg: 'from-amber-400/25 to-yellow-500/20',
    ring: 'border-amber-400/40',
    renderSvg: () => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
        <circle cx="12" cy="12" r="9.5" fill="#FBBF24" />
        <circle cx="9" cy="10" r="1.3" fill="#1E1B4B" />
        <circle cx="15" cy="10" r="1.3" fill="#1E1B4B" />
        <path d="M8.5 14c1 1.6 6 1.6 7 0" stroke="#1E1B4B" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  openai: {
    key: 'openai',
    label: 'OpenAI',
    bg: 'from-emerald-400/20 to-teal-500/20',
    ring: 'border-emerald-400/40',
    renderSvg: () => (
      <svg viewBox="0 0 24 24" className="h-4 w-4 text-emerald-300" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="12" r="3.5" />
        <path d="M12 3.5a4.5 4.5 0 0 1 4.2 3M20.5 12a4.5 4.5 0 0 1-3 4.2M12 20.5a4.5 4.5 0 0 1-4.2-3M3.5 12a4.5 4.5 0 0 1 3-4.2" strokeLinecap="round" />
      </svg>
    ),
  },
  anthropic: {
    key: 'anthropic',
    label: 'Anthropic',
    bg: 'from-orange-400/20 to-amber-500/20',
    ring: 'border-orange-400/40',
    renderSvg: () => (
      <svg viewBox="0 0 24 24" className="h-4 w-4 text-orange-300" fill="currentColor">
        <path d="M13.9 4.5h2.7L21 19.5h-2.8l-1-3.1h-5.3l-1 3.1H8.2l5.7-15Zm.7 9.4-1.7-5.5-1.8 5.5h3.5ZM6.7 4.5H9L4.5 19.5H2l4.7-15Z" />
      </svg>
    ),
  },
  google: {
    key: 'google',
    label: 'Google DeepMind',
    bg: 'from-sky-400/20 to-indigo-500/20',
    ring: 'border-sky-400/40',
    renderSvg: () => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
        <path d="M12 2.5C13.2 8 16 10.8 21.5 12 16 13.2 13.2 16 12 21.5 10.8 16 8 13.2 2.5 12 8 10.8 10.8 8 12 2.5Z" fill="url(#gemGrad)" />
        <defs>
          <linearGradient id="gemGrad" x1="3" y1="3" x2="21" y2="21">
            <stop stopColor="#60A5FA" />
            <stop offset="0.5" stopColor="#A855F7" />
            <stop offset="1" stopColor="#38BDF8" />
          </linearGradient>
        </defs>
      </svg>
    ),
  },
  github: {
    key: 'github',
    label: 'GitHub',
    bg: 'from-slate-400/20 to-purple-500/20',
    ring: 'border-slate-300/35',
    renderSvg: () => (
      <svg viewBox="0 0 24 24" className="h-4 w-4 text-white" fill="currentColor">
        <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.47 2 2 6.48 2 12c0 4.42 2.87 8.17 6.84 9.5.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.35 1.09 2.92.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03A9.58 9.58 0 0 1 12 6.84c.85 0 1.71.11 2.51.34 1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.95.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10.01 10.01 0 0 0 22 12c0-5.52-4.48-10-10-10Z" />
      </svg>
    ),
  },
  nvidia: {
    key: 'nvidia',
    label: 'NVIDIA',
    bg: 'from-lime-400/20 to-emerald-500/20',
    ring: 'border-lime-400/40',
    renderSvg: () => (
      <svg viewBox="0 0 24 24" className="h-4 w-4 text-lime-300" fill="none" stroke="currentColor" strokeWidth="1.9">
        <path d="M3 12c3.5-5 10-6.5 16.5-2.5-3.5 4.5-9.5 6-16.5 2.5Z" />
        <circle cx="11.5" cy="11.5" r="2.2" fill="currentColor" />
      </svg>
    ),
  },
  meta: {
    key: 'meta',
    label: 'Meta AI',
    bg: 'from-blue-400/25 to-cyan-400/20',
    ring: 'border-blue-400/40',
    renderSvg: () => (
      <svg viewBox="0 0 24 24" className="h-4 w-4 text-sky-300" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M4 14c0-3.5 2.5-6 4.8-6 2.2 0 3.2 2.4 3.2 4 0 1.6 1 4 3.2 4 2.3 0 4.8-2.5 4.8-6s-2.2-5-4.3-5c-2.6 0-4.2 3.2-6.7 7-1.6 2.3-5 1.8-5-2Z" />
      </svg>
    ),
  },
  mistral: {
    key: 'mistral',
    label: 'Mistral AI',
    bg: 'from-orange-500/25 to-yellow-500/20',
    ring: 'border-orange-400/40',
    renderSvg: () => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
        <rect x="4" y="5" width="4" height="4" fill="#FB923C" />
        <rect x="16" y="5" width="4" height="4" fill="#FB923C" />
        <rect x="4" y="10" width="8" height="4" fill="#FBBF24" />
        <rect x="12" y="10" width="8" height="4" fill="#F59E0B" />
        <rect x="4" y="15" width="4" height="4" fill="#EA580C" />
        <rect x="10" y="15" width="4" height="4" fill="#F97316" />
        <rect x="16" y="15" width="4" height="4" fill="#EA580C" />
      </svg>
    ),
  },
  deepseek: {
    key: 'deepseek',
    label: 'DeepSeek',
    bg: 'from-indigo-500/25 to-blue-500/20',
    ring: 'border-indigo-400/40',
    renderSvg: () => (
      <svg viewBox="0 0 24 24" className="h-4 w-4 text-indigo-300" fill="currentColor">
        <path d="M12 3a9 9 0 1 0 9 9c0-.7-.1-1.3-.2-2-.9 2-3.2 3.1-5.6 2.5-2.6-.6-4.2-3.2-3.4-5.9.4-1.3 1.4-2.4 2.6-3-.8-.4-1.6-.6-2.4-.6Z" />
      </svg>
    ),
  },
  qwen: {
    key: 'qwen',
    label: 'Qwen',
    bg: 'from-violet-500/25 to-fuchsia-500/20',
    ring: 'border-violet-400/45',
    renderSvg: () => (
      <svg viewBox="0 0 24 24" className="h-4 w-4 text-violet-300" fill="none" stroke="currentColor" strokeWidth="2">
        <polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" />
        <circle cx="12" cy="12" r="2.8" fill="currentColor" />
      </svg>
    ),
  },
  hackernews: {
    key: 'hackernews',
    label: 'Hacker News',
    bg: 'from-orange-500/25 to-red-500/20',
    ring: 'border-orange-400/40',
    renderSvg: () => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
        <rect x="3" y="3" width="18" height="18" rx="4" fill="#F97316" />
        <path d="M8.5 7.5 12 13l3.5-5.5M12 13v4.5" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  techcrunch: {
    key: 'techcrunch',
    label: 'TechCrunch',
    bg: 'from-emerald-500/25 to-green-500/20',
    ring: 'border-emerald-400/40',
    renderSvg: () => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
        <path d="M3 7h8v3.5H8.5V17H5.5v-6.5H3V7Zm10 0h8v3.5h-4.5v3H21V17h-8v-6.5Z" fill="#34D399" />
      </svg>
    ),
  },
  verge: {
    key: 'verge',
    label: 'The Verge',
    bg: 'from-fuchsia-500/25 to-pink-500/20',
    ring: 'border-fuchsia-400/40',
    renderSvg: () => (
      <svg viewBox="0 0 24 24" className="h-4 w-4 text-fuchsia-300" fill="currentColor">
        <path d="M4.5 5h3.8l3.7 9.6L15.7 5h3.8L13.6 19h-3.2L4.5 5Z" />
      </svg>
    ),
  },
  arxiv: {
    key: 'arxiv',
    label: 'arXiv',
    bg: 'from-rose-500/25 to-red-500/20',
    ring: 'border-rose-400/40',
    renderSvg: () => (
      <svg viewBox="0 0 24 24" className="h-4 w-4 text-rose-300" fill="none" stroke="currentColor" strokeWidth="2.2">
        <path d="M5 5l14 14M19 5L5 19" strokeLinecap="round" />
      </svg>
    ),
  },
  cloudflare: {
    key: 'cloudflare',
    label: 'Cloudflare',
    bg: 'from-amber-500/25 to-orange-500/20',
    ring: 'border-amber-400/40',
    renderSvg: () => (
      <svg viewBox="0 0 24 24" className="h-4 w-4 text-amber-300" fill="currentColor">
        <path d="M17.5 17.5H7a3.5 3.5 0 0 1-.4-7A5 5 0 0 1 16.3 9a3.8 3.8 0 0 1 1.2 8.5Z" />
      </svg>
    ),
  },
  groq: {
    key: 'groq',
    label: 'Groq',
    bg: 'from-orange-500/25 to-rose-500/20',
    ring: 'border-orange-400/40',
    renderSvg: () => (
      <svg viewBox="0 0 24 24" className="h-4 w-4 text-orange-300" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M13 3L5 14h6l-1 7 9-11h-6l0-7Z" strokeLinejoin="round" />
      </svg>
    ),
  },
  cursor: {
    key: 'cursor',
    label: 'Cursor',
    bg: 'from-purple-500/25 to-indigo-500/20',
    ring: 'border-purple-400/45',
    renderSvg: () => (
      <svg viewBox="0 0 24 24" className="h-4 w-4 text-purple-200" fill="currentColor">
        <path d="M5 3.5 19.5 11 12.5 13.3 10.2 20.5 5 3.5Z" />
      </svg>
    ),
  },
  youtube: {
    key: 'youtube',
    label: 'YouTube',
    bg: 'from-red-500/25 to-rose-500/20',
    ring: 'border-red-400/40',
    renderSvg: () => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
        <rect x="2.5" y="5.5" width="19" height="13" rx="4" fill="#EF4444" />
        <polygon points="10,9 16,12 10,15" fill="#fff" />
      </svg>
    ),
  },
  devto: {
    key: 'devto',
    label: 'Dev.to',
    bg: 'from-indigo-500/25 to-purple-500/20',
    ring: 'border-indigo-400/40',
    renderSvg: () => (
      <svg viewBox="0 0 24 24" className="h-4 w-4 text-indigo-200" fill="currentColor">
        <rect x="3" y="5" width="18" height="14" rx="3" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.6" />
        <path d="M7.5 9.5v5m0-5h1.8c1 0 1.6.7 1.6 2.5s-.6 2.5-1.6 2.5H7.5m5-5v5m0-5h2.2m-2.2 2.4h1.6m-1.6 2.6h2.2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" fill="none" />
      </svg>
    ),
  },
};

export function resolveBrandMatch(hint = ''): BrandMatch | null {
  const lower = hint.toLowerCase();
  if (/(hugging|hf space|hf model|hf dataset|hf daily|hf paper)/i.test(lower)) return BRAND_DEFS.huggingface;
  if (/(openai|gpt|chatgpt|sora)/i.test(lower)) return BRAND_DEFS.openai;
  if (/(anthropic|claude)/i.test(lower)) return BRAND_DEFS.anthropic;
  if (/(google|deepmind|gemini|kaggle|notebooklm)/i.test(lower)) return BRAND_DEFS.google;
  if (/(github|copilot)/i.test(lower)) return BRAND_DEFS.github;
  if (/(nvidia|nemotron|nim)/i.test(lower)) return BRAND_DEFS.nvidia;
  if (/(meta|llama)/i.test(lower)) return BRAND_DEFS.meta;
  if (/(mistral|nemochonk)/i.test(lower)) return BRAND_DEFS.mistral;
  if (/(deepseek)/i.test(lower)) return BRAND_DEFS.deepseek;
  if (/(qwen)/i.test(lower)) return BRAND_DEFS.qwen;
  if (/(hacker news|show hn)/i.test(lower)) return BRAND_DEFS.hackernews;
  if (/(techcrunch)/i.test(lower)) return BRAND_DEFS.techcrunch;
  if (/(verge)/i.test(lower)) return BRAND_DEFS.verge;
  if (/(arxiv)/i.test(lower)) return BRAND_DEFS.arxiv;
  if (/(cloudflare)/i.test(lower)) return BRAND_DEFS.cloudflare;
  if (/(groq)/i.test(lower)) return BRAND_DEFS.groq;
  if (/(cursor|windsurf|vercel|v0)/i.test(lower)) return BRAND_DEFS.cursor;
  if (/(youtube)/i.test(lower)) return BRAND_DEFS.youtube;
  if (/(dev\.to|devto)/i.test(lower)) return BRAND_DEFS.devto;
  return null;
}

export function BrandBadge({
  hint,
  avatarUrl,
  size = 'md',
}: {
  hint: string;
  avatarUrl?: string | null;
  size?: 'sm' | 'md' | 'lg';
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const brand = resolveBrandMatch(hint);
  const sizeCls =
    size === 'sm' ? 'h-7 w-7 rounded-xl' : size === 'lg' ? 'h-11 w-11 rounded-2xl' : 'h-9 w-9 rounded-xl';

  if (avatarUrl && !imgFailed) {
    return (
      <div className={`${sizeCls} overflow-hidden border border-purple-400/35 bg-purple-950/60 shadow-md shrink-0`}>
        <img
          src={avatarUrl}
          alt={hint}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  if (brand) {
    return (
      <div
        className={`${sizeCls} flex shrink-0 items-center justify-center border bg-gradient-to-br ${brand.bg} ${brand.ring} shadow-md backdrop-blur-md`}
        title={brand.label}
      >
        {brand.renderSvg()}
      </div>
    );
  }

  const initial = (hint.trim()[0] || 'A').toUpperCase();
  return (
    <div
      className={`${sizeCls} flex shrink-0 items-center justify-center border border-purple-400/35 bg-gradient-to-br from-purple-600/30 to-indigo-600/30 font-display text-xs font-extrabold text-purple-100 shadow-md`}
    >
      {initial}
    </div>
  );
}

export const ECOSYSTEM_LOGO_ITEMS = [
  { key: 'huggingface', label: 'Hugging Face', query: 'huggingface' },
  { key: 'openai', label: 'OpenAI', query: 'OpenAI' },
  { key: 'anthropic', label: 'Anthropic', query: 'Claude' },
  { key: 'google', label: 'Google DeepMind', query: 'Gemini' },
  { key: 'nvidia', label: 'NVIDIA', query: 'NVIDIA' },
  { key: 'github', label: 'GitHub OSS', query: 'github' },
  { key: 'meta', label: 'Meta Llama', query: 'Llama' },
  { key: 'mistral', label: 'Mistral', query: 'Mistral' },
  { key: 'deepseek', label: 'DeepSeek', query: 'DeepSeek' },
  { key: 'qwen', label: 'Qwen', query: 'Qwen' },
  { key: 'groq', label: 'Groq', query: 'Groq' },
  { key: 'cloudflare', label: 'Cloudflare AI', query: 'Cloudflare' },
  { key: 'cursor', label: 'Cursor & IDEs', query: 'Cursor' },
  { key: 'youtube', label: 'YouTube AI', query: 'YouTube' },
].map((item) => ({
  ...item,
  brand: BRAND_DEFS[item.key],
}));
