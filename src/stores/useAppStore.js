import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

const useAppStore = create(subscribeWithSelector((set, get) => ({
  // 起動状態
  started: false,
  setStarted: (v) => set({ started: v }),

  // モード（0-4、5音階を巡回）
  mode: 0,
  nextMode: () => set((s) => ({ mode: (s.mode + 1) % 5 })),
  setMode: (m) => set({ mode: m }),

  // ノード管理
  nodes: [],
  addNode: (node) => set((s) => {
    const nodes = [...s.nodes, node];
    // 50個上限
    if (nodes.length > 50) {
      const removed = nodes.shift();
      if (removed.el) {
        removed.el.style.transition = 'opacity .8s, transform .8s';
        removed.el.style.opacity = '0';
        removed.el.style.transform = 'scale(.3, .6)';
        setTimeout(() => removed.el?.remove(), 800);
      }
    }
    return { nodes };
  }),
  removeNode: (id) => set((s) => ({ nodes: s.nodes.filter((n) => n.id !== id) })),
  updateNodes: (fn) => set((s) => ({ nodes: fn(s.nodes) })),

  // ポインター状態
  isDown: false,
  setIsDown: (v) => set({ isDown: v }),
  mx: 0,
  my: 0,
  setPointer: (x, y) => set({ mx: x, my: y }),

  // スライダー
  dimension: 0.5,
  texture: 0.7,
  setDimension: (v) => set({ dimension: v }),
  setTexture: (v) => set({ texture: v }),
  dragging: null,
  setDragging: (v) => set({ dragging: v }),

  // 軌跡
  trails: [],
  addTrail: (t) => set((s) => ({ trails: [...s.trails, t] })),
  updateTrails: (fn) => set((s) => ({ trails: fn(s.trails) })),

  // アルペジエーター
  arpOn: false,
  toggleArp: () => set((s) => ({ arpOn: !s.arpOn })),

  // ドラム
  drumOn: false,
  drumPattern: 0,
  drumStep: 0,
  toggleDrum: () => set((s) => ({ drumOn: !s.drumOn })),
  nextDrumPattern: () => set((s) => ({ drumPattern: (s.drumPattern + 1) % 10 })),
  setDrumStep: (v) => set({ drumStep: v }),

  // 録音
  recording: false,
  recordedBlob: null,
  setRecording: (v) => set({ recording: v }),
  setRecordedBlob: (v) => set({ recordedBlob: v }),

  // イベントシステム
  totalNodes: 0,
  incrementTotalNodes: () => set((s) => ({ totalNodes: s.totalNodes + 1 })),
  lastEventTime: 0,
  setLastEventTime: (v) => set({ lastEventTime: v }),
  frozen: false,
  setFrozen: (v) => set({ frozen: v }),
  gravityFlipped: false,
  setGravityFlipped: (v) => set({ gravityFlipped: v }),
  orbiting: false,
  setOrbiting: (v) => set({ orbiting: v }),
  silenceMode: false,
  setSilenceMode: (v) => set({ silenceMode: v }),

  // 連打検知
  rapidTouches: 0,
  rapidTimer: null,
  addRapidTouch: () => set((s) => {
    clearTimeout(s.rapidTimer);
    const timer = setTimeout(() => set({ rapidTouches: 0 }), 2000);
    return { rapidTouches: s.rapidTouches + 1, rapidTimer: timer };
  }),
  resetRapidTouches: () => set({ rapidTouches: 0 }),
})));

export default useAppStore;
