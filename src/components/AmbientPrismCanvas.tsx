import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  z: number;
  r: number;
  vx: number;
  vy: number;
  hue: string;
}

export function AmbientPrismCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let mouseX = 0.5;
    let mouseY = 0.5;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const hues = [
      'rgba(167, 139, 250, 0.55)',
      'rgba(192, 132, 252, 0.45)',
      'rgba(129, 140, 248, 0.42)',
      'rgba(56, 189, 248, 0.35)',
    ];

    const particles: Particle[] = Array.from({ length: 44 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      z: 0.35 + Math.random() * 0.95,
      r: 1.5 + Math.random() * 3.2,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.28,
      hue: hues[i % hues.length],
    }));

    // 3D Octahedron + nested diamond wireframe floating in right cosmos
    const vertices: [number, number, number][] = [
      [0, 1.45, 0],
      [1.15, 0, 0],
      [0, 0, 1.15],
      [-1.15, 0, 0],
      [0, 0, -1.15],
      [0, -1.45, 0],
    ];
    const edges: [number, number][] = [
      [0, 1],
      [0, 2],
      [0, 3],
      [0, 4],
      [5, 1],
      [5, 2],
      [5, 3],
      [5, 4],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 1],
    ];

    let angle = 0;

    const onPointerMove = (e: MouseEvent) => {
      mouseX = e.clientX / Math.max(width, 1);
      mouseY = e.clientY / Math.max(height, 1);
    };

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onPointerMove, { passive: true });

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      const parallaxX = (mouseX - 0.5) * 34;
      const parallaxY = (mouseY - 0.5) * 26;

      // Subtle 3D perspective depth grid along bottom edge
      ctx.strokeStyle = 'rgba(139, 92, 246, 0.08)';
      ctx.lineWidth = 1;
      const horizonY = height * 0.68;
      const vanishX = width * 0.5 - parallaxX * 0.7;
      for (let i = -8; i <= 8; i += 1) {
        ctx.beginPath();
        ctx.moveTo(vanishX + i * 28, horizonY);
        ctx.lineTo(vanishX + i * 210, height + 20);
        ctx.stroke();
      }
      for (let r = 0; r < 6; r += 1) {
        const y = horizonY + Math.pow(r / 5, 1.8) * (height - horizonY);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Floating dark-sky crystal particles & constellations
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -30) p.x = width + 30;
          if (p.x > width + 30) p.x = -30;
          if (p.y < -30) p.y = height + 30;
          if (p.y > height + 30) p.y = -30;
        }

        const px = p.x + parallaxX * p.z;
        const py = p.y + parallaxY * p.z;

        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.hue;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j += 1) {
          const q = particles[j];
          const qx = q.x + parallaxX * q.z;
          const qy = q.y + parallaxY * q.z;
          const dist = Math.hypot(px - qx, py - qy);
          if (dist < 140) {
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(qx, qy);
            ctx.strokeStyle = `rgba(167, 139, 250, ${(1 - dist / 140) * 0.14})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      // Floating 3D polyhedron wireframe
      if (!prefersReducedMotion) angle += 0.005;
      const cx = width * 0.85 - parallaxX * 0.65;
      const cy = height * 0.34 - parallaxY * 0.65;
      const scale = Math.min(width, height) * 0.16;

      const rotY = angle + (mouseX - 0.5) * 0.5;
      const rotX = 0.45 + (mouseY - 0.5) * 0.4;

      const projected = vertices.map(([vx, vy, vz]) => {
        const x1 = vx * Math.cos(rotY) - vz * Math.sin(rotY);
        const z1 = vx * Math.sin(rotY) + vz * Math.cos(rotY);
        const y2 = vy * Math.cos(rotX) - z1 * Math.sin(rotX);
        const z2 = vy * Math.sin(rotX) + z1 * Math.cos(rotX);
        const perspective = 3.5 / (3.5 - z2 * 0.5);
        return [cx + x1 * scale * perspective, cy + y2 * scale * perspective] as [number, number];
      });

      ctx.strokeStyle = 'rgba(192, 132, 252, 0.24)';
      ctx.lineWidth = 1.4;
      for (const [a, b] of edges) {
        ctx.beginPath();
        ctx.moveTo(projected[a][0], projected[a][1]);
        ctx.lineTo(projected[b][0], projected[b][1]);
        ctx.stroke();
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onPointerMove);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div
        className="orb-float-1 absolute -top-28 -left-24 h-[500px] w-[500px] rounded-full blur-[120px]"
        style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.34) 0%, rgba(15,10,34,0) 72%)' }}
      />
      <div
        className="orb-float-2 absolute top-[18%] right-[-8%] h-[460px] w-[460px] rounded-full blur-[120px]"
        style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.28) 0%, rgba(15,10,34,0) 72%)' }}
      />
      <div
        className="orb-float-1 absolute bottom-[-14%] left-[26%] h-[520px] w-[520px] rounded-full blur-[130px]"
        style={{ background: 'radial-gradient(circle, rgba(79,70,229,0.26) 0%, rgba(15,10,34,0) 72%)' }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
