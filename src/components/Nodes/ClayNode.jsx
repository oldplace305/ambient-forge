import { CLAY_PALETTES } from '../../constants/clayPalettes';

// クレイノードをDOM要素として生成する関数
// Reactコンポーネントではなく、パフォーマンスのために直接DOM操作
export function createClayNodeElement(mode, size) {
  const palette = CLAY_PALETTES[mode];
  const clay = palette[Math.floor(Math.random() * palette.length)];

  const el = document.createElement('div');
  el.className = 'node';
  el.style.width = size + 'px';
  el.style.height = size + 'px';

  const inner = document.createElement('div');
  inner.className = 'node-inner';
  const wobbleDur = (3.5 + Math.random() * 3).toFixed(1);
  const wobbleDelay = (Math.random() * 4).toFixed(1);
  inner.style.cssText = `
    background:
      radial-gradient(ellipse at 35% 30%, ${clay.hi}22 0%, transparent 50%),
      radial-gradient(ellipse at 65% 70%, ${clay.lo}44 0%, transparent 50%),
      radial-gradient(circle at 50% 50%, ${clay.base} 0%, ${clay.lo} 100%);
    box-shadow:
      ${size * 0.25}px ${size * 0.3}px ${size * 0.6}px rgba(5,5,8,.55),
      -${size * 0.1}px -${size * 0.1}px ${size * 0.3}px rgba(60,65,80,.2),
      inset ${size * 0.08}px ${size * 0.08}px ${size * 0.2}px ${clay.hi}20,
      inset -${size * 0.06}px -${size * 0.06}px ${size * 0.15}px ${clay.lo}30;
    animation-duration: ${wobbleDur}s;
    animation-delay: ${wobbleDelay}s;
  `;

  // ハイライトブロブ
  const hl = document.createElement('div');
  hl.className = 'clay-highlight';
  hl.style.transform = `rotate(${-20 + Math.random() * 10}deg)`;
  inner.appendChild(hl);

  // サブハイライト
  const sh = document.createElement('div');
  sh.className = 'clay-sub-highlight';
  sh.style.top = (50 + Math.random() * 15) + '%';
  sh.style.right = (15 + Math.random() * 15) + '%';
  inner.appendChild(sh);

  // テクスチャオーバーレイ
  const tex = document.createElement('div');
  tex.className = 'clay-texture';
  inner.appendChild(tex);

  // ディンプル（60%確率）
  if (Math.random() > 0.4) {
    const dim = document.createElement('div');
    dim.className = 'clay-dimple';
    dim.style.bottom = (15 + Math.random() * 25) + '%';
    dim.style.left = (20 + Math.random() * 30) + '%';
    dim.style.width = (12 + Math.random() * 15) + '%';
    dim.style.height = (10 + Math.random() * 12) + '%';
    inner.appendChild(dim);
  }

  el.appendChild(inner);
  return { el, clay };
}

// ノードの色を変更（モード切替時）
export function recolorNodeElement(node, mode) {
  const palette = CLAY_PALETTES[mode];
  const clay = palette[Math.floor(Math.random() * palette.length)];
  node.clay = clay;
  const inner = node.el?.querySelector('.node-inner');
  if (!inner) return;
  inner.style.background = `
    radial-gradient(ellipse at 35% 30%, ${clay.hi}22 0%, transparent 50%),
    radial-gradient(ellipse at 65% 70%, ${clay.lo}44 0%, transparent 50%),
    radial-gradient(circle at 50% 50%, ${clay.base} 0%, ${clay.lo} 100%)
  `;
  inner.style.boxShadow = `
    ${node.size * 0.25}px ${node.size * 0.3}px ${node.size * 0.6}px rgba(5,5,8,.55),
    -${node.size * 0.1}px -${node.size * 0.1}px ${node.size * 0.3}px rgba(60,65,80,.2),
    inset ${node.size * 0.08}px ${node.size * 0.08}px ${node.size * 0.2}px ${clay.hi}20,
    inset -${node.size * 0.06}px -${node.size * 0.06}px ${node.size * 0.15}px ${clay.lo}30
  `;
}
