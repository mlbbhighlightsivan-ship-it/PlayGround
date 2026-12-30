(() => {
'use strict';
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const W=1200,H=700;
let cw,ch,dpr=1,camera={x:0,y:0};
function resize(){dpr=Math.min(devicePixelRatio||1,2);cw=innerWidth;ch=innerHeight;canvas.width=cw*dpr;canvas.height=ch*dpr;canvas.style.width=cw+'px';canvas.style.height=ch+'px';ctx.setTransform(dpr,0,0,dpr,0,0)}
addEventListener('resize',resize);resize();

let running=false,last=0,time=180,ended=false,kills=0,deaths=0,assists=0,blueKills=0,redKills=0,spawnTimer=0;
const keys={};
addEventListener('keydown',e=>keys[e.key.toLowerCase()]=true);
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);

const rand=(a,b)=>a+Math.random*(b-a);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

function makeUnit(team,x,y,name=''){
 return {team,x,y,r:team==='blue'?18:17,vx:0,vy:0,hp:team==='blue'?280:220,maxHp:team==='blue'?280:220,mp:100,maxMp:100,
 respawn:0,attackCd:0,skillCd:0,ultCd:0,flash:0,dead:false,name,kill:0,goal:null,angle:0};
}
let player,blue=[],red=[],minions=[],projectiles=[];

function reset(){
 blue=[];red=[];minions=[];projectiles=[];kills=deaths=assists=blueKills=redKills=0;time=180;ended=false;
 for(const t of towers){t.dead=false;t.hp=t.maxHp;t.cd=0}
 player=makeUnit('blue',100,350,'RAVEN');blue.push(player);
 blue.push(makeUnit('blue',90,260,'ARION'),makeUnit('blue',90,440,'NYX'));
 red.push(makeUnit('red',1100,350,'DRAKE'),makeUnit('red',1110,260,'KNOX'),makeUnit('red',1110,440,'VEX'));
 blueScore();updateHud();spawnTimer=0;
}
const towerLoc=[{team:'blue',x:260,y:350},{team:'blue',x:330,y:150},{team:'blue',x:330,y:550},{team:'red',x:940,y:350},{team:'red',x:870,y:150},{team:'red',x:870,y:550}];
const towers=towerLoc.map(t=>({...t,hp:520,maxHp:520,dead:false,cd:0,r:30}));
function blueScore(){document.getElementById('blueScore').textContent=blueKills;document.getElementById('redScore').textContent=redKills}

function spawnWave(){
 for(let i=0;i<3;i++){
  minions.push(makeUnit('blue',65+i*18,260+i*90,'SOLDIER'),makeUnit('red',1135-i*18,260+i*90,'SOLDIER'));
 }
 spawnTimer=8;
}
spawnWave();

// Joystick
const joy=document.getElementById('joystick'),stick=document.getElementById('stick');
let joyId=null,joyVec={x:0,y:0};
function joyMove(e){const r=joy.getBoundingClientRect();const p=e.touches?e.touches[0]:e;let x=p.clientX-(r.left+r.width/2),y=p.clientY-(r.top+r.height/2);const l=Math.hypot(x,y),m=r.width*.32;if(l>m){x=x/l*m;y=y/l*m}stick.style.transform=`translate(${x}px,${y}px)`;joyVec={x:x/m,y:y/m}}
joy.addEventListener('pointerdown',e=>{joyId=e.pointerId;joy.setPointerCapture(e.pointerId);joyMove(e)});
joy.addEventListener('pointermove',e=>{if(e.pointerId===joyId)joyMove(e)});
joy.addEventListener('pointerup',()=>{joyId=null;joyVec={x:0,y:0};stick.style.transform=''});

// Abilities
function useSkill(){if(!running||player.dead||player.skillCd>0)return;player.skillCd=7;player.flash=0.35;
 for(const e of red.concat(towers.filter(t=>t.team==='red'))){if(!e.dead&&dist(player,e)<180)e.hp-=85}
}
function useUlt(){if(!running||player.dead||player.ultCd>0||player.mp<60)return;player.ultCd=12;player.mp-=60;
 let target=null,best=999;for(const e of red){if(!e.dead){const d=dist(player,e);if(d<best){best=d;target=e}}}
 if(target){target.hp-=150;target.flash=.2}else{
  for(const t of towers)if(!t.dead&&t.team==='red'&&dist(player,t)<180)t.hp-=150;
 }
}
function attack(){if(!running||player.dead||player.attackCd>0)return;player.attackCd=.55;
 let target=null,best=220;for(const e of red){if(!e.dead){const d=dist(player,e);if(d<best){best=d;target=e}}}
 if(!target)for(const t of towers)if(!t.dead&&t.team==='red'&&dist(player,t)<220){target=t;best=dist(player,t)}
 if(target)projectiles.push({team:'blue',x:player.x,y:player.y,vx:0,vy:0,tx:target.x,ty:target.y,target,life:1,damage:42});
}
document.getElementById('skill1').onclick=useSkill;document.getElementById('skill2').onclick=useUlt;document.getElementById('attack').onclick=attack;
addEventListener('mousedown',e=>{if(running&&e.clientX>cw*.55)attack()});

function moveUnit(u,dx,dy,speed){
 u.vx=dx*speed;u.vy=dy*speed;u.x=clamp(u.x+u.vx,u.r,W-u.r);u.y=clamp(u.y+u.vy,u.r,H-u.r);
 // keep out of jungle rivers / not essential
}
function nearest(list,u,max=999){let n=null,d=max;for(const v of list){if(v.dead)continue;const z=dist(u,v);if(z<d){d=z;n=v}}return n}

function update(dt){
 if(!running)return;
 time-=dt;if(time<0)time=0;
 spawnTimer-=dt;if(spawnTimer<=0)spawnWave();
 for(const u of [...blue,...red]){if(u.attackCd>0)u.attackCd-=dt;if(u.skillCd>0)u.skillCd-=dt;if(u.ultCd>0)u.ultCd-=dt;if(u.flash>0)u.flash-=dt;if(u.respawn>0){u.respawn-=dt;if(u.respawn<=0){u.dead=false;u.hp=u.maxHp;u.x=u.team==='blue'?100:1100;u.y=350}}if(u.hp<=0&&!u.dead){u.dead=true;u.respawn=6;if(u.team===player.team){deaths++;if(u===player){} }else{kills++;blueKills++;blueScore()}}}

 // player
 if(!player.dead){
  let dx=joyVec.x+(keys.d?1:0)-(keys.a?1:0),dy=joyVec.y+(keys.s?1:0)-(keys.w?1:0);const l=Math.hypot(dx,dy);if(l>.1){dx/=l;dy/=l;player.angle=Math.atan2(dy,dx);moveUnit(player,dx,dy,175)}
  player.mp=clamp(player.mp+dt*3,0,100);
 }
 // AI allies and enemies
 for(let i=1;i<blue.length;i++){const u=blue[i];if(u.dead)continue;const lane=i===1?-90:90;let target=nearest(red,u,280);if(!target)target=nearest(red,u,999);if(target&&dist(u,target)<190){u.angle=Math.atan2(target.y-u.y,target.x-u.x);if(u.attackCd<=0){u.attackCd=1.2;projectiles.push({team:'blue',x:u.x,y:u.y,target,damage:18,tx:target.x,ty:target.y,life:1})}}else{const tx=1000,ty=350+lane;moveToward(u,tx,ty,70)}}
 for(const u of red){if(u.dead)continue;let target=nearest(blue,u,260);if(target&&dist(u,target)<190){u.angle=Math.atan2(target.y-u.y,target.x-u.x);if(u.attackCd<=0){u.attackCd=1.05;projectiles.push({team:'red',x:u.x,y:u.y,target,damage:16,tx:target.x,ty:target.y,life:1})}}else{moveToward(u,200,350+(u===red[1]?-90:u===red[2]?90:0),62)}}

 // minions
 for(const m of minions){if(m.dead)continue;if(m.hp<=0){m.dead=true;continue}let enemy=m.team==='blue'?red.concat(towers.filter(t=>t.team==='red')):blue.concat(towers.filter(t=>t.team==='blue'));let t=nearest(enemy,m,150);if(t){moveToward(m,t.x,t.y,24);if(dist(m,t)<35&&m.attackCd<=0){m.attackCd=.9;t.hp-=10}}else moveToward(m,m.team==='blue'?1150:50,350,42)}

 // towers
 for(const t of towers){if(t.dead)continue;if(t.hp<=0){t.dead=true;t.respawn=999;continue}t.cd-=dt;let foes=t.team==='blue'?red:minions.filter(m=>m.team==='red').concat(red);let n=nearest(foes,t,230);if(n&&t.cd<=0){t.cd=.8;projectiles.push({team:t.team,x:t.x,y:t.y,target:n,damage:38,tx:n.x,ty:n.y,life:1})}}

 // projectiles
 for(const p of projectiles){p.life-=dt;if(p.target&&!p.target.dead){const a=Math.atan2(p.target.y-p.y,p.target.x-p.x);p.vx=Math.cos(a)*310;p.vy=Math.sin(a)*310;p.x+=p.vx*dt;p.y+=p.vy*dt;if(dist(p,p.target)<15){p.target.hp-=p.damage;p.life=-1;if(p.target.hp<=0&&!p.target.dead){if(p.team==='blue'&&p.target.team==='red')blueKills++;if(p.team==='red'&&p.target.team==='blue')redKills++;blueScore()}}}else p.life=-1}
 for(let i=projectiles.length-1;i>=0;i--)if(projectiles[i].life<=0)projectiles.splice(i,1);

 updateHud();checkEnd();
}
function moveToward(u,x,y,speed){const d=Math.hypot(x-u.x,y-u.y);if(d>5){u.angle=Math.atan2(y-u.y,x-u.x);moveUnit(u,(x-u.x)/d,(y-u.y)/d,speed)}}

function checkEnd(){
 const blueBase=towers.filter(t=>t.team==='blue').every(t=>t.dead),redBase=towers.filter(t=>t.team==='red').every(t=>t.dead);
 if(redBase||blueBase||time<=0){
  running=false;ended=true;
  const win=redBase||(time<=0&&blueKills>=redKills);
  document.getElementById('result').classList.remove('hidden');
  document.getElementById('resultTitle').textContent=win?'VICTORY':'DEFEAT';
  document.getElementById('resultTitle').style.color=win?'#e9bd68':'#df6a78';
  document.getElementById('resultStats').textContent=`${180-Math.ceil(time)} sec  ·  ${kills} kills  ·  ${deaths} deaths`;
 }
}
function updateHud(){document.getElementById('hpBar').style.width=(player.hp/player.maxHp*100)+'%';document.getElementById('mpBar').style.width=(player.mp/player.maxMp*100)+'%';document.getElementById('kda').textContent=`${kills} / ${deaths} / ${assists}`;const m=Math.floor(time/60),s=Math.floor(time%60);document.getElementById('clock').textContent=`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`}

function draw(){
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,cw,ch);
 const scale=Math.max(cw/W,ch/H)*1.05,ox=cw/2-(camera.x||W/2)*scale,oy=ch/2-(camera.y||H/2)*scale;
 ctx.save();ctx.translate(ox,oy);ctx.scale(scale,scale);
 drawMap();
 for(const t of towers)drawTower(t);
 for(const m of minions)if(!m.dead)drawUnit(m);
 for(const u of blue.concat(red))if(!u.dead)drawUnit(u);
 for(const p of projectiles)drawProjectile(p);
 ctx.restore();
}
function drawMap(){
 ctx.fillStyle='#172c35';ctx.fillRect(0,0,W,H);
 // grass patches
 ctx.fillStyle='#1d3a3e';for(let x=0;x<W;x+=120)for(let y=0;y<H;y+=120){if((x/120+y/120)%2===0)ctx.fillRect(x,y,120,120)}
 // river
 ctx.save();ctx.globalAlpha=.7;ctx.fillStyle='#2a5963';ctx.beginPath();ctx.moveTo(0,300);ctx.bezierCurveTo(280,250,420,390,600,350);ctx.bezierCurveTo(790,310,930,420,1200,330);ctx.lineTo(1200,390);ctx.bezierCurveTo(930,480,780,380,600,410);ctx.bezierCurveTo(420,450,280,310,0,360);ctx.closePath();ctx.fill();ctx.restore();
 // lanes
 ctx.strokeStyle='rgba(169,193,159,.12)';ctx.lineWidth=70;ctx.setLineDash([10,18]);ctx.beginPath();ctx.moveTo(80,350);ctx.lineTo(1120,350);ctx.moveTo(80,350);ctx.lineTo(320,350);ctx.lineTo(600,100);ctx.lineTo(1120,100);ctx.moveTo(80,350);ctx.lineTo(320,350);ctx.lineTo(600,600);ctx.lineTo(1120,600);ctx.stroke();ctx.setLineDash([]);
 // bases
 ctx.fillStyle='#1b5575';ctx.beginPath();ctx.arc(70,350,85,0,Math.PI*2);ctx.fill();ctx.fillStyle='#71364c';ctx.beginPath();ctx.arc(1130,350,85,0,Math.PI*2);ctx.fill();
 // base details
 ctx.strokeStyle='rgba(126,225,239,.25)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(70,350,50,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='rgba(255,150,161,.25)';ctx.beginPath();ctx.arc(1130,350,50,0,Math.PI*2);ctx.stroke();
}
function drawTower(t){if(t.dead)return;ctx.save();ctx.translate(t.x,t.y);ctx.fillStyle=t.team==='blue'?'#4c91ac':'#9a5364';ctx.beginPath();ctx.moveTo(0,-32);ctx.lineTo(28,-10);ctx.lineTo(22,28);ctx.lineTo(-22,28);ctx.lineTo(-28,-10);ctx.closePath();ctx.fill();ctx.fillStyle='#d7eef0';ctx.beginPath();ctx.moveTo(0,-22);ctx.lineTo(18,-5);ctx.lineTo(0,5);ctx.lineTo(-18,-5);ctx.closePath();ctx.fill();ctx.restore();}
function drawUnit(u){ctx.save();ctx.translate(u.x,u.y);if(u.flash>0){ctx.globalAlpha=.7;ctx.scale(1.25,1.25)}ctx.rotate(u.angle||0);ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(0,12,u.r*1.05,u.r*.55,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=u.team==='blue'?(u===player?'#72bcd1':'#3d91a7'):(u.name==='SOLDIER'?'#bf5d66':'#a44a58');ctx.beginPath();ctx.arc(0,0,u.r,0,Math.PI*2);ctx.fill();ctx.fillStyle=u.team==='blue'?'#bceaf0':'#ffd0c7';ctx.beginPath();ctx.moveTo(u.r*.2,-u.r*.7);ctx.lineTo(u.r*.8,0);ctx.lineTo(u.r*.2,u.r*.7);ctx.closePath();ctx.fill();ctx.rotate(-(u.angle||0));if(u.name!=='SOLDIER'){ctx.fillStyle='rgba(5,12,18,.8)';ctx.fillRect(-22,-u.r-16,44,5);ctx.fillStyle=u.team==='blue'?'#69d46d':'#db6971';ctx.fillRect(-21,-u.r-15,42*(u.hp/u.maxHp),3)}ctx.restore();}
function drawProjectile(p){ctx.fillStyle=p.team==='blue'?'#82dcf1':'#ed7d86';ctx.beginPath();ctx.arc(p.x,p.y,5,0,Math.PI*2);ctx.fill();ctx.fillStyle='rgba(255,255,255,.5)';ctx.beginPath();ctx.arc(p.x,p.y,2,0,Math.PI*2);ctx.fill()}

function loop(t){const dt=Math.min((t-last)/1000||0,.033);last=t;update(dt);draw();requestAnimationFrame(loop)}
requestAnimationFrame(loop);

document.getElementById('startBtn').onclick=()=>{document.getElementById('menu').classList.add('hidden');document.getElementById('hud').classList.remove('hidden');reset();running=true;last=performance.now()};
document.getElementById('againBtn').onclick=()=>{document.getElementById('result').classList.add('hidden');document.getElementById('hud').classList.remove('hidden');reset();running=true};
})();
