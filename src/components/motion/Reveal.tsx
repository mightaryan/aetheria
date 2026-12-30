import { type ReactNode, useEffect, useRef, useState } from 'react';
import { useBandScrollVar, usePrefersReducedMotion } from '../../hooks/useMotion';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}

export function Reveal({ children, className = '', delayMs = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = usePrefersReducedMotion();
  const [visible, setVisible] = useState<boolean>(reduced);

  useEffect(() => {
    if (reduced) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -48px 0px', threshold: 0.06 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reduced]);

  return (
    <div
      ref={ref}
      style={{ '--reveal-delay': `${delayMs}ms` } as React.CSSProperties}
      className={`reveal-item ${visible || reduced ? 'is-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

interface ScrollBandProps {
  index: string;
  eyebrow: string;
  children: ReactNode;
  className?: string;
  shift?: boolean;
}

export function ScrollBand({
  index,
  eyebrow,
  children,
  className = '',
  shift = false,
}: ScrollBandProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = usePrefersReducedMotion();
  useBandScrollVar(ref, '--band-p', reduced, 'viewport');

  return (
    <div ref={ref} className={`space-y-4 ${className}`}>
      <div className="flex items-center gap-3">
        <span className="type-label shrink-0 text-[#ef233c]">{index}</span>
        <span className="type-label shrink-0 text-zinc-400">{eyebrow}</span>
        <div className="band-divider">
          <div className="band-divider-fill" />
        </div>
      </div>
      <div className={shift ? 'scroll-band-shift' : ''}>{children}</div>
    </div>
  );
}
