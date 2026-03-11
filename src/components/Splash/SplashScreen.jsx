import { useState, useCallback } from 'react';
import audioEngine from '../../audio/AudioEngine';
import useAppStore from '../../stores/useAppStore';
import { playGhostNote } from '../../audio/Synths';

export default function SplashScreen() {
  const [fading, setFading] = useState(false);
  const [removed, setRemoved] = useState(false);

  const handleClick = useCallback(async () => {
    await audioEngine.init();
    useAppStore.getState().setStarted(true);
    setFading(true);

    // ゴーストノートタイマー開始
    setInterval(() => {
      if (Math.random() > 0.6) {
        const { nodes, mode, dimension, texture } = useAppStore.getState();
        playGhostNote(nodes, mode, dimension, texture);
      }
    }, 3000);

    setTimeout(() => setRemoved(true), 1500);
  }, []);

  if (removed) return null;

  return (
    <div
      onClick={handleClick}
      style={{
        position: 'fixed', inset: 0, zIndex: 10000,
        background: 'var(--bg)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: 'none',
        opacity: fading ? 0 : 1,
        transition: 'opacity 1.5s cubic-bezier(.23,1,.32,1)',
        pointerEvents: fading ? 'none' : 'auto',
      }}
      aria-label="Tap to start"
    >
      <div
        style={{
          width: 90, height: 90, borderRadius: '50%',
          background: 'var(--bg)', cursor: 'none',
          boxShadow: '10px 10px 25px var(--shadow-dark-strong), -10px -10px 25px var(--shadow-light), inset 1px 1px 2px var(--shadow-light)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          animation: 'splash-breathe 3s ease-in-out infinite',
        }}
      >
        <svg width="28" height="28" viewBox="0 0 40 40" fill="none" stroke="var(--text-dim)" strokeWidth=".8">
          <circle cx="20" cy="20" r="14" opacity=".3" />
          <circle cx="20" cy="20" r="7" opacity=".5" />
          <circle cx="20" cy="20" r="2" fill="rgba(255,255,255,.2)" stroke="none" />
        </svg>
      </div>
      <style>{`
        @keyframes splash-breathe {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.04); }
        }
      `}</style>
    </div>
  );
}
