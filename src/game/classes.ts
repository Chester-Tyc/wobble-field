// WOBBLE-009《四兵种》轻量版：突击 / 支援 / 医疗 / 侦察。
// 每个兵种 = 一把不同的主武器 + 一个标志能力（被动），玩家与 AI 共用同一套定义。
import type { WeaponId } from './weapons';

// WOBBLE-017：第 5 兵种「工程兵」——玩家可选（大厅 / 阵亡后部署界面），AI 小队仍按 4 兵种混编（CLASS_ORDER）。
export type ClassId = 'assault' | 'support' | 'medic' | 'scout' | 'engineer';

export interface ClassDef {
  id: ClassId;
  /** 兵种名：突击兵 / 支援兵 / 医疗兵 / 侦察兵 */
  name: string;
  /** 短名：突击 / 支援 / 医疗 / 侦察 */
  short: string;
  en: string;
  /** 主武器 / 副武器（手枪人人都有） */
  weapon: WeaponId;
  /** 烟雾/破片手雷上限 */
  grenades: number;
  /** 移速系数（支援兵机枪重） */
  moveK: number;
  perkName: string;
  perk: string;
  desc: string;
  /** 大厅卡片强调色 */
  accent: string;
  /** AI 用数值：单发伤害 / 爆头倍率 / 射程 / 距离衰减 [起, 止, 最低倍率] */
  aiDamage: number;
  aiHeadMult: number;
  aiRange: number;
  aiFalloff: [number, number, number];
}

export const CLASS_ORDER: ClassId[] = ['assault', 'medic', 'support', 'scout'];

export const CLASSES: Record<ClassId, ClassDef> = {
  assault: {
    id: 'assault',
    name: '突击兵',
    short: '突击',
    en: 'ASSAULT',
    weapon: 'rifle',
    grenades: 3,
    moveK: 1,
    perkName: '突击手 + 战地医疗包',
    perk: '全自动步枪 · 手雷 ×3；按 4 放战地医疗包，5m 内队友（含你）持续回血 18 秒——战斗中也能回。岗位：前排尖兵（先进圈贴脸开路）',
    desc: '中距离正面推进的主力：弹匣 30 发、射速匀、后坐力低；带着战地医疗包，冲进据点后给队友铺一块回血区。',
    accent: '#ffb648',
    aiDamage: 13,
    aiHeadMult: 1.8,
    aiRange: 78,
    aiFalloff: [25, 70, 0.74],
  },
  medic: {
    id: 'medic',
    name: '医疗兵',
    short: '医疗',
    en: 'MEDIC',
    weapon: 'carbine',
    grenades: 2,
    moveK: 1,
    perkName: '战地救护',
    perk: '小队队友倒地后 7 秒内可在 2.6m 内按 F 拉起来（满血 45、不扣票）；另有 8m 内光环回血。岗位：二线救护（跟在前排身后压阵，有人倒地优先拉人）',
    desc: '近战救场：卡宾枪射速快、近距凶，远了伤害衰减明显；贴着队友走才能救人、发挥光环。',
    accent: '#5fe08f',
    aiDamage: 10,
    aiHeadMult: 1.6,
    aiRange: 60,
    aiFalloff: [15, 45, 0.55],
  },
  support: {
    id: 'support',
    name: '支援兵',
    short: '支援',
    en: 'SUPPORT',
    weapon: 'lmg',
    grenades: 2,
    moveK: 0.9,
    perkName: '压制 + 弹药箱',
    perk: '轻机枪 60 发，子弹掠过敌人即重压制；按 4 放弹药箱，3.6m 内队友（含你）备弹与手雷回满。岗位：后排压阵（圈外架枪压制、就地放弹药箱）',
    desc: '移动稍慢、换弹 3 秒，但 60 发弹链能把敌人压在掩体后，再放个弹药箱让队伍打不完。',
    accent: '#6db7ff',
    aiDamage: 12,
    aiHeadMult: 1.6,
    aiRange: 85,
    aiFalloff: [30, 80, 0.7],
  },
  scout: {
    id: 'scout',
    name: '侦察兵',
    short: '侦察',
    en: 'SCOUT',
    weapon: 'dmr',
    grenades: 1,
    moveK: 1,
    perkName: '精准标记 + 重生信标',
    perk: '命中敌人即标记 4 秒；按 5 架设重生信标（全队在信标旁复活，可被敌人打掉）。岗位：侧翼观察（站得更靠外，看见敌人就标记、架信标）',
    desc: '半自动精确步枪：站定或蹲姿点射很准、一枪 62，移动射击和腰射几乎打不中。适合山脊与林缘。',
    accent: '#c79bff',
    aiDamage: 40,
    aiHeadMult: 2.2,
    aiRange: 115,
    aiFalloff: [60, 115, 0.88],
  },
engineer: {
    id: 'engineer',
    name: '工程兵',
    short: '工程',
    en: 'ENGINEER',
    weapon: 'smg',
    grenades: 2,
    moveK: 1,
    perkName: 'RPG 反坦克 + 修理焊枪',
    perk: '冲锋枪 34 发；按 2 换 RPG 火箭筒（4 发，直击吉普一发炸、坦克 3 发；爆炸也能炸掩体/步兵）；靠近友方受损载具按住 4 修理。岗位：跟车破甲（RPG 打载具、焊枪修车）',
    desc: '装甲猎手：正面刚枪不如突击兵，但面对坦克和吉普时是全村唯一的反坦克火力；车坏了也能靠你按住 4 焊回来。',
    accent: '#ff7a4d',
    aiDamage: 12,
    aiHeadMult: 1.7,
    aiRange: 60,
    aiFalloff: [14, 40, 0.6],
  },
};

/** AI 小队槽位 → 兵种：0 突击 / 1 医疗 / 2 支援 / 3 侦察（每 4 人小队天然混编；工程兵只开放给玩家） */
export function classOfSlot(slot: number): ClassId {
  return CLASS_ORDER[((slot % 4) + 4) % 4];
}

export function parseClassId(v: string | null | undefined): ClassId | null {
  if (v === 'assault' || v === 'support' || v === 'medic' || v === 'scout' || v === 'engineer') return v;
  return null;
}