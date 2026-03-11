import * as Tone from 'tone';
import audioEngine from './AudioEngine';
import { DRUM_PATTERNS } from './drumPatterns';

class DrumEngine {
  constructor() {
    this.loop = null;
    this.stepCallback = null; // UIからステップ更新コールバック受け取り用
  }

  triggerDrum(type, time, velocity = 1) {
    if (!audioEngine.ready) return;
    switch (type) {
      case 'k': audioEngine.drumKick.triggerAttackRelease('C1', '8n', time, velocity * 0.7); break;
      case 's': audioEngine.drumSnare.triggerAttackRelease('8n', time, velocity * 0.5); break;
      case 'h': audioEngine.drumHat.triggerAttackRelease('32n', time, velocity * 0.35); break;
      case 'o': audioEngine.drumOpenHat.triggerAttackRelease('8n', time, velocity * 0.4); break;
      case 'r': audioEngine.drumRim.triggerAttackRelease('32n', time, velocity * 0.25); break;
    }
  }

  start(patternIndex) {
    this.stop();
    const pattern = DRUM_PATTERNS[patternIndex];
    const stepLength = pattern.k.length;

    Tone.Transport.bpm.value = pattern.bpm;
    Tone.Transport.swing = pattern.swing;

    this.loop = new Tone.Sequence((time, step) => {
      const tracks = { k: pattern.k, s: pattern.s, h: pattern.h, o: pattern.o, r: pattern.r };
      let isKick = false;

      for (const [type, seq] of Object.entries(tracks)) {
        if (step < seq.length && seq[step] !== '.') {
          this.triggerDrum(type, time, 0.75 + Math.random() * 0.25);
          if (type === 'k') isKick = true;
        }
      }

      // UI更新コールバック（Tone.Draw経由でメインスレッド同期）
      Tone.Draw.schedule(() => {
        if (this.stepCallback) {
          this.stepCallback(step, tracks, isKick);
        }
      }, time);
    }, Array.from({ length: stepLength }, (_, i) => i), '16n');

    this.loop.start(0);
    if (Tone.Transport.state !== 'started') {
      Tone.Transport.start();
    }
  }

  stop() {
    if (this.loop) {
      this.loop.stop();
      this.loop.dispose();
      this.loop = null;
    }
  }

  onStep(callback) {
    this.stepCallback = callback;
  }
}

const drumEngine = new DrumEngine();
export default drumEngine;
