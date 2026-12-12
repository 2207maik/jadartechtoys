'use client';

import { useEffect, useState } from 'react';

export default function Snowfall() {
  const [flakes, setFlakes] = useState<number[]>([]);

  useEffect(() => {
    setFlakes(Array.from({ length: 28 }, (_, i) => i));
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {flakes.map((i) => {
        const left = `${(i * 3.7) % 100}%`;
        const duration = `${8 + (i % 7)}s`;
        const delay = `${(i % 5) * 1.2}s`;
        const size = i % 2 === 0 ? 'w-2 h-2' : 'w-3 h-3';

        return (
          <span
            key={i}
            style={{ left, animationDuration: duration, animationDelay: delay }}
            className={`absolute -top-4 rounded-full bg-sky-200/80 shadow-sm animate-bounce ${size}`}
          />
        );
      })}
    </div>
  );
}
