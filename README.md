# Aetheria AI Pulse

A live one-stop AI intelligence hub featuring a **dark 3D obsidian-purple glassmorphism UI**, **glowing animated starfield**, **zero-click Autopilot sync**, real-time aggregation across **43 live sources**, **320+ AI tools**, **Hugging Face Spaces / Models / Datasets**, **Full In-App Article & Discussion Reader**, **One-Stop AI Workbench**, **AI Shorts & Animated Explainers**, **AI Market & Reality Watch**, **Free Developer Offers**, and an **X / Twitter & AI Tricks Hub** (Google Antigravity, Claude Code, Cursor, MCP, Gemini).

## Features

- **320+ AI Tools Catalog**: Live Hugging Face Spaces (`153`), trending GitHub AI/LLM/ML repos, Show HN launches, Dev.to builder guides, and curated production AI stack tools with 24-per-page pagination and live filtering.
- **Hugging Face Live Ecosystem**: Tabbed explorer for Interactive Spaces, Open-Weight Models (`85`), and Trending Datasets (`24`).
- **X / Twitter & AI Tricks Hub**: Live X-indexed AI signals, Dev.to & HN Claude/Antigravity/MCP discussions, direct `x.com` live search launchers, and copyable playbooks for Google Antigravity, Claude Code, Cursor, and Gemini.
- **AI Market & Reality Watch**: Dynamic sector velocity bars, trending Hugging Face models, GitHub velocity, and critical hype-vs-reality signals (`Safety & Alignment`, `Hype & Cost Reality`, `Benchmark Scrutiny`).
- **AI News & Research Wire**: Live aggregation from OpenAI News, Google DeepMind, Hugging Face Blog, TechCrunch AI, MIT Tech Review AI, The Verge AI, WIRED AI, Hacker News, Lobste.rs, HF Daily Papers, and arXiv—enriched with RSS/OpenGraph cover photography and 3D glass fallback artwork.
- **AI Offers & YouTube Theatre**: Live scanned free-tier/deal posts + verified developer credits, and latest videos from top AI YouTube creators playable in an inline modal.
- **Production Scale Ready**: Stale-while-revalidate caching, single-flight upstream locking, `gzip` compression, `ETag` + `Cache-Control` headers, sliding-window rate limiting, bounded LRU search & OpenGraph caches, `/api/metrics`, and optional multi-core clustering (`npm run start:cluster`).

## Quick Start

```bash
npm install
npm run build
npm start
```

Open `http://localhost:4173`.

### Development Mode

```bash
npm run dev
```

Runs the Express API server on `:4173` and Vite HMR frontend on `:5173`.

### Multi-Core Cluster Mode

```bash
npm run start:cluster
```

### Optional Environment Variables

- `PORT`: Server port (defaults to `4173`)
- `WORKERS`: Worker count in cluster mode (defaults to CPU count, max `8`)
- `X_BEARER_TOKEN`: Optional official X API v2 bearer token to include live `/2/tweets/search/recent` results in the `X & Tricks` stream
