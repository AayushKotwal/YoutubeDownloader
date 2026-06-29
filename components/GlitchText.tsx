'use client';

import { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

const GLITCH_CHARS = '!@#$%^&*<>?/';

type GlitchTextProps = {
  text: string;
  className?: string;
};

export function GlitchText({ text, className }: GlitchTextProps) {
  const [display, setDisplay] = useState(text);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const glitch = (duration = 600) => {
    const start = Date.now();
    const original = text;

    const tick = () => {
      const elapsed = Date.now() - start;
      if (elapsed >= duration) {
        setDisplay(original);
        return;
      }

      const progress = elapsed / duration;
      const intensity = Math.sin(progress * Math.PI); // Peak in middle
      const numGlitched = Math.floor(intensity * 4) + 1;

      let result = original.split('');
      for (let i = 0; i < numGlitched; i++) {
        const idx = Math.floor(Math.random() * original.length);
        result[idx] = GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
      }
      setDisplay(result.join(''));

      requestAnimationFrame(tick);
    };

    tick();
  };

  useEffect(() => {
    // Mount glitch
    glitch(600);

    // Periodic subtle glitch
    const scheduleNext = () => {
      const delay = 8000 + Math.random() * 4000; // 8–12s
      intervalRef.current = setTimeout(() => {
        // Quick 40ms flicker
        const original = text;
        const idx1 = Math.floor(Math.random() * original.length);
        const idx2 = Math.floor(Math.random() * original.length);
        const char1 = original[idx1];
        const char2 = original[idx2];

        setDisplay((prev) => {
          const arr = prev.split('');
          arr[idx1] = GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
          arr[idx2] = GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
          return arr.join('');
        });

        setTimeout(() => {
          setDisplay(original);
          scheduleNext();
        }, 40);
      }, delay);
    };

    scheduleNext();

    return () => {
      if (intervalRef.current) {
        clearTimeout(intervalRef.current);
      }
    };
  }, [text]);

  return (
    <span
      className={cn(
        'glitch-text inline-block relative',
        className
      )}
      aria-label={text}
    >
      {display}
    </span>
  );
}