import { useState, useEffect, useCallback } from 'react';

let flashFn = null;
export function flashScreen(opacity = 0.06) {
  if (flashFn) flashFn(opacity);
}

export default function FlashOverlay() {
  const [opacity, setOpacity] = useState(0);

  const flash = useCallback((o) => {
    setOpacity(o);
    setTimeout(() => setOpacity(0), 150);
  }, []);

  useEffect(() => {
    flashFn = flash;
    return () => { flashFn = null; };
  }, [flash]);

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 8,
        pointerEvents: 'none',
        opacity,
        transition: 'opacity .15s',
        background: 'rgba(255,255,255,.06)',
        mixBlendMode: 'overlay',
      }}
      aria-hidden="true"
    />
  );
}
