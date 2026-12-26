import * as THREE from 'three';

const canvas = document.querySelector('#world');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x090d0e);
scene.fog = new THREE.FogExp2(0x090d0e, 0.0115);
const camera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.1, 260);
camera.position.set(0, 1.7, 5);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.04;

scene.add(new THREE.HemisphereLight(0x68766c, 0x171a17, 0.38));
const moon = new THREE.DirectionalLight(0xa8b6b0, 0.42);
moon.position.set(-35, 55, -48);
moon.castShadow = true;
moon.shadow.mapSize.set(1024, 1024);
moon.shadow.camera.left = -48; moon.shadow.camera.right = 48; moon.shadow.camera.top = 48; moon.shadow.camera.bottom = -48;
scene.add(moon);
const headGlow = new THREE.PointLight(0xc3d8c3, 2.5, 17, 2);
camera.add(headGlow);
scene.add(camera);
const flashlight = new THREE.SpotLight(0xdde5cd, 185, 68, Math.PI / 6.8, 0.42, 1.25);
flashlight.position.set(0, 0, 0);
flashlight.target.position.set(0, 0, -1);
camera.add(flashlight, flashlight.target);
flashlight.castShadow = true;
flashlight.shadow.mapSize.set(1024, 1024);

const mat = (color, roughness=1, extra={}) => new THREE.MeshStandardMaterial({color, roughness, ...extra});
const groundMat = mat(0x171b17, 1);
const soilMat = mat(0x22231d, 1);
const barkMat = mat(0x201f1b, 1);
const stoneMat = mat(0x2b302a, 1);
const metalMat = mat(0x343a34, .78, {metalness:.3});
const ground = new THREE.Mesh(new THREE.PlaneGeometry(360,360), groundMat);
ground.rotation.x=-Math.PI/2; ground.position.set(0,-.08,-80); ground.receiveShadow=true; scene.add(ground);
// Broken track, damp earth and scattered dead leaves create a readable route through the darkness.
const path = new THREE.Mesh(new THREE.PlaneGeometry(8,190), soilMat);
path.rotation.x=-Math.PI/2; path.position.set(0,-.055,-77); path.receiveShadow=true; scene.add(path);
const leafMats=[mat(0x292a20),mat(0x373228),mat(0x1d2821),mat(0x42372a)];
const leafGeo=new THREE.CircleGeometry(.12,5);
for(let i=0;i<650;i++){
 const x=(Math.random()-.5)*110,z=-Math.random()*190;
 const leaf=new THREE.Mesh(leafGeo,leafMats[i%leafMats.length]); leaf.rotation.x=-Math.PI/2; leaf.rotation.z=Math.random()*6.28; leaf.position.set(x,.005+Math.random()*.007,z); leaf.scale.set(.45+Math.random()*1.7,.45+Math.random()*1.7,1); scene.add(leaf);
}
// Individual trunks and branching silhouettes; the lane stays open enough to navigate by flashlight.
const trunkGeo=new THREE.CylinderGeometry(.12,.43,1,7);
const branchGeo=new THREE.CylinderGeometry(.025,.12,1,5);
const treeGroup=new THREE.Group(); scene.add(treeGroup);
const treeColliders=[];
function tree(x,z,height,lean=0){
 treeColliders.push({x,z,r:.48});
 const trunk=new THREE.Mesh(trunkGeo,barkMat); trunk.scale.set(1,height,1); trunk.position.set(x,height/2-.02,z); trunk.rotation.z=lean; trunk.castShadow=true; trunk.receiveShadow=true; treeGroup.add(trunk);
 for(let b=0;b<4;b++){
  const y=height*(.42+b*.105), side=(b%2?1:-1), len=1.8+Math.random()*2.8;
  const branch=new THREE.Mesh(branchGeo,barkMat); branch.scale.set(1,len,1); branch.position.set(x+side*len*.32,y,z); branch.rotation.z=-side*(.55+Math.random()*.28); branch.rotation.x=(Math.random()-.5)*.2; branch.castShadow=true; treeGroup.add(branch);
 }
 // Sparse, nearly black canopy makes the upper edge feel enclosed without obscuring the beam.
 if(Math.random()>.35){const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(2.5+Math.random()*2,0),mat(0x111713));crown.scale.set(1,.55,.8);crown.position.set(x+lean*height,height*.84,z);treeGroup.add(crown)}
}
for(let z=8;z>-196;z-=6.8){
 for(const side of [-1,1]){const offset=13+Math.random()*25;if(Math.random()>.08)tree(side*offset,z+(Math.random()-.5)*6,11+Math.random()*11,(Math.random()-.5)*.12)}
 if(Math.random()>.58){const x=(Math.random()-.5)*19;if(Math.abs(x)>5)tree(x,z+(Math.random()-.5)*3,9+Math.random()*10,(Math.random()-.5)*.1)}
}
// Broken power poles, sagging cables and relay station silhouettes.
function beam(a,b,r,material,parent=scene){const d=new THREE.Vector3().subVectors(b,a);const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),6),material);mesh.position.copy(a).add(b).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());mesh.castShadow=true;parent.add(mesh);return mesh}
for(let z=-8;z>-165;z-=27){
 const x=(Math.floor(Math.abs(z)/27)%2?8:-8),base=new THREE.Vector3(x,0,z);
 beam(base.clone().add(new THREE.Vector3(0,0,0)),base.clone().add(new THREE.Vector3(0,7.8,0)),.12,metalMat);
 beam(base.clone().add(new THREE.Vector3(-1.2,7.3,0)),base.clone().add(new THREE.Vector3(1.2,7.3,0)),.075,metalMat);
}
function relay(x,z){
 const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
 const pedestal=new THREE.Mesh(new THREE.BoxGeometry(1.35,1.05,.8),metalMat);pedestal.position.y=.65;pedestal.castShadow=true;g.add(pedestal);
 const top=new THREE.Mesh(new THREE.BoxGeometry(1.15,.18,.7),stoneMat);top.position.y=1.25;g.add(top);
 for(let i=0;i<3;i++){const slit=new THREE.Mesh(new THREE.BoxGeometry(.035,.48,.025),mat(0x849178,.4,{emissive:0x28351f,emissiveIntensity:.8}));slit.position.set(-.37+i*.37,.68,.412);g.add(slit)}
 return g;
}
const relayProps=[relay(-15,-37),relay(17,-73),relay(-8,-111)];
const fuseMat=new THREE.MeshStandardMaterial({color:0xb6c59a,emissive:0x75895a,emissiveIntensity:2.2,roughness:.25,metalness:.2});
const fuses=[];
relayProps.forEach((g,i)=>{
 const orb=new THREE.Mesh(new THREE.OctahedronGeometry(.21,0),fuseMat);orb.position.set(g.position.x,1.8,g.position.z);orb.userData={index:i};scene.add(orb);fuses.push(orb);
 const glow=new THREE.PointLight(0x9ab777,1.35,6);glow.position.copy(orb.position);scene.add(glow);orb.userData.glow=glow;
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.45,.012,4,28),new THREE.MeshBasicMaterial({color:0x9caa83,transparent:true,opacity:.52}));ring.rotation.x=Math.PI/2;ring.position.set(g.position.x,.06,g.position.z);scene.add(ring);
});
// The ranger's gate is a final landmark at the end of the track.
const gate=new THREE.Group();gate.position.set(0,0,-151);scene.add(gate);
for(const x of [-4.7,4.7]){const p=new THREE.Mesh(new THREE.BoxGeometry(.48,6.4,.5),metalMat);p.position.set(x,3.2,0);p.castShadow=true;gate.add(p)}
const lintel=new THREE.Mesh(new THREE.BoxGeometry(10,.5,.6),metalMat);lintel.position.y=6.1;gate.add(lintel);
for(let i=-4;i<=4;i++){const bar=new THREE.Mesh(new THREE.BoxGeometry(.11,5.8,.12),metalMat);bar.position.set(i*1.02,2.9,0);gate.add(bar)}
const gateLamp=new THREE.PointLight(0xd0a26d,2.1,14);gateLamp.position.set(0,5.6,0);gate.add(gateLamp);
const gateSign=new THREE.Mesh(new THREE.BoxGeometry(3.7,.75,.18),mat(0x292b24));gateSign.position.set(0,6.2,.36);gate.add(gateSign);
const gateFrame=new THREE.Group();gate.add(gateFrame);

// Tall, hollow wire-limbed pursuer. It is all lines: no flesh, clothing, or solid body.
const entity=new THREE.Group();scene.add(entity);
const wireMat=new THREE.LineBasicMaterial({color:0xc5d0b8,transparent:true,opacity:.92});
const hotWireMat=new THREE.LineBasicMaterial({color:0x936f69,transparent:true,opacity:.7});
const jointMat=new THREE.MeshBasicMaterial({color:0xadb9a8});
const jointGeo=new THREE.SphereGeometry(.055,5,4);
const wireParts=[];
function addWire(a,b,r=.04,material=wireMat){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,1,5),material);entity.add(m);wireParts.push(m);setSegment(m,a,b);return m}
function setSegment(mesh,a,b){const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),d=bv.clone().sub(av);mesh.position.copy(av).add(bv).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());mesh.scale.y=d.length()}
const H=4.15;
const points={head:[0,H,0],neck:[0,H-.37,0],chest:[0,H-.93,0],waist:[0,H-1.85,0],pelvis:[0,H-2.05,0],lShoulder:[-.46,H-.65,0],rShoulder:[.46,H-.65,0],lElbow:[-.69,H-1.43,.04],rElbow:[.69,H-1.43,.04],lHand:[-.62,H-2.15,.12],rHand:[.62,H-2.15,.12],lHip:[-.22,H-2.04,0],rHip:[.22,H-2.04,0],lKnee:[-.33,H-2.97,.02],rKnee:[.33,H-2.97,.02],lFoot:[-.38,H-3.99,-.13],rFoot:[.38,H-3.99,-.13]};
const bones=[['head','neck'],['neck','chest'],['chest','waist'],['waist','pelvis'],['chest','lShoulder'],['lShoulder','lElbow'],['lElbow','lHand'],['chest','rShoulder'],['rShoulder','rElbow'],['rElbow','rHand'],['pelvis','lHip'],['lHip','lKnee'],['lKnee','lFoot'],['pelvis','rHip'],['rHip','rKnee'],['rKnee','rFoot']];
for(const [a,b] of bones)addWire(points[a],points[b],.018);
// Rib-cage, shoulder span and a wire halo crown, all deliberately skeletal.
for(let y=0;y<3;y++){const yy=H-1.0-y*.27;addWire([-.28,yy,0],[0,yy+.025,.035],.011,hotWireMat);addWire([0,yy+.025,.035],[.28,yy,0],.011,hotWireMat)}
addWire([-.5,H-.68,0],[.5,H-.68,0],.025);
const headLoop=[];for(let i=0;i<=12;i++){const a=i/12*Math.PI*2;headLoop.push([Math.cos(a)*.17,H+.04+Math.sin(a)*.22,Math.sin(a)*.12])}for(let i=0;i<12;i++)addWire(headLoop[i],headLoop[i+1],.012,hotWireMat);
const eyeMat=new THREE.MeshBasicMaterial({color:0xff3e34});
for(const x of [-.07,.07]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.024,5,5),eyeMat);eye.position.set(x,H+.02,.105);entity.add(eye)}
const joints=['head','chest','waist','pelvis','lElbow','rElbow','lKnee','rKnee'].map(name=>{const j=new THREE.Mesh(jointGeo,jointMat);j.position.set(...points[name]);entity.add(j);return j});
const entityLight=new THREE.PointLight(0xb66a62,.5,5);entity.add(entityLight);
entity.position.set(11,0,-39);entity.visible=false;

const state={started:false,ended:false,won:false,keys:new Set(),collected:0,flashOn:true,battery:86,heart:72,yaw:0,pitch:0,walkTime:0,threat:0,lastToast:0};
const player=new THREE.Vector3(0,0,5);
let last=performance.now(), toastTimer=0, audioCtx=null, masterGain=null, heartbeatTimer=0;
const ui={intro:document.querySelector('#intro'),caught:document.querySelector('#caught'),won:document.querySelector('#won'),toast:document.querySelector('#toast'),count:document.querySelector('#collect-count'),objective:document.querySelector('#objective-text'),signal:document.querySelector('#signal-readout'),heart:document.querySelector('#heart-rate'),battery:document.querySelector('#battery-level'),batteryFill:document.querySelector('#battery-fill'),wash:document.querySelector('.threat-wash')};
const tempV=new THREE.Vector3();
function showToast(text){ui.toast.textContent=text;ui.toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>ui.toast.classList.remove('show'),2100)}
function setPointer(){if(!('ontouchstart'in window)&&document.pointerLockElement!==canvas)canvas.requestPointerLock?.()}
function setupAudio(){
 if(audioCtx)return;try{audioCtx=new(window.AudioContext||window.webkitAudioContext)();masterGain=audioCtx.createGain();masterGain.gain.value=.27;masterGain.connect(audioCtx.destination);
  const buffer=audioCtx.createBuffer(1,audioCtx.sampleRate*2,audioCtx.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.16;
  const noise=audioCtx.createBufferSource();noise.buffer=buffer;noise.loop=true;const filter=audioCtx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=260;const gain=audioCtx.createGain();gain.gain.value=.19;noise.connect(filter).connect(gain).connect(masterGain);noise.start();
  const hum=audioCtx.createOscillator(),hg=audioCtx.createGain();hum.type='sine';hum.frequency.value=43;hg.gain.value=.035;hum.connect(hg).connect(masterGain);hum.start();
 }catch(e){/* Audio is atmospheric only; gameplay remains fully playable without it. */}
}
function beep(freq=520,duration=.12,volume=.07,type='sine'){
 if(!audioCtx)return;const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();osc.type=type;osc.frequency.setValueAtTime(freq,audioCtx.currentTime);gain.gain.setValueAtTime(volume,audioCtx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);osc.connect(gain).connect(masterGain);osc.start();osc.stop(audioCtx.currentTime+duration);
}
function startGame(){if(state.started&&!state.ended)return;state.started=true;state.ended=false;state.won=false;state.collected=0;state.battery=86;state.flashOn=true;state.heart=72;player.set(0,0,5);state.yaw=0;state.pitch=0;state.threat=0;state.keys.clear();fuses.forEach(f=>f.visible=true);entity.position.set(12,0,-37);entity.visible=true;entity.rotation.set(0,0,0);gateLamp.intensity=1.8;ui.caught.classList.add('hidden');ui.won.classList.add('hidden');ui.intro.classList.add('hidden');ui.count.innerHTML='0 <em>/ 3</em>';ui.objective.textContent='RESTORE THE SIGNAL';ui.signal.textContent='NO SIGNAL';setupAudio();audioCtx?.resume();setPointer();showToast('THREE RELAY FUSES. FIND THE RANGER GATE.');last=performance.now()}
function finishGame(win){state.ended=true;state.won=win;document.exitPointerLock?.();if(win){ui.won.classList.remove('hidden');beep(660,.5,.12)}else{ui.caught.classList.remove('hidden');beep(80,.8,.2,'sawtooth')}}
document.querySelector('#start-button').addEventListener('click',startGame);
document.querySelector('#retry-button').addEventListener('click',startGame);
document.querySelector('#win-retry-button').addEventListener('click',startGame);
canvas.addEventListener('click',()=>{if(state.started&&!state.ended)setPointer()});
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&state.started&&!state.ended&&!('ontouchstart'in window))showToast('CLICK TO LOOK AROUND')});
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&state.started&&!state.ended){state.yaw-=e.movementX*.0021;state.pitch=Math.max(-1.2,Math.min(1.2,state.pitch-e.movementY*.0018))}});
window.addEventListener('keydown',e=>{const key=e.key.toLowerCase();if(['w','a','s','d','shift','arrowup','arrowleft','arrowdown','arrowright',' '].includes(key))e.preventDefault();state.keys.add(key);if(key==='f'&&state.started&&!state.ended){state.flashOn=!state.flashOn;flashlight.visible=state.flashOn;headGlow.intensity=state.flashOn?2.5:.18;beep(state.flashOn?620:240,.08,.035)}});
window.addEventListener('keyup',e=>state.keys.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>state.keys.clear());
const touchMove=new Set();document.querySelectorAll('[data-move]').forEach(btn=>{const name=btn.dataset.move;btn.addEventListener('pointerdown',e=>{e.preventDefault();touchMove.add(name);try{btn.setPointerCapture(e.pointerId)}catch(_){}});for(const type of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(type,e=>{e?.preventDefault?.();touchMove.delete(name)})});
const runBtn=document.querySelector('#mobile-run');let runPointer=null;
function clearSprint(){runPointer=null;runBtn.classList.remove('active');runBtn.setAttribute('aria-pressed','false')}
runBtn.addEventListener('pointerdown',e=>{e.preventDefault();runPointer=e.pointerId;runBtn.classList.add('active');runBtn.setAttribute('aria-pressed','true');try{runBtn.setPointerCapture(e.pointerId)}catch(_){}});
['pointerup','pointercancel','lostpointercapture'].forEach(t=>runBtn.addEventListener(t,e=>{if(t==='pointerup'||e.pointerId===runPointer)clearSprint()}));
const lightBtn=document.querySelector('#mobile-light');function toggleLight(){state.flashOn=!state.flashOn;flashlight.visible=state.flashOn;headGlow.intensity=state.flashOn?2.5:.18;lightBtn.setAttribute('aria-pressed',String(state.flashOn))}
lightBtn.addEventListener('click',toggleLight);
let touchLook=null;canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&state.started&&!state.ended){e.preventDefault();touchLook={id:e.pointerId,x:e.clientX,y:e.clientY};try{canvas.setPointerCapture(e.pointerId)}catch(_){}}});
canvas.addEventListener('pointermove',e=>{if(e.pointerType==='touch'&&touchLook&&touchLook.id===e.pointerId){e.preventDefault();const dx=e.clientX-touchLook.x,dy=e.clientY-touchLook.y;state.yaw-=dx*.006;state.pitch=Math.max(-1.1,Math.min(1.1,state.pitch-dy*.005));touchLook.x=e.clientX;touchLook.y=e.clientY}});
function clearTouchLook(e){if(!touchLook||!e||e.pointerId===touchLook.id)touchLook=null}
canvas.addEventListener('pointerup',clearTouchLook);canvas.addEventListener('pointercancel',clearTouchLook);canvas.addEventListener('lostpointercapture',clearTouchLook);
window.addEventListener('blur',()=>{touchMove.clear();touchLook=null;clearSprint()});

// Fine rain/dust catches the flashlight beam and provides depth in the empty stretches.
const dustCount=230,dustPos=new Float32Array(dustCount*3),dustGeo=new THREE.BufferGeometry();
for(let i=0;i<dustCount;i++){dustPos[i*3]=(Math.random()-.5)*42;dustPos[i*3+1]=Math.random()*8;dustPos[i*3+2]=-Math.random()*175}
dustGeo.setAttribute('position',new THREE.BufferAttribute(dustPos,3));
const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xb9c2ae,size:.035,transparent:true,opacity:.28,depthWrite:false}));scene.add(dust);
const impactBits=[];
function impactBurst(){
 const origin=player.clone();origin.y=1.1;const bloodMat=new THREE.MeshBasicMaterial({color:0x812d31,transparent:true,opacity:.76});
 for(let i=0;i<22;i++){const bit=new THREE.Mesh(new THREE.TetrahedronGeometry(.045+Math.random()*.075),bloodMat);bit.position.copy(origin);scene.add(bit);impactBits.push({mesh:bit,v:new THREE.Vector3((Math.random()-.5)*5,Math.random()*4,(Math.random()-.5)*5),life:1.6})}
 const boneMat=new THREE.MeshStandardMaterial({color:0xd1c8ae,roughness:.9});
 for(let i=0;i<5;i++){const shard=new THREE.Group();const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.035,.045,.38+Math.random()*.25,5),boneMat);shard.add(shaft);for(const s of [-1,1]){const end=new THREE.Mesh(new THREE.SphereGeometry(.065,5,4),boneMat);end.position.y=s*.2;shard.add(end)}shard.position.copy(origin);shard.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3);scene.add(shard);impactBits.push({mesh:shard,v:new THREE.Vector3((Math.random()-.5)*4,1+Math.random()*3,(Math.random()-.5)*4),life:1.8})}
}
function updateSkeleton(t,moving){
 const swing=moving?Math.sin(t*8)*.34:Math.sin(t*1.3)*.045;
 const p={};for(const k in points)p[k]=points[k].slice();
 p.lKnee[2]=Math.sin(t*8)*.16;p.rKnee[2]=-Math.sin(t*8)*.16;
 p.lKnee[1]+=Math.max(0,swing)*.34;p.rKnee[1]+=Math.max(0,-swing)*.34;
 p.lFoot[1]+=Math.max(0,swing)*.25;p.rFoot[1]+=Math.max(0,-swing)*.25;
 p.lElbow[2]=swing*.2;p.rElbow[2]=-swing*.2;p.lHand[2]=swing*.25;p.rHand[2]=-swing*.25;
 for(let i=0;i<bones.length;i++)setSegment(wireParts[i],p[bones[i][0]],p[bones[i][1]]);
 for(let i=0;i<joints.length;i++)joints[i].position.set(...p[['head','chest','waist','pelvis','lElbow','rElbow','lKnee','rKnee'][i]]);
 entity.position.y=moving?Math.abs(Math.sin(t*8))*.09:Math.sin(t*1.5)*.035;
}
function tick(now){
 requestAnimationFrame(tick);const dt=Math.min((now-last)/1000,.04);last=now;const time=now/1000;
 const key=state.keys, move={x:0,z:0};
 if(state.started&&!state.ended){
  const forward=key.has('w')||key.has('arrowup')||touchMove.has('forward'),back=key.has('s')||key.has('arrowdown')||touchMove.has('back'),left=key.has('a')||key.has('arrowleft')||touchMove.has('left'),right=key.has('d')||key.has('arrowright')||touchMove.has('right');
  move.z=(forward?1:0)-(back?1:0);move.x=(right?1:0)-(left?1:0);
  const running=key.has('shift')||runBtn.classList.contains('active');const speed=running?6.15:4.05;
  const len=Math.hypot(move.x,move.z)||1;move.x/=len;move.z/=len;
  const dx=(move.x*Math.cos(state.yaw)-move.z*Math.sin(state.yaw))*speed*dt;
  const dz=(-move.x*Math.sin(state.yaw)-move.z*Math.cos(state.yaw))*speed*dt;
  let nx=player.x+dx,nz=player.z+dz;
  if(Math.abs(nx)<72&&Math.abs(nz)<176){let blocked=false;for(const o of treeColliders){if((nx-o.x)**2+(nz-o.z)**2<o.r*o.r){blocked=true;break}}if(!blocked){player.x=nx;player.z=nz}}
  const moving=Math.abs(move.x)+Math.abs(move.z)>.1;state.walkTime+=dt*(running?1.32:1);
  const targetX=player.x, targetZ=player.z;const ex=targetX-entity.position.x,ez=targetZ-entity.position.z,dist=Math.hypot(ex,ez);
  if(dist<75&&dist>1.28){const pace=4.05*dt;entity.position.x+=ex/dist*pace;entity.position.z+=ez/dist*pace}
  entity.rotation.y=Math.atan2(player.x-entity.position.x,player.z-entity.position.z);
  updateSkeleton(time,dist<75&&dist>1.3);
  state.threat=THREE.MathUtils.clamp((26-dist)/23,0,1);
  if(dist<1.55){state.ended=true;impactBurst();ui.wash.style.opacity='.92';setTimeout(()=>finishGame(false),900)}
  // Camera sway is restrained until the wire figure is close; the red pulse and hand-held shake intensify together.
  const pressure=state.threat;const shake=(.004+pressure*.045)*(moving?1:.6);
  camera.position.set(player.x+Math.sin(time*12)*shake,1.67+Math.sin(state.walkTime*8)*(.012+pressure*.02)+Math.sin(time*31)*pressure*.012,player.z+Math.cos(time*9)*shake);
  camera.rotation.order='YXZ';camera.rotation.set(state.pitch+Math.sin(time*19)*pressure*.004,state.yaw+Math.sin(time*23)*pressure*.006,Math.sin(time*27)*pressure*.008);
  ui.wash.style.opacity=String(pressure*(.2+.12*Math.sin(time*9)));
  state.heart=Math.round(72+pressure*82+(running&&moving?8:0));ui.heart.innerHTML=`${state.heart} <i>BPM</i>`;
  if(state.heart>110&&audioCtx&&time-heartbeatTimer>60/state.heart){heartbeatTimer=time;beep(48,.08,.09,'sine');setTimeout(()=>beep(40,.1,.055,'sine'),100)}
  if(state.flashOn){state.battery=Math.max(0,state.battery-dt*.085);if(state.battery===0){state.flashOn=false;flashlight.visible=false;headGlow.intensity=.18;showToast('FLASHLIGHT BATTERY DEPLETED')}}
  ui.battery.textContent=`${Math.ceil(state.battery)}%`;ui.batteryFill.style.width=`${state.battery}%`;
  for(const f of fuses){if(!f.visible)continue;f.rotation.y+=dt*.8;f.position.y=1.8+Math.sin(time*1.5+f.userData.index)*.12;const d=Math.hypot(player.x-f.position.x,player.z-f.position.z);if(d<2.5){f.visible=false;f.userData.glow.visible=false;state.collected++;ui.count.innerHTML=`${state.collected} <em>/ 3</em>`;beep(760,.2,.1,'triangle');showToast(['RELAY FUSE RECOVERED','SIGNAL PATH RESTORED','ONE STEP CLOSER TO THE GATE'][state.collected-1]);if(state.collected===3){ui.objective.textContent='REACH THE RANGER GATE';ui.signal.textContent='SIGNAL RESTORED';showToast('GATE POWERED. KEEP MOVING.')}}}
  const gateDistance=Math.hypot(player.x,player.z+151);if(state.collected===3&&gateDistance<5.2){finishGame(true)}
  const nearFuse=Math.min(...fuses.filter(f=>f.visible).map(f=>Math.hypot(player.x-f.position.x,player.z-f.position.z)));
  const target=state.collected===3?gate.position:fuses.filter(f=>f.visible).sort((a,b)=>Math.hypot(player.x-a.position.x,player.z-a.position.z)-Math.hypot(player.x-b.position.x,player.z-b.position.z))[0]?.position;
  if(target){const bearing=Math.atan2(-(target.x-player.x),-(target.z-player.z))-state.yaw;const arrow=Math.abs(bearing)<.48?'↑':Math.abs(bearing)>2.66?'↓':bearing>0?'←':'→';const range=Math.round(Math.hypot(player.x-target.x,player.z-target.z));ui.signal.textContent=state.collected===3?`GATE ${arrow} · ${range}M`:nearFuse<10?`FUSE NEAR ${arrow} · ${range}M`:`SIGNAL ${arrow} · ${range}M`}
  else ui.signal.textContent=state.threat>.55?'SIGNAL DISTORTED':'NO SIGNAL';
  if(state.threat>.72&&Math.random()<dt*.13)beep(120+Math.random()*35,.18,.035,'sawtooth');
 }
 for(const b of impactBits){b.life-=dt;if(b.life>0){b.mesh.position.addScaledVector(b.v,dt);b.v.y-=4.6*dt;b.mesh.rotation.x+=dt*4;b.mesh.rotation.z+=dt*3;if(b.mesh.material?.transparent)b.mesh.material.opacity=Math.min(.8,b.life*.55)}else{scene.remove(b.mesh)}}
 for(let i=impactBits.length-1;i>=0;i--)if(impactBits[i].life<=0)impactBits.splice(i,1);
 const pos=dust.geometry.attributes.position;for(let i=0;i<dustCount;i++){let z=pos.getZ(i)+dt*(.4+Math.random()*.12);if(z>8)z=-178;pos.setZ(i,z)}pos.needsUpdate=true;
 renderer.render(scene,camera);
}
requestAnimationFrame(tick);
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))});
