export const FALLBACK_NEWS = [
  {
    id: 'snap-news-1',
    title: 'Open-Weight Reasoning Models Surge Across Developer Workflows',
    url: 'https://huggingface.co/models',
    summary: 'Snapshot item shown while live RSS/API feeds reconnect. Refresh live feeds once online to pull current stories.',
    source: 'Aether Snapshot',
    sourceId: 'snapshot',
    category: 'Open Source',
    author: 'System Snapshot',
    publishedAt: new Date().toISOString(),
    imageUrl: null,
    tags: ['LLMs', 'Open Source', 'Research'],
    isFallback: true,
  },
];

export const FALLBACK_TOOLS = [
  {
    id: 'snap-tool-1',
    title: 'Hugging Face Trending AI Spaces',
    url: 'https://huggingface.co/spaces',
    summary: 'Interactive community-built multimodal, coding, and agentic AI apps. Click Sync Live Feeds when connected.',
    source: 'Aether Snapshot',
    sourceId: 'snapshot',
    category: 'Live App',
    author: 'Hugging Face Community',
    publishedAt: new Date().toISOString(),
    metricLabel: 'Live Hub',
    metricValue: 0,
    tags: ['Agents', 'Multimodal', 'Open Source'],
    isFallback: true,
  },
];

export const FALLBACK_MODELS = [
  {
    id: 'snap-model-1',
    name: 'Hugging Face Trending Models',
    org: 'huggingface',
    pipelineTag: 'text-generation',
    likes: 0,
    downloads: 0,
    url: 'https://huggingface.co/models?sort=trendingScore',
    lastModified: new Date().toISOString(),
    tags: ['LLMs', 'Open Source'],
    isFallback: true,
  },
];

export const FALLBACK_VIDEOS = [
  {
    id: 'snap-video-1',
    videoId: '',
    title: 'AI Creator Feed Offline Snapshot — Click Sync Live Feeds to load latest YouTube uploads',
    channelName: 'AI YouTube Hub',
    channelId: '',
    channelHandle: '@AIHub',
    channelFocus: 'AI Research & Tools',
    accent: '#7C3AED',
    url: 'https://www.youtube.com/results?search_query=artificial+intelligence+news',
    thumbnail: '',
    publishedAt: new Date().toISOString(),
    views: 0,
    summary: 'YouTube Atom RSS feeds require live network access. Use Sync Live Feeds when online.',
    isFallback: true,
  },
];
