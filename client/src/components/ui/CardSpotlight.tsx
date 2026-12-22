'use client';

import { useEffect, useRef } from 'react';

/**
 * Cursor spotlight for cards. Drop inside a `relative overflow-hidden group`
 * card; card content should be `relative`. Renders a soft radial glow that
 * follows the cursor plus a matching lit-up border edge near the cursor.
 */
export default function CardSpotlight({
  rgb = '99 102 241',
}: {
  rgb?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const host = el?.parentElement;
    if (!el || !host) return;

    const onMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      el.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
      el.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
    };
    host.addEventListener('pointermove', onMove);
    return () => host.removeEventListener('pointermove', onMove);
  }, []);

  const at = 'var(--spot-x, 50%) var(--spot-y, 50%)';

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
    >
      {/* Soft interior glow */}
      <div
        className="absolute inset-0 rounded-[inherit]"
        style={{
          background: `radial-gradient(320px circle at ${at}, rgb(${rgb} / 0.10), transparent 60%)`,
        }}
      />
      {/* Lit border edge near the cursor */}
      <div
        className="absolute inset-0 rounded-[inherit] p-px"
        style={{
          background: `radial-gradient(220px circle at ${at}, rgb(${rgb} / 0.9), transparent 70%)`,
          WebkitMask:
            'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
        }}
      />
    </div>
  );
}
