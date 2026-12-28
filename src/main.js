import * as THREE from 'three';
import './style.css';

const app = document.querySelector('#app');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x168bd0);

const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 500);
camera.position.set(5, 4, 8);

const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
app.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff, 0x52718b, 2.1));
const sun = new THREE.DirectionalLight(0xffffff, 2.0);
sun.position.set(-5, 12, 7);
scene.add(sun);

// A single, completely flat blue floor.
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(1000, 1000),
  new THREE.MeshStandardMaterial({ color: 0x168bd0, roughness: 1 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.04;
scene.add(ground);

const bike = new THREE.Group();
scene.add(bike);

const frameMat = new THREE.MeshStandardMaterial({ color: 0xd8f044, roughness: 0.55 });
const darkMat = new THREE.MeshStandardMaterial({ color: 0x171c20, roughness: 0.85 });
const metalMat = new THREE.MeshStandardMaterial({ color: 0xb9c4c8, metalness: 0.55, roughness: 0.35 });
const seatMat = new THREE.MeshStandardMaterial({ color: 0x202326, roughness: 0.8 });

function bar(parent, a, b, radius, material, radial = 10) {
  const start = new THREE.Vector3(...a);
  const end = new THREE.Vector3(...b);
  const direction = new THREE.Vector3().subVectors(end, start);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, direction.length(), radial), material);
  mesh.position.copy(start).add(end).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  parent.add(mesh);
  return mesh;
}

function createWheel(z) {
  const wheel = new THREE.Group();
  const tire = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.085, 8, 24), darkMat);
  wheel.add(tire);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.2, 12), metalMat);
  hub.rotation.x = Math.PI / 2;
  wheel.add(hub);
  for (let i = 0; i < 12; i++) {
    const angle = i * Math.PI / 6;
    bar(wheel, [0, 0, 0], [Math.cos(angle) * 0.43, Math.sin(angle) * 0.43, 0], 0.009, metalMat, 5);
  }
  wheel.position.set(0, 0.53, z);
  bike.add(wheel);
  return wheel;
}

const rearWheel = createWheel(0.78);
const frontWheel = createWheel(-0.82);

// Frame, fork, saddle, pedals and handlebar.
bar(bike, [0,0.53,0.78], [0,0.78,0.05], 0.055, frameMat);
bar(bike, [0,0.78,0.05], [0,0.53,-0.82], 0.055, frameMat);
bar(bike, [0,0.78,0.05], [0,1.25,0.42], 0.05, frameMat);
bar(bike, [0,1.25,0.42], [0,1.12,-0.53], 0.05, frameMat);
bar(bike, [0,1.12,-0.53], [0,0.53,-0.82], 0.05, metalMat);
bar(bike, [0,1.12,-0.53], [0,1.48,-0.72], 0.045, metalMat);
bar(bike, [-0.43,1.48,-0.72], [0.43,1.48,-0.72], 0.045, darkMat);
bar(bike, [0,1.25,0.42], [0,1.38,0.52], 0.045, seatMat);
bar(bike, [-0.22,1.38,0.52], [0.22,1.38,0.52], 0.07, seatMat);
bar(bike, [-0.22,0.78,0.05], [0.22,0.78,0.05], 0.035, metalMat);
bar(bike, [-0.28,0.78,0.05], [-0.42,0.78,0.05], 0.025, darkMat);
bar(bike, [0.28,0.78,0.05], [0.42,0.78,0.05], 0.025, darkMat);

// Simple rider silhouette so the bike looks occupied.
const rider = new THREE.Group();
bike.add(rider);
const jersey = new THREE.MeshStandardMaterial({ color: 0x26394d, roughness: 0.9 });
const helmetMat = new THREE.MeshStandardMaterial({ color: 0xf4f4ed, roughness: 0.5 });
const skinMat = new THREE.MeshStandardMaterial({ color: 0xc68d68, roughness: 1 });
const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.48, 4, 8), jersey);
torso.position.set(0, 1.78, 0.16);
torso.rotation.x = -0.55;
rider.add(torso);
const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), skinMat);
head.position.set(0, 2.14, -0.18);
rider.add(head);
const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), helmetMat);
helmet.scale.set(1, 0.72, 1.1);
helmet.position.set(0, 2.23, -0.19);
rider.add(helmet);
bar(rider, [-0.12,1.88,0.02], [-0.35,1.48,-0.61], 0.075, jersey);
bar(rider, [0.12,1.88,0.02], [0.35,1.48,-0.61], 0.075, jersey);
bar(rider, [-0.08,1.58,0.22], [-0.2,0.91,0.38], 0.085, darkMat);
bar(rider, [0.08,1.58,0.22], [0.2,0.91,0.38], 0.085, darkMat);

const keys = Object.create(null);
addEventListener('keydown', (event) => {
  keys[event.code] = true;
  if (event.code === 'Space') event.preventDefault();
});
addEventListener('keyup', (event) => { keys[event.code] = false; });

const speedText = document.querySelector('#speed');
const statusText = document.querySelector('#status');
let speed = 0;
let steer = 0;
let verticalVelocity = 0;
let jumpHeight = 0;
let travelled = 0;
let lastTime = performance.now();

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min((now - lastTime) / 1000, 0.04);
  lastTime = now;

  const forward = keys.KeyW || keys.ArrowUp;
  const brake = keys.KeyS || keys.ArrowDown;
  const left = keys.KeyA || keys.ArrowLeft;
  const right = keys.KeyD || keys.ArrowRight;

  if (forward) speed += 13 * dt;
  else speed -= 2.8 * dt;
  if (brake) speed -= 20 * dt;
  speed = THREE.MathUtils.clamp(speed, 0, 22);

  const steeringInput = (left ? 1 : 0) - (right ? 1 : 0);
  steer = THREE.MathUtils.damp(steer, steeringInput, 5, dt);
  bike.rotation.y = THREE.MathUtils.damp(bike.rotation.y, steer * 0.32, 5, dt);
  bike.position.x += steer * speed * 0.12 * dt;
  bike.position.z -= speed * dt;
  travelled += speed * dt;

  if (keys.Space && jumpHeight <= 0.001) verticalVelocity = 5.2;
  verticalVelocity -= 13 * dt;
  jumpHeight = Math.max(0, jumpHeight + verticalVelocity * dt);
  if (jumpHeight === 0 && verticalVelocity < 0) verticalVelocity = 0;
  bike.position.y = jumpHeight;

  rearWheel.rotation.x -= speed * dt * 2.2;
  frontWheel.rotation.x -= speed * dt * 2.2;

  const desiredCamera = new THREE.Vector3(
    bike.position.x + 4.5,
    bike.position.y + 3.2,
    bike.position.z + 7.5
  );
  camera.position.lerp(desiredCamera, 1 - Math.exp(-3.5 * dt));
  camera.lookAt(bike.position.x, bike.position.y + 1.0, bike.position.z - 1.5);

  speedText.textContent = String(Math.round(speed * 3.6));
  statusText.textContent = speed > 0.5 ? 'Sürüş başladı' : 'Sürmek için W tuşuna bas';
  renderer.render(scene, camera);
}
requestAnimationFrame(animate);

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
});