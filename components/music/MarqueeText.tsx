'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { usePreferencesStore } from '@/stores/preferences';

export function MarqueeText({ text, className }: { text: string; className?: string }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLSpanElement | null>(null);
  const [overflowPx, setOverflowPx] = useState(0);
  const reducedMotion = usePreferencesStore((s) => s.reducedMotion);

  useEffect(() => {
    const container = containerRef.current;
    const content = textRef.current;
    if (!container || !content) return;
    const diff = content.scrollWidth - container.clientWidth;
    setOverflowPx(diff > 6 ? diff + 16 : 0);
  }, [text]);

  const shouldAnimate = overflowPx > 0 && !reducedMotion;

  return (
    <div ref={containerRef} className={cn('w-full overflow-hidden whitespace-nowrap', className)}>
      <span
        ref={textRef}
        style={
          shouldAnimate
            ? ({ '--marquee-shift': `-${overflowPx}px` } as React.CSSProperties)
            : undefined
        }
        className={cn(
          'inline-block',
          shouldAnimate ? 'animate-marquee' : 'block truncate',
        )}
      >
        {text}
      </span>
    </div>
  );
}
