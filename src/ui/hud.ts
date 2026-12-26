import type { Game } from '../game/game';
import { BLUE, LOW_TICKET, PLAYER_SUPPRESS_TIME, RED, REVIVE_WINDOW, TEAM_NAMES, TICKETS_MAX, type Team } from '../game/config';
import { clamp01 } from '../game/math';
import { WEAPONS } from '../game/weapons';
import { VEHICLE_SPECS, GUNNER_WPN } from '../game/vehicles';
import { CLASSES, type ClassId } from '../game/classes';
import { MAP } from '../game/mapRuntime';
import { canalCenterX, railZ, ridgeTerrain } from '../game/ridge006r';

function $(id: string): HTMLElement {
  const el = document.getElementById(id);
  if (!el) throw new Error('missing element #' + id);
  return el;
}

interface FlagEl {
  token: HTMLElement;
  bar: HTMLElement;
  ownerCls: string;
  barW: number;
}

export interface ResultData {
  win: boolean;
  reason: string;
  duration: number;
  /** WOBBLE-012：结算分项 */
  personal: { label: string; value: string | number }[];
  chips: { label: string; pts: number }[];
  team: { playerClass: string; blueRevives: number; beaconsPlaced: number; beaconsDestroyed: number; beaconSpawns: number };
  mvpBlue: { name: string; clsName: string; kills: number; captures: number; points: number } | null;
  mvpRed: { name: string; clsName: string; kills: number; captures: number; points: number } | null;
}

export class Hud {
  private hud = $('hud');
  private tnumBlue = $('tnum-blue');
  private tnumRed = $('tnum-red');
  private tbarBlue = $('tbar-blue');
  private tbarRed = $('tbar-red');
  private bleed = $('bleed');
  private caps = $('caps');
  private crosshair = $('crosshair');
  private hitmarker = $('hitmarker');
  private killPopupEl = $('kill-popup');
  private toastEl = $('toast');
  private killfeed = $('killfeed');
  private hpFill = $('hp-fill');
  private hpNum = $('hp-num');
  private wpnName = $('wpn-name');
  private ammoMag = $('ammo-mag');
  private ammoMax = $('ammo-max');
  private reloadBar = $('reload-bar');
  private reloadFill = $('reload-fill');
  private nadesEl = $('nades');
  private viewMode = $('view-mode');
  private muteTag = $('mute-tag');
  private vignette = $('vignette');
  private deathBanner = $('death-banner');

  // WOBBLE-001B：小地图 / 受击方向弧 / 得分连跳 / 票数脉冲 / 得分
  private ticketsEl = $('tickets');
  private dmgArcEl = $('dmg-arc');
  private scorePopsEl = $('score-pops');
  private scoreNum = $('score-num');
  private miniCanvas = $('minimap') as HTMLCanvasElement;
  private miniCtx: CanvasRenderingContext2D;
  private minimapBase: HTMLCanvasElement | null = null;
  private dmgArcT = 0;
  private scoreSig = -1;
  private pulseKey = '';

  private startScreen = $('start-screen');
  private pauseScreen = $('pause-screen');
  private deployScreen = $('deploy-screen');
  private resultScreen = $('result-screen');
  private scoreboard = $('scoreboard');
  private boardBody = $('board-body');

  private deployMarkersEl = $('deploy-markers');
  private deployPointsEl = $('deploy-points');
  private btnDeploy = $('btn-deploy') as HTMLButtonElement;
  private dpExtra: HTMLElement[] = [];
  private deployClsEls: HTMLElement[] = Array.from(document.querySelectorAll<HTMLElement>('.deploy-cls'));
  private deployClsDesc = document.getElementById('deploy-cls-desc');
  private deployClsSig = '';
  // WOBBLE-020：工程兵专精切换按钮
  private especBtns: HTMLButtonElement[] = Array.from(document.querySelectorAll<HTMLButtonElement>('.espec-btn'));

  private flagEls: FlagEl[] = [];
  private markerEls: HTMLButtonElement[] = [];
  private dpEls: HTMLButtonElement[] = [];
  // WOBBLE-010：压制覆盖层 / 倒地横幅 / 小队面板 / 小队重生按钮
  private suppressOv = $('suppress-ov');
  private downedBanner = $('downed-banner');
  private downedMedic = $('downed-medic');
  private downedT = $('downed-t');
  private downedFill = $('downed-fill');
  private squadPanel = $('squad-panel');
  private deploySquadEl = $('deploy-squad');
  private squadBtns: HTMLButtonElement[] = [];
  private squadPanelSig = '';
  private squadBuildSig = '';
  // WOBBLE-012：重生信标部署按钮
  private deployBeaconEl = $('deploy-beacons');
  private beaconBtns: HTMLButtonElement[] = [];
  private beaconBuildSig = '';
  private suppressSig = -1;
  private downedSig = '';
  // WOBBLE-011：据点广播 / 击杀者名片 / 部署“上次阵亡”
  private capAlertEl = $('cap-alert');
  private killerCardEl = $('killer-card');
  private deployLastDeathEl = $('deploy-lastdeath');
  private capAlertSig = '';
  private killerSig = '';
  private deployLastSig = '';
  // WOBBLE-015：载具驾驶面板 + 上车提示
  private vehPanel = $('veh-panel');
  private vehName = $('veh-name');
  private vehSpeed = $('veh-speed');
  private vehHpFill = $('veh-hpfill');
  private vehHpNum = $('veh-hpnum');
  private vehPromptEl = $('veh-prompt');
  private vehPromptSig = '';

  private hitT = 0;
  private popupT = 0;
  private toastT = 0;
  /** WOBBLE-028：toast 优先级（0=普通 1=提示 2=重要 3=关键）——重要提示在播时，低优先级提示直接丢弃，避免互相覆盖/叠压 */
  private toastPrio = 0;
  private capSig = '';
  private capTimer = 0;
  private nadeSig = '';
  private deployKey = '';
  private boardTimer = 0;
  private bleedKey = '';

  constructor(private game: Game) {
    this.miniCtx = this.miniCanvas.getContext('2d')!;
    // 旗帜状态令牌
    const flags = $('flags');
    MAP.points.forEach((p, i) => {
      const token = document.createElement('div');
      token.className = 'flag-token';
      token.dataset.i = String(i);
      token.innerHTML = `<span>${p.id}</span><div class="fl-bar"><i></i></div>`;
      flags.appendChild(token);
      const bar = token.querySelector('.fl-bar i') as HTMLElement;
      this.flagEls.push({ token, bar, ownerCls: '', barW: -1 });
    });

    // 部署大图 marker
    MAP.points.forEach((p, i) => {
      const b = document.createElement('button');
      b.className = 'deploy-marker';
      b.innerHTML = `<span>${p.id}</span><small>${p.desc}</small>`;
      b.addEventListener('click', () => this.game.selectDeploy(i));
      this.deployMarkersEl.appendChild(b);
      this.markerEls.push(b);
    });
    // 部署底部据点按钮
    MAP.points.forEach((p, i) => {
      const b = document.createElement('button');
      b.className = 'deploy-pt';
      b.textContent = `${p.id} ${p.desc}`;
      b.addEventListener('click', () => this.game.selectDeploy(i));
      this.deployPointsEl.appendChild(b);
      this.dpEls.push(b);
    });
    const homeBtn = $('btn-deploy-home');
    const vanBtn = $('btn-deploy-vanguard');
    this.dpExtra = [homeBtn, vanBtn];
    homeBtn.addEventListener('click', () => this.game.selectDeploy(MAP.deployHome));
    vanBtn.addEventListener('click', () => this.game.selectDeploy(MAP.deployVanguard));
    this.btnDeploy.addEventListener('click', () => this.game.confirmDeploy());
    // WOBBLE-009A：阵亡后的部署界面可换兵种（活着时 setPlayerClass 会拒绝）
    for (const el of this.deployClsEls) {
      el.addEventListener('click', () => {
        const id = el.dataset.cls;
        if (id) this.game.setPlayerClass(id as ClassId);
      });
    }
    // WOBBLE-020：工程兵专精按钮（反坦克地雷 / 战地焊工）
    for (const el of this.especBtns) {
      el.addEventListener('click', () => {
        const sp = el.dataset.espec === 'weld' ? 'weld' : 'mine';
        this.game.setEngineerSpec(sp);
      });
    }

    $('btn-start').addEventListener('click', () => this.game.startGame());
    $('btn-resume').addEventListener('click', () => this.game.resume());
    $('btn-again').addEventListener('click', () => this.game.restart());
    $('btn-menu').addEventListener('click', () => this.game.backToMenu());
  }

  /* ---------- 事件式反馈 ---------- */

  showToast(text: string, dur = 2.6, prio = 1): void {
    if (this.toastT > 0.2 && prio < this.toastPrio) return; // WOBBLE-028：低优先级提示在重要提示播放期间直接丢弃
    this.toastEl.textContent = text;
    this.toastEl.classList.add('show');
    this.toastT = dur;
    this.toastPrio = prio;
  }

  killPopup(text: string, head: boolean): void {
    this.killPopupEl.textContent = text;
    this.killPopupEl.classList.add('show');
    this.killPopupEl.classList.toggle('head', head);
    this.popupT = 1.5;
  }

  feed(html: string): void {
    const row = document.createElement('div');
    row.className = 'kf-row';
    row.innerHTML = html;
    this.killfeed.prepend(row);
    while (this.killfeed.children.length > 5) this.killfeed.lastElementChild?.remove();
    window.setTimeout(() => row.remove(), 4800);
  }

  hitMarker(head: boolean): void {
    this.hitT = Math.max(this.hitT, 0.17);
    this.hitmarker.classList.add('show');
    this.hitmarker.classList.toggle('head', head);
  }

  damageFlash(): void {
    this.vignette.style.opacity = '0.95';
    window.setTimeout(() => {
      this.vignette.style.opacity = '0';
    }, 110);
  }

  /** 受击方向弧：红色弧形指向伤害来源（ang 为相对视角朝向的弧度，0=正前，+ 右侧） */
  damageDir(ang: number): void {
    const i = this.dmgArcEl.firstElementChild as HTMLElement | null;
    if (i) i.style.transform = `rotate(${ang}rad)`;
    this.dmgArcEl.classList.remove('show');
    void this.dmgArcEl.offsetWidth;
    this.dmgArcEl.classList.add('show');
    this.dmgArcT = 1.05;
  }

  /** 得分连跳条目：+100 击倒敌人 / +50 爆头奖励 / +250 占领据点 */
  scorePop(pts: string, text: string, kind: string): void {
    const el = document.createElement('div');
    el.className = `score-pop ${kind}`;
    const b = document.createElement('b');
    b.textContent = pts;
    const sp = document.createElement('span');
    sp.textContent = text;
    el.appendChild(b);
    el.appendChild(sp);
    this.scorePopsEl.appendChild(el);
    while (this.scorePopsEl.children.length > 5) this.scorePopsEl.firstElementChild?.remove();
    window.setTimeout(() => el.remove(), 1750);
  }

  /* ---------- 左下角 Canvas 战术小地图 ---------- */

  private nadeWarnEl = $('nade-warn');
  private nadeWarnOn = false;

  private buildMinimapBase(): void {
    const S = 420;
    const { k, cx, cz } = MAP.scale;
    const base = document.createElement('canvas');
    base.width = S;
    base.height = S;
    const c = base.getContext('2d')!;
    const X = (x: number) => S / 2 + (x - cx) * k;
    const Y = (z: number) => S / 2 + (z - cz) * k;
    const F = MAP.features;
    c.fillStyle = MAP.id === 'ridge' ? '#31452f' : '#33543a';
    c.fillRect(0, 0, S, S);
    // 可玩边界填充 + 裁剪
    c.beginPath();
    F.playPoly.forEach((p, i) => (i === 0 ? c.moveTo(X(p[0]), Y(p[1])) : c.lineTo(X(p[0]), Y(p[1]))));
    c.closePath();
    if (MAP.id === 'ridge') {
      const grad = c.createLinearGradient(0, 0, S, S);
      grad.addColorStop(0, '#7fbf72');
      grad.addColorStop(0.5, '#8cbe6c');
      grad.addColorStop(1, '#6fae62');
      c.fillStyle = grad;
    } else {
      const grad = c.createLinearGradient(0, 0, S, S);
      grad.addColorStop(0, '#82cb68');
      grad.addColorStop(0.55, '#6fba5b');
      grad.addColorStop(1, '#5da54f');
      c.fillStyle = grad;
    }
    c.fill();
    c.save();
    c.clip();
    if (MAP.id === 'ridge') {
      // 006R：真实地形高程栅格（五区台地/副脊/南堤/河槽同源于 ridgeTerrain）
      const cell = 6;
      for (let py = 0; py < S; py += cell) {
        for (let px = 0; px < S; px += cell) {
          const wx = cx + ((px + cell / 2) - S / 2) / k;
          const wz = cz + ((py + cell / 2) - S / 2) / k;
          const h = ridgeTerrain(wx, wz);
          const hx = ridgeTerrain(wx + 2.2, wz), hz = ridgeTerrain(wx, wz + 2.2);
          const slope = Math.hypot(hx - h, hz - h) / 2.2;
          const stops: [number, number, number, number][] = [
            [-1.0, 104, 132, 110], [3.0, 122, 154, 100], [8.0, 136, 163, 102], [14.0, 150, 158, 112],
            [20.0, 162, 155, 128], [28.0, 180, 174, 158], [38.0, 210, 206, 196],
          ];
          let r = 136, g = 163, b = 102;
          if (h <= stops[0][0]) { r = stops[0][1]; g = stops[0][2]; b = stops[0][3]; }
          else if (h >= stops[stops.length - 1][0]) { const z = stops[stops.length - 1]; r = z[1]; g = z[2]; b = z[3]; }
          else for (let i = 0; i < stops.length - 1; i++) {
            const a = stops[i], c2 = stops[i + 1];
            if (h <= c2[0]) { const t = (h - a[0]) / (c2[0] - a[0]); r = a[1] + (c2[1] - a[1]) * t; g = a[2] + (c2[2] - a[2]) * t; b = a[3] + (c2[3] - a[3]) * t; break; }
          }
          const qd = Math.hypot(wx - 110, wz + 12);
          if (qd < 44) {
            const shadeQ = Math.max(0.82, 1.08 - Math.abs(h - 9) * 0.025);
            r = 180 * shadeQ; g = 170 * shadeQ; b = 150 * shadeQ;
          } else if (wx >= -70 && wx <= 58 && Math.abs(wz - railZ(wx)) < 7.0) {
            r = 128; g = 121; b = 110;
          } else if (Math.abs(wx - canalCenterX(wz)) < 6.5) {
            r = 138; g = 132; b = 112;
          }
          const bright = Math.max(0.72, Math.min(1.16, 0.92 + ((hx - h) - (hz - h)) * 0.03 - slope * 0.05));
          c.fillStyle = `rgb(${Math.round(r * bright)},${Math.round(g * bright)},${Math.round(b * bright)})`;
          c.fillRect(px, py, cell + 0.5, cell + 0.5);
        }
      }
      c.lineCap = 'round';
      c.lineJoin = 'round';
      // 河道：岸滩 + 水面（北入 C 狭沟，南溪绕向西南便桥）
      for (const [w, col] of [[9.0 * k, 'rgba(150,138,110,0.72)'], [4.4 * k, '#4bb3e4']] as [number, string][]) {
        c.strokeStyle = col;
        c.lineWidth = w;
        c.beginPath();
        for (let z = -112; z <= 112; z += 3) {
          const px = X(canalCenterX(z)), py = Y(z);
          if (z === -112) c.moveTo(px, py); else c.lineTo(px, py);
        }
        c.stroke();
      }
      // 铁路：南带路堤与货场股道
      c.strokeStyle = 'rgba(62,56,47,0.82)';
      c.lineWidth = 4.2 * k;
      c.beginPath();
      for (let x = -68; x <= 58; x += 6) { const px = X(x), py = Y(railZ(x)); if (x === -68) c.moveTo(px, py); else c.lineTo(px, py); }
      c.stroke();
      c.strokeStyle = '#d4c29c';
      c.lineWidth = 0.8;
      c.beginPath();
      for (let x = -68; x <= 58; x += 6) { const px = X(x), py = Y(railZ(x)); if (x === -68) c.moveTo(px, py); else c.lineTo(px, py); }
      c.stroke();
      // 006R 道路网（真实主线/支线/外环）
      c.strokeStyle = 'rgba(196,174,132,0.72)';
      for (const road of F.roads ?? []) {
        c.lineWidth = Math.max(1.4, (road.width ?? 3) * k * 0.78);
        c.beginPath();
        road.pts.forEach((p, i) => { const px = X(p[0]), py = Y(p[1]); if (i === 0) c.moveTo(px, py); else c.lineTo(px, py); });
        c.stroke();
      }
      // 桥：C 斜主桥、南溪便桥
      c.strokeStyle = 'rgba(244,236,208,0.95)';
      c.lineWidth = 5.0;
      c.beginPath();
      c.moveTo(X(-22), Y(-12.4)); c.lineTo(X(23), Y(-7.5));
      c.stroke();
      c.lineWidth = 3.4;
      c.beginPath();
      c.moveTo(X(-56.5), Y(57)); c.lineTo(X(-35.5), Y(57));
      c.stroke();
    } else {
      // 旧图：C 信号铁塔山等高线
      const rings: [number, string][] = [
        [36, 'rgba(126, 190, 92, 0.55)'], [28, 'rgba(146, 210, 104, 0.7)'], [20, 'rgba(168, 224, 120, 0.8)'],
        [14, 'rgba(188, 234, 136, 0.88)'], [10.2, 'rgba(210, 244, 158, 0.95)'],
      ];
      for (const [rr, col] of rings) {
        c.fillStyle = col;
        c.beginPath();
        c.arc(X(0), Y(0), rr * k, 0, Math.PI * 2);
        c.fill();
      }
      for (const m of F.mounds) {
        c.fillStyle = 'rgba(160, 190, 110, 0.55)';
        c.beginPath();
        c.arc(X(m.x), Y(m.z), m.r * k, 0, Math.PI * 2);
        c.fill();
      }
      c.lineCap = 'round';
      c.lineJoin = 'round';
      for (const sign of [-1, 1]) {
        for (const [w, col] of [[12 * k, '#e6d3a0'], [6.8 * k, '#55b9ec']] as [number, string][]) {
          c.strokeStyle = col;
          c.lineWidth = w;
          c.beginPath();
          let first = true;
          for (let ax = 64; ax <= 198; ax += 3) {
            const wx = sign * ax;
            const px = X(wx), pz = Y(F.streamZ(wx));
            if (first) { c.moveTo(px, pz); first = false; } else c.lineTo(px, pz);
          }
          c.stroke();
        }
      }
      for (const f of F.fords) {
        c.strokeStyle = 'rgba(240, 232, 204, 0.96)';
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(X(f.x), Y(F.streamZ(f.x) - 5.2));
        c.lineTo(X(f.x), Y(F.streamZ(f.x) + 5.2));
        c.stroke();
      }
    }
    // 交通壕
    c.strokeStyle = 'rgba(120, 92, 56, 0.8)';
    c.lineWidth = 2.2;
    for (const t of F.trenches) {
      c.beginPath();
      t.pts.forEach((p, i) => (i === 0 ? c.moveTo(X(p[0]), Y(p[1])) : c.lineTo(X(p[0]), Y(p[1]))));
      c.stroke();
    }
    // 桥梁
    c.fillStyle = MAP.id === 'ridge' ? '#d76a56' : '#d9dee4';
    c.strokeStyle = MAP.id === 'ridge' ? '#7c2f27' : '#7d8794';
    c.lineWidth = 1.8;
    for (const b of F.bridges) {
      const bx = X(b.x - b.halfW);
      const bz = Y(b.z - b.halfL);
      const bw = b.halfW * 2 * k;
      const bh = b.halfL * 2 * k;
      c.fillRect(bx, bz, bw, bh);
      c.strokeRect(bx, bz, bw, bh);
    }
    // 道路
    c.strokeStyle = MAP.id === 'ridge' ? '#d7b077' : '#dcb271';
    for (const road of F.roads) {
      const pts = F.sampleSmooth(road.pts, 6);
      c.lineWidth = Math.max(2.4, road.width * k * 0.9);
      c.beginPath();
      pts.forEach((p, i) => (i === 0 ? c.moveTo(X(p.x), Y(p.z)) : c.lineTo(X(p.x), Y(p.z))));
      c.stroke();
    }
    // 建筑轮廓
    c.fillStyle = MAP.id === 'ridge' ? '#95a0ac' : '#8d96a3';
    c.strokeStyle = 'rgba(30, 40, 56, 0.55)';
    c.lineWidth = 1.4;
    for (const r of this.game.world.mapRects) {
      const rx = X(r.minX), rz = Y(r.minZ);
      const rw = (r.maxX - r.minX) * k, rh = (r.maxZ - r.minZ) * k;
      c.fillRect(rx, rz, rw, rh);
      c.strokeRect(rx, rz, rw, rh);
    }
    c.restore();
    // 可玩边界
    c.strokeStyle = 'rgba(255,255,255,0.92)';
    c.lineWidth = 3;
    c.beginPath();
    F.playPoly.forEach((p, i) => (i === 0 ? c.moveTo(X(p[0]), Y(p[1])) : c.lineTo(X(p[0]), Y(p[1]))));
    c.closePath();
    c.stroke();
    // 地标：旧图信号铁塔 / 新图西镇水塔 + 东料场龙门吊
    const drawMark = (x: number, z: number, txt: string, bg: string, r: number) => {
      c.fillStyle = bg;
      c.beginPath();
      c.arc(X(x), Y(z), r, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#ffffff';
      c.font = 'bold 11px Arial, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(txt, X(x), Y(z) + 0.5);
    };
    if (MAP.id === 'ridge') {
      drawMark(F.tower.x, F.tower.z, '塔', '#e0e7ee', 8);
      drawMark(150, -24, '吊', '#e6b92e', 8);
    } else {
      drawMark(F.tower.x, F.tower.z, '塔', '#e6473d', 4.5);
    }
    c.fillStyle = 'rgba(255,255,255,0.9)';
    c.font = 'bold 20px Arial, sans-serif';
    c.fillText('N', S / 2, 22);
    this.minimapBase = base;
  }

  private drawMinimap(): void {
    const g = this.game;
    if (!this.minimapBase) this.buildMinimapBase();
    const c = this.miniCtx;
    const S = 420;
    const { k, cx, cz } = MAP.scale;
    const X = (x: number) => S / 2 + (x - cx) * k;
    const Y = (z: number) => S / 2 + (z - cz) * k;
    c.drawImage(this.minimapBase!, 0, 0);
    // 活跃手雷点：敌方红圈脉动，己方绿点
    for (const gn of g.grenadeMarkers()) {
      const mx = X(gn.x);
      const my = Y(gn.z);
      if (gn.team === RED) {
        const pr = 1 - Math.max(0, Math.min(1, gn.fuse / 1.7));
        c.strokeStyle = `rgba(255, 70, 60, ${0.55 + 0.45 * Math.sin(g.time * 16)})`;
        c.lineWidth = 2.4;
        c.beginPath();
        c.arc(mx, my, 5 + pr * 9, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = '#ff3b30';
        c.beginPath();
        c.arc(mx, my, 3.2, 0, Math.PI * 2);
        c.fill();
      } else {
        c.fillStyle = '#8dff9f';
        c.beginPath();
        c.arc(mx, my, 3.2, 0, Math.PI * 2);
        c.fill();
      }
    }
    // 队友（浅蓝点，24v24 时略小防糊；WOBBLE-014：同小队队友=亮绿带白圈）
    const dotR = g.teamSize > 12 ? 3.3 : 4.2;
    const squadIds = new Set(g.playerSquadMembers().map((m) => m.id));
    for (const u of g.units) {
      if (!u.alive || u.isPlayer || u.team !== BLUE) continue;
      const mx = X(u.pos.x), my = Y(u.pos.z);
      if (squadIds.has(u.id)) {
        c.fillStyle = '#8dff9f';
        c.strokeStyle = '#ffffff';
        c.lineWidth = 2;
        c.beginPath(); c.arc(mx, my, dotR + 1.9, 0, Math.PI * 2); c.fill(); c.stroke();
      } else {
        c.fillStyle = '#a8c8ff';
        c.beginPath();
        c.arc(mx, my, dotR, 0, Math.PI * 2);
        c.fill();
      }
    }
    // WOBBLE-014：小地图道具图标——弹药箱（蓝方块白十字）/ 医疗包（绿圆白十字）/ 重生信标（菱形 + 波纹）
    const p0 = g.player;
    const nearP = (x: number, z: number, r: number) => Math.hypot(x - p0.pos.x, z - p0.pos.z) <= r;
    for (const b of g.ammoBoxes) {
      if (b.team !== BLUE && !nearP(b.x, b.z, 55)) continue;
      const mx = X(b.x), my = Y(b.z);
      c.fillStyle = b.team === BLUE ? '#3f7dff' : '#d1493c';
      c.strokeStyle = 'rgba(255,255,255,0.95)';
      c.lineWidth = 1.8;
      c.beginPath(); c.rect(mx - 8, my - 6.5, 16, 13); c.fill(); c.stroke();
      c.fillStyle = '#ffffff';
      c.fillRect(mx - 5, my - 1.6, 10, 3.2);
      c.fillRect(mx - 1.6, my - 5, 3.2, 10);
    }
    for (const m of g.medkits) {
      if (m.team !== BLUE && !nearP(m.x, m.z, 55)) continue;
      const mx = X(m.x), my = Y(m.z);
      c.fillStyle = m.team === BLUE ? '#27c86b' : '#e06a4a';
      c.strokeStyle = 'rgba(255,255,255,0.95)';
      c.lineWidth = 1.8;
      c.beginPath(); c.arc(mx, my, 9.5, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#ffffff';
      c.fillRect(mx - 5.5, my - 1.6, 11, 3.2);
      c.fillRect(mx - 1.6, my - 5.5, 3.2, 11);
    }
    for (const b of g.beacons) {
      if (b.team !== BLUE && !nearP(b.x, b.z, 55)) continue;
      const mx = X(b.x), my = Y(b.z);
      const col = b.team === BLUE ? '#35e0ff' : '#ff8a3a';
      // 信号波纹
      const ph = (g.time * 1.1 + b.id * 0.37) % 1;
      c.globalAlpha = 0.85 * (1 - ph);
      c.strokeStyle = col;
      c.lineWidth = 2.4;
      c.beginPath(); c.arc(mx, my, 10 + ph * 13, 0, Math.PI * 2); c.stroke();
      c.globalAlpha = 1;
      c.save();
      c.translate(mx, my);
      c.rotate(Math.PI / 4);
      c.fillStyle = col;
      c.strokeStyle = b.ownerId === g.player.id ? '#ffffff' : 'rgba(10,20,30,0.85)';
      c.lineWidth = b.ownerId === g.player.id ? 3 : 2;
      c.beginPath(); c.rect(-7, -7, 14, 14); c.fill(); c.stroke();
      c.restore();
    }
    // 红队：仅显示正在开火（1.4s 内）或已被 Q 标点的敌人
    for (const u of g.units) {
      if (!u.alive || u.team !== RED) continue;
      const spotted = u.spotT > 0;
      const firing = g.time - u.lastShotTime < 1.4;
      if (!spotted && !firing) continue;
      const mx = X(u.pos.x);
      const my = Y(u.pos.z);
      if (spotted) {
        c.fillStyle = '#ff2d2d';
        c.beginPath();
        c.moveTo(mx, my - 9);
        c.lineTo(mx - 7.5, my + 5);
        c.lineTo(mx + 7.5, my + 5);
        c.closePath();
        c.fill();
        c.strokeStyle = 'rgba(255,255,255,0.95)';
        c.lineWidth = 1.6;
        c.stroke();
      } else {
        c.fillStyle = '#ff6a58';
        c.beginPath();
        c.arc(mx, my, g.teamSize > 12 ? 3.6 : 4.6, 0, Math.PI * 2);
        c.fill();
      }
    }
    // WOBBLE-015：载具（己方蓝 / 敌方红；坦克更大带炮塔，按车头朝向旋转；摧毁后不显示）
    for (const v of g.vehicles) {
      if (!v.alive) continue;
      if (v.team !== BLUE && !nearP(v.x, v.z, 70)) continue;
      const mx = X(v.x), my = Y(v.z);
      c.save();
      c.translate(mx, my);
      c.rotate(-v.yaw);
      c.fillStyle = v.team === BLUE ? '#5b9bff' : '#ff6a52';
      c.strokeStyle = 'rgba(255,255,255,0.95)';
      c.lineWidth = 2.4;
      if (v.kind === 'tank') {
        c.beginPath(); c.rect(-7.4, -9.5, 14.8, 19); c.fill(); c.stroke();
        c.fillStyle = v.team === BLUE ? '#cfe2ff' : '#ffd2c6';
        c.fillRect(-2.8, -15.5, 5.6, 7.5);
      } else {
        c.beginPath(); c.rect(-5.2, -8.4, 10.4, 16.8); c.fill(); c.stroke();
      }
      c.restore();
    }
    // A～E 据点旗帜（归属色 + 争夺金圈）
    c.font = 'bold 18px Arial, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (let i = 0; i < MAP.points.length; i++) {
      const p = MAP.points[i];
      const owner = g.pointOwner[i];
      const mx = X(p.x);
      const my = Y(p.z);
      // WOBBLE-014：突袭的 M-COM 站点 / 已摧毁 / 未激活
      const destroyed = g.mode === 'rush' && g.rushDestroyed[i];
      const inactive = g.mode === 'rush' && !destroyed && !g.pointActive[i];
      const mcom = g.mode === 'rush' && g.pointActive[i];
      // 据点进度弧（|control| 越大弧越长，蓝/红）
      const ctrl = g.control[i];
      if (g.pointActive[i] !== false && !destroyed && Math.abs(ctrl) > 0.03) {
        c.beginPath();
        c.arc(mx, my, 19.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, Math.abs(ctrl)));
        c.strokeStyle = ctrl > 0 ? '#7fb2ff' : '#ff7a6a';
        c.lineWidth = 3.4;
        c.stroke();
      }
      c.globalAlpha = inactive ? 0.35 : 1;
      c.beginPath();
      c.arc(mx, my, 14.5, 0, Math.PI * 2);
      c.fillStyle = destroyed ? '#6b7686' : owner === BLUE ? '#2f6bff' : owner === RED ? '#f2544a' : '#7b8798';
      c.fill();
      c.lineWidth = 3;
      c.strokeStyle = g.contested[i] ? '#ffd23f' : mcom ? '#ffd23f' : 'rgba(255,255,255,0.9)';
      c.stroke();
      c.fillStyle = '#ffffff';
      c.fillText(p.id, mx, my + 1);
      if (mcom) {
        // 当前阶段 M-COM 站点：金色脉冲虚线环 + 中心红点
        const rr = 18 + 2.6 * Math.sin(g.time * 5);
        c.save();
        c.setLineDash([5, 4]);
        c.strokeStyle = '#ffd23f';
        c.lineWidth = 3;
        c.beginPath(); c.arc(mx, my, rr, 0, Math.PI * 2); c.stroke();
        c.restore();
        // WOBBLE-016：炸药已安放 → 红色急脉冲大环 + 倒计时秒数
        if ((g.rushPlanted?.[i] ?? 0) > 0) {
          const rr2 = 21 + 3.2 * Math.abs(Math.sin(g.time * 9));
          c.strokeStyle = '#ff3b30';
          c.lineWidth = 4.5;
          c.beginPath(); c.arc(mx, my, rr2, 0, Math.PI * 2); c.stroke();
          const secs = Math.ceil(g.rushPlanted[i]);
          c.font = 'bold 15px system-ui, sans-serif';
          c.fillStyle = '#1a0a08';
          c.fillRect(mx - 13, my + 20, 26, 18);
          c.fillStyle = '#ffdf5a';
          c.fillText(String(secs), mx, my + 34);
        }
      } else if (destroyed) {
        c.strokeStyle = '#ffd23f';
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(mx - 9, my - 9); c.lineTo(mx + 9, my + 9);
        c.moveTo(mx + 9, my - 9); c.lineTo(mx - 9, my + 9);
        c.stroke();
      }
      c.globalAlpha = 1;
    }
    // 玩家箭头（视角朝向）
    const p = g.player;
    if (p.alive && (g.state === 'playing' || g.state === 'dead' || g.state === 'deploy')) {
      const yaw = g.playerState.yaw;
      const ang = Math.atan2(-Math.cos(yaw), -Math.sin(yaw));
      c.save();
      c.translate(X(p.pos.x), Y(p.pos.z));
      c.rotate(ang);
      c.fillStyle = '#ffffff';
      c.strokeStyle = '#1c2430';
      c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(12, 0);
      c.lineTo(-8, -7.5);
      c.lineTo(-3.5, 0);
      c.lineTo(-8, 7.5);
      c.closePath();
      c.fill();
      c.stroke();
      c.restore();
    }
  }
  /* ---------- 状态切换（Game 调用） ---------- */

  syncPhase(): void {
    const g = this.game;
    this.startScreen.classList.toggle('hidden', g.state !== 'menu');
    this.resultScreen.classList.toggle('hidden', g.state !== 'result');
    this.pauseScreen.classList.toggle('hidden', !(g.paused && g.state !== 'menu' && g.state !== 'result'));
    this.deployScreen.classList.toggle('hidden', g.state !== 'deploy');
    this.deathBanner.classList.toggle('hidden', g.state !== 'dead');
    const inBattle = g.state === 'playing' || g.state === 'dead' || g.state === 'deploy';
    this.hud.classList.toggle('hidden', !inBattle);
    // 俯视部署时不显示战斗 HUD 顶栏/提示条，避免与「高空部署」标题重叠
    this.hud.classList.toggle('deploy-mode', g.state === 'deploy');
    // 阵亡慢镜时让出顶部，避免「被击倒！」与顶栏/占点进度重叠
    this.hud.classList.toggle('dead-mode', g.state === 'dead');
    this.muteTag.classList.toggle('hidden', !g.sfx.muted);
    this.crosshair.style.display = g.state === 'playing' && g.player.alive ? 'block' : 'none';
    if (g.state === 'deploy') {
      this.deployKey = '';
      this.capSig = '';
    }
    if (g.state === 'deploy' || g.state === 'menu' || g.state === 'result') {
      this.dmgArcT = 0;
      this.dmgArcEl.classList.remove('show');
    }
    this.renderBoard();
  }

  boardVisible(v: boolean): void {
    this.scoreboard.classList.toggle('hidden', !v);
    if (v) this.renderBoard();
  }

  renderBoard(): void {
    const g = this.game;
    const parts: string[] = [];
    parts.push('<div class="board-points">');
    MAP.points.forEach((p, i) => {
      const owner = g.pointOwner[i];
      const cls = owner === BLUE ? 'blue' : owner === RED ? 'red' : '';
      const extra = g.contested[i] ? ' · 争夺' : '';
      parts.push(`<div class="board-pt ${cls}">${p.id} · ${owner === null ? '中立' : TEAM_NAMES[owner]}${extra}</div>`);
    });
    parts.push('</div>');
    parts.push(`<div style="text-align:center;font-size:13px;color:#64748b;font-weight:700;margin-bottom:4px">我方击杀 ${g.units.filter((u) => u.team === BLUE).reduce((s, u) => s + u.kills, 0)} · 敌方击杀 ${g.units.filter((u) => u.team === RED).reduce((s, u) => s + u.kills, 0)}</div>`);
    parts.push('<div class="board-cols">');
    for (const team of [BLUE, RED] as Team[]) {
      const list = g.units.filter((u) => u.team === team && (!u.isPlayer || true)).sort((a, b) => b.kills - a.kills || a.deaths - b.deaths);
      parts.push(`<div class="board-col ${team === BLUE ? 'blue' : 'red'}"><h3>${TEAM_NAMES[team]} · 兵力票 ${Math.ceil(g.tickets[team])}</h3>`);
      parts.push('<table class="board-table"><tr><th>士兵</th><th class="num">击杀</th><th class="num">阵亡</th><th class="num">占点</th></tr>');
      for (const u of list) {
        parts.push(
          `<tr class="${u.isPlayer ? 'me' : ''}"><td>${u.isPlayer ? '★ 你' : u.name}</td><td class="num">${u.kills}</td><td class="num">${u.deaths}</td><td class="num">${u.captures}</td></tr>`,
        );
      }
      parts.push('</table></div>');
    }
    parts.push('</div>');
    this.boardBody.innerHTML = parts.join('');
  }

  showResult(data: ResultData): void {
    const g = this.game;
    const title = $('result-title');
    title.textContent = data.win ? '胜利！' : '战败…';
    title.classList.toggle('lose', !data.win);
    $('result-sub').textContent = data.reason;
    const tb = Math.max(0, Math.round(g.tickets[BLUE]));
    const tr = Math.max(0, Math.round(g.tickets[RED]));
    ($('rt-blue') as HTMLElement).style.width = `${(tb / TICKETS_MAX) * 100}%`;
    ($('rt-red') as HTMLElement).style.width = `${(tr / TICKETS_MAX) * 100}%`;
    $('rt-num-blue').textContent = String(tb);
    $('rt-num-red').textContent = String(tr);
    const mins = Math.floor(data.duration / 60);
    const secs = Math.floor(data.duration % 60);
    const p = g.player;
    $('result-stats').innerHTML = `
      <div class="rs-item"><div class="rs-val">${p.kills}</div><div class="rs-label">击杀</div></div>
      <div class="rs-item"><div class="rs-val">${g.playerHeadshots}</div><div class="rs-label">爆头</div></div>
      <div class="rs-item"><div class="rs-val">${p.deaths}</div><div class="rs-label">阵亡</div></div>
      <div class="rs-item"><div class="rs-val">${p.captures}</div><div class="rs-label">占点</div></div>
      <div class="rs-item"><div class="rs-val">${g.score}</div><div class="rs-label">得分</div></div>
      <div class="rs-item"><div class="rs-val">${mins}:${String(secs).padStart(2, '0')}</div><div class="rs-label">用时</div></div>`;
    // WOBBLE-012：结算分项（个人明细已在上方；这里给得分构成 / 团队数据 / 双方 MVP）
    const rb = document.getElementById('result-breakdown');
    if (rb) {
      const chips = data.chips.length
        ? data.chips.map((c) => `<span class="rb-chip">${c.label} <b>${c.pts}</b></span>`).join('')
        : '<span class="rb-chip dim">本局没有得分记录</span>';
      const mvp = (label: string, teamCls: string, m: ResultData['mvpBlue']): string =>
        m
          ? `<div class="rb-mvp-row"><span class="rb-mvp-tag ${teamCls}">${label} MVP</span><span class="rb-mvp-name">${m.name}<em>${m.clsName}</em></span><span class="rb-mvp-num">击倒 ${m.kills} · 占点 ${m.captures} · 贡献 ${m.points}</span></div>`
          : '';
      rb.innerHTML = `
        <div class="rb-sec">
          <div class="rb-title">得分构成 <span class="rb-sub">（${data.team.playerClass} · 蓝队）</span></div>
          <div class="rb-chips">${chips}</div>
        </div>
        <div class="rb-sec">
          <div class="rb-title">本局战地数据</div>
          <div class="rb-chips">
            <span class="rb-chip">全队被救起 <b>${data.team.blueRevives}</b></span>
            <span class="rb-chip">架设信标 <b>${data.team.beaconsPlaced}</b></span>
            <span class="rb-chip">信标重生 <b>${data.team.beaconSpawns}</b></span>
            <span class="rb-chip">信标被摧毁 <b>${data.team.beaconsDestroyed}</b></span>
            <span class="rb-chip">你的爆头 <b>${g.playerHeadshots}</b></span>
            <span class="rb-chip">弹药箱投放 <b>${g.playerBoxesPlaced}</b></span>
            <span class="rb-chip">医疗包投放 <b>${g.playerMedkitsPlaced}</b></span>
            <span class="rb-chip">医疗包治疗 <b>${Math.round(g.medkitHealTotal)}</b></span>
            <span class="rb-chip">弹药补给 <b>${g.ammoRefills}</b></span>
            <span class="rb-chip">队友用你的信标 <b>${g.playerBeaconSpawns}</b></span>
          </div>
        </div>
        <div class="rb-sec">
          <div class="rb-title">本局 MVP</div>
          ${mvp('蓝队', 'blue', data.mvpBlue)}
          ${mvp('红队', 'red', data.mvpRed)}
        </div>`;
    }
    this.syncPhase();
  }

  /* ---------- 每帧刷新 ---------- */

  update(realDt: number): void {
    const g = this.game;

    // 瞬时反馈计时
    if (this.hitT > 0) {
      this.hitT -= realDt;
      if (this.hitT <= 0) this.hitmarker.classList.remove('show');
    }
    if (this.popupT > 0) {
      this.popupT -= realDt;
      if (this.popupT <= 0) this.killPopupEl.classList.remove('show');
    }
    if (this.toastT > 0) {
      this.toastT -= realDt;
      if (this.toastT <= 0) { this.toastEl.classList.remove('show'); this.toastPrio = 0; }
    }
    if (this.dmgArcT > 0) {
      this.dmgArcT -= realDt;
      if (this.dmgArcT <= 0) this.dmgArcEl.classList.remove('show');
    }

    const inBattle = g.state === 'playing' || g.state === 'dead' || g.state === 'deploy';
    if (!inBattle) return;

    // 兵力票
    const tb = Math.max(0, Math.round(g.tickets[BLUE]));
    const tr = Math.max(0, Math.round(g.tickets[RED]));
    if (this.tnumBlue.textContent !== String(tb)) this.tnumBlue.textContent = String(tb);
    if (this.tnumRed.textContent !== String(tr)) this.tnumRed.textContent = String(tr);
    this.tbarBlue.style.width = `${(tb / TICKETS_MAX) * 100}%`;
    this.tbarRed.style.width = `${(tr / TICKETS_MAX) * 100}%`;
    // 决胜脉冲：任一方兵力票 < 40 时顶栏轻量红脉冲
    const lowB = tb > 0 && tb < LOW_TICKET;
    const lowR = tr > 0 && tr < LOW_TICKET;
    const pkey = `${lowB}${lowR}`;
    if (pkey !== this.pulseKey) {
      this.pulseKey = pkey;
      this.ticketsEl.classList.toggle('pulse-low', lowB || lowR);
      this.ticketsEl.classList.toggle('pulse-low-blue', lowB);
      this.ticketsEl.classList.toggle('pulse-low-red', lowR);
    }
    // 得分 + 小地图
    if (this.scoreSig !== g.score) {
      this.scoreSig = g.score;
      this.scoreNum.textContent = String(g.score);
    }
    if (g.state !== 'deploy') this.drawMinimap();

    // 据点令牌
    let bluePts = 0;
    let redPts = 0;
    for (let i = 0; i < MAP.points.length; i++) {
      const fe = this.flagEls[i];
      const owner = g.pointOwner[i];
      if (owner === BLUE) bluePts++;
      else if (owner === RED) redPts++;
      const mine = owner === BLUE;
      const redIn = g.pointRedIn?.[i] ?? 0;
      const enemyPush = mine && redIn > 0;
      const destroyed = g.mode === 'rush' && g.rushDestroyed[i];
      const inactive = g.mode === 'rush' && !destroyed && !g.pointActive[i];
      const mcom = g.mode === 'rush' && g.pointActive[i];
      const planted = g.mode === 'rush' && (g.rushPlanted?.[i] ?? 0) > 0;
      const cls = `flag-token${owner === BLUE ? ' owner-blue' : owner === RED ? ' owner-red' : ''}${g.contested[i] ? ' contested' : ''}${enemyPush ? ' enemy-push' : ''}${destroyed ? ' destroyed' : ''}${inactive ? ' inactive' : ''}${mcom ? ' mcom' : ''}${planted ? ' planted' : ''}`;
      if (fe.ownerCls !== cls) {
        fe.token.className = cls;
        fe.ownerCls = cls;
      }
      const capT = g.capTeam[i];
      const c = g.control[i];
      let w = 0;
      if (capT !== null) {
        const frac = capT === BLUE ? (c + 1) / 2 : (1 - c) / 2;
        w = Math.round(Math.max(0, Math.min(1, frac)) * 100);
      }
      if (fe.barW !== w) {
        fe.bar.style.width = `${w}%`;
        fe.bar.style.background = capT === RED ? '#ffb03a' : '#ffd23f';
        fe.barW = w;
      }
    }

    // WOBBLE-011（P1-3）：据点争夺实时广播（敌方踩进我方据点 → 红色告警 + 被占进度；我方在敌方/中立点 → 黄色推进进度；双方同圈 → 争夺中）
    let capRows = '';
    if (g.mode === 'rush') {
      // WOBBLE-016：突袭——炸药倒计时 / 守军拆弹 / 正在安放
      for (let i = 0; i < MAP.points.length; i++) {
        if (!g.pointActive[i] || g.rushDestroyed[i]) continue;
        const p = MAP.points[i];
        const planted = g.rushPlanted?.[i] ?? 0;
        const arm = g.rushArmProgress?.[i] ?? 0;
        const def = g.rushDefuseProgress?.[i] ?? 0;
        if (planted > 0) {
          const pct = Math.round(clamp01(planted / 25) * 100);
          capRows += `<div class="cap-row enemy"><span class="cap-ic">🧨</span><span><b>${p.id} 站</b> M-COM 已安放 · <b>${planted.toFixed(1)}s</b> 后引爆——${(g.rushAttacker ?? BLUE) === BLUE ? '守住别让守军拆弹' : '进圈按住 F 拆弹！'}</span><span class="cap-bar"><i style="width:${pct}%"></i></span></div>`;
          if (def > 0.02) capRows += `<div class="cap-row enemy"><span class="cap-ic">🔧</span><span>⚠ ${(g.rushAttacker ?? BLUE) === BLUE ? '守军' : '我方'}正在拆除 <b>${p.id} 站</b> 炸药 · ${Math.round(clamp01(def) * 100)}%（${(g.rushAttacker ?? BLUE) === BLUE ? '清掉圈内守军！' : '守到拆完！'}）</span><span class="cap-bar"><i style="width:${Math.round(clamp01(def) * 100)}%"></i></span></div>`;
        } else if (arm > 0.02) {
          const pct = Math.round(clamp01(arm) * 100);
          capRows += `<div class="cap-row push"><span class="cap-ic">🧨</span><span>${(g.rushAttacker ?? BLUE) === BLUE ? `正在安放 <b>${p.id} 站</b> 炸药 · ${pct}%（站在圈里按住 <b>F</b>）` : `红队正在安放 <b>${p.id} 站</b> 炸药 · ${pct}%（进圈按 F 拆弹 / 清掉红队）`}</span><span class="cap-bar"><i style="width:${pct}%"></i></span></div>`;
        }
      }
    } else {
      // WOBBLE-027：征服实战只留一条情境提示（受击/复活/所在圈进度优先，其次敌占我方点、再其次争夺、最后其它点进度）
      const cand: { pri: number; row: string }[] = [];
      const px = g.player.pos.x, pz = g.player.pos.z;
      for (let i = 0; i < MAP.points.length; i++) {
        const p = MAP.points[i];
        const owner = g.pointOwner[i];
        const c = g.control[i];
        const blueIn = g.pointBlueIn?.[i] ?? 0;
        const redIn = g.pointRedIn?.[i] ?? 0;
        const isC = g.contested[i];
        const meIn = Math.hypot(px - p.x, pz - p.z) < 12 ? 1 : 0;
        if (owner === BLUE && redIn > 0) {
          const pct = Math.round(clamp01((1 - c) / 2) * 100);
          cand.push({ pri: (meIn ? 0 : 30) + pct, row: `<div class="cap-row enemy"><span class="cap-ic">⚠</span><span>${meIn ? '你正在被夺取' : '敌方正在占领'} <b>${p.id} 点</b> · ${pct}%</span><span class="cap-bar"><i style="width:${pct}%"></i></span></div>` });
        } else if (isC) {
          cand.push({ pri: (meIn ? 5 : 50) + (owner === BLUE ? 0 : 10), row: owner === BLUE
            ? `<div class="cap-row contest"><span class="cap-ic">⚔</span><span><b>${p.id} 点</b> 争夺中！敌方已压进圈内，先清掉他们</span></div>`
            : `<div class="cap-row contest"><span class="cap-ic">⚔</span><span><b>${p.id} 点</b> 争夺中！清掉圈内敌人才能推进</span></div>` });
        } else if (owner !== BLUE && blueIn > 0) {
          const pct = Math.round(clamp01((c + 1) / 2) * 100);
          cand.push({ pri: (meIn ? 1 : 40) + pct, row: `<div class="cap-row push"><span class="cap-ic">⚑</span><span>正在占领 <b>${p.id} 点</b> · ${pct}%</span><span class="cap-bar"><i style="width:${pct}%"></i></span></div>` });
        }
      }
      cand.sort((a, b) => a.pri - b.pri);
      if (cand.length) capRows = cand[0].row;
    }
    if (capRows !== this.capAlertSig) {
      this.capAlertSig = capRows;
      this.capAlertEl.innerHTML = capRows;
    }

    // 票数（WOBBLE-010：经典 BF 规则——只有占点过半才让对方掉票，线性加速，全占 1 票/秒；WOBBLE-014：按模式显示）
    let bleedText = `双方据点 ${bluePts} : ${redPts} · 未过半不掉票`;
    let bleedCls = '';
    if (g.mode === 'rush') {
      const sitesTxt = g.activeRushSites().map((i) => ((g.rushPlanted?.[i] ?? 0) > 0 ? `🧨${MAP.points[i].id}` : MAP.points[i].id)).join('、') || '—';
      const halfTxt = (g.rushHalf ?? 0) === 0 ? '上半场 · 你攻' : '下半场 · 换边 · 你守';
      const rushAtk = g.rushAttacker ?? BLUE;
      bleedText = `突袭 ${halfTxt} · 阶段 ${Math.min(g.rushStage + 1, g.rushStageCount)}/${g.rushStageCount} · M-COM 目标 ${sitesTxt}（剩 ${g.rushRemaining()}）· ${rushAtk === BLUE ? '蓝队' : '红队'}攻方票 ${Math.ceil(Math.max(0, g.tickets[rushAtk]))}`;
      bleedCls = 'bleed-blue';
    } else if (g.mode === 'assault') {
      const baseTxt = `征服突击 · 你是攻方 · 占满 ${MAP.points.length} 点即胜（红方无基地）`;
      if (g.bleedRedOnBlue > 0) { bleedText = `${baseTxt} · 红方占多数 蓝队 -${g.bleedRedOnBlue.toFixed(2)} 票/秒`; bleedCls = 'bleed-red'; }
      else if (g.bleedBlueOnRed > 0) { bleedText = `${baseTxt} · 蓝队 ${bluePts}:${redPts} 压红票 -${g.bleedBlueOnRed.toFixed(2)} 票/秒`; bleedCls = 'bleed-blue'; }
      else { bleedText = baseTxt; bleedCls = ''; }
    } else if (g.bleedBlueOnRed > 0) {
      bleedText = `蓝队占多数 ${bluePts}:${redPts} · 红队 -${g.bleedBlueOnRed.toFixed(2)} 票/秒${bluePts === MAP.points.length ? '（全占加速！）' : ''}`;
      bleedCls = 'bleed-blue';
    } else if (g.bleedRedOnBlue > 0) {
      bleedText = `红队占多数 ${redPts}:${bluePts} · 蓝队 -${g.bleedRedOnBlue.toFixed(2)} 票/秒${redPts === MAP.points.length ? '（全占加速！）' : ''}`;
      bleedCls = 'bleed-red';
    } else if (bluePts > redPts) {
      bleedText = `蓝队据点领先 ${bluePts}:${redPts} · 再占 1 点即可压票`;
      bleedCls = 'bleed-blue';
    } else if (redPts > bluePts) {
      bleedText = `红队据点领先 ${redPts}:${bluePts} · 再占 1 点即可压票`;
      bleedCls = 'bleed-red';
    }
    // WOBBLE-022：残局差票悬念——任一方 ≤ 60 票且双方差距 ≤ 25 票时，把"差几票、怎么翻"直接摆到顶栏
    if (g.mode !== 'rush' && tb > 0 && tr > 0) {
      const gap = Math.abs(tb - tr);
      if (Math.min(tb, tr) <= 60 && gap <= 25) {
        const leadBlue = tb >= tr;
        const trailPts = leadBlue ? redPts : bluePts;
        const leadPts = leadBlue ? bluePts : redPts;
        const trailName = leadBlue ? '红队' : '蓝队';
        const maj = Math.floor(MAP.points.length / 2) + 1;
        const needPts = Math.max(1, maj - trailPts);
        const how = trailPts > leadPts ? '已占点领先，守住就翻盘' : `再抢 ${needPts} 个点压票`;
        bleedText += ` · ⏳残局只差 ${gap} 票！${trailName}${how}`;
      }
    }
    const bkey = bleedText + bleedCls;
    if (bkey !== this.bleedKey) {
      this.bleedKey = bkey;
      this.bleed.textContent = bleedText;
      this.bleed.className = bleedCls;
    }

    // 敌方手雷边缘预警
    let warnNear = false;
    if (g.state === 'playing' && g.player.alive) {
      for (const gn of g.grenadeMarkers()) {
        if (gn.team === RED && Math.hypot(gn.x - g.player.pos.x, gn.z - g.player.pos.z) < 13) {
          warnNear = true;
          break;
        }
      }
    }
    if (warnNear !== this.nadeWarnOn) {
      this.nadeWarnOn = warnNear;
      this.nadeWarnEl.classList.toggle('show', warnNear);
    }

    // 占点进度条（节流 0.1s，内容变化才写 DOM）
    this.capTimer -= realDt;
    if (this.capTimer <= 0) {
      this.capTimer = 0.1;
      const rows: string[] = [];
      let sig = '';
      for (let i = 0; i < MAP.points.length; i++) {
        const c = g.control[i];
        const capT = g.capTeam[i];
        const p = MAP.points[i];
        // WOBBLE-027：这里只显示“其它据点”的数值进度条；争夺中 / 敌占告警统一由上方一条情境提示负责，不再重复两套
        if (!g.contested[i] && capT !== null) {
          const frac = capT === BLUE ? (c + 1) / 2 : (1 - c) / 2;
          if (frac > 0.004 && frac < 0.996) {
            const pct = Math.round(frac * 100);
            const cls = capT === BLUE ? 'blue' : 'red';
            rows.push(
              `<div class="cap-row ${cls}">${TEAM_NAMES[capT]}占领 ${p.id} ${p.desc}<div class="cap-bar"><i style="width:${pct}%"></i></div>${pct}%</div>`,
            );
            sig += `${i}${capT}${pct}|`;
          }
        }
      }
      if (rows.length > 3) rows.length = 3;
      if (sig !== this.capSig) {
        this.capSig = sig;
        this.caps.innerHTML = rows.join('');
      }
    }

    // 准星扩散
    if (g.state === 'playing' && g.player.alive) {
      this.crosshair.style.setProperty('--gap', `${g.playerState.gap.toFixed(1)}px`);
      this.crosshair.style.opacity = g.playerState.chuting ? '0' : '1';
    }

    // 生命 / 武器
    const pl = g.player;
    const hp = Math.max(0, Math.round(pl.health));
    this.hpFill.style.width = `${hp}%`;
    this.hpFill.classList.toggle('low', hp <= 35);
    if (this.hpNum.textContent !== String(hp)) this.hpNum.textContent = String(hp);

    const ps = g.playerState;
    const pv = g.playerVehicle();
    if (pv) {
      // WOBBLE-015：驾驶载具——武器面板显示车载武器与弹药/装填，载具面板显示车名/速度/HP
      // WOBBLE-019：按座位显示（0 驾驶主武器 / 1 车装机枪 / 2 后座随车无武器），车名后带当前座位
      const vsp = VEHICLE_SPECS[pv.kind];
      const seat = Math.max(0, Math.min(g.playerSeat ?? 0, vsp.seats - 1));
      const hasWpn = seat <= 1;
      const wName = seat === 0 ? vsp.weaponName : seat === 1 ? GUNNER_WPN.name : (vsp.seatNames[2] ?? '后座 · 随车');
      const wMag = seat === 0 ? vsp.mag : GUNNER_WPN.mag;
      const wReload = seat === 0 ? vsp.reload : GUNNER_WPN.reload;
      if (this.wpnName.textContent !== wName) this.wpnName.textContent = wName;
      const vmag = hasWpn ? g.vehState.ammo : 0;
      const magTxt = hasWpn ? String(vmag) : '—';
      if (this.ammoMag.textContent !== magTxt) this.ammoMag.textContent = magTxt;
      const maxTxt = hasWpn ? String(wMag) : '—';
      if (this.ammoMax.textContent !== maxTxt) this.ammoMax.textContent = maxTxt;
      this.ammoMag.classList.toggle('low', hasWpn && vmag <= Math.max(1, Math.ceil(wMag * 0.25)));
      if (hasWpn && g.vehState.reloadT > 0) {
        this.reloadBar.classList.remove('hidden');
        const k = clamp01(1 - Math.max(0, g.vehState.reloadT) / wReload);
        this.reloadFill.style.width = `${Math.round(k * 100)}%`;
      } else if (!this.reloadBar.classList.contains('hidden')) this.reloadBar.classList.add('hidden');
      const vNameTxt = `${vsp.name} · ${vsp.seatShort[seat] ?? ''}`;
      if (this.vehName.textContent !== vNameTxt) this.vehName.textContent = vNameTxt;
      const spTxt = `${Math.round(Math.abs(pv.speed) * 3.6)} km/h`;
      if (this.vehSpeed.textContent !== spTxt) this.vehSpeed.textContent = spTxt;
      const vhp = Math.max(0, Math.round(pv.hp));
      this.vehHpFill.style.width = `${Math.round((vhp / pv.maxHp) * 100)}%`;
      this.vehHpFill.classList.toggle('low', vhp <= pv.maxHp * 0.3);
      const hpTxt = `${vhp} / ${pv.maxHp}`;
      if (this.vehHpNum.textContent !== hpTxt) this.vehHpNum.textContent = hpTxt;
      if (this.vehPanel.classList.contains('hidden')) this.vehPanel.classList.remove('hidden');
    } else {
      if (!this.vehPanel.classList.contains('hidden')) this.vehPanel.classList.add('hidden');
      const wdef = WEAPONS[ps.weapon];
      if (this.wpnName.textContent !== wdef.name) this.wpnName.textContent = wdef.name;
      const mag = ps.ammo[ps.weapon];
      if (this.ammoMag.textContent !== String(mag)) this.ammoMag.textContent = String(mag);
      if (this.ammoMax.textContent !== String(wdef.magSize)) this.ammoMax.textContent = String(wdef.magSize);
      this.ammoMag.classList.toggle('low', mag <= Math.ceil(wdef.magSize * 0.25));
      if (ps.reloading) {
        this.reloadBar.classList.remove('hidden');
        const k = 1 - Math.max(0, ps.reloadT) / ps.reloadTotal;
        this.reloadFill.style.width = `${Math.round(k * 100)}%`;
      } else if (!this.reloadBar.classList.contains('hidden')) {
        this.reloadBar.classList.add('hidden');
      }
    }
    // WOBBLE-020：工程兵专精按钮高亮（局内 B 键切换时也同步）
    for (const el of this.especBtns) {
      const on = el.dataset.espec === g.engineerSpec;
      if (el.classList.contains('active') !== on) el.classList.toggle('active', on);
    }
    // WOBBLE-015：靠近无人载具时显示「按 E 上车」提示
    const promptV = g.vehiclePrompt();
    if (promptV) {
      const vsp = VEHICLE_SPECS[promptV.kind];
      const txt = `按 <b>E</b> 上车 · <span class="${promptV.team === BLUE ? 'blue' : 'red'}">${vsp.name}</span>${promptV.hp < promptV.maxHp ? `（${Math.round(promptV.hp)}/${promptV.maxHp}）` : ''}`;
      if (txt !== this.vehPromptSig) { this.vehPromptSig = txt; this.vehPromptEl.innerHTML = txt; }
      if (this.vehPromptEl.classList.contains('hidden')) this.vehPromptEl.classList.remove('hidden');
    } else if (!this.vehPromptEl.classList.contains('hidden')) {
      this.vehPromptEl.classList.add('hidden');
      this.vehPromptSig = '';
    }
    const nsig = `${ps.grenades}`;
    if (nsig !== this.nadeSig) {
      this.nadeSig = nsig;
      let html = '';
      for (let i = 0; i < 3; i++) html += `<span class="nade-dot${i < ps.grenades ? '' : ' empty'}"></span>`;
      this.nadesEl.innerHTML = html;
    }
    const vm = ps.view === 'fps' ? 'FPS' : 'TPS';
    if (this.viewMode.textContent !== vm) this.viewMode.textContent = vm;

    // WOBBLE-010（P0-1）：玩家被压制——屏幕四周泛白 + 暗角（强度随剩余压制时间）
    const supNow = g.state === 'playing' ? Math.round(clamp01(ps.suppressT / PLAYER_SUPPRESS_TIME) * 100) / 100 : 0;
    if (supNow !== this.suppressSig) {
      this.suppressSig = supNow;
      this.suppressOv.style.opacity = String(supNow);
    }

    // WOBBLE-010（P0-2）：倒地待救横幅（7 秒窗口 + 医疗兵距离/进度条）
    if (g.state === 'dead' && g.playerDownT > 0) {
      const medic = g.playerDownMedicId >= 0 ? (g.units[g.playerDownMedicId] ?? null) : null;
      const remain = g.playerDownT;
      const pct = Math.round(clamp01(1 - remain / REVIVE_WINDOW) * 100);
      const sig = `${medic ? medic.name : '—'}|${remain.toFixed(1)}|${pct}`;
      if (sig !== this.downedSig) {
        this.downedSig = sig;
        this.downedMedic.textContent = medic ? medic.name : '（附近没有医疗兵…）';
        this.downedT.textContent = remain.toFixed(1);
        this.downedFill.style.width = `${pct}%`;
      }
      if (this.downedBanner.classList.contains('hidden')) this.downedBanner.classList.remove('hidden');
      // 倒地待救时只显示倒地横幅（不叠「被击倒！慢镜头回放」）
      if (!this.deathBanner.classList.contains('hidden')) this.deathBanner.classList.add('hidden');
    } else if (!this.downedBanner.classList.contains('hidden')) {
      this.downedBanner.classList.add('hidden');
      this.downedSig = '';
    }

    // WOBBLE-011（P1-2）：击杀者名片——阵亡慢镜时显示“被 谁（兵种）用什么枪 从多远 击倒 + 爆头/残血”
    const dc = g.deathCard;
    if (g.state === 'dead' && dc && g.playerDownT <= 0) {
      const sig = JSON.stringify(dc);
      if (sig !== this.killerSig) {
        this.killerSig = sig;
        this.killerCardEl.innerHTML = this.killerCardHtml(dc, false);
      }
      if (this.killerCardEl.classList.contains('hidden')) this.killerCardEl.classList.remove('hidden');
    } else if (!this.killerCardEl.classList.contains('hidden')) {
      this.killerCardEl.classList.add('hidden');
      this.killerSig = '';
    }

    // WOBBLE-010（P0-4）：小队面板（队友名字/兵种/存活/倒地 + 当前指令目标）
    if (g.state === 'playing' && g.playerSquadId >= 0) {
      const sq = (g.aiCtx.squads ?? []).find((s) => s.id === g.playerSquadId);
      if (sq) {
        const orderPt = sq.playerOrder >= 0 ? sq.playerOrder : sq.targetPoint;
        const members = g.playerSquadMembers();
        let html = `<div class="sq-head">你的小队 · ${sq.name} · 指令 <b>${MAP.points[orderPt]?.id ?? '?'}</b>（按 Z 切换）</div>`;
        // WOBBLE-013：小队专精（Field Upgrade）等级条
        const spec = g.squadSpec();
        const pct = spec.next < 0 ? 100 : Math.min(100, Math.round((spec.xp / spec.next) * 100));
        const lvTxt = spec.level > 0 ? `Lv.${spec.level} · ${spec.name}` : 'Lv.0';
        html += `<div class="sq-spec lv${spec.level}"><div class="sq-spec-top"><span class="sq-lv">★ 专精 ${lvTxt}</span><span class="sq-xp">${spec.next < 0 ? '已满级' : `${spec.xp}/${spec.next}`}</span></div><div class="sq-bar"><i style="width:${pct}%"></i></div></div>`;
        for (const m of members) {
          const downed = g.downedAiIds().includes(m.id);
          const st = !m.alive ? (downed ? '倒地待救' : '阵亡') : m.isChuting ? '空降中' : '存活';
          html += `<div class="sq-row${downed ? ' down' : ''}${!m.alive && !downed ? ' dead' : ''}"><span class="nm">${m.name}</span><span class="cls">${CLASSES[m.cls].short}</span><span class="st">${st}</span></div>`;
        }
        if (html !== this.squadPanelSig) {
          this.squadPanelSig = html;
          this.squadPanel.innerHTML = html;
        }
        if (!this.squadPanel.classList.contains('show')) this.squadPanel.classList.add('show');
      }
    } else if (this.squadPanel.classList.contains('show')) {
      this.squadPanel.classList.remove('show');
    }

    // 部署界面
    if (g.state === 'deploy') {
      this.updateDeploy();
    } else if (!this.scoreboard.classList.contains('hidden')) {
      this.boardTimer -= realDt;
      if (this.boardTimer <= 0) {
        this.boardTimer = 0.4;
        this.renderBoard();
      }
    }
  }

  /** WOBBLE-011（P1-2）：击杀者名片 HTML（compact=true 用于部署界面“上次阵亡”一行） */
  private killerCardHtml(dc: NonNullable<Game['deathCard']>, compact: boolean): string {
    const chips =
      (dc.headshot ? '<span class="kc-chip head">爆头</span>' : '') +
      (dc.killerHp > 0 && dc.killerHp <= 35 ? `<span class="kc-chip low">对方仅剩 ${dc.killerHp} HP</span>` : '') +
      (dc.cause === 'explode' && dc.weaponName.indexOf('爆炸') < 0 ? '<span class="kc-chip">爆炸物</span>' : '');
    const cls = dc.killerClsName ? `（${dc.killerClsName}）` : '';
    const dist = dc.dist >= 0 ? `从 <b>${Math.round(dc.dist)}m</b> ` : '';
    if (compact) {
      return `☠ 上次阵亡：被 <b>${dc.killerName}</b>${cls} 用「${dc.weaponName}」${dist}击倒${chips}`;
    }
    const sub = dc.killerAlive
      ? dc.killerHp <= 35
        ? '他残血还在场上——追上去报仇！'
        : '他还在场上'
      : '他已被击倒';
    return `被 <b class="kname">${dc.killerName}</b>${cls} 用「${dc.weaponName}」${dist}击倒${chips}<span class="kc-sub">${sub}</span>`;
  }

  private updateDeploy(): void {
    const g = this.game;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const cam = g.engine.camera;
    const v = { x: 0, y: 0, z: 0 };
    let key = `${g.deploySelection}|`;
    // WOBBLE-010（P0-4）：小队队友重生按钮（小队成员变化时重建）
    const members = g.playerSquadMembers();
    const buildSig = `${g.playerSquadId}:${members.map((m) => m.id).join(',')}`;
    if (buildSig !== this.squadBuildSig) {
      this.squadBuildSig = buildSig;
      this.deploySquadEl.innerHTML = '';
      this.squadBtns = [];
      members.forEach((_, k) => {
        const b = document.createElement('button');
        b.className = 'deploy-sq';
        b.addEventListener('click', () => this.game.selectDeploy(this.game.squadDeployBase() + k));
        this.deploySquadEl.appendChild(b);
        this.squadBtns.push(b);
      });
      this.deployKey = '';
    }
    for (let i = 0; i < MAP.points.length; i++) {
      const p = MAP.points[i];
      const pos = g.engine.camera.position.clone();
      void pos;
      const vec = g.projectPoint(p.x, p.y + 1.5, p.z, v);
      const mx = this.markerEls[i];
      mx.style.left = `${Math.round(vec.x * w)}px`;
      mx.style.top = `${Math.round(vec.y * h)}px`;
      // WOBBLE-011：落进底部部署面板区域的标记隐藏（避免叠在兵种卡/按钮上）
      mx.style.visibility = vec.y < 0.48 ? 'visible' : 'hidden';
      const owner = g.pointOwner[i];
      const allowed = g.canDeployAt(i);
      const selected = g.deploySelection === i;
      const cls = `deploy-marker${owner === BLUE ? ' owner-blue' : owner === RED ? ' owner-red' : ''}${allowed ? '' : ' locked'}${selected ? ' selected' : ''}`;
      if (mx.className !== cls) mx.className = cls;
      const dp = this.dpEls[i];
      const lockedWhy = owner === BLUE ? (g.contested[i] || g.control[i] < 0.999 ? ' · 争夺中不可部署' : '') : owner === RED ? ' · 敌方控制' : ' · 未占领';
      const dpt = `${p.id} ${p.desc}${lockedWhy}`;
      if (dp.textContent !== dpt) dp.textContent = dpt;
      const dcls = `deploy-pt${owner === BLUE ? ' owner-blue' : owner === RED ? ' owner-red' : ''}${allowed ? '' : ' locked'}${selected ? ' selected' : ''}`;
      if (dp.className !== dcls) dp.className = dcls;
      dp.disabled = !allowed;
      key += `${owner},${allowed},${selected};`;
    }
    const downedIds = g.downedAiIds();
    members.forEach((m, k) => {
      const b = this.squadBtns[k];
      if (!b) return;
      const idx = g.squadDeployBase() + k;
      const allowed = g.canDeployAt(idx);
      const sel = g.deploySelection === idx;
      const st = !m.alive ? (downedIds.includes(m.id) ? '（倒地待救）' : '（阵亡）') : '';
      const txt = `⌂ ${m.name} · ${CLASSES[m.cls].short}${st}`;
      if (b.textContent !== txt) b.textContent = txt;
      if (b.disabled === allowed) b.disabled = !allowed;
      b.classList.toggle('selected', sel);
      key += `sq${k},${allowed},${sel};`;
    });
    // WOBBLE-012：重生信标旁重生按钮（有蓝队存活信标时出现）
    const bcons = g.deployBeacons();
    const bSig = bcons.map((b) => `${b.id}:${b.ownerName}`).join(',');
    if (bSig !== this.beaconBuildSig) {
      this.beaconBuildSig = bSig;
      this.deployBeaconEl.innerHTML = '';
      this.beaconBtns = [];
      bcons.forEach((_, k) => {
        const btn = document.createElement('button');
        btn.className = 'deploy-sq deploy-beacon';
        btn.addEventListener('click', () => this.game.selectDeploy(this.game.beaconDeployBase() + k));
        this.deployBeaconEl.appendChild(btn);
        this.beaconBtns.push(btn);
      });
      this.deployKey = '';
    }
    bcons.forEach((b, k) => {
      const btn = this.beaconBtns[k];
      if (!btn) return;
      const idx = g.beaconDeployBase() + k;
      const allowed = g.canDeployAt(idx);
      const sel = g.deploySelection === idx;
      const txt = `📡 ${b.ownerId === g.player.id ? '你的' : b.ownerName + '的'}信标 · 剩 ${Math.ceil(b.t)}s`;
      if (btn.textContent !== txt) btn.textContent = txt;
      if (btn.disabled === allowed) btn.disabled = !allowed;
      btn.classList.toggle('selected', sel);
      key += `bc${b.id},${allowed},${sel};`;
    });
    void cam;
    if (key !== this.deployKey) {
      this.deployKey = key;
      this.btnDeploy.disabled = g.deploySelection < 0 || !g.canDeployAt(g.deploySelection);
      for (const [idx, el] of [[MAP.deployHome, this.dpExtra[0]], [MAP.deployVanguard, this.dpExtra[1]]] as [number, HTMLElement][]) {
        el.classList.toggle('selected', g.deploySelection === idx);
        key += `${idx},${g.deploySelection === idx};`;
      }
      const sel = g.deploySelection;
      this.btnDeploy.textContent = sel >= 0 ? `部署 → ${g.deployLabel(sel)}` : '空降部署';
    }
    // WOBBLE-011：部署界面顶部“上次阵亡”名片
    const dcD = g.deathCard;
    const sigD = dcD ? JSON.stringify(dcD) : '';
    if (sigD !== this.deployLastSig) {
      this.deployLastSig = sigD;
      if (dcD) {
        this.deployLastDeathEl.innerHTML = this.killerCardHtml(dcD, true);
        this.deployLastDeathEl.classList.remove('hidden');
      } else {
        this.deployLastDeathEl.classList.add('hidden');
      }
    }
    // WOBBLE-009A：部署界面兵种卡高亮 + 能力说明（只有切换时才改 DOM）
    const clsNow = g.playerClass;
    if (this.deployClsSig !== clsNow) {
      this.deployClsSig = clsNow;
      const cdef = CLASSES[clsNow];
      for (const b of this.deployClsEls) b.classList.toggle('active', b.dataset.cls === clsNow);
      if (this.deployClsDesc) this.deployClsDesc.textContent = `${cdef.name} · ${cdef.perkName}：${cdef.perk}`;
    }
  }
}