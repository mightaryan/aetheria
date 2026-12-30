import compression from 'compression';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  getAggregatedPulse,
  getRuntimeMetrics,
  recordHttpRequest,
  searchAllSources,
} from './lib/aggregator.js';
import { getBenchmarksAndPricing } from './lib/benchmarksAndPricing.js';
import { getPromptsCatalog } from './lib/prompts.js';
import { readArticleInApp } from './lib/reader.js';
import { createRateLimiter } from './middleware/rateLimit.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

function setPublicCacheHeaders(res, maxAgeSec = 30, sMaxAgeSec = 180, swrSec = 600) {
  res.setHeader(
    'Cache-Control',
    `public, max-age=${maxAgeSec}, s-maxage=${sMaxAgeSec}, stale-while-revalidate=${swrSec}`
  );
}

export function createApp({ serveStatic = false } = {}) {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.set('etag', 'strong');

  app.use(compression({ threshold: 1024 }));

  app.use((_req, res, next) => {
    recordHttpRequest();
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  const apiLimiter = createRateLimiter({ windowMs: 60_000, max: 180 });
  const searchLimiter = createRateLimiter({ windowMs: 60_000, max: 45 });

  app.use('/api', apiLimiter);

  app.get('/api/health', async (_req, res) => {
    try {
      const pulse = await getAggregatedPulse();
      setPublicCacheHeaders(res, 15, 60, 180);
      res.json({
        ok: true,
        fetchedAt: pulse.fetchedAt,
        cached: pulse.cached,
        stats: pulse.stats,
        sourceHealth: pulse.sourceHealth,
      });
    } catch (err) {
      res.status(500).json({ ok: false, error: err?.message || 'Health check failed' });
    }
  });

  app.get('/api/metrics', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json(getRuntimeMetrics());
  });

  app.get('/api/overview', async (req, res) => {
    try {
      const forceRefresh = req.query.refresh === '1' || req.query.refresh === 'true';
      const pulse = await getAggregatedPulse({ forceRefresh });
      if (forceRefresh) {
        res.setHeader('Cache-Control', 'no-store');
      } else {
        setPublicCacheHeaders(res, 30, 180, 600);
      }
      res.json(pulse);
    } catch (err) {
      res.status(500).json({ error: err?.message || 'Failed to aggregate AI feeds' });
    }
  });

  app.get('/api/tools', async (req, res) => {
    try {
      const forceRefresh = req.query.refresh === '1';
      const pulse = await getAggregatedPulse({ forceRefresh });
      const category = String(req.query.category || 'all').toLowerCase();
      const q = String(req.query.q || '').trim().toLowerCase();
      const page = Math.max(1, Number(req.query.page) || 1);
      const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 60));

      let items = pulse.tools;
      if (category !== 'all') {
        items = items.filter((item) => {
          const hay = `${item.category} ${item.source} ${item.sourceId} ${(item.tags || []).join(' ')}`.toLowerCase();
          return hay.includes(category);
        });
      }
      if (q) {
        items = items.filter((item) =>
          `${item.title} ${item.summary} ${item.author} ${(item.tags || []).join(' ')}`.toLowerCase().includes(q)
        );
      }

      const total = items.length;
      const start = (page - 1) * limit;
      const paged = items.slice(start, start + limit);

      setPublicCacheHeaders(res, 30, 180, 600);
      res.json({
        fetchedAt: pulse.fetchedAt,
        total,
        page,
        limit,
        count: paged.length,
        items: paged,
      });
    } catch (err) {
      res.status(500).json({ error: err?.message || 'Failed to load AI tools' });
    }
  });

  app.get('/api/huggingface', async (_req, res) => {
    try {
      const pulse = await getAggregatedPulse();
      setPublicCacheHeaders(res, 30, 180, 600);
      res.json({
        fetchedAt: pulse.fetchedAt,
        ...pulse.huggingface,
      });
    } catch (err) {
      res.status(500).json({ error: err?.message || 'Failed to load Hugging Face hub' });
    }
  });

  app.get('/api/skeptic', async (_req, res) => {
    try {
      const pulse = await getAggregatedPulse();
      setPublicCacheHeaders(res, 30, 180, 600);
      res.json({
        fetchedAt: pulse.fetchedAt,
        count: pulse.skepticSignals.length,
        items: pulse.skepticSignals,
      });
    } catch (err) {
      res.status(500).json({ error: err?.message || 'Failed to load AI reality signals' });
    }
  });

  app.get('/api/tricks', async (_req, res) => {
    try {
      const pulse = await getAggregatedPulse();
      setPublicCacheHeaders(res, 30, 180, 600);
      res.json({
        fetchedAt: pulse.fetchedAt,
        ...pulse.tricksAndSocial,
      });
    } catch (err) {
      res.status(500).json({ error: err?.message || 'Failed to load X and AI tricks' });
    }
  });

  app.get('/api/news', async (req, res) => {
    try {
      const forceRefresh = req.query.refresh === '1';
      const pulse = await getAggregatedPulse({ forceRefresh });
      const topic = String(req.query.topic || 'all').toLowerCase();
      let items = pulse.news;
      if (topic !== 'all') {
        items = items.filter((item) =>
          `${item.category} ${item.source} ${(item.tags || []).join(' ')}`.toLowerCase().includes(topic)
        );
      }
      setPublicCacheHeaders(res, 30, 180, 600);
      res.json({ fetchedAt: pulse.fetchedAt, count: items.length, items });
    } catch (err) {
      res.status(500).json({ error: err?.message || 'Failed to load AI news' });
    }
  });

  app.get('/api/market', async (req, res) => {
    try {
      const forceRefresh = req.query.refresh === '1';
      const pulse = await getAggregatedPulse({ forceRefresh });
      setPublicCacheHeaders(res, 30, 180, 600);
      res.json({
        fetchedAt: pulse.fetchedAt,
        ...pulse.market,
      });
    } catch (err) {
      res.status(500).json({ error: err?.message || 'Failed to load AI market data' });
    }
  });

  app.get('/api/offers', async (req, res) => {
    try {
      const forceRefresh = req.query.refresh === '1';
      const pulse = await getAggregatedPulse({ forceRefresh });
      setPublicCacheHeaders(res, 30, 180, 600);
      res.json({
        fetchedAt: pulse.fetchedAt,
        ...pulse.offers,
      });
    } catch (err) {
      res.status(500).json({ error: err?.message || 'Failed to load AI offers' });
    }
  });

  app.get('/api/videos', async (req, res) => {
    try {
      const forceRefresh = req.query.refresh === '1';
      const pulse = await getAggregatedPulse({ forceRefresh });
      const channelId = String(req.query.channel || 'all');
      const items =
        channelId === 'all'
          ? pulse.videos.items
          : pulse.videos.items.filter((v) => v.channelId === channelId);
      setPublicCacheHeaders(res, 30, 180, 600);
      res.json({
        fetchedAt: pulse.fetchedAt,
        channels: pulse.videos.channels,
        count: items.length,
        items,
      });
    } catch (err) {
      res.status(500).json({ error: err?.message || 'Failed to load AI videos' });
    }
  });

  app.get('/api/search', searchLimiter, async (req, res) => {
    try {
      const q = String(req.query.q || '');
      const results = await searchAllSources(q);
      setPublicCacheHeaders(res, 30, 120, 300);
      res.json(results);
    } catch (err) {
      res.status(500).json({ error: err?.message || 'Search failed' });
    }
  });

  app.get('/api/prompts', async (req, res) => {
    try {
      const category = String(req.query.category || 'all');
      const q = String(req.query.q || '');
      const page = Math.max(1, Number(req.query.page) || 1);
      const limit = Math.min(60, Math.max(1, Number(req.query.limit) || 18));
      const fetchMore = req.query.fetchMore === '1' || req.query.fetchMore === 'true';

      const catalog = await getPromptsCatalog({ category, q, page, limit, fetchMore });
      setPublicCacheHeaders(res, fetchMore ? 0 : 60, 300, 900);
      res.json(catalog);
    } catch (err) {
      res.status(500).json({ error: err?.message || 'Failed to load prompt vault' });
    }
  });

  app.get('/api/benchmarks', async (req, res) => {
    try {
      const forceRefresh = req.query.refresh === '1';
      const data = await getBenchmarksAndPricing({ forceRefresh });
      setPublicCacheHeaders(res, forceRefresh ? 0 : 120, 600, 1800);
      res.json(data.benchmarks);
    } catch (err) {
      res.status(500).json({ error: err?.message || 'Failed to load AI model benchmarks' });
    }
  });

  app.get('/api/pricing', async (req, res) => {
    try {
      const forceRefresh = req.query.refresh === '1';
      const data = await getBenchmarksAndPricing({ forceRefresh });
      setPublicCacheHeaders(res, forceRefresh ? 0 : 120, 600, 1800);
      res.json(data.pricing);
    } catch (err) {
      res.status(500).json({ error: err?.message || 'Failed to load AI token pricing hub' });
    }
  });

  app.get('/api/global-models', async (req, res) => {
    try {
      const pulse = await getAggregatedPulse();
      const region = String(req.query.region || 'all').toLowerCase();
      const list = pulse.globalModels || [];
      const items = region === 'all' ? list : list.filter((m) => m.region === region);
      setPublicCacheHeaders(res, 60, 300, 900);
      res.json({ fetchedAt: pulse.fetchedAt, count: items.length, items });
    } catch (err) {
      res.status(500).json({ error: err?.message || 'Failed to load global model updates' });
    }
  });

  app.get('/api/article', searchLimiter, async (req, res) => {
    const url = String(req.query.url || '').trim();
    const fallbackTitle = String(req.query.title || '').slice(0, 220);
    const fallbackSummary = String(req.query.summary || '').slice(0, 1800);
    const discussionUrl = String(req.query.discussionUrl || '').slice(0, 300);
    if (!url) {
      return res.status(400).json({ error: 'Missing article url parameter' });
    }
    try {
      const article = await readArticleInApp({
        url,
        fallbackTitle,
        fallbackSummary,
        discussionUrl,
      });
      setPublicCacheHeaders(res, 120, 600, 1800);
      return res.json(article);
    } catch (err) {
      return res.status(400).json({ error: err?.message || 'Could not load article in reader' });
    }
  });

  if (serveStatic && fs.existsSync(distDir)) {
    app.use(
      express.static(distDir, {
        maxAge: '1y',
        immutable: true,
        setHeaders(res, filePath) {
          if (filePath.endsWith('index.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile('index.html', { root: distDir });
    });
  }

  return app;
}
