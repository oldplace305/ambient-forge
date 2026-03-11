import { useCallback, useRef } from 'react';
import * as Tone from 'tone';
import useAppStore from '../../stores/useAppStore';
import audioEngine from '../../audio/AudioEngine';
import drumEngine from '../../audio/DrumEngine';
import { playTouch } from '../../audio/Synths';
import { SCALES } from '../../audio/scales';
import NeumorphButton from './NeumorphButton';
import DrumRing from './DrumRing';
import { showPatternDots } from './PatternDots';

export default function ControlBar() {
  const arpOn = useAppStore((s) => s.arpOn);
  const drumOn = useAppStore((s) => s.drumOn);
  const recording = useAppStore((s) => s.recording);
  const arpLoopRef = useRef(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);

  // 散乱
  const handleScatter = useCallback(() => {
    const nodes = useAppStore.getState().nodes;
    const { mode, dimension, texture } = useAppStore.getState();
    for (const n of nodes) {
      n.vx = (Math.random() - 0.5) * 10;
      n.vy = (Math.random() - 0.5) * 10;
      playTouch(n.x, n.y, 0.08, mode, dimension, texture);
    }
  }, []);

  // モード切替
  const handleMode = useCallback(() => {
    useAppStore.getState().nextMode();
    const mode = useAppStore.getState().mode;
    audioEngine.updateDroneForMode(mode);
  }, []);

  // アルペジエーター
  const handleArp = useCallback(() => {
    const newArpOn = !useAppStore.getState().arpOn;
    useAppStore.getState().toggleArp();
    if (newArpOn) {
      let step = 0;
      arpLoopRef.current = new Tone.Loop((time) => {
        const { nodes, mode } = useAppStore.getState();
        if (!nodes.length) return;
        const nd = nodes[step % nodes.length];
        const sc = SCALES[mode];
        const note = sc[Math.max(0, Math.min(sc.length - 1, Math.floor(nd.x / window.innerWidth * sc.length)))];
        const v = 0.1 + Math.random() * 0.15;
        audioEngine.padSynths[step % audioEngine.padSynths.length]
          .triggerAttackRelease(note, '2n', time, v);
        if (step % 3 === 0) {
          audioEngine.bellSynth.triggerAttackRelease(
            Tone.Frequency(note).transpose(12).toNote(), '4n', time + 0.05, v * 0.4
          );
        }
        if (Math.random() > 0.6) {
          audioEngine.pluckSynth.triggerAttackRelease(note, v * 0.5);
        }
        // ノードのビジュアルフィードバック
        Tone.Draw.schedule(() => {
          if (nd.el) {
            nd.el.style.transform = 'scale(1.3, .8)';
            setTimeout(() => { if (nd.el) nd.el.style.transform = ''; }, 400);
          }
        }, time);
        step++;
      }, '4n');
      arpLoopRef.current.start();
      if (Tone.Transport.state !== 'started') Tone.Transport.start();
    } else {
      if (arpLoopRef.current) {
        arpLoopRef.current.stop();
        arpLoopRef.current.dispose();
        arpLoopRef.current = null;
      }
    }
  }, []);

  // ドラム
  const handleDrum = useCallback(() => {
    const newDrumOn = !useAppStore.getState().drumOn;
    useAppStore.getState().toggleDrum();
    if (newDrumOn) {
      const patIdx = useAppStore.getState().drumPattern;
      drumEngine.onStep((step, tracks, isKick) => {
        const dots = document.querySelectorAll('.drum-dot');
        dots.forEach((d, i) => {
          d.classList.remove('active-step', 'hit');
          if (i === step % dots.length) d.classList.add('active-step');
        });
        for (const [, seq] of Object.entries(tracks)) {
          if (step < seq.length && seq[step] !== '.') {
            const di = step % dots.length;
            if (dots[di]) dots[di].classList.add('hit');
          }
        }
        if (isKick) {
          const bp = document.getElementById('beat-pulse');
          if (bp) {
            bp.classList.add('kick');
            setTimeout(() => bp.classList.remove('kick'), 80);
          }
        }
      });
      drumEngine.start(patIdx);
      showPatternDots(patIdx);
    } else {
      drumEngine.stop();
      document.querySelectorAll('.drum-dot').forEach((d) => d.classList.remove('active-step', 'hit'));
    }
  }, []);

  // ドラムパターン切替
  const handleDrumNext = useCallback(() => {
    useAppStore.getState().nextDrumPattern();
    const patIdx = useAppStore.getState().drumPattern;
    showPatternDots(patIdx);
    if (useAppStore.getState().drumOn) {
      drumEngine.stop();
      drumEngine.start(patIdx);
    }
  }, []);

  // 録音
  const handleRec = useCallback(() => {
    if (!audioEngine.ready) return;
    const isRecording = useAppStore.getState().recording;
    if (!isRecording) {
      chunksRef.current = [];
      recorderRef.current = new MediaRecorder(audioEngine.dest.stream);
      recorderRef.current.ondataavailable = (e) => chunksRef.current.push(e.data);
      recorderRef.current.onstop = () => {
        useAppStore.getState().setRecordedBlob(
          new Blob(chunksRef.current, { type: 'audio/webm' })
        );
      };
      recorderRef.current.start();
      useAppStore.getState().setRecording(true);
    } else {
      recorderRef.current?.stop();
      useAppStore.getState().setRecording(false);
    }
  }, []);

  // ダウンロード
  const handleDownload = useCallback(() => {
    const blob = useAppStore.getState().recordedBlob;
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ambient_${Date.now()}.webm`;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  return (
    <div
      style={{
        position: 'fixed', bottom: 28, left: '50%',
        transform: 'translateX(-50%)', display: 'flex', gap: 16,
        zIndex: 100, padding: '14px 22px', borderRadius: 28,
        background: 'var(--bg)',
        boxShadow: '8px 8px 20px var(--shadow-dark-strong), -8px -8px 20px var(--shadow-light), inset 1px 1px 2px var(--shadow-light), inset -1px -1px 2px var(--shadow-dark)',
      }}
      aria-label="Controls"
    >
      {/* 散乱 */}
      <NeumorphButton onClick={handleScatter} ariaLabel="Scatter nodes">
        <path d="M12 2L12 8M12 16L12 22M2 12L8 12M16 12L22 12M4.93 4.93L9.17 9.17M14.83 14.83L19.07 19.07M19.07 4.93L14.83 9.17M9.17 14.83L4.93 19.07" />
      </NeumorphButton>

      {/* モード */}
      <NeumorphButton onClick={handleMode} ariaLabel="Change mode">
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
      </NeumorphButton>

      {/* アルペジエーター */}
      <NeumorphButton active={arpOn} onClick={handleArp} ariaLabel="Toggle arpeggiator">
        <path d="M3 18l4-6 4 4 4-8 6 10" />
      </NeumorphButton>

      {/* ドラム */}
      <NeumorphButton active={drumOn} onClick={handleDrum} ariaLabel="Toggle drums" style={{ position: 'relative' }}>
        <rect x="3" y="14" width="4" height="6" rx="1" />
        <rect x="10" y="10" width="4" height="10" rx="1" />
        <rect x="17" y="6" width="4" height="14" rx="1" />
        <DrumRing />
      </NeumorphButton>

      {/* ドラムパターン切替 */}
      <NeumorphButton onClick={handleDrumNext} ariaLabel="Next drum pattern">
        <path d="M9 6l6 6-6 6" />
      </NeumorphButton>

      {/* 録音 */}
      <NeumorphButton active={recording} onClick={handleRec} ariaLabel="Record">
        <circle cx="12" cy="12" r="6" />
      </NeumorphButton>

      {/* ダウンロード */}
      <NeumorphButton onClick={handleDownload} ariaLabel="Download recording">
        <path d="M12 3v12M12 15l-4-4M12 15l4-4M4 19h16" />
      </NeumorphButton>
    </div>
  );
}
