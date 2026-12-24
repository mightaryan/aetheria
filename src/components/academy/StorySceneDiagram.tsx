import { useEffect, useState } from 'react';
import {
  Activity,
  Bot,
  Cpu,
  Database,
  RotateCcw,
  Server,
  ShieldCheck,
  Users,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type {
  StoryDiagramEdge,
  StoryDiagramNode,
  StoryNodeKind,
  StoryNodeStatus,
  StoryScene,
} from '../../data/academyStories';

interface StorySceneDiagramProps {
  scene: StoryScene;
  isPlaying?: boolean;
}

const NODE_ICONS: Record<StoryNodeKind, typeof Server> = {
  user: Users,
  service: Server,
  database: Database,
  gpu: Cpu,
  monitor: Activity,
  agent: Bot,
  shield: ShieldCheck,
};

const STATUS_STYLE: Record<
  StoryNodeStatus,
  { border: string; bg: string; glow: string; dot: string; text: string }
> = {
  normal: {
    border: 'border-slate-500/40',
    bg: 'bg-[#120d26]/95',
    glow: 'shadow-lg shadow-black/50',
    dot: 'bg-slate-400',
    text: 'text-slate-300',
  },
  pulse: {
    border: 'border-purple-400/75',
    bg: 'bg-[#191038]/95',
    glow: 'shadow-[0_0_24px_rgba(168,85,247,0.45)]',
    dot: 'bg-purple-400 animate-ping',
    text: 'text-purple-200',
  },
  slow: {
    border: 'border-amber-400/75',
    bg: 'bg-[#261910]/95',
    glow: 'shadow-[0_0_20px_rgba(245,158,11,0.35)]',
    dot: 'bg-amber-400 animate-pulse',
    text: 'text-amber-200',
  },
  warn: {
    border: 'border-amber-400/75',
    bg: 'bg-[#261910]/95',
    glow: 'shadow-[0_0_20px_rgba(245,158,11,0.35)]',
    dot: 'bg-amber-400 animate-pulse',
    text: 'text-amber-200',
  },
  error: {
    border: 'border-rose-400/80',
    bg: 'bg-[#2b1020]/95',
    glow: 'shadow-[0_0_24px_rgba(244,63,94,0.45)]',
    dot: 'bg-rose-400 animate-ping',
    text: 'text-rose-200',
  },
  healthy: {
    border: 'border-emerald-400/70',
    bg: 'bg-[#0b2321]/95',
    glow: 'shadow-[0_0_20px_rgba(52,211,153,0.35)]',
    dot: 'bg-emerald-400',
    text: 'text-emerald-200',
  },
};

function renderEdgeColor(status: 'normal' | 'error' | 'alert' | 'active'): string {
  if (status === 'error') return '#fb7185';
  if (status === 'alert') return '#fbbf24';
  if (status === 'active') return '#c084fc';
  return '#64748b';
}

function getEdgeControlAndLabel(
  fromNode: StoryDiagramNode,
  toNode: StoryDiagramNode,
  allNodes: StoryDiagramNode[]
) {
  const dy = toNode.y - fromNode.y;
  const mostlyHorizontal = Math.abs(dy) < 12;
  const midX = (fromNode.x + toNode.x) / 2;
  // Arch horizontal arrows well above the node card row so edge text sits cleanly clear
  const rawMidY = (fromNode.y + toNode.y) / 2 + (mostlyHorizontal ? -15 : -5);

  let lx = midX;
  let ly = mostlyHorizontal ? rawMidY - 5 : rawMidY;

  // Nudge label away if any node footprint sits too close
  for (const n of allNodes) {
    if (Math.abs(n.x - lx) < 15 && Math.abs(n.y - ly) < 18) {
      ly = n.y > 50 ? Math.max(12, n.y - 23) : Math.min(88, n.y + 22);
    }
  }

  return {
    d: `M ${fromNode.x} ${fromNode.y} Q ${midX} ${rawMidY} ${toNode.x} ${toNode.y}`,
    lx: Math.max(12, Math.min(88, lx)),
    ly: Math.max(10, Math.min(88, ly)),
  };
}

export function StorySceneDiagram({ scene, isPlaying = false }: StorySceneDiagramProps) {
  const [tilt, setTilt] = useState({ rx: 6, ry: -4 });
  const [zoom, setZoom] = useState(1);
  const [dragging, setDragging] = useState(false);
  const [lastPt, setLastPt] = useState({ x: 0, y: 0 });
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedNodeId(null);
  }, [scene.id]);

  const nodeById = new Map(scene.nodes.map((n) => [n.id, n]));
  const selectedNode = selectedNodeId ? nodeById.get(selectedNodeId) ?? null : null;

  const isEdgeHighlighted = (edge: StoryDiagramEdge) =>
    !selectedNodeId || edge.from === selectedNodeId || edge.to === selectedNodeId;

  return (
    <div
      className="glass-inset relative flex min-h-[300px] flex-1 flex-col justify-between overflow-hidden rounded-2xl border border-purple-400/25 p-3 select-none sm:min-h-[370px] sm:p-4"
      style={{
        backgroundImage:
          'radial-gradient(rgba(192,132,252,0.16) 1px, transparent 1px), radial-gradient(circle at 50% 45%, rgba(124,58,237,0.18), rgba(7,5,17,0.92))',
        backgroundSize: '20px 20px, 100% 100%',
      }}
    >
      {/* Top 4 Live Metric Telemetry Cards */}
      <div className="relative z-20 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {scene.metrics.map((m) => {
          const toneCls =
            m.tone === 'danger'
              ? 'border-rose-400/40 bg-rose-950/40 text-rose-200'
              : m.tone === 'warn'
                ? 'border-amber-400/40 bg-amber-950/40 text-amber-200'
                : m.tone === 'success'
                  ? 'border-emerald-400/40 bg-emerald-950/40 text-emerald-200'
                  : m.tone === 'purple'
                    ? 'border-purple-400/45 bg-purple-950/45 text-purple-100'
                    : 'border-white/15 bg-[#0e0a1e]/85 text-white';
          return (
            <div
              key={m.label}
              className={`rounded-xl border px-2.5 py-1.5 backdrop-blur-md ${toneCls}`}
            >
              <div className="text-[9px] font-bold uppercase tracking-wider opacity-75">
                {m.label}
              </div>
              <div className="font-mono-num mt-0.5 text-[11px] font-extrabold leading-tight sm:text-xs">
                {m.value}
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive 3D Isometric Architecture Stage */}
      <div
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest('button')) return;
          setDragging(true);
          setLastPt({ x: e.clientX, y: e.clientY });
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!dragging) return;
          const dx = e.clientX - lastPt.x;
          const dy = e.clientY - lastPt.y;
          setTilt((prev) => ({
            rx: Math.max(-16, Math.min(20, prev.rx - dy * 0.14)),
            ry: Math.max(-22, Math.min(22, prev.ry + dx * 0.16)),
          }));
          setLastPt({ x: e.clientX, y: e.clientY });
        }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        onDoubleClick={() => {
          setTilt({ rx: 6, ry: -4 });
          setZoom(1);
          setSelectedNodeId(null);
        }}
        className="relative my-2 flex-1 cursor-grab touch-none active:cursor-grabbing"
        style={{ perspective: '1000px' }}
      >
        <div
          className="relative h-[245px] w-full transition-transform duration-150 ease-out sm:h-[285px]"
          style={{
            transform: `scale(${zoom}) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            transformStyle: 'preserve-3d',
          }}
        >
          {/* SVG Animated Flows Layer */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 z-[5] h-full w-full"
          >
            {scene.edges.map((edge, idx) => {
              const fromNode = nodeById.get(edge.from);
              const toNode = nodeById.get(edge.to);
              if (!fromNode || !toNode) return null;
              const stroke = renderEdgeColor(edge.status);
              const { d } = getEdgeControlAndLabel(fromNode, toNode, scene.nodes);
              const highlighted = isEdgeHighlighted(edge);

              return (
                <g key={`edge-${scene.id}-${idx}`} opacity={highlighted ? 1 : 0.25}>
                  <path
                    d={d}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={highlighted && selectedNodeId ? '0.9' : '0.65'}
                    strokeDasharray={edge.status === 'active' || isPlaying ? '2 1.5' : undefined}
                    strokeOpacity={0.85}
                  />
                  <circle r="1.25" fill={stroke}>
                    <animateMotion
                      dur={edge.status === 'error' ? '1.3s' : '2.2s'}
                      repeatCount="indefinite"
                      path={d}
                    />
                  </circle>
                </g>
              );
            })}
          </svg>

          {/* Edge Labels with Collision-Avoidance Placement */}
          {scene.edges.map((edge, idx) => {
            if (!edge.label) return null;
            const fromNode = nodeById.get(edge.from);
            const toNode = nodeById.get(edge.to);
            if (!fromNode || !toNode) return null;
            const { lx, ly } = getEdgeControlAndLabel(fromNode, toNode, scene.nodes);
            const badgeTone =
              edge.status === 'error'
                ? 'border-rose-400/50 bg-rose-950/95 text-rose-200'
                : edge.status === 'alert'
                  ? 'border-amber-400/50 bg-amber-950/95 text-amber-200'
                  : 'border-purple-400/45 bg-[#0d081d]/95 text-purple-100';
            return (
              <span
                key={`${edge.from}-${edge.to}-${idx}`}
                style={{ left: `${lx}%`, top: `${ly}%`, transform: 'translate(-50%, -50%)' }}
                className={`pointer-events-none absolute z-[18] whitespace-nowrap rounded-md border px-1.5 py-0.5 font-mono-num text-[8px] font-bold shadow-md sm:text-[9px] ${badgeTone} ${
                  isEdgeHighlighted(edge) ? 'opacity-100' : 'opacity-30'
                }`}
              >
                {edge.label}
              </span>
            );
          })}

          {/* Interactive Clickable 3D Nodes */}
          {scene.nodes.map((node) => {
            const Icon = NODE_ICONS[node.kind];
            const st = STATUS_STYLE[node.status] ?? STATUS_STYLE.normal;
            const isSelected = selectedNodeId === node.id;
            return (
              <button
                key={node.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedNodeId((prev) => (prev === node.id ? null : node.id));
                }}
                style={{
                  left: `${node.x}%`,
                  top: `${node.y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className={`group absolute z-[15] flex flex-col items-center text-center transition-all duration-300 ${
                  selectedNodeId && !isSelected ? 'opacity-65 hover:opacity-100' : 'opacity-100'
                }`}
              >
                <div
                  className={`relative flex h-9 w-9 items-center justify-center rounded-xl border backdrop-blur-xl transition-transform duration-200 group-hover:-translate-y-1 sm:h-11 sm:w-11 sm:rounded-2xl ${st.border} ${st.bg} ${st.glow} ${
                    isSelected ? 'ring-2 ring-fuchsia-400 scale-110' : ''
                  }`}
                  style={{
                    transformStyle: 'preserve-3d',
                    boxShadow: '0 8px 18px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.2)',
                  }}
                >
                  <Icon className={`h-4 w-4 sm:h-5 sm:w-5 ${st.text}`} />
                  <span
                    className={`absolute -top-1 -right-1 h-2 w-2 rounded-full ring-2 ring-[#070511] sm:h-2.5 sm:w-2.5 ${st.dot}`}
                  />
                </div>

                <div className="mt-1 rounded-lg border border-purple-400/20 bg-[#080514]/95 px-2 py-0.5 shadow-md backdrop-blur-md">
                  <div className="whitespace-nowrap font-display text-[10px] font-bold leading-tight text-white sm:text-[11px]">
                    {node.label}
                  </div>
                  <div className={`whitespace-nowrap text-[8px] font-medium leading-tight sm:text-[9px] ${st.text}`}>
                    {node.sublabel}
                  </div>
                </div>
              </button>
            );
          })}

          {/* Selected Node Inspector Pill OR Scene Callout */}
          {selectedNode ? (
            <div className="absolute right-2 bottom-2 z-20 max-w-[235px] rounded-xl border border-fuchsia-400/50 bg-[#120b26]/95 p-2.5 text-left text-purple-100 shadow-2xl backdrop-blur-xl">
              <div className="font-mono-num text-[9px] font-extrabold uppercase tracking-wider text-fuchsia-300">
                Selected Node · {selectedNode.kind}
              </div>
              <div className="mt-0.5 text-xs font-bold text-white">{selectedNode.label}</div>
              <div className="text-[10px] text-purple-200">{selectedNode.sublabel}</div>
              <div className="mt-1 text-[9px] text-slate-400">Tap again to show full pipeline</div>
            </div>
          ) : (
            scene.callout && (
              <div
                className={`absolute right-2 bottom-2 z-20 hidden max-w-[205px] rounded-xl border p-2.5 text-left shadow-2xl backdrop-blur-xl sm:block ${
                  scene.callout.tone === 'danger'
                    ? 'border-rose-400/50 bg-rose-950/90 text-rose-100'
                    : 'border-purple-400/50 bg-[#120b26]/90 text-purple-100'
                }`}
              >
                <div className="font-mono-num text-[9px] font-extrabold uppercase tracking-wider opacity-80">
                  {scene.callout.title}
                </div>
                <div className="mt-1 space-y-0.5 font-mono-num text-[9px] leading-snug opacity-90">
                  {scene.callout.lines.map((line) => (
                    <div key={line} className="truncate">
                      {line}
                    </div>
                  ))}
                </div>
              </div>
            )
          )}
        </div>
      </div>

      {/* Bottom Subtitle Strip + Camera Controls */}
      <div className="relative z-20 flex flex-col items-center gap-2">
        <div className="rounded-xl border border-white/10 bg-black/85 px-3.5 py-1.5 text-center text-xs font-medium text-white shadow-lg backdrop-blur-md">
          {scene.subtitleCaption}
        </div>

        <div className="flex w-full items-center justify-between gap-2 text-[10px] text-slate-400">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-rose-400" /> error
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-amber-400" /> alert
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-purple-400" /> flow
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-400" /> live
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="hidden sm:inline">tap nodes · drag to tilt · double-click reset</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.78, Number((z - 0.1).toFixed(2))))}
              aria-label="Zoom out diagram"
              className="glass-pill rounded-lg p-1 text-slate-300 hover:text-white"
            >
              <ZoomOut className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.25, Number((z + 0.1).toFixed(2))))}
              aria-label="Zoom in diagram"
              className="glass-pill rounded-lg p-1 text-slate-300 hover:text-white"
            >
              <ZoomIn className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => {
                setTilt({ rx: 6, ry: -4 });
                setZoom(1);
                setSelectedNodeId(null);
              }}
              aria-label="Reset diagram view"
              className="glass-pill rounded-lg p-1 text-slate-300 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
