import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import airdropUrl from '../assets/models/airdrop.glb?url';
import folderUrl from '../assets/models/folder.glb?url';
import rocketUrl from '../assets/models/rocket.glb?url';

export type Item = 'airdrop' | 'folder';

const VIEW = 10; // the viewport is always 10 world units tall at z = 0
const FOV = 28;
const REST_YAW: Record<Item, number> = { airdrop: -0.24, folder: 0.2 };
const REST_PITCH: Record<Item, number> = { airdrop: -0.05, folder: 0.12 };

// Launch timeline, in seconds after the click.
const POP = 0.3, ARM = 1.5, IGNITE = 1.8, LIFT = 2.1, SMOKE = 1.85, COVERED = 4.4, CLEAR = 6;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from));
const easeOut = (k: number) => 1 - (1 - k) ** 3;
const springIn = (k: number) => (k >= 1 ? 1 : 1 - Math.exp(-6 * k) * Math.cos(k * 11));
const backIn = (k: number) => k * k * (2.7 * k - 1.7);

const smokeTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const g = canvas.getContext('2d')!;
  const puff = (x: number, y: number, r: number, color: string) => {
    const fill = g.createRadialGradient(x, y, 0, x, y, r);
    fill.addColorStop(0, `rgba(${color},.9)`);
    fill.addColorStop(0.55, `rgba(${color},.5)`);
    fill.addColorStop(1, `rgba(${color},0)`);
    g.fillStyle = fill;
    g.fillRect(0, 0, 256, 256);
  };
  puff(128, 150, 100, '186,174,226');
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2;
    puff(128 + Math.cos(a) * 48, 122 + Math.sin(a) * 40, 58 + (i % 3) * 10, i % 2 ? '255,255,255' : '232,226,250');
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};

export const createOpening = (host: HTMLElement, slots: Record<Item, HTMLElement>, calm: boolean) => {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.42;
  const key = new THREE.DirectionalLight('#fff', 2);
  key.position.set(-6, 9, 10);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -11, right: 11, top: 7, bottom: -7, near: 1, far: 30 });
  const violet = new THREE.DirectionalLight('#b79cff', 2.2);
  violet.position.set(9, 2, 5);
  const back = new THREE.DirectionalLight('#8fc7ff', 1.6);
  back.position.set(-2, 6, -8);
  scene.add(key, violet, back);

  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 60);
  camera.position.z = VIEW / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  let isDisposed = false;

  /** Loads a model and centres it, so it turns around its own middle. */
  const load = async (url: string) => {
    const { scene: model } = await loader.loadAsync(url);
    model.traverse(o => { if (o instanceof THREE.Mesh) o.castShadow = o.receiveShadow = true; });
    const box = new THREE.Box3().setFromObject(model);
    const pivot = new THREE.Group();
    model.position.sub(box.getCenter(new THREE.Vector3()));
    pivot.add(model);
    pivot.visible = false;
    if (isDisposed) release(pivot); else scene.add(pivot);
    return { pivot, size: box.getSize(new THREE.Vector3()) };
  };
  const release = (root: THREE.Object3D) => root.traverse(o => {
    if (o instanceof THREE.Mesh) { o.geometry.dispose(); o.material.dispose(); }
  });

  type Model = Awaited<ReturnType<typeof load>>;
  const items: Partial<Record<Item, Model & { fit: number; grow: number; restY: number }>> = {};
  let site: (Model & { fit: number; ship: THREE.Object3D; arm: THREE.Object3D; floor: number }) | undefined;
  let hovered: Item | null = null;
  let mouse = { x: 0, y: 0 };
  let launchedAt = -1, clock = 0, last = 0;
  let onCovered = () => {}, onCleared = () => {}, isCovered = false;

  // ---- flame and smoke
  const flame = new THREE.Group();
  const cone = (radius: number, height: number, color: string, opacity: number) => {
    const geometry = new THREE.ConeGeometry(radius, height, 24, 1, true).rotateX(Math.PI).translate(0, -height / 2, 0);
    const material = new THREE.MeshBasicMaterial({ color, opacity, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    return new THREE.Mesh(geometry, material);
  };
  flame.add(cone(0.42, 2.6, '#8b4ff5', 0.7), cone(0.3, 1.9, '#c9b2ff', 0.8), cone(0.17, 1.1, '#ffffff', 1));
  const glow = new THREE.PointLight('#c9a8ff', 0, 0, 1.4);
  glow.position.y = -0.5;
  flame.add(glow);
  flame.position.y = 0.4;
  flame.visible = false;

  const puffMap = smokeTexture();
  const puffs: { sprite: THREE.Sprite; u: number; v: number; start: number; size: number; spin: number }[] = [];
  const COLS = 9, ROWS = 8;
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffMap, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, rotation: Math.random() * 6 }));
      sprite.visible = false;
      sprite.renderOrder = 10 + row;
      scene.add(sprite);
      const u = (col + Math.random()) / COLS - 0.5;
      puffs.push({ sprite, u, v: (row + Math.random() * 0.8) / ROWS - 0.5, // The pad smokes first; the rest rises only after the rocket is well up.
        start: SMOKE + (row < 2 ? 0 : 0.75 + row / ROWS * 0.8) + Math.abs(u) * 0.25, size: 3.6 + Math.random() * 1.6, spin: Math.random() - 0.5 });
    }
  }

  // ---- layout: each model fills its button on the page
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const unit = VIEW / h;
    for (const name of ['airdrop', 'folder'] as const) {
      const item = items[name];
      if (!item) continue;
      const r = slots[name].getBoundingClientRect();
      item.fit = Math.min(r.width / item.size.x, r.height / item.size.y) * unit * 0.92;
      item.pivot.position.set((r.left + r.width / 2 - w / 2) * unit, (h / 2 - r.top - r.height / 2) * unit, 0);
    }
    if (site) {
      // On tall screens the tower and console may run off the sides so the rocket stays big.
      const room = w > h ? 0.9 : 1.25;
      site.fit = Math.min(w * unit * room / site.size.x, VIEW * 0.8 / site.size.y);
      site.floor = -VIEW / 2 + site.size.y * site.fit / 2 + VIEW * 0.09;
    }
    renderer.render(scene, camera);
  };

  const drawLaunch = (t: number) => {
    if (!site) return;
    const { pivot, ship, arm, fit, floor } = site;
    const pop = span(t, POP, POP + 1.1);
    pivot.visible = pop > 0 && !isCovered;
    const bounce = springIn(pop);
    pivot.scale.setScalar(Math.max(0.001, fit * bounce));
    pivot.position.set(0, floor - (1 - Math.min(1, bounce)) * 4, 0);
    pivot.rotation.set(0.2 + mouse.y * 0.06, mouse.x * 0.16, 0);
    arm.rotation.y = -1.15 * easeOut(span(t, ARM, ARM + 0.6));

    const burn = span(t, IGNITE, IGNITE + 0.3);
    const lift = span(t, LIFT, LIFT + 1.5);
    flame.visible = burn > 0;
    flame.scale.set(burn, burn * (0.75 + lift * 0.9 + Math.sin(t * 61) * 0.09 + Math.sin(t * 37) * 0.07), burn);
    glow.intensity = burn * (26 + Math.sin(t * 47) * 5);
    const shake = burn * (1 - lift) * 0.02;
    ship.position.set(Math.sin(t * 83) * shake, 14 * lift ** 2.1, Math.cos(t * 71) * shake);

    const width = VIEW * camera.aspect, clear = span(t, COVERED, CLEAR);
    const padY = floor - site.size.y * fit * 0.32;
    for (const p of puffs) {
      const k = easeOut(span(t, p.start, p.start + 1.05));
      p.sprite.visible = k > 0 && clear < 1;
      if (!p.sprite.visible) continue;
      const x = p.u * (width + 1.5), y = p.v * (VIEW + 1.5);
      p.sprite.position.set(x * k * (1 + clear * 0.55), padY + (y - padY) * k + clear * p.v * 5, 3);
      p.sprite.scale.setScalar(p.size * Math.max(1, width / 14) * (0.25 + 0.75 * k) * (1 + clear * 0.7));
      p.sprite.material.rotation += p.spin * 0.006;
      p.sprite.material.opacity = Math.min(1, k * 2.5) * (1 - easeOut(span(clear, Math.abs(p.v) * 0.4, 1)));
    }
    host.style.setProperty('--veil', String(span(t, COVERED - 0.6, COVERED - 0.05) * (1 - span(t, COVERED, COVERED + 0.75))));

    if (t >= COVERED && !isCovered) { isCovered = true; onCovered(); }
    if (t >= CLEAR) { renderer.setAnimationLoop(null); onCleared(); }
  };

  const draw = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    clock += dt;
    const sinceLaunch = launchedAt < 0 ? -1 : clock - launchedAt;
    for (const name of ['airdrop', 'folder'] as const) {
      const item = items[name];
      if (!item) continue;
      const phase = name === 'airdrop' ? 0 : 2;
      const { rotation, scale } = item.pivot;
      const sway = calm ? 0 : Math.sin(clock * 0.55 + phase) * 0.1;
      rotation.y = THREE.MathUtils.damp(rotation.y, REST_YAW[name] + sway + mouse.x * 0.9, 4, dt);
      rotation.x = THREE.MathUtils.damp(rotation.x, REST_PITCH[name] + mouse.y * 0.3, 4, dt);
      rotation.z = calm ? 0 : Math.sin(clock * 0.8 + phase) * 0.025;
      item.grow = THREE.MathUtils.damp(item.grow, hovered === name ? 1.07 : 1, 9, dt);
      const leave = sinceLaunch < 0 ? 0 : backIn(span(sinceLaunch, 0, 0.42));
      scale.setScalar(Math.max(0.001, item.fit * item.grow * (1 - leave)));
      item.pivot.children[0].position.y = item.restY + (calm ? 0 : Math.sin(clock * 1.1 + phase) * 0.1);
      item.pivot.visible = leave < 1;
    }
    if (sinceLaunch >= 0) drawLaunch(sinceLaunch);
    renderer.render(scene, camera);
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'touch') mouse = { x: e.clientX / innerWidth - 0.5, y: e.clientY / innerHeight - 0.5 };
  };
  if (!calm) addEventListener('pointermove', onMove);
  const observer = new ResizeObserver(resize);
  observer.observe(host);

  const ready = Promise.all([load(airdropUrl), load(folderUrl)]).then(([airdrop, folder]) => {
    if (isDisposed) return;
    items.airdrop = { ...airdrop, fit: 1, grow: 0.8, restY: airdrop.pivot.children[0].position.y };
    items.folder = { ...folder, fit: 1, grow: 0.8, restY: folder.pivot.children[0].position.y };
    resize();
    renderer.setAnimationLoop(draw);
  });
  // Fetched after the first two so it does not slow the first picture down.
  const rocketReady = ready.then(() => load(rocketUrl)).then(model => {
    if (isDisposed) return;
    const ship = model.pivot.getObjectByName('ship')!, arm = model.pivot.getObjectByName('arm')!;
    ship.add(flame);
    site = { ...model, fit: 1, floor: 0, ship, arm };
    resize();
  });

  return {
    ready,
    setHovered: (item: Item | null) => { hovered = item; },
    /** Resolves when smoke hides everything (swap the page), then calls back once it has cleared. */
    launch: async (cleared: () => void) => {
      await rocketReady;
      hovered = null;
      onCleared = cleared;
      launchedAt = clock;
      await new Promise<void>(resolve => { onCovered = resolve; });
    },
    dispose: () => {
      isDisposed = true;
      removeEventListener('pointermove', onMove);
      observer.disconnect();
      renderer.setAnimationLoop(null);
      release(scene);
      release(flame);
      for (const { sprite } of puffs) sprite.material.dispose();
      puffMap.dispose();
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
};
