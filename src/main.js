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
function applySuspension(id){const item=suspensionCatalog.find(x=>x.id===id)||suspensionCatalog[0];forkOuterMat.color.set(item.color);shockBodyMat.color.set(item.color);shockSpringMat.color.set(item.accent);forkSpring=item.spring;forkDamping=item.damping;rearSpring=activeBikeType==='downhill'?item.rearSpring:180;rearDamping=activeBikeType==='downhill'?item.rearDamping:25;forkTravel=item.travel/1000*1.2;}
function updateGarageSuspensions(){const wrap=document.querySelector('#garage-suspensions');wrap.innerHTML='';suspensionCatalog.forEach(item=>{const owned=ownedSuspensions.includes(item.id),card=document.createElement('button');card.type='button';card.className='upgrade-option'+(selectedSuspension===item.id?' selected':'');card.innerHTML='<span class="upgrade-swatch" style="--upgrade-color:'+item.color+';--upgrade-accent:'+item.accent+'"></span><span class="upgrade-copy"><b>'+item.name+'</b><small>'+item.brand+' • '+item.travel+' MM</small><em>'+item.desc+'</em></span><strong>'+(owned?'SAHİP':item.price.toLocaleString('tr-TR')+' ₺')+'</strong>';card.addEventListener('click',()=>{selectedSuspension=item.id;updateGarageSuspensions();document.querySelector('#garage-upgrade-action').textContent=owned?'BU SETİ TAK':item.price.toLocaleString('tr-TR')+' ₺ • SATIN AL';document.querySelector('#garage-upgrade-note').textContent=item.desc+' • Ön maşa'+(activeBikeType==='downhill'?' + arka amortisör':' (hardtail: yalnız ön)');});wrap.appendChild(card);});document.querySelector('#garage-suspension-active').textContent=suspensionCatalog.find(x=>x.id===activeSuspension).name;document.querySelector('#garage-upgrade-action').textContent=ownedSuspensions.includes(selectedSuspension)?'BU SETİ TAK':suspensionCatalog.find(x=>x.id===selectedSuspension).price.toLocaleString('tr-TR')+' ₺ • SATIN AL';}
function updateGarageHelmets(){const wrap=document.querySelector('#garage-helmets');wrap.innerHTML='';helmetCatalog.forEach(item=>{const owned=ownedHelmets.includes(item.id),card=document.createElement('button');card.type='button';card.className='upgrade-option'+(selectedHelmet===item.id?' selected':'');card.innerHTML='<span class="helmet-mini" style="--helmet-color:'+item.color+';--helmet-accent:'+item.accent+'"></span><span class="upgrade-copy"><b>'+item.name+'</b><small>'+item.brand+' • FULL FACE</small></span><strong>'+(owned?(activeHelmet===item.id?'TAKILI':'SAHİP'):item.price.toLocaleString('tr-TR')+' ₺')+'</strong>';card.addEventListener('click',()=>{selectedHelmet=item.id;updateGarageHelmets();document.querySelector('#garage-helmet-note').textContent=item.name+' • DOWNHILL / FREERIDE';});wrap.appendChild(card);});document.querySelector('#garage-helmet-action').textContent=ownedHelmets.includes(selectedHelmet)?'KASKI TAK':helmetCatalog.find(x=>x.id===selectedHelmet).price.toLocaleString('tr-TR')+' ₺ • SATIN AL';}
document.querySelector('#garage-upgrade-action').addEventListener('click',()=>{const item=suspensionCatalog.find(x=>x.id===selectedSuspension);if(!ownedSuspensions.includes(item.id)){if(playerCash<item.price){document.querySelector('#garage-upgrade-note').textContent='YETERLİ PARAN YOK';return;}playerCash-=item.price;ownedSuspensions.push(item.id);}activeSuspension=item.id;applySuspension(item.id);saveProfile();updateGarageSuspensions();document.querySelector('#garage-upgrade-note').textContent=item.name+' BİSİKLETE TAKILDI • '+item.travel+' MM';});
document.querySelector('#garage-helmet-action').addEventListener('click',()=>{const item=helmetCatalog.find(x=>x.id===selectedHelmet);if(!ownedHelmets.includes(item.id)){if(playerCash<item.price){document.querySelector('#garage-helmet-note').textContent='YETERLİ PARAN YOK';return;}playerCash-=item.price;ownedHelmets.push(item.id);}activeHelmet=item.id;applyHelmet(item.id);saveProfile();updateGarageHelmets();document.querySelector('#garage-helmet-note').textContent=item.name+' TAKILDI';});
function applyHelmet(id){const item=helmetCatalog.find(x=>x.id===id)||helmetCatalog[0];helmetMat.color.set(item.color);helmetAccentMat.color.set(item.accent);helmetVisorMat.color.set(item.visor);helmet.scale.set(1+(item.shape%3)*.025,.72+(item.shape%2)*.035,1.1+(item.shape%4)*.018);helmet.rotation.z=((item.shape%5)-2)*.025;helmetDisplayShellMat.color.set(item.color);helmetDisplayAccentMat.color.set(item.accent);helmetDisplayVisorMat.color.set(item.visor);helmetDisplay.scale.setScalar(2.15+(item.shape%3)*.08);}
function returnToMainMenu(){
 document.querySelector('#career-screen').classList.add('hidden');
 if(document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();
 parkMode=false;menuMode=true;showroomMode=false;firstPersonCamera=false;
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
scene.add(parkObjects);

function addParkBox(x,y,z,sx,sy,sz,color,materialOptions={}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),new THREE.MeshStandardMaterial({color,roughness:0.94,...materialOptions}));
  mesh.position.set(x,y,z); parkObjects.add(mesh); return mesh;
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
  parkBuilt=true; parkObjects.clear(); parkRamps.length=0;
  scene.background=new THREE.Color(0x9fc9e3); ground.material.color.set(0x385b36);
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
  cameraPitch = THREE.MathUtils.clamp(cameraPitch - event.movementY * 0.002, -0.12, 0.85);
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

  if (forward) speed += 13 * dt;
  else speed -= 2.8 * dt;
  if (brake) speed -= 20 * dt;
  speed = THREE.MathUtils.clamp(speed, 0, 22);

  const steeringInput=(left?1:0)-(right?1:0);
  steer=THREE.MathUtils.damp(steer,steeringInput,5,dt);
  // Bisikletin burnu nereye bakıyorsa hareket de o yöne gider.
  // Önce gövde yönünü güncelle, ardından yerel -Z ileri vektörünü dünyaya çevir.
  const targetYaw = steer * 0.62;
  bike.rotation.y = THREE.MathUtils.damp(bike.rotation.y, targetYaw, 3.8, dt);
  const heading = bike.rotation.y;
  bike.position.x -= Math.sin(heading) * speed * dt;
  bike.position.z -= Math.cos(heading) * speed * dt;
  travelled += speed * dt;
  if(parkMode&&speed>1){const meters=Math.floor(travelled/100);if(meters>rewardedHundredMeters){rewardedHundredMeters=meters;careerStats.distance+=100;addCash(250,'100 m sürüş ödülü');}}
  wheelSteer=THREE.MathUtils.damp(wheelSteer,steer*.48,8,dt);
  bikeLean=THREE.MathUtils.damp(bikeLean,-steer*.32,7,dt);
  bike.rotation.z=THREE.MathUtils.damp(bike.rotation.z,bikeLean,6,dt);
  frontSteeringPivot.rotation.y=wheelSteer;
  steeringBar.rotation.y=wheelSteer;
  // Pedal hızı gerçekçi bisiklet kadansına yakın tutulur; ayaklar
  // krankla aynı fazı takip eder, bağımsız hızlı salınmaz.
  const cadence=speed>.6?speed*.34:0;
  crankRig.rotation.x-=cadence*dt;
  rearCog.rotation.z-=cadence*dt;
  chainLinks.rotation.x-=cadence*dt*.18;
  const pedalPhase=crankRig.rotation.x;
  legL.rotation.x=Math.sin(pedalPhase)*.34;
  legR.rotation.x=Math.sin(pedalPhase+Math.PI)*.34;
  rider.rotation.z=THREE.MathUtils.damp(rider.rotation.z,-steer*.08,6,dt);
  armL.rotation.z=THREE.MathUtils.damp(armL.rotation.z,steer*.1,7,dt);armR.rotation.z=THREE.MathUtils.damp(armR.rotation.z,steer*.1,7,dt);
  // Space yalnızca yeni tuş basışında zıplatır; basılı tutmak tekrar tekrar zıplatmaz.
  if (jumpQueued && jumpHeight <= .001) {
    verticalVelocity = 6.8;
    jumpHeight = 0.001;
  }
  jumpQueued = false;
  verticalVelocity -= 13 * dt;
  jumpHeight = Math.max(0, jumpHeight + verticalVelocity * dt);
  if(jumpHeight===0&&verticalVelocity<0)verticalVelocity=0;
  rampLaunchCooldown = Math.max(0, rampLaunchCooldown - dt);
  if(jumpHeight>.15){
    const flipInput=(keys.KeyQ?1:0)-(keys.KeyE?1:0);
    if(flipInput!==0) airRotation+=flipInput*dt*4.2;
    // Takla açısını doğrudan uygula; bırakınca havada mevcut açıyı korur.
    bike.rotation.x=airRotation;
    bike.rotation.z=THREE.MathUtils.damp(bike.rotation.z,keys.KeyA ? -.48 : keys.KeyD ? .48 : bikeLean,5,dt);
  }else{airRotation=0;bike.rotation.x=THREE.MathUtils.damp(bike.rotation.x,0,7,dt);}

  // Park collision: keep the bike on the dirt lane and resolve ramp contact
  // against the same profile used to build the visible mesh.
  if (parkMode) {
    const laneCenter = THREE.MathUtils.clamp((bike.position.z + 80) / -80, 0, 1);
    const laneX = laneCenter < .25 ? 0 : laneCenter < .5 ? 2 : laneCenter < .75 ? 1 : -1;
    bike.position.x = THREE.MathUtils.clamp(bike.position.x, laneX - 7.1, laneX + 7.1);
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
      if (t >= .72 && t <= .88 && speed > 5 && groundedOnThisRamp &&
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
    if(currentJumpRotation>=Math.PI*1.7){careerStats.tricks++;addCash(500,'takla tamamlandı');}
    if(airtimeSeconds>=1.15)addCash(300,'uzun atlayış');
    if(impact<.55&&airtimeSeconds>.35)addCash(250,'temiz iniş');
    saveProfile();airtimeSeconds=0;currentJumpRotation=0;
  }
  wasAirborne = airborne;
  previousVerticalVelocity = verticalVelocity;
  const ridingBump = !airborne && parkMode
    ? (Math.abs(Math.sin(travelled * 1.35)) * speed / 22) * 0.035
    : 0;
  const forkTarget = THREE.MathUtils.clamp(impact + ridingBump, 0, forkTravel);
  const forkForce = (forkTarget - forkCompression) * forkSpring - forkVelocity * forkDamping;
  forkVelocity += forkForce * dt;
  forkCompression = THREE.MathUtils.clamp(forkCompression + forkVelocity * dt, 0, forkTravel);
  forkStanchions.position.y = -forkCompression;
  forkLowerLegs.position.y = 0;

  // Arka amortisör bulunmayan hardtail gövdede sele/karakter hafifçe esner.
  const bodyTarget = THREE.MathUtils.clamp(impact * 0.48 + ridingBump * 0.45, 0, 0.12);
  const bodyForce = (bodyTarget - rearBodyCompression) * rearSpring - rearBodyVelocity * rearDamping;
  rearBodyVelocity += bodyForce * dt;
  rearBodyCompression = THREE.MathUtils.clamp(rearBodyCompression + rearBodyVelocity * dt, 0, 0.12);
  rider.position.y = -rearBodyCompression;
  torso.rotation.x = -0.55 + rearBodyCompression * 1.6;
  bike.position.y = jumpHeight;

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