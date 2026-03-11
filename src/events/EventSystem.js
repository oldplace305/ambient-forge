import * as Tone from 'tone';
import useAppStore from '../stores/useAppStore';
import audioEngine from '../audio/AudioEngine';
import { playTouch } from '../audio/Synths';
import { SCALES, getNoteFromPosition } from '../audio/scales';
import { MODE_COLORS } from '../constants/colors';
import { showEventSymbol } from '../components/Effects/EventSymbol';
import { flashScreen } from '../components/Effects/FlashOverlay';
import { burstParticles } from '../components/Nodes/NodeField';
import { recolorNodeElement } from '../components/Nodes/ClayNode';

// 衝撃波表示
function showShockwave(x, y, size, color) {
  const el = document.createElement('div');
  el.className = 'shockwave';
  el.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;border-color:${color}`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

const W = () => window.innerWidth;
const H = () => window.innerHeight;

// 10種のイベント
const EVENTS = {
  gravityFlip() {
    const state = useAppStore.getState();
    const flipped = !state.gravityFlipped;
    useAppStore.getState().setGravityFlipped(flipped);
    state.nodes.forEach((n) => { n.vy += flipped ? -6 : 6; });
    if (audioEngine.ready) audioEngine.subBoom.triggerAttackRelease('C1', '4n', undefined, 0.7);
    showShockwave(W() / 2, H() / 2, 600, 'rgba(92,224,184,.2)');
    showEventSymbol('⇅');
    flashScreen(0.06);
    setTimeout(() => useAppStore.getState().setGravityFlipped(false), 3000);
  },

  timeFreeze() {
    const state = useAppStore.getState();
    if (state.frozen) return;
    useAppStore.getState().setFrozen(true);
    const savedVelocities = state.nodes.map((n) => ({ vx: n.vx, vy: n.vy }));
    state.nodes.forEach((n) => {
      n.vx = 0; n.vy = 0;
      n.el.classList.add('frozen');
    });
    if (audioEngine.ready) audioEngine.master.gain.rampTo(0.05, 0.3);
    showEventSymbol('◈');

    setTimeout(() => {
      useAppStore.getState().setFrozen(false);
      const nodes = useAppStore.getState().nodes;
      nodes.forEach((n, i) => {
        n.el.classList.remove('frozen');
        const dx = n.x - W() / 2;
        const dy = n.y - H() / 2;
        const d = Math.sqrt(dx * dx + dy * dy) || 1;
        n.vx = dx / d * 8 + (savedVelocities[i]?.vx || 0);
        n.vy = dy / d * 8 + (savedVelocities[i]?.vy || 0);
      });
      if (audioEngine.ready) {
        audioEngine.master.gain.rampTo(0.55, 0.1);
        audioEngine.crashSynth.triggerAttackRelease('32n', Tone.now(), 0.5);
        audioEngine.subBoom.triggerAttackRelease('G0', '8n', undefined, 0.8);
      }
      showShockwave(W() / 2, H() / 2, 800, 'rgba(255,255,255,.12)');
      flashScreen(0.1);
      const { mode, dimension, texture } = useAppStore.getState();
      nodes.forEach((n) => playTouch(n.x, n.y, 0.15, mode, dimension, texture));
    }, 1800);
  },

  chainReaction() {
    const { nodes, mode, dimension, texture } = useAppStore.getState();
    if (nodes.length < 3) return;
    showEventSymbol('⟐');
    let i = 0;
    const go = () => {
      if (i >= nodes.length) return;
      const n = nodes[i];
      playTouch(n.x, n.y, 0.3, mode, dimension, texture);
      n.el.style.transform = 'scale(1.3, .75)';
      showShockwave(n.x, n.y, 150, MODE_COLORS[n.mode || mode].hex + '44');
      setTimeout(() => { if (n.el) n.el.style.transform = ''; }, 400);
      i++;
      setTimeout(go, 120 + Math.random() * 80);
    };
    go();
  },

  orbitMode() {
    const state = useAppStore.getState();
    if (state.nodes.length < 2) return;
    useAppStore.getState().setOrbiting(true);
    showEventSymbol('◎');

    const pairs = [];
    const used = new Set();
    for (let i = 0; i < state.nodes.length; i++) {
      if (used.has(i)) continue;
      let closest = -1;
      let minDist = Infinity;
      for (let j = 0; j < state.nodes.length; j++) {
        if (i === j || used.has(j)) continue;
        const dx = state.nodes[i].x - state.nodes[j].x;
        const dy = state.nodes[i].y - state.nodes[j].y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < minDist) { minDist = d; closest = j; }
      }
      if (closest >= 0 && minDist < 300) {
        pairs.push([i, closest]);
        used.add(i);
        used.add(closest);
      }
    }

    pairs.forEach(([a, b]) => {
      state.nodes[a].el.classList.add('orbiting');
      state.nodes[b].el.classList.add('orbiting');
    });

    let elapsed = 0;
    const interval = setInterval(() => {
      elapsed += 16;
      if (elapsed > 4000) {
        clearInterval(interval);
        useAppStore.getState().setOrbiting(false);
        useAppStore.getState().nodes.forEach((n) => n.el.classList.remove('orbiting'));
        return;
      }
      const nodes = useAppStore.getState().nodes;
      pairs.forEach(([ai, bi]) => {
        const a = nodes[ai];
        const b = nodes[bi];
        if (!a || !b) return;
        const cx = (a.x + b.x) / 2;
        const cy = (a.y + b.y) / 2;
        const r = Math.sqrt((a.x - cx) ** 2 + (a.y - cy) ** 2);
        const ang = Math.atan2(a.y - cy, a.x - cx) + 0.05;
        a.x = cx + Math.cos(ang) * r;
        a.y = cy + Math.sin(ang) * r;
        b.x = cx + Math.cos(ang + Math.PI) * r;
        b.y = cy + Math.sin(ang + Math.PI) * r;
        if (elapsed % 200 < 20) {
          const { mode, dimension, texture } = useAppStore.getState();
          playTouch(a.x, a.y, 0.08, mode, dimension, texture);
        }
      });
    }, 16);

    if (audioEngine.ready) {
      const scale = SCALES[state.mode];
      audioEngine.choirPad.triggerAttackRelease(
        [scale[0], scale[4], scale[8]].filter(Boolean), 4, undefined, 0.15
      );
    }
  },

  rift() {
    showEventSymbol('⊛');
    const rift = document.getElementById('rift');
    if (!rift) return;
    rift.style.width = '0';
    rift.style.height = '0';
    rift.classList.add('open');
    setTimeout(() => { rift.style.width = '400px'; rift.style.height = '400px'; }, 50);

    const cx = W() / 2;
    const cy = H() / 2;
    const state = useAppStore.getState();
    state.nodes.forEach((n) => {
      const dx = cx - n.x;
      const dy = cy - n.y;
      const d = Math.sqrt(dx * dx + dy * dy) || 1;
      n.vx += dx / d * 3;
      n.vy += dy / d * 3;
    });

    setTimeout(() => {
      useAppStore.getState().nextMode();
      const mode = useAppStore.getState().mode;
      audioEngine.updateDroneForMode(mode);
      const nodes = useAppStore.getState().nodes;
      nodes.forEach((n) => {
        const dx = n.x - cx;
        const dy = n.y - cy;
        const d = Math.sqrt(dx * dx + dy * dy) || 1;
        n.vx = dx / d * 6;
        n.vy = dy / d * 6;
        n.mode = mode;
        recolorNodeElement(n, mode);
      });
      if (audioEngine.ready) {
        audioEngine.crashSynth.triggerAttackRelease('16n', Tone.now(), 0.4);
        audioEngine.reversePad.triggerAttackRelease(SCALES[mode].slice(0, 3), 3, undefined, 0.2);
      }
      showShockwave(cx, cy, 700, 'rgba(176,88,224,.15)');
      flashScreen(0.08);
    }, 1500);

    setTimeout(() => {
      if (rift) {
        rift.classList.remove('open');
        rift.style.opacity = '0';
      }
    }, 3000);
  },

  glitch() {
    showEventSymbol('⌁');
    const glitchEl = document.getElementById('glitch');
    if (glitchEl) {
      glitchEl.classList.add('active');
      setTimeout(() => glitchEl.classList.remove('active'), 300);
    }
    useAppStore.getState().nodes.forEach((n) => {
      if (Math.random() > 0.4) {
        n.x = Math.random() * W();
        n.y = Math.random() * H();
      }
    });
    if (audioEngine.ready) {
      for (let i = 0; i < 5; i++) {
        setTimeout(() => {
          audioEngine.glitchSynth.triggerAttackRelease('32n', undefined, 0.3 + Math.random() * 0.3);
        }, i * 50);
      }
    }
    flashScreen(0.05);
  },

  silenceBloom() {
    useAppStore.getState().setSilenceMode(true);
    showEventSymbol('○');
    if (audioEngine.ready) audioEngine.master.gain.rampTo(0, 0.8);

    setTimeout(() => {
      useAppStore.getState().setSilenceMode(false);
      const mode = useAppStore.getState().mode;
      if (audioEngine.ready) {
        audioEngine.master.gain.rampTo(0.55, 2);
        const scale = SCALES[mode];
        audioEngine.choirPad.triggerAttackRelease(
          [scale[0], scale[2], scale[4], scale[7]].filter(Boolean), 6, undefined, 0.2
        );
        audioEngine.subBoom.triggerAttackRelease('C1', '2n', Tone.now() + 0.5, 0.3);
      }
      useAppStore.getState().nodes.forEach((n) => {
        n.el.style.transform = 'scale(1.4, .7)';
        setTimeout(() => { if (n.el) n.el.style.transform = ''; }, 1500);
      });
      showShockwave(W() / 2, H() / 2, 900, 'rgba(255,255,255,.06)');
    }, 2500);
  },

  reverseRain() {
    showEventSymbol('⏃');
    useAppStore.getState().nodes.forEach((n) => { n.vy = -4 - Math.random() * 3; });
    let count = 0;
    const rain = setInterval(() => {
      if (count++ > 12) { clearInterval(rain); return; }
      if (window.__createNode) {
        window.__createNode(Math.random() * W(), 0);
        const nodes = useAppStore.getState().nodes;
        const newest = nodes[nodes.length - 1];
        if (newest) newest.vy = 2 + Math.random() * 3;
      }
    }, 150);
  },

  pulseWave() {
    showEventSymbol('◉');
    const mode = useAppStore.getState().mode;
    let wave = 0;
    const interval = setInterval(() => {
      if (wave++ > 5) { clearInterval(interval); return; }
      showShockwave(W() / 2, H() / 2, wave * 200, MODE_COLORS[mode].hex + '22');
      const { nodes, dimension, texture } = useAppStore.getState();
      nodes.forEach((n) => {
        const dx = n.x - W() / 2;
        const dy = n.y - H() / 2;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (Math.abs(d - wave * 100) < 60) {
          n.vx += dx / d * 4;
          n.vy += dy / d * 4;
          playTouch(n.x, n.y, 0.1, mode, dimension, texture);
        }
      });
      if (audioEngine.ready) {
        audioEngine.subBoom.triggerAttackRelease('E1', '16n', undefined, 0.15 + wave * 0.05);
      }
    }, 300);
  },

  constellation() {
    const { nodes, mode } = useAppStore.getState();
    if (nodes.length < 4) return;
    showEventSymbol('✦');
    const sorted = [...nodes].sort(
      (a, b) => Math.atan2(a.y - H() / 2, a.x - W() / 2) - Math.atan2(b.y - H() / 2, b.x - W() / 2)
    );
    sorted.forEach((n, i) => {
      const next = sorted[(i + 1) % sorted.length];
      burstParticles((n.x + next.x) / 2, (n.y + next.y) / 2, mode);
    });
    if (audioEngine.ready) {
      const notes = sorted.slice(0, 6).map((n) => getNoteFromPosition(n.x, W(), mode));
      audioEngine.choirPad.triggerAttackRelease([...new Set(notes)], 5, undefined, 0.2);
    }
  },
};

const EVENT_NAMES = Object.keys(EVENTS);

// イベントチェック（メインループから呼ばれる）
export function checkEvents() {
  const state = useAppStore.getState();
  const now = Date.now();

  // 連打検知 → glitch or timeFreeze
  if (state.rapidTouches > 8) {
    useAppStore.getState().resetRapidTouches();
    (Math.random() > 0.5 ? EVENTS.glitch : EVENTS.timeFreeze)();
    useAppStore.getState().setLastEventTime(now);
    return;
  }

  // ノード多数 → chainReaction or constellation
  if (state.nodes.length > 20 && Math.random() > 0.97 && now - state.lastEventTime > 8000) {
    (Math.random() > 0.5 ? EVENTS.chainReaction : EVENTS.constellation)();
    useAppStore.getState().setLastEventTime(now);
    return;
  }

  // 15秒イベントなし → ランダムイベント
  if (now - state.lastEventTime > 15000 && state.nodes.length > 3 && Math.random() > 0.92) {
    EVENTS[EVENT_NAMES[Math.floor(Math.random() * EVENT_NAMES.length)]]();
    useAppStore.getState().setLastEventTime(now);
  }
}

export default EVENTS;
