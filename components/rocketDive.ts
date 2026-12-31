import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import rocketUrl from '../assets/models/rocket.glb?url';
import { createFlame, createLoader } from './openingScene';

const VIEW = 10, FOV = 28;
const WAIT = 0.4, DIVE = 1.5; // seconds; the words in styles.css (.slide-down) are timed to these

/** The launch rocket, nose down, crossing the screen from top to bottom once. */
export const createRocketDive = async (host: HTMLElement) => {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
  const { flame, glow } = createFlame();
  let ship: THREE.Object3D = flame;

  const dispose = () => {
    renderer.setAnimationLoop(null);
    scene.traverse(o => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); o.material.dispose(); } });
    environment.dispose();
    pmrem.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };

  try {
    ship = (await createLoader().loadAsync(rocketUrl)).scene.getObjectByName('ship')!;
  } catch (error) {
    dispose();
    throw error;
  }

  const { clientWidth: w, clientHeight: h } = host;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(w, h);
  renderer.toneMapping = THREE.NeutralToneMapping;
  host.append(renderer.domElement);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.5;
  const key = new THREE.DirectionalLight('#fff', 2.4);
  key.position.set(-6, 6, 10);
  const violet = new THREE.DirectionalLight('#b79cff', 2.4);
  violet.position.set(8, -2, 5);
  const camera = new THREE.PerspectiveCamera(FOV, w / h, 1, 60);
  camera.position.z = VIEW / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));

  ship.position.set(0, -2.6, 0); // turn around its middle
  ship.add(flame);
  flame.visible = true;
  glow.intensity = 20;
  const body = new THREE.Group();
  body.add(ship);
  body.rotation.x = Math.PI;
  const rocket = new THREE.Group();
  rocket.add(body);
  rocket.scale.setScalar(Math.min(0.85, VIEW * camera.aspect / 6));
  rocket.position.y = VIEW * 2;
  scene.add(key, violet, rocket);
  renderer.render(scene, camera); // compile shaders before anything moves

  return {
    dispose,
    start: () => {
      const began = performance.now();
      renderer.setAnimationLoop(() => {
        const t = (performance.now() - began) / 1000 - WAIT;
        const path = Math.min(1, Math.max(0, t / DIVE)) * 2 - 1;
        // Quick in, slower through the middle so it can be seen, quick out.
        rocket.position.y = -9.5 * (0.35 * path + 0.65 * path ** 3);
        rocket.rotation.set(0.35, 0.5 + t * 1.6, -0.1 * path);
        flame.scale.set(1, 1.35 + Math.sin(t * 61) * 0.1 + Math.sin(t * 37) * 0.08, 1);
        renderer.render(scene, camera);
        if (t > DIVE) renderer.setAnimationLoop(null);
      });
    },
  };
};
