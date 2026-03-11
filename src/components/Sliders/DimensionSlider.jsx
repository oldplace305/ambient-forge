import { useRef, useCallback } from 'react';
import useAppStore from '../../stores/useAppStore';
import audioEngine from '../../audio/AudioEngine';

export default function DimensionSlider() {
  const trackRef = useRef(null);
  const dimension = useAppStore((s) => s.dimension);

  const handlePointerDown = useCallback((e) => {
    useAppStore.getState().setDragging('dimension');
    updateValue(e);
  }, []);

  const updateValue = useCallback((e) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect) return;
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const val = 1 - y;
    useAppStore.getState().setDimension(val);
    audioEngine.applyDimension(val);
  }, []);

  return (
    <div
      ref={trackRef}
      onPointerDown={handlePointerDown}
      style={{
        position: 'fixed', left: 28, top: '50%', transform: 'translateY(-50%)',
        width: 6, height: 180, borderRadius: 3, zIndex: 100, cursor: 'none',
        background: 'var(--bg)',
        boxShadow: 'inset 2px 2px 5px var(--shadow-dark), inset -2px -2px 5px var(--shadow-light)',
      }}
      aria-label="Space depth"
    >
      <div
        style={{
          position: 'absolute', left: '50%',
          top: `${(1 - dimension) * 100}%`,
          transform: 'translate(-50%, -50%)',
          width: 18, height: 18, borderRadius: '50%',
          background: 'var(--bg)', cursor: 'none',
          boxShadow: '3px 3px 8px var(--shadow-dark), -3px -3px 8px var(--shadow-light)',
        }}
      >
        <div
          style={{
            position: 'absolute', top: '50%', left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 6, height: 6, borderRadius: '50%',
            background: 'var(--bg)',
            boxShadow: 'inset 1px 1px 3px var(--shadow-dark), inset -1px -1px 3px var(--shadow-light)',
          }}
        />
      </div>
    </div>
  );
}
