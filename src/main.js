import * as THREE from 'three';
import './style.css';

const app = document.querySelector('#app');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x168bd0);

const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 500);
camera.position.set(5, 4, 8);

const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
app.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff, 0x52718b, 2.1));
const sun = new THREE.DirectionalLight(0xffffff, 2.0);
sun.position.set(-5, 32, 12);
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-130;sun.shadow.camera.right=130;sun.shadow.camera.top=75;sun.shadow.camera.bottom=-275;sun.shadow.bias=-0.00025;sun.shadow.radius=3;
scene.add(sun);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;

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
bike.traverse(object=>{if(object.isMesh){object.castShadow=true;object.receiveShadow=true;}});

const frameMat = new THREE.MeshStandardMaterial({ color: 0xd8f044, roughness: 0.55 });
const forkOuterMat=new THREE.MeshStandardMaterial({color:0x30363b,metalness:.55,roughness:.36});
const shockBodyMat=new THREE.MeshStandardMaterial({color:0x24292d,metalness:.68,roughness:.3});
const shockSpringMat=new THREE.MeshStandardMaterial({color:0xf2bd32,metalness:.62,roughness:.28});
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
// Ön tekerin kendi yönlendirme mafsalı: tekerin temel 90° dönüşünü korur.
bike.remove(frontWheel);
const frontSteeringPivot = new THREE.Group();
frontSteeringPivot.position.set(0,0.53,-0.82);
bike.add(frontSteeringPivot);
frontWheel.position.set(0,0,0);
frontSteeringPivot.add(frontWheel);

// Frame, fork, saddle, pedals and handlebar.
bar(bike, [0,0.53,0.78], [0,0.78,0.05], 0.055, frameMat);
bar(bike, [0,0.78,0.05], [0,0.53,-0.82], 0.055, frameMat);
bar(bike, [0,0.78,0.05], [0,1.25,0.42], 0.05, frameMat);
bar(bike, [0,1.25,0.42], [0,1.12,-0.53], 0.05, frameMat);
// Ön maşa: alt bacaklar tekerle birlikte döner, parlak iç borular sıkışma kadar içeri kayar.
const forkLowerLegs = new THREE.Group();
frontSteeringPivot.add(forkLowerLegs);
for (const side of [-1, 1]) {
  bar(forkLowerLegs, [side*.09,.015,.015], [side*.09,.36,.19], .052, forkOuterMat);
  const axleCap = new THREE.Mesh(new THREE.CylinderGeometry(.058,.058,.025,12),metalMat);
  axleCap.rotation.z=Math.PI/2; axleCap.position.set(side*.09,.015,.015); forkLowerLegs.add(axleCap);
}
const forkStanchions = new THREE.Group();
frontSteeringPivot.add(forkStanchions);
for (const side of [-1, 1]) {
  bar(forkStanchions, [side*.09,.25,.16], [side*.09,.59,.29], .027, metalMat);
}
bar(bike, [0,1.12,-0.53], [0,1.48,-0.72], 0.045, metalMat);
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
const helmetVisorMat=new THREE.MeshStandardMaterial({color:0x171b20,metalness:.22,roughness:.25});
const helmetAccentMat=new THREE.MeshStandardMaterial({color:0xe32636,metalness:.18,roughness:.42});
const riderVisor=new THREE.Mesh(new THREE.BoxGeometry(.31,.055,.16),helmetVisorMat);riderVisor.position.set(0,2.19,-.36);riderVisor.rotation.x=-.12;rider.add(riderVisor);
const riderChinGuard=new THREE.Mesh(new THREE.TorusGeometry(.145,.035,6,16,Math.PI),helmetAccentMat);riderChinGuard.position.set(0,2.09,-.2);riderChinGuard.rotation.x=Math.PI/2;rider.add(riderChinGuard);
const helmetDisplay=new THREE.Group();scene.add(helmetDisplay);helmetDisplay.visible=false;helmetDisplay.position.set(0,1.05,0);
const helmetDisplayShellMat=new THREE.MeshStandardMaterial({color:0xd71920,roughness:.42,metalness:.12});const helmetDisplayAccentMat=new THREE.MeshStandardMaterial({color:0xf4f4f4,roughness:.5});const helmetDisplayVisorMat=new THREE.MeshStandardMaterial({color:0x171b20,metalness:.25,roughness:.22});
const displayShell=new THREE.Mesh(new THREE.SphereGeometry(.48,24,18),helmetDisplayShellMat);displayShell.scale.set(1,.78,1.12);helmetDisplay.add(displayShell);
const displayChin=new THREE.Mesh(new THREE.TorusGeometry(.34,.075,8,24,Math.PI*1.15),helmetDisplayAccentMat);displayChin.position.set(0,-.2,-.12);displayChin.rotation.x=Math.PI/2;helmetDisplay.add(displayChin);
const displayVisor=new THREE.Mesh(new THREE.BoxGeometry(.78,.12,.28),helmetDisplayVisorMat);displayVisor.position.set(0,.19,-.48);displayVisor.rotation.x=-.12;helmetDisplay.add(displayVisor);
for(const side of [-1,1]){const pod=new THREE.Mesh(new THREE.SphereGeometry(.11,12,10),helmetDisplayAccentMat);pod.position.set(side*.42,-.03,.03);helmetDisplay.add(pod);const vent=new THREE.Mesh(new THREE.BoxGeometry(.11,.035,.12),helmetDisplayVisorMat);vent.position.set(side*.19,.32,.02);helmetDisplay.add(vent);}
const displayStripe=new THREE.Mesh(new THREE.BoxGeometry(.12,.035,.72),helmetDisplayAccentMat);displayStripe.position.set(0,.39,.02);helmetDisplay.add(displayStripe);
// Kollar ve bacaklar aşağıda ayrı eklemlenmiş gruplar olarak oluşturulur;
 // sabit kopyalar eklenmez, böylece çift/bozuk uzuv görünümü oluşmaz.

// Animated drivetrain and articulated rider controls.
const crankRig=new THREE.Group();crankRig.position.set(0,.78,.05);bike.add(crankRig);
const crankDisk=new THREE.Mesh(new THREE.TorusGeometry(.17,.018,6,28),metalMat);crankDisk.rotation.y=Math.PI/2;crankRig.add(crankDisk);
for(const side of [-1,1]){bar(crankRig,[side*.02,0,0],[side*.02,side*.34,0],.024,metalMat);bar(crankRig,[side*.02,side*.34,-.12],[side*.02,side*.34,.12],.035,darkMat);}
const chainMat=new THREE.MeshStandardMaterial({color:0xc3c8c9,metalness:.75,roughness:.3});
const chainLinks=new THREE.Group();bike.add(chainLinks);
for(let i=0;i<30;i++){const t=i/29;const link=new THREE.Mesh(new THREE.BoxGeometry(.018,.018,.075),chainMat);link.position.set(-.145,.78,.08+t*.7);chainLinks.add(link);}
const steeringBar=new THREE.Group();steeringBar.position.set(0,1.48,-.72);bike.add(steeringBar);
bar(steeringBar,[-.43,0,0],[.43,0,0],.045,darkMat);
const rearCog=new THREE.Mesh(new THREE.TorusGeometry(.105,.012,5,24),chainMat);rearCog.position.set(-.14,.78,.78);rearCog.rotation.y=Math.PI/2;bike.add(rearCog);
const legL=new THREE.Group(),legR=new THREE.Group();rider.add(legL,legR);
legL.position.set(-.12,1.55,.23);legR.position.set(.12,1.55,.23);
bar(legL,[0,0,0],[-.10,-.63,.12],.085,darkMat);bar(legL,[-.10,-.63,.12],[-.08,-.79,-.15],.075,darkMat);
bar(legR,[0,0,0],[.10,-.63,.12],.085,darkMat);bar(legR,[.10,-.63,.12],[.08,-.79,-.15],.075,darkMat);
const armL=new THREE.Group(),armR=new THREE.Group();rider.add(armL,armR);
armL.position.set(-.12,1.88,.02);armR.position.set(.12,1.88,.02);
bar(armL,[0,0,0],[-.23,-.40,-.59],.075,jersey);bar(armL,[-.23,-.40,-.59],[-.10,-.42,-.70],.055,skinMat);
bar(armR,[0,0,0],[.23,-.40,-.59],.075,jersey);bar(armR,[.23,-.40,-.59],[.10,-.42,-.70],.055,skinMat);

// Bayi için ikinci model: çift süspansiyonlu downhill bisiklet.
// Ana sürüş bisikletinden bağımsız showroom kopyasıdır.
const downhillBike = bike.clone(true);
const downhillBaseChildCount=downhillBike.children.length;
downhillBike.position.set(0,0,0);
downhillBike.visible = false;
const downhillRider = downhillBike.children.find(child => child.type === 'Group' && child.children.some(part => part.geometry?.type === 'CapsuleGeometry'));
if (downhillRider) downhillRider.visible = false;
scene.add(downhillBike);
const dhFrameMat = new THREE.MeshStandardMaterial({color:0xe32636,metalness:.22,roughness:.48});
const dhMetalMat = new THREE.MeshStandardMaterial({color:0xc5cbd0,metalness:.78,roughness:.27});
const dhDarkMat = new THREE.MeshStandardMaterial({color:0x171a1d,roughness:.8});
// Güçlendirilmiş arka üçgen ve mafsallı bağlantı.
bar(downhillBike,[-.12,.78,.78],[-.12,.76,.30],.065,dhFrameMat);
bar(downhillBike,[.12,.78,.78],[.12,.76,.30],.065,dhFrameMat);
bar(downhillBike,[-.12,.76,.30],[0,1.12,-.53],.052,dhFrameMat);
bar(downhillBike,[.12,.76,.30],[0,1.12,-.53],.052,dhFrameMat);
bar(downhillBike,[-.14,.78,.78],[0,1.02,.18],.045,dhFrameMat);
bar(downhillBike,[.14,.78,.78],[0,1.02,.18],.045,dhFrameMat);
// Arka amortisör: gövde, parlak piston ve görünür helezon yayı.
bar(downhillBike,[0,1.03,.22],[0,1.27,.03],.095,shockBodyMat);
bar(downhillBike,[0,1.03,.22],[0,1.27,.03],.025,dhMetalMat);
const shockSpring=new THREE.Group();
const shockStart=new THREE.Vector3(0,1.04,.21),shockEnd=new THREE.Vector3(0,1.26,.04);
const shockAxis=new THREE.Vector3().subVectors(shockEnd,shockStart);
const springMesh=new THREE.Mesh(new THREE.TorusGeometry(.052,.012,6,10),shockSpringMat);
for(let i=0;i<8;i++){const ring=springMesh.clone();ring.position.copy(shockStart).addScaledVector(shockAxis,(i+.5)/8);ring.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),shockAxis.clone().normalize());shockSpring.add(ring);}
downhillBike.add(shockSpring);
// İki tarafta maşa bağlantı pivotları ve arka fren diski.
for(const side of [-1,1]){
 const pivot=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.045,16),dhMetalMat);pivot.rotation.x=Math.PI/2;pivot.position.set(side*.15,.78,.78);downhillBike.add(pivot);
 bar(downhillBike,[side*.13,.79,.76],[side*.13,1.02,.18],.035,dhMetalMat,8);
}
const rearDisc=new THREE.Mesh(new THREE.TorusGeometry(.19,.014,5,28),dhMetalMat);rearDisc.position.set(0,.53,.78);downhillBike.add(rearDisc);
const downhillRideExtras=new THREE.Group();
downhillBike.children.slice(downhillBaseChildCount).forEach(child=>downhillRideExtras.add(child.clone(true)));
bike.add(downhillRideExtras);
const rideShockVisual=downhillRideExtras.children.find(child=>child.type==='Group'&&child.children.length===8)||null;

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
const profileKey='downhill-rider-profile-v1';
let savedProfile={};
try { savedProfile=JSON.parse(localStorage.getItem(profileKey)||'{}')||{}; } catch(error) { savedProfile={}; }
let playerCash=Number.isFinite(savedProfile.cash)?Math.max(0,savedProfile.cash):30000;
let bikeOwned=!!savedProfile.bikeOwned,downhillOwned=!!savedProfile.downhillOwned;
let bikeColor=savedProfile.bikeColor||'#d8f044';
let activeBikeType=savedProfile.activeBikeType==='downhill'&&downhillOwned?'downhill':'magma';
downhillRideExtras.visible=activeBikeType==='downhill';
frameMat.color.set(bikeColor);
let careerStats={distance:Math.max(0,savedProfile.distance||0),jumps:Math.max(0,savedProfile.jumps||0),tricks:Math.max(0,savedProfile.tricks||0)};
const suspensionCatalog=[
{id:'stock',name:'Factory Trail 140',brand:'OEM TRAIL',price:0,travel:140,spring:92,damping:15,rearSpring:58,rearDamping:10,color:'#30363b',accent:'#d8f044',desc:'Dengeli başlangıç seti'},
{id:'boxxer',name:'Boxxer DH 200',brand:'ROCKSHOX STYLE',price:12500,travel:200,spring:118,damping:19,rearSpring:76,rearDamping:13,color:'#d71920',accent:'#f4f4f4',desc:'Yüksek hızda stabil iniş'},
{id:'fox40',name:'40 Factory Grip X2',brand:'FOX STYLE',price:16800,travel:203,spring:132,damping:22,rearSpring:82,rearDamping:15,color:'#f07822',accent:'#171c20',desc:'Hassas viraj ve sert iniş'},
{id:'dh38',name:'DH38 Race',brand:'ÖHLINS STYLE',price:21900,travel:200,spring:145,damping:25,rearSpring:91,rearDamping:17,color:'#f0c419',accent:'#171c20',desc:'Yarış sertliği ve kontrol'},
{id:'bom58',name:'Bomber 58 Coil',brand:'MARZOCCHI STYLE',price:9900,travel:200,spring:105,damping:17,rearSpring:67,rearDamping:11,color:'#e32636',accent:'#f4f4f4',desc:'Yumuşak ve konforlu yay'},
{id:'dorado',name:'Dorado Expert',brand:'MANITOU STYLE',price:18400,travel:203,spring:126,damping:20,rearSpring:86,rearDamping:14,color:'#20252a',accent:'#f0c419',desc:'Düşük ağırlık, hızlı tepki'},
{id:'onyx',name:'Onyx 38 D1',brand:'DVO STYLE',price:15700,travel:200,spring:112,damping:23,rearSpring:79,rearDamping:16,color:'#168b45',accent:'#111111',desc:'Teknik parkurda tutuş'},
{id:'rux',name:'RUX 38 EQ',brand:'SR SUNTOUR STYLE',price:8700,travel:200,spring:98,damping:16,rearSpring:63,rearDamping:10,color:'#1676d2',accent:'#f4f4f4',desc:'Bütçe dostu uzun hareket'},
{id:'era',name:'ERA V2 Coil',brand:'EXT STYLE',price:24600,travel:203,spring:154,damping:27,rearSpring:98,rearDamping:19,color:'#292d31',accent:'#e32636',desc:'Maksimum darbe sönümleme'},
{id:'helm',name:'Helm MKII DH',brand:'CANE CREEK STYLE',price:19200,travel:200,spring:138,damping:21,rearSpring:88,rearDamping:15,color:'#b7bdc2',accent:'#d71920',desc:'Ayarlanabilir yarış tepkisi'}
];
const helmetCatalog=[
{id:'summit',name:'Summit Full-Face',brand:'DOWNHILL',price:2800,color:'#d71920',accent:'#f4f4f4',visor:'#171b20',shape:0},
{id:'gravity',name:'Gravity Carbon',brand:'FREERIDE',price:5900,color:'#171c20',accent:'#e32636',visor:'#111820',shape:1},
{id:'aero',name:'Aero DH Pro',brand:'RACE',price:7400,color:'#f4f4f4',accent:'#d71920',visor:'#222831',shape:2},
{id:'venom',name:'Venom Enduro',brand:'ENDURO',price:6800,color:'#168b45',accent:'#f0c419',visor:'#101416',shape:3},
{id:'storm',name:'Storm Freeride',brand:'FREERIDE',price:4200,color:'#1676d2',accent:'#f4f4f4',visor:'#171c20',shape:4},
{id:'carbonx',name:'Carbon X Factory',brand:'RACE',price:9200,color:'#24292d',accent:'#f0c419',visor:'#101416',shape:5},
{id:'inferno',name:'Inferno DH',brand:'DOWNHILL',price:3600,color:'#ff7a18',accent:'#171c20',visor:'#20252a',shape:6},
{id:'stealth',name:'Stealth Matte',brand:'FREERIDE',price:5100,color:'#111111',accent:'#7b3fb5',visor:'#0a0d10',shape:7},
{id:'ice',name:'Icebreaker Pro',brand:'RACE',price:8100,color:'#b9dce8',accent:'#1676d2',visor:'#171c20',shape:8},
{id:'riot',name:'Riot Park Edition',brand:'PARK',price:3300,color:'#7b3fb5',accent:'#f4f4f4',visor:'#171c20',shape:9}
];
let ownedSuspensions=Array.isArray(savedProfile.ownedSuspensions)?savedProfile.ownedSuspensions:['stock'];if(!ownedSuspensions.includes('stock'))ownedSuspensions.unshift('stock');
let activeSuspension=savedProfile.activeSuspension||'stock';if(!ownedSuspensions.includes(activeSuspension))activeSuspension='stock';
let ownedHelmets=Array.isArray(savedProfile.ownedHelmets)?savedProfile.ownedHelmets:['summit'];if(!ownedHelmets.includes('summit'))ownedHelmets.unshift('summit');
let activeHelmet=savedProfile.activeHelmet||'summit';if(!ownedHelmets.includes(activeHelmet))activeHelmet='summit';
let selectedSuspension=activeSuspension,selectedHelmet=activeHelmet,selectedDealerTab='bikes';
function saveProfile(){
 try { localStorage.setItem(profileKey,JSON.stringify({cash:playerCash,bikeOwned,downhillOwned,bikeColor,activeBikeType,ownedSuspensions,activeSuspension,ownedHelmets,activeHelmet,...careerStats})); } catch(error) {}
 document.querySelectorAll('.cash-value').forEach(el=>el.textContent=playerCash.toLocaleString('tr-TR')+' ₺');
 const c=document.querySelector('#career-cash');if(c)c.textContent=playerCash.toLocaleString('tr-TR')+' ₺';
 const gc=document.querySelector('#garage-cash');if(gc)gc.textContent=playerCash.toLocaleString('tr-TR')+' ₺';
 const d=document.querySelector('#career-distance');if(d)d.textContent=(careerStats.distance/1000).toFixed(2)+' km';
 const j=document.querySelector('#career-jumps');if(j)j.textContent=careerStats.jumps;
 const t=document.querySelector('#career-tricks');if(t)t.textContent=careerStats.tricks;
}
function addCash(amount,reason){
 const reward=Math.max(0,Math.round(amount));if(!reward)return;
 playerCash+=reward;saveProfile();
 const toast=document.querySelector('#reward-toast');
 if(toast){toast.textContent='+'+reward.toLocaleString('tr-TR')+' ₺ • '+reason;toast.classList.remove('show');void toast.offsetWidth;toast.classList.add('show');}
}
saveProfile();
let selectedDealerBike = 'magma';
let showroomMode = false;
let dragStartX = 0;
const turntable = document.querySelector('.turntable');
const swatchColors = ['#168b45','#d71920','#f4f4f4','#111111','#1676d2','#f0c419','#ff7a18','#7b3fb5','#ef78ad','#777777'];
const swatchMaterials = swatchColors.map(color => new THREE.Color(color));
const swatchWrap = document.querySelector('#color-swatches');
swatchColors.forEach((color,index)=>{const swatch=document.createElement('button');swatch.className='color-swatch'+(index===0?' selected':'');swatch.style.background=color;swatch.setAttribute('aria-label','Bisiklet rengi '+(index+1));swatch.addEventListener('click',()=>{document.querySelectorAll('.color-swatch').forEach(x=>x.classList.remove('selected'));swatch.classList.add('selected');frameMat.color.copy(swatchMaterials[index]);});swatchWrap.appendChild(swatch);});
turntable.addEventListener('pointerdown',event=>{dragStartX=event.clientX;turntable.setPointerCapture(event.pointerId);});
turntable.addEventListener('pointermove',event=>{if(event.buttons===1){const delta=event.clientX-dragStartX;bike.rotation.y+=delta*0.012;downhillBike.rotation.y+=delta*0.012;dragStartX=event.clientX;}});
function updateDealerSelection(){
 const magma=selectedDealerBike==='magma';
 document.querySelector('#dealer-bike-catalog').classList.toggle('hidden',selectedDealerTab!=='bikes');document.querySelector('#dealer-helmet-catalog').classList.toggle('hidden',selectedDealerTab!=='helmets');document.querySelectorAll('[data-dealer-tab]').forEach(x=>x.classList.toggle('selected',x.dataset.dealerTab===selectedDealerTab));document.querySelector('.showroom-title').classList.toggle('hidden',selectedDealerTab==='helmets');document.querySelector('.turntable').classList.toggle('hidden',selectedDealerTab==='helmets');document.querySelector('.bike-purchase').classList.toggle('hidden',selectedDealerTab==='helmets');document.querySelector('#color-picker').classList.toggle('hidden',selectedDealerTab==='helmets');document.querySelector('#helmet-purchase-panel').classList.toggle('hidden',selectedDealerTab!=='helmets');helmetDisplay.visible=selectedDealerTab==='helmets';if(selectedDealerTab==='helmets'){bike.visible=false;downhillBike.visible=false;return;}bike.visible=magma;downhillBike.visible=!magma;
 document.querySelector('#bianchi-card').classList.toggle('selected',magma);
 document.querySelector('#downhill-card').classList.toggle('selected',!magma);
 document.querySelector('#dealer-model-name').innerHTML=(magma?'BIANCHI <span>MAGMA</span>':'DOWNHILL <span>PRO</span>')+'<small id="dealer-model-spec"></small>';
 document.querySelector('#dealer-model-spec').textContent=magma?'HARDTAIL • FRONT SUSPENSION':'DOWNHILL • FRONT + REAR SUSPENSION';
 document.querySelector('#dealer-price').textContent=magma?'20.000 ₺':'45.000 ₺';
 const buy=document.querySelector('#buy-bike');const owned=magma?bikeOwned:downhillOwned;
 buy.textContent=owned?'SATIN ALINDI':'SATIN AL';buy.disabled=owned;
 document.querySelector('#purchase-message').textContent=magma?'BIANCHI MAGMA • 2026':'FULL SUSPENSION DOWNHILL • 2026';
 document.querySelector('#color-picker').style.display=magma?'block':'none';
}
document.querySelector('#bianchi-card').addEventListener('click',()=>{selectedDealerBike='magma';updateDealerSelection();});
document.querySelector('#downhill-card').addEventListener('click',()=>{selectedDealerBike='downhill';updateDealerSelection();});
document.querySelectorAll('[data-dealer-tab]').forEach(x=>x.addEventListener('click',()=>{selectedDealerTab=x.dataset.dealerTab;updateDealerSelection();if(selectedDealerTab==='helmets')updateHelmetDealer();}));
function renderDealerHelmetCards(){const grid=document.querySelector('#helmet-catalog-grid');grid.innerHTML='';helmetCatalog.forEach(item=>{const card=document.createElement('button');card.className='helmet-card';card.dataset.helmet=item.id;card.innerHTML='<span class="helmet-dot" style="--helmet-color:'+item.color+';--helmet-accent:'+item.accent+'"></span><b>'+item.name+'</b><small>'+item.brand+'</small><strong>'+item.price.toLocaleString('tr-TR')+' ₺</strong>';card.addEventListener('click',()=>{selectedHelmet=item.id;updateHelmetDealer();});grid.appendChild(card);});}
function updateHelmetDealer(){const item=helmetCatalog.find(x=>x.id===selectedHelmet)||helmetCatalog[0];applyHelmet(item.id);document.querySelector('#dealer-helmet-name').textContent=item.name.toUpperCase();document.querySelector('#dealer-helmet-brand').textContent=item.brand+' • FULL FACE';document.querySelector('#dealer-helmet-price').textContent=item.price.toLocaleString('tr-TR')+' ₺';const buy=document.querySelector('#buy-helmet'),owned=ownedHelmets.includes(item.id);buy.textContent=owned?'SATIN ALINDI':'SATIN AL';buy.disabled=owned;document.querySelectorAll('.helmet-card').forEach(x=>x.classList.toggle('selected',x.dataset.helmet===item.id));}
renderDealerHelmetCards();document.querySelector('#buy-helmet').addEventListener('click',()=>{const item=helmetCatalog.find(x=>x.id===selectedHelmet);if(ownedHelmets.includes(item.id)){document.querySelector('#purchase-message').textContent='BU KASK ZATEN KOLEKSİYONUNDA';return;}if(playerCash<item.price){document.querySelector('#purchase-message').textContent='YETERLİ PARAN YOK';return;}playerCash-=item.price;ownedHelmets.push(item.id);saveProfile();updateHelmetDealer();document.querySelector('#purchase-message').textContent=item.name.toUpperCase()+' GARAJINA EKLENDİ';});
document.querySelector('#buy-bike').addEventListener('click',()=>{
 const magma=selectedDealerBike==='magma',price=magma?20000:45000;
 const owned=magma?bikeOwned:downhillOwned;
 const message=document.querySelector('#purchase-message'),buy=document.querySelector('#buy-bike');
 if(owned){message.textContent='BU BİSİKLET ZATEN GARAJINDA';return;}
 if(playerCash<price){message.textContent='YETERLİ PARAN YOK';return;}
 playerCash-=price;if(magma)bikeOwned=true;else downhillOwned=true;
 saveProfile();buy.textContent='SATIN ALINDI';buy.disabled=true;
 message.textContent=(magma?'BIANCHI MAGMA':'DOWNHILL BİSİKLET')+' GARAJINA EKLENDİ';
});
function applySuspension(id){
 const item=suspensionCatalog.find(x=>x.id===id)||suspensionCatalog[0];
 forkOuterMat.color.set(item.color);shockBodyMat.color.set(item.color);shockSpringMat.color.set(item.accent);
 forkSpring=item.spring;forkDamping=item.damping;rearSpring=activeBikeType==='downhill'?item.rearSpring:180;rearDamping=activeBikeType==='downhill'?item.rearDamping:25;
 forkTravel=item.travel/1000*1.2;forkCompression=0;forkVelocity=0;rearBodyCompression=0;rearBodyVelocity=0;
 if(rideShockVisual){rideShockVisual.scale.y=1;rideShockVisual.position.y=0;}
 if(typeof saveProfile==='function')saveProfile();
}
function updateGarageSuspensions(){const wrap=document.querySelector('#garage-suspensions');wrap.innerHTML='';suspensionCatalog.forEach(item=>{const owned=ownedSuspensions.includes(item.id),card=document.createElement('button');card.type='button';card.className='upgrade-option'+(selectedSuspension===item.id?' selected':'');card.innerHTML='<span class="upgrade-swatch" style="--upgrade-color:'+item.color+';--upgrade-accent:'+item.accent+'"></span><span class="upgrade-copy"><b>'+item.name+'</b><small>'+item.brand+' • '+item.travel+' MM</small><em>'+item.desc+'</em></span><strong>'+(owned?'SAHİP':item.price.toLocaleString('tr-TR')+' ₺')+'</strong>';card.addEventListener('click',()=>{selectedSuspension=item.id;updateGarageSuspensions();document.querySelector('#garage-upgrade-action').textContent=owned?'BU SETİ TAK':item.price.toLocaleString('tr-TR')+' ₺ • SATIN AL';document.querySelector('#garage-upgrade-note').textContent=item.desc+' • Ön maşa'+(activeBikeType==='downhill'?' + arka amortisör':' (hardtail: yalnız ön)');});wrap.appendChild(card);});document.querySelector('#garage-suspension-active').textContent=suspensionCatalog.find(x=>x.id===activeSuspension).name;document.querySelector('#garage-upgrade-action').textContent=ownedSuspensions.includes(selectedSuspension)?'BU SETİ TAK':suspensionCatalog.find(x=>x.id===selectedSuspension).price.toLocaleString('tr-TR')+' ₺ • SATIN AL';}
function updateGarageHelmets(){const wrap=document.querySelector('#garage-helmets');wrap.innerHTML='';helmetCatalog.forEach(item=>{const owned=ownedHelmets.includes(item.id),card=document.createElement('button');card.type='button';card.className='upgrade-option'+(selectedHelmet===item.id?' selected':'');card.innerHTML='<span class="helmet-mini" style="--helmet-color:'+item.color+';--helmet-accent:'+item.accent+'"></span><span class="upgrade-copy"><b>'+item.name+'</b><small>'+item.brand+' • FULL FACE</small></span><strong>'+(owned?(activeHelmet===item.id?'TAKILI':'SAHİP'):item.price.toLocaleString('tr-TR')+' ₺')+'</strong>';card.addEventListener('click',()=>{selectedHelmet=item.id;updateGarageHelmets();document.querySelector('#garage-helmet-note').textContent=item.name+' • DOWNHILL / FREERIDE';});wrap.appendChild(card);});document.querySelector('#garage-helmet-action').textContent=ownedHelmets.includes(selectedHelmet)?'KASKI TAK':helmetCatalog.find(x=>x.id===selectedHelmet).price.toLocaleString('tr-TR')+' ₺ • SATIN AL';}
document.querySelector('#garage-upgrade-action').addEventListener('click',()=>{const item=suspensionCatalog.find(x=>x.id===selectedSuspension);if(!ownedSuspensions.includes(item.id)){if(playerCash<item.price){document.querySelector('#garage-upgrade-note').textContent='YETERLİ PARAN YOK';return;}playerCash-=item.price;ownedSuspensions.push(item.id);}activeSuspension=item.id;applySuspension(item.id);saveProfile();updateGarageSuspensions();document.querySelector('#garage-upgrade-note').textContent=item.name+' BİSİKLETE TAKILDI • '+item.travel+' MM';});
document.querySelector('#garage-helmet-action').addEventListener('click',()=>{const item=helmetCatalog.find(x=>x.id===selectedHelmet);if(!ownedHelmets.includes(item.id)){if(playerCash<item.price){document.querySelector('#garage-helmet-note').textContent='YETERLİ PARAN YOK';return;}playerCash-=item.price;ownedHelmets.push(item.id);}activeHelmet=item.id;applyHelmet(item.id);saveProfile();updateGarageHelmets();document.querySelector('#garage-helmet-note').textContent=item.name+' TAKILDI';});
function applyHelmet(id){const item=helmetCatalog.find(x=>x.id===id)||helmetCatalog[0];helmetMat.color.set(item.color);helmetAccentMat.color.set(item.accent);helmetVisorMat.color.set(item.visor);helmet.scale.set(1+(item.shape%3)*.025,.72+(item.shape%2)*.035,1.1+(item.shape%4)*.018);helmet.rotation.z=((item.shape%5)-2)*.025;helmetDisplayShellMat.color.set(item.color);helmetDisplayAccentMat.color.set(item.accent);helmetDisplayVisorMat.color.set(item.visor);helmetDisplay.scale.setScalar(2.15+(item.shape%3)*.08);}
function returnToMainMenu(){
 document.querySelector('#career-screen').classList.add('hidden');
 if(document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();
 parkMode=false;mountainMode=false;streetMode=false;menuMode=true;showroomMode=false;firstPersonCamera=false;ground.visible=true;
 hud.classList.add('hidden');modeSelect.classList.add('hidden');dealerScreen.classList.add('hidden');document.querySelector('#garage-screen').classList.add('hidden');
 menu.style.display='block';notice.textContent='';
 bike.position.set(0,0,0);bike.rotation.set(0,0,0);bike.visible=true;
 downhillBike.position.set(0,0,0);downhillBike.rotation.set(0,0,0);downhillBike.visible=false;
 scene.background=new THREE.Color(0x168bd0);ground.material.color.set(0x168bd0);
 camera.position.set(4.2,2.8,7.8);camera.lookAt(-1.15,1.05,0);
}
document.querySelector('#return-menu').addEventListener('click',returnToMainMenu);
document.querySelector('#return-menu-game').addEventListener('click',returnToMainMenu);
document.querySelector('#dealer-back').addEventListener('click',()=>{dealerScreen.classList.add('hidden');helmetDisplay.visible=false;menu.style.display='block';showroomMode=false;bike.rotation.y=0;downhillBike.rotation.y=0;camera.position.set(4.2,2.8,7.8);camera.lookAt(-1.15,1.05,0);});
function openGarage(){
 menu.style.display='none';dealerScreen.classList.add('hidden');document.querySelector('#career-screen').classList.add('hidden');
 document.querySelector('#garage-screen').classList.remove('hidden');showroomMode=true;menuMode=true;rider.visible=false;selectedDealerBike=activeBikeType;
 bike.position.set(0,0,0);downhillBike.position.set(0,0,0);bike.rotation.set(0,0,0);downhillBike.rotation.set(0,0,0);
 scene.background=new THREE.Color(0x33383c);ground.material.color.set(0x41474b);
 camera.position.set(5.1,3.4,7.2);camera.lookAt(0,1,0);updateGarageSelection();saveProfile();
 document.querySelectorAll('#garage-colors button').forEach(x=>x.classList.toggle('selected',x.dataset.bikeColor===bikeColor));
}
function updateGarageSelection(){
 const down=selectedDealerBike==='downhill';
 bike.visible=!down;downhillBike.visible=down;
 document.querySelector('#garage-magma').classList.toggle('selected',!down);
 document.querySelector('#garage-downhill').classList.toggle('selected',down);
 document.querySelector('#garage-magma-status').textContent=activeBikeType==='magma'?'AKTİF':'SAHİP';
 document.querySelector('#garage-downhill-status').textContent=downhillOwned?(activeBikeType==='downhill'?'AKTİF':'SAHİP'):'KİLİTLİ';
 document.querySelector('#garage-model-type').textContent=down?'DOWNHILL / FULL SUSPENSION':'HARDTAIL / TRAIL';
 document.querySelector('#garage-model-name').innerHTML=down?'DOWNHILL <b>PRO</b>':'BIANCHI <b>MAGMA</b>';
 document.querySelector('#garage-model-desc').textContent=down?'Agresif inişler ve büyük atlayışlar için.':'Her gün sürüş ve akıcı parkurlar için.';
 document.querySelector('#garage-suspension').textContent=down?'ÖN + ARKA':'ÖN';
 document.querySelector('#garage-usage').textContent=down?'DOWNHILL':'TRAIL';
 document.querySelector('#garage-frame').textContent=down?'GÜÇLENDİRİLMİŞ':'ALÜMİNYUM';
 document.querySelector('#garage-select-bike').textContent=down&&!downhillOwned?'BAYİDEN SATIN AL':(activeBikeType===selectedDealerBike?'SEÇİLİ BİSİKLET':'BU BİSİKLETİ KULLAN');
 document.querySelector('#garage-message').textContent=down&&!downhillOwned?'Bu bisiklet henüz koleksiyonunda değil.':(activeBikeType===selectedDealerBike?'Bu bisiklet sürüşe hazır.':'Bu modeli aktif bisikletin yapabilirsin.');
 document.querySelector('#garage-cash').textContent=playerCash.toLocaleString('tr-TR')+' ₺';
}
const garageShowcase=document.querySelector('.garage-showcase');
let garageDragX=0;
garageShowcase.addEventListener('pointerdown',event=>{garageDragX=event.clientX;garageShowcase.setPointerCapture(event.pointerId);});
garageShowcase.addEventListener('pointermove',event=>{if(event.buttons!==1)return;const dx=event.clientX-garageDragX;bike.rotation.y+=dx*.012;downhillBike.rotation.y+=dx*.012;garageDragX=event.clientX;});
document.querySelector('#garage-back').addEventListener('click',returnToMainMenu);
document.querySelector('#garage-dealer-link').addEventListener('click',()=>{document.querySelector('#garage-screen').classList.add('hidden');dealerScreen.classList.remove('hidden');showroomMode=true;selectedDealerTab='bikes';helmetDisplay.visible=false;selectedDealerBike='magma';updateDealerSelection();camera.position.set(5.1,3.4,7.2);camera.lookAt(0,1,0);});
document.querySelector('#garage-magma').addEventListener('click',()=>{selectedDealerBike='magma';updateGarageSelection();});
document.querySelector('#garage-downhill').addEventListener('click',()=>{selectedDealerBike='downhill';updateGarageSelection();});
document.querySelector('#garage-select-bike').addEventListener('click',()=>{if(selectedDealerBike==='downhill'&&!downhillOwned){document.querySelector('#garage-screen').classList.add('hidden');dealerScreen.classList.remove('hidden');selectedDealerBike='downhill';updateDealerSelection();return;}activeBikeType=selectedDealerBike;downhillRideExtras.visible=activeBikeType==='downhill';applySuspension(activeSuspension);saveProfile();updateGarageSelection();document.querySelector('#garage-message').textContent='AKTİF BİSİKLETİN KAYDEDİLDİ.';});
document.querySelectorAll('#garage-colors [data-bike-color]').forEach(button=>button.addEventListener('click',()=>{bikeColor=button.dataset.bikeColor;frameMat.color.set(bikeColor);document.querySelectorAll('#garage-colors button').forEach(x=>x.classList.toggle('selected',x===button));saveProfile();}));
updateGarageSuspensions();updateGarageHelmets();

document.querySelector('#career-back').addEventListener('click',()=>{document.querySelector('#career-screen').classList.add('hidden');menu.style.display='block';});
document.querySelector('#career-open').addEventListener('click',()=>{menu.style.display='none';document.querySelector('#career-screen').classList.remove('hidden');saveProfile();});
document.querySelectorAll('.menu-button').forEach((button) => {
  button.addEventListener('click', () => {
    const action = button.dataset.action;
    if (action === 'dealer') {
      document.querySelector('#career-screen').classList.add('hidden');menu.style.display='none';dealerScreen.classList.remove('hidden');showroomMode=true;rider.visible=false;selectedDealerTab='bikes';helmetDisplay.visible=false;
      bike.position.set(0,0,0);bike.rotation.set(0,0,0);downhillBike.position.set(0,0,0);downhillBike.rotation.set(0,0,0);selectedDealerBike='magma';updateDealerSelection();scene.background=new THREE.Color(0x24272b);ground.material.color.set(0x34383c);
      camera.position.set(5.1,3.4,7.2);camera.lookAt(0,1.0,0);return;
    }
    if(action==='garage'){openGarage();return;}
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
const mountainList = document.querySelector('#mountain-list');
const streetList = document.querySelector('#street-list');

document.querySelectorAll('.mode-title').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.mode-title').forEach((item) => item.classList.remove('selected'));
    button.classList.add('selected');
    parkList.classList.toggle('hidden', button.dataset.mode !== 'parkour');
    mountainList.classList.toggle('hidden', button.dataset.mode !== 'mountain');
    streetList.classList.toggle('hidden', button.dataset.mode !== 'street');
    document.querySelector('#mode-hint').textContent = button.dataset.mode==='mountain'?'MOUNTAIN • BİR DAĞ ROTASI SEÇ':button.textContent + ' MODU SEÇİLDİ';
  });
});

document.querySelector('#urban-one').addEventListener('click',startStreetRoute);
document.querySelectorAll('[data-mountain-route]').forEach(button=>button.addEventListener('click',()=>startMountainRoute(button.dataset.mountainRoute)));
document.querySelector('#park-one').addEventListener('click', () => {
  try {
    buildBikePark();
    mountainMode=false;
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
    rewardedHundredMeters=0;airtimeSeconds=0;currentJumpRotation=0;wasAirborne=false;airRotation=0;
    camera.position.set(4.5, 4.2, 17.5);
    camera.lookAt(0, 1, 0);
    document.querySelector('#status').textContent = 'PARK 1 • W/A/S/D • Q/E: TAKLA • FARE: KAMERA';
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
// Lightweight gameplay collision proxies shared by both rideable maps.
const rideColliders=[];
function addRideCollider(x,z,radius,kind='solid'){rideColliders.push({x,z,radius,kind});}
let mountainMode=false;
let mountainBuilt=false;
let mountainTerrain=null;
const mountainMainPath=[[-2,28],[-1,8],[3,-12],[1,-34],[5,-56],[2,-78],[-3,-100],[-5,-124],[-1,-148],[4,-172],[2,-196],[0,-224],[-4,-252]];
const mountainBranches=[
 {name:'TECHNİK 1',points:[[2,-72],[12,-78],[23,-91],[29,-108]],difficulty:'ZOR'},
 {name:'TECHNİK 2',points:[[-3,-139],[-14,-145],[-25,-160],[-31,-180]],difficulty:'ÇOK ZOR'},
 {name:'CHARLIE BIKE PARK',points:[[3,-202],[14,-207],[27,-220],[34,-239]],difficulty:'PRO'},
];
scene.add(parkObjects);

function addParkBox(x,y,z,sx,sy,sz,color,materialOptions={}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),new THREE.MeshStandardMaterial({color,roughness:0.94,...materialOptions}));
  mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parkObjects.add(mesh);
  // Ignore large ground/platform slabs; register actual ride-height obstacles.
  if(sx<35&&sz<35&&sy>.28)addRideCollider(x,z,Math.max(.48,Math.hypot(sx,sz)*.34));
  return mesh;
}
function addParkRamp(x,z,width,height,length) {
  // Kırmızı, yükseltilmiş metal ızgara rampa: yan kirişler, enine
  // kaydırmaz ızgara çıtaları, taşıyıcı ayaklar ve çapraz destekler.
  const redMetal = new THREE.MeshStandardMaterial({color:0x9f171b,metalness:.48,roughness:.52});
  const redEdge = new THREE.MeshStandardMaterial({color:0x6f1014,metalness:.38,roughness:.62});
  const gridMetal = new THREE.MeshStandardMaterial({color:0xb72b2b,metalness:.35,roughness:.68});
  const profile = (t) => {
    if (t < .78) {
      const u=t/.78;
      return height*(u*u*(3-2*u));
    }
    const u=(t-.78)/.22;
    return height*(1-u*u*(3-2*u));
  };
  const surfaceY=(t)=>profile(t);
  const surfaceZ=(t)=>z-t*length;
  // İki kalın yan şase kirişi boyunca eğimli taşıyıcılar.
  for(const side of [-1,1]) {
    const railPoints=[];
    for(let i=0;i<=12;i++){const t=i/12;railPoints.push(new THREE.Vector3(x+side*(width/2-.12),surfaceY(t)+.02,surfaceZ(t)));}
    const railGeo=new THREE.BufferGeometry().setFromPoints(railPoints);
    parkObjects.add(new THREE.Line(railGeo,new THREE.LineBasicMaterial({color:0x651014})));
    for(let i=0;i<12;i++){
      const a=railPoints[i],b=railPoints[i+1];
      bar(parkObjects,a.toArray(),b.toArray(),.075,redMetal,8);
    }
  }
  // Enine metal ızgara basamakları; aralarında boşluk kalır, asfalt/toprak
  // gibi dolu bir yüzey oluşturmaz.
  for(let i=0;i<=30;i++){
    const t=i/30, y=surfaceY(t)+.035, zz=surfaceZ(t);
    bar(parkObjects,[x-width/2+.12,y,zz],[x+width/2-.12,y,zz],.035,gridMetal,6);
  }
  // Izgaranın altında uzunlamasına ince taşıyıcı lama ve ara kayıtlar.
  for(const side of [-.32,0,.32]){
    const pts=[];
    for(let i=0;i<=12;i++){const t=i/12;pts.push(new THREE.Vector3(x+side*width,surfaceY(t)-.035,surfaceZ(t)));}
    parkObjects.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0x771216})));
  }
  // Yüksek uçtan alçak uca kadar ayaklar; zemine basan taban plakaları.
  for(const t of [.16,.39,.62,.84]){
    const yy=surfaceY(t), zz=surfaceZ(t);
    const legHeight=Math.max(.18,yy-.08);
    for(const side of [-1,1]){
      const px=x+side*(width/2-.22);
      bar(parkObjects,[px,.04,zz],[px,yy-.02,zz],.065,redMetal,8);
      const foot=addParkBox(px,.045,zz,.38,.09,.42,0x4a4d50,{metalness:.45,roughness:.6});
      foot.rotation.y=0;
    }
    // Ayak çiftleri arasındaki çapraz X destekleri.
    const nextT=Math.min(1,t+.14), nextZ=surfaceZ(nextT);
    const nextY=Math.max(.08,surfaceY(nextT));
    for(const side of [-1,1]){
      const px=x+side*(width/2-.22);
      bar(parkObjects,[px,.12,zz],[px,nextY-.08,nextZ],.035,redEdge,6);
      bar(parkObjects,[px,nextY-.08,zz],[px,.12,nextZ],.035,redEdge,6);
    }
  }
  // Alt girişte kırmızı dolu sac dudak, referans fotoğraftaki gibi.
  const lip=addParkBox(x,.09,z-length+.34,width,.16,.72,0xb3262b,{metalness:.28,roughness:.72});
  lip.rotation.x=-.06;
  parkRamps.push({x,z,width,length,height,profile,launched:false});
}
function addBerm(x,z,radius,angle=0) {
  const geo=new THREE.TorusGeometry(radius,1.1,8,40,Math.PI*0.9);
  const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:0x8a5733,roughness:1}));
  mesh.rotation.x=Math.PI/2;mesh.rotation.z=angle;mesh.position.set(x,.35,z);parkObjects.add(mesh);
}
function addTree(x,z,scale=1) {
  addRideCollider(x,z,.48*scale,'tree');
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
function addBikeParkTerrain(){
  // Parkur çevresine gerçek yükseklikli çim/toprak arazi; sürüş hattı düz bırakılır.
  const path=[[-1,18],[-1,2],[2,-16],[5,-35],[8,-55],[5,-76],[0,-96],[-5,-116],[-4,-137],[1,-157],[0,-180]];
  const cols=92,rows=112,width=230,depth=250,positions=[],uvs=[],colors=[],indices=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const x=-width/2+width*i/cols,z=35-depth*j/rows;
    let distance=1e6;
    for(let k=0;k<path.length-1;k++){
      const [ax,az]=path[k],[bx,bz]=path[k+1],dx=bx-ax,dz=bz-az;
      const t=THREE.MathUtils.clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1);
      distance=Math.min(distance,Math.hypot(x-(ax+t*dx),z-(az+t*dz)));
    }
    const fade=THREE.MathUtils.smoothstep(distance,7,23);
    const hills=(Math.sin(x*.055+z*.031)*1.35+Math.sin(z*.083-x*.047)*.7+Math.sin(x*.14+z*.11)*.22)*fade;
    const y=-.24+Math.max(-.35,hills);
    positions.push(x,y,z);uvs.push(i/cols*5,j/rows*6);
    const variation=(Math.sin(x*.17+z*.13)+Math.sin(z*.21-x*.09))*.025;
    colors.push(.25+variation,.37+variation,.19+variation*.6);
  }
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const a=j*(cols+1)+i,b=a+1,c=a+cols+1,d=c+1;
    indices.push(a,c,b,b,c,d);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  const maps=makeNoiseMaps();maps.map.colorSpace=THREE.SRGBColorSpace;
  const mat=new THREE.MeshStandardMaterial({color:0xffffff,map:maps.map,normalMap:maps.normalMap,normalScale:new THREE.Vector2(.3,.3),roughnessMap:maps.roughnessMap,roughness:.98,vertexColors:true});
  const terrain=new THREE.Mesh(geo,mat);terrain.receiveShadow=true;parkObjects.add(terrain);
}
function buildBikePark() {
  if(parkBuilt)return;
  parkBuilt=true;mountainBuilt=false;ground.visible=true;parkObjects.clear();parkRamps.length=0;rideColliders.length=0;
  scene.background=new THREE.Color(0x9fc9e3); ground.material.color.set(0x385b36);
  addBikeParkTerrain();
  addParkBox(0,-.8,-82,260,1.2,270,0x456b3c);
  const hillMat=new THREE.MeshStandardMaterial({color:0x527b45,roughness:1});
  for(let i=0;i<17;i++){
    const side=i%2?1:-1,z=18-i*12.2,x=side*(31+(i%3)*5);
    const hill=new THREE.Mesh(new THREE.SphereGeometry(1,16,10),hillMat);
    hill.scale.set(18+(i%4)*3,5+(i%3)*2,15+(i%3)*4);hill.position.set(x,1,z);parkObjects.add(hill);
  }
  const path=[[-1,18],[-1,2],[2,-16],[5,-35],[8,-55],[5,-76],[0,-96],[-5,-116],[-4,-137],[1,-157],[0,-180]];
  for(let i=0;i<path.length-1;i++){
    const [x1,z1]=path[i],[x2,z2]=path[i+1],dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz),angle=Math.atan2(dx,dz);
    for(const [offset,width,color] of [[0,15,0x9a6842],[-8,2,0x70523a],[8,2,0x70523a]]){
      const lane=addParkBox((x1+x2)/2+offset,.025,(z1+z2)/2,width,.12,len,color);lane.rotation.y=angle;
    }
  }
  addParkRamp(-1,1,12,1.5,10);
  addParkRamp(2,-23,12,2.2,12);
  addParkRamp(6,-48,13,3.2,15);
  addParkRamp(6,-72,12,2.0,12);
  addParkRamp(0,-101,13,3.8,17);
  addParkRamp(-5,-130,12,2.8,14);
  addParkRamp(0,-161,14,4.6,20);
  addBerm(18,-39,11,.25);addBerm(-18,-112,12,-.45);addBerm(17,-151,10,.4);
  for(let i=0;i<10;i++){
    const z=-10-i*16,side=i%2?1:-1;
    const roller=new THREE.Mesh(new THREE.SphereGeometry(1,16,10),new THREE.MeshStandardMaterial({color:0x875a39,roughness:1}));
    roller.scale.set(4.2,.85,2.5);roller.position.set(side*(8+(i%3)),.35,z);parkObjects.add(roller);
  }
  for(let i=0;i<5;i++)addParkBox(-13,.8,-31-i*2.1,1.35,1.55,2,0x765039);
  addParkBox(-13,1.55,-42,2.2,.25,13,0x9b714b);
  addParkBox(14,.65,-87,2.3,1.25,13,0x795033);addParkBox(14,1.35,-87,2.5,.18,13,0xb08a60);
  for(let z=-12;z>-178;z-=24){const rail=addParkBox(12,.95,z,.13,.13,8,0x343a3d,{metalness:.6});rail.rotation.y=-.12;}
  for(let z=20;z>-190;z-=7)for(const x of [-31,31]){
    addParkBox(x,1.05,z,.2,2.1,.2,0x493b2c);if(z%14===0)addParkBox(x,1.8,z,.22,.16,7,0x76583c);
  }
  addGraffitiWall(-20,-12,0,'SEND IT');addGraffitiWall(20,-65,Math.PI,'NO BRAKES');addGraffitiWall(-20,-145,0,'DOWNHILL');
  for(let i=0;i<64;i++){const z=20-i*3.25,side=i%2?1:-1,x=side*(34+(i%5)*3);addTree(x,z,.8+(i%4)*.16);}
  for(let i=0;i<34;i++){
    const side=i%2?1:-1,x=side*(12+(i%5)*3),z=12-Math.floor(i/2)*10.5;
    const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.8+(i%3)*.35,0),new THREE.MeshStandardMaterial({color:0x666960,roughness:1}));
    rock.position.set(x,.4,z);rock.scale.y=.7;parkObjects.add(rock);
  }
  addParkBox(0,3,22,19,.35,.45,0x25292d);addParkBox(-9,1.8,22,.25,3.6,.25,0x25292d);addParkBox(9,1.8,22,.25,3.6,.25,0x25292d);
  addParkBox(0,2,-190,18,.35,.4,0x25292d);
}

function mountainTrailDistance(x,z){
 const segments=[mountainMainPath,...mountainBranches.map(route=>route.points)];
 let best=1e9;
 for(const path of segments)for(let i=0;i<path.length-1;i++){
  const [ax,az]=path[i],[bx,bz]=path[i+1],dx=bx-ax,dz=bz-az;
  const t=THREE.MathUtils.clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1);
  best=Math.min(best,Math.hypot(x-(ax+t*dx),z-(az+t*dz)));
 }
 return best;
}
function mountainHeightAt(x,z){
 const distance=mountainTrailDistance(x,z);
 const carve=THREE.MathUtils.smoothstep(distance,4.5,13);
 const ridge=Math.max(0,1-Math.abs(x)/118)*(2.8+1.7*Math.sin(z*.026+1.2));
 const noise=(Math.sin(x*.105+z*.041)*.8+Math.sin(z*.087-x*.061)*.48+Math.sin(x*.24+z*.17)*.2);
 return (ridge+noise*1.15)*carve;
}
function makeNoiseMaps(){
 const size=256,canvas=document.createElement('canvas');canvas.width=canvas.height=size;
 const ctx=canvas.getContext('2d'),img=ctx.createImageData(size,size);
 const normalCanvas=document.createElement('canvas');normalCanvas.width=normalCanvas.height=size;
 const nctx=normalCanvas.getContext('2d'),normal=nctx.createImageData(size,size);
 const aoCanvas=document.createElement('canvas');aoCanvas.width=aoCanvas.height=size;
 const actx=aoCanvas.getContext('2d'),ao=actx.createImageData(size,size);
 const roughCanvas=document.createElement('canvas');roughCanvas.width=roughCanvas.height=size;
 const rctx=roughCanvas.getContext('2d'),rough= rctx.createImageData(size,size);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const n=(Math.sin(x*.19+Math.sin(y*.07)*3)+Math.sin(y*.23+x*.035)+Math.sin((x+y)*.51))*.5;
  const grain=(Math.sin(x*1.7+y*2.3)*.5+.5);
  const v=THREE.MathUtils.clamp(104+n*20+grain*18,45,160),p=(y*size+x)*4;
  img.data[p]=v*.94;img.data[p+1]=v*.84;img.data[p+2]=v*.68;img.data[p+3]=255;
  const nx=Math.sin(x*.12+y*.04)*.10,ny=Math.cos(y*.11-x*.05)*.12;
  normal.data[p]=128+nx*255;normal.data[p+1]=128+ny*255;normal.data[p+2]=250;normal.data[p+3]=255;
  const shade=THREE.MathUtils.clamp(190+Math.sin(x*.09+y*.11)*20+Math.sin(x*.31-y*.18)*12,125,225);
  ao.data[p]=ao.data[p+1]=ao.data[p+2]=shade;ao.data[p+3]=255;
  const rv=THREE.MathUtils.clamp(210+Math.sin(x*.2+y*.16)*30,145,250);
  rough.data[p]=rough.data[p+1]=rough.data[p+2]=rv;rough.data[p+3]=255;
 }
 ctx.putImageData(img,0,0);nctx.putImageData(normal,0,0);actx.putImageData(ao,0,0);rctx.putImageData(rough,0,0);
 const tex=canvas=>{const t=new THREE.CanvasTexture(canvas);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(5,7);t.colorSpace=THREE.NoColorSpace;t.anisotropy=2;return t;};
 return {map:tex(canvas),normalMap:tex(normalCanvas),aoMap:tex(aoCanvas),roughnessMap:tex(roughCanvas),displacementMap:tex(canvas)};
}
function addMountainTerrain(){
 const cols=88,rows=128,width=240,depth=320,positions=[],uvs=[],colors=[],indices=[];
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const x=-width/2+width*i/cols,z=40-depth*j/rows,y=mountainHeightAt(x,z);
  positions.push(x,y,z);uvs.push(i/cols*5,j/rows*7);
  const d=mountainTrailDistance(x,z),rock=THREE.MathUtils.clamp((Math.abs(x)/120)*.5+Math.sin(x*.04+z*.03)*.12,0,1);
  const ao=THREE.MathUtils.clamp(.76+Math.min(d,24)*.006+Math.sin(x*.1+z*.08)*.035,.68,.98);
  // Yamaçların tamamı çimenle kaplı; yalnızca sürüş hattının çevresi
  // toprak kalır. Uzak yamaçlarda yeşil renk doğal tonlarda değişir.
  const grassBlend=THREE.MathUtils.smoothstep(d,5.2,15.5);
  const grassNoise=Math.sin(x*.17+z*.11)*.018+Math.sin(x*.31-z*.19)*.012;
  const grassR=.105+rock*.035+grassNoise;
  const grassG=.245+rock*.035+grassNoise*1.4;
  const grassB=.075+rock*.018+grassNoise*.45;
  const dirtR=.34+rock*.13,dirtG=.30+rock*.08,dirtB=.19+rock*.05;
  colors.push(THREE.MathUtils.lerp(dirtR,grassR,grassBlend)*ao,
              THREE.MathUtils.lerp(dirtG,grassG,grassBlend)*ao,
              THREE.MathUtils.lerp(dirtB,grassB,grassBlend)*ao);
 }
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*(cols+1)+i,b=a+1,c=a+cols+1,d=c+1;indices.push(a,c,b,b,c,d);}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.setAttribute('uv2',new THREE.Float32BufferAttribute(uvs,2));geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeVertexNormals();
 const maps=makeNoiseMaps();maps.map.colorSpace=THREE.SRGBColorSpace;
 const mat=new THREE.MeshStandardMaterial({color:0xffffff,normalMap:maps.normalMap,normalScale:new THREE.Vector2(.32,.32),roughnessMap:maps.roughnessMap,aoMap:maps.aoMap,aoMapIntensity:.48,displacementMap:maps.displacementMap,displacementScale:.035,roughness:1,vertexColors:true});
 mountainTerrain=new THREE.Mesh(geo,mat);mountainTerrain.receiveShadow=true;parkObjects.add(mountainTerrain);
}
function addMountainPines(){
 // Forest rendering: keep GPU instancing (the fastest practical choice for
 // hundreds of repeated trees), but use richer silhouettes, per-tree colour
 // variation and cheaper shadow casting instead of replacing it with hundreds
 // of independent draw calls.
 const trunkGeo=new THREE.CylinderGeometry(.12,.25,3.15,9,3);
 const crownGeos=[
  new THREE.ConeGeometry(1.55,2.55,13,3),
  new THREE.ConeGeometry(1.27,2.35,13,3),
  new THREE.ConeGeometry(.98,2.05,12,3),
  new THREE.ConeGeometry(.68,1.72,11,3)
 ];
 // Slightly irregular branch edges make the crowns less like perfect cones.
 crownGeos.forEach((geo,layer)=>{
  const p=geo.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   const angle=Math.atan2(z,x),edge=Math.abs(y)<(layer===0?.9:.82);
   if(edge){const wobble=1+Math.sin(angle*5+layer)*.075+Math.sin(angle*9-layer)*.035;p.setX(i,x*wobble);p.setZ(i,z*wobble);}
  }
  p.needsUpdate=true;geo.computeVertexNormals();
 });
 const trunkMat=new THREE.MeshStandardMaterial({color:0x59402b,roughness:1});
 const foliageMats=[
  new THREE.MeshStandardMaterial({color:0x17452b,roughness:1}),
  new THREE.MeshStandardMaterial({color:0x205331,roughness:1}),
  new THREE.MeshStandardMaterial({color:0x28633a,roughness:1}),
  new THREE.MeshStandardMaterial({color:0x1b4b2d,roughness:1})
 ];
 const trunks=new THREE.InstancedMesh(trunkGeo,trunkMat,190);
 const crowns=crownGeos.map((geo,i)=>new THREE.InstancedMesh(geo,foliageMats[i],190));
 const dummy=new THREE.Object3D(),treeTint=new THREE.Color();let count=0;
 for(let z=28;z>-278;z-=7.2)for(const side of [-1,1]){
  const x=side*(18+Math.abs(Math.sin(z*.17))*24+(count%5)*2.4);
  if(mountainTrailDistance(x,z)<11)continue;
  const scale=.82+(count%7)*.085,y=mountainHeightAt(x,z);
  addRideCollider(x,z,.52*scale,'tree');
  dummy.position.set(x,y+1.58*scale,z);
  dummy.scale.set(scale,scale*(.92+(count%4)*.045),scale);
  dummy.rotation.set(0,(count*1.73)%Math.PI*2,0);dummy.updateMatrix();
  trunks.setMatrixAt(count,dummy.matrix);
  // Four overlapping branch tiers form one fuller, asymmetric pine crown.
  const tierData=[[2.45,1.22,1],[3.18,1.02,.91],[3.82,.79,.82],[4.38,.56,.72]];
  crowns.forEach((mesh,i)=>{
   const [height,width,tall]=tierData[i];
   dummy.position.set(x,y+height*scale,z);
   dummy.scale.set(scale*width,scale*tall,scale*width);
   dummy.rotation.set(0,(count*1.73+i*.31)%Math.PI*2,0);dummy.updateMatrix();
   mesh.setMatrixAt(count,dummy.matrix);
   treeTint.setHSL(.31+(count%9)*.003,.34,.22+(count%5)*.012);
   mesh.setColorAt(count,treeTint);
  });
  count++;
 }
 trunks.count=count;trunks.castShadow=true;trunks.receiveShadow=true;parkObjects.add(trunks);
 crowns.forEach((mesh,i)=>{
  mesh.count=count;
  // Foliage receives the sun's shadow, but does not cast hundreds of
  // overlapping shadow silhouettes; trunks remain the main shadow casters.
  mesh.castShadow=false;mesh.receiveShadow=true;
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  parkObjects.add(mesh);
 });
 // Ground-level shrubs use a low-poly clustered shape and never cast shadows.
 const bushGeo=new THREE.IcosahedronGeometry(.72,1);
 const bushMat=new THREE.MeshStandardMaterial({color:0x315a32,roughness:1});
 const bushes=new THREE.InstancedMesh(bushGeo,bushMat,150);
 for(let n=0;n<150;n++){
  const z=24-(n*2.03)%290,x=(n%2?1:-1)*(12+(n*7%34));
  dummy.position.set(x,mountainHeightAt(x,z)+.28,z);
  dummy.scale.set(.65+(n%5)*.13,.38+(n%4)*.13,.7+(n%6)*.1);
  dummy.rotation.set(n*.37,n*.71,n*.13);dummy.updateMatrix();bushes.setMatrixAt(n,dummy.matrix);
  treeTint.setHSL(.29+(n%7)*.008,.38,.22+(n%4)*.018);bushes.setColorAt(n,treeTint);
 }
 bushes.castShadow=false;bushes.receiveShadow=true;parkObjects.add(bushes);
}
function addTrailSegment(a,b,width=5,color=0x79543a){
 const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),angle=Math.atan2(dx,dz);
 const mesh=addParkBox((a[0]+b[0])/2,.035,(a[1]+b[1])/2,width,.12,len,color);
 mesh.rotation.y=angle;return mesh;
}
function addTrailSign(x,z,title,arrow='→',sub='DOWNHILL ROUTE'){
 const group=new THREE.Group(),wood=new THREE.MeshStandardMaterial({color:0x493322,roughness:1}),board=new THREE.MeshStandardMaterial({color:0x252b29,roughness:.9});
 const post=new THREE.Mesh(new THREE.BoxGeometry(.16,2.7,.16),wood);post.position.y=1.35;group.add(post);
 const panel=new THREE.Mesh(new THREE.BoxGeometry(3.5,.9,.16),board);panel.position.set(arrow==='←'?-1.05:1.05,2.25,0);group.add(panel);
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=160;const ctx=canvas.getContext('2d');
 ctx.fillStyle='#e9e1c9';ctx.font='900 42px Arial';ctx.textAlign='center';ctx.fillText(title,256,65);ctx.fillStyle='#f0bd43';ctx.font='bold 31px Arial';ctx.fillText(arrow+'  '+sub,256,119);
 const texture=new THREE.CanvasTexture(canvas);const label=new THREE.Mesh(new THREE.PlaneGeometry(3.35,.82),new THREE.MeshBasicMaterial({map:texture,transparent:true,side:THREE.DoubleSide}));
 label.position.copy(panel.position);label.position.z=.09;group.add(label);group.position.set(x,mountainHeightAt(x,z),z);group.rotation.y=arrow==='←'?Math.PI*.18:-Math.PI*.18;parkObjects.add(group);
}
function addMudAndRocks(){
 const mudMat=new THREE.MeshStandardMaterial({color:0x30271f,roughness:.28,metalness:.05});
 for(let i=0;i<22;i++){const z=18-i*12.2,x=4*Math.sin(z*.04)+(i%3-1)*2.8;const puddle=new THREE.Mesh(new THREE.CircleGeometry(.45+(i%4)*.18,12),mudMat);puddle.rotation.x=-Math.PI/2;puddle.scale.set(1.5,.65,1);puddle.position.set(x+(i%2?1.2:-1.1),.105,z-2);parkObjects.add(puddle);}
 const rockGeo=new THREE.DodecahedronGeometry(1,0),rockMat=new THREE.MeshStandardMaterial({color:0x62645e,roughness:1}),rocks=new THREE.InstancedMesh(rockGeo,rockMat,125),dummy=new THREE.Object3D();
 for(let i=0;i<125;i++){const z=25-(i*2.31)%300,x=(i%2?1:-1)*(10+(i*11%48));const sc=.35+(i%5)*.22;addRideCollider(x,z,sc*.9,'rock');dummy.position.set(x,mountainHeightAt(x,z)+sc*.45,z);dummy.scale.set(sc*1.4,sc*.8,sc);dummy.rotation.set(i*.2,i*.8,i*.31);dummy.updateMatrix();rocks.setMatrixAt(i,dummy.matrix);}
 rocks.castShadow=true;rocks.receiveShadow=true;parkObjects.add(rocks);
 const logMat=new THREE.MeshStandardMaterial({color:0x533b27,roughness:1});
 for(let i=0;i<13;i++){const z=10-i*21,x=(i%2?1:-1)*(12+(i%4)*4),y=mountainHeightAt(x,z);bar(parkObjects,[x-1,y+.2,z],[x+1,y+.2,z+.35],.19,logMat,7);}
}

let streetMode=false;
let streetBuilt=false;
const streetStairSets=[];
function streetHeightAt(z){return 300+(z-20)*0.45;}
function buildStreetMap(){
 if(streetBuilt)return;
 streetBuilt=true;parkBuilt=false;mountainBuilt=false;ground.visible=true;
 parkObjects.clear();parkRamps.length=0;rideColliders.length=0;
 scene.background=new THREE.Color(0x9baab0);
 ground.material.color.set(0x59645e);ground.material.roughness=1;
 // Uzun, dar ve dümdüz parke taşı inişi. Tek InstancedMesh kullanımı GTX 960M için hafif kalır.
 const roadBase=new THREE.Mesh(new THREE.BoxGeometry(6.35,.18,650),new THREE.MeshStandardMaterial({color:0x373a3a,roughness:1}));
 roadBase.position.set(0,streetHeightAt(-305)-.11,-305);roadBase.rotation.x=-Math.atan(.45);roadBase.receiveShadow=true;parkObjects.add(roadBase);
 const stoneGeo=new THREE.BoxGeometry(.72,.13,.82);
 const stoneMat=new THREE.MeshStandardMaterial({color:0x888780,roughness:.96});
 const columns=8,rows=720,stones=new THREE.InstancedMesh(stoneGeo,stoneMat,columns*rows);
 const dummy=new THREE.Object3D();
 let index=0;
 for(let row=0;row<rows;row++){
  const z=19-row*.9;
  for(let col=0;col<columns;col++){
   const x=-2.72+col*.78+((row%2)*.39);
   if(x>2.95)continue;
   dummy.position.set(x,streetHeightAt(z)+.015,z);
   dummy.rotation.set(-Math.atan(.45),0,((row+col)%3-1)*.012);
   const shade=.82+((row*17+col*11)%19)/100;
   dummy.scale.set(1,1,1);dummy.updateMatrix();stones.setMatrixAt(index,dummy.matrix);
   stones.setColorAt(index,new THREE.Color().setRGB(shade,shade*.99,shade*.95));index++;
  }
 }
 stones.count=index;stones.castShadow=false;stones.receiveShadow=true;parkObjects.add(stones);
 const edgeMat=new THREE.MeshStandardMaterial({color:0xaaa79e,roughness:1});
 const edgeDark=new THREE.MeshStandardMaterial({color:0x4c514f,roughness:1});
 for(const side of [-1,1]){
  const curb=new THREE.Mesh(new THREE.BoxGeometry(.22,.32,650),edgeMat);
  curb.position.set(side*3.2,streetHeightAt(-305)+.04,-305);curb.rotation.x=-Math.atan(.45);curb.receiveShadow=true;parkObjects.add(curb);
  const shoulder=new THREE.Mesh(new THREE.BoxGeometry(1.5,.12,650),edgeDark);
  shoulder.position.set(side*4.05,streetHeightAt(-305)-.08,-305);shoulder.rotation.x=-Math.atan(.45);shoulder.receiveShadow=true;parkObjects.add(shoulder);
 }
 // URBAN 1 çevresi: sağda küçük şehir evleri, solda yoğun ağaç sırası.
 // Evler ve ağaçlar ortak geometrilerle oluşturulur; düşük donanım için ağaçlar instanced çizilir.
 const houseWallMats=[
  new THREE.MeshStandardMaterial({color:0xc9b99b,roughness:.94}),
  new THREE.MeshStandardMaterial({color:0xb8aa91,roughness:.95}),
  new THREE.MeshStandardMaterial({color:0xb7b0a2,roughness:.95}),
  new THREE.MeshStandardMaterial({color:0xd0c2a7,roughness:.94})
 ];
 const houseRoofMats=[
  new THREE.MeshStandardMaterial({color:0x713d2e,roughness:.92}),
  new THREE.MeshStandardMaterial({color:0x4e5050,roughness:.94}),
  new THREE.MeshStandardMaterial({color:0x8b5540,roughness:.92})
 ];
 const houseBodyGeo=new THREE.BoxGeometry(5.8,4.0,6.2);
 const houseRoofGeo=new THREE.ConeGeometry(4.55,2.15,4);
 const houseDoorGeo=new THREE.BoxGeometry(.13,2.25,1.05);
 const houseWindowGeo=new THREE.BoxGeometry(.14,1.05,1.15);
 const houseTrimGeo=new THREE.BoxGeometry(.18,1.2,1.3);
 const doorMat=new THREE.MeshStandardMaterial({color:0x493326,roughness:.9});
 const windowMat=new THREE.MeshStandardMaterial({color:0x86a9b5,metalness:.12,roughness:.28});
 const trimMat=new THREE.MeshStandardMaterial({color:0xeee5d5,roughness:.88});
 for(let i=0;i<14;i++){
  const z=8-i*46;
  const x=9.2+(i%3)*1.15;
  const baseY=streetHeightAt(z);
  const house=new THREE.Mesh(houseBodyGeo,houseWallMats[i%houseWallMats.length]);
  house.position.set(x,baseY+2,z);house.castShadow=false;house.receiveShadow=true;parkObjects.add(house);
  const roof=new THREE.Mesh(houseRoofGeo,houseRoofMats[i%houseRoofMats.length]);
  roof.position.set(x,baseY+5.05,z);roof.rotation.y=Math.PI/4;roof.castShadow=false;parkObjects.add(roof);
  // Yola bakan cephede kapı ve iki pencere.
  const door=new THREE.Mesh(houseDoorGeo,doorMat);
  door.position.set(x-2.96,baseY+1.12,z);parkObjects.add(door);
  for(const wz of [-1.85,1.85]){
   const frame=new THREE.Mesh(houseTrimGeo,trimMat);
   frame.position.set(x-2.99,baseY+2.45,z+wz);parkObjects.add(frame);
   const win=new THREE.Mesh(houseWindowGeo,windowMat);
   win.position.set(x-3.09,baseY+2.45,z+wz);parkObjects.add(win);
  }
  const chimney=new THREE.Mesh(new THREE.BoxGeometry(.65,1.35,.7),houseRoofMats[0]);
  chimney.position.set(x+1.45,baseY+5.35,z-.85);parkObjects.add(chimney);
  const porch=new THREE.Mesh(new THREE.BoxGeometry(1.35,.22,1.8),trimMat);
  porch.position.set(x-3.8,baseY+.12,z);parkObjects.add(porch);
 }

 // Yolun solunda uzun çam ağaçları ve aralarda küçük çalı kümeleri.
 const pineTrunkGeo=new THREE.CylinderGeometry(.16,.25,2.3,6);
 const pineLeafGeo=new THREE.ConeGeometry(1.35,4.4,7);
 const pineTrunkMat=new THREE.MeshStandardMaterial({color:0x59402c,roughness:1});
 const pineLeafMats=[
  new THREE.MeshStandardMaterial({color:0x244b32,roughness:1}),
  new THREE.MeshStandardMaterial({color:0x315b3a,roughness:1}),
  new THREE.MeshStandardMaterial({color:0x1d422c,roughness:1})
 ];
 const pineCount=104;
 const pineTrunks=new THREE.InstancedMesh(pineTrunkGeo,pineTrunkMat,pineCount);
 const pineCanopies=pineLeafMats.map(mat=>new THREE.InstancedMesh(pineLeafGeo,mat,pineCount));
 const pineDummy=new THREE.Object3D();
 for(let i=0;i<pineCount;i++){
  const z=14-i*6.15+(i%4)*.7;
  const x=-8.4-(i%3)*2.15-Math.sin(i*1.7)*.65;
  const y=streetHeightAt(z);
  const scale=.78+(i%5)*.105;
  pineDummy.position.set(x,y+1.12*scale,z);
  pineDummy.rotation.set(0,Math.sin(i*2.1)*.18,0);
  pineDummy.scale.set(scale,scale,scale);pineDummy.updateMatrix();
  pineTrunks.setMatrixAt(i,pineDummy.matrix);
  pineDummy.position.set(x,y+3.55*scale,z);
  pineDummy.scale.set(scale,scale,scale);pineDummy.updateMatrix();
  pineCanopies[i%pineLeafMats.length].setMatrixAt(i,pineDummy.matrix);
 }
 pineTrunks.castShadow=false;pineTrunks.receiveShadow=true;parkObjects.add(pineTrunks);
 for(const canopy of pineCanopies){canopy.castShadow=false;canopy.receiveShadow=true;parkObjects.add(canopy);}
 // URBAN 1: alçaltılmış metal rampa ve arkasından üç adet sekizerli merdiven seti.
 const rampChildStart=parkObjects.children.length;
 addParkRamp(0,13,4.8,1.55,8);
 for(const child of parkObjects.children.slice(rampChildStart)){
  child.position.y+=streetHeightAt(child.position.z)-.12;
 }
 // Daha aşağıda başlayan, daha geniş ve iri 12'şer basamaklı üç merdiven seti.
 streetStairSets.length=0;
 const stairStartZ=[-11,-39,-67];
 const stairWidth=7.35,stairDepth=1.05,stairStepCount=12;
 for(const startZ of stairStartZ){
  const steps=[];
  for(let n=0;n<stairStepCount;n++){
   const z=startZ-n*stairDepth;
   const rise=(n+1)*.13;
   const step=new THREE.Mesh(new THREE.BoxGeometry(stairWidth,rise,stairDepth),
    new THREE.MeshStandardMaterial({color:n%2?0x777a78:0x686d6b,roughness:.96}));
   step.position.set(0,streetHeightAt(z)+rise*.5,z);
   step.rotation.x=-Math.atan(.45);
   step.receiveShadow=true;step.castShadow=false;parkObjects.add(step);
   steps.push({z,rise});
  }
  streetStairSets.push({startZ,steps});
 }

 // Merdivenlerden sonra uzun atlayış rampası.
 const lowerRampChildStart=parkObjects.children.length;
 addParkRamp(0,-91,7.1,2.8,15);
 for(const child of parkObjects.children.slice(lowerRampChildStart)){
  child.position.y+=streetHeightAt(child.position.z)-.12;
 }

 // Rampanın inişinde 20 metreye yayılan dağılmış tahta kasalar ve meyveler.
 // Paylaşılan geometriler düşük donanımda çizim yükünü azaltır.
 const crateWood=new THREE.MeshStandardMaterial({color:0x80512c,roughness:.96});
 const crateEdge=new THREE.MeshStandardMaterial({color:0xb17a43,roughness:.9});
 const fruitMats=[
  new THREE.MeshStandardMaterial({color:0xc92e25,roughness:.72}),
  new THREE.MeshStandardMaterial({color:0x6eaa32,roughness:.75}),
  new THREE.MeshStandardMaterial({color:0xe6b52c,roughness:.72})
 ];
 const crateGeo=new THREE.BoxGeometry(1.15,.82,.92);
 const fruitGeo=new THREE.SphereGeometry(.19,8,6);
 const crateSpots=[
  [-2.1,-111,.12],[-.65,-113,.08],[2.15,-115,.1],
  [1.25,-119,.06],[-1.8,-122,.1],[.25,-126,.08],
  [2.45,-129,.06],[-2.5,-132,.1],[-.65,-135,.07]
 ];
 for(let i=0;i<crateSpots.length;i++){
  const [x,z,turn]=crateSpots[i];
  const crate=new THREE.Mesh(crateGeo,i%2?crateEdge:crateWood);
  crate.position.set(x,streetHeightAt(z)+.43,z);
  crate.rotation.set(0,turn+(i%3-1)*.12,(i%2?-.08:.06));
  crate.castShadow=false;crate.receiveShadow=true;parkObjects.add(crate);
  // Kasa üstündeki üç yatay tahta çıta.
  for(let k=0;k<3;k++){
   const slat=new THREE.Mesh(new THREE.BoxGeometry(1.18,.09,.1),crateEdge);
   slat.position.set(x,streetHeightAt(z)+.18+k*.24,z+.48);
   slat.rotation.y=turn;parkObjects.add(slat);
  }
 }
 for(let i=0;i<34;i++){
  const z=-109-(i*7%29)+(i%3)*.35;
  const x=Math.sin(i*12.31)*(2.9-(i%4)*.18);
  const fruit=new THREE.Mesh(fruitGeo,fruitMats[i%3]);
  fruit.position.set(x,streetHeightAt(z)+.2,z);fruit.scale.set(1,.82,1.08);
  fruit.castShadow=false;parkObjects.add(fruit);
 }

 // 90 basamakli uzun, kalin ve belirgin egimli merdiven.
 const longStairStart=-151,longStepCount=90,longStepDepth=.82,longStairLift=.10;
 const stairMatA=new THREE.MeshStandardMaterial({color:0x777b79,roughness:.96});
 const stairMatB=new THREE.MeshStandardMaterial({color:0x5f6462,roughness:.96});
 const railMat=new THREE.MeshStandardMaterial({color:0x343b3d,metalness:.62,roughness:.55});
 const longStairSteps=[];
 for(let i=0;i<longStepCount;i++){
  const z=longStairStart-i*longStepDepth;
  // Merdiven kaldırım kotunun çok az üzerinde; bisikletin sürüş yüksekliği de aynı miktarda yükseltilir.
  const step=new THREE.Mesh(new THREE.BoxGeometry(8.2,.20,longStepDepth*.99),i%2?stairMatA:stairMatB);
  step.position.set(0,streetHeightAt(z)+longStairLift-.10,z);
  step.rotation.x=-Math.atan(.45);
  step.receiveShadow=true;step.castShadow=false;parkObjects.add(step);
  longStairSteps.push({z,rise:longStairLift});
 }
 streetStairSets.push({startZ:longStairStart,steps:longStairSteps});
 for(const x of [-4.35,4.35]){
  for(let i=0;i<=18;i++){
   const n=Math.min(89,i*5),z=longStairStart-n*longStepDepth;
   const y=streetHeightAt(z)+1.12;
   addRideCollider(x,z,.24,'stair-rail');
   const post=new THREE.Mesh(new THREE.BoxGeometry(.15,1.25,.15),railMat);
   post.position.set(x,y-.55,z);parkObjects.add(post);
  }
  const railLength=longStepCount*longStepDepth;
  const railCenterZ=longStairStart-railLength*.5;
  const rail=new THREE.Mesh(new THREE.BoxGeometry(.16,.18,railLength),railMat);
  rail.position.set(x,streetHeightAt(railCenterZ)+1.12,railCenterZ);
  rail.rotation.x=-Math.atan(.45);parkObjects.add(rail);
 }

 // Merdivenlerden sonra parke yolunun soluna tamamen ahşap, sürülebilir rampa.
 const woodRamp={x:-1.48,z:-230,width:2.05,length:16,height:1.65,launched:false,streetLaunch:true};
 woodRamp.profile=(t)=>{
  if(t<.78){const u=t/.78;return woodRamp.height*(u*u*(3-2*u));}
  const u=(t-.78)/.22;return woodRamp.height*(1-u*u*(3-2*u));
 };
 const woodDark=new THREE.MeshStandardMaterial({color:0x56351f,roughness:.94});
 const woodTop=new THREE.MeshStandardMaterial({color:0x9a693c,roughness:.9});
 const woodEdge=new THREE.MeshStandardMaterial({color:0x704727,roughness:.95});
 // İki kalın yan kiriş rampanın tüm eğrisini izler.
 for(const side of [-1,1]){
  const pts=[];
  for(let i=0;i<=16;i++){const t=i/16,z=woodRamp.z-t*woodRamp.length;pts.push(new THREE.Vector3(woodRamp.x+side*(woodRamp.width*.5-.08),streetHeightAt(z)+woodRamp.profile(t),z));}
  for(let i=0;i<pts.length-1;i++)bar(parkObjects,pts[i].toArray(),pts[i+1].toArray(),.13,woodDark,7);
 }
 // Ahşap enine döşemeler; aralarında küçük boşluklar bırakılır.
 for(let i=0;i<=28;i++){
  const t=i/28,z=woodRamp.z-t*woodRamp.length,y=streetHeightAt(z)+woodRamp.profile(t);
  const plank=new THREE.Mesh(new THREE.BoxGeometry(woodRamp.width,.13,.48),woodTop);
  plank.position.set(woodRamp.x,y,z);plank.rotation.x=-Math.atan(.45);plank.castShadow=false;plank.receiveShadow=true;parkObjects.add(plank);
 }
 for(const t of [.18,.4,.62,.84]){
  const z=woodRamp.z-t*woodRamp.length,y=streetHeightAt(z)+woodRamp.profile(t);
  for(const side of [-1,1]){
   const x=woodRamp.x+side*(woodRamp.width*.5-.12);
   const leg=new THREE.Mesh(new THREE.BoxGeometry(.16,Math.max(.12,woodRamp.profile(t)),.18),woodDark);
   leg.position.set(x,streetHeightAt(z)+woodRamp.profile(t)*.5,z);parkObjects.add(leg);
   const brace=new THREE.Mesh(new THREE.BoxGeometry(.10,.10,2.2),woodEdge);
   brace.position.set(x,streetHeightAt(z)+woodRamp.profile(t)*.5,z-.5);brace.rotation.x=-.18;parkObjects.add(brace);
  }
 }
 parkRamps.push(woodRamp);

 // Ahşap rampanın biraz aşağısına 10 basamaklı kısa ahşap merdiven.
 const smallStairStart=-251,smallStepCount=10,smallStepDepth=.88,smallStepLift=.10;
 const smallStairMat=new THREE.MeshStandardMaterial({color:0x80603f,roughness:.96});
 const smallStairSteps=[];
 for(let i=0;i<smallStepCount;i++){
  const z=smallStairStart-i*smallStepDepth;
  const step=new THREE.Mesh(new THREE.BoxGeometry(3.1,.22,smallStepDepth*.98),smallStairMat);
  step.position.set(-1.48,streetHeightAt(z)+smallStepLift-.11,z);
  step.rotation.x=-Math.atan(.45);step.receiveShadow=true;parkObjects.add(step);
  smallStairSteps.push({z,rise:smallStepLift});
 }
 streetStairSets.push({startZ:smallStairStart,steps:smallStairSteps});

 // Yolun iki yaninda tamamen bos drenaj arkları.
 const drainBedMat=new THREE.MeshStandardMaterial({color:0x454b4b,roughness:1});
 const drainWallMat=new THREE.MeshStandardMaterial({color:0x777b78,roughness:.98});
 for(const side of [-1,1]){
  const channelX=side*5.05;
  const bed=new THREE.Mesh(new THREE.BoxGeometry(.82,.12,650),drainBedMat);
  bed.position.set(channelX,streetHeightAt(-305)-.19,-305);
  bed.rotation.x=-Math.atan(.45);bed.receiveShadow=true;parkObjects.add(bed);
  for(const edge of [-1,1]){
   const wall=new THREE.Mesh(new THREE.BoxGeometry(.12,.34,650),drainWallMat);
   wall.position.set(channelX+edge*.35,streetHeightAt(-305)-.015,-305);
   wall.rotation.x=-Math.atan(.45);wall.receiveShadow=true;parkObjects.add(wall);
  }
 }
}

function startStreetRoute(){
 buildStreetMap();streetMode=true;mountainMode=false;parkMode=true;menuMode=false;showroomMode=false;
 modeSelect.classList.add('hidden');menu.style.display='none';hud.classList.remove('hidden');
 const x=0,z=18;
 bike.position.set(x,streetHeightAt(z),z);bike.rotation.set(0,0,0);rider.visible=true;bike.visible=true;downhillBike.visible=false;
 speed=0;steer=0;verticalVelocity=0;jumpHeight=0;travelled=0;forkCompression=0;forkVelocity=0;rearBodyCompression=0;rearBodyVelocity=0;
 rewardedHundredMeters=0;airtimeSeconds=0;currentJumpRotation=0;wasAirborne=false;airRotation=0;cameraYaw=.54;cameraPitch=.28;firstPersonCamera=false;
 camera.position.set(x+4.5,streetHeightAt(z)+5,z+10);camera.lookAt(x,streetHeightAt(z)+1,z-5);
 document.querySelector('#status').textContent='URBAN 1 • PARKE TAŞI İNİŞİ • W/A/S/D • SPACE ZIPLA';
 if(renderer.domElement.requestPointerLock)renderer.domElement.requestPointerLock();
}

function buildMountainMap(){
 if(mountainBuilt)return;
 mountainBuilt=true;parkBuilt=false;ground.visible=true;ground.material.color.set(0x365b35);ground.material.roughness=1;parkObjects.clear();parkRamps.length=0;rideColliders.length=0;
 scene.background=new THREE.Color(0x9bb9c2);ground.material.color.set(0x354b38);
 addMountainTerrain();addMountainPines();addMudAndRocks();
 for(let i=0;i<mountainMainPath.length-1;i++)addTrailSegment(mountainMainPath[i],mountainMainPath[i+1],5.8,0x79553a);
 for(const route of mountainBranches){for(let i=0;i<route.points.length-1;i++)addTrailSegment(route.points[i],route.points[i+1],route.name==='TECHNİK 2'?5.1:6.2,0x785039);}
 addTrailSign(-8,22,'ÇAMLIK','→','BAŞLANGIÇ');
 addTrailSign(13,-69,'TECHNİK 1','→','ZOR PARKUR');
 addTrailSign(-15,-137,'TECHNİK 2','←','ÇOK ZOR');
 addTrailSign(15,-200,'CHARLIE BIKE PARK','→','PRO LINE');
 // Üç ayrı bölümün kendi atlayış ve teknik engelleri.
 [[24,-93,8,1.8,10],[27,-108,9,2.7,12],[22,-119,8,1.6,9]].forEach(v=>addParkRamp(...v));
 [[-24,-158,7,2.4,10],[-29,-174,8,3.8,13],[-24,-190,7,2.7,10],[-18,-202,8,4.2,14]].forEach(v=>addParkRamp(...v));
 [[29,-220,9,2.8,11],[34,-234,10,4.4,15],[29,-250,9,3.2,12],[35,-266,11,5.2,17]].forEach(v=>addParkRamp(...v));
 addBerm(9,-88,7,.5);addBerm(-17,-157,8,-.45);addBerm(22,-225,8,.4);
 for(let i=0;i<10;i++){const x=i%2?1:-1,z=18-i*27;const fence=addParkBox(x*12,.75,z,.12,1.5,8,0x5c4934);fence.rotation.y=.08;}
 addTrailSign(0,31,'ÇAMLIK','↓','DAĞ İNİŞİ');
}
function startMountainRoute(route='main'){
 buildMountainMap();mountainMode=true;parkMode=true;menuMode=false;showroomMode=false;
 modeSelect.classList.add('hidden');menu.style.display='none';hud.classList.remove('hidden');
 const starts={main:[0,25],tech1:[14,-72],tech2:[-15,-140],charlie:[16,-202]};
 const [x,z]=starts[route]||starts.main;
 bike.position.set(x,mountainHeightAt(x,z),z);bike.rotation.set(0,0,0);rider.visible=true;bike.visible=true;downhillBike.visible=false;
 speed=0;steer=0;verticalVelocity=0;jumpHeight=0;travelled=0;forkCompression=0;forkVelocity=0;rearBodyCompression=0;rearBodyVelocity=0;
 rewardedHundredMeters=0;airtimeSeconds=0;currentJumpRotation=0;wasAirborne=false;airRotation=0;cameraYaw=.54;cameraPitch=.28;firstPersonCamera=false;
 camera.position.set(x+4.5,5,z+10);camera.lookAt(x,1,z-5);
 document.querySelector('#status').textContent='ÇAMLIK • '+(route==='main'?'ANA DAĞ İNİŞİ':route==='tech1'?'TECHNİK 1 • ZOR':route==='tech2'?'TECHNİK 2 • ÇOK ZOR':'CHARLIE BIKE PARK • PRO');
 if(renderer.domElement.requestPointerLock)renderer.domElement.requestPointerLock();
}

const keys = Object.create(null);
let firstPersonCamera = false;
let jumpQueued = false;
addEventListener('keydown', (event) => {
  if (event.code === 'Space' && !event.repeat) jumpQueued = true;
  if (event.code === 'KeyV' && !event.repeat && parkMode) {
    firstPersonCamera = !firstPersonCamera;
    document.querySelector('#status').textContent = firstPersonCamera
      ? 'BİRİNCİ ŞAHIS • V: DIŞ KAMERA'
      : 'DIŞ KAMERA • V: İÇ KAMERA';
  }
  keys[event.code] = true;
  if (event.code === 'Space') event.preventDefault();
});
addEventListener('keyup', (event) => { keys[event.code] = false; });

const speedText = document.querySelector('#speed');
const statusText = document.querySelector('#status');
let cameraYaw = 0.54;
let airRotation=0;
let airWhipAmount=0;
let bikeLean=0;
let wheelSteer=0;
let cameraPitch = 0.28;
const cameraDistance = 9;
let rampLaunchCooldown = 0;
// Stok downhill maşası: orta sertlikte yay ve belirgin geri tepme sönümlemesi.
let forkCompression = 0;
let forkVelocity = 0;
let rearBodyCompression = 0;
let rearBodyVelocity = 0;
let previousVerticalVelocity = 0;
let wasAirborne = false;
let forkTravel = 0.24;
let forkSpring = 92;
let forkDamping = 15;
let rearSpring=58;
let rearDamping=10;
applySuspension(activeSuspension);applyHelmet(activeHelmet);
renderer.domElement.addEventListener('click',()=>{if(parkMode && document.pointerLockElement!==renderer.domElement && renderer.domElement.requestPointerLock)renderer.domElement.requestPointerLock();});
document.addEventListener('mousemove', (event) => {
  if (!parkMode || document.pointerLockElement !== renderer.domElement) return;
  cameraYaw -= event.movementX * 0.0025;
  // İç kamerada bakış açısı doğrudan hedef yönünü belirler:
  // fare yukarı = yukarı bak, fare aşağı = aşağı bak.
  // Dış kamerada ise kamera bisikletin çevresinde yükselip alçalır;
  // bu nedenle onun mevcut dikey kontrol yönü ayrı tutulur.
  if (firstPersonCamera) {
    cameraPitch = THREE.MathUtils.clamp(cameraPitch - event.movementY * 0.002, -0.62, 0.82);
  } else {
    cameraPitch = THREE.MathUtils.clamp(cameraPitch + event.movementY * 0.002, -0.12, 0.85);
  }
});
let speed = 0;
let steer = 0;
let verticalVelocity = 0;
let jumpHeight = 0;
let travelled = 0;
let rewardedHundredMeters=0,airtimeSeconds=0,currentJumpRotation=0;
let lastTime = performance.now();

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min((now - lastTime) / 1000, 0.04);
  lastTime = now;

  const forward = keys.KeyW || keys.ArrowUp;
  const brake = keys.KeyS || keys.ArrowDown;
  const left = keys.KeyA || keys.ArrowLeft;
  const right = keys.KeyD || keys.ArrowRight;

  // S geri vites: önce ileri hareketi durdurur, durunca kontrollü geri sürer.
  if(forward) speed += (streetMode?24:13)*dt;
  if(brake){
    if(speed>0) speed=Math.max(0,speed-22*dt);
    else speed=Math.max(-(streetMode?8:5),speed-7*dt);
  }else{
    if(streetMode && speed>0) speed+=2.1*dt;
    else if(!forward) speed += speed>0 ? -Math.min(speed,2.8*dt) : Math.min(-speed,2.8*dt);
  }
  speed=THREE.MathUtils.clamp(speed,streetMode?-8:-5,streetMode?36:22);

  const steeringInput=(left?1:0)-(right?1:0);
  steer=THREE.MathUtils.damp(steer,steeringInput,5,dt);
  // Bisikletin burnu nereye bakıyorsa hareket de o yöne gider.
  // Önce gövde yönünü güncelle, ardından yerel -Z ileri vektörünü dünyaya çevir.
  const targetYaw = steer * 0.62;
  bike.rotation.y = THREE.MathUtils.damp(bike.rotation.y, targetYaw, 3.8, dt);
  const heading = bike.rotation.y;
  // Resolve movement against tree trunks, rocks, barriers and solid props.
  // Axis-separated sliding avoids the bike getting stuck at shallow angles.
  const moveX=-Math.sin(heading)*speed*dt,moveZ=-Math.cos(heading)*speed*dt;
  const bikeRadius=.62;
  const blocked=(x,z)=>rideColliders.some(c=>{
    const dx=x-c.x,dz=z-c.z,min=bikeRadius+c.radius;
    return dx*dx+dz*dz<min*min;
  });
  const nextX=bike.position.x+moveX,nextZ=bike.position.z+moveZ;
  if(!blocked(nextX,bike.position.z))bike.position.x=nextX;
  else speed=Math.min(speed,1.2);
  if(!blocked(bike.position.x,nextZ))bike.position.z=nextZ;
  else speed=Math.min(speed,1.2);
  travelled += Math.max(0,speed) * dt;
  if(parkMode&&speed>1){const meters=Math.floor(travelled/100);if(meters>rewardedHundredMeters){rewardedHundredMeters=meters;careerStats.distance+=100;addCash(250,'100 m sürüş ödülü');}}
  wheelSteer=THREE.MathUtils.damp(wheelSteer,steer*.48,8,dt);
  bikeLean=THREE.MathUtils.damp(bikeLean,-steer*.32,7,dt);
  bike.rotation.z=THREE.MathUtils.damp(bike.rotation.z,bikeLean,6,dt);
  frontSteeringPivot.rotation.y=wheelSteer;
  steeringBar.rotation.y=wheelSteer;
  // Pedal hızı gerçekçi bisiklet kadansına yakın tutulur; ayaklar
  // krankla aynı fazı takip eder, bağımsız hızlı salınmaz.
  const cadence=speed>.6?Math.min(speed*.34,10):0;
  crankRig.rotation.x-=cadence*dt;
  rearCog.rotation.z-=cadence*dt;
  chainLinks.rotation.x-=cadence*dt*.18;
  const pedalPhase=crankRig.rotation.x;
  legL.rotation.x=Math.sin(pedalPhase)*.34;
  legR.rotation.x=Math.sin(pedalPhase+Math.PI)*.34;
  rider.rotation.z=THREE.MathUtils.damp(rider.rotation.z,-steer*.08,6,dt);
  armL.rotation.z=THREE.MathUtils.damp(armL.rotation.z,steer*.1,7,dt);armR.rotation.z=THREE.MathUtils.damp(armR.rotation.z,steer*.1,7,dt);
  // Space ile tüm haritalarda zıplama; URBAN 1'de de merdiven başına bağlı değil.
  if(jumpQueued && jumpHeight<=.001){
    airWhipAmount=0;
    verticalVelocity=streetMode?8.2:6.8;
    jumpHeight=.001;
  }
  jumpQueued=false;
  verticalVelocity -= 13 * dt;
  jumpHeight = Math.max(0, jumpHeight + verticalVelocity * dt);
  if(jumpHeight===0&&verticalVelocity<0)verticalVelocity=0;
  rampLaunchCooldown = Math.max(0, rampLaunchCooldown - dt);
  if(jumpHeight>.15){
    // E havada takla kontrolü; Q ise bisikletin arka tarafını yana savuran whip hareketi.
    if(keys.KeyE)airRotation-=dt*4.2;
    bike.rotation.x=airRotation;
    bike.rotation.y=THREE.MathUtils.damp(bike.rotation.y,keys.KeyQ ? .72 : 0,9,dt);
    bike.rotation.z=THREE.MathUtils.damp(bike.rotation.z,keys.KeyA ? -.48 : keys.KeyD ? .48 : bikeLean,5,dt);
    if(keys.KeyQ)airWhipAmount=Math.max(airWhipAmount,Math.abs(bike.rotation.y));
  }else{
    airRotation=0;
    bike.rotation.y=THREE.MathUtils.damp(bike.rotation.y,0,10,dt);
    const roadPitch=streetMode?-Math.atan(.45):0;bike.rotation.x=THREE.MathUtils.damp(bike.rotation.x,roadPitch,7,dt);
  }

  // Park collision: keep the bike on the dirt lane and resolve ramp contact
  // against the same profile used to build the visible mesh.
  if (parkMode && !mountainMode) {
    const laneCenter = THREE.MathUtils.clamp((bike.position.z + 80) / -80, 0, 1);
    const laneX = laneCenter < .25 ? 0 : laneCenter < .5 ? 2 : laneCenter < .75 ? 1 : -1;
    if(streetMode)bike.position.x=THREE.MathUtils.clamp(bike.position.x,-2.65,2.65);
    else bike.position.x = THREE.MathUtils.clamp(bike.position.x, laneX - 7.1, laneX + 7.1);
    let rampSurface = 0;
    for (const ramp of parkRamps) {
      const t = (ramp.z - bike.position.z) / ramp.length;
      const onRamp = t >= 0 && t <= 1 &&
        Math.abs(bike.position.x - ramp.x) <= ramp.width * .5;
      if (!onRamp) {
        // Bir rampanın kalkış hakkı sürüş boyunca yalnızca bir kez kullanılır.
        continue;
      }
      const edge = Math.abs(bike.position.x - ramp.x) / (ramp.width * .5);
      const surface = ramp.profile(t) * (1 - edge * edge * .08);
      rampSurface = Math.max(rampSurface, surface);

      // Kalkış dudağına ulaşınca yalnızca bir kez güçlü sıçrama uygula.
      // Yalnızca tekerlekler rampaya temas ederken kalkış yap.
      // Havada başka rampanın hacmine girilmesi yeni bir zıplama başlatamaz.
      const groundedOnThisRamp = verticalVelocity <= 0 && jumpHeight <= surface + .10;
      if ((!streetMode || ramp.streetLaunch) && t >= .72 && t <= .88 && speed > 5 && groundedOnThisRamp &&
          !ramp.launched && rampLaunchCooldown <= 0) {
        ramp.launched = true;
        rampLaunchCooldown = .9;
        jumpHeight = surface;
        verticalVelocity = 5.5 + speed * .48;
      }
    }
    // Ramp yüzeyi havadayken bisikleti yukarı doğru tekrar yakalayıp
    // ikinci/üçüncü kez fırlatmamalı. Yalnızca gerçekten iniş mesafesine
    // geldiğinde tekerlekleri yüzeye oturt.
    if (verticalVelocity <= 0 && jumpHeight <= rampSurface + 0.035) {
      jumpHeight = rampSurface;
      verticalVelocity = 0;
    }
  }
  // İniş darbesi ve parkur titreşimleri süspansiyona kuvvet uygular.
  const airborne = jumpHeight > 0.08;
  let impact = 0;
  if(airborne){airtimeSeconds+=dt;currentJumpRotation=Math.max(currentJumpRotation,Math.abs(airRotation));}
  if(wasAirborne&&!airborne){
    impact=Math.min(1.25,Math.abs(previousVerticalVelocity)*.075);careerStats.jumps++;
    if(currentJumpRotation>=Math.PI*1.7||airWhipAmount>=.45){careerStats.tricks++;addCash(500,airWhipAmount>=.45?'whip tamamlandı':'takla tamamlandı');}
    if(airtimeSeconds>=1.15)addCash(300,'uzun atlayış');
    if(impact<.55&&airtimeSeconds>.35)addCash(250,'temiz iniş');
    saveProfile();airtimeSeconds=0;currentJumpRotation=0;airWhipAmount=0;
  }
  wasAirborne = airborne;
  previousVerticalVelocity = verticalVelocity;
  const ridingBump = !airborne && parkMode
    ? (Math.abs(Math.sin(travelled * 1.35)) * speed / 22) * (mountainMode ? .075 : .035)
    : 0;
  // Maşa frenleme sırasında öne dalar; farklı yay/sönümleme ayarları
  // hem bu dalışı hem de iniş sonrası geri toparlanma hızını değiştirir.
  const brakingDive=brake?Math.min(forkTravel*.62,(Math.abs(speed)/22)*forkTravel*.62):0;
  const forkTarget = THREE.MathUtils.clamp(impact + ridingBump + brakingDive, 0, forkTravel);
  const forkForce = (forkTarget - forkCompression) * forkSpring - forkVelocity * forkDamping;
  forkVelocity += forkForce * dt;
  forkCompression = THREE.MathUtils.clamp(forkCompression + forkVelocity * dt, 0, forkTravel);
  forkStanchions.position.y = -forkCompression;
  forkLowerLegs.position.y = 0;
  if(rideShockVisual){rideShockVisual.scale.y=1-Math.min(.28,rearBodyCompression*1.8);rideShockVisual.position.y=-rearBodyCompression*.35;}

  // Arka amortisör bulunmayan hardtail gövdede sele/karakter hafifçe esner.
  const bodyTarget = THREE.MathUtils.clamp(impact * 0.48 + ridingBump * 0.45, 0, 0.12);
  const bodyForce = (bodyTarget - rearBodyCompression) * rearSpring - rearBodyVelocity * rearDamping;
  rearBodyVelocity += bodyForce * dt;
  rearBodyCompression = THREE.MathUtils.clamp(rearBodyCompression + rearBodyVelocity * dt, 0, 0.12);
  rider.position.y = -rearBodyCompression;
  torso.rotation.x = -0.55 + rearBodyCompression * 1.6;
  let streetStepLift=0;
  if(streetMode){
    for(const set of streetStairSets){
      for(const step of set.steps){
        if(Math.abs(bike.position.z-step.z)<.57)streetStepLift=Math.max(streetStepLift,step.rise);
      }
    }
  }
  bike.position.y = jumpHeight + streetStepLift + (mountainMode?mountainHeightAt(bike.position.x,bike.position.z):streetMode?streetHeightAt(bike.position.z):0);

  // Tekerleklerin dönme ekseni kendi yerel Z eksenidir; ön mafsal yönünü korur.
  // Tekerin dönüşü, teker düzlemi 90 derece çevrildikten sonra
  // yerel göbek/aksı etrafında quaternion ile uygulanır.
  rearWheel.rotateZ(-speed * dt * 2.2);
  frontWheel.rotateZ(-speed * dt * 2.2);

  if (!menuMode && !showroomMode) {
    const target = new THREE.Vector3(bike.position.x, bike.position.y + 1.0, bike.position.z - (parkMode ? 1.5 : 1.5));
    let desiredCamera;
    if (parkMode && firstPersonCamera) {
      // Kamera sürücünün başına bağlanır. Fare hareketi bisikletin
      // yönünden bağımsız bakış açısını sağa-sola ve yukarı-aşağı çevirir.
      desiredCamera = bike.localToWorld(new THREE.Vector3(0, 2.02, -0.22));
      const localLook = new THREE.Vector3(
        Math.sin(cameraYaw) * Math.cos(cameraPitch),
        Math.sin(cameraPitch),
        -Math.cos(cameraYaw) * Math.cos(cameraPitch)
      );
      const worldLook = localLook.applyQuaternion(bike.quaternion).normalize();
      target.copy(desiredCamera).add(worldLook.multiplyScalar(24));
    } else if (parkMode) {
      const horizontal = Math.cos(cameraPitch) * cameraDistance;
      desiredCamera = new THREE.Vector3(
        bike.position.x + Math.sin(cameraYaw) * horizontal,
        bike.position.y + 1.0 + Math.sin(cameraPitch) * cameraDistance,
        bike.position.z + Math.cos(cameraYaw) * horizontal
      );
    } else {
      desiredCamera = new THREE.Vector3(bike.position.x + 4.5, bike.position.y + 3.2, bike.position.z + 7.5);
    }
    if(parkMode && firstPersonCamera) camera.position.copy(desiredCamera);
    else camera.position.lerp(desiredCamera, 1 - Math.exp(-5.5 * dt));
    camera.lookAt(target);
  }

  speedText.textContent = String(Math.round(speed * 3.6));
  statusText.textContent = speed > 0.5 ? 'Sürüş başladı' : 'Sürmek için W tuşuna bas';
  renderer.render(scene, camera);
}
// Aktif bisiklet parçaları gölge haritasına katılır.
bike.traverse(object=>{if(object.isMesh){object.castShadow=true;object.receiveShadow=true;}});
downhillBike.traverse(object=>{if(object.isMesh){object.castShadow=true;object.receiveShadow=true;}});
ground.receiveShadow=true;
requestAnimationFrame(animate);

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
});