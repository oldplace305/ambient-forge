import { useRef, useEffect } from 'react';
import useAppStore from '../../stores/useAppStore';

const COLORS = [
  'rgba(92,224,184,.3)',
  'rgba(224,160,80,.3)',
  'rgba(80,144,224,.3)',
  'rgba(224,88,136,.3)',
  'rgba(176,88,224,.3)',
];

function getShape(mode, t) {
  switch (mode) {
    case 0: return `M20 ${8 + Math.sin(t * .002) * 2}L${32 + Math.cos(t * .003) * 2} 20L20 ${32 + Math.sin(t * .002) * 2}L${8 + Math.cos(t * .003) * 2} 20Z`;
    case 1: return `M${14 + Math.sin(t * .003) * 3} ${8 + Math.cos(t * .002) * 2}L${32 + Math.sin(t * .004) * 2} ${14 + Math.cos(t * .003) * 2}L${26 + Math.cos(t * .002) * 3} ${32 + Math.sin(t * .003) * 2}L${8 + Math.sin(t * .004) * 2} ${26 + Math.cos(t * .002) * 2}Z`;
    case 2: return `M20 ${6 + Math.sin(t * .004) * 3}L${30 + Math.cos(t * .003) * 2} ${16 + Math.sin(t * .002) * 2}L${25 + Math.sin(t * .003) * 2} ${34 + Math.cos(t * .004) * 2}L${15 + Math.cos(t * .002) * 2} ${34 + Math.sin(t * .003) * 2}L${10 + Math.sin(t * .004) * 2} ${16 + Math.cos(t * .003) * 2}Z`;
    case 3: return `M20 ${8 + Math.sin(t * .003) * 2}L${28 + Math.cos(t * .002) * 3} ${15 + Math.sin(t * .004) * 2}L${34 + Math.sin(t * .003) * 2} ${25 + Math.cos(t * .002) * 2}L${22 + Math.cos(t * .004) * 2} ${34 + Math.sin(t * .003) * 2}L${18 + Math.sin(t * .002) * 2} ${34 + Math.cos(t * .004) * 2}L${6 + Math.cos(t * .003) * 2} ${25 + Math.sin(t * .002) * 2}L${12 + Math.sin(t * .004) * 2} ${15 + Math.cos(t * .003) * 2}Z`;
    case 4: {
      const cx = 20, cy = 20, r = 12;
      return `M${cx + r * Math.cos(t * .002)} ${cy + r * Math.sin(t * .002)}A${r} ${r} 0 1 0 ${cx - r * Math.cos(t * .002)} ${cy - r * Math.sin(t * .002)}A${r} ${r} 0 1 0 ${cx + r * Math.cos(t * .002)} ${cy + r * Math.sin(t * .002)}Z`;
    }
    default: return '';
  }
}

export default function ModeShape() {
  const pathRef = useRef(null);

  useEffect(() => {
    let rafId;
    const update = (t) => {
      const mode = useAppStore.getState().mode;
      if (pathRef.current) {
        pathRef.current.setAttribute('d', getShape(mode, t));
        pathRef.current.setAttribute('stroke', COLORS[mode]);
      }
      rafId = requestAnimationFrame(update);
    };
    rafId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <svg
      width="36" height="36" viewBox="0 0 40 40"
      style={{
        position: 'fixed', top: 24, left: '50%',
        transform: 'translateX(-50%)', zIndex: 100,
        opacity: 0.2, pointerEvents: 'none',
      }}
      aria-hidden="true"
    >
      <path ref={pathRef} d="" fill="none" stroke="var(--text-dim)" strokeWidth=".7" />
    </svg>
  );
}
