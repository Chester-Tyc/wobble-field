import * as THREE from 'three';
import { BASE_FOV } from './config';

/** 键鼠输入（Pointer Lock + 无锁定兜底） */
export class Input {
  down = new Set<string>();
  private edges = new Set<string>();
  dx = 0;
  dy = 0;
  fireDown = false;
  firePressed = false;
  adsDown = false;
  /** 由 Game 每帧设置：处于战斗中时允许累计鼠标位移 */
  captureMouse = false;

  constructor(private canvas: HTMLCanvasElement) {
    window.addEventListener('keydown', (e) => {
      const isButton = e.target instanceof HTMLElement && e.target.tagName === 'BUTTON';
      if ((e.code === 'Tab' || e.code === 'Space') && !isButton) e.preventDefault();
      if (e.repeat) return;
      this.down.add(e.code);
      this.edges.add(e.code);
    });
    window.addEventListener('keyup', (e) => {
      this.down.delete(e.code);
    });
    window.addEventListener('blur', () => {
      this.down.clear();
      this.fireDown = false;
      this.adsDown = false;
    });
    window.addEventListener('mousemove', (e) => {
      if (document.pointerLockElement === this.canvas || this.captureMouse) {
        this.dx += e.movementX || 0;
        this.dy += e.movementY || 0;
      }
    });
    const onDown = (e: MouseEvent) => {
      if (e.target !== this.canvas && document.pointerLockElement !== this.canvas) return;
      if (e.button === 0) {
        this.fireDown = true;
        this.firePressed = true;
      } else if (e.button === 2) {
        this.adsDown = true;
      }
    };
    const onUp = (e: MouseEvent) => {
      if (e.button === 0) this.fireDown = false;
      else if (e.button === 2) this.adsDown = false;
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  pressed(code: string): boolean {
    return this.edges.has(code);
  }

  isDown(code: string): boolean {
    return this.down.has(code);
  }

  /** 每帧末清理一次性按下的边沿与鼠标增量 */
  endFrame(): void {
    this.edges.clear();
    this.dx = 0;
    this.dy = 0;
    this.firePressed = false;
  }

  /** 状态切换时清空按下状态，避免“开火键粘住” */
  reset(): void {
    this.down.clear();
    this.edges.clear();
    this.dx = 0;
    this.dy = 0;
    this.fireDown = false;
    this.firePressed = false;
    this.adsDown = false;
  }
}

export class Engine {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  sun: THREE.DirectionalLight;
  hemi: THREE.HemisphereLight;
  input: Input;
  pointerLocked = false;
  fallbackAim = false;
  private noLock: boolean;
  private lockFailCount = 0;
  private lockTimer = 0;
  private wasLocked = false;
  /** WOBBLE-005B：画质/性能——默认 DPR 上限 1.5、1024 阴影、30Hz 阴影更新、低帧时自适应降分辨率；?lowfx=1 关闭阴影/抗锯齿 */
  private lowFx: boolean;
  private dprCap: number;
  private qualityScale = 1;
  private adaptive: boolean;
  private emaDt = 1 / 60;
  private qualityTimer = 0;
  /** 暂停时跳过渲染（DOM 暂停遮罩保留上一帧），避免暂停界面空转 GPU */
  skipRender = false;
  /** 指针锁被用户按 Esc 解除时的回调（用于暂停） */
  onUnlock: (() => void) | null = null;

  constructor(public canvas: HTMLCanvasElement) {
    const qp = new URLSearchParams(location.search);
    this.noLock = qp.has('nolock');
    this.lowFx = qp.has('lowfx');
    this.adaptive = qp.get('adaptive') !== '0';
    this.dprCap = this.lowFx ? 1 : 1.5;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !this.lowFx, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.dprCap));
    this.renderer.shadowMap.enabled = !this.lowFx;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xb9d2e4);
    this.scene.fog = new THREE.Fog(0xd8e0e2, 160, 480);

    this.camera = new THREE.PerspectiveCamera(BASE_FOV, 16 / 9, 0.08, 1400);
    this.camera.rotation.order = 'YXZ';
    this.scene.add(this.camera);

    this.hemi = new THREE.HemisphereLight(0xe2edf4, 0x69715c, 1.18);
    this.scene.add(this.hemi);

    this.sun = new THREE.DirectionalLight(0xffd6a6, 2.58);
    this.sun.castShadow = !this.lowFx;
    this.sun.shadow.mapSize.set(1024, 1024);
    const sc = this.sun.shadow.camera;
    sc.near = 1;
    sc.far = 170;
    sc.left = -50;
    sc.right = 50;
    sc.top = 50;
    sc.bottom = -50;
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.05;
    this.scene.add(this.sun);
    this.scene.add(this.sun.target);

    this.input = new Input(canvas);

    document.addEventListener('pointerlockchange', () => {
      const locked = document.pointerLockElement === canvas;
      this.pointerLocked = locked;
      if (locked) {
        this.lockFailCount = 0;
        window.clearTimeout(this.lockTimer);
        this.wasLocked = true;
      } else if (this.wasLocked) {
        this.wasLocked = false;
        this.onUnlock?.();
      }
    });
    document.addEventListener('pointerlockerror', () => {
      this.lockFailCount++;
      if (this.noLock || this.lockFailCount >= 2) this.fallbackAim = true;
    });

    window.addEventListener('resize', () => this.resize());
    this.resize();

    // 首次点击画布：尚未锁定鼠标时请求锁定（这次点击不算开火）
    canvas.addEventListener('mousedown', (e) => {
      if (e.button === 0 && !this.aimReady && !this.noLock) this.requestLock();
    });
  }

  get aimReady(): boolean {
    return this.pointerLocked || this.fallbackAim || this.noLock;
  }

  private targetPixelRatio(): number {
    return Math.min(window.devicePixelRatio || 1, this.dprCap) * this.qualityScale;
  }

  private applyPixelRatio(): void {
    this.renderer.setPixelRatio(this.targetPixelRatio());
    this.renderer.setSize(window.innerWidth, Math.max(1, window.innerHeight), false);
  }

  resize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(this.targetPixelRatio());
    this.renderer.setSize(w, h, false);
    this.canvas.style.width = '100vw';
    this.canvas.style.height = '100vh';
  }

  requestLock(): void {
    if (this.noLock) {
      this.fallbackAim = true;
      return;
    }
    if (this.pointerLocked) return;
    try {
      const res = this.canvas.requestPointerLock() as unknown as Promise<void> | undefined;
      if (res && typeof res.then === 'function') {
        res.catch(() => {
          this.lockFailCount++;
          if (this.lockFailCount >= 2) this.fallbackAim = true;
        });
      }
    } catch {
      this.lockFailCount++;
      if (this.lockFailCount >= 2) this.fallbackAim = true;
    }
    window.clearTimeout(this.lockTimer);
    this.lockTimer = window.setTimeout(() => {
      if (!this.pointerLocked) {
        this.lockFailCount++;
        if (this.lockFailCount >= 1) this.fallbackAim = true;
      }
    }, 650);
  }

  exitLock(): void {
    if (document.pointerLockElement === this.canvas) document.exitPointerLock();
  }

  updateShadow(focus: THREE.Vector3): void {
    // W003：降低太阳高度并偏西，形成斜向受光、檐下/桥腹冷影；阴影相机仍跟随玩家。
    this.sun.position.set(focus.x + 46, focus.y + 52, focus.z + 38);
    this.sun.target.position.set(focus.x, focus.y, focus.z);
    this.sun.target.updateMatrixWorld();
  }

  start(onFrame: (realDt: number, time: number) => void): void {
    let last = performance.now();
    let shadowTick = 0;
    const loop = (now: number) => {
      const rawDt = Math.max(0.0001, (now - last) / 1000);
      last = now;
      const dt = Math.min(0.05, rawDt);
      onFrame(dt, now / 1000);
      // 自适应分辨率：持续低于 ~38fps 时逐级降 DPR（最低 0.6×），高帧且未满档时缓慢回升；不改变模拟步长/AI 结果
      if (this.adaptive && rawDt > 0.002 && rawDt < 0.25) {
        this.emaDt = this.emaDt * 0.88 + rawDt * 0.12;
        this.qualityTimer += rawDt;
        if (this.qualityTimer >= 1.4) {
          this.qualityTimer = 0;
          if (this.emaDt > 0.026 && this.qualityScale > 0.6) {
            this.qualityScale = Math.max(0.6, this.qualityScale - 0.12);
            this.applyPixelRatio();
          } else if (this.emaDt < 0.0175 && this.qualityScale < 1) {
            this.qualityScale = Math.min(1, this.qualityScale + 0.06);
            this.applyPixelRatio();
          }
        }
      }
      if (!this.skipRender) {
        if (this.renderer.shadowMap.enabled) {
          // 阴影 30Hz 更新（每 2 帧刷新一次），首帧必刷；降低一半 shadow pass 开销
          shadowTick++;
          this.renderer.shadowMap.needsUpdate = (shadowTick % 2 === 1);
        }
        this.renderer.render(this.scene, this.camera);
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}