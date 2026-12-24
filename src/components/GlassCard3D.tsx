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
    if (
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * (tiltMax * 2);
    const rotateX = (0.5 - py) * (tiltMax * 2);
    setTransform(
      `perspective(1150px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(10px)`
    );
    setGlare({ x: px * 100, y: py * 100, opacity: 1 });
  };

  const handleMouseLeave = () => {
    setTransform('perspective(1150px) rotateX(0deg) rotateY(0deg) translateZ(0px)');
    setGlare((prev) => ({ ...prev, opacity: 0 }));
  };

  const glareStyle: CSSProperties = {
    background: `radial-gradient(circle 340px at ${glare.x}% ${glare.y}%, rgba(216,180,254,0.34), rgba(168,85,247,0.14) 48%, transparent 76%)`,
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
      } hover:border-purple-300/75 hover:shadow-[0_0_42px_-6px_rgba(168,85,247,0.52),0_26px_60px_-16px_rgba(0,0,0,0.85)] ${
        onClick ? 'cursor-pointer active:scale-[0.99]' : ''
      } ${className}`}
    >
      {/* Dynamic specular purple-crystal glass sheen */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={glareStyle}
        aria-hidden="true"
      />
      {/* Top specular crystal rim highlight */}
      <div
        className="pointer-events-none absolute inset-x-4 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-purple-200/50 to-transparent transition duration-300 group-hover:via-fuchsia-300/95"
        aria-hidden="true"
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
