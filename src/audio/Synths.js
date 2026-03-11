import * as Tone from 'tone';
import audioEngine from './AudioEngine';
import { SCALES, getNoteFromPosition } from './scales';

// タッチ時の発音処理
export function playTouch(x, y, volume = 0.5, mode, dimension, texture) {
  if (!audioEngine.ready) return;
  const w = window.innerWidth;
  const h = window.innerHeight;
  const note = getNoteFromPosition(x, w, mode);
  const yNorm = y / h;
  const synthIndex = Math.floor(dimension * (audioEngine.padSynths.length - 1));
  const dur = 1.5 + yNorm * 5;

  // メインパッド
  audioEngine.padSynths[synthIndex].triggerAttackRelease(note, dur, undefined, volume * 0.35);

  // ハーモニクス（50%確率）
  if (Math.random() > 0.5) {
    const scale = SCALES[mode];
    const hiIndex = (scale.indexOf(note) + Math.floor(Math.random() * 5) + 3) % scale.length;
    setTimeout(() => {
      audioEngine.padSynths[(synthIndex + 1) % audioEngine.padSynths.length]
        .triggerAttackRelease(scale[hiIndex], dur * 0.6, undefined, volume * 0.2);
    }, 50 + Math.random() * 400);
  }

  // ベル（テクスチャ高め時）
  if (texture > 0.4 && Math.random() > 0.55) {
    setTimeout(() => {
      audioEngine.bellSynth.triggerAttackRelease(
        Tone.Frequency(note).transpose(12 + Math.floor(Math.random() * 12)).toNote(),
        0.8, undefined, volume * 0.15 * texture
      );
    }, Math.random() * 200);
  }

  // メタル（テクスチャ高め時）
  if (texture > 0.6 && Math.random() > 0.75) {
    setTimeout(() => {
      audioEngine.metalSynth.triggerAttackRelease('16n', Tone.now(), volume * 0.08 * texture);
    }, Math.random() * 300);
  }

  // プラック
  if (Math.random() > 0.65) {
    setTimeout(() => {
      audioEngine.pluckSynth.triggerAttackRelease(
        Tone.Frequency(note).transpose(Math.random() > 0.5 ? 12 : 0).toNote(),
        volume * 0.3
      );
    }, 100 + Math.random() * 500);
  }

  // ディープベース（下部タップ時）
  if (yNorm > 0.6 && Math.random() > 0.7) {
    audioEngine.fmDeep.triggerAttackRelease(
      Tone.Frequency(note).transpose(-12).toNote(),
      3 + Math.random() * 3, undefined, volume * 0.2
    );
  }
}

// ゴーストノート（放置時の微小発音）
export function playGhostNote(nodes, mode, dimension, texture) {
  if (!audioEngine.ready || !nodes.length) return;
  const n = nodes[Math.floor(Math.random() * nodes.length)];
  playTouch(n.x, n.y, 0.06 + Math.random() * 0.1, mode, dimension, texture);
}
