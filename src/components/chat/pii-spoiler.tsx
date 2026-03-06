'use client';

import { useState, useRef, useCallback } from 'react';
import { cn } from '@/lib/utils';

/**
 * Blur spoiler: PII text is blurred until clicked.
 * Click to reveal, click again to hide. Click vs selection is distinguished (no toggle on drag).
 */
export function PiiSpoiler({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const [revealed, setRevealed] = useState(false);
  const pressedRef = useRef(false);

  const toggle = useCallback(() => {
    setRevealed((v) => !v);
  }, []);

  const handleMouseDown = useCallback(() => {
    pressedRef.current = true;
  }, []);

  const handleMouseMove = useCallback(() => {
    pressedRef.current = false;
  }, []);

  const handleMouseUp = useCallback(() => {
    if (pressedRef.current && !window.getSelection()?.toString()) {
      toggle();
    }
    pressedRef.current = false;
  }, [toggle]);

  return (
    <span
      role="button"
      tabIndex={0}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={() => {
        pressedRef.current = false;
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle();
        }
      }}
      className={cn(
        'relative inline cursor-pointer select-text transition-[filter] duration-150',
        className
      )}
      style={{ userSelect: 'text' }}
      aria-label={revealed ? undefined : 'Скрытая персональная информация, нажмите чтобы показать'}
      aria-hidden={!revealed}
      data-testid="pii-spoiler"
    >
      <span
        aria-hidden={!revealed}
        className={cn(revealed ? '' : 'select-none text-white')}
        style={
          revealed
            ? {}
            : { filter: 'blur(4px)', WebkitFilter: 'blur(4px)', userSelect: 'none' }
        }
      >
        {children}
      </span>
    </span>
  );
}
