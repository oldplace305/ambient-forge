import { useRef, useEffect } from 'react';
import useAppStore from '../../stores/useAppStore';
import { TRAIL_COLORS } from '../../constants/colors';

export default function ConnectionCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId;
    const draw = (t) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const { nodes, mode } = useAppStore.getState();
      const col = TRAIL_COLORS[mode];

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 220) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.quadraticCurveTo(
              (a.x + b.x) / 2 + Math.sin(t * 0.0005 + i * j) * 20,
              (a.y + b.y) / 2 + Math.cos(t * 0.0007 + i) * 20,
              b.x, b.y
            );
            ctx.strokeStyle = `rgba(${col},${(1 - d / 220) * 0.1 * (1 + 0.3 * Math.sin(t * 0.001 + i))})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 1 }}
      aria-hidden="true"
    />
  );
}
