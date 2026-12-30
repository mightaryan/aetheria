import { type RefObject, useEffect, useState } from 'react';

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

/**
 * Writes normalized document scroll progress (0..1) directly to --page-progress on <html>
 * using requestAnimationFrame coalescing so zero React re-renders happen while scrolling.
 */
export function useGlobalScrollProgress(disabled = false): void {
  useEffect(() => {
    const root = document.documentElement;
    if (disabled) {
      root.style.setProperty('--page-progress', '0');
      return;
    }

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const maxScroll = Math.max(1, root.scrollHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      root.style.setProperty('--page-progress', p.toFixed(4));
    };

    const schedule = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [disabled]);
}

/**
 * Writes a band's viewport scroll progress (0 entering bottom -> 1 exiting top)
 * directly to a CSS custom property without triggering React re-renders.
 */
export function useBandScrollVar(
  ref: RefObject<HTMLElement | null>,
  cssVar: string,
  disabled = false,
  mode: 'viewport' | 'hero' = 'viewport'
): void {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (disabled) {
      el.style.setProperty(cssVar, mode === 'hero' ? '0' : '0.5');
      return;
    }

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const node = ref.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      let progress = 0;
      if (mode === 'hero') {
        progress = Math.max(0, Math.min(1, -rect.top / Math.max(1, rect.height)));
      } else {
        progress = Math.max(0, Math.min(1, (vh - rect.top) / Math.max(1, vh + rect.height)));
      }
      node.style.setProperty(cssVar, progress.toFixed(4));
    };

    const schedule = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [ref, cssVar, disabled, mode]);
}
