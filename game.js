(() => {
'use strict';
const $=s=>document.querySelector(s), canvas=$('#pitch'), ctx=canvas.getContext('2d');
const W=1200,H=700;
const teams=[
 {code:'FRA',name:'France',flag:'🇫🇷',color:'#2055a5',short:'#eef2ef'},
 {code:'BRA',name:'Brazil',flag:'🇧🇷',color:'#f3d23d',short:'#1d58a7'},
 {code:'ARG',name:'Argentina',flag:'🇦🇷',color:'#78b6dd',short:'#edf0ea'},
 {code:'GER',name:'Germany',flag:'🇩🇪',color:'#303338',short:'#fff'},
 {code:'JPN',name:'Japan',flag:'🇯🇵',color:'#2762b4',short:'#e9444a'}
];
let home=teams[0],away=teams[1],mode='menu',paused=false,matchTime=0,score={h:0,a:0},stats={h:{shots:0,passes:0,possession:0},a:{shots:0,passes:0,possession:0}},players=[],ball,goalCooldown=0,matchState='match',last=0,camera={x:0,y:0};
const keys={},joy={x:0,y:0,sprinting:false};

function initMenu(){const grid=$('#teamGrid');grid.innerHTML='';teams.forEach((t,i)=>{const b=document.createElement('button');b.className='team-choice'+(i===0?' selected':'');b.innerHTML=`<div><span>${t.flag}</span><b>${t.code}</b></div>`;b.onclick=()=>{document.querySelectorAll('.team-choice').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');home=t;updateTeams()};grid.appendChild(b)});updateTeams()}
function updateTeams(){away=teams.find(t=>t!==home)||teams[1];$('#previewHome').textContent=home.code;$('#previewAway').textContent=away.code;$('#hudHome').textContent=home.code;$('#hudAway').textContent=away.code;$('#hudHomeFlag').textContent=home.flag;$('#hudAwayFlag').textContent=away.flag}
initMenu();

function resize(){const dpr=Math.min(devicePixelRatio||1,2),r=canvas.getBoundingClientRect();canvas.width=r.width*dpr;canvas.height=r.height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}
addEventListener('resize',resize);

function makeTeam(side){const team=side==='h'?home:away,dir=side==='h'?1:-1;const formation=[['GK',90,350],['DEF',280,205],['DEF',280,495],['MID',470,350],['FWD',740,210],['FWD',740,490]];return formation.map((f,i)=>{let x=side==='h'?f[1]:W-f[1],y=f[2];if(side==='a'&&f[0]!=='GK')x=W-f[1];return {side,role:f[0],x,y,homeX:x,homeY:y,vx:0,vy:0,r:17,number:[1,4,5,8,9,11][i],team,controlled:false,stamina:100,anim:0,action:'',slide:0,possess:false}})}
function resetPositions(kickoff='h'){players=[...makeTeam('h'),...makeTeam('a')];ball={x:W/2,y:H/2,vx:0,vy:0,r:9,owner:null,spin:0};const mid=players.find(p=>p.side===kickoff&&p.role==='MID');if(mid){mid.x=W/2+(kickoff==='h'?42:-42);mid.y=H/2;ball.owner=mid;mid.possess=true}switchNearest(true)}
function switchNearest(initial=false){const candidates=players.filter(p=>p.side==='h'&&p.role!=='GK');if(!candidates.length)return;const current=candidates.findIndex(p=>p.controlled);players.forEach(p=>p.controlled=false);const p=initial||current<0?candidates.slice().sort((a,b)=>dist(a,ball)-dist(b,ball))[0]:candidates[(current+1)%candidates.length];p.controlled=true}

function startMatch(){mode='game';matchState='match';$('#menu').classList.add('hidden');$('#game').classList.remove('hidden');paused=false;matchTime=0;score={h:0,a:0};stats={h:{shots:0,passes:0,possession:0},a:{shots:0,passes:0,possession:0}};goalCooldown=120;resetPositions();resize();last=performance.now();requestAnimationFrame(loop)}
$('#playBtn').onclick=startMatch;

function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
const ATTACK_DIRECTION=Object.freeze({h:1,a:-1});
function attackDirection(side){return ATTACK_DIRECTION[side]||0}
function ownGoal(side){return {x:side==='h'?8:W-8,y:H/2}}
function opponentGoal(side){return {x:side==='h'?W-8:8,y:H/2}}
function getControlled(){return players.find(p=>p.controlled)||players.find(p=>p.side==='h')}

function update(dt){
 matchTime+=dt/60;if(matchTime>=5400){matchTime=5400;endMatch();return}if(matchTime>=2700&&matchState==='match'){matchTime=2700;showHalfTime();return}
 if(goalCooldown>0)goalCooldown-=dt;
 let kx=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0)+(joy.x||0),ky=(keys.ArrowDown||keys.KeyS?1:0)-(keys.ArrowUp||keys.KeyW?1:0)+(joy.y||0);const km=Math.hypot(kx,ky);if(km>1){kx/=km;ky/=km}if(km>0.08){}
 const human=getControlled();
 if(human){const sprint=(keys.ShiftLeft||keys.ShiftRight||joy.sprinting)&&human.stamina>3;const speed=sprint?5.6:3.55;if(km>0.08){human.vx+=(kx*speed-human.vx)*.22;human.vy+=(ky*speed-human.vy)*.22;human.anim+=dt*.38*(sprint?1.5:1);human.stamina-=dt*(sprint?.25:.03)}else{human.vx*=.82;human.vy*=.82}human.stamina=clamp(human.stamina+.045,0,100)}
 for(const p of players){
  if(p!==human||p.side==='a'){
   let tx=p.homeX,ty=p.homeY;
   if(p.role==='GK'){const own=ownGoal(p.side);tx=own.x+attackDirection(p.side)*87;ty=clamp(ball.y,270,430)}
   else if(p.side==='h'){tx=p.homeX+(ball.x-W/2)*.14+(p.role==='FWD'?(ball.x-W/2)*.16:0);ty=p.homeY+(ball.y-H/2)*.22}
   else{tx=p.homeX-(ball.x-W/2)*.12-(p.role==='FWD'?(ball.x-W/2)*.12:0);ty=p.homeY-(ball.y-H/2)*.22}
   if(p.role!=='GK'){const nearest=dist(p,ball)<dist(players.filter(q=>q.side===p.side&&q.role!=='GK').sort((a,b)=>dist(a,ball)-dist(b,ball))[0]||p,ball)?1:0;if(nearest||dist(p,ball)<150){tx=ball.x+(p.side==='h'?-18:18);ty=ball.y}}
   const dx=tx-p.x,dy=ty-p.y,l=Math.hypot(dx,dy),speed=p.role==='GK'?2.8:3.05;if(l>7){p.vx+=(dx/l*speed-p.vx)*.09;p.vy+=(dy/l*speed-p.vy)*.09;p.anim+=dt*.24}else{p.vx*=.8;p.vy*=.8}
  }
  p.vx*=.96;p.vy*=.96;p.x=clamp(p.x+p.vx,38,W-38);p.y=clamp(p.y+p.vy,38,H-38);if(p.slide>0)p.slide-=dt;
 }
 // possession and ball
 if(!ball.owner){ball.vx*=.985;ball.vy*=.985;ball.spin*=.98;ball.x+=ball.vx;ball.y+=ball.vy}
 else{let o=ball.owner;o.x=clamp(o.x,45,W-45);o.y=clamp(o.y,45,H-45);const angle=Math.atan2(o.vy||0,o.vx||1);ball.x=o.x+Math.cos(angle)*22;ball.y=o.y+Math.sin(angle)*22}
 for(const p of players){if(p===ball.owner)continue;const d=dist(p,ball);if(d<p.r+ball.r+2&&(!ball.owner||Math.abs(p.vx)+Math.abs(p.vy)>1.2)){if(!ball.owner||p.side!==ball.owner.side){takePossession(p)}}}
 // boundary and goals
 if(ball.y<38||ball.y>H-38){ball.y=clamp(ball.y,38,H-38);ball.vy*=-.72}
 if(ball.x<38){if(ball.y>258&&ball.y<442&&goalCooldown<=0)goal('a');else{ball.x=38;ball.vx*=-.72}}
 if(ball.x>W-38){if(ball.y>258&&ball.y<442&&goalCooldown<=0)goal('h');else{ball.x=W-38;ball.vx*=-.72}}
 const controlled=getControlled();if(controlled){camera.x+=(controlled.x-W/2*.18-camera.x)*.035;camera.y+=(controlled.y-H/2*.12-camera.y)*.035}
 if(ball.owner&&ball.owner.side==='h')stats.h.possession+=dt/60;if(ball.owner&&ball.owner.side==='a')stats.a.possession+=dt/60;

 // Team AI: outfield players shoot toward their opponent's goal; goalkeepers only pass.
 if(ball.owner){const p=ball.owner;if(p!==human){p.aiTimer=(p.aiTimer||0)-dt;if(p.aiTimer<=0){p.aiTimer=35+((p.number*17+p.x)%45);if(p.role==='GK')passBallForPlayer(p,true);else safeAiShot(p)}}}
}

function takePossession(p){if(ball.owner)ball.owner.possess=false;ball.owner=p;p.possess=true;ball.vx=0;ball.vy=0;p.aiTimer=50;p.action='receive';setTimeout(()=>p.action='',180)}

function validShotDirection(p,target){if(!p||p.role==='GK')return false;const goal=opponentGoal(p.side),direction=attackDirection(p.side);if(!goal||target!==goal&&dist(target,goal)>1)return false;const dx=goal.x-p.x;return direction!==0&&dx*direction>0}
function executeShot(p,targetY=H/2){if(!p||p.role==='GK')return false;if(ball.owner!==p&&dist(p,ball)>52)return false;
 const goal=opponentGoal(p.side);const target={x:goal.x,y:clamp(targetY,270,430)};
 if(!validShotDirection(p,goal))return false;
 const dx=target.x-p.x,dy=target.y-p.y,l=Math.hypot(dx,dy)||1;
 ball.owner=null;p.possess=false;ball.vx=dx/l*15;ball.vy=dy/l*15;ball.spin=p.side==='h'?3:-3;
 stats[p.side].shots++;p.action='shoot';setTimeout(()=>p.action='',260);return true
}
function safeAiShot(p){if(!p||p.role==='GK')return false;
 const goal=opponentGoal(p.side),direction=attackDirection(p.side);const forward=(goal.x-p.x)*direction;
 if(!validShotDirection(p,goal))return false;
 if(forward<220&&Math.random()>0.32)return passBallForPlayer(p,false);
 const variance=(Math.random()-.5)*58;
 return executeShot(p,clamp(goal.y+variance,270,430))
}
function passBallForPlayer(p,through=false){if(!p||p.role==='GK'&&!through&&ball.owner!==p)return false;if(ball.owner!==p&&dist(p,ball)>50)return false;
 const direction=attackDirection(p.side);
 const candidates=players.filter(q=>q.side===p.side&&q!==p&&q.role!=='GK');
 let target=candidates.filter(q=>(q.x-p.x)*direction>=-20).sort((a,b)=>{const ad=(a.x-p.x)*direction,bd=(b.x-p.x)*direction;const aa=through?Math.abs(ad):dist(a,p),ba=through?Math.abs(bd):dist(b,p);return aa-ba})[0];
 if(!target&&candidates.length)target=candidates.sort((a,b)=>dist(a,p)-dist(b,p))[0];
 if(!target)return false;
 const dx=target.x-p.x,dy=target.y-p.y,l=Math.hypot(dx,dy)||1;
 ball.owner=null;p.possess=false;ball.vx=dx/l*(through?9:7)+dx*.012;ball.vy=dy/l*(through?9:7)+dy*.012;
 stats[p.side].passes++;p.action='pass';setTimeout(()=>p.action='',220);return true
}
function passBall(through=false){const p=getControlled();if(!p)return;if(p.role==='GK')return passBallForPlayer(p,true);passBallForPlayer(p,through)}
function shootBall(){const p=getControlled();if(!p)return;const ty=clamp(H/2+(joy.y||0)*220,270,430);executeShot(p,ty)}
function tackle(p){if(p.slide>0)return;p.slide=240;p.action='slide';const others=players.filter(q=>q!==p&&dist(q,p)<55);for(const q of others){if(q.side!=='h'&&ball.owner===q){ball.owner=null;q.possess=false;ball.vx=p.vx*1.4+10*(p.x<q.x?1:-1);ball.vy=p.vy*1.3}}setTimeout(()=>p.action='',240)}
function switchPlayer(){switchNearest()}

function goal(side){goalCooldown=180;score[side]++;$('#hudScore').textContent=`${score.h} - ${score.a}`;$('#goalBanner').textContent='GOAL!';$('#goalBanner').classList.remove('hidden');setTimeout(()=>$('#goalBanner').classList.add('hidden'),1300);resetPositions(side==='h'?'a':'h')}

function showHalfTime(){paused=true;matchState='half';const panel=$('#matchPanel');panel.classList.remove('hidden');$('#matchPanelTitle').textContent='HALF TIME';$('#matchPanelScore').textContent=`${score.h} - ${score.a}`;showStats();$('#matchContinue').textContent='START SECOND HALF'}
function endMatch(){paused=true;matchState='full';const panel=$('#matchPanel');panel.classList.remove('hidden');$('#matchPanelTitle').textContent='FULL TIME';$('#matchPanelScore').textContent=`${score.h} - ${score.a}`;showStats();$('#matchContinue').textContent='RETURN TO MENU'}
$('#matchContinue').onclick=()=>{if(matchState==='half'){matchState='match';paused=false;$('#matchPanel').classList.add('hidden');resetPositions('a')}else{ $('#matchPanel').classList.add('hidden');quit() }};
function showStats(){const minutes=Math.floor(matchTime/60);const total=stats.h.possession+stats.a.possession||1;$('#matchStats').innerHTML=`<span>SHOTS<b>${stats.h.shots} — ${stats.a.shots}</b></span><span>PASSES<b>${stats.h.passes} — ${stats.a.passes}</b></span><span>POSSESSION<b>${Math.round(stats.h.possession/total*100)}% — ${Math.round(stats.a.possession/total*100)}%</b></span><small>${minutes}' simulated</small>`}

function drawPitch(){const cw=canvas.clientWidth,ch=canvas.clientHeight,sx=cw/W,sy=ch/H,uniform=Math.min(sx,sy);ctx.clearRect(0,0,cw,ch);ctx.save();ctx.scale(cw/W,ch/H);
 ctx.fillStyle='#24633c';ctx.fillRect(-100,-100,W+200,H+200);
 // stadium surroundings
 ctx.fillStyle='#16282a';ctx.fillRect(-20,-30,W+40,68);ctx.fillRect(-20,H-38,W+40,68);
 ctx.fillStyle='#0b1718';for(let x=0;x<W;x+=30){ctx.fillRect(x,-20,20,18);ctx.fillRect(x,H+2,20,18)}
 // grass mowing texture
 for(let x=38;x<W-38;x+=100){ctx.fillStyle=Math.floor((x-38)/100)%2?'rgba(255,255,255,.035)':'rgba(0,35,15,.055)';ctx.fillRect(x,38,100,H-76)}
 for(let i=0;i<420;i++){const x=(i*83)%1124+38,y=(i*137)%624+38;ctx.fillStyle=i%3?'rgba(16,85,45,.16)':'rgba(173,210,138,.12)';ctx.fillRect(x,y,1.5,5)}
 ctx.strokeStyle='rgba(246,248,238,.92)';ctx.lineWidth=4;ctx.strokeRect(38,38,W-76,H-76);ctx.beginPath();ctx.moveTo(W/2,38);ctx.lineTo(W/2,H-38);ctx.stroke();ctx.beginPath();ctx.arc(W/2,H/2,86,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(W/2,H/2,4,0,Math.PI*2);ctx.fillStyle='#f4f6ed';ctx.fill();
 ctx.strokeRect(38,H/2-150,170,300);ctx.strokeRect(38,H/2-82,62,164);ctx.strokeRect(W-208,H/2-150,170,300);ctx.strokeRect(W-100,H/2-82,62,164);ctx.beginPath();ctx.arc(208,H/2,4,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(W-208,H/2,4,0,Math.PI*2);ctx.fill();
 // goalposts
 ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.strokeRect(38,H/2-92,-34,184);ctx.strokeRect(W-38,H/2-92,34,184);ctx.lineWidth=2;ctx.strokeStyle='rgba(220,230,220,.5)';for(let y=H/2-88;y<H/2+88;y+=16){ctx.beginPath();ctx.moveTo(6,y);ctx.lineTo(38,y);ctx.moveTo(W-38,y);ctx.lineTo(W-6,y);ctx.stroke()}
 players.slice().sort((a,b)=>a.y-b.y).forEach(drawPlayer);drawBall();ctx.restore();
}

function drawPlayer(p){ctx.save();ctx.translate(p.x,p.y);const angle=Math.atan2(p.vy,p.vx),moving=Math.hypot(p.vx,p.vy)>.25,run=Math.sin(p.anim)*4;ctx.rotate(angle);
 ctx.fillStyle='rgba(0,0,0,.24)';ctx.beginPath();ctx.ellipse(0,13,17,7,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=p.team.short;ctx.fillRect(-8,7,6,13+(moving?run:0));ctx.fillRect(3,7,6,13-(moving?run:0));ctx.fillStyle='#1a2525';ctx.fillRect(-9,18+(moving?run:0),7,4);ctx.fillRect(3,18-(moving?run:0),7,4);
 ctx.fillStyle=p.team.color;ctx.beginPath();ctx.ellipse(0,-2,13,16,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=p.team.short;ctx.fillRect(-11,-5,22,5);
 ctx.fillStyle='#a96d48';ctx.beginPath();ctx.arc(-11,-2,4,0,7);ctx.arc(11,-2,4,0,7);ctx.fill();ctx.beginPath();ctx.arc(0,-13,7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#493120';ctx.beginPath();ctx.arc(0,-15,7,Math.PI,0);ctx.fill();
 ctx.fillStyle='#fff';ctx.font='800 8px Arial';ctx.textAlign='center';ctx.fillText(p.number,0,1);
 ctx.restore();if(p.controlled){ctx.save();ctx.strokeStyle='#d9ff43';ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x,p.y,24,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#d9ff43';ctx.beginPath();ctx.moveTo(p.x-6,p.y-31);ctx.lineTo(p.x+6,p.y-31);ctx.lineTo(p.x,p.y-24);ctx.fill();ctx.restore()}
}
function drawBall(){ctx.save();ctx.translate(ball.x,ball.y);ctx.rotate(ball.spin);ctx.beginPath();ctx.arc(0,0,ball.r,0,Math.PI*2);ctx.fillStyle='#f7f7ef';ctx.fill();ctx.strokeStyle='#263336';ctx.lineWidth=1.5;ctx.stroke();ctx.beginPath();ctx.moveTo(-5,-2);ctx.lineTo(5,-2);ctx.moveTo(0,-7);ctx.lineTo(0,7);ctx.stroke();ctx.restore()}

function loop(now){if(mode!=='game')return;if(!paused){const dt=Math.min((now-last)/16.67,2)||1;update(dt)}drawPitch();updateHUD();last=now;requestAnimationFrame(loop)}
function updateHUD(){const sec=Math.floor(matchTime);const m=String(Math.floor(sec/60)).padStart(2,'0'),s=String(sec%60).padStart(2,'0');$('#clock').textContent=`${m}:${s}`;$('#hudScore').textContent=`${score.h} - ${score.a}`;const p=getControlled();const bar=$('#staminaBar span');if(p&&bar)bar.style.width=p.stamina+'%'}

function togglePause(){if(mode!=='game'||matchState==='full')return;paused=!paused;$('#pausePanel').classList.toggle('hidden',!paused)}
function quit(){paused=false;mode='menu';$('#pausePanel').classList.add('hidden');$('#game').classList.add('hidden');$('#menu').classList.remove('hidden')}

addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)||e.code.startsWith('Key')||e.code.startsWith('Shift'))e.preventDefault();keys[e.code]=true;if(e.code==='KeyX'||e.code==='Space')shootBall();if(e.code==='KeyZ'||e.code==='KeyJ'||e.code==='KeyL')passBall(e.code==='KeyL');if(e.code==='KeyC'||e.code==='KeyQ')switchPlayer();if(e.code==='KeyV'||e.code==='KeyT')tackle(getControlled());if(e.code==='Escape')togglePause()});addEventListener('keyup',e=>keys[e.code]=false);
$('#shootTouch').onpointerdown=e=>{e.preventDefault();shootBall()};$('#passTouch').onpointerdown=e=>{e.preventDefault();passBall(false)};$('#throughTouch').onpointerdown=e=>{e.preventDefault();passBall(true)};$('#switchTouch').onpointerdown=e=>{e.preventDefault();switchPlayer()};$('#tackleTouch').onpointerdown=e=>{e.preventDefault();tackle(getControlled())};

const stick=$('#joystick'),knob=$('#joystickKnob');let stickActive=false;function stickMove(e){if(!stickActive)return;const r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,max=r.width*.32,l=Math.hypot(dx,dy)||1,m=Math.min(l,max),x=dx/l*m,y=dy/l*m;joy.x=x/max;joy.y=y/max;knob.style.transform=`translate(${x}px,${y}px)`}stick.onpointerdown=e=>{stickActive=true;stick.setPointerCapture(e.pointerId);stickMove(e)};stick.onpointermove=stickMove;stick.onpointerup=stick.onpointercancel=e=>{stickActive=false;joy.x=0;joy.y=0;knob.style.transform='translate(0,0)'};
$('#sprintTouch').onpointerdown=e=>{e.preventDefault();joy.sprinting=true};$('#sprintTouch').onpointerup=$('#sprintTouch').onpointercancel=()=>joy.sprinting=false;

$('#pauseBtn').onclick=togglePause;$('#resumeBtn').onclick=togglePause;$('#restartBtn').onclick=()=>{paused=false;matchState='match';$('#pausePanel').classList.add('hidden');$('#matchPanel').classList.add('hidden');score={h:0,a:0};matchTime=0;stats={h:{shots:0,passes:0,possession:0},a:{shots:0,passes:0,possession:0}};goalCooldown=120;$('#hudScore').textContent='0 - 0';resetPositions();last=performance.now()};$('#quitBtn').onclick=quit;
let soundEnabled=true;$('#soundBtn').onclick=()=>{soundEnabled=!soundEnabled;$('#soundBtn').textContent=soundEnabled?'♪':'×';$('#soundBtn').setAttribute('aria-pressed',String(soundEnabled))};
})();