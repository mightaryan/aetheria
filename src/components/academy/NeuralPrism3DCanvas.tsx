import { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Brain,
  Compass,
  Move3d,
  Network,
  Play,
  RotateCcw,
  Sparkles,
  TrendingDown,
} from 'lucide-react';
import type { AcademyVisualMode } from '../../data/academyCurriculum';

interface NeuralPrism3DCanvasProps {
  mode: AcademyVisualMode;
  onModeChange: (mode: AcademyVisualMode) => void;
  onInteract?: (xpReason: string) => void;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Projected extends Vec3 {
  sx: number;
  sy: number;
  scale: number;
}

const MODE_META: {
  id: AcademyVisualMode;
  label: string;
  shortLabel: string;
  icon: typeof Network;
  caption: string;
}[] = [
  {
    id: 'network',
    label: 'Neural Net & Backprop',
    shortLabel: 'Neural Net',
    icon: Network,
    caption: 'Brushed silver pulses propagate forward (predictions); Signal Red gradients flow backward (learning weights).',
  },
  {
    id: 'transformer',
    label: 'Transformer Attention',
    shortLabel: 'Attention',
    icon: Brain,
    caption: 'Causal Q·K^T attention beams let later tokens query earlier words dynamically.',
  },
  {
    id: 'embeddings',
    label: '3D Vector Space',
    shortLabel: 'Vectors 3D',
    icon: Compass,
    caption: 'Words & concepts turn into 3D+ coordinates where similar meanings cluster tightly.',
  },
  {
    id: 'gradient',
    label: 'Loss Landscape',
    shortLabel: 'Gradient',
    icon: TrendingDown,
    caption: 'Gradient descent steps downhill toward low loss—too high a Learning Rate causes overshoot!',
  },
  {
    id: 'agent',
    label: 'RAG & MCP Agent Loop',
    shortLabel: 'RAG + MCP',
    icon: Bot,
    caption: 'Production AI loop: Query -> Embed -> Hybrid Search -> Rerank -> LLM -> Tool Execution -> Verify.',
  },
];

const TRANSFORMER_TOKENS = [
  { text: 'Build', role: 'Verb', attends: [0.95] },
  { text: 'an', role: 'Article', attends: [0.45, 0.55] },
  { text: 'autonomous', role: 'Adj', attends: [0.35, 0.1, 0.55] },
  { text: 'AI', role: 'Core Noun', attends: [0.22, 0.08, 0.42, 0.28] },
  { text: 'agent', role: 'Subject', attends: [0.31, 0.05, 0.36, 0.58, 0.4] },
  { text: 'with', role: 'Prep', attends: [0.24, 0.04, 0.14, 0.29, 0.52, 0.22] },
  { text: 'MCP', role: 'Target?', attends: [0.34, 0.03, 0.21, 0.48, 0.62, 0.18, 0.85] },
];

const EMBEDDING_POINTS = [
  { label: 'Transformer', cluster: 0, x: -0.95, y: 0.55, z: 0.45 },
  { label: 'Attention', cluster: 0, x: -0.78, y: 0.72, z: 0.25 },
  { label: 'LLM', cluster: 0, x: -0.88, y: 0.38, z: 0.62 },
  { label: 'LoRA', cluster: 0, x: -0.62, y: 0.48, z: 0.58 },
  { label: 'Python', cluster: 1, x: 0.85, y: 0.6, z: -0.35 },
  { label: 'TypeScript', cluster: 1, x: 0.92, y: 0.42, z: -0.2 },
  { label: 'Vector DB', cluster: 1, x: 0.58, y: 0.52, z: -0.45 },
  { label: 'MCP Tool', cluster: 1, x: 0.72, y: 0.74, z: -0.1 },
  { label: 'Gradient', cluster: 2, x: -0.55, y: -0.72, z: -0.55 },
  { label: 'Matrix', cluster: 2, x: -0.74, y: -0.58, z: -0.4 },
  { label: 'Softmax', cluster: 2, x: -0.42, y: -0.64, z: -0.68 },
  { label: 'Entropy', cluster: 2, x: -0.66, y: -0.82, z: -0.25 },
  { label: 'Cat', cluster: 3, x: 0.68, y: -0.56, z: 0.66 },
  { label: 'Kitsune', cluster: 3, x: 0.82, y: -0.44, z: 0.52 },
  { label: 'Shiba', cluster: 3, x: 0.54, y: -0.72, z: 0.58 },
  { label: 'Owl', cluster: 3, x: 0.76, y: -0.68, z: 0.34 },
];

const CLUSTER_META = [
  { name: 'AI Architectures', color: '#ef233c' },
  { name: 'Code & Systems', color: '#e4e7ec' },
  { name: 'Math & Optim', color: '#aeb4c0' },
  { name: 'Vision & Mascots', color: '#d5d9e2' },
];

const AGENT_PIPELINE_NODES = [
  { label: '1. Query', short: 'User Goal', color: '#f4f5f7' },
  { label: '2. Embed', short: 'Vector Enc', color: '#cfd3dc' },
  { label: '3. Hybrid DB', short: 'BM25+HNSW', color: '#a8aeb9' },
  { label: '4. Rerank', short: 'Top Context', color: '#e4e7ec' },
  { label: '5. LLM Core', short: 'Reasoning', color: '#ef233c' },
  { label: '6. MCP + Guard', short: 'Act & Verify', color: '#d5d9e2' },
];

function project3D(
  v: Vec3,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  fov: number
): Projected {
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x1 = v.x * cosY - v.z * sinY;
  const z1 = v.z * cosY + v.x * sinY;

  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const y2 = v.y * cosX - z1 * sinX;
  const z2 = z1 * cosX + v.y * sinX;

  const depth = fov + z2;
  const scale = fov / Math.max(0.45, depth);
  return {
    x: x1,
    y: y2,
    z: z2,
    sx: cx + x1 * scale,
    sy: cy + y2 * scale,
    scale,
  };
}

function lossSurfaceY(x: number, z: number): number {
  const bowl = 0.24 * (x * x + z * z);
  const ripple = 0.22 * Math.sin(x * 2.3) * Math.cos(z * 2.1);
  return bowl + ripple - 0.35;
}

function lossGradient(x: number, z: number): [number, number] {
  const dx = 0.48 * x + 0.22 * 2.3 * Math.cos(x * 2.3) * Math.cos(z * 2.1);
  const dz = 0.48 * z - 0.22 * 2.1 * Math.sin(x * 2.3) * Math.sin(z * 2.1);
  return [dx, dz];
}

export function NeuralPrism3DCanvas({
  mode,
  onModeChange,
  onInteract,
}: NeuralPrism3DCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Interactive controls exposed to learners
  const [pulsePhase, setPulsePhase] = useState<'forward' | 'backprop'>('forward');
  const [activation, setActivation] = useState<'ReLU' | 'GELU' | 'Sigmoid'>('ReLU');
  const [focusTokenIdx, setFocusTokenIdx] = useState<number>(6);
  const [focusCluster, setFocusCluster] = useState<number>(0);
  const [learningRate, setLearningRate] = useState<number>(0.18);
  const [gdInfo, setGdInfo] = useState({ step: 0, loss: 1.42 });

  const stateRef = useRef({
    rotX: 0.24,
    rotY: 0.35,
    velY: 0.0045,
    dragging: false,
    lastX: 0,
    lastY: 0,
    pulseProgress: 0,
    activation,
    focusTokenIdx,
    focusCluster,
    learningRate,
    gdX: -1.45,
    gdZ: 1.2,
    gdTrail: [{ x: -1.45, z: 1.2 }] as { x: number; z: number }[],
    agentStep: 0,
  });

  useEffect(() => {
    stateRef.current.activation = activation;
    stateRef.current.focusTokenIdx = focusTokenIdx;
    stateRef.current.focusCluster = focusCluster;
    stateRef.current.learningRate = learningRate;
  }, [activation, focusTokenIdx, focusCluster, learningRate]);

  const handleFireNeuralPulse = () => {
    stateRef.current.pulseProgress = 0;
    setPulsePhase('forward');
    onInteract?.('Simulated forward & backprop pass');
  };

  const handleResetOrbit = () => {
    stateRef.current.rotX = 0.24;
    stateRef.current.rotY = 0.35;
    stateRef.current.velY = 0.0045;
  };

  const handleGradientStep = () => {
    const s = stateRef.current;
    const [dx, dz] = lossGradient(s.gdX, s.gdZ);
    s.gdX = Math.max(-1.95, Math.min(1.95, s.gdX - s.learningRate * dx));
    s.gdZ = Math.max(-1.95, Math.min(1.95, s.gdZ - s.learningRate * dz));
    s.gdTrail = [...s.gdTrail.slice(-28), { x: s.gdX, z: s.gdZ }];
    const currentLoss = Math.max(0.02, lossSurfaceY(s.gdX, s.gdZ) + 0.52);
    setGdInfo((prev) => ({ step: prev.step + 1, loss: Number(currentLoss.toFixed(3)) }));
    onInteract?.('Stepped gradient descent optimizer');
  };

  const handleResetGradient = () => {
    stateRef.current.gdX = -1.45;
    stateRef.current.gdZ = 1.2;
    stateRef.current.gdTrail = [{ x: -1.45, z: 1.2 }];
    setGdInfo({ step: 0, loss: 1.42 });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = canvas.clientWidth || 640;
    let height = canvas.clientHeight || 360;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || 640;
      height = canvas.clientHeight || 360;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let tick = 0;

    const drawGlowingNode = (
      sx: number,
      sy: number,
      r: number,
      color: string,
      ringColor = 'rgba(255,255,255,0.65)'
    ) => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(sx, sy, Math.max(2, r * 2.2), 0, Math.PI * 2);
      const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, Math.max(3, r * 2.2));
      grad.addColorStop(0, color);
      grad.addColorStop(1, 'rgba(7, 5, 17, 0)');
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(sx, sy, Math.max(2, r), 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = ringColor;
      ctx.stroke();
      ctx.restore();
    };

    const drawLabelPill = (sx: number, sy: number, text: string, accent = 'rgba(218,222,232,0.45)') => {
      ctx.save();
      ctx.font = '600 10px Inter, sans-serif';
      const w = ctx.measureText(text).width + 12;
      const h = 18;
      const px = sx - w / 2;
      const py = sy - h / 2;
      ctx.fillStyle = 'rgba(18, 19, 25, 0.92)';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(px, py, w, h, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, sx, sy + 0.5);
      ctx.restore();
    };

    const renderNetworkMode = (cx: number, cy: number, rx: number, ry: number, fov: number, scaleUnit: number) => {
      const s = stateRef.current;
      const layerSizes = [3, 5, 5, 2];
      const layerX = [-1.5, -0.5, 0.5, 1.5];
      const nodes: { layer: number; idx: number; p: Projected; pos: Vec3 }[] = [];

      layerSizes.forEach((count, lIdx) => {
        for (let i = 0; i < count; i += 1) {
          const angle = (i / Math.max(1, count)) * Math.PI * 2 + lIdx * 0.4;
          const radius = count <= 2 ? 0.36 : 0.72;
          const ySpread = (i - (count - 1) / 2) * 0.42;
          const pos = {
            x: layerX[lIdx] * scaleUnit,
            y: ySpread * scaleUnit * 0.85,
            z: Math.sin(angle) * radius * scaleUnit * 0.55,
          };
          nodes.push({
            layer: lIdx,
            idx: i,
            pos,
            p: project3D(pos, cx, cy, rx, ry, fov),
          });
        }
      });

      const cycle = s.pulseProgress; // 0..2 (<1 forward, >=1 backprop)
      const isBack = cycle >= 1;
      const waveLayer = isBack ? 3 - (cycle - 1) * 3 : cycle * 3;

      // Draw synoptic edges first
      nodes.forEach((a) => {
        if (a.layer >= 3) return;
        const nextNodes = nodes.filter((b) => b.layer === a.layer + 1);
        nextNodes.forEach((b) => {
          // Sparsify slightly in ReLU visual hint
          const active =
            s.activation !== 'ReLU' || (a.idx + b.idx + a.layer) % 3 !== 0;
          const edgeLayerMid = a.layer + 0.5;
          const distToWave = Math.abs(waveLayer - edgeLayerMid);
          const pulseBoost = Math.max(0, 1 - distToWave * 1.45);

          ctx.beginPath();
          ctx.moveTo(a.p.sx, a.p.sy);
          ctx.lineTo(b.p.sx, b.p.sy);
          if (!active) {
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
            ctx.lineWidth = 0.7;
          } else if (pulseBoost > 0.08) {
            ctx.strokeStyle = isBack
              ? `rgba(239, 35, 60, ${0.28 + pulseBoost * 0.65})`
              : `rgba(220, 224, 232, ${0.24 + pulseBoost * 0.68})`;
            ctx.lineWidth = 1.1 + pulseBoost * 2.2;
          } else {
            ctx.strokeStyle = 'rgba(212, 216, 224, 0.16)';
            ctx.lineWidth = 0.9;
          }
          ctx.stroke();

          // Traveling axon signal dot
          if (active && pulseBoost > 0.15) {
            const t = isBack
              ? Math.max(0, Math.min(1, 1 - (waveLayer - a.layer)))
              : Math.max(0, Math.min(1, waveLayer - a.layer));
            const dotX = a.p.sx + (b.p.sx - a.p.sx) * t;
            const dotY = a.p.sy + (b.p.sy - a.p.sy) * t;
            ctx.beginPath();
            ctx.arc(dotX, dotY, 2.3, 0, Math.PI * 2);
            ctx.fillStyle = isBack ? '#fbbf24' : '#38bdf8';
            ctx.fill();
          }
        });
      });

      // Depth sort & draw neurons
      nodes
        .sort((a, b) => b.p.z - a.p.z)
        .forEach((n) => {
          const dist = Math.abs(waveLayer - n.layer);
          const lit = Math.max(0, 1 - dist * 1.3);
          const baseRadius = (7 + lit * 4.5) * n.p.scale;
          const color =
            n.layer === 0
              ? '#e4e7ec'
              : n.layer === 3
                ? '#f4f5f7'
                : isBack && lit > 0.35
                  ? '#ef233c'
                  : lit > 0.35
                    ? '#ff5c72'
                    : '#9ca3b0';
          drawGlowingNode(n.p.sx, n.p.sy, baseRadius, color);
        });

      const layerNames = ['Inputs (x)', 'Hidden 1', 'Hidden 2', 'Output (ŷ)'];
      layerX.forEach((lx, idx) => {
        const labelP = project3D({ x: lx * scaleUnit, y: -1.18 * scaleUnit, z: 0 }, cx, cy, rx, ry, fov);
        drawLabelPill(labelP.sx, labelP.sy, layerNames[idx]);
      });
    };

    const renderTransformerMode = (cx: number, cy: number, rx: number, ry: number, fov: number, scaleUnit: number) => {
      const tokenIdx = stateRef.current.focusTokenIdx;
      const nodes = TRANSFORMER_TOKENS.map((tok, i) => {
        const angle = (i / TRANSFORMER_TOKENS.length) * Math.PI * 1.55 - Math.PI * 0.78;
        const pos = {
          x: Math.sin(angle) * 1.5 * scaleUnit,
          y: ((i - 3) * 0.14) * scaleUnit,
          z: Math.cos(angle) * 1.1 * scaleUnit,
        };
        return { tok, i, p: project3D(pos, cx, cy, rx, ry, fov) };
      });

      const activeSpec = TRANSFORMER_TOKENS[tokenIdx] || TRANSFORMER_TOKENS[TRANSFORMER_TOKENS.length - 1];
      const focusNode = nodes[tokenIdx] || nodes[nodes.length - 1];

      // Draw causal attention arcs from active token to prior tokens <= tokenIdx
      nodes.forEach((n, idx) => {
        if (idx > tokenIdx) return;
        const weight = activeSpec.attends[idx] ?? 0.25;
        const pulse = 0.5 + 0.5 * Math.sin(tick * 0.08 + idx);
        ctx.save();
        ctx.beginPath();
        const midX = (focusNode.p.sx + n.p.sx) / 2;
        const midY = (focusNode.p.sy + n.p.sy) / 2 - 42 * weight;
        ctx.moveTo(n.p.sx, n.p.sy);
        ctx.quadraticCurveTo(midX, midY, focusNode.p.sx, focusNode.p.sy);
        ctx.strokeStyle = `rgba(228, 231, 236, ${0.18 + weight * 0.68})`;
        ctx.lineWidth = 1.2 + weight * 3.4;
        ctx.stroke();

        // Moving attention spark
        const t = ((tick * 0.02 + idx * 0.2) % 1);
        const ax = (1 - t) * (1 - t) * n.p.sx + 2 * (1 - t) * t * midX + t * t * focusNode.p.sx;
        const ay = (1 - t) * (1 - t) * n.p.sy + 2 * (1 - t) * t * midY + t * t * focusNode.p.sy;
        ctx.beginPath();
        ctx.arc(ax, ay, 2.2 + pulse * 1.3, 0, Math.PI * 2);
        ctx.fillStyle = '#ef233c';
        ctx.fill();
        ctx.restore();
      });

      // Depth-sorted token orbs
      [...nodes]
        .sort((a, b) => b.p.z - a.p.z)
        .forEach(({ tok, i, p }) => {
          const isFocus = i === tokenIdx;
          const isMasked = i > tokenIdx;
          const color = isFocus ? '#ef233c' : isMasked ? '#4a4f5a' : '#c5c9d2';
          drawGlowingNode(p.sx, p.sy, (isFocus ? 12 : 8.5) * p.scale, color);
          drawLabelPill(
            p.sx,
            p.sy - 20 * p.scale,
            isFocus ? `${tok.text} (Q)` : tok.text,
            isFocus ? '#ef233c' : 'rgba(218,222,232,0.4)'
          );
        });
    };

    const renderEmbeddingsMode = (cx: number, cy: number, rx: number, ry: number, fov: number, scaleUnit: number) => {
      const activeCluster = stateRef.current.focusCluster;
      const pts = EMBEDDING_POINTS.map((pt) => ({
        ...pt,
        p: project3D(
          { x: pt.x * scaleUnit * 1.25, y: pt.y * scaleUnit * 1.1, z: pt.z * scaleUnit * 1.25 },
          cx,
          cy,
          rx,
          ry,
          fov
        ),
      }));

      // Origin axes
      const origin = project3D({ x: 0, y: 0, z: 0 }, cx, cy, rx, ry, fov);
      [
        { x: 1.45, y: 0, z: 0 },
        { x: 0, y: -1.3, z: 0 },
        { x: 0, y: 0, z: 1.45 },
      ].forEach((axis) => {
        const end = project3D(
          { x: axis.x * scaleUnit, y: axis.y * scaleUnit, z: axis.z * scaleUnit },
          cx,
          cy,
          rx,
          ry,
          fov
        );
        ctx.beginPath();
        ctx.moveTo(origin.sx, origin.sy);
        ctx.lineTo(end.sx, end.sy);
        ctx.strokeStyle = 'rgba(212, 216, 224, 0.2)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      });

      // Cluster intra-edges (cosine nearest neighbors)
      const focusedPts = pts.filter((p) => p.cluster === activeCluster);
      focusedPts.forEach((a, i) => {
        focusedPts.slice(i + 1).forEach((b) => {
          ctx.beginPath();
          ctx.moveTo(a.p.sx, a.p.sy);
          ctx.lineTo(b.p.sx, b.p.sy);
          ctx.strokeStyle = `${CLUSTER_META[activeCluster].color}aa`;
          ctx.lineWidth = 1.6;
          ctx.stroke();
        });
      });

      pts
        .sort((a, b) => b.p.z - a.p.z)
        .forEach((pt) => {
          const isMatch = pt.cluster === activeCluster;
          const color = CLUSTER_META[pt.cluster].color;
          drawGlowingNode(pt.p.sx, pt.p.sy, (isMatch ? 9 : 5.5) * pt.p.scale, color);
          if (isMatch || pt.p.scale > 0.86) {
            drawLabelPill(
              pt.p.sx,
              pt.p.sy - 16 * pt.p.scale,
              pt.label,
              isMatch ? color : 'rgba(148,163,184,0.35)'
            );
          }
        });
    };

    const renderGradientMode = (cx: number, cy: number, rx: number, ry: number, fov: number, scaleUnit: number) => {
      const s = stateRef.current;
      const gridN = 10;
      const extent = 1.85;
      const projectedGrid: Projected[][] = [];

      for (let ix = 0; ix <= gridN; ix += 1) {
        const row: Projected[] = [];
        const gx = -extent + (ix / gridN) * extent * 2;
        for (let iz = 0; iz <= gridN; iz += 1) {
          const gz = -extent + (iz / gridN) * extent * 2;
          const gy = -lossSurfaceY(gx, gz); // Flip y so valley points downward visually on canvas
          row.push(
            project3D(
              { x: gx * scaleUnit * 0.88, y: gy * scaleUnit * 0.88, z: gz * scaleUnit * 0.88 },
              cx,
              cy + 16,
              rx + 0.25,
              ry,
              fov
            )
          );
        }
        projectedGrid.push(row);
      }

      // Draw mesh grid lines
      for (let ix = 0; ix <= gridN; ix += 1) {
        for (let iz = 0; iz <= gridN; iz += 1) {
          const cur = projectedGrid[ix][iz];
          if (ix < gridN) {
            const nxt = projectedGrid[ix + 1][iz];
            ctx.beginPath();
            ctx.moveTo(cur.sx, cur.sy);
            ctx.lineTo(nxt.sx, nxt.sy);
            ctx.strokeStyle = 'rgba(212, 216, 224, 0.28)';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
          if (iz < gridN) {
            const nxt = projectedGrid[ix][iz + 1];
            ctx.beginPath();
            ctx.moveTo(cur.sx, cur.sy);
            ctx.lineTo(nxt.sx, nxt.sy);
            ctx.strokeStyle = 'rgba(220, 224, 232, 0.24)';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      // Draw optimizer trail
      if (s.gdTrail.length > 1) {
        ctx.beginPath();
        s.gdTrail.forEach((pt, idx) => {
          const p = project3D(
            {
              x: pt.x * scaleUnit * 0.88,
              y: -lossSurfaceY(pt.x, pt.z) * scaleUnit * 0.88,
              z: pt.z * scaleUnit * 0.88,
            },
            cx,
            cy + 16,
            rx + 0.25,
            ry,
            fov
          );
          if (idx === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        });
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }

      // Current marble position
      const ballP = project3D(
        {
          x: s.gdX * scaleUnit * 0.88,
          y: -lossSurfaceY(s.gdX, s.gdZ) * scaleUnit * 0.88 - 6,
          z: s.gdZ * scaleUnit * 0.88,
        },
        cx,
        cy + 16,
        rx + 0.25,
        ry,
        fov
      );
      drawGlowingNode(ballP.sx, ballP.sy, 9.5 * ballP.scale, '#ef233c', '#ffffff');
      drawLabelPill(ballP.sx, ballP.sy - 20, `Weights (θ)`, '#ef233c');

      const minP = project3D(
        { x: 0, y: -lossSurfaceY(0, 0) * scaleUnit * 0.88, z: 0 },
        cx,
        cy + 16,
        rx + 0.25,
        ry,
        fov
      );
      drawLabelPill(minP.sx, minP.sy + 18, 'Global Minima', '#e4e7ec');
    };

    const renderAgentMode = (cx: number, cy: number, rx: number, ry: number, fov: number, scaleUnit: number) => {
      const nodes = AGENT_PIPELINE_NODES.map((node, i) => {
        const angle = (i / AGENT_PIPELINE_NODES.length) * Math.PI * 2 - Math.PI / 2;
        const pos = {
          x: Math.cos(angle) * 1.48 * scaleUnit,
          y: Math.sin(angle * 2) * 0.28 * scaleUnit,
          z: Math.sin(angle) * 1.15 * scaleUnit,
        };
        return { node, i, p: project3D(pos, cx, cy, rx, ry, fov) };
      });

      const activeStage = Math.floor(stateRef.current.agentStep) % AGENT_PIPELINE_NODES.length;
      const frac = stateRef.current.agentStep % 1;

      // Connect circular pipeline + central orchestrator hub
      const hubP = project3D({ x: 0, y: 0, z: 0 }, cx, cy, rx, ry, fov);

      nodes.forEach((cur, idx) => {
        const next = nodes[(idx + 1) % nodes.length];
        const isCurrentEdge = idx === activeStage;

        // Spokes to center hub
        ctx.beginPath();
        ctx.moveTo(hubP.sx, hubP.sy);
        ctx.lineTo(cur.p.sx, cur.p.sy);
        ctx.strokeStyle = 'rgba(218, 222, 232, 0.16)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Pipeline arc edge
        ctx.beginPath();
        ctx.moveTo(cur.p.sx, cur.p.sy);
        ctx.lineTo(next.p.sx, next.p.sy);
        ctx.strokeStyle = isCurrentEdge ? '#ef233c' : 'rgba(218, 222, 232, 0.34)';
        ctx.lineWidth = isCurrentEdge ? 2.8 : 1.4;
        ctx.stroke();

        if (isCurrentEdge) {
          const px = cur.p.sx + (next.p.sx - cur.p.sx) * frac;
          const py = cur.p.sy + (next.p.sy - cur.p.sy) * frac;
          drawGlowingNode(px, py, 5.5, '#ef233c', '#ffffff');
        }
      });

      drawGlowingNode(hubP.sx, hubP.sy, 11 * hubP.scale, '#e4e7ec');
      drawLabelPill(hubP.sx, hubP.sy + 20 * hubP.scale, 'Orchestrator', '#e4e7ec');

      [...nodes]
        .sort((a, b) => b.p.z - a.p.z)
        .forEach(({ node, i, p }) => {
          const isLit = i === activeStage;
          drawGlowingNode(p.sx, p.sy, (isLit ? 11.5 : 8) * p.scale, isLit ? '#ef233c' : node.color);
          drawLabelPill(p.sx, p.sy - 19 * p.scale, node.label, isLit ? '#ef233c' : node.color);
        });
    };

    const draw = () => {
      tick += 1;
      const s = stateRef.current;

      if (!reducedMotion && !s.dragging) {
        s.rotY += s.velY;
      }

      // Advance wave animation in Neural mode
      s.pulseProgress += reducedMotion ? 0 : 0.011;
      if (s.pulseProgress >= 2) {
        s.pulseProgress = 0;
      }
      if (!reducedMotion) {
        const nextPhase = s.pulseProgress >= 1 ? 'backprop' : 'forward';
        if (tick % 12 === 0) {
          setPulsePhase((prev) => (prev === nextPhase ? prev : nextPhase));
        }
        s.agentStep = (s.agentStep + 0.014) % AGENT_PIPELINE_NODES.length;
      }

      ctx.clearRect(0, 0, width, height);

      // Subtle obsidian-crimson radial core glow
      const cx = width / 2;
      const cy = height / 2;
      const fov = Math.min(width, height) * 1.15;
      const scaleUnit = Math.min(width, height) * 0.27;

      const bgGlow = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(width, height) * 0.45);
      bgGlow.addColorStop(0, 'rgba(239, 35, 60, 0.14)');
      bgGlow.addColorStop(0.55, 'rgba(212, 216, 224, 0.04)');
      bgGlow.addColorStop(1, 'rgba(10, 10, 14, 0)');
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, width, height);

      if (mode === 'network') {
        renderNetworkMode(cx, cy, s.rotX, s.rotY, fov, scaleUnit);
      } else if (mode === 'transformer') {
        renderTransformerMode(cx, cy, s.rotX, s.rotY, fov, scaleUnit);
      } else if (mode === 'embeddings') {
        renderEmbeddingsMode(cx, cy, s.rotX, s.rotY, fov, scaleUnit);
      } else if (mode === 'gradient') {
        renderGradientMode(cx, cy, s.rotX, s.rotY, fov, scaleUnit);
      } else {
        renderAgentMode(cx, cy, s.rotX, s.rotY, fov, scaleUnit);
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [mode]);

  const activeModeMeta = MODE_META.find((m) => m.id === mode) ?? MODE_META[0];

  return (
    <div className="glass-surface-strong overflow-hidden rounded-2xl p-3.5 sm:rounded-3xl sm:p-5">
      {/* Mode Selector Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <div className="no-scrollbar flex w-full flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 sm:w-auto sm:flex-wrap sm:overflow-visible sm:pb-0">
          {MODE_META.map(({ id, shortLabel, label, icon: Icon }) => {
            const active = mode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  onModeChange(id);
                  onInteract?.(`Explored ${shortLabel} 3D lab`);
                }}
                className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-2xl px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                  active
                    ? 'purple-accent-btn'
                    : 'glass-pill text-slate-300 hover:border-purple-400/50 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="sm:hidden">{shortLabel}</span>
                <span className="hidden sm:inline">{label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleResetOrbit}
          className="glass-pill inline-flex shrink-0 items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold text-purple-200 hover:text-white"
          title="Reset 3D camera rotation"
        >
          <RotateCcw className="h-3 w-3" /> Reset 3D
        </button>
      </div>

      {/* Interactive 3D Canvas Viewport */}
      <div className="glass-inset relative overflow-hidden rounded-2xl">
        <div className="pointer-events-none absolute top-2.5 left-3 z-10 flex items-center gap-1.5 rounded-full border border-white/15 bg-[#111218]/90 px-2.5 py-1 text-[10px] font-semibold text-zinc-200 backdrop-blur-md">
          <Move3d className="h-3 w-3 text-fuchsia-300" />
          <span>Drag / Swipe to Orbit 3D</span>
        </div>

        {mode === 'network' && (
          <div className="pointer-events-none absolute top-2.5 right-3 z-10 rounded-full border border-white/15 bg-[#111218]/90 px-2.5 py-1 font-mono-num text-[10px] font-bold backdrop-blur-md">
            {pulsePhase === 'forward' ? (
              <span className="text-sky-300">Forward Pass: z = Wx + b</span>
            ) : (
              <span className="text-amber-300">Backprop: θ ← θ − η∇L</span>
            )}
          </div>
        )}

        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            stateRef.current.dragging = true;
            stateRef.current.lastX = e.clientX;
            stateRef.current.lastY = e.clientY;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!stateRef.current.dragging) return;
            const dx = e.clientX - stateRef.current.lastX;
            const dy = e.clientY - stateRef.current.lastY;
            stateRef.current.rotY += dx * 0.011;
            stateRef.current.rotX = Math.max(
              -0.85,
              Math.min(0.85, stateRef.current.rotX + dy * 0.009)
            );
            stateRef.current.lastX = e.clientX;
            stateRef.current.lastY = e.clientY;
          }}
          onPointerUp={() => {
            stateRef.current.dragging = false;
          }}
          onPointerCancel={() => {
            stateRef.current.dragging = false;
          }}
          className="h-[285px] w-full cursor-grab touch-none select-none active:cursor-grabbing sm:h-[370px]"
        />
      </div>

      {/* Mode-Specific Interactive Lab Controls */}
      <div className="mt-3 flex flex-col gap-3 rounded-2xl border border-purple-400/20 bg-white/[0.03] p-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-relaxed text-slate-300">
          <Sparkles className="mr-1 inline h-3.5 w-3.5 text-purple-300" />
          {activeModeMeta.caption}
        </p>

        {mode === 'network' && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="flex items-center gap-1 rounded-xl border border-white/12 bg-[#111218] p-1">
              {(['ReLU', 'GELU', 'Sigmoid'] as const).map((act) => (
                <button
                  key={act}
                  type="button"
                  onClick={() => setActivation(act)}
                  className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                    activation === act ? 'purple-accent-btn' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {act}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleFireNeuralPulse}
              className="purple-accent-btn inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold"
            >
              <Play className="h-3 w-3" /> Pulse Signal
            </button>
          </div>
        )}

        {mode === 'transformer' && (
          <div className="no-scrollbar flex flex-nowrap items-center gap-1 overflow-x-auto pb-0.5 shrink-0">
            <span className="mr-1 text-[10px] font-bold uppercase text-purple-300 shrink-0">
              Query Token:
            </span>
            {TRANSFORMER_TOKENS.map((t, idx) => (
              <button
                key={t.text}
                type="button"
                onClick={() => {
                  setFocusTokenIdx(idx);
                  onInteract?.('Inspected Transformer attention weights');
                }}
                className={`shrink-0 rounded-xl px-2.5 py-1 text-[11px] font-semibold transition ${
                  focusTokenIdx === idx
                    ? 'purple-accent-btn'
                    : 'glass-pill text-slate-300 hover:text-white'
                }`}
              >
                {t.text}
              </button>
            ))}
          </div>
        )}

        {mode === 'embeddings' && (
          <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 shrink-0">
            {CLUSTER_META.map((c, idx) => (
              <button
                key={c.name}
                type="button"
                onClick={() => {
                  setFocusCluster(idx);
                  onInteract?.('Explored 3D vector clusters');
                }}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-1 text-[11px] font-semibold transition ${
                  focusCluster === idx
                    ? 'border border-purple-400/70 bg-purple-500/25 text-white'
                    : 'glass-pill text-slate-300 hover:text-white'
                }`}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c.color }} />
                {c.name}
              </button>
            ))}
          </div>
        )}

        {mode === 'gradient' && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <label className="flex items-center gap-2 text-[11px] font-semibold text-purple-200">
              <span>LR η: {learningRate.toFixed(2)}</span>
              <input
                type="range"
                min="0.04"
                max="0.95"
                step="0.02"
                value={learningRate}
                onChange={(e) => setLearningRate(parseFloat(e.target.value))}
                className="w-24 accent-purple-500"
              />
            </label>
            <span className="font-mono-num rounded-lg border border-white/15 bg-[#111218] px-2 py-1 text-[10px] text-zinc-200">
              Step {gdInfo.step} · Loss {gdInfo.loss}
            </span>
            <button
              type="button"
              onClick={handleGradientStep}
              className="purple-accent-btn rounded-xl px-3 py-1.5 text-xs font-semibold"
            >
              Step Downhill
            </button>
            <button
              type="button"
              onClick={handleResetGradient}
              className="glass-pill rounded-xl px-2.5 py-1.5 text-[11px] font-semibold text-slate-300"
            >
              Drop Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
