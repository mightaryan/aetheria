import { type CSSProperties, type ReactNode, useRef, useState } from 'react';

interface GlassCard3DProps {
  children: ReactNode;
  className?: string;
  strong?: boolean;
  tiltMax?: number;
  onClick?: () => void;
}

export function GlassCard3D({
  children,
  className = '',
  strong = false,
  tiltMax = 5.5,
  onClick,
}: GlassCard3DProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [transform, setTransform] = useState('perspective(1150px) rotateX(0deg) rotateY(0deg) translateZ(0px)');
  const [glare, setGlare] = useState({ x: 50, y: 20, opacity: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * (tiltMax * 2);
    const rotateX = (0.5 - py) * (tiltMax * 2);
    setTransform(
      `perspective(1150px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(8px)`
    );
    setGlare({ x: px * 100, y: py * 100, opacity: 1 });
  };

  const handleMouseLeave = () => {
    setTransform('perspective(1150px) rotateX(0deg) rotateY(0deg) translateZ(0px)');
    setGlare((prev) => ({ ...prev, opacity: 0 }));
  };

  const glareStyle: CSSProperties = {
    background: `radial-gradient(circle 300px at ${glare.x}% ${glare.y}%, rgba(192,132,252,0.22), rgba(139,92,246,0.08) 45%, transparent 75%)`,
    opacity: glare.opacity,
  };

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform,
        transformStyle: 'preserve-3d',
        transition: glare.opacity
          ? 'transform 110ms ease-out, box-shadow 200ms ease, border-color 200ms ease'
          : 'transform 420ms cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 280ms ease, border-color 240ms ease',
      }}
      className={`group relative overflow-hidden rounded-3xl ${
        strong ? 'glass-surface-strong' : 'glass-surface'
      } hover:border-purple-400/55 ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {/* Dynamic specular purple-crystal glass sheen */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={glareStyle}
        aria-hidden="true"
      />
      {/* Top specular crystal edge highlight */}
      <div
        className="pointer-events-none absolute inset-x-4 top-0 h-[1px] bg-gradient-to-r from-transparent via-purple-200/45 to-transparent"
        aria-hidden="true"
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
