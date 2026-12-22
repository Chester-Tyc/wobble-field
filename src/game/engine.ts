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
  /** 指针锁被用户按 Esc 解除时的回调（用于暂停） */
  onUnlock: (() => void) | null = null;

  constructor(public canvas: HTMLCanvasElement) {
    this.noLock = new URLSearchParams(location.search).has('nolock');
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x9ac6e8);
    this.scene.fog = new THREE.Fog(0xcadff0, 140, 430);

    this.camera = new THREE.PerspectiveCamera(BASE_FOV, 16 / 9, 0.08, 1400);
    this.camera.rotation.order = 'YXZ';
    this.scene.add(this.camera);

    this.hemi = new THREE.HemisphereLight(0xf6ecd8, 0x627345, 1.25);
    this.scene.add(this.hemi);

    this.sun = new THREE.DirectionalLight(0xffdfb0, 2.55);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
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

  resize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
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
    this.sun.position.set(focus.x + 38, focus.y + 62, focus.z + 30);
    this.sun.target.position.set(focus.x, focus.y, focus.z);
    this.sun.target.updateMatrixWorld();
  }

  start(onFrame: (realDt: number, time: number) => void): void {
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.0001, (now - last) / 1000));
      last = now;
      onFrame(dt, now / 1000);
      this.renderer.render(this.scene, this.camera);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}