import { useRef, useEffect } from 'react';
import useAppStore from '../../stores/useAppStore';

export default function CustomCursor() {
  const ref = useRef(null);

  useEffect(() => {
    const unsubMove = useAppStore.subscribe(
      (s) => ({ mx: s.mx, my: s.my }),
      ({ mx, my }) => {
        if (ref.current) {
          ref.current.style.left = mx + 'px';
          ref.current.style.top = my + 'px';
        }
      }
    );
    const unsubDown = useAppStore.subscribe(
      (s) => s.isDown,
      (isDown) => {
        if (ref.current) {
          if (isDown) {
            ref.current.style.width = '44px';
            ref.current.style.height = '44px';
            ref.current.style.boxShadow = '4px 4px 12px var(--shadow-dark), -4px -4px 12px var(--shadow-light), inset 0 0 20px rgba(224,160,80,.2), 0 0 30px rgba(224,160,80,.08)';
          } else {
            ref.current.style.width = '22px';
            ref.current.style.height = '22px';
            ref.current.style.boxShadow = '3px 3px 8px var(--shadow-dark), -3px -3px 8px var(--shadow-light), inset 0 0 8px rgba(92,224,184,.15)';
          }
        }
      }
    );

    return () => { unsubMove(); unsubDown(); };
  }, []);

  return (
    <div
      ref={ref}
      style={{
        position: 'fixed', width: 22, height: 22, borderRadius: '50%',
        pointerEvents: 'none', zIndex: 9999,
        transform: 'translate(-50%, -50%)',
        background: 'var(--bg-light)',
        boxShadow: '3px 3px 8px var(--shadow-dark), -3px -3px 8px var(--shadow-light), inset 0 0 8px rgba(92,224,184,.15)',
        transition: 'width .3s, height .3s, box-shadow .3s',
      }}
      aria-hidden="true"
    />
  );
}
