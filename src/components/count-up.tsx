import { useEffect, useRef, useState } from 'react';

const numberFormat = new Intl.NumberFormat('es-DO');

/**
 * Counts from zero to `value` the first time it scrolls into view. The server renders the final
 * number, so it is right without JavaScript and for anyone who prefers reduced motion; a screen
 * reader always gets the final number.
 */
export function CountUp({
  value,
  prefix = '',
  durationMs = 1600,
}: {
  value: number;
  prefix?: string;
  durationMs?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);
  const final = `${prefix}${numberFormat.format(value)}`;

  useEffect(() => {
    const node = ref.current;
    if (!node || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        const startedAt = performance.now();
        const tick = (now: number) => {
          const progress = Math.min(1, (now - startedAt) / durationMs);
          // Ease out: fast at first, settling on the final digits.
          setShown(Math.round(value * (1 - (1 - progress) ** 4)));
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        setShown(0);
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.5 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value, durationMs]);

  return (
    <span ref={ref} className="inline-block tabular-nums" style={{ minWidth: `${final.length}ch` }}>
      <span aria-hidden>
        {prefix}
        {numberFormat.format(shown)}
      </span>
      <span className="sr-only">{final}</span>
    </span>
  );
}
