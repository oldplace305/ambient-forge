import { useRef, useEffect, useCallback } from 'react';
import useAppStore from '../../stores/useAppStore';
import { createClayNodeElement } from './ClayNode';
import { playTouch } from '../../audio/Synths';
import { MODE_COLORS } from '../../constants/colors';
import { CLAY_PALETTES } from '../../constants/clayPalettes';

// パーティクルバースト
function burstParticles(x, y, mode) {
  const palette = CLAY_PALETTES[mode];
  for (let i = 0; i < 8; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const angle = (Math.PI * 2 / 8) * i + Math.random() * 0.5;
    const dist = 20 + Math.random() * 50;
    const sz = 2 + Math.random() * 3;
    const cl = palette[Math.floor(Math.random() * palette.length)];
    p.style.cssText = `left:${x}px;top:${y}px;width:${sz}px;height:${sz}px;background:${cl.base};box-shadow:1px 1px 3px rgba(0,0,0,.4),-1px -1px 2px rgba(255,255,255,.1);transition:all ${(0.4 + Math.random() * 0.6).toFixed(2)}s cubic-bezier(.34,1.56,.64,1);opacity:.8;`;
    document.body.appendChild(p);
    requestAnimationFrame(() => {
      p.style.left = (x + Math.cos(angle) * dist) + 'px';
      p.style.top = (y + Math.sin(angle) * dist) + 'px';
      p.style.opacity = '0';
      p.style.transform = 'scale(0) rotate(180deg)';
    });
    setTimeout(() => p.remove(), 1200);
  }
}

export { burstParticles };

export default function NodeField() {
  const fieldRef = useRef(null);

  // ノード生成
  const createNode = useCallback((x, y) => {
    const mode = useAppStore.getState().mode;
    const dimension = useAppStore.getState().dimension;
    const texture = useAppStore.getState().texture;
    const size = 30 + Math.random() * 50;
    const { el, clay } = createClayNodeElement(mode, size);

    el.style.left = (x - size / 2) + 'px';
    el.style.top = (y - size / 2) + 'px';

    if (fieldRef.current) {
      fieldRef.current.appendChild(el);
    }

    const node = {
      id: Date.now() + Math.random(),
      el, x, y, size, clay, mode,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      birth: Date.now(),
    };

    useAppStore.getState().addNode(node);
    useAppStore.getState().incrementTotalNodes();
    useAppStore.getState().addRapidTouch();

    playTouch(x, y, 0.25 + Math.random() * 0.35, mode, dimension, texture);
    burstParticles(x, y, mode);

    return node;
  }, []);

  // ノード物理演算ループ
  useEffect(() => {
    let rafId;
    const update = () => {
      const state = useAppStore.getState();
      const { nodes, isDown, mx, my, frozen, gravityFlipped } = state;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const grav = gravityFlipped ? -0.02 : 0.02;

      for (const n of nodes) {
        if (frozen) {
          n.el.style.left = (n.x - n.size / 2) + 'px';
          n.el.style.top = (n.y - n.size / 2) + 'px';
          continue;
        }

        n.vy += grav;
        n.x += n.vx;
        n.y += n.vy;

        // 壁バウンス
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
        n.x = Math.max(0, Math.min(w, n.x));
        n.y = Math.max(0, Math.min(h, n.y));

        // ポインター引力
        if (isDown) {
          const dx = mx - n.x;
          const dy = my - n.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 250 && d > 5) {
            n.vx += dx * 0.00015 / Math.max(d * 0.008, 0.01);
            n.vy += dy * 0.00015 / Math.max(d * 0.008, 0.01);
            if (d < 90 && Math.random() > 0.94) {
              playTouch(n.x, n.y, 0.12, state.mode, state.dimension, state.texture);
            }
          }
        }

        // 減衰 + ブラウン運動
        n.vx *= 0.994;
        n.vy *= 0.994;
        n.vx += (Math.random() - 0.5) * 0.015;
        n.vy += (Math.random() - 0.5) * 0.015;

        // ノード間反発
        for (const m of nodes) {
          if (m.id === n.id) continue;
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 70 && d > 1) {
            n.vx += dx / d * 0.08;
            n.vy += dy / d * 0.08;
          }
          if (d < 30 && d > 1 && Math.random() > 0.98) {
            playTouch((n.x + m.x) / 2, (n.y + m.y) / 2, 0.15, state.mode, state.dimension, state.texture);
            burstParticles((n.x + m.x) / 2, (n.y + m.y) / 2, state.mode);
          }
        }

        n.el.style.left = (n.x - n.size / 2) + 'px';
        n.el.style.top = (n.y - n.size / 2) + 'px';
      }
      rafId = requestAnimationFrame(update);
    };
    rafId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // createNodeをグローバルに公開（イベントシステムから使う）
  useEffect(() => {
    window.__createNode = createNode;
    return () => { delete window.__createNode; };
  }, [createNode]);

  return (
    <div
      ref={fieldRef}
      id="field"
      style={{ position: 'fixed', inset: 0, zIndex: 2 }}
      aria-label="Sound field"
    />
  );
}
