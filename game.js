(() => {
'use strict';
const $=s=>document.querySelector(s);
const canvas=$('#pitch'),ctx=canvas.getContext('2d');
const W=1200,H=700,GOAL_L=72,GOAL_R=W-72;
let scaleX=1,scaleY=1,mode='menu',paused=false,sound=true,matchTime=0,last=0,goalCooldown=0;
const teams=[
 {code:'FRA',name:'France',flag:'🇫🇷',color:'#2055a5',short:'#f4f4ef'},
 {code:'BRA',name:'Brazil',flag:'🇧🇷',color:'#f3d23d',short:'#1d58a7'},
 {code:'ARG',name:'Argentina',flag:'🇦🇷',color:'#78b6dd',short:'#edf0ea'},
 {code:'GER',name:'Germany',flag:'🇩🇪',color:'#303338',short:'#fff'},
 {code:'JPN',name:'Japan',flag:'🇯🇵',color:'#2762b4',short:'#e9444a'}
];
let homeTeam=teams[0],awayTeam=teams[1],players=[],ball={},score={h:0,a:0};
const keys={};

function initMenu(){
 const grid=$('#teamGrid');grid.innerHTML='';
 teams.forEach((t,i)=>{const b=document.createElement('button');b.className='team-choice'+(i===0?' selected':'');b.innerHTML=`<div><span>${t.flag===' #'?'⚫':t.flag}</span><b>${t.code}</b></div>`;b.onclick=()=>{document.querySelectorAll('.team-choice').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');homeTeam=t;$('#previewHome').textContent=t.code;updateTeams();};grid.appendChild(b)});
 updateTeams();
}
function updateTeams(){awayTeam=teams.find(t=>t.code!==homeTeam.code)||teams[1]; if(awayTeam===homeTeam)awayTeam=teams[1];$('#previewAway').textContent=awayTeam.code;$('#hudHome').textContent=homeTeam.code;$('#hudAway').textContent=awayTeam.code;$('#hudHomeFlag').textContent=homeTeam.flag;$('#hudAwayFlag').textContent=awayTeam.flag}
initMenu();

function resize(){const dpr=Math.min(devicePixelRatio||1,2);canvas.width=canvas.clientWidth*dpr;canvas.height=canvas.clientHeight*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);canvas._dpr=dpr}
addEventListener('resize',resize);

function makeTeam(side){const color=side==='h'?homeTeam:awayTeam;const dir=side==='h'?1:-1;const baseX=side==='h'?230:970;return [
 {side,role:'GK',x:side==='h'?95:1105,y:H/2,nx:0,ny:0,r:18},
 {side,role:'DEF',x:baseX,y:220,nx:0,ny:0,r:17},{side,role:'DEF',x:baseX,y:480,nx:0,ny:0,r:17},
 {side,role:'MID',x:baseX+210*dir,y:350,nx:0,ny:0,r:17},{side,role:'FWD',x:side==='h'?760:440,y:220,nx:0,ny:0,r:17},{side,role:'FWD',x:side==='h'?760:440,y:480,nx:0,ny:0,r:17}
 ].map((p,i)=>({...p,i,color,number:[1,4,5,8,9,11][i],vx:0,vy:0,homeX:p.x,homeY:p.y,controlled:i===3}))}
function resetPositions(kickoff='h'){
 players=[...makeTeam('h'),...makeTeam('a')];
 ball={x:W/2,y:H/2,vx:0,vy:0,r:10};
 const kicker=players.find(p=>p.side===kickoff&&p.role==='MID');kicker.x=W/2+(kickoff==='h'?55:-55);kicker.y=H/2;
}
function startMatch(){$('#menu').classList.add('hidden');$('#game').classList.remove('hidden');mode='game';paused=false;score={h:0,a:0};matchTime=0;goalCooldown=180;resetPositions();resize();last=performance.now();requestAnimationFrame(loop)}
$('#playBtn').onclick=startMatch;

function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function getControlled(){return players.find(p=>p.side==='h'&&p.controlled)||players.find(p=>p.side==='h')}
function setNearestControl(){let best=null,bd=1e9;for(const p of players){if(p.side==='h'){const d=dist(p,ball);if(d<bd){bd=d;best=p}}}players.forEach(p=>p.controlled=false);if(best)best.controlled=true}

function update(dt){
 if(goalCooldown>0){goalCooldown-=dt;if(goalCooldown<=0){} }else matchTime+=dt/60;
 const human=getControlled();
 let dx=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);
 let dy=(keys.ArrowDown||keys.KeyS?1:0)-(keys.ArrowUp||keys.KeyW?1:0);
 if(dx||dy){const m=Math.hypot(dx,dy);dx/=m||1;dy/=m||1}
 for(const p of players){
  if(p.side==='h'){
   if(p.controlled){p.vx+=dx*.75;p.vy+=dy*.75}
   else {const tx=p.homeX+(ball.x-W/2)*.12,ty=p.homeY+(ball.y-H/2)*.18;const mx=tx-p.x,my=ty-p.y,l=Math.hypot(mx,my);if(l>5){p.vx+=(mx/l)*.28;p.vy+=(my/l)*.28}}
  }else{
   let tx,ty;
   if(p.role==='GK'){tx=1105+(ball.x>900?(ball.x-900)*.12:0);ty=clamp(ball.y,250,450)}
   else {tx=p.homeX+(ball.x-W/2)*.16+(p.role==='FWD'?Math.max(0,(W/2-ball.x)*.08):0);ty=p.homeY+(ball.y-H/2)*.25}
   const mx=tx-p.x,my=ty-p.y,l=Math.hypot(mx,my);if(l>4){p.vx+=(mx/l)*.34;p.vy+=(my/l)*.34}
  }
  p.vx*=.86;p.vy*=.86;const sp=Math.hypot(p.vx,p.vy);if(sp>5.2){p.vx=p.vx/sp*5.2;p.vy=p.vy/sp*5.2}
  p.x=clamp(p.x+p.vx,38,W-38);p.y=clamp(p.y+p.vy,38,H-38);
 }
 // ball physics
 ball.vx*=.988;ball.vy*=.988;ball.x+=ball.vx;ball.y+=ball.vy;
 for(const p of players){const d=dist(p,ball);if(d<p.r+ball.r){const nx=(ball.x-p.x)/(d||1),ny=(ball.y-p.y)/(d||1);ball.x=p.x+nx*(p.r+ball.r);ball.y=p.y+ny*(p.r+ball.r);ball.vx+=nx*.9+p.vx*.42;ball.vy+=ny*.9+p.vy*.42}}
 if(ball.y<38||ball.y>H-38){ball.y=clamp(ball.y,38,H-38);ball.vy*=-.78}
 // side lines and goal openings
 if(ball.x<38){if(ball.y>H/2-92&&ball.y<H/2+92&&goalCooldown<=0)goal('a');else{ball.x=38;ball.vx*=-.72}}
 if(ball.x>W-38){if(ball.y>H/2-92&&ball.y<H/2+92&&goalCooldown<=0)goal('h');else{ball.x=W-38;ball.vx*=-.72}}
 setNearestControl();
}

function goal(side){goalCooldown=180;score[side]++;$('#hudScore').textContent=`${score.h} - ${score.a}`;const banner=$('#goalBanner');banner.textContent='GOAL!';banner.classList.remove('hidden');beep(220,.22);setTimeout(()=>banner.classList.add('hidden'),1500);resetPositions(side==='h'?'a':'h');}

function playerAction(type){if(paused||goalCooldown>0)return;const p=getControlled();const d=ball?dist(p,ball):99;if(d>85)return;let tx,ty;
 if(keys.ArrowUp||keys.KeyW)ty=-1;else if(keys.ArrowDown||keys.KeyS)ty=1;else ty=0;
 if(keys.ArrowLeft||keys.KeyA)tx=-1;else if(keys.ArrowRight||keys.KeyD)tx=1;else tx=1;
 if(type==='shoot'){ball.vx+=(tx||1)*11+(p.vx||0);ball.vy+=(ty||0)*11+(p.vy||0);beep(180,.08)}
 else{const target=players.filter(q=>q.side==='h'&&q!==p).sort((a,b)=>dist(a,ball)-dist(b,ball))[0];if(target){ball.vx+=(target.x-ball.x)*.055+p.vx*.3;ball.vy+=(target.y-ball.y)*.055+p.vy*.3}beep(140,.06)}
}

function beep(freq,duration){if(!sound)return;try{const ac=beep.ac||(beep.ac=new (window.AudioContext||window.webkitAudioContext)());const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=freq;o.type='sine';g.gain.setValueAtTime(.035,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+duration);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+duration)}catch(e){}}

function drawPitch(){ctx.clearRect(0,0,canvas.clientWidth,canvas.clientHeight);const sx=canvas.clientWidth/W,sy=canvas.clientHeight/H;ctx.save();ctx.scale(sx,sy);
 ctx.fillStyle='#2f7a4b';ctx.fillRect(0,0,W,H);
 for(let x=0;x<W;x+=120){ctx.fillStyle=Math.floor(x/120)%2?'rgba(255,255,255,.025)':'rgba(0,0,0,.035)';ctx.fillRect(x,0,120,H)}
 ctx.strokeStyle='rgba(238,245,232,.88)';ctx.lineWidth=5;ctx.strokeRect(38,38,W-76,H-76);
 ctx.beginPath();ctx.moveTo(W/2,38);ctx.lineTo(W/2,H-38);ctx.stroke();ctx.beginPath();ctx.arc(W/2,H/2,85,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(W/2,H/2,4,0,Math.PI*2);ctx.fillStyle='rgba(238,245,232,.9)';ctx.fill();
 ctx.strokeRect(38,H/2-150,170,300);ctx.strokeRect(38,H/2-82,62,164);ctx.strokeRect(W-208,H/2-150,170,300);ctx.strokeRect(W-100,H/2-82,62,164);
 ctx.beginPath();ctx.arc(W/2,38,45,0,Math.PI);ctx.stroke();ctx.beginPath();ctx.arc(W/2,H-38,45,Math.PI,0);ctx.stroke();
 ctx.fillStyle='#edf1dc';ctx.fillRect(4,H/2-92,34,184);ctx.fillRect(W-38,H/2-92,34,184);ctx.strokeStyle='#edf1dc';ctx.lineWidth=3;ctx.strokeRect(38,H/2-92,-34,184);ctx.strokeRect(W-38,H/2-92,34,184);
 for(const p of players){drawPlayer(p)}
 ctx.beginPath();ctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2);ctx.fillStyle='#f7f7ee';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#263336';ctx.stroke();ctx.beginPath();ctx.moveTo(ball.x-4,ball.y-3);ctx.lineTo(ball.x+4,ball.y+3);ctx.moveTo(ball.x+4,ball.y-3);ctx.lineTo(ball.x-4,ball.y+3);ctx.stroke();
 ctx.restore();
}
function drawPlayer(p){ctx.save();ctx.translate(p.x,p.y);ctx.beginPath();ctx.ellipse(0,12,p.r+2,7,0,0,Math.PI*2);ctx.fillStyle='rgba(0,0,0,.22)';ctx.fill();ctx.beginPath();ctx.arc(0,0,p.r,0,Math.PI*2);ctx.fillStyle=p.color.color;ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=p.controlled?'#d9ff43':'rgba(255,255,255,.72)';ctx.stroke();ctx.fillStyle=p.controlled?'#0b1718':'#fff';ctx.font='800 10px Inter';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(p.number,0,1);ctx.restore()}

function loop(now){if(mode!=='game')return;if(!paused){const dt=Math.min((now-last)/16.67,2)||1;update(dt)}drawPitch();last=now;requestAnimationFrame(loop)}

addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)||e.code.startsWith('Key'))e.preventDefault();keys[e.code]=true;if(e.code==='KeyX'||e.code==='Space')playerAction('shoot');if(e.code==='KeyZ'||e.code==='KeyJ')playerAction('pass');if(e.code==='Escape')togglePause()});
addEventListener('keyup',e=>keys[e.code]=false);
// touch dpad
 document.querySelectorAll('.dpad button').forEach(b=>{const code=b.dataset.key;const on=e=>{e.preventDefault();keys[code]=true};const off=e=>{e.preventDefault();keys[code]=false};b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off)});
$('#shootTouch').onpointerdown=e=>{e.preventDefault();playerAction('shoot')};$('#passTouch').onpointerdown=e=>{e.preventDefault();playerAction('pass')};

function togglePause(){if(mode!=='game')return;paused=!paused;$('#pausePanel').classList.toggle('hidden',!paused)}
$('#pauseBtn').onclick=togglePause;$('#resumeBtn').onclick=togglePause;$('#restartBtn').onclick=()=>{paused=false;$('#pausePanel').classList.add('hidden');score={h:0,a:0};matchTime=0;$('#hudScore').textContent='0 - 0';resetPositions()};$('#quitBtn').onclick=()=>{paused=false;mode='menu';$('#pausePanel').classList.add('hidden');$('#game').classList.add('hidden');$('#menu').classList.remove('hidden')};$('#soundBtn').onclick=()=>{sound=!sound;$('#soundBtn').textContent=sound?'♪':'×'};

setInterval(()=>{if(mode==='game'&&!paused){const total=Math.floor(matchTime*1.5);const m=String(Math.floor(total/60)).padStart(2,'0'),s=String(total%60).padStart(2,'0');$('#clock').textContent=`${m}:${s}`}},500);
})();
