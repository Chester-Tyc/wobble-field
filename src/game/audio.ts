import { clamp } from './math';
import { visualRandom } from './visualRng';

/**
 * 纯 Web Audio 合成音效（零外部音频素材）：
 * 开枪、换弹、爆炸、头盔叮当、占点叮咚、受击、空降、结算提示音；M 一键静音。
 */
export class Sfx {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private lastAt: Record<string, number> = {};
  muted = false;
  private static readonly MASTER_GAIN = 0.5;

  init(): void {
    if (this.ctx) {
      this.resume();
      return;
    }
    const AC: typeof AudioContext | undefined =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    this.ctx = ctx;
    const master = ctx.createGain();
    master.gain.value = this.muted ? 0 : Sfx.MASTER_GAIN;
    master.connect(ctx.destination);
    this.master = master;
    const len = Math.floor(ctx.sampleRate * 1.2);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = visualRandom() * 2 - 1;
    this.noiseBuf = buf;
  }

  resume(): void {
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume().catch(() => undefined);
  }

  setMuted(m: boolean): void {
    this.muted = m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(m ? 0 : Sfx.MASTER_GAIN, this.ctx.currentTime, 0.02);
    }
  }

  toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  private ready(key: string, minGap: number): boolean {
    if (!this.ctx || !this.master || !this.noiseBuf) return false;
    if (this.ctx.state === 'suspended') return false;
    const t = performance.now();
    const last = this.lastAt[key];
    if (last !== undefined && t - last < minGap) return false;
    this.lastAt[key] = t;
    return true;
  }

  private panNode(pan: number): AudioNode {
    const ctx = this.ctx!;
    if (typeof ctx.createStereoPanner === 'function') {
      const p = ctx.createStereoPanner();
      p.pan.value = clamp(pan, -1, 1);
      p.connect(this.master!);
      return p;
    }
    return this.master!;
  }

  private noiseBurst(
    t: number,
    dur: number,
    gain: number,
    filterType: BiquadFilterType,
    freq: number,
    q: number,
    freqEnd?: number,
    pan = 0,
  ): void {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf!;
    src.loop = true;
    src.playbackRate.value = 0.8 + visualRandom() * 0.4;
    const f = ctx.createBiquadFilter();
    f.type = filterType;
    f.frequency.setValueAtTime(freq, t);
    if (freqEnd !== undefined) f.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), t + dur);
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0003, gain), t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(this.panNode(pan));
    src.start(t, visualRandom() * 0.8);
    src.stop(t + dur + 0.04);
  }

  private tone(
    t: number,
    type: OscillatorType,
    freq: number,
    freqEnd: number | null,
    dur: number,
    gain: number,
    pan = 0,
  ): void {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (freqEnd !== null) o.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0003, gain), t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(this.panNode(pan));
    o.start(t);
    o.stop(t + dur + 0.04);
  }

  private t0(): number {
    return this.ctx!.currentTime + 0.005;
  }

  /** 枪声：rifle / pistol / ai（带距离衰减与声像） */
  shoot(kind: 'rifle' | 'pistol' | 'ai', dist = 0, pan = 0): void {
    if (kind === 'ai') {
      if (!this.ready('ai', 52)) return;
      const att = 1 / (1 + dist * 0.062);
      if (att < 0.06) return;
      const t = this.t0();
      this.noiseBurst(t, 0.075, 0.32 * att, 'bandpass', 1150, 0.8, 480, pan);
      this.tone(t, 'square', 130 + visualRandom() * 30, 52, 0.055, 0.16 * att, pan);
      return;
    }
    if (!this.ready('gun', 18)) return;
    const t = this.t0();
    if (kind === 'rifle') {
      this.noiseBurst(t, 0.085, 0.42, 'bandpass', 1900 + visualRandom() * 300, 0.7, 650);
      this.noiseBurst(t, 0.028, 0.26, 'highpass', 3400, 0.6);
      this.tone(t, 'square', 165 + visualRandom() * 25, 56, 0.07, 0.24);
    } else {
      this.noiseBurst(t, 0.1, 0.46, 'bandpass', 2500 + visualRandom() * 300, 0.8, 800);
      this.noiseBurst(t, 0.03, 0.3, 'highpass', 4000, 0.6);
      this.tone(t, 'square', 230 + visualRandom() * 20, 70, 0.065, 0.28);
    }
  }

  /** 换弹：起手拨弹匣 + 收尾上膛（按换弹时长排程） */
  reload(duration: number): void {
    if (!this.ready('reload', 100)) return;
    const t = this.t0();
    this.noiseBurst(t, 0.035, 0.3, 'bandpass', 2300, 1.2);
    this.tone(t, 'square', 330, 190, 0.045, 0.12);
    const t2 = t + Math.max(0.15, duration - 0.42);
    this.noiseBurst(t2, 0.045, 0.34, 'bandpass', 1700, 1.3);
    const t3 = t + Math.max(0.25, duration - 0.08);
    this.noiseBurst(t3, 0.04, 0.4, 'bandpass', 2900, 1.4);
    this.tone(t3, 'triangle', 520, 760, 0.07, 0.16);
  }

  click(): void {
    if (!this.ready('click', 30)) return;
    const t = this.t0();
    this.noiseBurst(t, 0.03, 0.25, 'bandpass', 2000, 1.0);
  }

  explosion(dist = 0, pan = 0): void {
    if (!this.ready('boom', 45)) return;
    const att = 1 / (1 + dist * 0.032);
    const t = this.t0();
    this.noiseBurst(t, 0.72, 0.85 * att, 'lowpass', 950, 0.9, 85, pan);
    this.tone(t, 'sine', 125, 30, 0.55, 0.72 * att, pan);
    this.noiseBurst(t, 0.07, 0.5 * att, 'highpass', 2200, 0.5, undefined, pan);
  }

  /** 头盔飞掉的金属“叮——当啷” */
  helmetDing(dist = 0, pan = 0, strong = false): void {
    if (!this.ready('ding', 36)) return;
    const att = 1 / (1 + dist * 0.085);
    if (att < 0.05) return;
    const k = strong ? 1.25 : 1;
    const t = this.t0();
    this.tone(t, 'sine', 1480 * k, 1640 * k, 0.34, 0.4 * att, pan);
    this.tone(t, 'sine', 2790 * k, 2900 * k, 0.24, 0.2 * att, pan);
    this.tone(t, 'triangle', 3940 * k, 4020 * k, 0.15, 0.11 * att, pan);
    this.noiseBurst(t, 0.022, 0.28 * att, 'highpass', 5200, 0.7, undefined, pan);
  }

  /** 命中反馈：身体“啪”，爆头更脆 */
  hit(head: boolean): void {
    if (!this.ready('hit', 24)) return;
    const t = this.t0();
    if (head) {
      this.tone(t, 'triangle', 1850, 2100, 0.06, 0.22);
      this.noiseBurst(t, 0.03, 0.3, 'highpass', 4200, 0.8);
    } else {
      this.tone(t, 'square', 1050, 720, 0.032, 0.11);
      this.noiseBurst(t, 0.025, 0.18, 'bandpass', 1800, 1.0);
    }
  }

  hurt(): void {
    if (!this.ready('hurt', 70)) return;
    const t = this.t0();
    this.noiseBurst(t, 0.14, 0.42, 'lowpass', 480, 0.8);
    this.tone(t, 'sine', 120, 58, 0.18, 0.38);
  }

  /** 占领友好据点：愉悦“叮—咚” */
  capture(): void {
    if (!this.ready('cap', 120)) return;
    const t = this.t0();
    this.tone(t, 'triangle', 659.25, null, 0.24, 0.3);
    this.tone(t, 'sine', 1318.5, null, 0.2, 0.08);
    this.tone(t + 0.17, 'triangle', 880, null, 0.34, 0.32);
    this.tone(t + 0.17, 'sine', 1760, null, 0.26, 0.08);
  }

  /** 敌方占领：低沉两声 */
  captureEnemy(): void {
    if (!this.ready('cap', 120)) return;
    const t = this.t0();
    this.tone(t, 'triangle', 392, null, 0.22, 0.22);
    this.tone(t + 0.16, 'triangle', 293.66, null, 0.34, 0.24);
  }

  captureTick(up: boolean): void {
    if (!this.ready('ctick', 260)) return;
    const t = this.t0();
    this.tone(t, 'sine', up ? 560 : 460, up ? 660 : 380, 0.05, 0.06);
  }

  /** Q 标点：短促上扬“嘀嘀” */
  spot(): void {
    if (!this.ready('spot', 120)) return;
    const t = this.t0();
    this.tone(t, 'square', 1180, 1320, 0.05, 0.14);
    this.tone(t + 0.075, 'square', 1560, 1880, 0.07, 0.15);
  }

  throwWhoosh(): void {
    if (!this.ready('throw', 60)) return;
    const t = this.t0();
    this.noiseBurst(t, 0.2, 0.26, 'bandpass', 750, 1.4, 2300);
  }

  /** WOBBLE-017：RPG 发射——低频“嗵”+ 喷气噪声 */
  rocketLaunch(): void {
    if (!this.ready('rocket', 70)) return;
    const t = this.t0();
    this.tone(t, 'sawtooth', 150, 46, 0.16, 0.32);
    this.noiseBurst(t, 0.22, 0.4, 'bandpass', 520, 0.7, 1900);
    this.noiseBurst(t, 0.05, 0.2, 'highpass', 2600, 0.7);
  }

  /** 敌方手雷引信滴答（越接近爆炸越急） */
  fuseTick(urgent = false): void {
    if (!this.ready('fuse', urgent ? 60 : 110)) return;
    const t = this.t0();
    this.tone(t, 'square', urgent ? 1900 : 1450, urgent ? 2100 : 1500, 0.035, urgent ? 0.2 : 0.13);
    this.noiseBurst(t, 0.018, urgent ? 0.16 : 0.1, 'highpass', 3600, 0.8);
  }

  bounce(): void {
    if (!this.ready('bounce', 55)) return;
    const t = this.t0();
    this.tone(t, 'triangle', 190, 90, 0.05, 0.13);
    this.noiseBurst(t, 0.035, 0.2, 'bandpass', 900, 0.9);
  }

  deploy(): void {
    if (!this.ready('deploy', 200)) return;
    const t = this.t0();
    this.noiseBurst(t, 0.6, 0.2, 'bandpass', 1500, 0.8, 380);
  }

  land(): void {
    if (!this.ready('land', 120)) return;
    const t = this.t0();
    this.noiseBurst(t, 0.13, 0.5, 'lowpass', 320, 0.8);
    this.tone(t, 'sine', 96, 44, 0.16, 0.42);
  }

  ui(): void {
    if (!this.ready('ui', 40)) return;
    const t = this.t0();
    this.tone(t, 'triangle', 720, 920, 0.07, 0.2);
  }

  /** WOBBLE-015：载具引擎低鸣（玩家驾驶时持续；speedK 0..1 越高音调越高；下车/阵亡传 false 淡出） */
  private engOsc: OscillatorNode | null = null;
  private engGain: GainNode | null = null;
  engine(active: boolean, speedK = 0): void {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;
    if (active) {
      if (ctx.state === 'suspended') return;
      if (!this.engOsc) {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.value = 46;
        const filt = ctx.createBiquadFilter();
        filt.type = 'lowpass';
        filt.frequency.value = 260;
        const g = ctx.createGain();
        g.gain.value = 0;
        osc.connect(filt);
        filt.connect(g);
        g.connect(master);
        osc.start();
        this.engOsc = osc;
        this.engGain = g;
      }
      const k = clamp(speedK, 0, 1);
      const osc = this.engOsc;
      const gain = this.engGain;
      if (!osc || !gain) return;
      osc.frequency.setTargetAtTime(44 + k * 66, ctx.currentTime, 0.09);
      gain.gain.setTargetAtTime(0.035 + 0.05 * k, ctx.currentTime, 0.12);
    } else if (this.engGain) {
      this.engGain.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
    }
  }

  sting(win: boolean): void {
    if (!this.ready('sting', 400)) return;
    const t = this.t0();
    if (win) {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => {
        this.tone(t + i * 0.13, 'triangle', f, null, 0.32, 0.26);
        this.tone(t + i * 0.13, 'sine', f * 2, null, 0.24, 0.07);
      });
    } else {
      const notes = [392, 349.23, 293.66, 220];
      notes.forEach((f, i) => {
        this.tone(t + i * 0.19, 'sawtooth', f, null, 0.3, 0.12);
        this.tone(t + i * 0.19, 'triangle', f / 2, null, 0.34, 0.16);
      });
    }
  }
}