import { useState, useEffect, useCallback } from 'react';

// グローバルにシンボル表示関数を公開
let showSymbolFn = null;

export function showEventSymbol(symbol) {
  if (showSymbolFn) showSymbolFn(symbol);
}

export default function EventSymbol() {
  const [symbol, setSymbol] = useState('');
  const [visible, setVisible] = useState(false);

  const show = useCallback((s) => {
    setSymbol(s);
    setVisible(true);
    setTimeout(() => setVisible(false), 1500);
  }, []);

  useEffect(() => {
    showSymbolFn = show;
    return () => { showSymbolFn = null; };
  }, [show]);

  return (
    <div
      style={{
        position: 'fixed', top: '50%', left: '50%',
        transform: `translate(-50%, -50%)${visible ? ' scale(1.2)' : ''}`,
        zIndex: 200, pointerEvents: 'none',
        fontSize: 56, opacity: visible ? 1 : 0,
        transition: 'opacity .3s, transform .5s cubic-bezier(.23,1,.32,1)',
        color: 'var(--text-dim)', fontFamily: "'Outfit', sans-serif",
        fontWeight: 200, textShadow: '0 0 40px currentColor',
      }}
      aria-hidden="true"
    >
      {symbol}
    </div>
  );
}
