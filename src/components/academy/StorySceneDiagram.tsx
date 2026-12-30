import { useEffect, useMemo, useState } from 'react';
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
  StoryNodeKind,
  StoryNodeStatus,
  StoryScene,
} from '../../data/academyStories';
import { computeSceneEdgeLayouts } from './diagramLayout';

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
    border: 'border-white/15',
    bg: 'bg-[#17181f]/95',
    glow: 'shadow-[6px_10px_20px_rgba(0,0,0,0.75),inset_2px_2px_5px_rgba(255,255,255,0.08)]',
    dot: 'bg-zinc-400',
    text: 'text-zinc-300',
  },
  pulse: {
    border: 'border-[#ef233c]/60',
    bg: 'bg-[#1b1215]/95',
    glow: 'shadow-[6px_10px_22px_rgba(0,0,0,0.8),0_0_18px_rgba(239,35,60,0.28),inset_2px_2px_5px_rgba(255,255,255,0.08)]',
    dot: 'bg-[#ef233c] animate-ping',
    text: 'text-zinc-100',
  },
  slow: {
    border: 'border-zinc-400/50',
    bg: 'bg-[#1c1d24]/95',
    glow: 'shadow-[6px_10px_20px_rgba(0,0,0,0.8),inset_2px_2px_5px_rgba(255,255,255,0.1)]',
    dot: 'bg-zinc-300 animate-pulse',
    text: 'text-zinc-200',
  },
  warn: {
    border: 'border-zinc-400/50',
    bg: 'bg-[#1c1d24]/95',
    glow: 'shadow-[6px_10px_20px_rgba(0,0,0,0.8),inset_2px_2px_5px_rgba(255,255,255,0.1)]',
    dot: 'bg-zinc-300 animate-pulse',
    text: 'text-zinc-200',
  },
  error: {
    border: 'border-[#ef233c]/80',
    bg: 'bg-[#210a0f]/95',
    glow: 'shadow-[6px_10px_22px_rgba(0,0,0,0.82),0_0_20px_rgba(239,35,60,0.38),inset_2px_2px_5px_rgba(255,255,255,0.08)]',
    dot: 'bg-[#ef233c] animate-ping',
    text: 'text-[#ffb4be]',
  },
  healthy: {
    border: 'border-zinc-200/45',
    bg: 'bg-[#1a1b22]/95',
    glow: 'shadow-[6px_10px_20px_rgba(0,0,0,0.78),inset_2px_2px_6px_rgba(255,255,255,0.12)]',
    dot: 'bg-zinc-100',
    text: 'text-zinc-100',
  },
};

function renderEdgeColor(status: 'normal' | 'error' | 'alert' | 'active'): string {
  if (status === 'error') return '#ef233c';
  if (status === 'alert') return '#d4d8e0';
  if (status === 'active') return '#a7adb9';
  return '#5c616c';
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
  const edgeLayouts = useMemo(
    () => computeSceneEdgeLayouts(scene.edges, scene.nodes),
    [scene.edges, scene.nodes]
  );

  const isEdgeHighlighted = (edge: StoryDiagramEdge) =>
    !selectedNodeId || edge.from === selectedNodeId || edge.to === selectedNodeId;

  return (
    <div
      className="glass-inset relative flex min-h-[300px] flex-1 flex-col justify-between overflow-hidden rounded-[22px] p-3 select-none sm:min-h-[370px] sm:p-4"
      style={{
        backgroundImage:
          'radial-gradient(rgba(218,222,232,0.12) 1px, transparent 1px), radial-gradient(circle at 50% 45%, rgba(239,35,60,0.08), rgba(10,10,14,0.96))',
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
                    : 'border-white/15 bg-[#121319]/90 text-white';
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
          className="relative h-[265px] w-full transition-transform duration-150 ease-out sm:h-[305px]"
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
              const layout = edgeLayouts[idx];
              if (!layout) return null;
              const stroke = renderEdgeColor(edge.status);
              const highlighted = isEdgeHighlighted(edge);

              return (
                <g key={`edge-${scene.id}-${idx}`} opacity={highlighted ? 1 : 0.25}>
                  <path
                    d={layout.d}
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
                      path={layout.d}
                    />
                  </circle>
                </g>
              );
            })}
          </svg>

          {/* Edge Labels with Multi-Pass Collision-Avoidance (Always beneath node z-index) */}
          {scene.edges.map((edge, idx) => {
            if (!edge.label) return null;
            const layout = edgeLayouts[idx];
            if (!layout) return null;
            const badgeTone =
              edge.status === 'error'
                ? 'border-rose-400/50 bg-rose-950/95 text-rose-200'
                : edge.status === 'alert'
                  ? 'border-amber-400/50 bg-amber-950/95 text-amber-200'
                  : 'border-white/15 bg-[#14151c]/95 text-zinc-100';
            return (
              <span
                key={`${edge.from}-${edge.to}-${idx}`}
                style={{ left: `${layout.lx}%`, top: `${layout.ly}%`, transform: 'translate(-50%, -50%)' }}
                className={`pointer-events-none absolute z-[12] whitespace-nowrap rounded-md border px-1.5 py-0.5 font-mono-num text-[8px] font-bold shadow-md sm:text-[9px] ${badgeTone} ${
                  isEdgeHighlighted(edge) ? 'opacity-100' : 'opacity-30'
                }`}
              >
                {edge.label}
              </span>
            );
          })}

          {/* Interactive Clickable 3D Nodes (Highest layer inside stage) */}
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
                className={`group absolute z-[20] flex flex-col items-center text-center transition-all duration-300 ${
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
                    className={`absolute -top-1 -right-1 h-2 w-2 rounded-full ring-2 ring-[#0c0c10] sm:h-2.5 sm:w-2.5 ${st.dot}`}
                  />
                </div>

                <div className="mt-1 rounded-xl border border-white/12 bg-[#121319]/95 px-2 py-0.5 shadow-md">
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

        </div>
      </div>

      {/* Selected Node Inspector OR Scene Callout Docked Cleanly Below Stage (Zero Node Occlusion!) */}
      {(selectedNode || scene.callout) && (
        <div className="relative z-20 mb-2">
          {selectedNode ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#ef233c]/40 bg-[#15161d]/95 px-3 py-2 text-left text-zinc-100 shadow-lg">
              <div className="min-w-0">
                <div className="font-mono-num text-[9px] font-extrabold uppercase tracking-wider text-fuchsia-300">
                  Selected Node · {selectedNode.kind}
                </div>
                <div className="text-xs font-bold text-white">
                  {selectedNode.label}{' '}
                  <span className="font-normal text-purple-200">— {selectedNode.sublabel}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNodeId(null)}
                className="glass-pill rounded-lg px-2 py-0.5 text-[10px] font-semibold text-purple-200 hover:text-white"
              >
                Show All
              </button>
            </div>
          ) : (
            scene.callout && (
              <div
                className={`rounded-xl border px-3 py-2 text-left shadow-lg backdrop-blur-xl ${
                  scene.callout.tone === 'danger'
                    ? 'border-rose-400/45 bg-rose-950/75 text-rose-100'
                    : 'border-white/15 bg-[#15161d]/95 text-zinc-100'
                }`}
              >
                <div className="font-mono-num text-[9px] font-extrabold uppercase tracking-wider opacity-85">
                  {scene.callout.title}
                </div>
                <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 font-mono-num text-[9px] leading-snug opacity-95 sm:text-[10px]">
                  {scene.callout.lines.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </div>
              </div>
            )
          )}
        </div>
      )}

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
