// WOBBLE-004A：战斗/AI 专用随机源（与渲染、音效、THREE 内部 UUID、视觉抖动完全隔离）。
// 每局 resetMatch 开始时按 ?seed= 或全局随机数播一次种；之后 AI 感知/选路/反应、玩家散布与重生等玩法随机只读本序列。
let gameSeed = 0x5eed1234;
export function gameRandom(): number {
  gameSeed |= 0;
  gameSeed = (gameSeed + 0x6d2b79f5) | 0;
  let t = Math.imul(gameSeed ^ (gameSeed >>> 15), 1 | gameSeed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export function gameRange(a: number, b: number): number {
  return a + gameRandom() * (b - a);
}
export function resetGameRandom(seed: number): void {
  gameSeed = seed >>> 0;
}
export function currentGameSeed(): number {
  return gameSeed >>> 0;
}