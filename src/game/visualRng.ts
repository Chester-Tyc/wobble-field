// WOBBLE-004A：纯视觉/音频随机源。相机抖动、枪口闪焰、布娃娃、HUD 播报、音效不得消耗战斗/AI 的 Math.random 序列。
// 这样在真实帧循环里渲染/HUD/音频与固定步长模拟混跑时，AI 与票数结果仍与纯模拟一致。
let visualSeed = 0x9e3779b9;
export function visualRandom(): number {
  visualSeed |= 0;
  visualSeed = (visualSeed + 0x6d2b79f5) | 0;
  let t = Math.imul(visualSeed ^ (visualSeed >>> 15), 1 | visualSeed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export function visualRange(a: number, b: number): number {
  return a + visualRandom() * (b - a);
}
export function resetVisualRandom(seed = 0x9e3779b9): void {
  visualSeed = seed >>> 0;
}