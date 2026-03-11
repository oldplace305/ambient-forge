import { useRef, useEffect } from 'react';

export default function DrumRing() {
  const ringRef = useRef(null);

  useEffect(() => {
    if (!ringRef.current) return;
    ringRef.current.innerHTML = '';
    for (let i = 0; i < 16; i++) {
      const dot = document.createElement('div');
      dot.className = 'drum-dot';
      const angle = (Math.PI * 2 / 16) * i - Math.PI / 2;
      const radius = 27;
      dot.style.left = (22 + Math.cos(angle) * radius - 2) + 'px';
      dot.style.top = (22 + Math.sin(angle) * radius - 2) + 'px';
      ringRef.current.appendChild(dot);
    }
  }, []);

  return (
    <div
      ref={ringRef}
      style={{
        position: 'absolute', inset: -8,
        borderRadius: '50%', pointerEvents: 'none',
      }}
      aria-hidden="true"
    />
  );
}

// ドラムドットのCSS（global.cssにも追加）
export const drumDotStyles = `
.drum-dot {
  position: absolute; width: 4px; height: 4px; border-radius: 50%;
  background: var(--bg-dark);
  box-shadow: inset 1px 1px 2px var(--shadow-dark), inset -1px -1px 2px var(--shadow-light);
  transition: all .1s;
}
.drum-dot.hit {
  background: var(--accent-b);
  box-shadow: 0 0 6px rgba(224,160,80,.4);
  transform: scale(1.6);
}
.drum-dot.active-step {
  background: var(--accent-a);
  box-shadow: 0 0 4px rgba(92,224,184,.3);
  transform: scale(1.3);
}
`;
