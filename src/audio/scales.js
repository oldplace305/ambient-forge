// 5つの音階モード
// 0: 都節 (Miyako-bushi)
// 1: 平調子 (Hirajoshi)
// 2: 全音 (Whole Tone)
// 3: フリジアン (Phrygian)
// 4: スレンドロ (Slendro)
export const SCALES = [
  ['C2','Db2','F2','G2','Ab2','C3','Db3','F3','G3','Ab3','C4','Db4','F4','G4','Ab4','C5'],
  ['C2','D2','Eb2','G2','Ab2','C3','D3','Eb3','G3','Ab3','C4','D4','Eb4','G4','Ab4','C5'],
  ['C2','D2','E2','F#2','G#2','A#2','C3','D3','E3','F#3','G#3','A#3','C4','D4','E4','F#4'],
  ['C2','Db2','E2','F2','G2','Ab2','Bb2','C3','Db3','E3','F3','G3','Ab3','Bb3','C4','Db4'],
  ['C2','D2','F2','G2','A2','C3','D3','F3','G3','A3','C4','D4','F4','G4','A4','C5'],
];

// X座標から音階のノートを取得
export function getNoteFromPosition(x, width, mode) {
  const scale = SCALES[mode];
  const index = Math.max(0, Math.min(scale.length - 1, Math.floor(x / width * scale.length)));
  return scale[index];
}
