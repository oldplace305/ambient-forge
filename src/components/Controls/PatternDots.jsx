import { useState, useEffect, useCallback } from 'react';
import { DRUM_PATTERNS } from '../../audio/drumPatterns';

let showPatternFn = null;
export function showPatternDots(current) {
  if (showPatternFn) showPatternFn(current);
}

export default function PatternDots() {
  const [visible, setVisible] = useState(false);
  const [current, setCurrent] = useState(0);

  const show = useCallback((idx) => {
    setCurrent(idx);
    setVisible(true);
  }, []);

  useEffect(() => {
    showPatternFn = show;
    return () => { showPatternFn = null; };
  }, [show]);

  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(() => setVisible(false), 2500);
    return () => clearTimeout(t);
  }, [visible, current]);

  return (
    <div
      style={{
        position: 'fixed', bottom: 96, left: '50%',
        transform: 'translateX(-50%)', zIndex: 100,
        pointerEvents: 'none', opacity: visible ? 1 : 0,
        transition: 'opacity .4s', display: 'flex', gap: 8,
        padding: '8px 14px', borderRadius: 16,
        background: 'var(--bg)',
        boxShadow: '4px 4px 10px var(--shadow-dark), -4px -4px 10px var(--shadow-light)',
      }}
      aria-hidden="true"
    >
      {DRUM_PATTERNS.map((_, i) => (
        <div
          key={i}
          style={{
            width: 6, height: 6, borderRadius: '50%',
            background: i === current ? 'var(--accent-b)' : 'var(--bg-dark)',
            boxShadow: i === current
              ? '0 0 8px rgba(224,160,80,.3)'
              : 'inset 1px 1px 2px var(--shadow-dark), inset -1px -1px 2px var(--shadow-light)',
            transform: i === current ? 'scale(1.5)' : 'scale(1)',
            transition: 'all .3s',
          }}
        />
      ))}
    </div>
  );
}
