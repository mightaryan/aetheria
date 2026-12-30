import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../hooks/useMotion';

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
  speed: number;
  isAccent: boolean;
}

/**
 * Minimalist ambient monochrome-silver dust with rare Signal-Red motes.
 * Pauses cleanly under prefers-reduced-motion and hidden tabs.
 */
export function AmbientPrismCanvas({ kawaiiBoost = false }: { kawaiiBoost?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let isHidden = document.hidden;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const count = width < 640 ? 18 : 34;
    const particles: Particle[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: i % 7 === 0 ? 1.7 : 0.8 + Math.random() * 0.9,
      vx: (Math.random() - 0.5) * 0.12,
      vy: -0.04 - Math.random() * 0.08,
      phase: Math.random() * Math.PI * 2,
      speed: 0.012 + Math.random() * 0.02,
      isAccent: kawaiiBoost ? i % 5 === 0 : i % 11 === 0,
    }));

    const drawStaticOrFrame = () => {
      ctx.clearRect(0, 0, width, height);

      // Faint hairline brushed-silver horizon grid
      ctx.strokeStyle = 'rgba(218, 222, 232, 0.032)';
      ctx.lineWidth = 1;
      const horizonY = height * 0.78;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(width, horizonY);
      ctx.stroke();

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        if (!reduced) {
          p.phase += p.speed;
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
          if (p.y < -10) p.y = height + 10;
        }
        const alpha = 0.16 + 0.34 * (0.5 + 0.5 * Math.sin(p.phase));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.isAccent ? '#ef233c' : '#d5d9e2';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const loop = () => {
      rafId = 0;
      if (reduced || isHidden) return;
      drawStaticOrFrame();
      rafId = window.requestAnimationFrame(loop);
    };

    const onVisibility = () => {
      isHidden = document.hidden;
      if (isHidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!reduced && !rafId) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const onResize = () => {
      resize();
      if (reduced) drawStaticOrFrame();
    };

    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    drawStaticOrFrame();
    if (!reduced && !isHidden) {
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [kawaiiBoost, reduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-85"
    />
  );
}
