import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// The lid faces the visitor and the screen faces Mick, turned toward where he is looking.
const YAW = -0.3;

const starShape = () => {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.11 : 0.25;
    shape[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  shape.closePath();
  return shape;
};

const buildLaptop = () => {
  const metal = new THREE.MeshStandardMaterial({ color: '#c3c7d6', metalness: 0.92, roughness: 0.3 });
  const laptop = new THREE.Group();

  const base = new THREE.Mesh(new RoundedBoxGeometry(3.3, 0.11, 2.2, 5, 0.05), metal);
  base.position.set(0, 0.055, -1.1);

  const lid = new THREE.Group();
  lid.position.y = 0.1;
  lid.rotation.x = 0.2;
  const shell = new THREE.Mesh(new RoundedBoxGeometry(3.3, 2.14, 0.07, 5, 0.034), metal);
  const star = new THREE.Mesh(
    new THREE.ExtrudeGeometry(starShape(), { depth: 0.012, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.008, bevelSegments: 2 }),
    new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#A78BFA', emissiveIntensity: 0.55, roughness: 0.3 }),
  );
  star.position.z = 0.036;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.12, 1.96), new THREE.MeshBasicMaterial({ color: '#8FC7FF' }));
  screen.position.z = -0.037;
  screen.rotation.y = Math.PI;
  for (const part of [shell, star, screen]) { part.position.y = 1.07; lid.add(part); }

  laptop.add(base, lid);
  laptop.rotation.y = YAW;
  return laptop;
};

const Laptop3D: React.FC = () => {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = box.current!;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    host.append(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = env.texture;
    const key = new THREE.DirectionalLight('#fff', 2.4);
    key.position.set(-3, 3, 6);
    const rim = new THREE.DirectionalLight('#A78BFA', 5);
    rim.position.set(5, 2, 3);
    const laptop = buildLaptop();
    scene.add(key, rim, laptop);

    const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 50);
    camera.position.set(0, 1.75, 8);
    camera.lookAt(0, 1.38, 0);

    let mouse = { x: 0, y: 0 }, last = 0;
    const draw = (t: number) => {
      const dt = Math.min((t - last) / 1000, 0.1);
      last = t;
      laptop.rotation.y = THREE.MathUtils.damp(laptop.rotation.y, YAW + mouse.x * 0.5, 5, dt);
      laptop.rotation.x = THREE.MathUtils.damp(laptop.rotation.x, mouse.y * 0.14, 5, dt);
      renderer.render(scene, camera);
    };
    const onMove = (e: PointerEvent) => {
      mouse = { x: e.clientX / innerWidth - 0.5, y: e.clientY / innerHeight - 0.5 };
    };
    if (!calm) window.addEventListener('pointermove', onMove);

    const resized = new ResizeObserver(() => {
      const { clientWidth: w, clientHeight: h } = host;
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    });
    resized.observe(host);
    const visible = new IntersectionObserver(([entry]) => {
      renderer.setAnimationLoop(entry.isIntersecting && !calm ? draw : null);
    });
    visible.observe(host);

    return () => {
      window.removeEventListener('pointermove', onMove);
      resized.disconnect();
      visible.disconnect();
      renderer.setAnimationLoop(null);
      laptop.traverse(o => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        o.material.dispose();
      });
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div className="laptop laptop-3d" ref={box} aria-hidden="true" />;
};

export default Laptop3D;
