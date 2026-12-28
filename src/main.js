import * as THREE from 'three';
import './style.css';

const app = document.querySelector('#app');
const speedEl = document.querySelector('#speed');
const distanceEl = document.querySelector('#distance');
const messageEl = document.querySelector('#message');
const cameraLabel = document.querySelector('#cameraLabel');
const errorEl = document.querySelector('#error');

try {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9bb8c0);
  scene.fog = new THREE.Fog(0x9bb8c0, 65, 230);

  const camera = new THREE.PerspectiveCamera(68, innerWidth / innerHeight, 0.1, 350);
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = false;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  app.prepend(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xdceeff, 0x526044, 2.0));
  const sun = new THREE.DirectionalLight(0xffedcf, 2.1);
  sun.position.set(-35, 65, 25);
  scene.add(sun);

  const mat = (color, roughness=1) => new THREE.MeshStandardMaterial({color, roughness, metalness:0});
  const groundMat = mat(0x657b4c);
  const dirtMat = mat(0x80664a);
  const rockMat = mat(0x727a78);
  const pineMat = mat(0x1e4936);
  const trunkMat = mat(0x594432);
  const roadMat = mat(0x88745a);

  function heightAt(x,z){
    return 2.8 + z*0.105 + Math.sin(z*0.075)*1.7 + Math.sin(x*0.055+z*0.035)*1.15 + Math.sin(x*0.12-z*0.09)*0.35;
  }

  // Low-poly rolling mountain terrain, generated once for good performance.
  const terrainGeo = new THREE.PlaneGeometry(180, 300, 65, 100);
  terrainGeo.rotateX(-Math.PI/2);
  const pos = terrainGeo.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i), z=pos.getZ(i);
    pos.setY(i, heightAt(x,z));
  }
  terrainGeo.computeVertexNormals();
  const terrain = new THREE.Mesh(terrainGeo, groundMat);
  terrain.position.z = -105;
  scene.add(terrain);

  // Distant mountain silhouettes.
  for(let i=0;i<13;i++){
    const h=24+Math.random()*28, r=15+Math.random()*15;
    const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,5),rockMat);
    m.position.set((i-6)*27, h*.28-5, -185-Math.random()*22);
    m.rotation.y=Math.random()*1.5;
    scene.add(m);
  }

  // Dirt riding trail following the valley.
  const roadPoints=[];
  for(let z=20;z>=-255;z-=5){
    const x=Math.sin(z*.045)*7 + Math.sin(z*.11)*2.2;
    roadPoints.push(new THREE.Vector3(x,heightAt(x,z)+.13,z));
  }
  const roadCurve=new THREE.CatmullRomCurve3(roadPoints);
  const roadGeo=new THREE.BufferGeometry();
  const verts=[], indices=[];
  const divisions=500;
  for(let i=0;i<=divisions;i++){
    const t=i/divisions,p=roadCurve.getPoint(t),tan=roadCurve.getTangent(t);
    const side=new THREE.Vector3(-tan.z,0,tan.x).normalize();
    for(const s of [-1,1]) verts.push(p.x+side.x*2.5,p.y,p.z+side.z*2.5);
    if(i<divisions){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
  }
  roadGeo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
  roadGeo.setIndex(indices);roadGeo.computeVertexNormals();
  scene.add(new THREE.Mesh(roadGeo,roadMat));

  // Instanced trees: hundreds of trees in two draw calls.
  const treeCount=460;
  const trunkGeo=new THREE.CylinderGeometry(.16,.25,2.2,5);
  const crownGeo=new THREE.ConeGeometry(1.25,4.2,5);
  const trunks=new THREE.InstancedMesh(trunkGeo,trunkMat,treeCount);
  const crowns=new THREE.InstancedMesh(crownGeo,pineMat,treeCount);
  const dummy=new THREE.Object3D();
  let made=0;
  for(let i=0;i<treeCount*3 && made<treeCount;i++){
    const z=18-Math.random()*260;
    const side=(Math.random()<.5?-1:1);
    const x=side*(8+Math.random()*70)+Math.sin(z*.04)*3;
    const y=heightAt(x,z);
    if(Math.abs(x)<6)continue;
    const scale=.7+Math.random()*.9;
    dummy.position.set(x,y+1*scale,z);dummy.scale.setScalar(scale);dummy.rotation.y=Math.random()*6.28;dummy.updateMatrix();trunks.setMatrixAt(made,dummy.matrix);
    dummy.position.set(x,y+3.2*scale,z);dummy.scale.setScalar(scale);dummy.updateMatrix();crowns.setMatrixAt(made,dummy.matrix);
    made++;
  }
  trunks.count=made;crowns.count=made;scene.add(trunks,crowns);

  // Bike model assembled from lightweight primitives.
  const bike=new THREE.Group();
  const frameMat=mat(0xd7f05e,.55), blackMat=mat(0x15191a,.8), metalMat=mat(0x9ca6a5,.35), rubberMat=mat(0x202526);
  function cylinderBetween(parent,a,b,r,material,radial=8){
    const d=new THREE.Vector3().subVectors(b,a);
    const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),radial),material);
    mesh.position.copy(a).add(b).multiplyScalar(.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
    parent.add(mesh);return mesh;
  }
  function makeWheel(z){
    const wheel=new THREE.Group();
    const torus=new THREE.Mesh(new THREE.TorusGeometry(.48,.075,6,16),rubberMat);
    wheel.add(torus);
    const hub=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.16,8),metalMat);
    hub.rotation.x=Math.PI/2;wheel.add(hub);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      cylinderBetween(wheel,new THREE.Vector3(0,0,0),new THREE.Vector3(Math.cos(a)*.45,Math.sin(a)*.45,0),.012,metalMat,5);
    }
    wheel.position.set(0,.5,z);bike.add(wheel);return wheel;
  }
  const rearWheel=makeWheel(.72), frontWheel=makeWheel(-.78);
  const rear=new THREE.Vector3(0,.55,.72), front=new THREE.Vector3(0,.55,-.78), crank=new THREE.Vector3(0,.72,.05), seat=new THREE.Vector3(0,1.35,.42), head=new THREE.Vector3(0,1.18,-.58), handle=new THREE.Vector3(0,1.48,-.82);
  cylinderBetween(bike,rear,crank,.055,frameMat);cylinderBetween(bike,crank,front,.055,frameMat);
  cylinderBetween(bike,crank,seat,.055,frameMat);cylinderBetween(bike,seat,head,.055,frameMat);
  cylinderBetween(bike,head,front,.055,frameMat);cylinderBetween(bike,seat,new THREE.Vector3(0,1.55,.48),.045,blackMat);
  cylinderBetween(bike,new THREE.Vector3(0,1.52,.48),new THREE.Vector3(0,1.52,.18),.045,blackMat);
  cylinderBetween(bike,head,handle,.055,metalMat);
  cylinderBetween(bike,new THREE.Vector3(-.48,1.48,-.82),new THREE.Vector3(.48,1.48,-.82),.045,blackMat);
  bike.position.set(0,0,0);scene.add(bike);

  // Rider: simple stylized body, helmet and limbs.
  const rider=new THREE.Group();
  const jersey=mat(0xd9e4dc), pants=mat(0x252d31), helmetMat=mat(0xe4ef68,.45), skin=mat(0xc98e68);
  const body=new THREE.Mesh(new THREE.CapsuleGeometry(.28,.55,3,6),jersey);body.position.set(0,1.85,.1);body.rotation.x=-.55;rider.add(body);
  const headMesh=new THREE.Mesh(new THREE.SphereGeometry(.22,8,6),skin);headMesh.position.set(0,2.28,-.23);rider.add(headMesh);
  const helmet=new THREE.Mesh(new THREE.SphereGeometry(.25,8,6),helmetMat);helmet.scale.set(1, .72,1.12);helmet.position.set(0,2.38,-.24);rider.add(helmet);
  function limb(a,b,r,material){cylinderBetween(rider,a,b,r,material,6)}
  limb(new THREE.Vector3(0,1.98,-.02),new THREE.Vector3(-.4,1.48,-.72),.085,jersey);
  limb(new THREE.Vector3(0,1.98,-.02),new THREE.Vector3(.4,1.48,-.72),.085,jersey);
  limb(new THREE.Vector3(0,1.65,.15),new THREE.Vector3(-.28,1.02,.45),.11,pants);
  limb(new THREE.Vector3(0,1.65,.15),new THREE.Vector3(.28,1.02,.45),.11,pants);
  bike.add(rider);

  const keys={};
  addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Space')e.preventDefault();if(e.code==='KeyC'){thirdPerson=!thirdPerson;cameraLabel.textContent=thirdPerson?'3. ŞAHIS':'1. ŞAHIS';}});
  addEventListener('keyup',e=>keys[e.code]=false);
  let thirdPerson=true, velocity=0, lateral=0, distance=0, jump=0, jumpV=0, steer=0, last=performance.now();
  const clock=new THREE.Clock();
  function animate(now){
    requestAnimationFrame(animate);
    const dt=Math.min(clock.getDelta(),.033);
    const throttle=keys.KeyW||keys.ArrowUp, brake=keys.KeyS||keys.ArrowDown;
    if(throttle)velocity+=dt*10;else velocity-=dt*1.7;
    if(brake)velocity-=dt*17;
    velocity=THREE.MathUtils.clamp(velocity,0,31);
    const turn=(keys.KeyA||keys.ArrowLeft?-1:0)+(keys.KeyD||keys.ArrowRight?1:0);
    steer=THREE.MathUtils.damp(steer,turn,5,dt);
    lateral+=steer*velocity*dt*.16;
    lateral=THREE.MathUtils.clamp(lateral,-13,13);
    if(keys.Space&&jump<=0){jumpV=5.8;jump=.01;}
    if(jump>0){jump+=jumpV*dt;jumpV-=15*dt;if(jump<0){jump=0;jumpV=0;}}
    distance+=velocity*dt*.75;
    const worldZ=20-distance;
    const roadX=Math.sin(worldZ*.045)*7+Math.sin(worldZ*.11)*2.2;
    const x=roadX+lateral;
    const y=heightAt(x,worldZ)+.15+Math.max(0,jump);
    bike.position.set(x,y,worldZ);
    bike.rotation.z=THREE.MathUtils.damp(bike.rotation.z,-steer*.22,6,dt);
    bike.rotation.x=THREE.MathUtils.damp(bike.rotation.x,velocity/31*.05,3,dt);
    rearWheel.rotation.x-=velocity*dt*1.7;frontWheel.rotation.x-=velocity*dt*1.7;
    speedEl.textContent=Math.round(velocity*3.6);
    distanceEl.textContent=Math.floor(distance);
    if(throttle)messageEl.style.opacity='0';else if(distance<1)messageEl.style.opacity='1';
    if(thirdPerson){
      const target=new THREE.Vector3(x,y+2.1,worldZ+5.5);
      camera.position.lerp(new THREE.Vector3(x,y+4.2,worldZ+10),1-Math.pow(.001,dt));
      camera.lookAt(target);
    }else{
      camera.position.set(x,y+1.75,worldZ-.1);
      camera.lookAt(x+steer*.5,y+1.4,worldZ-15);
    }
    scene.fog.near=65;scene.fog.far=230;
    renderer.render(scene,camera);
  }
  requestAnimationFrame(animate);
  addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));});
  setTimeout(()=>{const loading=document.querySelector('#loading');loading.style.opacity='0';setTimeout(()=>loading.remove(),650);},500);
} catch(err) {
  console.error(err);
  errorEl.textContent='Oyun başlatılamadı: '+err.message;
  document.querySelector('#loading').innerHTML='<strong>OYUN BAŞLATILAMADI</strong><small>Sayfayı yenileyip tekrar dene.</small>';
}