import { useRef, useEffect } from 'react';
import useAppStore from '../../stores/useAppStore';

export default function WaveRing() {
  const svgRef = useRef(null);

  useEffect(() => {
    let rafId;
    const r1 = document.getElementById('ring1');
    const r2 = document.getElementById('ring2');
    const r3 = document.getElementById('ring3');

    const update = (t) => {
      const { isDown, arpOn, drumOn } = useAppStore.getState();
      const active = isDown || arpOn || drumOn;
      const boost = active ? 1 : 0;
      if (r1) r1.setAttribute('r', 80 + Math.sin(t * 0.001) * 12 + boost * 18);
      if (r2) r2.setAttribute('r', 100 + Math.cos(t * 0.0008) * 15 + boost * 22);
      if (r3) r3.setAttribute('r', 120 + Math.sin(t * 0.0006) * 10 + boost * 28);
      if (svgRef.current) {
        svgRef.current.style.opacity = active ? '0.35' : '0.06';
      }
      rafId = requestAnimationFrame(update);
    };
    rafId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <svg
      ref={svgRef}
      width="300" height="300" viewBox="0 0 300 300"
      style={{
        position: 'fixed', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)', zIndex: 2,
        pointerEvents: 'none', opacity: 0.06, transition: 'opacity .6s',
      }}
      aria-hidden="true"
    >
      <circle id="ring1" cx="150" cy="150" r="80" fill="none" stroke="rgba(92,224,184,.15)" strokeWidth=".5" />
      <circle id="ring2" cx="150" cy="150" r="100" fill="none" stroke="rgba(224,160,80,.1)" strokeWidth=".5" />
      <circle id="ring3" cx="150" cy="150" r="120" fill="none" stroke="rgba(176,88,224,.08)" strokeWidth=".5" />
    </svg>
  );
}
