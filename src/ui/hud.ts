import type { Game } from '../game/game';
import { BLUE, LOW_TICKET, RED, TEAM_NAMES, TICKETS_MAX, type Team } from '../game/config';
import { WEAPONS } from '../game/weapons';
import { MAP } from '../game/mapRuntime';
import { canalCenterX, railZ, ridgeTerrain } from '../game/ridge';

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

  private flagEls: FlagEl[] = [];
  private markerEls: HTMLButtonElement[] = [];
  private dpEls: HTMLButtonElement[] = [];

  private hitT = 0;
  private popupT = 0;
  private toastT = 0;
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

    $('btn-start').addEventListener('click', () => this.game.startGame());
    $('btn-resume').addEventListener('click', () => this.game.resume());
    $('btn-again').addEventListener('click', () => this.game.restart());
    $('btn-menu').addEventListener('click', () => this.game.backToMenu());
  }

  /* ---------- 事件式反馈 ---------- */

  showToast(text: string, dur = 2.6): void {
    this.toastEl.textContent = text;
    this.toastEl.classList.add('show');
    this.toastT = dur;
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
      // 002A：直接用真实地形高程栅格画小地图（山脊/支脊/山口/采石场阶梯/铁路路堤/渠沟都来自同一 ridgeTerrain）
      const cell = 6;
      for (let py = 0; py < S; py += cell) {
        for (let px = 0; px < S; px += cell) {
          const wx = cx + ((px + cell / 2) - S / 2) / k;
          const wz = cz + ((py + cell / 2) - S / 2) / k;
          const h = ridgeTerrain(wx, wz);
          const hx = ridgeTerrain(wx + 2.2, wz), hz = ridgeTerrain(wx, wz + 2.2);
          const slope = Math.hypot(hx - h, hz - h) / 2.2;
          const stops: [number, number, number, number][] = [
            [-3.0, 92, 118, 96], [1.0, 120, 158, 98], [9.0, 136, 165, 104], [17.0, 151, 153, 118],
            [27.0, 160, 148, 134], [36.0, 180, 176, 164], [46.0, 215, 212, 205],
          ];
          let r = 136, g = 165, b = 104;
          if (h <= stops[0][0]) { r = stops[0][1]; g = stops[0][2]; b = stops[0][3]; }
          else if (h >= stops[stops.length - 1][0]) { const z = stops[stops.length - 1]; r = z[1]; g = z[2]; b = z[3]; }
          else for (let i = 0; i < stops.length - 1; i++) {
            const a = stops[i], c2 = stops[i + 1];
            if (h <= c2[0]) { const t = (h - a[0]) / (c2[0] - a[0]); r = a[1] + (c2[1] - a[1]) * t; g = a[2] + (c2[2] - a[2]) * t; b = a[3] + (c2[3] - a[3]) * t; break; }
          }
          const qd = Math.hypot(wx - 166, wz - 12);
          if (qd < 54 && wx > 100) {
            const band = Math.floor((h + 4) / 2.2) % 2;
            const shadeQ = band === 0 ? 1 : 0.9;
            r = 190 * shadeQ; g = 174 * shadeQ; b = 148 * shadeQ;
          } else if (wx >= 24 && Math.abs(wz - railZ(wx)) < 7.5) {
            r = 124; g = 118; b = 108;
          } else if (Math.abs(wx - canalCenterX(wz)) < 7.2) {
            r = 142; g = 134; b = 110;
          }
          const bright = Math.max(0.72, Math.min(1.16, 0.92 + ((hx - h) - (hz - h)) * 0.035 - slope * 0.05));
          c.fillStyle = `rgb(${Math.round(r * bright)},${Math.round(g * bright)},${Math.round(b * bright)})`;
          c.fillRect(px, py, cell + 0.5, cell + 0.5);
        }
      }
      // 南侧高铁路基（深色道砟 + 两条浅轨 + 涵洞标记）
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.strokeStyle = 'rgba(64,58,50,0.85)';
      c.lineWidth = 5.4 * k;
      c.beginPath();
      for (let x = 24; x <= 238; x += 8) { const px = X(x), py = Y(railZ(x)); if (x === 24) c.moveTo(px, py); else c.lineTo(px, py); }
      c.stroke();
      c.strokeStyle = '#d4c29c';
      c.lineWidth = 0.8;
      c.beginPath();
      for (let x = 24; x <= 238; x += 8) { const px = X(x), py = Y(railZ(x)); if (x === 24) c.moveTo(px, py); else c.lineTo(px, py); }
      c.stroke();
      c.fillStyle = 'rgba(235,228,205,0.95)';
      c.fillRect(X(52 - 4), Y(railZ(52) - 5.2), 8 * k, 10.4 * k);
      // 引水渠：岸台 + 水面 + 桥下浅滩
      for (const [w, col] of [[12.4 * k, 'rgba(150,138,110,0.75)'], [5.4 * k, '#4bb3e4']] as [number, string][]) {
        c.strokeStyle = col;
        c.lineWidth = w;
        c.beginPath();
        for (let z = -152; z <= 160; z += 4) {
          const px = X(canalCenterX(z)), py = Y(z);
          if (z === -152) c.moveTo(px, py); else c.lineTo(px, py);
        }
        c.stroke();
      }
      c.strokeStyle = 'rgba(244,236,208,0.95)';
      c.lineWidth = 4.5;
      c.beginPath();
      c.moveTo(X(-7), Y(0));
      c.lineTo(X(7), Y(0));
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
    // 队友（浅蓝点，24v24 时略小防糊）
    const dotR = g.teamSize > 12 ? 3.3 : 4.2;
    for (const u of g.units) {
      if (!u.alive || u.isPlayer || u.team !== BLUE) continue;
      c.fillStyle = '#a8c8ff';
      c.beginPath();
      c.arc(X(u.pos.x), Y(u.pos.z), dotR, 0, Math.PI * 2);
      c.fill();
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
    // A～E 据点旗帜（归属色 + 争夺金圈）
    c.font = 'bold 18px Arial, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (let i = 0; i < MAP.points.length; i++) {
      const p = MAP.points[i];
      const owner = g.pointOwner[i];
      const mx = X(p.x);
      const my = Y(p.z);
      c.beginPath();
      c.arc(mx, my, 14.5, 0, Math.PI * 2);
      c.fillStyle = owner === BLUE ? '#2f6bff' : owner === RED ? '#f2544a' : '#7b8798';
      c.fill();
      c.lineWidth = 3;
      c.strokeStyle = g.contested[i] ? '#ffd23f' : 'rgba(255,255,255,0.9)';
      c.stroke();
      c.fillStyle = '#ffffff';
      c.fillText(p.id, mx, my + 1);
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
      <div class="rs-item"><div class="rs-val">${p.deaths}</div><div class="rs-label">阵亡</div></div>
      <div class="rs-item"><div class="rs-val">${p.captures}</div><div class="rs-label">占点</div></div>
      <div class="rs-item"><div class="rs-val">${g.score}</div><div class="rs-label">得分</div></div>
      <div class="rs-item"><div class="rs-val">${mins}:${String(secs).padStart(2, '0')}</div><div class="rs-label">用时</div></div>`;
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
      if (this.toastT <= 0) this.toastEl.classList.remove('show');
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
      const cls = `flag-token${owner === BLUE ? ' owner-blue' : owner === RED ? ' owner-red' : ''}${g.contested[i] ? ' contested' : ''}`;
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

    // 压制提示
    let bleedText = `双方据点 ${bluePts} : ${redPts}`;
    let bleedCls = '';
    if (bluePts > redPts) {
      bleedText = `蓝队据点领先 ${bluePts}:${redPts} · 红队每 2 秒 -${bluePts - redPts} 票`;
      bleedCls = 'bleed-blue';
    } else if (redPts > bluePts) {
      bleedText = `红队据点领先 ${redPts}:${bluePts} · 蓝队每 2 秒 -${redPts - bluePts} 票`;
      bleedCls = 'bleed-red';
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
        if (g.contested[i]) {
          rows.push(`<div class="cap-row contested">⚔ ${p.id} ${p.desc} · 争夺中</div>`);
          sig += `c${i}|`;
        } else if (capT !== null) {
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
    const nsig = `${ps.grenades}`;
    if (nsig !== this.nadeSig) {
      this.nadeSig = nsig;
      let html = '';
      for (let i = 0; i < 3; i++) html += `<span class="nade-dot${i < ps.grenades ? '' : ' empty'}"></span>`;
      this.nadesEl.innerHTML = html;
    }
    const vm = ps.view === 'fps' ? 'FPS' : 'TPS';
    if (this.viewMode.textContent !== vm) this.viewMode.textContent = vm;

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

  private updateDeploy(): void {
    const g = this.game;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const cam = g.engine.camera;
    const v = { x: 0, y: 0, z: 0 };
    let key = `${g.deploySelection}|`;
    for (let i = 0; i < MAP.points.length; i++) {
      const p = MAP.points[i];
      const pos = g.engine.camera.position.clone();
      void pos;
      const vec = g.projectPoint(p.x, p.y + 1.5, p.z, v);
      const mx = this.markerEls[i];
      mx.style.left = `${Math.round(vec.x * w)}px`;
      mx.style.top = `${Math.round(vec.y * h)}px`;
      const owner = g.pointOwner[i];
      const allowed = g.canDeployAt(i);
      const selected = g.deploySelection === i;
      const cls = `deploy-marker${owner === BLUE ? ' owner-blue' : owner === RED ? ' owner-red' : ''}${allowed ? '' : ' locked'}${selected ? ' selected' : ''}`;
      if (mx.className !== cls) mx.className = cls;
      const dp = this.dpEls[i];
      const dcls = `deploy-pt${owner === BLUE ? ' owner-blue' : owner === RED ? ' owner-red' : ''}${allowed ? '' : ' locked'}${selected ? ' selected' : ''}`;
      if (dp.className !== dcls) dp.className = dcls;
      dp.disabled = !allowed;
      key += `${owner},${allowed},${selected};`;
    }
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
  }
}