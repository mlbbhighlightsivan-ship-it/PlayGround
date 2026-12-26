import * as THREE from 'three';

const canvas=document.querySelector('#world');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x080a09);scene.fog=new THREE.FogExp2(0x080a09,.028);
const camera=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,.08,180);camera.position.set(-8,1.65,8);
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.72;
scene.add(camera);const ambient=new THREE.HemisphereLight(0x8c9b89,0x171711,.16);scene.add(ambient);
const flashlight=new THREE.SpotLight(0xe6efcf,260,18,Math.PI/7,.48,1.1);flashlight.position.set(0,0,0);flashlight.target.position.set(0,0,-1);camera.add(flashlight,flashlight.target);flashlight.castShadow=true;flashlight.shadow.mapSize.set(1024,1024);const headGlow=new THREE.PointLight(0xd9e9c7,.5,6);camera.add(headGlow);
const mat=(c,r=.9,e=null)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:.05,...(e?{emissive:e.color,emissiveIntensity:e.i}:{})});
const wallMat=mat(0x4b4b42),floorMat=mat(0x252821),trimMat=mat(0x24251f),darkMat=mat(0x11130f),woodMat=mat(0x33291f),clothMat=mat(0x3b4136);
const colliders=[];
function box(x,y,z,sx,sy,sz,m=floorMat,solid=true){const o=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),m);o.position.set(x,y,z);o.receiveShadow=true;o.castShadow=true;scene.add(o);if(solid)colliders.push({x,z,sx,sz});return o}
function wall(x,z,sx,sz){return box(x,1.55,z,sx,3.1,sz,wallMat)}
function floor(x,z,sx,sz){return box(x,-.03,z,sx,.06,sz,floorMat,false)}
// First floor: front hall, kitchen, study and living room.
floor(-5,-6,18,.12);floor(-5,-16,18,.12);floor(-14,-11,.12,10);floor(4,-11,.12,10);
wall(-5,-6,18,.15);wall(-5,-16,18,.15);wall(-14,-11,.15,10);wall(4,-11,.15,10);
wall(-10,-10,.15,5);wall(-1,-10,.15,5);wall(-5,-11,.15,5).rotation.y=Math.PI/2;
// central doorway gaps are created as short wall sections.
wall(-10,-8,3.2,.15);wall(-10,-14,3.2,.15);wall(-1,-8,3.2,.15);wall(-1,-14,3.2,.15);
// Second-floor volume, reached only by a stair opening and vent route.
floor(-5,8,18,.12);floor(-5,-2,18,.12);floor(-14,3,.12,10);wall(-5,8,18,.15);wall(-5,-2,18,.15);wall(-14,3,.15,10);
wall(-5,3,.15,10);wall(-10,3,7,.15);wall(0,3,7,.15);

// Building details.
for(const x of [-12,-8,-3,2]){for(const z of [-14,-8,0,6]){box(x,.02,z,2.4,.025,3.2,mat(0x24291f),false);}}
// Doors, locks and exit.
const exit=new THREE.Group();exit.position.set(-5,0,-15.92);scene.add(exit);
for(const x of [-1.15,1.15]){const p=box(exit.position.x+x,1.5,-15.91,.18,3,.18,trimMat);}
const exitDoor=box(-5,1.45,-15.72,2.2,2.9,.16,woodMat);const lockNodes=[];
for(let i=0;i<5;i++){const lock=new THREE.Mesh(new THREE.BoxGeometry(.28,.18,.08),mat(0x9b9b72,.35));lock.position.set(-5,2.72-i*.48,-15.58);lockNodes.push(lock);scene.add(lock)}

// Props: bedrooms, kitchen/dining furniture, storage and task stations.
function propTable(x,z){box(x,.75,z,2.4,.12,1.1,woodMat);for(const dx of [-1,1])for(const dz of [-.45,.45])box(x+dx*.95,.37,z+dz*.48,.09,.75,.09,trimMat)}
function chair(x,z){box(x,.48,z,.72,.12,.72,woodMat);for(const dx of [-.27,.27])for(const dz of [-.27,.27])box(x+dx,.24,z+dz,.07,.48,.07,trimMat);box(x,.88,z+.29,.68,.72,.1,woodMat)}
function cabinet(x,z,w=1.5,d=.65){box(x,.55,z,w,.95,d,woodMat);box(x,.55,z+d/2+.015,w*.88,.72,.035,trimMat,false);for(const dx of [-w*.22,w*.22]){const knob=new THREE.Mesh(new THREE.SphereGeometry(.045,8,6),mat(0x9b8b61,.45));knob.position.set(x+dx,.58,z+d/2+.06);scene.add(knob)}}
function bookshelf(x,z){box(x,1.15,z,1.6,2.2,.5,woodMat);for(const y of [.48,1.02,1.56,2.1])box(x,y,z+.03,1.48,.08,.48,trimMat);for(let row=0;row<3;row++)for(let i=0;i<5;i++){const book=box(x-.58+i*.28,.72+row*.54,z-.06,.19,.35,.34,mat([0x554b39,0x454d40,0x51413a,0x68604b][(i+row)%4]),false);}}
function bedsideLamp(x,z){const stem=box(x,.98,z,.08,.48,.08,trimMat,false),shade=box(x,1.27,z,.42,.28,.42,mat(0x9a967a,.65,{color:0xb6a96e,i:.3}),false);const glow=new THREE.PointLight(0xd1bd7b,.28,3);glow.position.set(x,1.4,z);scene.add(glow)}
propTable(-5,-12);chair(-5,-13.05);chair(-6.45,-12);propTable(-5,4);chair(-5,2.95);chair(-6.45,4);cabinet(2,-8.5,1.4,.65);cabinet(-7.7,-13.8,1.7,.7);bookshelf(-8,0);cabinet(2.7,.1,1.5,.65);
function bed(x,z){box(x,.55,z,3.2,.35,5.2,woodMat);for(const dx of [-1.42,1.42])for(const dz of [-2.32,2.32])box(x+dx,.25,z+dz,.16,.5,.16,trimMat);const mattress=box(x,.78,z,2.9,.28,4.8,clothMat);mattress.userData.hide=true;mattress.userData.label='HIDE IN BED';box(x,.96,z+1.72,2.72,.12,1.15,mat(0x515344));box(x,.98,z-1.55,.92,.16,.64,mat(0x777765));box(x,.98,z-2.56,3.05,.95,.16,woodMat)}
bed(-12,-11);bed(1,4);
besideLamp(-13.25,-8.35);besideLamp(2.9,6.35);
function closet(x,z){const c=box(x,1.25,z,2,.2,2.6,woodMat);c.userData.hide=true;c.userData.label='HIDE IN CLOSET';box(x,1.25,z+.08,1.7,2.4,.08,darkMat);box(x-.48,1.25,z+.14,.035,2.2,.06,trimMat,false);box(x+.48,1.25,z+.14,.035,2.2,.06,trimMat,false)}
closet(-12,0);closet(2.5,-13.5);

// Vents represented as grates which teleport between rooms.
const vents=[];
function vent(x,z,name){const g=new THREE.Mesh(new THREE.BoxGeometry(1.6,.06,.06),mat(0x73796d,.5));g.position.set(x,.75,z);g.userData={vent:true,name};scene.add(g);vents.push(g)}
vent(-13.8,-11,'STUDY VENT');vent(3.8,-11,'UPSTAIRS VENT');vent(-13.8,5,'CELLAR VENT');

const ceilingLights=[];
function ceilingLight(x,y,z){const fixture=new THREE.PointLight(0xdce5bd,2.2,9,1.7);fixture.position.set(x,y,z);fixture.castShadow=true;scene.add(fixture);ceilingLights.push(fixture);const shade=box(x,y-.05,z,.85,.08,.85,mat(0x929985,.4),false)}
for(const p of [[-10,-11],[-5,-11],[0,-11],[-10,4],[0,4]])ceilingLight(p[0],2.75,p[1]);

// Tasks generate seven-second hold interactions and award keys.
const tasks=[];
function task(name,x,z,kind){const base=box(x,.45,z,.55,.9,.55,mat(0x66705f,.6));base.userData={task:true,name,kind};tasks.push(base);const lamp=new THREE.PointLight(kind==='RED'?0xe55a55:0x93a783,1.1,3);lamp.position.set(x,1,z);scene.add(lamp);base.userData.lamp=lamp;return base}
task('FUSE PANEL',-12,-13,'PANEL');task('CLOCK WINDER',-8,6,'CLOCK');task('WATER VALVE',2,-13,'VALVE');task('TAPE DECRYPTION',-12,6,'TAPE');task('BREAKER RESET',2,6,'BREAKER');

const keyMat=mat(0xc6b867,.3,{color:0x5e5221,i:.35});

// Detailed tall Entity 42: segmented limbs, exposed ribs, multiple joints and a wrong-way head.
const entity=new THREE.Group();scene.add(entity);const wireMat=new THREE.MeshBasicMaterial({color:0x9ba38e});const redMat=new THREE.MeshBasicMaterial({color:0xa9ffb5});
function limb(a,b,r=.025){const d=new THREE.Vector3().subVectors(b,a),m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),6),wireMat);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());entity.add(m);return m}
const body=[];
for(let i=0;i<8;i++)body.push(limb(new THREE.Vector3(-.55+i*.14,3.25-i*.04,0),new THREE.Vector3(.55-i*.14,3.15-i*.04,0),.018));
limb(new THREE.Vector3(0,3.7,0),new THREE.Vector3(0,.1,0),.055);
for(const s of [-1,1]){limb(new THREE.Vector3(s*.38,2.9,0),new THREE.Vector3(s*.85,1.55,.15),.06);limb(new THREE.Vector3(s*.85,1.55,.15),new THREE.Vector3(s*.72,.55,-.1),.045);limb(new THREE.Vector3(s*.22,2.1,0),new THREE.Vector3(s*.58,.1,.25),.07);limb(new THREE.Vector3(s*.58,.1,.25),new THREE.Vector3(s*.72,-.05,.8),.05)}
const skull=new THREE.Mesh(new THREE.IcosahedronGeometry(.28,1),mat(0x7e8678,.7));skull.scale.set(.7,1.15,.55);skull.position.set(0,4.05,.02);entity.add(skull);
for(const x of [-.09,.09]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),redMat);eye.position.set(x,4.08,.23);entity.add(eye)}
for(let i=0;i<5;i++){const rib=new THREE.Mesh(new THREE.TorusGeometry(.5-i*.05,.018,5,18),wireMat);rib.scale.y=1.5-i*.12;rib.position.y=2.55-i*.34;entity.add(rib)}
entity.position.set(-8,0,-14);entity.visible=false;

const state={started:false,ended:false,won:false,keys:new Set(),collected:0,flashOn:true,houseLights:true,crouched:false,hiding:false,noise:0,yaw:0,pitch:0,walkTime:0,holding:null,holdTime:0,spawnTimer:0,searchTimer:0,keysObtained:0};
const SPAWN=new THREE.Vector3(-12,1.65,-7.15);const player=new THREE.Vector3(SPAWN.x,SPAWN.y,SPAWN.z);let last=performance.now(),toastTimer=0,audioCtx=null,masterGain=null,footstepTimer=0;
function positionPlayerAtSpawn(){const candidates=[SPAWN,new THREE.Vector3(-12,1.65,-7),new THREE.Vector3(-12,1.65,-7.4),new THREE.Vector3(-13,1.65,-7.15),new THREE.Vector3(-11,1.65,-7.15)];for(const p of candidates){const blocked=colliders.some(o=>Math.abs(p.x-o.x)<o.sx/2+.32&&Math.abs(p.z-o.z)<o.sz/2+.32);if(!blocked){player.copy(p);return}}player.copy(SPAWN)}
const ui={intro:document.querySelector('#intro'),caught:document.querySelector('#caught'),won:document.querySelector('#won'),toast:document.querySelector('#toast'),objective:document.querySelector('#objective-text'),keyCount:document.querySelector('#collect-count'),lockCount:document.querySelector('#lock-count'),noise:document.querySelector('#noise-bars'),hold:document.querySelector('#hold-progress'),holdText:document.querySelector('#hold-text')};
function showToast(s){ui.toast.textContent=s;ui.toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>ui.toast.classList.remove('show'),1800)}
function setupAudio(){if(audioCtx)return;try{audioCtx=new(window.AudioContext||window.webkitAudioContext)();masterGain=audioCtx.createGain();masterGain.gain.value=.22;masterGain.connect(audioCtx.destination)}catch(_){}}
function sound(freq=.07,d=.07,type='sine',vol=.04){if(!audioCtx)return;const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(vol,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+d);o.connect(g).connect(masterGain);o.start();o.stop(audioCtx.currentTime+d)}
function startGame(){if(state.started&&!state.ended)return;state.started=true;state.ended=false;state.won=false;state.collected=0;state.keys.clear();state.keysObtained=0;state.noise=0;state.hiding=false;state.crouched=false;positionPlayerAtSpawn();state.yaw=Math.PI;state.pitch=0;entity.position.set(-8,0,-14);entity.visible=false;tasks.forEach(t=>t.userData.done=false);lockNodes.forEach(l=>l.visible=true);ui.caught.classList.add('hidden');ui.won.classList.add('hidden');ui.intro.classList.add('hidden');ui.objective.textContent='UNLOCK THE FIVE-LATCH DOOR';ui.keyCount.innerHTML=`0 <em>/ 5 KEYS</em>`;ui.lockCount.textContent='5 LOCKS';setupAudio();audioCtx?.resume();showToast('NO SOUNDS. HOLD TASKS FOR 7 SECONDS.');last=performance.now()}
function finishGame(win){state.ended=true;state.won=win;document.exitPointerLock?.();if(win){ui.won.classList.remove('hidden');sound(330,.5,'triangle',.08)}else{ui.caught.classList.remove('hidden');sound(55,.8,'sawtooth',.16)}}
document.querySelector('#start-button').addEventListener('click',startGame);document.querySelector('#retry-button').addEventListener('click',startGame);document.querySelector('#win-retry-button').addEventListener('click',startGame);

const isTouch=matchMedia('(pointer:coarse), (hover: none)').matches;
canvas.addEventListener('click',()=>{if(!isTouch&&state.started&&!state.ended&&document.pointerLockElement!==canvas)canvas.requestPointerLock?.()});
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&state.started&&!state.ended){state.yaw-=e.movementX*.0021;state.pitch=Math.max(-1.2,Math.min(1.2,state.pitch-e.movementY*.0018))}});
const keys=new Set();window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['w','a','s','d','shift','c','f','e',' '].includes(k))e.preventDefault();keys.add(k);if(k==='c')state.crouched=!state.crouched;if(k==='f'&&state.started&&!state.ended){state.flashOn=!state.flashOn;flashlight.visible=state.flashOn;headGlow.intensity=state.flashOn?.5:.12;if(document.querySelector('#mobile-light'))document.querySelector('#mobile-light').setAttribute('aria-pressed',String(state.flashOn))}if(k==='e')interact()});window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());

const joystick=document.querySelector('#move-joystick'),joystickThumb=document.querySelector('#joystick-thumb');let joystickVector={x:0,y:0},joystickPointer=null;function resetJoystick(){joystickVector={x:0,y:0};joystickPointer=null;if(joystickThumb)joystickThumb.style.transform='translate3d(0,0,0)'}function updateJoystick(e){if(!joystick||joystickPointer!==e.pointerId)return;const r=joystick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;const max=Math.max(18,r.width*.34),dx=e.clientX-cx,dy=e.clientY-cy;const dist=Math.hypot(dx,dy)||1,scale=dist>max?max/dist:1,sx=dx*scale,sy=dy*scale;joystickVector={x:sx/max,y:sy/max};if(joystickThumb)joystickThumb.style.transform=`translate3d(${sx}px,${sy}px,0)`}if(joystick){joystick.addEventListener('pointerdown',e=>{e.preventDefault();joystickPointer=e.pointerId;try{joystick.setPointerCapture(e.pointerId)}catch(_){ }updateJoystick(e)});joystick.addEventListener('pointermove',updateJoystick);for(const t of ['pointerup','pointercancel','lostpointercapture'])joystick.addEventListener(t,e=>{if(joystickPointer===e.pointerId)resetJoystick()})}window.addEventListener('blur',resetJoystick);
const runBtn=document.querySelector('#mobile-run');let running=false;runBtn.addEventListener('pointerdown',e=>{e.preventDefault();running=true;runBtn.classList.add('active');try{runBtn.setPointerCapture(e.pointerId)}catch(_){}});for(const t of ['pointerup','pointercancel','lostpointercapture'])runBtn.addEventListener(t,()=>{running=false;runBtn.classList.remove('active')});
const lightBtn=document.querySelector('#mobile-light');lightBtn.addEventListener('click',()=>{state.flashOn=!state.flashOn;flashlight.visible=state.flashOn;headGlow.intensity=state.flashOn?.5:.12;lightBtn.setAttribute('aria-pressed',String(state.flashOn))});
const crouchBtn=document.querySelector('#mobile-crouch');crouchBtn.addEventListener('click',()=>{state.crouched=!state.crouched;crouchBtn.classList.toggle('active',state.crouched);crouchBtn.setAttribute('aria-pressed',String(state.crouched))});
const interactBtn=document.querySelector('#mobile-interact');interactBtn.addEventListener('pointerdown',e=>{e.preventDefault();interact()});
let touchLook=null;canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&state.started&&!state.ended){e.preventDefault();touchLook={id:e.pointerId,x:e.clientX,y:e.clientY};try{canvas.setPointerCapture(e.pointerId)}catch(_){}}});canvas.addEventListener('pointermove',e=>{if(e.pointerType==='touch'&&touchLook&&touchLook.id===e.pointerId){const dx=e.clientX-touchLook.x,dy=e.clientY-touchLook.y;state.yaw-=dx*.006;state.pitch=Math.max(-1.2,Math.min(1.2,state.pitch-dy*.005));touchLook.x=e.clientX;touchLook.y=e.clientY}});for(const t of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(t,e=>{if(!touchLook||e.pointerId===touchLook.id)touchLook=null});

// Nearest-interaction ray manually tested against world props.
function interact(){if(!state.started||state.ended||state.hiding)return;let nearest=null,nearestDist=99;
 for(const o of [...tasks,...vents]){const d=Math.hypot(player.x-o.position.x,player.z-o.position.z);if(d<nearestDist&&d<2.2){nearest=o;nearestDist=d}}
 for(const o of scene.children){if(o.userData?.hide){const d=Math.hypot(player.x-o.position.x,player.z-o.position.z);if(d<nearestDist&&d<2.2){nearest=o;nearestDist=d}}}
 if(nearest?.userData?.hide){state.hiding=!state.hiding;showToast(state.hiding?'HIDDEN — NO NOISE':'OUT OF HIDING');return}
 if(nearest?.userData?.vent){state.hiding=false;if(nearest.position.x<0)player.set(3.5,1.65,-11);else player.set(-13.5,1.65,-11);showToast('VENT ROUTE USED');state.noise=Math.max(state.noise,2);return}
 if(nearest?.userData?.task&&!nearest.userData.done){state.holding=nearest;state.holdTime=0;ui.hold.classList.add('show');ui.holdText.textContent='HOLDING 0:07';showToast(nearest.userData.name)}}

const switchPanel=box(3.55,1.2,-14.8,.45,.75,.18,mat(0x737567,.5));switchPanel.userData.switch=true;
canvas.addEventListener('contextmenu',e=>e.preventDefault());

// Light switch is also the E interaction nearest target.
const switches=[switchPanel];

function updateNoise(dt,moving,running){const target=moving?(running?4.25:state.crouched?.55:1.15):0;state.noise+=(target-state.noise)*Math.min(1,dt*(moving?4:2.2));if(running&&moving)state.spawnTimer+=dt;
 if(moving&&!state.hiding){footstepTimer-=dt;if(footstepTimer<=0){sound(running?82:55,running?.06:.035,running?'triangle':'sine',running?.035:.018);footstepTimer=running?.32:.62}}
 const bars=ui.noise.querySelectorAll('i');bars.forEach((b,i)=>b.classList.toggle('hot',state.noise>(i*.9)));const label=document.querySelector('#noise-state');label.textContent=state.noise>=4.65?'IMMEDIATE':state.noise>=3.7?'SEARCH':state.noise>=2?'LOUD':state.noise>=.8?'NOISE':'QUIET';label.className=state.noise>=3.7?(state.noise>=4.65?'danger':'search'):(state.noise>=.8?'loud':'');}

function tick(now){requestAnimationFrame(tick);const dt=Math.min((now-last)/1000,.04);last=now;if(state.started&&!state.ended){
 const forward=keys.has('w')||keys.has('arrowup'),back=keys.has('s')||keys.has('arrowdown'),left=keys.has('a')||keys.has('arrowleft'),right=keys.has('d')||keys.has('arrowright');let mx=(right?1:0)-(left?1:0)+joystickVector.x,mz=(forward?1:0)-(back?1:0)-joystickVector.y;const inputLen=Math.hypot(mx,mz);if(inputLen>1){mx/=inputLen;mz/=inputLen};const moving=(mx!==0||mz!==0)&&!state.hiding;const run=running||keys.has('shift');const speed=(state.crouched?1.25:(run?5.8:2.9));if(moving){const dx=(mx*Math.cos(state.yaw)-mz*Math.sin(state.yaw))*speed*dt,dz=(-mx*Math.sin(state.yaw)-mz*Math.cos(state.yaw))*speed*dt;let nx=player.x+dx,nz=player.z+dz;let blocked=false;for(const o of colliders){if(Math.abs(nx-o.x)<o.sx/2+.28&&Math.abs(nz-o.z)<o.sz/2+.28)blocked=true}if(!blocked){player.x=THREE.MathUtils.clamp(nx,-13.2,3.2);player.z=THREE.MathUtils.clamp(nz,-15.2,7.2)}}
 state.walkTime+=dt*(moving?(run?1.5:.8):0);camera.position.set(player.x,player.y+(state.crouched?-.65:0)+Math.sin(state.walkTime*10)*(moving?.018:0),player.z);camera.rotation.order='YXZ';camera.rotation.set(state.pitch,state.yaw,0);
 updateNoise(dt,moving,run&&moving);
 // Hold task while standing nearby; release cancels progress.
 if(state.holding){const d=Math.hypot(player.x-state.holding.position.x,player.z-state.holding.position.z);if(d<2.2&&!state.hiding&&moving===false){state.holdTime+=dt;const pct=Math.min(1,state.holdTime/7);ui.hold.style.setProperty('--hold',`${pct*100}%`);ui.holdText.textContent=`HOLDING ${Math.ceil(7-state.holdTime).toString().padStart(2,'0')}:00`;if(pct>=1){state.holding.userData.done=true;state.keysObtained++;state.keys.add(state.keysObtained);state.holding.visible=false;state.holding.userData.lamp.visible=false;lockNodes[state.keysObtained-1].visible=false;ui.keyCount.innerHTML=`${state.keysObtained} <em>/ 5 KEYS</em>`;ui.lockCount.textContent=`${5-state.keysObtained} LOCK${5-state.keysObtained===1?'':'S'}`;showToast(`KEY ${state.keysObtained} ACQUIRED`);sound(660,.25,'triangle',.09);state.holding=null;ui.hold.classList.remove('show')}}else{state.holding=null;state.holdTime=0;ui.hold.classList.remove('show')}}
 // Light switch interaction with E.
 if(keys.has('e')&&state.started){let nearSwitch=Math.hypot(player.x-switchPanel.position.x,player.z-switchPanel.position.z);if(nearSwitch<1.8){state.houseLights=!state.houseLights;ceilingLights.forEach(l=>l.intensity=state.houseLights?2.2:0);showToast(state.houseLights?'HOUSE LIGHTS ON':'HOUSE LIGHTS OFF');keys.delete('e')}}
 // Entity: silent safe, dark-green investigates sound, light-red starts immediate chase.
 if(!state.hiding&&state.noise>3.7){entity.visible=true;state.searchTimer=0;if(state.noise>=4.65){state.spawnTimer=.5}}
 if(entity.visible){const dist=Math.hypot(player.x-entity.position.x,player.z-entity.position.z);if(state.noise>=3.7||dist<4.2){const ex=player.x-entity.position.x,ez=player.z-entity.position.z,len=Math.hypot(ex,ez)||1;if(!state.hiding){entity.position.x+=ex/len*dt*(6.25+(state.noise>=4.65?2.8:1));entity.position.z+=ez/len*dt*(6.25+(state.noise>=4.65?2.8:1))}entity.rotation.y=Math.atan2(ex,ez);entity.position.y=Math.abs(Math.sin(now*.018))*-.03;if(dist<1.25&&!state.hiding)finishGame(false)}else{entity.visible=false}}
 if(state.keysObtained===5&&Math.hypot(player.x-exit.position.x,player.z-player.z)<5&&player.z<-14.9)finishGame(true);
 }
 renderer.render(scene,camera);
}
requestAnimationFrame(tick);
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))});