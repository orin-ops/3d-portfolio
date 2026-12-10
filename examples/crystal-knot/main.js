import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0d12);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 0.6, 7);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.autoRotate = true;
controls.autoRotateSpeed = 1.2;

const knot = new THREE.Mesh(
  new THREE.TorusKnotGeometry(1.3, 0.42, 256, 48),
  new THREE.MeshPhysicalMaterial({
    color: 0x7dd3fc,
    metalness: 0.15,
    roughness: 0.08,
    transmission: 0.85,
    thickness: 1.2,
    iridescence: 1,
    iridescenceIOR: 1.4,
    clearcoat: 1,
  }),
);
scene.add(knot);

const core = new THREE.Mesh(
  new THREE.IcosahedronGeometry(0.55, 1),
  new THREE.MeshStandardMaterial({ color: 0xa78bfa, metalness: 1, roughness: 0.25, flatShading: true }),
);
scene.add(core);

const rimLight = new THREE.PointLight(0x5eead4, 30);
rimLight.position.set(3, 2, -2);
scene.add(rimLight);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

renderer.setAnimationLoop((time) => {
  const t = time / 1000;
  knot.rotation.x = t * 0.15;
  core.rotation.y = t * 0.6;
  core.position.y = Math.sin(t * 1.3) * 0.15;
  controls.update();
  renderer.render(scene, camera);
});
