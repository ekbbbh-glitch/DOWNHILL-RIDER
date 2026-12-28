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

const showroomPlatform = new THREE.Mesh(new THREE.CylinderGeometry(2.05,2.15,0.16,64),new THREE.MeshStandardMaterial({color:0x454a4f,metalness:0.45,roughness:0.45}));
showroomPlatform.position.set(0,0.04,0);
scene.add(showroomPlatform);
const platformEdge = new THREE.Mesh(new THREE.TorusGeometry(2.04,0.035,8,64),new THREE.MeshStandardMaterial({color:0xb9c0c6,metalness:0.7,roughness:0.3}));
platformEdge.rotation.x=Math.PI/2;platformEdge.position.y=0.13;scene.add(platformEdge);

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
  // Wheel geometry is built in the local XY plane, then turned so its
  // axle points across the bike (X) and the wheel rolls along Z.
  const tire = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.085, 10, 32), darkMat);
  wheel.add(tire);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.405, 0.018, 6, 32), metalMat);
  wheel.add(rim);
  const innerRim = new THREE.Mesh(new THREE.TorusGeometry(0.365, 0.009, 5, 32), darkMat);
  wheel.add(innerRim);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.2, 16), metalMat);
  hub.rotation.x = Math.PI / 2;
  wheel.add(hub);
  for (let i = 0; i < 20; i++) {
    const angle = i * Math.PI / 10;
    bar(wheel, [0, 0, 0], [Math.cos(angle) * 0.39, Math.sin(angle) * 0.39, 0], 0.006, metalMat, 5);
  }
  // Small raised tread blocks make the tires read as downhill MTB tires.
  for (let i = 0; i < 28; i++) {
    const angle = i * Math.PI * 2 / 28;
    const tread = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.035, 0.055), darkMat);
    tread.position.set(Math.cos(angle) * 0.555, Math.sin(angle) * 0.555, 0);
    tread.rotation.z = angle;
    wheel.add(tread);
  }
  // Disc rotor and caliper on the outer side.
  const rotor = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.012, 5, 28), metalMat);
  rotor.position.z = 0.105;
  wheel.add(rotor);
  const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.13, 0.07), frameMat);
  caliper.position.set(0.17, 0.08, 0.13);
  wheel.add(caliper);
  wheel.rotation.y = Math.PI / 2;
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
bar(bike, [-0.09,1.12,-0.53], [-0.09,0.53,-0.82], 0.035, frameMat);
bar(bike, [0.09,1.12,-0.53], [0.09,0.53,-0.82], 0.035, frameMat);
bar(bike, [0,1.12,-0.53], [0,1.48,-0.72], 0.045, metalMat);
bar(bike, [-0.07,1.12,-0.53], [-0.07,1.48,-0.72], 0.035, frameMat);
bar(bike, [0.07,1.12,-0.53], [0.07,1.48,-0.72], 0.035, frameMat);
bar(bike, [-0.43,1.48,-0.72], [0.43,1.48,-0.72], 0.045, darkMat);
bar(bike, [0,1.25,0.42], [0,1.38,0.52], 0.045, seatMat);
bar(bike, [-0.22,1.38,0.52], [0.22,1.38,0.52], 0.07, seatMat);
bar(bike, [-0.22,0.78,0.05], [0.22,0.78,0.05], 0.035, metalMat);
bar(bike, [-0.28,0.78,0.05], [-0.42,0.78,0.05], 0.025, darkMat);
bar(bike, [0.28,0.78,0.05], [0.42,0.78,0.05], 0.025, darkMat);

// Hardtail frame: no rear suspension or rear shock.
// Crank arms, pedals, chain rings and a visible chain run.
const crank = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 16), metalMat);
crank.rotation.x = Math.PI / 2;
crank.position.set(0,0.78,0.05);
bike.add(crank);
bar(bike, [-0.16,0.78,0.05], [-0.34,0.78,0.05], 0.025, metalMat);
bar(bike, [0.16,0.78,0.05], [0.34,0.78,0.05], 0.025, metalMat);
bar(bike, [-0.34,0.78,0.05], [-0.43,0.78,0.05], 0.035, darkMat);
bar(bike, [0.34,0.78,0.05], [0.43,0.78,0.05], 0.035, darkMat);
bar(bike, [-0.12,0.78,0.78], [-0.12,0.78,0.05], 0.012, metalMat, 6);
bar(bike, [-0.12,0.78,0.78], [-0.12,0.78,0.05], 0.012, metalMat, 6);
const chainRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.012, 5, 24), metalMat);
chainRing.position.set(-0.13,0.78,0.05);
chainRing.rotation.y = Math.PI / 2;
bike.add(chainRing);

// Simple rider silhouette so the bike looks occupied.
const rider = new THREE.Group();
bike.add(rider);
// Menüde bisiklet tek başına sergilenir; sürücü yalnızca sürüş başlayınca görünür.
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

const menu = document.querySelector('#main-menu');
const modeSelect = document.querySelector('#mode-select');
let menuMode = true;
rider.visible = false;
// Ana menü kamerası: bisiklet dik, tek başına ve ekranın sağ tarafında görünür.
camera.position.set(4.2, 2.8, 7.8);
camera.lookAt(-1.15, 1.05, 0);
const hud = document.querySelector('#hud');
const notice = document.querySelector('#menu-notice');
const dealerScreen = document.querySelector('#dealer-screen');
const cashAmount = document.querySelector('#cash-amount');
let playerCash = 30000;
let bikeOwned = false;
let showroomMode = false;
let dragStartX = 0;
const turntable = document.querySelector('.turntable');
const swatchColors = ['#168b45','#d71920','#f4f4f4','#111111','#1676d2','#f0c419','#ff7a18','#7b3fb5','#ef78ad','#777777'];
const swatchMaterials = swatchColors.map(color => new THREE.Color(color));
const swatchWrap = document.querySelector('#color-swatches');
swatchColors.forEach((color,index)=>{const swatch=document.createElement('button');swatch.className='color-swatch'+(index===0?' selected':'');swatch.style.background=color;swatch.setAttribute('aria-label','Bisiklet rengi '+(index+1));swatch.addEventListener('click',()=>{document.querySelectorAll('.color-swatch').forEach(x=>x.classList.remove('selected'));swatch.classList.add('selected');frameMat.color.copy(swatchMaterials[index]);});swatchWrap.appendChild(swatch);});
turntable.addEventListener('pointerdown',event=>{dragStartX=event.clientX;turntable.setPointerCapture(event.pointerId);});
turntable.addEventListener('pointermove',event=>{if(event.buttons===1){const delta=event.clientX-dragStartX;bike.rotation.y+=delta*0.012;dragStartX=event.clientX;}});
document.querySelector('#buy-bike').addEventListener('click',()=>{const message=document.querySelector('#purchase-message');const buy=document.querySelector('#buy-bike');if(bikeOwned){message.textContent='BIANCHI MAGMA ZATEN SENİN';return;}if(playerCash<20000){message.textContent='YETERLİ PARAN YOK';return;}playerCash-=20000;bikeOwned=true;cashAmount.textContent=playerCash.toLocaleString('tr-TR');buy.textContent='SATIN ALINDI';buy.disabled=true;message.textContent='BIANCHI MAGMA GARAJINA EKLENDİ';});
document.querySelector('#dealer-back').addEventListener('click',()=>{dealerScreen.classList.add('hidden');menu.style.display='block';showroomMode=false;bike.rotation.y=0;camera.position.set(4.2,2.8,7.8);camera.lookAt(-1.15,1.05,0);});
document.querySelectorAll('.menu-button').forEach((button) => {
  button.addEventListener('click', () => {
    const action = button.dataset.action;
    if (action === 'dealer') {
      menu.style.display='none';dealerScreen.classList.remove('hidden');showroomMode=true;rider.visible=false;
      bike.position.set(0,0,0);bike.rotation.set(0,0,0);scene.background=new THREE.Color(0x24272b);ground.material.color.set(0x34383c);
      camera.position.set(5.1,3.4,7.2);camera.lookAt(0,1.0,0);return;
    }
    if (action === 'play') {
      menu.style.display = 'none';
      modeSelect.classList.remove('hidden');
      notice.textContent = '';
      return;
    }
    const messages = {
      settings: 'AYARLAR — YAKINDA',
      dealer: 'BAYİ — YAKINDA',
      garage: 'GARAJ — YAKINDA'
    };
    notice.textContent = messages[action] || '';
  });
});

const parkList = document.querySelector('#park-list');

document.querySelectorAll('.mode-title').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.mode-title').forEach((item) => item.classList.remove('selected'));
    button.classList.add('selected');
    parkList.classList.toggle('hidden', button.dataset.mode !== 'parkour');
    document.querySelector('#mode-hint').textContent = button.textContent + ' MODU SEÇİLDİ';
  });
});

document.querySelector('#park-one').addEventListener('click', () => {
  try {
    buildBikePark();
    parkMode = true;
    menuMode = false;
    showroomMode = false;
    modeSelect.classList.add('hidden');
    menu.style.display = 'none';
    hud.classList.remove('hidden');
    bike.position.set(0, 0, 8);
    bike.rotation.set(0, 0, 0);
    rider.visible = true;
    speed = 0;
    steer = 0;
    verticalVelocity = 0;
    jumpHeight = 0;
    travelled = 0;
    camera.position.set(4.5, 4.2, 17.5);
    camera.lookAt(0, 1, 0);
    document.querySelector('#status').textContent = 'PARK 1 • W/A/S/D • FARE: KAMERA';
    // Pointer Lock hides the cursor and routes mouse movement to the riding camera.
    if (renderer.domElement.requestPointerLock) renderer.domElement.requestPointerLock();
  } catch (error) {
    console.error('PARK 1 açılamadı:', error);
    document.querySelector('#mode-hint').textContent = 'PARK AÇILAMADI — SAYFAYI YENİLE';
  }
});


let parkMode = false;
let parkBuilt = false;
const parkObjects = new THREE.Group();
const parkRamps = [];
scene.add(parkObjects);

function addParkBox(x,y,z,sx,sy,sz,color,materialOptions={}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),new THREE.MeshStandardMaterial({color,roughness:0.94,...materialOptions}));
  mesh.position.set(x,y,z); parkObjects.add(mesh); return mesh;
}
function addParkRamp(x,z,width,height,length) {
  const positions=[], indices=[];
  const rows=32, cols=12;
  const profile = (t) => {
    if(t < 0.18) { const u=t/0.18; return height*(u*u*(3-2*u)); }
    if(t < 0.68) return height;
    const u=(t-0.68)/0.32;
    return height*(1-u*u*(3-2*u));
  };
  for(let j=0;j<=rows;j++){
    const t=j/rows, h=profile(t);
    for(let i=0;i<=cols;i++){
      const nx=i/cols-.5;
      const crown=1-Math.pow(Math.abs(nx)*2,2)*.08;
      positions.push(nx*width,h*crown,-t*length);
    }
  }
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const a=j*(cols+1)+i,b=a+cols+1;
    indices.push(a,b,a+1,b,b+1,a+1);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  const mat=new THREE.MeshStandardMaterial({color:0x9a6035,roughness:1,side:THREE.DoubleSide});
  const ramp=new THREE.Mesh(geo,mat);
  ramp.position.set(x,0,z);parkObjects.add(ramp);
  // A solid packed-earth body sits directly below the rideable surface.
  addParkBox(x,-.22,z-length*.5,width,.44,length,0x765034);
  parkRamps.push({x,z,width,length,height,profile});
}
function addBerm(x,z,radius,angle=0) {
  const geo=new THREE.TorusGeometry(radius,1.1,8,40,Math.PI*0.9);
  const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:0x8a5733,roughness:1}));
  mesh.rotation.x=Math.PI/2;mesh.rotation.z=angle;mesh.position.set(x,.35,z);parkObjects.add(mesh);
}
function addTree(x,z,scale=1) {
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.16*scale,.23*scale,2.2*scale,7),new THREE.MeshStandardMaterial({color:0x62452d}));
  trunk.position.set(x,1.1*scale,z);parkObjects.add(trunk);
  const crown=new THREE.Mesh(new THREE.ConeGeometry(1.05*scale,2.7*scale,7),new THREE.MeshStandardMaterial({color:0x244d31,roughness:1}));
  crown.position.set(x,3.1*scale,z);parkObjects.add(crown);
}
function addGraffitiWall(x,z,rotation=0,text='RIDE') {
  const wall=addParkBox(x,1.5,z,0.35,3,9,0x34383d);
  wall.rotation.y=rotation;
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(7,1.65),new THREE.MeshBasicMaterial({color:0xe51d2a,side:THREE.DoubleSide}));
  sign.position.set(x+(rotation?-.25:.22),1.7,z);sign.rotation.y=rotation;parkObjects.add(sign);
  // Graphic paint stripes on the side panels.
  const stripe=addParkBox(x+(rotation?-.28:.22),1.72,z,0.05,.16,6,0xf1d34b);
  stripe.rotation.y=rotation;
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,512,128);
  ctx.font='900 italic 76px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.lineWidth=12;ctx.strokeStyle='#171717';ctx.strokeText(text,256,65);
  ctx.fillStyle='#f4e64b';ctx.fillText(text,256,65);
  const texture=new THREE.CanvasTexture(canvas);
  const lettering=new THREE.Mesh(new THREE.PlaneGeometry(7.5,1.9),new THREE.MeshBasicMaterial({map:texture,transparent:true,side:THREE.DoubleSide,depthWrite:false}));
  lettering.position.set(x+(rotation?-.27:.27),2.05,z);lettering.rotation.y=rotation;parkObjects.add(lettering);
}
function buildBikePark() {
  if(parkBuilt)return;
  parkBuilt=true;
  parkObjects.clear();
  parkRamps.length = 0;
  scene.background=new THREE.Color(0x9bc9df);
  ground.material.color.set(0x477044);
  ground.material.roughness=1;
  ground.scale.set(1,1,1);
  // Open green park base.
  addParkBox(0,-.28,-82,190,.5,250,0x477044);
  // Winding packed-dirt riding lane, split into broad connected sections.
  const pathParts=[
    [0,13,17,32],[0,-13,17,28],[2,-39,17,26],[5,-65,17,26],
    [1,-91,17,26],[-4,-117,17,26],[-1,-143,17,26],[-1,-169,17,26]
  ];
  pathParts.forEach(([x,z,w,l])=>addParkBox(x,.015,z,w,.08,l,0x9b7049));
  // Main jump line: rollers, tabletop jumps and a larger finishing jump.
  addParkRamp(0,-3,10,1.1,7);
  addParkRamp(1,-27,10,1.65,9);
  addParkRamp(3,-54,10,2.1,11);
  addParkRamp(2,-82,10,1.45,9);
  addParkRamp(-2,-110,10,2.35,12);
  addParkRamp(-2,-140,10,1.35,8);
  addParkRamp(0,-165,11,2.7,13);
  // Rollers along the trail edges and a broad banked corner.
  [-18,-44,-70,-98,-128,-154].forEach((z,i)=>{
    const x=i%2?7:-7;
    const roller=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),new THREE.MeshStandardMaterial({color:0x8a603e,roughness:1}));
    roller.scale.set(3.4,.65,2.2);roller.position.set(x,.25,z);parkObjects.add(roller);
  });
  addBerm(15,-58,9,.3);addBerm(-14,-122,10,-.4);
  // Wooden features, low rails and safety barriers.
  [-34,-88,-151].forEach((z,i)=>{
    addParkBox(11,.45,z,1.1,.9,7,0x765033);
    addParkBox(-11,.55,z,1.1,1.1,8,0x765033);
  });
  addParkBox(-8,.65,-18,.18,.18,12,0x292d30,{metalness:.5});
  addParkBox(9,.65,-72,.18,.18,12,0x292d30,{metalness:.5});
  // Park fencing and painted feature walls.
  for(let z=20;z>-188;z-=8){
    addParkBox(-27,1.1,z,.22,2.2,.22,0x34383d);
    addParkBox(27,1.1,z,.22,2.2,.22,0x34383d);
  }
  addParkBox(0,2,-188,54,4,.5,0x24292d);
  addGraffitiWall(-18,-9,0,'SEND IT');
  addGraffitiWall(18,-35,Math.PI,'RIDE');
  // Trees, shrubs and trackside rocks.
  for(let i=0;i<38;i++){
    const z=18-(i*5.1);
    addTree(i%2? -35-(i%4)*2 : 35+(i%3)*2,z,.7+(i%3)*.18);
  }
  for(let i=0;i<24;i++){
    const x=(i%2?1:-1)*(15+(i%4)*2);
    const z=8-Math.floor(i/2)*15;
    const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.65+(i%3)*.22,0),new THREE.MeshStandardMaterial({color:0x66665d,roughness:1}));
    rock.position.set(x,.35,z);rock.scale.y=.65;parkObjects.add(rock);
  }
  // Start gate and park signage.
  addParkBox(0,2.8,22,17,.35,.45,0x25292c);
  addParkBox(-8,1.8,22,.25,3.6,.25,0x25292c);
  addParkBox(8,1.8,22,.25,3.6,.25,0x25292c);
}

const keys = Object.create(null);
addEventListener('keydown', (event) => {
  keys[event.code] = true;
  if (event.code === 'Space') event.preventDefault();
});
addEventListener('keyup', (event) => { keys[event.code] = false; });

const speedText = document.querySelector('#speed');
const statusText = document.querySelector('#status');
let cameraYaw = 0.54;
let cameraPitch = 0.28;
const cameraDistance = 9;
document.addEventListener('mousemove', (event) => {
  if (!parkMode || document.pointerLockElement !== renderer.domElement) return;
  cameraYaw -= event.movementX * 0.0025;
  cameraPitch = THREE.MathUtils.clamp(cameraPitch - event.movementY * 0.002, -0.12, 0.85);
});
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

  // Park collision: keep the bike on the dirt lane and resolve ramp contact
  // against the same profile used to build the visible mesh.
  if (parkMode) {
    const laneCenter = THREE.MathUtils.clamp((bike.position.z + 80) / -80, 0, 1);
    const laneX = laneCenter < .25 ? 0 : laneCenter < .5 ? 2 : laneCenter < .75 ? 1 : -1;
    bike.position.x = THREE.MathUtils.clamp(bike.position.x, laneX - 7.1, laneX + 7.1);
    let rampSurface = 0;
    for (const ramp of parkRamps) {
      const t = (ramp.z - bike.position.z) / ramp.length;
      if (t >= 0 && t <= 1 && Math.abs(bike.position.x - ramp.x) <= ramp.width * .5) {
        const edge = Math.abs(bike.position.x - ramp.x) / (ramp.width * .5);
        const surface = ramp.profile(t) * (1 - edge * edge * .08);
        rampSurface = Math.max(rampSurface, surface);
      }
    }
    if (jumpHeight < rampSurface) {
      jumpHeight = rampSurface;
      verticalVelocity = 0;
    }
  }
  bike.position.y = jumpHeight;

  rearWheel.rotation.x -= speed * dt * 2.2;
  frontWheel.rotation.x -= speed * dt * 2.2;

  if (!menuMode && !showroomMode) {
    const target = new THREE.Vector3(bike.position.x, bike.position.y + 1.0, bike.position.z - (parkMode ? 1.5 : 1.5));
    let desiredCamera;
    if (parkMode) {
      const horizontal = Math.cos(cameraPitch) * cameraDistance;
      desiredCamera = new THREE.Vector3(
        bike.position.x + Math.sin(cameraYaw) * horizontal,
        bike.position.y + 1.0 + Math.sin(cameraPitch) * cameraDistance,
        bike.position.z + Math.cos(cameraYaw) * horizontal
      );
    } else {
      desiredCamera = new THREE.Vector3(bike.position.x + 4.5, bike.position.y + 3.2, bike.position.z + 7.5);
    }
    camera.position.lerp(desiredCamera, 1 - Math.exp(-5.5 * dt));
    camera.lookAt(target);
  }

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