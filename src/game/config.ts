/** 全局常量与配色（低模纯色块玩具沙盘风） */

export type Team = 0 | 1;
export const BLUE: Team = 0;
export const RED: Team = 1;
export const TEAM_NAMES: [string, string] = ['蓝队', '红队'];

/** HUD / 旗帜用的阵营主色（十六进制 number） */
export const TEAM_HEX: [number, number] = [0x2f6bff, 0xf2544a];

export const COLORS = {
  // 队伍
  blueUniform: 0x2f66e0,
  blueUniformDark: 0x2148a8,
  blueHelmet: 0xd9dee6,
  blueAccent: 0xf4f6fa,
  blueFlag: 0x2f7bff,
  redUniform: 0xe8554b,
  redUniformDark: 0xb03a34,
  redHelmet: 0x3d424b,
  redAccent: 0xffcf3f,
  redFlag: 0xff5a4a,
  neutralFlag: 0xcfd4da,
  // 角色
  skin: 0xffcfa8,
  dark: 0x2b2f36,
  gunMetal: 0x474d57,
  gunWood: 0xa86a35,
  white: 0xffffff,
  black: 0x15171b,
  // 环境
  concrete: 0xc9ced4,
  concreteDark: 0xa7adb5,
  roofBlue: 0x4b6fa8,
  roofRed: 0xb84a3a,
  roofWhite: 0xf2f2ee,
  brick: 0xc65743,
  warehouseWood: 0xc98a52,
  warehouseWoodDark: 0xa86c3c,
  wood: 0xc48a4a,
  woodDark: 0x8a5a2e,
  sandbag: 0xd9c48d,
  sandbagDark: 0xc2ab74,
  metal: 0x9aa5b1,
  metalDark: 0x6d7783,
  containerBlue: 0x3b74d6,
  containerRed: 0xcf5a4c,
  containerTeal: 0x2f9a94,
  rock: 0x9b9b95,
  rockDark: 0x82837d,
  treeTrunk: 0x7a4f2c,
  treeLeaf: 0x3f9e56,
  treeLeaf2: 0x58b862,
  yellow: 0xffcf3f,
  orange: 0xff8c2e,
  red: 0xe6473d,
  blue: 0x2f66e0,
  water: 0x47b0e8,
  grass: 0x74c252,
  grassDark: 0x5aa842,
  cloud: 0xffffff,
  ringNeutral: 0xe8ecf0,
} as const;

export const TEAM_UNIFORM: [number, number] = [COLORS.blueUniform, COLORS.redUniform];
export const TEAM_UNIFORM_DARK: [number, number] = [COLORS.blueUniformDark, COLORS.redUniformDark];
export const TEAM_HELMET: [number, number] = [COLORS.blueHelmet, COLORS.redHelmet];
export const TEAM_ACCENT: [number, number] = [COLORS.blueAccent, COLORS.redAccent];
export const TEAM_FLAG: [number, number] = [COLORS.blueFlag, COLORS.redFlag];

/** 征服模式数值 */
export const TICKETS_MAX = 250;
export const CAPTURE_RADIUS = 10;
export const BLEED_INTERVAL = 2;
export const KILL_TICKET_COST = 1;
export const SLOWMO_REAL_TIME = 2.5;
export const SLOWMO_SCALE = 0.3;
export const WATER_Y = -0.62;
export const AI_RESPAWN_DELAY = 6;
export const MAX_CORPSES = 14;
export const MAX_PARTICLES = 160;
export const MAX_TRACERS = 90;
export const TEAM_SIZE = 12; // 12 v 12（蓝队 = 玩家 + 11 AI）

/** 玩家 & 通用移动参数 */
export const PLAYER_RADIUS = 0.42;
export const EYE_HEIGHT = 1.62;
export const WALK_SPEED = 5.0;
export const SPRINT_SPEED = 8.2;
export const ADS_SPEED = 3.0;
export const AI_WALK_SPEED = 4.7;
export const AI_RUN_SPEED = 6.4;
export const JUMP_SPEED = 7.6;
export const GRAVITY = 21;
export const BASE_FOV = 64;

/** WOBBLE-001B：战地反馈与手感参数 */
export const REGEN_DELAY = 4.5; // 脱战多久后开始回血（秒）
export const REGEN_RATE = 9; // 玩家回血速度（HP/s）
export const REGEN_RATE_AI = 7; // AI 回血速度（HP/s）
export const SPOT_TIME = 6; // Q 标点持续（秒）
export const SPOT_RANGE = 90; // Q 标点最远距离
export const SPOT_COOLDOWN = 0.6;
export const SCORE_KILL = 100;
export const SCORE_HEAD = 50;
export const SCORE_CAPTURE = 250;
export const SCORE_SPOT = 25;
export const LOW_TICKET = 40; // 任一方票数低于此值时顶栏红脉冲
/** 击飞分级：普通击倒 1× / 爆头 1.35× / 爆炸 2.5× 高空翻滚 */
export const HEADSHOT_LAUNCH = 1.35;
export const EXPLODE_LAUNCH = 2.5;
/** TPS 相机被墙推近到此距离以内时隐藏自身模型，避免满屏后背 */
export const TPS_HIDE_DIST = 1.4;
/** 后坐力回弹比例（射击抬枪后自动回落一部分） */
export const RECOIL_RECOVER = 0.6;
/** AI 感知：水平视距 55m / 垂直高差 18m（保证铁塔山上下对射） */
export const AI_VIEW_DIST = 55;
export const AI_VERT_DIST = 18;
/** AI 友军分离：中心距离小于此值时互相推开，避免排成肉墙 */
export const AI_SEPARATION_DIST = 1.7;