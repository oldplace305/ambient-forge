import { useState } from 'react';

const baseStyle = {
  width: 44, height: 44, borderRadius: '50%',
  background: 'var(--bg)', border: 'none', cursor: 'none',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  transition: 'all .25s cubic-bezier(.23,1,.32,1)',
  position: 'relative',
};

const normalShadow = '4px 4px 10px var(--shadow-dark), -4px -4px 10px var(--shadow-light)';
const activeShadow = 'inset 4px 4px 10px var(--shadow-dark), inset -4px -4px 10px var(--shadow-light), 0 0 20px rgba(92,224,184,.1)';
const hoverShadow = '5px 5px 14px var(--shadow-dark-strong), -5px -5px 14px var(--shadow-light-strong)';

export default function NeumorphButton({ children, active, onClick, ariaLabel, style: extraStyle }) {
  const [hovered, setHovered] = useState(false);

  const shadow = active ? activeShadow : hovered ? hoverShadow : normalShadow;
  const scale = active ? 'scale(.97)' : hovered ? 'scale(1.05)' : 'scale(1)';
  const strokeColor = active ? 'var(--accent-a)' : hovered ? 'rgba(255,255,255,.7)' : 'var(--text)';
  const filter = active
    ? 'drop-shadow(0 0 6px rgba(92,224,184,.3))'
    : hovered
      ? 'drop-shadow(0 0 4px rgba(255,255,255,.1))'
      : 'none';

  return (
    <button
      style={{ ...baseStyle, boxShadow: shadow, transform: scale, ...extraStyle }}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onClick={onClick}
      aria-label={ariaLabel}
    >
      <svg
        viewBox="0 0 24 24"
        style={{
          width: 16, height: 16, fill: 'none',
          stroke: strokeColor, strokeWidth: 1.5,
          strokeLinecap: 'round', strokeLinejoin: 'round',
          transition: 'stroke .3s, filter .3s',
          filter, position: 'relative', zIndex: 1,
        }}
      >
        {children}
      </svg>
    </button>
  );
}
