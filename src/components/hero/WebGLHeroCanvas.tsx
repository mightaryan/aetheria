import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../../hooks/useMotion';

const VERT_SRC = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

/**
 * Lightweight liquid obsidian & brushed-silver specular field with a single
 * precision Signal-Red horizon ring (#EF233C). Zero external 3D dependencies.
 */
const FRAG_SRC = `
precision mediump float;

varying vec2 vUv;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uScroll;

float waveField(vec2 p, float t) {
  float a = sin(p.x * 2.1 + t * 0.55 + cos(p.y * 1.9 - t * 0.35) * 1.35);
  float b = cos(p.y * 2.6 - t * 0.42 + sin(p.x * 1.7 + t * 0.38) * 1.15);
  float c = sin((p.x + p.y) * 1.85 + t * 0.28);
  return (a * 0.48 + b * 0.34 + c * 0.18);
}

void main() {
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 uv = vUv;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  // Subtle pointer offset + scroll tilt
  vec2 m = (uMouse - 0.5) * vec2(aspect, 1.0) * 0.22;
  vec2 focal = p - vec2(aspect * 0.19, 0.02 - uScroll * 0.18) - m * 0.65;

  float t = uTime * 0.55;
  float h = waveField(p * 1.95 + m * 1.2 + vec2(0.0, uScroll * 0.9), t);
  float eps = 0.015;
  float hx = waveField((p + vec2(eps, 0.0)) * 1.95 + m * 1.2 + vec2(0.0, uScroll * 0.9), t);
  float hy = waveField((p + vec2(0.0, eps)) * 1.95 + m * 1.2 + vec2(0.0, uScroll * 0.9), t);

  vec3 normal = normalize(vec3((h - hx) * 7.5, (h - hy) * 7.5, 1.0));
  vec3 lightDir = normalize(vec3(0.45 + m.x * 1.2, 0.52 - m.y * 0.8, 0.72));
  vec3 viewDir = vec3(0.0, 0.0, 1.0);
  vec3 halfVec = normalize(lightDir + viewDir);

  float diff = clamp(dot(normal, lightDir), 0.0, 1.0);
  float spec = pow(clamp(dot(normal, halfVec), 0.0, 1.0), 42.0);
  float fresnel = pow(1.0 - clamp(normal.z, 0.0, 1.0), 2.4);

  // Obsidian carbon base -> liquid brushed silver specular ridges
  vec3 obsidian = vec3(0.024, 0.024, 0.032);
  vec3 graphite = vec3(0.11, 0.115, 0.135);
  vec3 silver = vec3(0.84, 0.86, 0.90);

  vec3 col = mix(obsidian, graphite, smoothstep(-0.35, 0.65, h) * 0.42 + diff * 0.16);
  col += silver * (spec * 0.52 + fresnel * 0.22);

  // Precision machined orbital ring on the right focal plane
  float dist = length(focal);
  float ring = exp(-pow(abs(dist - 0.34 - sin(t * 0.7) * 0.014) * 58.0, 2.0));
  float outerRing = exp(-pow(abs(dist - 0.52) * 85.0, 2.0)) * 0.42;
  float innerGlow = exp(-dist * dist * 5.2) * 0.12;

  // Razor-thin hairline Signal Red (#EF233C) accent arc + subtle horizon pulse
  float angle = atan(focal.y, focal.x);
  float arcMask = smoothstep(-0.5, 0.75, cos(angle - t * 0.65));
  vec3 crimson = vec3(0.937, 0.137, 0.235);

  col += crimson * ring * (0.28 + arcMask * 0.78);
  col += crimson * innerGlow * 0.72;
  col += silver * outerRing * 0.52;

  // Faint crimson laser hairline tracing horizon contour
  float horizon = exp(-pow(abs(uv.y - (0.14 + uScroll * 0.14) + h * 0.018) * 140.0, 2.0));
  float horizonFade = smoothstep(0.05, 0.55, uv.x) * (1.0 - smoothstep(0.75, 1.0, uv.x));
  col += crimson * horizon * horizonFade * 0.38;

  // Crisp subtle film grain & edge vignette for hardware finish
  float vign = 1.0 - smoothstep(0.38, 1.18, length((uv - 0.5) * vec2(1.05, 1.15)));
  col *= (0.76 + 0.24 * vign);

  // Soft left-side darkness scrim so display typography reads effortlessly
  float textMask = smoothstep(0.05, 0.62, uv.x);
  col = mix(col * 0.58, col, textMask);

  gl_FragColor = vec4(col, 1.0);
}
`;

function StaticHeroFallback() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#060609]"
      aria-hidden="true"
    >
      {/* Brushed silver radial sheen + obsidian carbon wash */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 76% 48%, rgba(239,35,60,0.16) 0%, rgba(16,17,22,0.5) 36%, rgba(5,5,7,0.96) 72%), radial-gradient(circle at 22% 18%, rgba(226,230,238,0.08) 0%, transparent 45%)',
        }}
      />
      <div className="steel-grid-bg absolute inset-0 opacity-65" />
      <svg
        viewBox="0 0 1200 460"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="silverArc" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="rgba(244,245,247,0.34)" />
            <stop offset="55%" stopColor="rgba(160,166,178,0.12)" />
            <stop offset="100%" stopColor="rgba(244,245,247,0.02)" />
          </linearGradient>
          <linearGradient id="crimsonArc" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(239,35,60,0.05)" />
            <stop offset="48%" stopColor="rgba(239,35,60,0.85)" />
            <stop offset="100%" stopColor="rgba(239,35,60,0.08)" />
          </linearGradient>
        </defs>
        <circle cx="885" cy="230" r="195" fill="none" stroke="url(#silverArc)" strokeWidth="1" />
        <circle cx="885" cy="230" r="142" fill="none" stroke="url(#crimsonArc)" strokeWidth="1.75" />
        <circle
          cx="885"
          cy="230"
          r="92"
          fill="none"
          stroke="rgba(218,222,232,0.16)"
          strokeDasharray="4 6"
          strokeWidth="1"
        />
        <line x1="0" y1="392" x2="1200" y2="392" stroke="url(#crimsonArc)" strokeWidth="1" />
        <line x1="885" y1="15" x2="885" y2="445" stroke="rgba(218,222,232,0.07)" strokeWidth="1" />
      </svg>
    </div>
  );
}

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function WebGLHeroCanvas({ className = '' }: { className?: string }) {
  const reduced = usePrefersReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    if (reduced) {
      setFallback(true);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = (canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    }) ||
      canvas.getContext('experimental-webgl', {
        alpha: false,
        antialias: false,
      })) as WebGLRenderingContext | null;

    if (!gl) {
      setFallback(true);
      return;
    }

    const vert = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vert || !frag) {
      if (vert) gl.deleteShader(vert);
      if (frag) gl.deleteShader(frag);
      setFallback(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      setFallback(true);
      return;
    }

    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    gl.deleteShader(vert);
    gl.deleteShader(frag);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      setFallback(true);
      return;
    }

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, 'uRes');
    const uTime = gl.getUniformLocation(program, 'uTime');
    const uMouse = gl.getUniformLocation(program, 'uMouse');
    const uScroll = gl.getUniformLocation(program, 'uScroll');

    gl.useProgram(program);
    setFallback(false);

    let rafId = 0;
    let inView = true;
    let isHidden = document.hidden;
    const startMs = performance.now();
    let targetMx = 0.65;
    let targetMy = 0.48;
    let mx = targetMx;
    let my = targetMy;
    let scrollP = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.floor(rect.width * dpr));
      const h = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
    };

    resize();

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetMx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      targetMy = Math.max(0, Math.min(1, 1 - (e.clientY - rect.top) / rect.height));
    };

    const onScroll = () => {
      const rect = canvas.getBoundingClientRect();
      scrollP = Math.max(0, Math.min(1, -rect.top / Math.max(1, rect.height)));
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      setFallback(true);
    };

    const render = () => {
      rafId = 0;
      if (!inView || isHidden) return;
      const elapsed = (performance.now() - startMs) * 0.001;
      mx += (targetMx - mx) * 0.06;
      my += (targetMy - my) * 0.06;
      gl.uniform1f(uTime, elapsed);
      gl.uniform2f(uMouse, mx, my);
      gl.uniform1f(uScroll, scrollP);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      rafId = window.requestAnimationFrame(render);
    };

    const wake = () => {
      if (!rafId && inView && !isHidden) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    const onVisibility = () => {
      isHidden = document.hidden;
      if (isHidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      } else {
        wake();
      }
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              inView = entries.some((entry) => entry.isIntersecting);
              if (!inView && rafId) {
                window.cancelAnimationFrame(rafId);
                rafId = 0;
              } else {
                wake();
              }
            },
            { threshold: 0.02 }
          )
        : null;

    observer?.observe(canvas);
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    canvas.addEventListener('webglcontextlost', onContextLost, false);

    wake();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      if (buf) gl.deleteBuffer(buf);
      gl.deleteProgram(program);
    };
  }, [reduced]);

  if (reduced || fallback) {
    return <StaticHeroFallback />;
  }

  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden bg-[#060609] ${className}`} aria-hidden="true">
      <canvas ref={canvasRef} className="block h-full w-full" />
      <div className="steel-grid-bg absolute inset-0 opacity-35" />
    </div>
  );
}
