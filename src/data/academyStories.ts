import type { AcademyVisualMode } from './academyCurriculum';

export type StoryNodeKind =
  | 'user'
  | 'service'
  | 'database'
  | 'gpu'
  | 'monitor'
  | 'agent'
  | 'shield';

export type StoryNodeStatus = 'normal' | 'pulse' | 'slow' | 'error' | 'warn' | 'healthy';

export interface StoryDiagramNode {
  id: string;
  label: string;
  sublabel: string;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  kind: StoryNodeKind;
  status: StoryNodeStatus;
}

export interface StoryDiagramEdge {
  from: string;
  to: string;
  label?: string;
  status: 'normal' | 'error' | 'alert' | 'active';
}

export interface StoryMetricCard {
  label: string;
  value: string;
  tone?: 'default' | 'danger' | 'warn' | 'success' | 'purple';
}

export interface StoryCallout {
  title: string;
  lines: string[];
  tone?: 'danger' | 'purple' | 'success';
}

export interface StoryScene {
  id: string;
  stepTag: string; // SETUP | THE IDEA | HOW IT WORKS | IN ACTION | PITFALLS | RECAP
  stepShortLabel: string;
  headline: string;
  subtitleCaption: string;
  narrativeParagraphs: string[];
  keyIdea: string;
  objectives: string[];
  metrics: StoryMetricCard[];
  nodes: StoryDiagramNode[];
  edges: StoryDiagramEdge[];
  callout?: StoryCallout;
}

export interface StoryLesson {
  id: string;
  moduleCode: string;
  trackId: string;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'AI Engineer';
  duration: string;
  linkedVisualMode: AcademyVisualMode;
  scenes: StoryScene[];
  quizQuestion: string;
  quizOptions: string[];
  quizCorrectIndex: number;
  quizExplanation: string;
}

export interface AcademyTrack {
  id: string;
  title: string;
  summary: string;
  modulesCount: number;
  lessonsCount: number;
  estimatedTime: string;
  badgeText: string;
  accentGradient: string;
  featuredStoryId: string;
  linkedVisualMode: AcademyVisualMode;
  topics: string[];
  stageMapping: string;
  newsKeywords: RegExp;
}

export const ALL_AI_TRACKS: AcademyTrack[] = [
  {
    id: 'track-foundations',
    title: 'AI Foundations & Math Intuition',
    summary: 'From classical code to learned representations: vectors, cosine geometry, gradient descent & overfitting.',
    modulesCount: 4,
    lessonsCount: 16,
    estimatedTime: '4 hrs',
    badgeText: 'Zero Prerequisites',
    accentGradient: 'from-violet-500/30 to-purple-500/20',
    featuredStoryId: 'story-neural',
    linkedVisualMode: 'gradient',
    topics: ['Vectors & Tensors', 'Loss Landscapes', 'Gradient Descent', 'Generalization'],
    stageMapping: 'stage-1',
    newsKeywords: /math|benchmark|foundation|training|scaling|dataset/i,
  },
  {
    id: 'track-neural',
    title: 'Neural Networks & Computer Vision',
    summary: 'Artificial neurons, non-linearities (ReLU/SwiGLU), forward vs backprop chain rule, CNNs & ViTs.',
    modulesCount: 4,
    lessonsCount: 18,
    estimatedTime: '6 hrs',
    badgeText: 'Core Deep Learning',
    accentGradient: 'from-fuchsia-500/30 to-pink-500/20',
    featuredStoryId: 'story-neural',
    linkedVisualMode: 'network',
    topics: ['Perceptrons', 'Backpropagation', 'Residual Skips', 'Vision Transformers'],
    stageMapping: 'stage-2',
    newsKeywords: /neural|vision|pytorch|backprop|multimodal|image/i,
  },
  {
    id: 'track-llm',
    title: 'Transformers, LLMs & Reasoning',
    summary: 'Inside ChatGPT, Claude & Gemini: BPE tokens, Q/K/V self-attention, RoPE, KV caches, RLHF & o1/R1.',
    modulesCount: 5,
    lessonsCount: 24,
    estimatedTime: '8 hrs',
    badgeText: 'Flagship Track',
    accentGradient: 'from-purple-500/35 to-indigo-500/25',
    featuredStoryId: 'story-llm',
    linkedVisualMode: 'transformer',
    topics: ['BPE Tokenizer', 'Self-Attention Q·K^T', 'KV Cache & RoPE', 'Reasoning RL'],
    stageMapping: 'stage-3',
    newsKeywords: /llm|transformer|gpt|claude|gemini|deepseek|llama|token|attention|reasoning/i,
  },
  {
    id: 'track-multimodal',
    title: 'Diffusion, Voice & Mixture of Experts',
    summary: 'Temperature & nucleus sampling, MoE routing, latent diffusion, flow matching, Whisper & video AI.',
    modulesCount: 4,
    lessonsCount: 14,
    estimatedTime: '5 hrs',
    badgeText: 'GenAI Media',
    accentGradient: 'from-indigo-500/30 to-sky-500/20',
    featuredStoryId: 'story-diffusion',
    linkedVisualMode: 'gradient',
    topics: ['Temperature / Top-P', 'Mixture of Experts', 'Latent Diffusion', 'Flow Matching'],
    stageMapping: 'stage-4',
    newsKeywords: /diffusion|video|voice|audio|image|flux|sora|veo|moe|speech/i,
  },
  {
    id: 'track-agents-rag',
    title: 'AI Agents, Hybrid RAG & MCP',
    summary: 'From chatbots to autonomous software workers: HNSW + BM25 search, rerankers, ReAct loops & MCP.',
    modulesCount: 6,
    lessonsCount: 22,
    estimatedTime: '8 hrs',
    badgeText: 'Most In-Demand',
    accentGradient: 'from-emerald-500/30 to-teal-500/20',
    featuredStoryId: 'story-rag',
    linkedVisualMode: 'agent',
    topics: ['Vector + BM25 RAG', 'Cross-Encoders', 'Function Calling', 'MCP Protocol'],
    stageMapping: 'stage-5',
    newsKeywords: /agent|rag|mcp|vector|tool|antigravity|cursor|workflow|memory/i,
  },
  {
    id: 'track-aiops',
    title: 'AIOps, MLOps & Inference Scale',
    summary: 'Black Friday incident triage to self-healing AIOps, LoRA/QLoRA fine-tuning, INT4/FP8 & vLLM PagedAttention.',
    modulesCount: 6,
    lessonsCount: 20,
    estimatedTime: '7 hrs',
    badgeText: 'Infra & Scale',
    accentGradient: 'from-amber-500/30 to-orange-500/20',
    featuredStoryId: 'story-aiops',
    linkedVisualMode: 'network',
    topics: ['AIOps Triage', 'LoRA & QLoRA', 'vLLM & FP8', 'Drift Monitoring'],
    stageMapping: 'stage-6',
    newsKeywords: /mlops|aiops|lora|quantiz|vllm|nvidia|gpu|inference|cluster|serving/i,
  },
  {
    id: 'track-security',
    title: 'AI Security, Evals & Guardrails',
    summary: 'Golden eval harnesses, LLM-as-Judge CI, prompt injection isolation, PII scrubbing & red-teaming.',
    modulesCount: 4,
    lessonsCount: 14,
    estimatedTime: '4 hrs',
    badgeText: 'Safety & SRE',
    accentGradient: 'from-rose-500/30 to-amber-500/20',
    featuredStoryId: 'story-security-evals',
    linkedVisualMode: 'agent',
    topics: ['Prompt Injection', 'Golden Evals', 'LLM-as-Judge', 'Zero-Trust Tools'],
    stageMapping: 'stage-6',
    newsKeywords: /safety|eval|security|injection|red|alignment|oversight|policy|guardrail/i,
  },
  {
    id: 'track-sysdesign',
    title: 'AI System Design & Capstones',
    summary: 'Semantic caching, smart model routing, latency/cost budgets, agentic SDLC & 4 portfolio projects.',
    modulesCount: 5,
    lessonsCount: 16,
    estimatedTime: '6 hrs',
    badgeText: 'Senior AI Eng',
    accentGradient: 'from-cyan-500/30 to-violet-500/20',
    featuredStoryId: 'story-agents-mcp',
    linkedVisualMode: 'agent',
    topics: ['Model Routing', 'Semantic Cache', 'Cost Optimization', 'Portfolio Capstones'],
    stageMapping: 'stage-6',
    newsKeywords: /architecture|design|enterprise|pricing|latency|cache|open source|startup/i,
  },
];

export const STORY_LESSONS: StoryLesson[] = [
  {
    id: 'story-aiops',
    moduleCode: 'AIOPS 01',
    trackId: 'track-aiops',
    title: 'What Is AIOps & Self-Healing ML?',
    level: 'Beginner',
    duration: '8 Min',
    linkedVisualMode: 'network',
    quizQuestion: 'Why does naive cloud monitoring fail during major incidents before AIOps arrives?',
    quizOptions: [
      'Monitoring tools emit thousands of isolated alerts with zero causal correlation across checkout, API, and DB',
      'Databases refuse all SQL read operations automatically',
      'GPUs shut down whenever web traffic increases',
      'Logs cannot record HTTP status codes',
    ],
    quizCorrectIndex: 0,
    quizExplanation:
      'One failing upstream service ripples into 1,200 downstream symptoms; AIOps correlates logs, traces, and metrics to surface 1 root cause.',
    scenes: [
      {
        id: 'aiops-1',
        stepTag: 'SETUP',
        stepShortLabel: 'Scenario',
        headline: 'Black Friday, 18:09: everything is on fire',
        subtitleCaption: 'At 18:02 a small config change went out to payments-api.',
        narrativeParagraphs: [
          'It is the busiest shopping evening of the year. At 18:02 a small config change went out to payments-api. Now checkout requests time out and customers see 504 errors.',
          'Every traditional monitor fires independently at once: 1,200 raw alerts in ten minutes. Priya, the engineer on call, is staring at 1,200 disconnected tickets.',
        ],
        keyIdea: 'The problem is not a lack of observability data. It is too much isolated noise arriving with nothing connecting causal dots.',
        objectives: [
          'Follow one real cascading outage end to end',
          'See why threshold alerts flood on-call engineers',
          'Understand event correlation, baselining, and safe AI remediation',
        ],
        metrics: [
          { label: 'ALERTS', value: '1,200', tone: 'danger' },
          { label: 'INCIDENTS', value: '1,200 tickets', tone: 'warn' },
          { label: 'TIME TO DETECT', value: '25 min', tone: 'warn' },
          { label: 'TIME TO FIX', value: '2 h 38 min', tone: 'danger' },
        ],
        nodes: [
          { id: 'shoppers', label: 'Shoppers', sublabel: 'Black Friday', x: 20, y: 20, kind: 'user', status: 'error' },
          { id: 'checkout', label: 'checkout', sublabel: 'web service', x: 35, y: 42, kind: 'service', status: 'error' },
          { id: 'payments', label: 'payments-api', sublabel: 'config v2.14', x: 65, y: 34, kind: 'service', status: 'slow' },
          { id: 'db', label: 'Orders DB', sublabel: 'Primary SQL', x: 64, y: 66, kind: 'database', status: 'slow' },
          { id: 'monitor', label: 'Metrics Monitor', sublabel: '1,200 alerts', x: 24, y: 78, kind: 'monitor', status: 'error' },
          { id: 'oncall', label: 'Priya', sublabel: 'on-call engineer', x: 84, y: 78, kind: 'user', status: 'warn' as StoryNodeStatus },
        ],
        edges: [
          { from: 'shoppers', to: 'checkout', label: 'pay', status: 'error' },
          { from: 'checkout', to: 'payments', label: '504 timeout', status: 'error' },
          { from: 'payments', to: 'db', label: 'lock wait', status: 'alert' },
          { from: 'payments', to: 'monitor', status: 'alert' },
          { from: 'monitor', to: 'oncall', label: 'flood!', status: 'error' },
        ],
        callout: {
          title: "PRIYA'S PHONE",
          tone: 'danger',
          lines: [
            '18:09 CPU high on aks-node-7',
            '18:09 HTTP 504 on checkout',
            '18:09 SQL wait time high',
            '... 1,197 more alerts',
          ],
        },
      },
      {
        id: 'aiops-2',
        stepTag: 'THE IDEA',
        stepShortLabel: 'The Idea',
        headline: 'Collapse 1,200 symptoms into 1 causal topology',
        subtitleCaption: 'AIOps maps service dependencies so downstream storms trace back cleanly.',
        narrativeParagraphs: [
          'Notice checkout only throws 504s because payments-api stalled, and Orders DB only queued threads because v2.14 held connections open.',
          'An AIOps correlation engine builds a live dependency graph and time-window clustering model to group 1,200 raw symptoms under a single root-cause incident.',
        ],
        keyIdea: 'Graph topology + temporal clustering reduces alert storms by 95–99% before a human even opens Slack.',
        objectives: [
          'Group cascading alerts using dependency graphs',
          'Suppress downstream noise automatically',
        ],
        metrics: [
          { label: 'RAW ALERTS', value: '1,200', tone: 'default' },
          { label: 'CORRELATED', value: '1 Root Cause', tone: 'purple' },
          { label: 'NOISE CUT', value: '99.2%', tone: 'success' },
          { label: 'SUSPECT', value: 'v2.14 deploy', tone: 'warn' },
        ],
        nodes: [
          { id: 'logs', label: 'Logs & Traces', sublabel: 'streaming', x: 18, y: 28, kind: 'monitor', status: 'pulse' },
          { id: 'topo', label: 'Topology Graph', sublabel: 'AIOps Engine', x: 50, y: 44, kind: 'agent', status: 'healthy' },
          { id: 'payments', label: 'payments-api', sublabel: 'Root Cause!', x: 52, y: 78, kind: 'service', status: 'error' },
          { id: 'oncall', label: 'Priya', sublabel: '1 clear summary', x: 84, y: 44, kind: 'user', status: 'healthy' },
        ],
        edges: [
          { from: 'logs', to: 'topo', label: 'ingest', status: 'active' },
          { from: 'payments', to: 'topo', label: 'correlated', status: 'alert' },
          { from: 'topo', to: 'oncall', label: '1 incident', status: 'active' },
        ],
      },
      {
        id: 'aiops-3',
        stepTag: 'HOW IT WORKS',
        stepShortLabel: 'How It Works',
        headline: 'Dynamic baselining learns normal Black Friday peaks',
        subtitleCaption: 'Static CPU > 80% thresholds fail when seasonal traffic doubles safely.',
        narrativeParagraphs: [
          'Static rules break constantly: normal Friday rush looks like a spike to a naive threshold, while a silent 3% checkout drop escapes threshold triggers completely.',
          'Time-series ML models track rolling seasonality, request-to-latency ratios, and anomaly deviations per service automatically.',
        ],
        keyIdea: 'Dynamic ML baselines measure abnormal divergence relative to time-of-day traffic, catching silent degradations in seconds.',
        objectives: [
          'Distinguish static thresholds from ML seasonality forecasting',
          'Spot subtle latency anomalies immediately after deploys',
        ],
        metrics: [
          { label: 'TIME TO DETECT', value: '18 sec', tone: 'success' },
          { label: 'FALSE ALERTS', value: '-88%', tone: 'success' },
          { label: 'MODEL TYPE', value: 'Anomaly ML', tone: 'purple' },
          { label: 'LATENCY', value: '2.4s p99 spike', tone: 'warn' },
        ],
        nodes: [
          { id: 'stream', label: 'OpenTelemetry', sublabel: 'metrics/traces', x: 20, y: 48, kind: 'monitor', status: 'pulse' },
          { id: 'ml', label: 'Anomaly Model', sublabel: 'rolling baseline', x: 52, y: 36, kind: 'gpu', status: 'healthy' },
          { id: 'deploy', label: 'Deploy Event', sublabel: 'commit #v2.14', x: 52, y: 74, kind: 'service', status: 'slow' },
          { id: 'incident', label: 'Incident Brief', sublabel: 'auto-linked diff', x: 84, y: 48, kind: 'agent', status: 'healthy' },
        ],
        edges: [
          { from: 'stream', to: 'ml', label: 'real-time', status: 'active' },
          { from: 'deploy', to: 'ml', label: '18:02 correlate', status: 'alert' },
          { from: 'ml', to: 'incident', label: 'root summary', status: 'active' },
        ],
      },
      {
        id: 'aiops-4',
        stepTag: 'IN ACTION',
        stepShortLabel: 'In Action',
        headline: 'LLM Runbook Agent proposes instant safe rollback',
        subtitleCaption: 'Priya clicks 1-step approved rollback — p99 latency recovers in 90 seconds.',
        narrativeParagraphs: [
          'An LLM Agent queries the incident timeline via MCP: inspects commit diff v2.14, checks historical similar outages via RAG, and prepares a ready rollback command.',
          'Crucially, production AIOps gates mutating actions behind Policy Guardrails + 1-click human approval or canary auto-revert thresholds.',
        ],
        keyIdea: 'Combine deterministic health metrics + RAG past-runbook memory + human/canary safety gates for fast recovery.',
        objectives: [
          'Trace agentic runbook retrieval + remediation verification',
          'Enforce least-privilege safety gates before infrastructure writes',
        ],
        metrics: [
          { label: 'ALERTS', value: '1 Resolved', tone: 'success' },
          { label: 'TIME TO DETECT', value: '18 sec', tone: 'success' },
          { label: 'TIME TO FIX', value: '2 min', tone: 'success' },
          { label: 'RECOVERY', value: '99.98% SLA', tone: 'purple' },
        ],
        nodes: [
          { id: 'agent', label: 'AIOps Agent', sublabel: 'MCP + Runbooks', x: 24, y: 36, kind: 'agent', status: 'healthy' },
          { id: 'guard', label: 'Policy Guard', sublabel: 'approval check', x: 52, y: 36, kind: 'shield', status: 'healthy' },
          { id: 'payments', label: 'payments-api', sublabel: 'rolled back v2.13', x: 80, y: 36, kind: 'service', status: 'healthy' },
          { id: 'shoppers', label: 'Checkout OK', sublabel: '140ms response', x: 52, y: 76, kind: 'user', status: 'healthy' },
        ],
        edges: [
          { from: 'agent', to: 'guard', label: 'propose rollback', status: 'active' },
          { from: 'guard', to: 'payments', label: 'execute', status: 'active' },
          { from: 'payments', to: 'shoppers', label: '200 OK', status: 'active' },
        ],
      },
      {
        id: 'aiops-5',
        stepTag: 'MLOPS LOOP',
        stepShortLabel: 'MLOps Side',
        headline: 'Meanwhile MLOps keeps the prediction models healthy',
        subtitleCaption: 'ML models themselves suffer data drift — MLOps re-trains & monitors models.',
        narrativeParagraphs: [
          'Notice the twin discipline: AIOps uses AI to run software infrastructure, while MLOps builds CI/CD/CT pipelines to version datasets, track experiments, serve models cleanly, and catch feature drift.',
          'Predictive ML risk scores even act as deterministic sub-tools inside LLM Agents!',
        ],
        keyIdea: 'AIOps = AI operating apps & infra. MLOps = Engineering infrastructure operating AI models reliably.',
        objectives: [
          'Contrast AIOps vs MLOps responsibilities clearly',
          'Track model drift, feature stores, and canary eval gates',
        ],
        metrics: [
          { label: 'DRIFT CHECK', value: 'Passing', tone: 'success' },
          { label: 'SERVING', value: 'vLLM / Triton', tone: 'purple' },
          { label: 'FEATURE STORE', value: 'Synced', tone: 'success' },
          { label: 'RETRAIN', value: 'Automated CT', tone: 'purple' },
        ],
        nodes: [
          { id: 'data', label: 'Feature Store', sublabel: 'fresh signals', x: 20, y: 50, kind: 'database', status: 'healthy' },
          { id: 'registry', label: 'Model Registry', sublabel: 'versioned weights', x: 50, y: 28, kind: 'gpu', status: 'healthy' },
          { id: 'serve', label: 'Inference Cluster', sublabel: 'shadow + canary', x: 80, y: 50, kind: 'service', status: 'healthy' },
          { id: 'eval', label: 'Drift & Eval', sublabel: 'continuous loop', x: 50, y: 78, kind: 'shield', status: 'healthy' },
        ],
        edges: [
          { from: 'data', to: 'registry', label: 'train', status: 'active' },
          { from: 'registry', to: 'serve', label: 'deploy', status: 'active' },
          { from: 'serve', to: 'eval', label: 'observe', status: 'active' },
          { from: 'eval', to: 'data', label: 'feedback', status: 'active' },
        ],
      },
      {
        id: 'aiops-6',
        stepTag: 'RECAP',
        stepShortLabel: 'Recap',
        headline: 'From 2 hours of firefighting to 2 minutes of clarity',
        subtitleCaption: 'Ingest -> Correlate -> Diagnose -> Safe Remediate -> Verify.',
        narrativeParagraphs: [
          'Every resilient AI production system loops telemetry, causal correlation, retrieval-backed runbooks, and strict policy verification.',
          'Tap the "Check" tab on the right to test what you learned and earn +40 XP!',
        ],
        keyIdea: 'Observability without intelligence overwhelms teams; AIOps pairs telemetry graphs with verification guardrails.',
        objectives: ['Complete quiz check to lock in AIOps & MLOps mastery'],
        metrics: [
          { label: 'MTTD DROP', value: '25m -> 18s', tone: 'success' },
          { label: 'MTTR DROP', value: '2h38m -> 2m', tone: 'success' },
          { label: 'NOISE REDUCTION', value: '99%', tone: 'purple' },
          { label: 'LESSON XP', value: '+40 XP Ready', tone: 'purple' },
        ],
        nodes: [
          { id: 'obs', label: '1. Observe', sublabel: 'logs + traces', x: 18, y: 50, kind: 'monitor', status: 'healthy' },
          { id: 'corr', label: '2. Correlate', sublabel: 'causal graph', x: 40, y: 30, kind: 'agent', status: 'healthy' },
          { id: 'act', label: '3. Safe Act', sublabel: 'guardrailed fix', x: 65, y: 30, kind: 'shield', status: 'healthy' },
          { id: 'ver', label: '4. Verify SLA', sublabel: 'healthy prod', x: 84, y: 50, kind: 'user', status: 'healthy' },
        ],
        edges: [
          { from: 'obs', to: 'corr', status: 'active' },
          { from: 'corr', to: 'act', status: 'active' },
          { from: 'act', to: 'ver', status: 'active' },
        ],
      },
    ],
  },

  {
    id: 'story-llm',
    moduleCode: 'LLM 01',
    trackId: 'track-llm',
    title: 'How LLMs Work: Tokens, Attention & KV Cache',
    level: 'Beginner',
    duration: '9 Min',
    linkedVisualMode: 'transformer',
    quizQuestion: 'Why does Transformer Self-Attention use both Q (Query) and K (Key) projections plus causal masking?',
    quizOptions: [
      'Tokens query prior tokens dynamically for relevance while causal masking stops peeking at future words',
      'To delete stopwords like "the" before training',
      'To force every sentence to stay under 10 tokens',
      'To bypass GPU memory bandwidth completely',
    ],
    quizCorrectIndex: 0,
    quizExplanation:
      'Q*K^T computes dynamic token-to-token relevance scores, while masking future columns keeps next-token prediction strictly causal.',
    scenes: [
      {
        id: 'llm-1',
        stepTag: 'SETUP',
        stepShortLabel: 'Prompt Enters',
        headline: 'Your prompt is just raw text — GPUs only speak numbers',
        subtitleCaption: 'Step 1 turns sentences into integer subword Token IDs via BPE.',
        narrativeParagraphs: [
          'When you send "Build an AI agent", the neural network does not read English letters directly. A Byte-Pair Encoding (BPE) tokenizer chops common chunks into integer IDs.',
          'Each integer token ID looks up a high-dimensional meaning vector inside an embedding matrix (e.g. 8,192 floats per word).',
        ],
        keyIdea: 'Tokens are subword building blocks, NOT individual characters — explaining both speed and spelling quirks.',
        objectives: [
          'Trace prompt text -> BPE token IDs -> embedding vectors',
          'See how position twists vectors using RoPE',
        ],
        metrics: [
          { label: 'TOKENS', value: '5 IDs', tone: 'purple' },
          { label: 'VOCAB SIZE', value: '128,000', tone: 'default' },
          { label: 'EMBED DIM', value: '8,192 D', tone: 'purple' },
          { label: 'STAGE', value: 'Tokenize + Embed', tone: 'success' },
        ],
        nodes: [
          { id: 'prompt', label: 'Raw Prompt', sublabel: '"Build an AI..."', x: 18, y: 48, kind: 'user', status: 'pulse' },
          { id: 'tok', label: 'BPE Tokenizer', sublabel: '[491, 276, 155]', x: 48, y: 34, kind: 'service', status: 'healthy' },
          { id: 'emb', label: 'Embedding Table', sublabel: '128k x 8192 D', x: 80, y: 48, kind: 'database', status: 'healthy' },
        ],
        edges: [
          { from: 'prompt', to: 'tok', label: 'split chunks', status: 'active' },
          { from: 'tok', to: 'emb', label: 'row lookup', status: 'active' },
        ],
      },
      {
        id: 'llm-2',
        stepTag: 'THE IDEA',
        stepShortLabel: 'Self-Attention',
        headline: 'Every token asks earlier tokens what context really means',
        subtitleCaption: 'Self-Attention resolves ambiguity ("bank", "it", "python") dynamically.',
        narrativeParagraphs: [
          'Words shift meaning depending on neighbors: "Apple" means fruit near "pie", or tech giant near "MacBook".',
          'Self-Attention splits every token into Query (search question), Key (descriptive tag), and Value (meaning payload). Tokens matching well share weighted information!',
        ],
        keyIdea: 'Attention(Q,K,V) = softmax((Q*K^T)/sqrt(d_k) + Mask) * V mixes deep context across the prompt.',
        objectives: ['Understand Q, K, V roles and why Multi-Head Attention runs multiple focus heads at once'],
        metrics: [
          { label: 'ATTN HEADS', value: '64 Parallel', tone: 'purple' },
          { label: 'CAUSAL MASK', value: 'Future Blocked', tone: 'success' },
          { label: 'CONTEXT', value: '128K Max', tone: 'default' },
          { label: 'RESIDUAL', value: 'x + Attn(x)', tone: 'purple' },
        ],
        nodes: [
          { id: 'qkv', label: 'Q / K / V Proj', sublabel: 'linear weights', x: 20, y: 48, kind: 'gpu', status: 'pulse' },
          { id: 'score', label: 'Q · K^T Mask', sublabel: 'relevance matrix', x: 52, y: 30, kind: 'agent', status: 'healthy' },
          { id: 'rope', label: 'RoPE Angles', sublabel: 'word distance', x: 52, y: 74, kind: 'service', status: 'healthy' },
          { id: 'mix', label: 'Weighted Value', sublabel: 'enriched vector', x: 82, y: 48, kind: 'gpu', status: 'healthy' },
        ],
        edges: [
          { from: 'qkv', to: 'score', label: 'dot product', status: 'active' },
          { from: 'rope', to: 'score', label: 'relative pos', status: 'active' },
          { from: 'score', to: 'mix', label: 'softmax * V', status: 'active' },
        ],
      },
      {
        id: 'llm-3',
        stepTag: 'HOW IT WORKS',
        stepShortLabel: 'MLP + MoE',
        headline: 'Transformer layers alternate Attention (communication) & MLP (memory)',
        subtitleCaption: 'Sparse MoE routes each token to top specialist FFN experts.',
        narrativeParagraphs: [
          'After Attention gathers neighborhood clues, the Feed-Forward MLP block queries factual patterns memorized during pretraining over trillions of tokens.',
          'In Mixture-of-Experts (MoE) models like DeepSeek-V3, only 2–8 specialist experts fire per token instead of waking up all 671B weights!',
        ],
        keyIdea: 'Attention passes messages between words; MLP/MoE blocks transform each word’s internal knowledge state.',
        objectives: ['Contrast Dense MLP vs Sparse MoE routing efficiency'],
        metrics: [
          { label: 'ACTIVE PARAMS', value: '37B / 671B MoE', tone: 'purple' },
          { label: 'LAYERS', value: '60 Blocks', tone: 'default' },
          { label: 'ACTIVATION', value: 'SwiGLU', tone: 'success' },
          { label: 'SKIP PATH', value: 'RMSNorm + Res', tone: 'purple' },
        ],
        nodes: [
          { id: 'attn', label: 'GQA Attention', sublabel: 'context sync', x: 20, y: 48, kind: 'agent', status: 'healthy' },
          { id: 'router', label: 'MoE Router', sublabel: 'Top-2 select', x: 50, y: 48, kind: 'service', status: 'pulse' },
          { id: 'exp1', label: 'Code Expert', sublabel: 'active!', x: 80, y: 28, kind: 'gpu', status: 'healthy' },
          { id: 'exp2', label: 'Poetry Expert', sublabel: 'sleeping', x: 80, y: 74, kind: 'database', status: 'normal' },
        ],
        edges: [
          { from: 'attn', to: 'router', status: 'active' },
          { from: 'router', to: 'exp1', label: 'route!', status: 'active' },
        ],
      },
      {
        id: 'llm-4',
        stepTag: 'IN ACTION',
        stepShortLabel: 'KV Cache Stream',
        headline: 'KV Cache lets LLMs stream answers fast without re-reading history',
        subtitleCaption: 'Output logits pass through Temperature + Top-P -> Token appends smoothly.',
        narrativeParagraphs: [
          'Without KV Cache, generating a 1,000-word reply would re-compute all prior 999 tokens 1,000 times. Saving K and V tensors in GPU VRAM skips repeating old work.',
          'At the output head, Logits become percentages via Softmax. Lower Temperature sharpens accuracy; higher Temperature explores creative options.',
        ],
        keyIdea: 'Autoregressive loop: Sample 1 next token -> append to context -> reuse KV cache -> repeat at 90+ tokens/sec.',
        objectives: ['Connect Temperature, Top-P, Logits, and KV Cache to live streaming latency'],
        metrics: [
          { label: 'DECODE SPEED', value: '96 tok/s', tone: 'success' },
          { label: 'KV CACHE', value: 'Reused in VRAM', tone: 'purple' },
          { label: 'TEMPERATURE', value: '0.20 Focused', tone: 'default' },
          { label: 'NEXT TOKEN', value: '"architect"', tone: 'success' },
        ],
        nodes: [
          { id: 'kv', label: 'KV Cache RAM', sublabel: 'saved history', x: 22, y: 32, kind: 'database', status: 'healthy' },
          { id: 'head', label: 'LM Head Linear', sublabel: '128k logits', x: 52, y: 48, kind: 'gpu', status: 'pulse' },
          { id: 'soft', label: 'Temp + Top-P', sublabel: 'sample choice', x: 80, y: 32, kind: 'agent', status: 'healthy' },
          { id: 'out', label: 'Streamed Word', sublabel: 'append -> loop', x: 80, y: 74, kind: 'user', status: 'healthy' },
        ],
        edges: [
          { from: 'kv', to: 'head', label: 'past context', status: 'active' },
          { from: 'head', to: 'soft', label: 'logits / T', status: 'active' },
          { from: 'soft', to: 'out', label: 'token', status: 'active' },
          { from: 'out', to: 'kv', label: 'append 1', status: 'alert' },
        ],
      },
      {
        id: 'llm-5',
        stepTag: 'POST-TRAINING',
        stepShortLabel: 'SFT & RL',
        headline: 'How internet autocomplete becomes a careful reasoning engineer',
        subtitleCaption: 'Pretraining -> SFT Chat Formatting -> RLHF/DPO -> Verifiable Reasoning RL.',
        narrativeParagraphs: [
          'A Base model trained purely on next-token internet prediction just completes text chaotically. Supervised Fine-Tuning (SFT) teaches helpful instruction following.',
          'Finally, RLHF / DPO aligns safety & style, while Reasoning RL rewards extended step-by-step verification on math and code unit tests.',
        ],
        keyIdea: 'Pretraining teaches knowledge capacity; SFT + RL unlocks assistant reliability and test-time reasoning.',
        objectives: ['Distinguish Pretraining, SFT, DPO preference tuning, and Reasoning RL'],
        metrics: [
          { label: 'PRETRAIN', value: '15T Tokens', tone: 'default' },
          { label: 'SFT + DPO', value: 'Chat & Style', tone: 'purple' },
          { label: 'REASONING RL', value: 'Code/Math CoT', tone: 'success' },
          { label: 'READY FOR PROD', value: 'Verified', tone: 'success' },
        ],
        nodes: [
          { id: 'base', label: 'Base Weights', sublabel: 'raw world data', x: 18, y: 50, kind: 'database', status: 'normal' },
          { id: 'sft', label: 'SFT Tuning', sublabel: 'helpful dialogue', x: 42, y: 32, kind: 'service', status: 'healthy' },
          { id: 'rl', label: 'RLHF & R1 RL', sublabel: 'verify reasoning', x: 68, y: 32, kind: 'gpu', status: 'pulse' },
          { id: 'prod', label: 'AI Assistant', sublabel: 'aligned model', x: 85, y: 52, kind: 'agent', status: 'healthy' },
        ],
        edges: [
          { from: 'base', to: 'sft', status: 'active' },
          { from: 'sft', to: 'rl', status: 'active' },
          { from: 'rl', to: 'prod', status: 'active' },
        ],
      },
    ],
  },

  {
    id: 'story-rag',
    moduleCode: 'RAG 01',
    trackId: 'track-agents-rag',
    title: 'What Is RAG? Open-Book Grounding for Live Docs',
    level: 'Beginner',
    duration: '7 Min',
    linkedVisualMode: 'agent',
    quizQuestion: 'Why does hybrid retrieval pair dense vector search with lexical BM25 plus a Cross-Encoder Reranker?',
    quizOptions: [
      'Dense vectors find concepts, BM25 catches exact filenames/IDs, and rerankers score top context accuracy',
      'Vectors cannot work with English words over 4 characters',
      'Rerankers delete database indexes after every query',
      'BM25 generates images inside PDFs',
    ],
    quizCorrectIndex: 0,
    quizExplanation:
      'Pure vector similarity misses exact error codes or part numbers, while rerankers inspect query+chunk jointly for maximum faithfulness.',
    scenes: [
      {
        id: 'rag-1',
        stepTag: 'SETUP',
        stepShortLabel: 'Hallucination',
        headline: 'A standard LLM guesses when asked about today’s internal docs',
        subtitleCaption: 'Pretrained weights stopped months ago — private policy changes every week.',
        metrics: [
          { label: 'FAITHFULNESS', value: '48%', tone: 'danger' },
          { label: 'PRIVATE DOCS', value: '50,000 PDFs', tone: 'purple' },
          { label: 'HALLUCINATIONS', value: 'Frequent', tone: 'danger' },
          { label: 'RETRAIN COST', value: 'Too Slow', tone: 'warn' },
        ],
        narrativeParagraphs: [
          'Ask an out-of-the-box model about yesterday’s pricing rule or internal microservice error: it may confidently invent an outdated or fake answer.',
          'Fine-tuning every morning just to memorize new documents is expensive and still hallucinates exact quotes.',
        ],
        keyIdea: 'Separate reasoning intelligence (the LLM weights) from live mutable knowledge (external retrieved documents).',
        objectives: ['Identify why static weights fail on fresh private facts'],
        nodes: [
          { id: 'user', label: 'Employee', sublabel: '"New refund rule?"', x: 20, y: 48, kind: 'user', status: 'error' },
          { id: 'llm', label: 'Raw LLM', sublabel: 'cutoff: months ago', x: 52, y: 48, kind: 'gpu', status: 'slow' },
          { id: 'docs', label: 'Live Wiki/PDFs', sublabel: 'disconnected!', x: 84, y: 48, kind: 'database', status: 'error' },
        ],
        edges: [
          { from: 'user', to: 'llm', label: 'asks', status: 'alert' },
          { from: 'llm', to: 'user', label: 'guesses!', status: 'error' },
        ],
      },
      {
        id: 'rag-2',
        stepTag: 'HOW IT WORKS',
        stepShortLabel: 'Hybrid Search',
        headline: 'Chunk, embed, and fuse Semantic + Keyword search',
        subtitleCaption: 'Dense cosine vectors match concepts; BM25 catches exact API names & SKUs.',
        metrics: [
          { label: 'CHUNK SIZE', value: '450 tokens', tone: 'purple' },
          { label: 'RETRIEVAL', value: 'Dense + BM25', tone: 'success' },
          { label: 'RECALL@25', value: '96%', tone: 'success' },
          { label: 'SEARCH TIME', value: '28ms HNSW', tone: 'purple' },
        ],
        narrativeParagraphs: [
          'Clean ingestion splits docs at natural headings with small overlaps so context never gets sliced awkwardly mid-sentence.',
          'At query time, we search BOTH HNSW vector embeddings AND sparse BM25 keywords—merging both lists cleanly via Reciprocal Rank Fusion.',
        ],
        keyIdea: 'Hybrid retrieval beats vectors alone whenever exact numbers, function symbols, or SKUs matter.',
        objectives: ['Understand chunk overlap + HNSW Dense Vectors + BM25 keyword fusion'],
        nodes: [
          { id: 'q', label: 'Query Vector', sublabel: 'Embed(question)', x: 18, y: 48, kind: 'user', status: 'pulse' },
          { id: 'vec', label: 'HNSW Vector DB', sublabel: 'meaning match', x: 50, y: 28, kind: 'database', status: 'healthy' },
          { id: 'bm25', label: 'BM25 Keyword', sublabel: 'exact code/SKU', x: 50, y: 74, kind: 'database', status: 'healthy' },
          { id: 'fuse', label: 'Top 25 Chunks', sublabel: 'hybrid candidates', x: 82, y: 48, kind: 'service', status: 'healthy' },
        ],
        edges: [
          { from: 'q', to: 'vec', status: 'active' },
          { from: 'q', to: 'bm25', status: 'active' },
          { from: 'vec', to: 'fuse', status: 'active' },
          { from: 'bm25', to: 'fuse', status: 'active' },
        ],
      },
      {
        id: 'rag-3',
        stepTag: 'IN ACTION',
        stepShortLabel: 'Rerank & Cite',
        headline: 'Reranker selects the top 4 paragraphs -> Cited Answer',
        subtitleCaption: 'Cross-encoders inspect query + passage jointly to elevate true evidence.',
        metrics: [
          { label: 'RERANKED', value: 'Top 4 Chunks', tone: 'purple' },
          { label: 'FAITHFULNESS', value: '97.4%', tone: 'success' },
          { label: 'CITATIONS', value: '[Doc #1] Verified', tone: 'success' },
          { label: 'ACCESS CHECK', value: 'RBAC Filtered', tone: 'purple' },
        ],
        narrativeParagraphs: [
          'A Cross-Encoder Reranker scores the 25 hybrid hits carefully and passes only the sharpest 4 snippets into the LLM context window—saving tokens and killing distraction.',
          'System prompt instructs: answer strictly from supplied evidence and cite `[Source]` or say "not found".',
        ],
        keyIdea: 'Less noise in the context window produces sharper answers, lower latency, and verifiable inline citations.',
        objectives: ['Add Cross-Encoder reranking, RBAC ACL filtering, and strict citation prompts'],
        nodes: [
          { id: 'rerank', label: 'Reranker', sublabel: 'top 25 -> top 4', x: 24, y: 48, kind: 'agent', status: 'pulse' },
          { id: 'guard', label: 'RBAC & ACL', sublabel: 'user perms ok', x: 52, y: 26, kind: 'shield', status: 'healthy' },
          { id: 'llm', label: 'Grounded LLM', sublabel: 'writes w/ citations', x: 78, y: 48, kind: 'gpu', status: 'healthy' },
        ],
        edges: [
          { from: 'rerank', to: 'llm', label: 'top 4 snippets', status: 'active' },
          { from: 'guard', to: 'rerank', label: 'filter perms', status: 'active' },
        ],
      },
      {
        id: 'rag-4',
        stepTag: 'RECAP',
        stepShortLabel: 'Recap',
        headline: 'Open-book AI synced continuously with zero hallucinations',
        subtitleCaption: 'Ingest -> Hybrid Vector+BM25 -> RBAC Rerank -> Grounded Citation.',
        metrics: [
          { label: 'ACCURACY GAIN', value: '+49% Lift', tone: 'success' },
          { label: 'STALENESS', value: '0 Seconds', tone: 'success' },
          { label: 'STACK', value: 'HNSW+BM25+Rerank', tone: 'purple' },
          { label: 'XP READY', value: '+40 XP Quiz', tone: 'purple' },
        ],
        narrativeParagraphs: [
          'Production RAG turns static LLMs into grounded, auditable enterprise researchers that update the moment your files save.',
        ],
        keyIdea: 'RAG wins on dynamic fresh facts; combine with automated Recall@K and Faithfulness evals.',
        objectives: ['Complete the checkpoint quiz to claim +40 XP'],
        nodes: [
          { id: 'i', label: 'Ingest', sublabel: 'clean chunks', x: 18, y: 50, kind: 'database', status: 'healthy' },
          { id: 'h', label: 'Hybrid Search', sublabel: 'vector + keyword', x: 42, y: 50, kind: 'service', status: 'healthy' },
          { id: 'r', label: 'Rerank', sublabel: 'top precision', x: 64, y: 50, kind: 'agent', status: 'healthy' },
          { id: 'c', label: 'Cited Reply', sublabel: 'verified answer', x: 86, y: 50, kind: 'user', status: 'healthy' },
        ],
        edges: [
          { from: 'i', to: 'h', status: 'active' },
          { from: 'h', to: 'r', status: 'active' },
          { from: 'r', to: 'c', status: 'active' },
        ],
      },
    ],
  },

  {
    id: 'story-agents-mcp',
    moduleCode: 'AGENTS 01',
    trackId: 'track-sysdesign',
    title: 'How AI Agents & MCP Loops Actually Work',
    level: 'Intermediate',
    duration: '8 Min',
    linkedVisualMode: 'agent',
    quizQuestion: 'What happens immediately after an AI Agent emits a structured tool_call during a ReAct loop?',
    quizOptions: [
      'The runtime harness executes the sandboxed tool/MCP call safely and appends the real observation back to the model',
      'The model finishes immediately without inspecting tool results',
      'The browser clears localStorage',
      'Weights are overwritten inside the GPU',
    ],
    quizCorrectIndex: 0,
    quizExplanation:
      'Agents pause generation on tool_call tokens, execute tools inside the runtime harness, and feed real outputs back to decide the next step.',
    scenes: [
      {
        id: 'ag-1',
        stepTag: 'THE IDEA',
        stepShortLabel: 'Chatbot vs Agent',
        headline: 'A chatbot outputs paragraphs; an agent loops until tests pass',
        subtitleCaption: 'ReAct Loop: Observe Goal -> Plan -> Invoke MCP Tool -> Inspect Real Output.',
        metrics: [
          { label: 'MODE', value: 'Closed Loop', tone: 'purple' },
          { label: 'PROTOCOL', value: 'MCP USB-C', tone: 'success' },
          { label: 'AUTONOMY', value: 'Plan -> Verify', tone: 'purple' },
          { label: 'SANDBOX', value: 'Policy Scoped', tone: 'success' },
        ],
        narrativeParagraphs: [
          'Chatbots end their turn after one text block. AI Agents treat LLMs as reasoning engines inside an iterative control loop.',
          'Using MCP (Model Context Protocol), any host like Antigravity or Claude discovers clean tool schemas (`read_file`, `run_tests`, `sql_query`, `browser`) without brittle custom glue.',
        ],
        keyIdea: 'MCP acts like USB-C for AI tools: define capabilities once, plug cleanly into any model runtime.',
        objectives: ['Distinguish single-turn text chat from closed-loop verification agents'],
        nodes: [
          { id: 'plan', label: 'LLM Planner', sublabel: 'reasons next step', x: 24, y: 34, kind: 'agent', status: 'pulse' },
          { id: 'mcp', label: 'MCP Bridge', sublabel: 'JSON tool schema', x: 52, y: 34, kind: 'service', status: 'healthy' },
          { id: 'env', label: 'Code / Browser / DB', sublabel: 'executes real work', x: 80, y: 34, kind: 'gpu', status: 'healthy' },
          { id: 'obs', label: 'Observation', sublabel: 'stdout & test check', x: 52, y: 74, kind: 'monitor', status: 'healthy' },
        ],
        edges: [
          { from: 'plan', to: 'mcp', label: 'tool_call', status: 'active' },
          { from: 'mcp', to: 'env', label: 'execute', status: 'active' },
          { from: 'env', to: 'obs', label: 'real result', status: 'active' },
          { from: 'obs', to: 'plan', label: 'iterate if fail', status: 'alert' },
        ],
      },
      {
        id: 'ag-2',
        stepTag: 'IN ACTION',
        stepShortLabel: 'Self-Verify',
        headline: 'Real verification closes the loop before claiming done',
        subtitleCaption: 'Agents catch compile errors or UI overlaps automatically on loop step #2.',
        metrics: [
          { label: 'ITERATION', value: 'Loop 2 / 5', tone: 'purple' },
          { label: 'BUILD CHECK', value: 'tsc Passed', tone: 'success' },
          { label: 'GUARDRAIL', value: 'Zero Bypass', tone: 'success' },
          { label: 'OUTPUT', value: 'Verified Diff', tone: 'purple' },
        ],
        narrativeParagraphs: [
          'Without tool verification, LLMs confidently claim code compiles when a missing import lurks on line 42. Feeding `tsc` or test stdout right back into context lets the agent self-correct in seconds.',
        ],
        keyIdea: 'Tight feedback loops (`edit -> test -> observe -> fix`) multiply reliability far beyond larger raw models alone.',
        objectives: ['Design short bounded tool feedback loops and strict security scopes'],
        nodes: [
          { id: 'edit', label: 'Edit Code', sublabel: 'patch applied', x: 20, y: 50, kind: 'agent', status: 'healthy' },
          { id: 'test', label: 'Run Tests', sublabel: 'typecheck + suite', x: 52, y: 34, kind: 'service', status: 'pulse' },
          { id: 'guard', label: 'Guardrails', sublabel: 'policy + caps', x: 52, y: 72, kind: 'shield', status: 'healthy' },
          { id: 'done', label: 'Verified Ship', sublabel: '0 failures', x: 84, y: 50, kind: 'user', status: 'healthy' },
        ],
        edges: [
          { from: 'edit', to: 'test', status: 'active' },
          { from: 'guard', to: 'test', label: 'enforce', status: 'active' },
          { from: 'test', to: 'done', label: 'exit 0', status: 'active' },
        ],
      },
    ],
  },

  {
    id: 'story-diffusion',
    moduleCode: 'GENAI 01',
    trackId: 'track-multimodal',
    title: 'How Diffusion & Video AI Generates Art from Static',
    level: 'Beginner',
    duration: '6 Min',
    linkedVisualMode: 'gradient',
    quizQuestion: 'Why do modern image and video generators denoise inside a VAE latent grid instead of raw pixels?',
    quizOptions: [
      'Latent compression shrinks tensor size 10x–50x so iterative denoising runs much faster at high resolution',
      'Graphics cards cannot render PNGs without CSS',
      'Text embeddings only understand black-and-white images',
      'VAE skips attention layers completely',
    ],
    quizCorrectIndex: 0,
    quizExplanation:
      'Compressing 1024x1024 RGB images into compact VAE latents preserves perceptual detail while slashing compute per denoising step.',
    scenes: [
      {
        id: 'diff-1',
        stepTag: 'THE IDEA',
        stepShortLabel: 'Static -> Art',
        headline: 'Sculpting crisp 3D art out of pure TV static',
        subtitleCaption: 'Noise -> Text Conditioned Velocity Field -> Latent Crystal Sculpture -> VAE Decode.',
        metrics: [
          { label: 'STEPS', value: '28 -> 4 Fast', tone: 'purple' },
          { label: 'LATENT SPACE', value: 'Compressed VAE', tone: 'success' },
          { label: 'GUIDANCE', value: 'Text Cross-Attn', tone: 'purple' },
          { label: 'OUTPUT', value: '4K Crisp Art', tone: 'success' },
        ],
        narrativeParagraphs: [
          'During training, Diffusion Transformers (DiT) take clean art, add known noise `t`, and practice predicting the exact noise or Flow Matching velocity pointing back to the clean image.',
          'At generation time, start from random Gaussian static, guide the denoising steps with your prompt embeddings via Cross-Attention, and decode the latent grid through the VAE back into glowing RGB pixels.',
        ],
        keyIdea: 'Diffusion generates globally coherent compositions across multiple progressive refinement passes.',
        objectives: ['Trace Noise + Text Prompt -> Iterative Latent DiT Denoising -> VAE RGB Decode'],
        nodes: [
          { id: 'noise', label: 'Pure Static z_T', sublabel: 'random Gaussian', x: 18, y: 34, kind: 'service', status: 'slow' },
          { id: 'txt', label: 'Text Encoder', sublabel: '"purple 3D fox"', x: 18, y: 74, kind: 'user', status: 'pulse' },
          { id: 'dit', label: 'Flow DiT Steps', sublabel: 'subtract noise x24', x: 52, y: 48, kind: 'gpu', status: 'pulse' },
          { id: 'vae', label: 'VAE Decoder', sublabel: 'sharp 1024px image', x: 84, y: 48, kind: 'agent', status: 'healthy' },
        ],
        edges: [
          { from: 'noise', to: 'dit', status: 'active' },
          { from: 'txt', to: 'dit', label: 'CFG guide', status: 'active' },
          { from: 'dit', to: 'vae', label: 'clean latent', status: 'active' },
        ],
      },
    ],
  },

  {
    id: 'story-neural',
    moduleCode: 'DEEP 01',
    trackId: 'track-neural',
    title: 'Inside Neural Networks & Backprop Gradient Flow',
    level: 'Beginner',
    duration: '7 Min',
    linkedVisualMode: 'network',
    quizQuestion: 'What mathematical rule enables Backpropagation to compute gradients for millions of weights in one backward sweep?',
    quizOptions: [
      'The Multivariable Chain Rule from calculus',
      'Sorting alphabetically by variable name',
      'Binary search over integers',
      'SHA-256 hashing of logits',
    ],
    quizCorrectIndex: 0,
    quizExplanation:
      'Reverse-mode automatic differentiation applies the Chain Rule backward from final Loss through every layer cleanly.',
    scenes: [
      {
        id: 'nn-1',
        stepTag: 'HOW IT WORKS',
        stepShortLabel: 'Forward & Back',
        headline: 'Guesses flow forward; error blame walks backward via Chain Rule',
        subtitleCaption: 'Loss = prediction error -> Backprop tells every layer which knob to nudge.',
        metrics: [
          { label: 'FORWARD PASS', value: 'ŷ = f(W·x + b)', tone: 'purple' },
          { label: 'ACTIVATION', value: 'SwiGLU / ReLU', tone: 'success' },
          { label: 'BACKPROP', value: '∂L/∂W Chain Rule', tone: 'warn' },
          { label: 'OPTIMIZER', value: 'AdamW Update', tone: 'success' },
        ],
        narrativeParagraphs: [
          'Every neuron weights its inputs (`W*x + b`), sparks through a non-linear activation (`ReLU`/`GELU`), and forwards signals deep into the network.',
          'When outputs miss the target, Backpropagation computes exact slope blame per parameter in reverse so `AdamW` takes an intelligent step downhill.',
        ],
        keyIdea: 'Non-linear activations let networks curve space; residual skip highways keep gradients healthy across 100+ layers.',
        objectives: ['Connect Forward Pass -> Loss -> Chain Rule Backprop -> AdamW weight update'],
        nodes: [
          { id: 'in', label: 'Inputs x', sublabel: 'normalized data', x: 18, y: 48, kind: 'user', status: 'pulse' },
          { id: 'hid', label: 'Hidden Layers', sublabel: 'W·x + SwiGLU', x: 48, y: 32, kind: 'gpu', status: 'healthy' },
          { id: 'loss', label: 'Loss Function', sublabel: 'score mistake', x: 80, y: 48, kind: 'monitor', status: 'warn' },
          { id: 'opt', label: 'AdamW Step', sublabel: 'θ ← θ − η∇L', x: 48, y: 76, kind: 'agent', status: 'healthy' },
        ],
        edges: [
          { from: 'in', to: 'hid', label: 'forward', status: 'active' },
          { from: 'hid', to: 'loss', label: 'predict', status: 'active' },
          { from: 'loss', to: 'opt', label: 'backward ∇L', status: 'alert' },
          { from: 'opt', to: 'hid', label: 'nudge weights', status: 'active' },
        ],
      },
    ],
  },

  {
    id: 'story-security-evals',
    moduleCode: 'SAFE 01',
    trackId: 'track-security',
    title: 'AI Security, Evals & Prompt Injection Guardrails',
    level: 'AI Engineer',
    duration: '8 Min',
    linkedVisualMode: 'agent',
    quizQuestion: 'Why must retrieved web/document text be strictly isolated from System Instructions and destructive tool execution?',
    quizOptions: [
      'Malicious text hidden inside external pages can hijack agent behavior via Indirect Prompt Injection',
      'Because UTF-8 text corrupts CSS animations',
      'To turn JSON back into CSV files',
      'To remove HTTP status headers',
    ],
    quizCorrectIndex: 0,
    quizExplanation:
      'Prompt injection treats attacker-controlled fetched data as accidental commands unless isolated behind strict schemas and human confirmation.',
    scenes: [
      {
        id: 'sec-1',
        stepTag: 'IN ACTION',
        stepShortLabel: 'Shield & Evals',
        headline: 'Guardrails + Continuous Golden Evals protect production AI',
        subtitleCaption: 'Treat all fetched external content as untrusted data — verify every prompt change in CI.',
        metrics: [
          { label: 'INJECTION DEFENSE', value: 'Isolated Data', tone: 'success' },
          { label: 'GOLDEN EVALS', value: '150 Test Cases', tone: 'purple' },
          { label: 'PASS RATE', value: '97.2%', tone: 'success' },
          { label: 'JUDGE', value: 'Deterministic + LLM', tone: 'purple' },
        ],
        narrativeParagraphs: [
          'Production AI Engineers treat prompts like production code: never ship prompt edits blindly on 2 manual chats. Run deterministic JSON schema checks + Golden Eval rubrics on every commit.',
          'Meanwhile input/output guardrails, PII scrubbers, SSRF URL allowlists, and least-privilege scopes block indirect prompt injection attempts cold.',
        ],
        keyIdea: 'Automated Evals measure reliability; zero-trust boundaries protect users and APIs when models touch the live web.',
        objectives: ['Design Golden Eval sets and isolate untrusted external retrieved content cleanly'],
        nodes: [
          { id: 'ext', label: 'Untrusted Web/Doc', sublabel: 'quarantined text', x: 18, y: 48, kind: 'service', status: 'warn' },
          { id: 'fw', label: 'Guardrail Filter', sublabel: 'PII + schema lock', x: 50, y: 30, kind: 'shield', status: 'healthy' },
          { id: 'eval', label: 'CI Eval Harness', sublabel: '150 golden cases', x: 50, y: 74, kind: 'monitor', status: 'healthy' },
          { id: 'prod', label: 'Trusted Release', sublabel: 'safe & measured', x: 82, y: 48, kind: 'user', status: 'healthy' },
        ],
        edges: [
          { from: 'ext', to: 'fw', label: 'sanitize', status: 'alert' },
          { from: 'fw', to: 'prod', label: 'verified', status: 'active' },
          { from: 'eval', to: 'prod', label: '97%+ pass', status: 'active' },
        ],
      },
    ],
  },
];
