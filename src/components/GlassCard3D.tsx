import { type ReactNode, useRef } from 'react';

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
  tiltMax = 4.5,
  onClick,
}: GlassCard3DProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const glareRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const clientX = e.clientX;
    const clientY = e.clientY;
    if (rafRef.current !== null) return;

    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const card = cardRef.current;
      const glare = glareRef.current;
      if (!card || !glare) return;
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (clientX - rect.left) / rect.width;
      const py = (clientY - rect.top) / rect.height;
      const rotateY = (px - 0.5) * (tiltMax * 2);
      const rotateX = (0.5 - py) * (tiltMax * 2);
      card.style.transform = `perspective(1100px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translate3d(0, -2px, 0)`;
      glare.style.background = `radial-gradient(circle 300px at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(216,180,254,0.28), rgba(168,85,247,0.12) 48%, transparent 76%)`;
      glare.style.opacity = '1';
    });
  };

  const handleMouseLeave = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (cardRef.current) {
      cardRef.current.style.transform = '';
    }
    if (glareRef.current) {
      glareRef.current.style.opacity = '0';
    }
  };

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transition:
          'transform 200ms cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 220ms ease, border-color 220ms ease',
      }}
      className={`group relative overflow-hidden rounded-3xl ${
        strong ? 'glass-surface-strong' : 'glass-surface'
      } hover:border-purple-300/75 hover:shadow-[0_0_36px_-6px_rgba(168,85,247,0.48),0_22px_52px_-16px_rgba(0,0,0,0.82)] ${
        onClick ? 'cursor-pointer active:scale-[0.99]' : ''
      } ${className}`}
    >
      {/* Dynamic specular purple-crystal glass sheen */}
      <div
        ref={glareRef}
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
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
