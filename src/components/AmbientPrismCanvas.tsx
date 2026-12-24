import { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  z: number;
  r: number;
  phase: number;
  speed: number;
  vx: number;
  vy: number;
  isSparkle: boolean;
  color: string;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

export function AmbientPrismCanvas({ kawaiiBoost = false }: { kawaiiBoost?: boolean }) {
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

    const palette = kawaiiBoost
      ? ['#F9A8D4', '#E9D5FF', '#C084FC', '#FFFFFF', '#A5F3FC']
      : ['#DDD6FE', '#C084FC', '#A78BFA', '#FFFFFF', '#93C5FD'];

    const starCount = width < 640 ? 28 : 58;
    const stars: Star[] = Array.from({ length: starCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      z: 0.25 + Math.random() * 0.9,
      r: i % 5 === 0 ? 2.4 + Math.random() * 1.4 : 1.0 + Math.random() * 1.3,
      phase: Math.random() * Math.PI * 2,
      speed: 0.018 + Math.random() * 0.03,
      vx: (Math.random() - 0.5) * 0.16,
      vy: -0.06 - Math.random() * 0.12,
      isSparkle: i % 5 === 0,
      color: palette[i % palette.length],
    }));

    const shootingStars: ShootingStar[] = [];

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
    let tick = 0;

    const onPointerMove = (e: MouseEvent) => {
      mouseX = e.clientX / Math.max(width, 1);
      mouseY = e.clientY / Math.max(height, 1);
    };

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onPointerMove, { passive: true });

    const drawFrame = () => {
      tick += 1;
      ctx.clearRect(0, 0, width, height);

      const parallaxX = (mouseX - 0.5) * 28;
      const parallaxY = (mouseY - 0.5) * 20;

      // Subtle 3D perspective floor grid
      ctx.strokeStyle = 'rgba(139, 92, 246, 0.07)';
      ctx.lineWidth = 1;
      const horizonY = height * 0.7;
      const vanishX = width * 0.5 - parallaxX * 0.6;
      for (let i = -7; i <= 7; i += 1) {
        ctx.beginPath();
        ctx.moveTo(vanishX + i * 28, horizonY);
        ctx.lineTo(vanishX + i * 210, height + 20);
        ctx.stroke();
      }
      for (let r = 0; r < 5; r += 1) {
        const y = horizonY + Math.pow(r / 4, 1.8) * (height - horizonY);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Twinkling glowing stars
      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        if (!prefersReducedMotion) {
          s.phase += s.speed;
          s.x += s.vx;
          s.y += s.vy;
          if (s.x < -20) s.x = width + 20;
          if (s.x > width + 20) s.x = -20;
          if (s.y < -20) s.y = height + 20;
        }

        const px = s.x + parallaxX * s.z;
        const py = s.y + parallaxY * s.z;
        const alpha = 0.28 + 0.62 * (0.5 + 0.5 * Math.sin(s.phase));

        // Soft outer star halo
        ctx.save();
        ctx.globalAlpha = alpha * 0.45;
        ctx.beginPath();
        ctx.arc(px, py, s.r * 3.1, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.fill();

        // Bright star core
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.fill();

        // Cute 4-point star flare on key sparkle stars
        if (s.isSparkle) {
          const arm = s.r * 3.6;
          ctx.strokeStyle = s.color;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(px - arm, py);
          ctx.lineTo(px + arm, py);
          ctx.moveTo(px, py - arm);
          ctx.lineTo(px, py + arm);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Occasional glowing shooting star
      if (!prefersReducedMotion && tick % 210 === 45 && shootingStars.length < 2) {
        shootingStars.push({
          x: Math.random() * width * 0.7,
          y: Math.random() * height * 0.35,
          vx: 6.5 + Math.random() * 3,
          vy: 2.6 + Math.random() * 1.6,
          life: 0,
          maxLife: 46,
        });
      }

      for (let i = shootingStars.length - 1; i >= 0; i -= 1) {
        const st = shootingStars[i];
        st.x += st.vx;
        st.y += st.vy;
        st.life += 1;
        const fade = Math.sin((st.life / st.maxLife) * Math.PI);
        const grad = ctx.createLinearGradient(st.x, st.y, st.x - st.vx * 11, st.y - st.vy * 11);
        grad.addColorStop(0, `rgba(243, 232, 255, ${0.9 * fade})`);
        grad.addColorStop(1, 'rgba(168, 85, 247, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(st.x - st.vx * 11, st.y - st.vy * 11);
        ctx.stroke();
        if (st.life >= st.maxLife) shootingStars.splice(i, 1);
      }

      // Floating 3D polyhedron wireframe
      if (!prefersReducedMotion) angle += 0.0045;
      const cx = width * 0.85 - parallaxX * 0.6;
      const cy = height * 0.34 - parallaxY * 0.6;
      const scale = Math.min(width, height) * 0.15;

      const rotY = angle + (mouseX - 0.5) * 0.45;
      const rotX = 0.44 + (mouseY - 0.5) * 0.35;

      const projected = vertices.map(([vx, vy, vz]) => {
        const x1 = vx * Math.cos(rotY) - vz * Math.sin(rotY);
        const z1 = vx * Math.sin(rotY) + vz * Math.cos(rotY);
        const y2 = vy * Math.cos(rotX) - z1 * Math.sin(rotX);
        const z2 = vy * Math.sin(rotX) + z1 * Math.cos(rotX);
        const perspective = 3.5 / (3.5 - z2 * 0.5);
        return [cx + x1 * scale * perspective, cy + y2 * scale * perspective] as [number, number];
      });

      ctx.strokeStyle = kawaiiBoost ? 'rgba(244, 114, 182, 0.24)' : 'rgba(192, 132, 252, 0.22)';
      ctx.lineWidth = 1.3;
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
  }, [kawaiiBoost]);

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div
        className="orb-float-1 absolute -top-28 -left-24 h-[480px] w-[480px] rounded-full blur-[115px]"
        style={{
          background: kawaiiBoost
            ? 'radial-gradient(circle, rgba(236,72,153,0.28) 0%, rgba(15,10,34,0) 72%)'
            : 'radial-gradient(circle, rgba(124,58,237,0.32) 0%, rgba(15,10,34,0) 72%)',
        }}
      />
      <div
        className="orb-float-2 absolute top-[18%] right-[-8%] h-[440px] w-[440px] rounded-full blur-[115px]"
        style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.26) 0%, rgba(15,10,34,0) 72%)' }}
      />
      <div
        className="orb-float-1 absolute bottom-[-14%] left-[26%] h-[500px] w-[500px] rounded-full blur-[125px]"
        style={{ background: 'radial-gradient(circle, rgba(79,70,229,0.24) 0%, rgba(15,10,34,0) 72%)' }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
