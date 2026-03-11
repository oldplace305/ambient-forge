import { useEffect, useRef } from 'react';
import useAppStore from './stores/useAppStore';
import audioEngine from './audio/AudioEngine';
import { checkEvents } from './events/EventSystem';

import CosmosCanvas from './components/Canvas/CosmosCanvas';
import TrailCanvas from './components/Canvas/TrailCanvas';
import ConnectionCanvas from './components/Canvas/ConnectionCanvas';
import NodeField from './components/Nodes/NodeField';
import ControlBar from './components/Controls/ControlBar';
import PatternDots from './components/Controls/PatternDots';
import DimensionSlider from './components/Sliders/DimensionSlider';
import TextureSlider from './components/Sliders/TextureSlider';
import WaveRing from './components/Effects/WaveRing';
import ModeShape from './components/Effects/ModeShape';
import EventSymbol from './components/Effects/EventSymbol';
import FlashOverlay from './components/Effects/FlashOverlay';
import CustomCursor from './components/Cursor/CustomCursor';
import SplashScreen from './components/Splash/SplashScreen';

export default function App() {
  const started = useAppStore((s) => s.started);
  const recording = useAppStore((s) => s.recording);
  const lastNodeTimeRef = useRef(0);

  // ポインターイベント
  useEffect(() => {
    const handlePointerMove = (e) => {
      useAppStore.getState().setPointer(e.clientX, e.clientY);

      // スライダードラッグ中
      const dragging = useAppStore.getState().dragging;
      if (dragging) {
        const isD = dragging === 'dimension';
        const track = document.querySelector(`[aria-label="${isD ? 'Space depth' : 'Texture amount'}"]`);
        if (track) {
          const rect = track.getBoundingClientRect();
          const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
          const val = 1 - y;
          if (isD) {
            useAppStore.getState().setDimension(val);
            audioEngine.applyDimension(val);
          } else {
            useAppStore.getState().setTexture(val);
            audioEngine.applyTexture(val);
          }
        }
      }

      // ドラッグ中のノード生成
      if (useAppStore.getState().isDown && !dragging && Date.now() - lastNodeTimeRef.current > 180) {
        lastNodeTimeRef.current = Date.now();
        if (window.__createNode) {
          window.__createNode(e.clientX, e.clientY);
        }
      }
    };

    const handlePointerDown = (e) => {
      const state = useAppStore.getState();
      if (state.dragging) return;
      if (e.target.closest('[aria-label="Controls"]') || e.target.closest('[aria-label="Space depth"]') || e.target.closest('[aria-label="Texture amount"]')) return;
      if (!state.started) return;
      useAppStore.getState().setIsDown(true);
      if (window.__createNode) {
        window.__createNode(e.clientX, e.clientY);
      }
    };

    const handlePointerUp = () => {
      useAppStore.getState().setIsDown(false);
      useAppStore.getState().setDragging(null);
    };

    document.addEventListener('pointermove', handlePointerMove);
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('pointerup', handlePointerUp);

    return () => {
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('pointerup', handlePointerUp);
    };
  }, []);

  // イベントチェックループ
  useEffect(() => {
    let rafId;
    const loop = () => {
      if (useAppStore.getState().started) {
        checkEvents();
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <>
      <CosmosCanvas />
      <TrailCanvas />
      <ConnectionCanvas />

      {/* ビートパルス */}
      <div
        id="beat-pulse"
        style={{
          position: 'fixed', inset: 0, zIndex: 3,
          pointerEvents: 'none', opacity: 0,
          transition: 'opacity .08s',
        }}
        aria-hidden="true"
      />

      {/* リフト */}
      <div
        id="rift"
        style={{
          position: 'fixed', top: '50%', left: '50%',
          width: 0, height: 0, zIndex: 7,
          pointerEvents: 'none', borderRadius: '50%',
          transform: 'translate(-50%, -50%)',
          background: 'radial-gradient(circle, rgba(176,88,224,.2) 0%, rgba(80,144,224,.08) 40%, transparent 70%)',
          transition: 'width 1s cubic-bezier(.23,1,.32,1), height 1s cubic-bezier(.23,1,.32,1), opacity 1.5s',
          opacity: 0,
        }}
        aria-hidden="true"
      />

      {/* グリッチ */}
      <div
        id="glitch"
        style={{
          position: 'fixed', inset: 0, zIndex: 9,
          pointerEvents: 'none', opacity: 0,
          background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,.02) 2px, rgba(255,255,255,.02) 4px)',
          mixBlendMode: 'overlay',
        }}
        aria-hidden="true"
      />

      <FlashOverlay />
      <NodeField />
      <EventSymbol />
      <WaveRing />
      <ModeShape />

      {/* 録音インジケーター */}
      <div
        style={{
          position: 'fixed', top: 24, right: 24,
          width: 16, height: 16, borderRadius: '50%',
          zIndex: 100, opacity: recording ? 1 : 0,
          transition: 'opacity .3s',
          background: recording
            ? 'radial-gradient(circle at 35% 35%, #f06060, #a03030)'
            : 'var(--bg)',
          boxShadow: recording
            ? '0 0 15px rgba(224,68,68,.3), inset 1px 1px 3px rgba(255,120,120,.2)'
            : 'inset 2px 2px 4px var(--shadow-dark), inset -2px -2px 4px var(--shadow-light)',
          animation: recording ? 'rec-pulse 1.2s ease-in-out infinite' : 'none',
        }}
        aria-hidden="true"
      />

      <DimensionSlider />
      <TextureSlider />
      <PatternDots />

      {started && <ControlBar />}

      <CustomCursor />
      <SplashScreen />

      <style>{`
        @keyframes rec-pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.3); opacity: .6; }
        }
        #beat-pulse.kick {
          opacity: 1 !important;
          box-shadow: inset 0 0 120px rgba(224,160,80,.03);
        }
        #rift.open { opacity: 1 !important; }
        #glitch.active {
          animation: glitch-flash .3s steps(4) forwards !important;
        }
        @keyframes glitch-flash {
          0%   { opacity: 1; transform: translateX(-2px); }
          25%  { opacity: .8; transform: translateX(3px) skewX(1deg); }
          50%  { opacity: 1; transform: translateX(-1px); }
          75%  { opacity: .6; transform: translateX(2px); }
          100% { opacity: 0; transform: none; }
        }
      `}</style>
    </>
  );
}
