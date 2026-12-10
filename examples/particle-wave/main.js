import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05060a);
scene.fog = new THREE.FogExp2(0x05060a, 0.045);

const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(0, 7, 16);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.48;
controls.minDistance = 5;
controls.maxDistance = 40;

const SIZE = 140;
const SPACING = 0.22;
const count = SIZE * SIZE;
const positions = new Float32Array(count * 3);
const colors = new Float32Array(count * 3);
const offset = ((SIZE - 1) * SPACING) / 2;

for (let i = 0; i < SIZE; i++) {
  for (let j = 0; j < SIZE; j++) {
    const k = (i * SIZE + j) * 3;
    positions[k] = i * SPACING - offset;
    positions[k + 2] = j * SPACING - offset;
  }
}

const geometry = new THREE.BufferGeometry();
geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

const points = new THREE.Points(
  geometry,
  new THREE.PointsMaterial({ size: 0.07, vertexColors: true, transparent: true, opacity: 0.95 }),
);
scene.add(points);

const low = new THREE.Color(0x3b82f6);
const high = new THREE.Color(0x5eead4);
const tmp = new THREE.Color();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

renderer.setAnimationLoop((time) => {
  const t = time / 1000;
  for (let k = 0; k < count * 3; k += 3) {
    const x = positions[k];
    const z = positions[k + 2];
    const d = Math.hypot(x, z);
    const y = Math.sin(d * 0.9 - t * 2) * 0.6 + Math.sin(x * 0.5 + t) * 0.35 + Math.cos(z * 0.4 - t * 0.7) * 0.35;
    positions[k + 1] = y;
    tmp.lerpColors(low, high, THREE.MathUtils.clamp((y + 1.3) / 2.6, 0, 1));
    colors[k] = tmp.r;
    colors[k + 1] = tmp.g;
    colors[k + 2] = tmp.b;
  }
  geometry.attributes.position.needsUpdate = true;
  geometry.attributes.color.needsUpdate = true;
  controls.update();
  renderer.render(scene, camera);
});
