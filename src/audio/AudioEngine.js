import * as Tone from 'tone';

// シングルトン音声エンジン
// Zustandストアの外に置き、React外からもアクセス可能にする
class AudioEngine {
  constructor() {
    this.ready = false;
    this.master = null;
    this.reverb = null;
    this.delay = null;
    this.chorus = null;
    this.pitchShift = null;
    this.autoFilter = null;
    this.chebyshev = null;
    this.dest = null;

    // シンセ
    this.drone1 = null;
    this.drone2 = null;
    this.noiseSynth = null;
    this.padSynths = [];
    this.bellSynth = null;
    this.metalSynth = null;
    this.pluckSynth = null;
    this.fmDeep = null;

    // イベント用シンセ
    this.crashSynth = null;
    this.subBoom = null;
    this.reversePad = null;
    this.glitchSynth = null;
    this.choirPad = null;

    // ドラム
    this.drumKick = null;
    this.drumSnare = null;
    this.drumHat = null;
    this.drumOpenHat = null;
    this.drumRim = null;
    this.drumPerc = null;
    this.drumGain = null;
    this.drumReverb = null;
    this.drumDelay = null;

    // LFO
    this.lfo1 = null;
    this.lfo2 = null;
    this.lfo3 = null;
  }

  async init() {
    if (this.ready) return;
    await Tone.start();

    // マスターチェーン
    this.master = new Tone.Gain(0.55);
    this.reverb = new Tone.Reverb({ decay: 12, wet: 0.6, preDelay: 0.08 }).connect(this.master);
    this.delay = new Tone.FeedbackDelay({ delayTime: '4n.', feedback: 0.32, wet: 0.2 }).connect(this.reverb);
    this.pitchShift = new Tone.PitchShift({ pitch: -5, wet: 0.15, windowSize: 0.08 }).connect(this.delay);
    this.chorus = new Tone.Chorus({ frequency: 0.15, depth: 0.8, wet: 0.25 }).connect(this.pitchShift);
    this.autoFilter = new Tone.AutoFilter({ frequency: 0.08, depth: 0.6, wet: 0.2, baseFrequency: 200, octaves: 4 }).connect(this.chorus).start();
    this.chebyshev = new Tone.Chebyshev({ order: 2, wet: 0.05 }).connect(this.autoFilter);

    // メディアストリーム（録音用）
    this.dest = Tone.context.createMediaStreamDestination();
    this.master.connect(Tone.Destination);
    this.master.connect(this.dest);

    // ドローン1: FMSynth
    this.drone1 = new Tone.FMSynth({
      harmonicity: 0.5, modulationIndex: 3,
      envelope: { attack: 6, decay: 0, sustain: 1, release: 8 },
      modulation: { type: 'sine' }, oscillator: { type: 'sine' }, volume: -26,
    }).connect(this.chebyshev);

    // ドローン2: Detunedsaw
    this.drone2 = new Tone.Synth({
      oscillator: { type: 'fatsawtooth', spread: 20, count: 3 },
      envelope: { attack: 8, decay: 0, sustain: 1, release: 10 }, volume: -34,
    }).connect(this.chebyshev);

    // ピンクノイズテクスチャ
    const noiseFilter = new Tone.AutoFilter({ frequency: 0.03, depth: 0.9, baseFrequency: 80, octaves: 5, wet: 1 }).start();
    noiseFilter.connect(new Tone.Gain(0.15).connect(this.reverb));
    this.noiseSynth = new Tone.Noise({ type: 'pink', volume: -38 }).connect(noiseFilter);
    this.noiseSynth.start();

    // 4つのFMパッドシンセ
    const padConfigs = [
      { osc: 'sine', h: 1.5, m: 1, a: 2, v: -18 },
      { osc: 'triangle', h: 2, m: 0.5, a: 3, v: -20 },
      { osc: 'fatsine', h: 0.5, m: 3, a: 4, v: -22 },
      { osc: 'amsine', h: 1, m: 2, a: 1.5, v: -19 },
    ];
    this.padSynths = padConfigs.map((c) =>
      new Tone.PolySynth(Tone.FMSynth, {
        maxPolyphony: 8,
        voice: {
          harmonicity: c.h, modulationIndex: c.m,
          envelope: { attack: c.a, decay: 3, sustain: 0.35, release: 6 },
          oscillator: { type: c.osc }, volume: c.v,
        },
      }).connect(this.chebyshev)
    );

    // ベルシンセ（煌めき用リバーブ）
    const bellReverb = new Tone.Reverb({ decay: 4, wet: 0.35 }).connect(new Tone.Gain(0.3).connect(this.master));
    this.bellSynth = new Tone.PolySynth(Tone.FMSynth, {
      maxPolyphony: 6,
      voice: {
        harmonicity: 5.07, modulationIndex: 8,
        envelope: { attack: 0.01, decay: 2.5, sustain: 0, release: 3 },
        oscillator: { type: 'sine' }, volume: -22,
      },
    }).connect(bellReverb);

    // メタルシンセ
    this.metalSynth = new Tone.MetalSynth({
      frequency: 200, envelope: { attack: 0.005, decay: 1.2, release: 1.5 },
      harmonicity: 5.1, modulationIndex: 16, resonance: 3000, octaves: 2, volume: -28,
    }).connect(bellReverb);

    // プラックシンセ
    this.pluckSynth = new Tone.PluckSynth({
      attackNoise: 1.5, dampening: 3500, resonance: 0.96, volume: -16,
    }).connect(this.delay);

    // FM Deep Bass
    this.fmDeep = new Tone.FMSynth({
      harmonicity: 0.25, modulationIndex: 6,
      envelope: { attack: 2, decay: 4, sustain: 0.2, release: 5 },
      oscillator: { type: 'sine' }, volume: -24,
    }).connect(this.reverb);

    // イベント用シンセ
    this.crashSynth = new Tone.MetalSynth({
      frequency: 800, envelope: { attack: 0.01, decay: 4, release: 3 },
      harmonicity: 3, modulationIndex: 32, resonance: 8000, octaves: 3, volume: -20,
    }).connect(this.reverb);

    this.subBoom = new Tone.MembraneSynth({
      pitchDecay: 0.08, octaves: 6,
      envelope: { attack: 0.005, decay: 1.5, sustain: 0, release: 2 }, volume: -14,
    }).connect(this.reverb);

    this.reversePad = new Tone.PolySynth(Tone.FMSynth, {
      maxPolyphony: 4,
      voice: {
        harmonicity: 2, modulationIndex: 4,
        envelope: { attack: 3, decay: 0.5, sustain: 0.1, release: 0.3 },
        oscillator: { type: 'fatsine' }, volume: -16,
      },
    }).connect(new Tone.Reverb({ decay: 8, wet: 0.8 }).connect(this.master));

    this.glitchSynth = new Tone.NoiseSynth({
      noise: { type: 'white' },
      envelope: { attack: 0.001, decay: 0.08, sustain: 0, release: 0.05 }, volume: -18,
    }).connect(new Tone.BitCrusher({ bits: 3 }).connect(this.master));

    this.choirPad = new Tone.PolySynth(Tone.AMSynth, {
      maxPolyphony: 6,
      voice: {
        harmonicity: 1.5,
        envelope: { attack: 4, decay: 2, sustain: 0.6, release: 8 },
        oscillator: { type: 'fatsine', spread: 40 }, volume: -20,
      },
    }).connect(this.reverb);

    // ドラムエンジン
    this.drumGain = new Tone.Gain(0.45);
    this.drumReverb = new Tone.Reverb({ decay: 2.5, wet: 0.25 }).connect(this.drumGain);
    this.drumDelay = new Tone.FeedbackDelay({ delayTime: '8n.', feedback: 0.15, wet: 0.1 }).connect(this.drumReverb);
    this.drumGain.connect(this.master);

    this.drumKick = new Tone.MembraneSynth({
      pitchDecay: 0.06, octaves: 5,
      envelope: { attack: 0.003, decay: 0.35, sustain: 0, release: 0.4 }, volume: -10,
    }).connect(this.drumReverb);

    this.drumSnare = new Tone.NoiseSynth({
      noise: { type: 'pink' },
      envelope: { attack: 0.005, decay: 0.18, sustain: 0, release: 0.12 }, volume: -16,
    }).connect(this.drumDelay);

    const hatFilter = new Tone.Filter({ frequency: 8000, type: 'highpass' }).connect(this.drumGain);
    this.drumHat = new Tone.NoiseSynth({
      noise: { type: 'white' },
      envelope: { attack: 0.001, decay: 0.04, sustain: 0, release: 0.02 }, volume: -22,
    }).connect(hatFilter);

    const openHatFilter = new Tone.Filter({ frequency: 6000, type: 'highpass' }).connect(this.drumDelay);
    this.drumOpenHat = new Tone.NoiseSynth({
      noise: { type: 'white' },
      envelope: { attack: 0.001, decay: 0.2, sustain: 0.05, release: 0.15 }, volume: -20,
    }).connect(openHatFilter);

    this.drumRim = new Tone.MetalSynth({
      frequency: 400, envelope: { attack: 0.001, decay: 0.06, release: 0.05 },
      harmonicity: 5, modulationIndex: 12, resonance: 5000, octaves: 1, volume: -22,
    }).connect(this.drumGain);

    this.drumPerc = new Tone.MembraneSynth({
      pitchDecay: 0.01, octaves: 2,
      envelope: { attack: 0.002, decay: 0.1, sustain: 0, release: 0.08 }, volume: -20,
    }).connect(this.drumDelay);

    // LFO（微妙な揺らぎ）
    this.lfo1 = new Tone.LFO({ frequency: 0.03, min: -30, max: -22 }).start();
    this.lfo1.connect(this.drone1.volume);
    this.lfo2 = new Tone.LFO({ frequency: 0.02, min: 0.1, max: 0.45 }).start();
    this.lfo2.connect(this.delay.feedback);
    this.lfo3 = new Tone.LFO({ frequency: 0.04, min: 0.1, max: 0.3 }).start();
    this.lfo3.connect(this.chorus.wet);

    // ドローン発音
    this.drone1.triggerAttack('C2');
    this.drone2.triggerAttack('C1');

    this.ready = true;
  }

  // スライダー反映
  applyDimension(value) {
    if (!this.ready) return;
    this.reverb.wet.value = 0.3 + value * 0.5;
    this.delay.feedback.value = 0.15 + value * 0.35;
    this.pitchShift.wet.value = 0.05 + value * 0.2;
  }

  applyTexture(value) {
    if (!this.ready) return;
    this.chebyshev.wet.value = value * 0.12;
    this.autoFilter.wet.value = value * 0.35;
    this.chorus.wet.value = 0.1 + value * 0.3;
    this.noiseSynth.volume.value = -42 + value * 10;
  }

  // ドローンのノイズタイプ切替
  updateDroneForMode(mode) {
    if (!this.ready) return;
    this.drone1.setNote('C2');
    this.drone2.setNote('C1');
    this.noiseSynth.type = ['pink', 'brown', 'white', 'pink', 'brown'][mode];
  }
}

// シングルトンエクスポート
const audioEngine = new AudioEngine();
export default audioEngine;
