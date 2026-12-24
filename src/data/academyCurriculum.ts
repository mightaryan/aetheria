export type AcademyVisualMode = 'network' | 'transformer' | 'embeddings' | 'gradient' | 'agent';

export interface AcademyQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface AcademyConcept {
  id: string;
  stageId: string;
  title: string;
  tagline: string;
  visualMode: AcademyVisualMode;
  visualHint: string;
  eli5: string;
  engineerDeepDive: string;
  keyFormula: string;
  realWorldExample: string;
  tags: string[];
  quiz: AcademyQuiz;
}

export interface AcademyStage {
  id: string;
  number: number;
  roleTitle: string;
  title: string;
  subtitle: string;
  estimatedHours: string;
  badgeColor: string;
  skills: string[];
}

export interface CareerProjectMilestone {
  id: string;
  tier: 'Beginner' | 'Intermediate' | 'Advanced' | 'Production';
  trackTag?: string;
  estimatedHours?: string;
  title: string;
  description: string;
  stack: string[];
  architectureSteps?: string[];
  deliverable: string;
  linkedStoryId?: string;
}

export const ACADEMY_STAGES: AcademyStage[] = [
  {
    id: 'stage-1',
    number: 1,
    roleTitle: 'AI Explorer',
    title: 'Foundations & Math Intuition',
    subtitle: 'How machines learn patterns instead of following hard-coded rules',
    estimatedHours: '6 hrs',
    badgeColor: 'from-violet-500 to-purple-500',
    skills: ['Vectors & Matrices', 'Loss Functions', 'Gradient Descent', 'Generalization'],
  },
  {
    id: 'stage-2',
    number: 2,
    roleTitle: 'Deep Learning Apprentice',
    title: 'Neural Networks & Backprop',
    subtitle: 'Perceptrons, hidden layers, non-linearity, and error-driven weight updates',
    estimatedHours: '10 hrs',
    badgeColor: 'from-fuchsia-500 to-pink-500',
    skills: ['Perceptron Math', 'ReLU & GELU', 'Backpropagation', 'AdamW & Normalization'],
  },
  {
    id: 'stage-3',
    number: 3,
    roleTitle: 'LLM Specialist',
    title: 'Transformers, Attention & LLMs',
    subtitle: 'Tokenization, Q/K/V Self-Attention, Pretraining, SFT, and RLHF/Reasoning',
    estimatedHours: '12 hrs',
    badgeColor: 'from-purple-500 to-indigo-500',
    skills: ['BPE Tokenizers', 'Self-Attention', 'KV Cache & RoPE', 'Post-Training & RL'],
  },
  {
    id: 'stage-4',
    number: 4,
    roleTitle: 'Multimodal Architect',
    title: 'Decoding, Diffusion & MoE',
    subtitle: 'Temperature sampling, Mixture-of-Experts routing, and image/video diffusion',
    estimatedHours: '8 hrs',
    badgeColor: 'from-indigo-500 to-cyan-500',
    skills: ['Top-p / Temperature', 'Mixture of Experts', 'Denoising Diffusion', 'Long Context'],
  },
  {
    id: 'stage-5',
    number: 5,
    roleTitle: 'Applied AI Builder',
    title: 'RAG, MCP Tools & Autonomous Agents',
    subtitle: 'Grounding LLMs with live memory, vector search, function calling, and loops',
    estimatedHours: '14 hrs',
    badgeColor: 'from-emerald-500 to-teal-500',
    skills: ['Vector DBs & HNSW', 'Hybrid RAG + Rerank', 'Tool Calling & MCP', 'Agentic Loops'],
  },
  {
    id: 'stage-6',
    number: 6,
    roleTitle: 'Production AI Engineer',
    title: 'Evals, Inference Scale & Safety',
    subtitle: 'LoRA fine-tuning, INT4/FP8 quantization, LLM-as-Judge evals, and guardrails',
    estimatedHours: '16 hrs',
    badgeColor: 'from-amber-500 to-orange-500',
    skills: ['LLM Evals & Traces', 'LoRA / QLoRA', 'vLLM & PagedAttention', 'Prompt Guardrails'],
  },
];

export const ACADEMY_CONCEPTS: AcademyConcept[] = [
  // STAGE 1: FOUNDATIONS
  {
    id: 'ai-vs-ml-vs-dl',
    stageId: 'stage-1',
    title: 'Traditional Code vs ML vs Deep Learning vs GenAI',
    tagline: 'Instead of writing if/else rules by hand, we let data discover the rules.',
    visualMode: 'network',
    visualHint: 'Watch layered nodes extract simple edges first, then compose full concepts.',
    eli5: 'Traditional software is a strict recipe you write line by line. Machine Learning gives a computer 10,000 photos and lets it figure out its own recipe. Deep Learning stacks many tiny neural filters so it can read images, speech, and code, while Generative AI uses those deep networks to create brand-new text, images, and code.',
    engineerDeepDive: 'Classical programming maps (Inputs, Rules) -> Outputs. Supervised ML inverts this: given paired (X, Y) samples from a data distribution P(X,Y), optimization finds parameters theta* minimizing empirical risk E[L(f_theta(X), Y)]. Deep Learning parameterizes f_theta as differentiable tensor compositions trained end-to-end via automatic differentiation.',
    keyFormula: 'theta* = argmin_theta (1/N) * sum L(f_theta(x_i), y_i)',
    realWorldExample: 'Spam filters evolved from keyword blocklists (Rules) -> Naive Bayes (Classic ML) -> Transformer classifiers & LLM assistants (Deep Learning / GenAI).',
    tags: ['Foundations', 'Taxonomy'],
    quiz: {
      question: 'What is the fundamental shift from classical software engineering to Machine Learning?',
      options: [
        'ML skips CPU execution and only runs in browsers',
        'Instead of manually authoring rules, optimization learns parameters theta from examples',
        'ML programs do not accept input data at runtime',
        'Deep learning uses binary if/else decision trees exclusively',
      ],
      correctIndex: 1,
      explanation: 'In ML, humans define the model architecture and loss objective, while gradient-based optimization learns the rules (weights) directly from training examples.',
    },
  },
  {
    id: 'tensors-vectors',
    stageId: 'stage-1',
    title: 'Vectors, Matrices & High-Dimensional Tensors',
    tagline: 'Every word, pixel, sound wave, and click becomes an array of floating-point numbers.',
    visualMode: 'embeddings',
    visualHint: 'Orbit the 3D Vector Galaxy to see similar ideas clustering close together in space.',
    eli5: 'Computers cannot feel what "puppy" or "galaxy" means. So AI turns every concept into a GPS coordinate—except instead of just 2 coordinates (North/South, East/West), it uses thousands of numbers describing size, fuzziness, speed, and tone. Things with similar meanings live in the same neighborhood!',
    engineerDeepDive: 'Tensors are N-dimensional arrays processed in parallel on GPU Tensor Cores / TPUs via batched GEMM (General Matrix Multiply). Semantic closeness is measured via dot product or Cosine Similarity: normalizing vectors onto a hypersphere reveals geometric relationships (king - man + woman ~ queen).',
    keyFormula: 'cos(A, B) = (A . B) / (||A|| * ||B||)',
    realWorldExample: 'GPT-class and OpenAI/Cohere text-embedding models turn paragraphs into 1,536- to 3,072-float vectors stored in pgvector or Qdrant.',
    tags: ['Math', 'Linear Algebra', 'Embeddings'],
    quiz: {
      question: 'Why do vector databases rely heavily on Cosine Similarity?',
      options: [
        'It counts exact matching ASCII characters in two strings',
        'It measures the angle between normalized vectors, capturing semantic similarity regardless of length',
        'It compresses 4K videos without neural networks',
        'It encrypts API keys inside JSON payloads',
      ],
      correctIndex: 1,
      explanation: 'Cosine similarity measures directional alignment (angle) between embedding vectors—ideas with related meaning point in nearly the same direction.',
    },
  },
  {
    id: 'loss-gradient-descent',
    stageId: 'stage-1',
    title: 'Loss Landscapes & Gradient Descent',
    tagline: 'How models improve millions of tiny knobs after every wrong guess.',
    visualMode: 'gradient',
    visualHint: 'Switch to 3D Loss Landscape: adjust Learning Rate and watch the marble seek the valley floor.',
    eli5: 'Imagine being blindfolded on a bumpy mountainside in fog and wanting to reach the lowest valley. You feel the slope under your feet and take a step downhill. Too tiny a step takes forever; too huge a leap makes you bounce over the valley! That downhill walk is Gradient Descent.',
    engineerDeepDive: 'A loss function (MSE for regression, Cross-Entropy for classification/LLMs) scores prediction error as a scalar altitude. Gradient Descent computes the negative partial derivative -grad_theta L and nudges each weight scaled by learning rate eta. Modern training uses AdamW (adaptive per-weight momentum + decoupled weight decay).',
    keyFormula: 'theta_{t+1} = theta_t - eta * grad_theta L(theta_t)',
    realWorldExample: 'During LLM pretraining, cross-entropy drops smoothly along a power-law scaling curve as billions of tokens pass through AdamW updates.',
    tags: ['Optimization', 'Training'],
    quiz: {
      question: 'What happens if the Learning Rate (eta) is set far too high during Gradient Descent?',
      options: [
        'Loss reaches zero immediately in one epoch',
        'The optimizer overshoots the valley walls and loss oscillates or diverges to NaN',
        'GPU VRAM shrinks by 50%',
        'Weights freeze permanently at zero',
      ],
      correctIndex: 1,
      explanation: 'An oversized learning rate steps past the minimum across steep curvature, causing wild oscillation or divergence.',
    },
  },
  {
    id: 'overfitting-generalization',
    stageId: 'stage-1',
    title: 'Bias-Variance, Overfitting & Generalization',
    tagline: 'Memorizing practice questions vs actually understanding the subject.',
    visualMode: 'gradient',
    visualHint: 'Deep jagged pockets represent memorized noise; smooth broad basins generalize better.',
    eli5: 'If a student memorizes exact answers to 50 practice questions without learning the logic, they score 100% on practice and fail when exam wording changes slightly. That is overfitting! Splitting data into unseen test sets ensures our AI truly generalizes.',
    engineerDeepDive: 'Generalization error decomposes into Bias^2 + Variance + Irreducible Noise. Over-parameterized networks with low data or excessive epochs fit high-frequency dataset noise (high variance). Regularization toolkit: Train/Val/Test strict isolation, Dropout, Weight Decay, Data Augmentation, Early Stopping, and Double Descent dynamics.',
    keyFormula: 'E[(y - f_hat)^2] = Bias[f_hat]^2 + Var[f_hat] + sigma^2',
    realWorldExample: 'Evaluating a coding model requires held-out private test suites (like SWE-bench Verified) because public GitHub bugs may leak into pretraining corpora.',
    tags: ['Evaluation', 'ML Theory'],
    quiz: {
      question: 'Training loss drops to 0.01 while validation loss climbs sharply. What is occurring?',
      options: [
        'Underfitting — model capacity is too small',
        'Overfitting — model is memorizing training specifics instead of generalizing',
        'Gradient vanishing before initialization',
        'Prompt injection in the tokenizer',
      ],
      correctIndex: 1,
      explanation: 'Diverging training vs validation loss is the textbook signature of overfitting.',
    },
  },

  // STAGE 2: NEURAL NETWORKS
  {
    id: 'artificial-neuron',
    stageId: 'stage-2',
    title: 'The Artificial Neuron & Non-Linear Activations',
    tagline: 'Weighted evidence + bias + an activation spark decides when a neuron fires.',
    visualMode: 'network',
    visualHint: 'Try the Live Neuron Sandbox below to tweak w1, w2, bias, and toggle ReLU/GELU/Sigmoid!',
    eli5: 'A single neuron acts like a friend deciding whether to go to a concert: each clue (ticket price, weather, band hype) gets an importance weight. Add them up plus personal mood (bias). An activation function like ReLU acts like a bouncer—turning tiny negative doubts into 0 and letting strong excitement through!',
    engineerDeepDive: 'Without non-linear activation functions sigma(.), any cascade of linear matrix layers collapses algebraically into a single linear matrix W_total * x! Non-linearities (ReLU max(0,x), GELU, SwiGLU) bend space across piecewise/smooth hyperplanes, giving multi-layer networks universal function approximation power.',
    keyFormula: 'y = Activation(w1*x1 + w2*x2 + ... + b)',
    realWorldExample: 'Modern LLMs like Llama 3 and Qwen use SwiGLU MLP blocks inside every Transformer layer rather than plain ReLU.',
    tags: ['Deep Learning', 'Activations'],
    quiz: {
      question: 'Why are non-linear activation functions (ReLU, GELU, SwiGLU) mandatory between neural layers?',
      options: [
        'Otherwise stacked linear layers mathematically collapse into a single linear transformation',
        'They convert JSON schemas into SQL queries',
        'To double GPU clock frequency automatically',
        'To remove floating point decimals from weights',
      ],
      correctIndex: 0,
      explanation: 'A product of linear matrices W2 * (W1 * x) is just W_combined * x; non-linearity lets networks carve curved decision boundaries.',
    },
  },
  {
    id: 'backpropagation',
    stageId: 'stage-2',
    title: 'Forward Pass vs Backpropagation (Chain Rule)',
    tagline: 'Predictions flow forward; blame flows backward so every layer corrects itself.',
    visualMode: 'network',
    visualHint: 'Click "Fire Forward + Backprop" in the 3D canvas: violet = forward guess, amber = gradient blame!',
    eli5: 'Think of a relay team passing a baton forward to throw a basketball. If the shot misses 2 meters left, the coach walks backward from the shooter to the passer to the runner telling each person slightly how to adjust next round. Backprop automates that feedback using calculus!',
    engineerDeepDive: 'Reverse-mode automatic differentiation records the forward computation graph and applies the multivariable Chain Rule backward in O(1) passes proportional to forward compute. Key stability challenges: Vanishing Gradients (solved by ReLU, Residual Skip Connections x + F(x), BatchNorm/RMSNorm) and Exploding Gradients (gradient norm clipping).',
    keyFormula: 'dL/dw_1 = (dL/dy) * (dy/dh_2) * (dh_2/dh_1) * (dh_1/dw_1)',
    realWorldExample: 'PyTorch loss.backward() builds reverse gradients across 70B+ parameters in one synchronized distributed sweep.',
    tags: ['Backprop', 'Calculus', 'PyTorch'],
    quiz: {
      question: 'Which innovation famously prevented gradients from vanishing in ultra-deep networks & Transformers?',
      options: [
        'Removing all hidden layers',
        'Residual Skip Connections (x + F(x)) giving gradients an unobstructed highway backward',
        'Setting learning rate to zero',
        'Using HTML tables instead of tensors',
      ],
      correctIndex: 1,
      explanation: 'Residual connections let gradients flow straight back via addition (+1 derivative identity path) without shrinking exponentially across depth.',
    },
  },
  {
    id: 'vision-cnns-vits',
    stageId: 'stage-2',
    title: 'How AI Sees: Convolutions (CNNs) & Vision Transformers',
    tagline: 'Sliding edge detectors vs image patches attending globally across an entire photo.',
    visualMode: 'network',
    visualHint: 'Observe how early layers respond locally while deeper layers fire on abstract concepts.',
    eli5: 'A CNN slides tiny magnifying glasses across an image: layer 1 spots lines and colors, layer 2 combines them into whiskers and wheels, layer 3 sees a cat or car. Modern Vision Transformers (ViTs) chop an image into 16x16 square tiles like word tokens so an LLM can "read" screenshots and PDFs natively!',
    engineerDeepDive: 'CNNs leverage spatial weight-sharing and translation equivariance with sliding kernels. Vision Transformers split image HxWxC into P^2 patches projected linearly + 2D positional embeddings, enabling unified multimodal architectures (CLIP, SigLIP, GPT-4o, Gemini) where vision tokens share the exact same attention stream as text.',
    keyFormula: 'Patches = Flatten(Image_HxWxC -> N x (P^2 * C)) -> LinearProj + PosEmbed',
    realWorldExample: 'Every time you upload a UI mockup or screenshot to Gemini, Claude, or Antigravity, a patch encoder converts image pixels into visual tokens.',
    tags: ['Computer Vision', 'Multimodal', 'ViT'],
    quiz: {
      question: 'How does a Vision Transformer (ViT) feed an image into a standard Transformer architecture?',
      options: [
        'By OCR-ing only the text inside the image first',
        'Splitting the image into fixed grid patches and linearly embedding each patch like a word token',
        'Compressing pixels into ZIP archives',
        'Running regex over PNG hex bytes',
      ],
      correctIndex: 1,
      explanation: 'ViTs slice images into patches, project each patch to the model hidden dimension d_model, add positional embeddings, and process them with self-attention.',
    },
  },

  // STAGE 3: TRANSFORMERS & LLMs
  {
    id: 'tokenization-bpe',
    stageId: 'stage-3',
    title: 'Tokenization (BPE) & Embedding Lookup',
    tagline: 'LLMs never read raw characters—they read frequent subword puzzle pieces called tokens.',
    visualMode: 'transformer',
    visualHint: 'Test the Live Tokenizer below and see words like "Artificial" split into token IDs!',
    eli5: 'Reading letter-by-letter is too slow, and memorizing every whole word misses slang and typos. Instead, LLMs build a smart Lego box of common word chunks ("un", "break", "able"). Common words take 1 token; complex code might split into several!',
    engineerDeepDive: 'Byte-Pair Encoding (BPE) iteratively merges the most frequent adjacent byte/character pairs over massive corpora into ~32k–128k vocabulary IDs. Each integer ID indexes row i of embedding table E in R^(V x d_model). Weird tokenization quirks (trailing spaces, ASCII art, arithmetic digits) explain why older LLMs struggled counting letters in "strawberry".',
    keyFormula: 'Text -> [ID_1, ID_2, ... ID_n] -> EmbedLookup(E) in R^(n x d_model)',
    realWorldExample: 'Llama 3 expanded its BPE vocabulary from 32k to 128k tokens specifically to compress code and non-English languages much more efficiently.',
    tags: ['LLMs', 'Tokenizer', 'Embeddings'],
    quiz: {
      question: 'Why do modern LLMs sometimes miscount individual letters (like the "r"s in "strawberry")?',
      options: [
        'Because CPUs cannot add numbers under 10',
        'Because the model receives opaque multi-character subword token IDs rather than raw character sequences',
        'Because Unicode disables lowercase consonants',
        'Because attention ignores odd-numbered words',
      ],
      correctIndex: 1,
      explanation: 'Subword BPE packs multiple characters into single integer token vectors; unless the model uses CoT or character-level knowledge, spelling happens inside compressed chunks.',
    },
  },
  {
    id: 'self-attention-qkv',
    stageId: 'stage-3',
    title: 'Self-Attention: Queries, Keys & Values (Q, K, V)',
    tagline: 'How every word dynamically asks other words in context what they mean.',
    visualMode: 'transformer',
    visualHint: 'Tap tokens in the 3D Transformer view to trace glowing attention links between words!',
    eli5: 'Consider: "The trophy would not fit in the suitcase because IT was too big." What is "IT"? Your brain glances back and connects "it" to "trophy" (not suitcase). Self-Attention lets every word send out a search question (Query), compare against every word’s label (Key), and blend in relevant meaning (Value)!',
    engineerDeepDive: 'Each token vector x splits via learned matrices W_Q, W_K, W_V into Multi-Head Query, Key, Value spaces. Scaled Dot-Product Attention computes pairwise compatibility (Q * K^T) / sqrt(d_k), applies causal masking (preventing peeking at future tokens), runs Softmax into convex weights, and mixes Values. Scaling by 1/sqrt(d_k) keeps softmax gradients healthy.',
    keyFormula: 'Attention(Q, K, V) = softmax((Q * K^T) / sqrt(d_k) + Mask) * V',
    realWorldExample: 'Multi-Head Attention dedicates different heads simultaneously to syntax, coreference ("it" -> noun), code bracket matching, and semantic induction.',
    tags: ['Transformers', 'Attention', 'Core LLM'],
    quiz: {
      question: 'Why do decoder LLMs (GPT/Claude/Llama) apply a triangular causal mask before Softmax in Self-Attention?',
      options: [
        'So tokens at position t cannot cheat by attending to future tokens > t during training',
        'To erase punctuation from prompts',
        'To force every head to output identical numbers',
        'To bypass GPU memory bandwidth limits',
      ],
      correctIndex: 0,
      explanation: 'Autoregressive next-token prediction must depend strictly on past/current context; setting upper-triangular logits to -infinity zeroes future attention weights.',
    },
  },
  {
    id: 'rope-kv-cache',
    stageId: 'stage-3',
    title: 'RoPE Positional Encoding & KV Cache',
    tagline: 'Knowing word order cleanly across 100k+ tokens without recomputing history.',
    visualMode: 'transformer',
    visualHint: 'Watch token waves carry position orientation forward to predict the next token rapidly.',
    eli5: 'Attention by itself treats sentences like a shuffled bag of marbles. RoPE twists each word vector like clock hands depending on its seat number so the model instantly sees how far apart two words sit. During chatting, KV Cache saves past Key/Value memory notes so the AI only computes 1 brand-new word per step instead of re-reading the entire book!',
    engineerDeepDive: 'Rotary Position Embedding (RoPE) rotates Q and K pairs in 2D subspaces by angle m*theta, encoding relative distance cleanly inside dot products <q_m, k_n> = g(m-n). Because Key/Value projections for prior tokens never change during generation, caching K, V tensors converts quadratic O(N^2) per-token generation into linear O(N) memory-bound reads (improved further by GQA / MLA).',
    keyFormula: 'KV Cache Size ~ 2 * layers * kv_heads * head_dim * seq_len * bytes',
    realWorldExample: 'Grouped-Query Attention (GQA) and DeepSeek Multi-Head Latent Attention (MLA) exist primarily to shrink the massive VRAM cost of the KV cache.',
    tags: ['Inference', 'Systems', 'RoPE'],
    quiz: {
      question: 'What primary bottleneck does the KV Cache eliminate during autoregressive LLM text generation?',
      options: [
        'Translating Python weights into Rust',
        'Recomputing Keys and Values for all previous prompt/output tokens on every single generated word',
        'Tokenizing emojis twice',
        'Running backward gradients inside user browsers',
      ],
      correctIndex: 1,
      explanation: 'Caching past K and V tensors lets decoding attend over previous context while projecting only the newly generated token.',
    },
  },
  {
    id: 'pretraining-rlhf-reasoning',
    stageId: 'stage-3',
    title: 'Pretraining -> SFT -> RLHF/DPO -> Reasoning RL',
    tagline: 'How raw internet text autocomplete transforms into a careful problem-solving assistant.',
    visualMode: 'transformer',
    visualHint: 'Follow the pipeline from massive base corpus prediction to aligned, step-by-step reasoning.',
    eli5: '1) Pretraining reads trillions of internet words to learn language and facts—but acts like chaotic autocomplete. 2) SFT teaches polite chat & coding format on curated Q&A examples. 3) RLHF/DPO rewards helpful, honest replies over harmful fluff. 4) Reasoning RL lets models think silently in scratchpad steps before answering hard math/code!',
    engineerDeepDive: 'Training progression: Self-supervised next-token NTP over 10T+ tokens yields a Base Model -> Supervised Fine-Tuning (SFT) on instruction/trajectory pairs aligns dialogue format -> Preference Optimization (PPO RLHF with learned Reward Model or closed-form DPO) calibrates helpfulness/harmlessness -> Verifiable-Reward RL (GRPO / test-time compute) rewards extended Chain-of-Thought search on unit tests & math proofs.',
    keyFormula: 'Loss_DPO = -log sigmoid(beta * (log pi_theta(y_w|x)/pi_ref - log pi_theta(y_l|x)/pi_ref))',
    realWorldExample: 'Reasoning models (OpenAI o-series, DeepSeek-R1, Claude Thinking) spend extra test-time tokens verifying hypotheses before emitting the final answer.',
    tags: ['Alignment', 'RLHF', 'Reasoning'],
    quiz: {
      question: 'What distinguishes modern Reasoning RL (like DeepSeek-R1 / o-series) from standard SFT?',
      options: [
        'It removes all system prompts',
        'It trains with verifiable outcomes (math/code tests) so the model learns to allocate test-time thinking & self-correction',
        'It shrinks parameters to 1M floats',
        'It disables next-token probabilities',
      ],
      correctIndex: 1,
      explanation: 'Outcome-based RL over verifiable tasks incentivizes structured multi-step verification, backtracking, and longer test-time compute when needed.',
    },
  },

  // STAGE 4: DECODING, DIFFUSION & MoE
  {
    id: 'temperature-topp',
    stageId: 'stage-4',
    title: 'Decoding Math: Logits, Softmax, Temperature & Top-P',
    tagline: 'Turning raw neural scores into creative poetry or strict deterministic JSON.',
    visualMode: 'transformer',
    visualHint: 'Experiment with the Softmax & Temperature Simulator right below the 3D viewer!',
    eli5: 'At the final step, an LLM gives every word in its dictionary a raw score. Softmax turns those scores into percentages adding up to 100%. Low Temperature (0.0–0.2) plays it super safe with the obvious #1 word (great for code!). High Temperature flattens the odds so surprising creative words have a shot.',
    engineerDeepDive: 'Raw output logits z in R^V pass through scaled softmax: P(i) = exp(z_i / T) / sum exp(z_j / T). Top-K truncates to top K indices; Top-P (Nucleus Sampling) keeps the smallest token subset whose cumulative probability >= p. T -> 0 recovers greedy argmax decoding.',
    keyFormula: 'P(token_i) = exp(logit_i / T) / sum_j exp(logit_j / T)',
    realWorldExample: 'Set temperature = 0.0–0.2 for SQL/tool calls/extraction; temperature = 0.7–1.0 with top_p = 0.95 for brainstorming.',
    tags: ['Sampling', 'Inference'],
    quiz: {
      question: 'For strict production JSON extraction and unit-test code fixes, what Temperature works best?',
      options: [
        '0.0 to 0.2 (sharp distribution favoring highest-probability tokens)',
        '1.8 (flat uniform exploration)',
        '5.0 (random dictionary noise)',
        'Temperature only applies to image pixels',
      ],
      correctIndex: 0,
      explanation: 'Low temperatures sharpen logits around the mode, maximizing reproducibility and schema adherence.',
    },
  },
  {
    id: 'moe-architecture',
    stageId: 'stage-4',
    title: 'Mixture of Experts (MoE): Giant Brains, Fast Inference',
    tagline: 'Only wake up 2 specialist sub-networks per token instead of burning all weights.',
    visualMode: 'network',
    visualHint: 'Notice how selective routing activates only high-signal pathways per input.',
    eli5: 'Instead of asking all 500 doctors in a hospital to answer every single cold symptom, a triage nurse (Router) picks the 2 best specialists! MoE models store huge knowledge across many Expert blocks while keeping inference fast and cheap because only a fraction compute on each token.',
    engineerDeepDive: 'Dense MLP FFN layers are replaced by N parallel Expert FFNs plus a lightweight learned Gating Router G(x) = TopK(softmax(x * W_g)). Only k active experts (e.g. 2 of 8 or 8 of 256 in DeepSeek-V3) execute per token—delivering massive parameter knowledge capacity at tiny active FLOPs, balanced by auxiliary load-balancing losses.',
    keyFormula: 'y = sum_{i in TopK} G(x)_i * Expert_i(x)',
    realWorldExample: 'Mixtral 8x7B, DeepSeek-V3 (671B total / 37B active per token), and Qwen-MoE achieve frontier scores at a fraction of dense compute.',
    tags: ['Architecture', 'MoE', 'Efficiency'],
    quiz: {
      question: 'Why does a Mixture-of-Experts (MoE) model run much faster per token than a Dense model of equal total parameters?',
      options: [
        'A router activates only a tiny subset (e.g. top-2 or top-8) of expert FFNs per token',
        'It skips all matrix multiplications completely',
        'It runs without GPUs on localStorage',
        'It deletes weights after every query',
      ],
      correctIndex: 0,
      explanation: 'Sparse activation decouples total knowledge capacity (VRAM footprint) from per-token FLOPs.',
    },
  },
  {
    id: 'diffusion-flow-matching',
    stageId: 'stage-4',
    title: 'Diffusion & Flow Matching (Image, Audio & Video AI)',
    tagline: 'Sculpting crisp photorealistic images starting purely from TV static.',
    visualMode: 'gradient',
    visualHint: 'Imagine stepping along a learned vector field from random static straight toward a crisp image manifold.',
    eli5: 'Imagine watching a blurry snowy photo gradually sharpen into a glowing crystal fox across 25 quick steps. During training, AI takes clean images, sprinkles static noise step-by-step, and practices predicting what noise to vacuum away. At generation time, start from pure static and sculpt out anything described by text!',
    engineerDeepDive: 'Modern generators (Flux, SD3, Sora/Veo-style Diffusion Transformers) compress images via a VAE into compact latent space z, train a U-Net or DiT conditioned on text embeddings (Cross-Attention / AdaLN) to predict Gaussian noise eps or velocity field v_t (Rectified Flow Matching), then integrate backward over 4–50 ODE/SDE steps with Classifier-Free Guidance (CFG).',
    keyFormula: 'z_t = (1 - t) * x_0 + t * eps   (Flow Matching trajectory)',
    realWorldExample: 'Those custom dark-glass mascot illustrations on Aetheria were synthesized via diffusion/image-gen models conditioned on structured scene prompts.',
    tags: ['Generative Media', 'Diffusion'],
    quiz: {
      question: 'Why do modern diffusion models like Flux and Stable Diffusion run denoising inside a VAE latent space instead of raw pixels?',
      options: [
        'Pixel space has far higher dimensionality, whereas latent compression makes iterative denoising 10x–50x faster',
        'Monitors cannot display RGB pixels directly',
        'Text prompts only work in grayscale',
        'To turn images into markdown strings',
      ],
      correctIndex: 0,
      explanation: 'Compressing 1024x1024x3 images into compact latent grids preserves perceptual fidelity while slashing compute drastically.',
    },
  },

  // STAGE 5: APPLIED AI ENGINEERING (RAG, AGENTS, MCP)
  {
    id: 'rag-vector-search',
    stageId: 'stage-5',
    title: 'RAG, Chunking & Hybrid Vector Search',
    tagline: 'Give an LLM verified live memory of your private docs without retraining weights.',
    visualMode: 'agent',
    visualHint: 'Switch to 3D Agent + RAG Architecture to watch documents get embedded, retrieved, and grounded.',
    eli5: 'An LLM studied books published months ago—it does not know your company docs from this morning. Instead of locking an open-book student out, RAG works like an instant smart librarian: search your knowledge base for the 5 exact paragraphs matching the question, hand them to the LLM, and demand cited answers!',
    engineerDeepDive: 'Production RAG pipeline: Semantic/recursive document chunking (with overlap) -> Dual retrieval combining dense Embedding Vector Search (HNSW index) + sparse lexical BM25 (catching exact SKUs/identifiers) -> Cross-Encoder Reranking (e.g. Cohere/BGE Reranker) -> Grounded synthesis with strict inline citation checks.',
    keyFormula: 'Score = alpha * DenseCosine(q, doc) + (1 - alpha) * BM25(q, doc) -> Rerank',
    realWorldExample: 'Engineering docs copilots, legal contract analyzers, and support bots rely on hybrid search + reranking to avoid hallucinated answers.',
    tags: ['RAG', 'Vector DB', 'AI Engineering'],
    quiz: {
      question: 'Why do production RAG stacks combine BM25 keyword search + Vector embeddings + a Reranker?',
      options: [
        'Dense vectors capture conceptual meaning, BM25 catches exact names/error codes, and a Cross-Encoder scores precision',
        'Because Vector DBs cannot store lowercase letters',
        'To deliberately triple token billing cost',
        'To disable context windows',
      ],
      correctIndex: 0,
      explanation: 'Pure semantic vectors often miss exact part numbers or function names; hybrid retrieval + cross-encoder reranking fixes both recall and top-k precision.',
    },
  },
  {
    id: 'agents-tool-calling-mcp',
    stageId: 'stage-5',
    title: 'Function Calling, Agent Loops & MCP (Model Context Protocol)',
    tagline: 'Moving from text chatbots to autonomous engineers that inspect, edit, and verify.',
    visualMode: 'agent',
    visualHint: 'Trace the loop in 3D: Reason -> Call Tool/MCP -> Observe Result -> Verify & Iterate.',
    eli5: 'Chatbots only talk; Agents have hands! Via Function Calling & MCP (USB-C for AI tools), a model can emit a clean JSON request to run SQL, read files, search GitHub, or inspect a live browser—then read the real result and try again until tests pass!',
    engineerDeepDive: 'Tools expose strict JSON Schemas in system/tool context. Models output structured tool_call tokens paused by the runtime harness, which executes sandboxed I/O (local filesystem, APIs, MCP servers) and feeds results back as tool messages (ReAct loop: Reason -> Act -> Observe). Context Engineering (concise rules, skills, error feedback) prevents runaway loops.',
    keyFormula: 'Loop: State_t -> Policy_LLM(State_t) -> ToolCall -> EnvExec -> Observation_{t+1}',
    realWorldExample: 'Google Antigravity, Claude Code, and Cursor edit repos, run tests, check terminal tracebacks, and fix failures autonomously in closed loops.',
    tags: ['Agents', 'MCP', 'Tool Calling'],
    quiz: {
      question: 'What is MCP (Model Context Protocol) often compared to in AI engineering?',
      options: [
        'A replacement for CSS stylesheets',
        'A universal "USB-C" open protocol letting any AI client connect cleanly to standardized external data & tools',
        'A hardware cooling fan controller',
        'A compression codec for MP4 videos',
      ],
      correctIndex: 1,
      explanation: 'MCP standardizes how tools, prompts, and resources are discovered and invoked across IDEs, desktop agents, and servers.',
    },
  },

  // STAGE 6: PRODUCTION AI ENGINEER
  {
    id: 'lora-quantization-inference',
    stageId: 'stage-6',
    title: 'Fine-Tuning (LoRA / QLoRA) & Quantization (FP8 / INT4)',
    tagline: 'Shrinking 70B giants onto consumer GPUs and adapting behavior with 1% extra weights.',
    visualMode: 'network',
    visualHint: 'Think of LoRA as attaching thin parallel adapter matrices B*A beside frozen neural weights.',
    eli5: 'Do you rewrite an entire 1,000-page textbook just to add medical shorthand notes? No—you clip slim sticky-note adapters (LoRA) onto key chapters! Meanwhile Quantization trims 16-digit decimals down to crisp 4-bit integers so huge models run smoothly on local laptops or cheap GPUs.',
    engineerDeepDive: 'LoRA freezes massive pretrained W_0 in R^(d x k) and optimizes tiny low-rank decomposition DeltaW = B*A (rank r << d, k), slashing optimizer VRAM 10x while merging cleanly at zero inference overhead. QLoRA loads W_0 in 4-bit NormalFloat (NF4) + paged optimizers. Serving stacks (vLLM / SGLang) combine Continuous Batching + PagedAttention + FP8 kernels for high token/s throughput.',
    keyFormula: 'h = W_0 * x + (alpha / r) * (B * A) * x',
    realWorldExample: 'Rule of thumb for AI Engineers: Prompting first -> RAG for fresh knowledge -> Evals -> LoRA fine-tuning only when style/latency/domain distribution fails via prompting.',
    tags: ['Fine-Tuning', 'LoRA', 'Quantization', 'vLLM'],
    quiz: {
      question: 'When should a Production AI Engineer invest in LoRA fine-tuning instead of starting with RAG/prompting?',
      options: [
        'Immediately on Day 1 before checking any baseline prompts',
        'Whenever proprietary real-time facts change hourly (RAG is better for fresh facts)',
        'After evals show prompting/RAG hits a ceiling on consistent style, specialized syntax, or small-model latency/cost targets',
        'To prevent the model from reading JSON inputs',
      ],
      correctIndex: 2,
      explanation: 'Fine-tuning excels at teaching consistent form, domain behavior, or distilling a large model into a tiny fast one—not injecting rapidly changing facts (where RAG wins).',
    },
  },
  {
    id: 'evals-guardrails-ai-engineer',
    stageId: 'stage-6',
    title: 'LLM Evals, Observability & Security Guardrails',
    tagline: 'Prompt engineering without systematic Evals is just guessing in the dark.',
    visualMode: 'agent',
    visualHint: 'In 3D Agent flow, notice the final verification & guardrail shield before shipping output.',
    eli5: 'Vibe-checking 3 prompts before deploying to 100k users fails fast: change one phrase and three weird edge cases break! Real AI Engineers build automated Exam Suites (Evals) of 100+ tricky real-world cases + trace every latency, cost, and prompt-injection attempt like eagle-eyed SREs.',
    engineerDeepDive: 'Three-tier Eval pyramid: 1) Deterministic assertions (JSON schema valid, regex, latency/cost ceilings, unit tests pass); 2) Groundedness checks (retrieval precision/recall, hallucination NLI); 3) Calibrated LLM-as-a-Judge rubrics validated against human labels. Security covers Indirect Prompt Injection isolation, PII scrubbing, least-privilege tool tokens, and SSRF allowlists.',
    keyFormula: 'PassRate = (1/M) * sum Metric(LLM_Output(x_i), Reference_i)',
    realWorldExample: 'Every major AI lab and team runs CI regressions over golden eval sets before bumping a model version or system prompt.',
    tags: ['Evals', 'Security', 'Production', 'SRE'],
    quiz: {
      question: 'What is the #1 practice separating hobbyist prompting from a Production AI Engineer?',
      options: [
        'Using the longest possible system prompt filled with exclamation marks',
        'Automated Eval pipelines + regression traces measuring accuracy, cost, latency, and safety across realistic datasets',
        'Refreshing browser tabs manually',
        'Disabling error logging',
      ],
      correctIndex: 1,
      explanation: 'Systematic Evals turn probabilistic model tweaks into measurable engineering progress without silent regressions.',
    },
  },
];

export const CAREER_CAPSTONES: CareerProjectMilestone[] = [
  {
    id: 'proj-scratch-nn',
    tier: 'Beginner',
    trackTag: 'Foundations & Math',
    estimatedHours: '8-10 hrs',
    linkedStoryId: 'story-neural',
    title: 'Micrograd / Neural Net From Scratch in Python/TS',
    description:
      'Implement scalar/tensor autograd, MSE loss, and gradient descent with zero ML frameworks to master backprop deeply.',
    stack: ['Python / TypeScript', 'NumPy', 'Calculus Chain Rule'],
    architectureSteps: [
      'Scalar Value node tracking prev children & local grads',
      'Topological DAG sort for reverse chain-rule backprop',
      'Neuron -> Layer -> MLP training loop with SGD/Adam',
      'Live 2D spiral decision-boundary animation chart',
    ],
    deliverable: 'Visual decision boundary classifier learning XOR & spirals live.',
  },
  {
    id: 'proj-cosine-search',
    tier: 'Beginner',
    trackTag: 'Embeddings & Search',
    estimatedHours: '5-7 hrs',
    linkedStoryId: 'story-foundations',
    title: 'Semantic Vector Search Engine for Personal Notes & Docs',
    description:
      'Build an end-to-end vector index that chunks markdown folders, computes L2-normalized embeddings, and ranks queries by Cosine Similarity.',
    stack: ['Embeddings API / SentenceTransformers', 'Cosine Similarity', 'SQLite Vec', 'FastAPI / Express'],
    architectureSteps: [
      'Recursive markdown/code chunker with 15% sliding overlap',
      'Batch embedding generator with local disk vector cache',
      'Fast top-K dot-product ranker with similarity score cutoff',
      'Highlighted snippet inspector showing matched chunks',
    ],
    deliverable: 'Sub-25ms local semantic search UI indexing 1,000+ markdown sections.',
  },
  {
    id: 'proj-vision-classifier',
    tier: 'Beginner',
    trackTag: 'Computer Vision',
    estimatedHours: '6-8 hrs',
    linkedStoryId: 'mod-deep-08',
    title: 'Fine-Tuned ViT / ResNet Image Classifier with Grad-CAM Heatmaps',
    description:
      'Train an interpretable Vision Transformer inspector that predicts domain categories and highlights the exact pixels driving its prediction.',
    stack: ['PyTorch', 'timm / Vision Transformer', 'Grad-CAM', 'ONNX Web'],
    architectureSteps: [
      'Clean dataset splitter & torchvision augmentation pipeline',
      'Freeze backbone and fine-tune classifier head on custom labels',
      'Extract spatial attention / Grad-CAM saliency heatmap overlay',
      'Export quantized ONNX checkpoint for browser / API inference',
    ],
    deliverable: 'Interactive upload UI returning confidence calibration + visual Grad-CAM overlay.',
  },
  {
    id: 'proj-structured-extractor',
    tier: 'Beginner',
    trackTag: 'Structured Extraction',
    estimatedHours: '5-6 hrs',
    linkedStoryId: 'mod-rag-08',
    title: 'JSON Schema Invoice & Resume Parser with Strict Zod/Pydantic Repair',
    description:
      'Extract clean nested tables, totals, and metadata reliably from messy PDFs/images using schema-constrained decoding and automated validation.',
    stack: ['Structured Outputs', 'Zod / Pydantic', 'Self-Correction Retry', 'Eval Dataset'],
    architectureSteps: [
      'Define strict typed schema with line-item arithmetic invariants',
      'Convert uploaded PDFs into clean Markdown/page crops',
      'Re-prompt failed fields with exact validator error trace (max 2 retries)',
      'Score field-level precision/recall on 30 benchmark documents',
    ],
    deliverable: 'Production document parser passing 98%+ schema compliance with CSV audit log.',
  },
  {
    id: 'proj-nano-gpt',
    tier: 'Intermediate',
    trackTag: 'Transformers & LLMs',
    estimatedHours: '14-18 hrs',
    linkedStoryId: 'story-llm',
    title: 'Build a Mini-Transformer (NanoGPT Architecture)',
    description:
      'Implement BPE tokenization, Causal Self-Attention, RoPE positional encoding, SwiGLU MLP blocks, and KV-cache decoding step-by-step.',
    stack: ['PyTorch', 'Multi-Head Attention', 'BPE', 'RoPE + KV Cache'],
    architectureSteps: [
      'Train custom Byte-Pair Encoding tokenizer from raw text corpus',
      'Write causal masked Q·K^T attention + Rotary Embeddings (RoPE)',
      'Assemble pre-norm RMSNorm + SwiGLU decoder blocks',
      'Implement KV-cached autoregressive streaming sampler with Top-P',
    ],
    deliverable: 'Working GPT decoder generating coherent code/text from custom corpus.',
  },
  {
    id: 'proj-qlora-finetune',
    tier: 'Intermediate',
    trackTag: 'Fine-Tuning & DPO',
    estimatedHours: '10-14 hrs',
    linkedStoryId: 'story-infra-lora',
    title: '4-Bit QLoRA Domain Fine-Tune with PEFT & DPO Alignment',
    description:
      'Specialize an open-weight 7B/8B model for SQL or code synthesis on a single GPU using NF4 quantization, LoRA adapters, and DPO preference tuning.',
    stack: ['QLoRA (NF4)', 'Hugging Face PEFT / Unsloth', 'DPO Alignment', 'Weights & Biases'],
    architectureSteps: [
      'Curate, deduplicate, and verify 2,000 instruction + preference pairs',
      'Train rank-16 QLoRA adapters across attention + MLP projections',
      'Run Direct Preference Optimization (DPO) against chosen/rejected pairs',
      'Benchmark base vs tuned checkpoint via blind automated judge',
    ],
    deliverable: 'Merged LoRA GGUF/Safetensors weights beating baseline by +20% on held-out eval.',
  },
  {
    id: 'proj-voice-ai',
    tier: 'Intermediate',
    trackTag: 'Multimodal & Audio AI',
    estimatedHours: '10-12 hrs',
    linkedStoryId: 'mod-genai-09',
    title: 'Real-Time Low-Latency Voice AI Companion (VAD + Whisper + Streaming TTS)',
    description:
      'Engineer a conversational voice pipeline with sub-600ms turn latency, natural interruption barge-in, and sentence-chunked speech synthesis.',
    stack: ['Silero VAD', 'Whisper / faster-whisper', 'WebSockets / WebRTC', 'Streaming TTS'],
    architectureSteps: [
      'Stream mic PCM frames through Silero Voice Activity Detection',
      'Flush utterance immediately to faster-whisper streaming ASR',
      'Pipe LLM token stream per-sentence into low-latency TTS synthesis',
      'Cancel active playback cleanly on user barge-in voice frames',
    ],
    deliverable: 'Full-duplex voice tutor web app with live turn latency telemetry.',
  },
  {
    id: 'proj-code-review-bot',
    tier: 'Intermediate',
    trackTag: 'AI Developer Tools',
    estimatedHours: '8-10 hrs',
    linkedStoryId: 'mod-llm-14',
    title: 'GitHub PR Code Reviewer & Unit Test Generator via AST Context',
    description:
      'Automate pull-request reviews that inspect AST symbol callers, spot async/security bugs, and suggest runnable regression tests cleanly.',
    stack: ['GitHub Actions', 'Tree-sitter AST', 'Unified Diff Parser', 'GitHub REST API'],
    architectureSteps: [
      'Parse PR hunks + resolve neighboring callee symbols via Tree-sitter',
      'Analyze concurrency races, SQL injection, and error-swallowing patterns',
      'Generate crisp line-pinned review suggestions & vitest/pytest stubs',
      'Enforce noise suppression so low-confidence nitpicks are filtered',
    ],
    deliverable: 'Automated GitHub Action posting verified inline reviews on live repositories.',
  },
  {
    id: 'proj-hybrid-rag',
    tier: 'Advanced',
    trackTag: 'Hybrid RAG & Evals',
    estimatedHours: '12-16 hrs',
    linkedStoryId: 'story-rag',
    title: 'Hybrid RAG Copilot + Automated Eval Harness',
    description:
      'Ingest technical PDFs/repos into pgvector/Qdrant + BM25 + Cross-Encoder reranker with strict inline citations and 50+ eval cases.',
    stack: ['Dense + BM25 RRF', 'Qdrant / pgvector', 'Cross-Encoder Reranker', 'LLM-as-Judge'],
    architectureSteps: [
      'Index parent-child chunks into Dense HNSW + BM25 lexical index',
      'Fuse top-40 candidates via Reciprocal Rank Fusion & Cross-Encoder rerank',
      'Render verifiable inline [doc#chunk] source badges in UI',
      'Automate 50+ golden Q&A regression evals tracking Recall@5 & Faithfulness',
    ],
    deliverable: 'Measurable RAG pipeline reporting Recall@5, Faithfulness, and p95 latency.',
  },
  {
    id: 'proj-graphrag-knowledge',
    tier: 'Advanced',
    trackTag: 'Knowledge Graphs & RAG',
    estimatedHours: '14-18 hrs',
    linkedStoryId: 'mod-rag-07',
    title: 'GraphRAG Multi-Hop Research Engine over Technical Corpora',
    description:
      'Combine entity-relation knowledge graphs with hierarchical community summaries to answer global synthesis & multi-hop detective queries.',
    stack: ['Entity Extraction', 'Neo4j / NetworkX', 'Leiden Clustering', 'Hybrid Traversal'],
    architectureSteps: [
      'Extract typed nodes & directed relationships from raw documents',
      'Cluster densely linked subgraphs into hierarchical community summaries',
      'Route specific fact lookups (local graph) vs broad themes (global map-reduce)',
      'Benchmark multi-hop accuracy head-to-head against flat vector search',
    ],
    deliverable: 'Interactive graph explorer + comparative eval proving +25% multi-hop accuracy.',
  },
  {
    id: 'proj-reasoning-verifier',
    tier: 'Advanced',
    trackTag: 'Reasoning & Test-Time Compute',
    estimatedHours: '12-16 hrs',
    linkedStoryId: 'story-reasoning',
    title: 'Test-Time Compute Code Solver with Best-of-N & Sandbox Verifier',
    description:
      'Boost complex bug-fixing reliability by sampling diverse reasoning traces, executing patches inside an isolated test sandbox, and ranking winners.',
    stack: ['Best-of-N Search', 'Process Reward Verifier', 'Docker / Sandbox', 'Token Budgeter'],
    architectureSteps: [
      'Generate N=8 parallel CoT diagnoses with temperature diversity',
      'Apply candidate patches inside clean ephemeral test containers',
      'Filter & rank passing candidates via verifier + diff minimalism',
      'Plot accuracy pass@k curves vs extra inference token spend',
    ],
    deliverable: 'Self-verifying SWE solver beating single-shot inference on hard unit-test tasks.',
  },
  {
    id: 'proj-security-firewall',
    tier: 'Advanced',
    trackTag: 'AI Security & Red-Teaming',
    estimatedHours: '10-14 hrs',
    linkedStoryId: 'story-security-evals',
    title: 'AI Security Firewall: Prompt-Injection Guard & Canary Leak Trap',
    description:
      'Protect production LLM & RAG endpoints against indirect prompt injections, PII leakage, encoding bypasses, and unauthorized tool mutations.',
    stack: ['Guardrail Classifier proxy', 'PII Redactor', 'Canary Secrets', 'Red-Team CI'],
    architectureSteps: [
      'Redact emails/keys pre-LLM & scan retrieved docs for hidden instructions',
      'Embed unique per-session canary tokens inside system instructions',
      'Gate sensitive tool calls behind schema allowlists & human confirmation',
      'Run 100 adversarial jailbreak & exfiltration probes cleanly in CI',
    ],
    deliverable: 'Drop-in reverse proxy blocking 95%+ injection probes at <20ms overhead.',
  },
  {
    id: 'proj-mcp-agent',
    tier: 'Production',
    trackTag: 'Agents & MCP',
    estimatedHours: '16-20 hrs',
    linkedStoryId: 'story-agents-mcp',
    title: 'Multi-Agent Coding / Research Worker via MCP',
    description:
      'Build an autonomous tool-using agent server exposing scoped MCP tools, structured schema validation, retries, and guardrails.',
    stack: ['MCP Server', 'Planner + Verifier Loop', 'Structured Tools', 'Tracing / Evals'],
    architectureSteps: [
      'Expose typed read/search/verify tools over Model Context Protocol',
      'Coordinate Planner + Worker + Verifier loop with bounded step budget',
      'Persist checkpoint state for safe pause/resume & tool replay',
      'Ship waterfall trace viewer showing tokens, latency & pass rates',
    ],
    deliverable: 'End-to-end shipped agent app deployed with observability & CI tests.',
  },
  {
    id: 'proj-vllm-cluster',
    tier: 'Production',
    trackTag: 'GPU Infra & Serving',
    estimatedHours: '14-18 hrs',
    linkedStoryId: 'story-aiops',
    title: 'High-Throughput vLLM + Prefix-Aware Serving Router with Telemetry',
    description:
      'Serve open-weight LLMs at high concurrency using PagedAttention, FP8/INT4 weights, consistent prefix routing, and circuit-breaker fallbacks.',
    stack: ['vLLM PagedAttention', 'Consistent Prefix Hash', 'Speculative Decode', 'Prometheus TTFT'],
    architectureSteps: [
      'Launch vLLM cluster with PagedAttention & Speculative Draft model',
      'Build Envoy/Node router hashing system prompt prefixes consistently',
      'Load-test 200 concurrent streams measuring TTFT & p95 token speed',
      'Configure soft circuit-breaker spillover to hosted API on saturation',
    ],
    deliverable: 'Benchmarked serving stack with live Grafana TTFT/TPOT & KV-hit dashboard.',
  },
  {
    id: 'proj-aiops-remediator',
    tier: 'Production',
    trackTag: 'AIOps & Self-Healing',
    estimatedHours: '16-20 hrs',
    linkedStoryId: 'story-aiops',
    title: 'Autonomous AIOps Incident RCA & Self-Healing Runbook Copilot',
    description:
      'Collapse noisy alert storms by clustering logs, querying OpenTelemetry traces, pinpointing culprit git commits, and drafting verified rollbacks.',
    stack: ['OpenTelemetry', 'Drain3 Log Clustering', 'PromQL MCP Tool', 'Human-in-Loop Approval'],
    architectureSteps: [
      'Deduplicate 500+ alert bursts cleanly into root anomaly clusters',
      'Query metrics, trace spans, and recent deploys via read-only tools',
      'Synthesize incident timeline + verified rollback diff / PR proposal',
      'Enforce explicit Slack / UI approval gate before mutating state',
    ],
    deliverable: 'End-to-end simulated outage lab shrinking MTTR with zero unsafe mutations.',
  },
  {
    id: 'proj-100k-gateway',
    tier: 'Production',
    trackTag: '100k Scale Architecture',
    estimatedHours: '16-24 hrs',
    linkedStoryId: 'story-sysdesign-scale',
    title: '100k-Scale AI Gateway: Semantic SWR Cache, Model Cascade & FinOps Ledger',
    description:
      'Architect a globally resilient AI API edge gateway featuring single-flight coalescing, semantic caching, Flash->Pro routing, and per-tenant billing.',
    stack: ['Redis Semantic Cache', 'SWR Edge Caching', 'Flash -> Pro Cascade', 'FinOps Ledger'],
    architectureSteps: [
      'Layer Exact Hash + cos > 0.97 Semantic Cache + Single-Flight lock',
      'Place static system rules & docs first to capture 90% KV Prefix discounts',
      'Cascade easy prompts cleanly to Flash tier; escalate hard tasks to Pro',
      'Track per-tenant input/cached/output spend & sliding-window limits',
    ],
    deliverable: 'Production gateway cutting upstream LLM costs 65%+ at 100k simulated users.',
  },
];
