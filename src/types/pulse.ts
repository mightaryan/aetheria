export type NavTab =
  | 'all'
  | 'academy'
  | 'toolkit'
  | 'tools'
  | 'huggingface'
  | 'benchmarks'
  | 'pricing'
  | 'tricks'
  | 'market'
  | 'skeptic'
  | 'news'
  | 'offers'
  | 'videos'
  | 'saved';

export interface SourceHealthItem {
  id: string;
  name: string;
  category: string;
  region?: string;
  regionLabel?: string;
  status: 'live' | 'error' | 'fallback';
  latencyMs: number;
  itemCount: number;
  error: string | null;
  note?: string;
  checkedAt: string;
}

export interface TickerItem {
  id: string;
  label: string;
  text: string;
  url: string;
}

export interface AiNewsItem {
  id: string;
  title: string;
  url: string;
  discussionUrl?: string;
  summary: string;
  summaryWordCount?: number;
  contentText?: string;
  articleWordCount?: number;
  keyPoints?: string[];
  readMinutes?: number;
  contentFetched?: boolean;
  source: string;
  sourceId: string;
  category: string;
  region?: string;
  regionLabel?: string;
  lang?: string;
  author: string;
  publishedAt: string;
  points?: number;
  comments?: number;
  upvotes?: number;
  imageUrl?: string | null;
  tags: string[];
  isFallback?: boolean;
}

export interface AiToolItem {
  id: string;
  title: string;
  fullName?: string;
  url: string;
  discussionUrl?: string;
  summary: string;
  source: string;
  sourceId: string;
  category: string;
  region?: string;
  regionLabel?: string;
  lang?: string;
  author: string;
  avatarUrl?: string | null;
  language?: string;
  sdk?: string;
  publishedAt: string;
  metricLabel: string;
  metricValue: number;
  forks?: number;
  imageUrl?: string | null;
  tags: string[];
  isFallback?: boolean;
}

export interface AiModelItem {
  id: string;
  name: string;
  fullName?: string;
  org: string;
  pipelineTag: string;
  likes: number;
  downloads: number;
  url: string;
  lastModified: string;
  tags: string[];
  isFallback?: boolean;
}

export interface AiDatasetItem {
  id: string;
  name: string;
  fullName?: string;
  org: string;
  likes: number;
  downloads: number;
  url: string;
  lastModified: string;
  tags: string[];
}

export interface SkepticSignalItem {
  id: string;
  title: string;
  url: string;
  discussionUrl?: string | null;
  summary: string;
  summaryWordCount?: number;
  contentText?: string;
  articleWordCount?: number;
  keyPoints?: string[];
  readMinutes?: number;
  contentFetched?: boolean;
  source: string;
  publishedAt: string;
  lens: string;
  matchedSignals: string[];
  tags: string[];
  imageUrl?: string | null;
}

export interface SectorPulseItem {
  sector: string;
  count: number;
  sharePct: number;
}

export interface AiOfferItem {
  id: string;
  title: string;
  provider: string;
  offerType: string;
  perk: string;
  badge: string;
  url: string;
  discussionUrl?: string | null;
  publishedAt: string;
  tags: string[];
  kind: 'live-scanned' | 'verified-tier';
  verifiedNote?: string;
  matchedKeywords?: string[];
}

export interface YouTubeChannel {
  id: string;
  name: string;
  handle: string;
  focus: string;
  accent: string;
  isExplainer?: boolean;
}

export interface AiVideoItem {
  id: string;
  videoId: string;
  title: string;
  channelName: string;
  channelId: string;
  channelHandle: string;
  channelFocus: string;
  accent: string;
  url: string;
  thumbnail: string;
  publishedAt: string;
  views: number;
  likes?: number;
  isShort?: boolean;
  isExplainer?: boolean;
  summary: string;
  tags?: string[];
  isFallback?: boolean;
}

export interface AiTrickItem {
  id: string;
  tool: string;
  badge: string;
  title: string;
  summary: string;
  snippet: string;
  source: string;
  url: string;
  tags: string[];
}

export interface LiveSocialPostItem {
  id: string;
  title: string;
  url: string;
  discussionUrl?: string;
  summary: string;
  summaryWordCount?: number;
  contentText?: string;
  articleWordCount?: number;
  keyPoints?: string[];
  readMinutes?: number;
  contentFetched?: boolean;
  source: string;
  sourceId: string;
  category: string;
  region?: string;
  regionLabel?: string;
  lang?: string;
  author: string;
  publishedAt: string;
  toolTag?: string;
  imageUrl?: string | null;
  tags: string[];
}

export interface XSearchTopic {
  id: string;
  label: string;
  query: string;
  url: string;
}

export interface GlobalModelItem {
  id: string;
  name: string;
  fullName: string;
  org: string;
  labLabel: string;
  region: string;
  regionLabel: string;
  pipelineTag: string;
  likes: number;
  downloads: number;
  url: string;
  lastModified: string;
  tags: string[];
}

export interface BenchmarkEntry {
  rank: number;
  model: string;
  org: string;
  region: string;
  originLabel: string;
  flag: string;
  score: number;
  pass1?: number | null;
  hardScore?: number | null;
  ifeval?: number | null;
  bbh?: number | null;
  math?: number | null;
  gpqa?: number | null;
  musr?: number | null;
  mmluPro?: number | null;
  paramsB?: number | null;
  secondaryMetric?: string | null;
  date?: string | null;
  url: string;
}

export interface BenchmarkSuite {
  id: string;
  name: string;
  category: string;
  metricLabel: string;
  description: string;
  sourceUrl: string;
  count: number;
  entries: BenchmarkEntry[];
}

export interface UnifiedBenchmarkRow {
  key: string;
  model: string;
  org: string;
  region: string;
  originLabel: string;
  flag: string;
  date?: string | null;
  url: string;
  scores: Record<string, number>;
  suiteCount: number;
  overallScore: number;
  inputPer1M: number | null;
  outputPer1M: number | null;
  blendedPer1M: number | null;
  valueIndex: number | null;
}

export interface BenchmarksPayload {
  fetchedAt: string;
  totalSuites: number;
  totalModelsTested: number;
  topModel: BenchmarkEntry | UnifiedBenchmarkRow | null;
  suites: BenchmarkSuite[];
  unifiedModels: UnifiedBenchmarkRow[];
}

export interface PricingModelItem {
  id: string;
  name: string;
  provider: string;
  region: string;
  originLabel: string;
  flag: string;
  contextLength: number;
  maxOutputTokens: number;
  inputPer1M: number;
  outputPer1M: number;
  cacheReadPer1M: number | null;
  blendedPer1M: number;
  imagePerUnit: number | null;
  isFree: boolean;
  isOpenWeight: boolean;
  modalities: string[];
  supportsVision: boolean;
  supportsAudio: boolean;
  supportsReasoning: boolean;
  supportsTools: boolean;
  source: string;
  url: string;
  createdAt: string | null;
  benchmarkScore: number | null;
  benchmarkBreakdown: Record<string, number>;
  valueIndex: number | null;
}

export interface PricingPayload {
  fetchedAt: string;
  totalModels: number;
  freeCount: number;
  medianBlendedPer1M: number;
  cheapestPaidPer1M: number;
  providers: string[];
  regions: string[];
  items: PricingModelItem[];
}

export interface PulseOverview {
  fetchedAt: string;
  cached?: boolean;
  stats: {
    liveSources: number;
    totalSources: number;
    toolsCount: number;
    hfSpacesCount?: number;
    hfDatasetsCount?: number;
    newsCount: number;
    modelsCount: number;
    offersCount: number;
    videosCount: number;
    skepticCount?: number;
    tricksCount?: number;
    globalModelsCount?: number;
    benchmarkSuitesCount?: number;
    pricingModelsCount?: number;
  };
  sourceHealth: SourceHealthItem[];
  ticker: TickerItem[];
  news: AiNewsItem[];
  globalModels?: GlobalModelItem[];
  benchmarksSummary?: {
    fetchedAt: string;
    totalSuites: number;
    totalModelsTested: number;
    topModel: BenchmarkEntry | UnifiedBenchmarkRow | null;
    topPreview: UnifiedBenchmarkRow[];
  } | null;
  pricingSummary?: {
    fetchedAt: string;
    totalModels: number;
    freeCount: number;
    medianBlendedPer1M: number;
    cheapestPaidPer1M: number;
    topValuePreview: PricingModelItem[];
  } | null;
  tools: AiToolItem[];
  huggingface?: {
    spaces: AiToolItem[];
    models: AiModelItem[];
    datasets: AiDatasetItem[];
  };
  tricksAndSocial?: {
    liveSocialPosts: LiveSocialPostItem[];
    curatedTricks: AiTrickItem[];
    xSearchTopics: XSearchTopic[];
  };
  skepticSignals?: SkepticSignalItem[];
  market: {
    topModels: AiModelItem[];
    topRepos: AiToolItem[];
    marketNews: AiNewsItem[];
    sectorPulse: SectorPulseItem[];
  };
  offers: {
    liveScanned: AiOfferItem[];
    curatedTiers: AiOfferItem[];
    all: AiOfferItem[];
  };
  videos: {
    channels: YouTubeChannel[];
    items: AiVideoItem[];
  };
}

export interface LiveSearchMatch {
  id: string;
  kind: string;
  title: string;
  url: string;
  source: string;
  metric: string;
  publishedAt: string;
}

export interface SearchResponse {
  query: string;
  localMatches: {
    tools: AiToolItem[];
    news: AiNewsItem[];
    videos: AiVideoItem[];
    offers: AiOfferItem[];
    models: AiModelItem[];
  };
  liveApiMatches: LiveSearchMatch[];
}

export interface PromptVaultItem {
  id: string;
  title: string;
  category: string;
  badge: string;
  recommendedModel: string;
  summary: string;
  exampleOutput: string;
  imageUrl?: string | null;
  source: string;
  author: string;
  url: string;
  tags: string[];
  prompt: string;
  isCustom?: boolean;
}

export interface PromptGuideItem {
  id: string;
  title: string;
  url: string;
  summary: string;
  source: string;
  author: string;
  avatarUrl?: string | null;
  imageUrl?: string | null;
  publishedAt: string;
  reactions: number;
  tags: string[];
}

export interface PromptDatasetItem {
  id: string;
  name: string;
  downloads: number;
  likes: number;
  url: string;
}

export interface PromptsCatalogResponse {
  total: number;
  totalCatalog: number;
  chunksLoaded: number;
  canFetchMoreChunks: boolean;
  page: number;
  limit: number;
  items: PromptVaultItem[];
  guides: PromptGuideItem[];
  datasets: PromptDatasetItem[];
}

export interface SavedBookmark {
  id: string;
  kind: 'tool' | 'news' | 'offer' | 'video' | 'model' | 'dataset';
  title: string;
  subtitle: string;
  url: string;
  source: string;
  tags: string[];
  savedAt: string;
}
