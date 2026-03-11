import { useRef, useEffect } from 'react';
import useAppStore from '../../stores/useAppStore';
import { TRAIL_COLORS } from '../../constants/colors';

export default function TrailCanvas() {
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
    const draw = () => {
      ctx.fillStyle = 'rgba(30,32,40,.04)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const state = useAppStore.getState();
      if (state.isDown) {
        state.addTrail({ x: state.mx, y: state.my, age: 0, mode: state.mode });
      }

      state.updateTrails((trails) => {
        const next = [];
        for (const t of trails) {
          t.age++;
          if (t.age > 150) continue;
          ctx.beginPath();
          ctx.arc(t.x, t.y, 1.5 + t.age * 0.05, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${TRAIL_COLORS[t.mode]},${(1 - t.age / 150) * 0.2})`;
          ctx.fill();
          next.push(t);
        }
        return next;
      });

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
