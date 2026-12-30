/* SELAH — open world (top-down, free roam). Joystick / WASD / tap-to-walk. Canvas 2D, no assets. */
(function(){
const cv=document.getElementById('world'), cx=cv.getContext('2d');
const fxc=document.getElementById('fx'), fx=fxc.getContext('2d');
const WX=2400,WY=2200,BRY=1250;
const PLACES=[
  {id:'scroll',x:1050,y:1250,name:'The Campfire',sub:'Daily Questions'},
  {id:'tent',x:560,y:1125,name:'The Story Tent',sub:'Bible Stories'},
  {id:'rare',x:1000,y:600,name:'The Mountain',sub:'Rare Answer Climb'},
  {id:'links',x:1650,y:1250,name:'The Bridge',sub:'Cross Links'},
  {id:'heresy',x:2050,y:820,name:'The Watchtower',sub:'Spot the Heresy'},
  {id:'case',x:620,y:1700,name:'The Lamplighter',sub:'Passage Detective'},
  {id:'pond',x:700,y:960,minor:1,name:'Still Waters',sub:'A Selah pause'},
  {id:'meadow',x:1330,y:1790,minor:1,name:'The Sheepfold',sub:'Find the lost sheep'}
];
const PAL={g0:'#1c3025',g1:'#243b2c',g2:'#2f4b37',g3:'#3b5f43',path:'#7a6847',pathE:'#4f432e',water:'#1a3b44',waterL:'#6fc2b8',rock:'#55554e',rockD:'#3b3b36',wood:'#4a3322',woodL:'#7a5836',leaf:'#183a26',leafL:'#285c3a',olive:'#4b6b46',stone:'#8a8271',stoneD:'#5e584c',roof:'#8a4b3a',warm:'#ffcf80',gold:'#f4c873'};
const R=seed=>{let s=seed;return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646}};
const rnd=R(11);
const xr=y=>1650+Math.sin(y/230)*34;
const PATHS=[
  [[1050,1250],[1090,1080],[1010,880],[1000,700]],
  [[1050,1250],[900,1420],[740,1580],[640,1780]],
  [[1050,1250],[1300,1270],[1500,1240],[1650,1250],[1800,1230],[1950,1060],[2050,890]],
  [[1050,1250],[800,1180],[560,1215]],
  [[1050,1250],[1180,1480],[1320,1700]]
];
function segDist(px,py,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((px-a[0])*dx+(py-a[1])*dy)/l)):0;return Math.hypot(px-a[0]-t*dx,py-a[1]-t*dy)}
function pathDist(x,y){let d=1e9;PATHS.forEach(p=>{for(let i=0;i<p.length-1;i++)d=Math.min(d,segDist(x,y,p[i],p[i+1]))});return d}
function free(x,y,m){ // is a spot clear for scenery?
  if(pathDist(x,y)<(m||60))return false;
  if(Math.abs(x-xr(y))<(m||60)+70)return false;
  if(Math.hypot(x-700,y-960)<130+(m||0))return false;
  for(const p of PLACES){if(Math.hypot(x-p.x,y-p.y)<190)return false}
  if(Math.hypot(x-560,y-1100)<130||Math.hypot(x-1330,y-1800)<190)return false;
  return true;
}
/* scenery lists */
const trees=[],rocks=[],bushes=[],posts=[],cols=[];
for(let i=0,n=0;i<4000&&n<150;i++){const x=140+rnd()*(WX-280),y=560+rnd()*(WY-700);if(free(x,y,70)){trees.push({x,y,k:Math.floor(rnd()*3),s:.8+rnd()*.6,p:rnd()*6.28});n++}}
for(let i=0;i<70;i++){const side=i%4,x=side===0?30+rnd()*110:side===1?WX-140+rnd()*110:60+rnd()*(WX-120),y=side===2?WY-140+rnd()*120:side===3?520+rnd()*60:520+rnd()*(WY-560);trees.push({x,y,k:i%3,s:1.1+rnd()*.5,p:rnd()*6.28})}
for(let i=0,n=0;i<3000&&n<45;i++){const x=120+rnd()*(WX-240),y=560+rnd()*(WY-700);if(free(x,y,50)){rocks.push({x,y,s:.7+rnd()*.9});n++}}
for(let i=0,n=0;i<3000&&n<90;i++){const x=120+rnd()*(WX-240),y=540+rnd()*(WY-660);if(free(x,y,40)){bushes.push({x,y,s:.7+rnd()*.7,p:rnd()*6.28});n++}}
PATHS.forEach(p=>{let acc=0;for(let i=0;i<p.length-1;i++){const d=Math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]);for(let s=140;s<d-60;s+=230){const f=s/d,nx=-(p[i+1][1]-p[i][1])/d,ny=(p[i+1][0]-p[i][0])/d;const sd=(posts.length%2?1:-1)*46;posts.push({x:p[i][0]+(p[i+1][0]-p[i][0])*f+nx*sd,y:p[i][1]+(p[i+1][1]-p[i][1])*f+ny*sd,p:rnd()*6.28})}}});
const signs=[{x:1050,y:1500}];
const tents=[{x:462,y:1090,f:-1},{x:660,y:1095,f:1}];
[trees,rocks,bushes,posts].forEach(a=>{for(let i=a.length-1;i>=0;i--)if(Math.abs(a[i].x-1050)<200&&a[i].y>1380&&a[i].y<1590)a.splice(i,1)});
trees.forEach(t=>cols.push({x:t.x,y:t.y,r:11*t.s}));rocks.forEach(r=>cols.push({x:r.x,y:r.y,r:15*r.s}));
cols.push({x:1050,y:1250,r:32},{x:620,y:1700,r:62},{x:2050,y:820,r:38},{x:1000,y:600,r:70},{x:1000,y:540,r:85},{x:560,y:1125,r:58});tents.forEach(t=>cols.push({x:t.x,y:t.y,r:34}));cols.push({x:952,y:1500,r:8},{x:1148,y:1500,r:8});
const flies=[...Array(34)].map(()=>({x:rnd()*WX,y:520+rnd()*(WY-560),p:rnd()*6.28,s:.3+rnd()*.7,c:rnd()>.6}));
const sheep=[...Array(9)].map((_,i)=>({x:1330+(rnd()-.5)*220,y:1800+(rnd()-.5)*150,tx:0,ty:0,w:rnd()*3,f:1}));sheep.forEach(s=>{s.tx=s.x;s.ty=s.y});
let lost=null,onFind=function(){};
const SPOTS=[[820,1050],[900,690],[1450,1350],[790,1770],[2150,1020],[1250,1480]];
let embers=[],confetti=[],leaves=[...Array(16)].map(()=>({x:rnd()*WX,y:520+rnd()*(WY-560),p:rnd()*6.28,v:8+rnd()*10}));

/* ---------- static ground (rendered once) ---------- */
const GS=.7,gcv=document.createElement('canvas');gcv.width=WX*GS;gcv.height=WY*GS;
(function buildGround(){
  const g=gcv.getContext('2d'),r=R(5);g.scale(GS,GS);
  g.fillStyle=PAL.g0;g.fillRect(0,0,WX,WY);
  for(let i=0;i<260;i++){const x=r()*WX,y=r()*WY,rad=90+r()*220,c=[PAL.g1,PAL.g2,PAL.g3,PAL.g0][i%4];const gr=g.createRadialGradient(x,y,0,x,y,rad);gr.addColorStop(0,c);gr.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=.55;g.fillStyle=gr;g.fillRect(x-rad,y-rad,rad*2,rad*2)}
  g.globalAlpha=1;
  for(let i=0;i<7000;i++){const x=r()*WX,y=r()*WY;g.strokeStyle=['#37573b','#294630','#406646'][i%3];g.globalAlpha=.55;g.lineWidth=1.4;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*5,y-3-r()*6);g.stroke()}
  g.globalAlpha=1;
  // paths
  const stroke=(w,col,a)=>{g.lineCap='round';g.lineJoin='round';g.strokeStyle=col;g.globalAlpha=a;g.lineWidth=w;PATHS.forEach(p=>{g.beginPath();g.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length-1;i++){const mx=(p[i][0]+p[i+1][0])/2,my=(p[i][1]+p[i+1][1])/2;g.quadraticCurveTo(p[i][0],p[i][1],mx,my)}g.lineTo(p[p.length-1][0],p[p.length-1][1]);g.stroke()})};
  stroke(66,'#1b2a20',.6);stroke(54,PAL.pathE,.95);stroke(44,PAL.path,.95);stroke(20,'#8d7a56',.55);
  for(let i=0;i<900;i++){const x=r()*WX,y=r()*WY;if(pathDist(x,y)<22){g.fillStyle=r()>.5?'#5d4f36':'#9a8760';g.globalAlpha=.6;g.fillRect(x,y,2.5,2)}}
  g.globalAlpha=1;
  // plaza
  g.fillStyle='#3b4038';g.beginPath();g.ellipse(1050,1262,150,110,0,0,6.28);g.fill();
  for(let i=0;i<60;i++){const a=r()*6.28,d=Math.sqrt(r());g.fillStyle=['#4b5046','#565b50','#42473e'][i%3];g.beginPath();g.ellipse(1050+Math.cos(a)*d*135,1262+Math.sin(a)*d*98,14+r()*10,9+r()*6,0,0,6.28);g.fill()}
  // river
  const riv=(w,col,a)=>{g.strokeStyle=col;g.globalAlpha=a;g.lineWidth=w;g.lineCap='round';g.beginPath();for(let y=380;y<=WY;y+=20){y===380?g.moveTo(xr(y),y):g.lineTo(xr(y),y)}g.stroke()};
  riv(150,'#6c6140',.35);riv(112,'#2c3a34',.9);riv(96,PAL.water,1);riv(52,'#21505a',.7);riv(18,'#3b8b88',.35);g.globalAlpha=1;
  // pond
  g.fillStyle='#6c6140';g.globalAlpha=.4;g.beginPath();g.ellipse(700,960,112,84,0,0,6.28);g.fill();g.globalAlpha=1;g.fillStyle=PAL.water;g.beginPath();g.ellipse(700,960,92,66,0,0,6.28);g.fill();g.fillStyle='#21505a';g.beginPath();g.ellipse(700,960,60,40,0,0,6.28);g.fill();
  // sheep meadow fence
  g.strokeStyle=PAL.woodL;g.lineWidth=3;g.globalAlpha=.85;g.beginPath();g.ellipse(1330,1800,205,150,0,.15*Math.PI,1.85*Math.PI);g.stroke();g.lineWidth=1.6;g.beginPath();g.ellipse(1330,1800,205,142,0,.15*Math.PI,1.85*Math.PI);g.stroke();
  for(let i=0;i<30;i++){const a=.15*Math.PI+i/30*1.7*Math.PI;g.fillStyle=PAL.wood;g.fillRect(1330+Math.cos(a)*205-2,1800+Math.sin(a)*150-8,4,12)}g.globalAlpha=1;
  // flowers
  for(let i=0;i<900;i++){const x=r()*WX,y=560+r()*(WY-560);if(pathDist(x,y)<34||Math.abs(x-xr(y))<85)continue;g.fillStyle=['#e8d9a0','#d98b9c','#9ab8e8','#f4c873','#f0f0f0'][i%5];g.globalAlpha=.8;g.beginPath();g.arc(x,y,1.6+r()*1.3,0,6.28);g.fill()}
  g.globalAlpha=1;
  // northern mountains (backdrop)
  const sky=g.createLinearGradient(0,0,0,640);sky.addColorStop(0,'#10171f');sky.addColorStop(.6,'#1c2a2c');sky.addColorStop(1,'rgba(21,36,28,0)');g.fillStyle=sky;g.fillRect(0,0,WX,640);
  const peak=(cxp,base,w,h,seed,shade)=>{const rr=R(seed);const pts=[[cxp-w/2,base]];const n=9;for(let i=1;i<n;i++){const f=i/n,hh=h*(1-Math.abs(f-.5)*2)*(.78+rr()*.3);pts.push([cxp-w/2+w*f,base-hh])}pts.push([cxp+w/2,base]);
    g.fillStyle=shade;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill();
    const top=pts.reduce((a,b)=>b[1]<a[1]?b:a);g.fillStyle='rgba(235,240,245,.82)';g.beginPath();g.moveTo(top[0],top[1]);g.lineTo(top[0]-w*.11,top[1]+h*.26);g.lineTo(top[0]-w*.04,top[1]+h*.2);g.lineTo(top[0],top[1]+h*.3);g.lineTo(top[0]+w*.05,top[1]+h*.2);g.lineTo(top[0]+w*.12,top[1]+h*.27);g.closePath();g.fill()};
  [[200,470,520,260,3,'#26323a'],[620,480,560,300,4,'#2b3942'],[1500,480,640,320,5,'#2b3942'],[1950,470,560,280,6,'#26323a'],[2300,480,480,250,7,'#222d34']].forEach(a=>peak(...a));
  g.fillStyle='rgba(14,22,24,.5)';g.fillRect(0,0,WX,40);
})();

/* ---------- state ---------- */
let zb=1,zl=0,W=0,H=0,DPR=1,z=1,t=0,paused=false,skip=0;
let wk=0,px=1050,py=1350,face='d',dirx=1,walkT=0,moving=false,near=null,stepT=0;
let camx=0,camy=0,wp=[],wpEnter=null,jx=0,jy=0,kx=0,ky=0;
let onNear=function(){},onArrive=function(){};
const lm=document.createElement('canvas'),lmx=lm.getContext('2d');
function size(){
  DPR=window.__low?1:Math.min(window.devicePixelRatio||1,2);W=innerWidth;H=innerHeight;
  [cv,fxc].forEach(c=>{c.width=W*DPR;c.height=H*DPR});
  z=Math.max(.85,Math.min(1.5,Math.min(W,H)/440));zb=z;
  lm.width=Math.ceil(W/4);lm.height=Math.ceil(H/4);
}
addEventListener('resize',size);size();camx=px-W/z/2;camy=py-H/z/2;

/* ---------- collision ---------- */
function blocked(x,y){
  if(x<110||x>WX-110||y<530||y>WY-110)return true;
  if(Math.abs(x-xr(y))<54&&!(Math.abs(y-BRY)<34&&Math.abs(x-1650)<150))return true;
  if(((x-700)/94)**2+((y-960)/68)**2<1)return true;
  for(let i=0;i<cols.length;i++){const c=cols[i];if(Math.abs(c.x-x)<c.r+12&&Math.abs(c.y-y)<c.r+12&&Math.hypot(c.x-x,c.y-y)<c.r+12)return true}
  return false;
}
function push(x,y){for(let k=0;k<3;k++)for(let i=0;i<cols.length;i++){const c=cols[i],ddx=x-c.x,ddy=y-c.y,m=c.r+12.5,d=Math.hypot(ddx,ddy);if(d<m){if(d<.01)x+=m;else{x=c.x+ddx/d*m;y=c.y+ddy/d*m}}}return[x,y]}
function step(dx,dy){
  let p=push(px+dx,py+dy);
  if(!blocked(p[0],p[1])){px=p[0];py=p[1];return}
  p=push(px+dx,py);if(!blocked(p[0],p[1])){px=p[0];py=p[1]}
  p=push(px,py+dy);if(!blocked(p[0],p[1])){px=p[0];py=p[1]}
  if(blocked(px,py)){const ux=1050-px,uy=1350-py,l=Math.hypot(ux,uy)||1;const qx=px+ux/l*4,qy=py+uy/l*4;px=qx;py=qy}
}
function nearest(){let n=null,bd=135;PLACES.forEach(p=>{const d=Math.hypot(p.x-px,p.y-py);if(d<bd){bd=d;n=p.id}});return n}
function detect(){const n=nearest();if(n!==near){near=n;onNear(n?PLACES.find(p=>p.id===n):null);document.body.classList.toggle('near',!!n);if(n)actLabel(PLACES.find(p=>p.id===n))}}

/* ---------- art ---------- */
function glow(x,y,r,c0,c1){const g=cx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c0);g.addColorStop(1,c1||'rgba(0,0,0,0)');cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r,0,6.2832);cx.fill()}
function shadow(rx,ry,a){cx.fillStyle='rgba(0,0,0,'+(a||.3)+')';cx.beginPath();cx.ellipse(0,0,rx,ry,0,0,6.28);cx.fill()}
function flame(x,y,s,ph){[[1,'rgba(255,100,40,.92)'],[.7,'rgba(255,175,70,.96)'],[.4,'rgba(255,240,180,1)']].forEach(([k,c],i)=>{const w=13*s*k,h=(30+6*Math.sin(t*9+ph+i))*s*k;cx.fillStyle=c;cx.beginPath();cx.moveTo(x-w,y);cx.quadraticCurveTo(x-w*1.1,y-h*.5,x+Math.sin(t*7+i+ph)*4*s,y-h);cx.quadraticCurveTo(x+w*1.1,y-h*.5,x+w,y);cx.closePath();cx.fill()})}
function drawTree(tr){
  const sw=Math.sin(t*.9+tr.p)*2.2*tr.s*(window.__calm?.25:1)+Math.sin(t*2.3+tr.p*3)*.35*tr.s*(window.__calm?0:1);cx.save();cx.translate(tr.x,tr.y);cx.scale(tr.s,tr.s);
  cx.save();cx.scale(1,.36);cx.translate(6,0);shadow(30,24,.28);cx.restore();
  if(tr.k===0){cx.fillStyle=PAL.wood;cx.fillRect(-4,-22,8,22);[[0,-26,34,'#143222'],[0,-50,28,'#1b4029'],[0,-72,20,'#245236']].forEach(([x,y,w,c])=>{cx.fillStyle=c;cx.beginPath();cx.moveTo(x-w+sw*.3,y);cx.lineTo(x+sw,y-34);cx.lineTo(x+w+sw*.3,y);cx.closePath();cx.fill()})}
  else if(tr.k===1){cx.strokeStyle=PAL.wood;cx.lineWidth=7;cx.lineCap='round';cx.beginPath();cx.moveTo(0,0);cx.quadraticCurveTo(-8,-22,sw*.5,-44);cx.stroke();[[-16,-56,22,'#3c5a3b'],[14,-58,20,'#4b6b46'],[0,-70,24,'#587a52'],[-4,-48,20,'#33503a']].forEach(([x,y,r,c])=>{cx.fillStyle=c;cx.beginPath();cx.ellipse(x+sw,y,r,r*.75,0,0,6.28);cx.fill()})}
  else{cx.fillStyle=PAL.wood;cx.fillRect(-3,-16,6,16);cx.fillStyle='#173324';cx.beginPath();cx.moveTo(-14,-14);cx.quadraticCurveTo(-18+sw*.2,-60,sw,-112);cx.quadraticCurveTo(18+sw*.2,-60,14,-14);cx.closePath();cx.fill();cx.fillStyle='#21482f';cx.beginPath();cx.moveTo(-4,-14);cx.quadraticCurveTo(-8+sw*.2,-60,sw,-112);cx.quadraticCurveTo(6,-60,8,-14);cx.closePath();cx.fill()}
  cx.restore();
}
function drawRock(r){cx.save();cx.translate(r.x,r.y);cx.scale(r.s,r.s);cx.save();cx.scale(1,.4);shadow(22,16,.3);cx.restore();cx.fillStyle=PAL.rockD;cx.beginPath();cx.moveTo(-18,0);cx.lineTo(-13,-15);cx.lineTo(2,-21);cx.lineTo(16,-12);cx.lineTo(19,0);cx.closePath();cx.fill();cx.fillStyle=PAL.rock;cx.beginPath();cx.moveTo(-13,-15);cx.lineTo(2,-21);cx.lineTo(4,-8);cx.lineTo(-10,-5);cx.closePath();cx.fill();cx.restore()}
function drawBush(b){const s=Math.sin(t*1.3+b.p)*1.2;cx.save();cx.translate(b.x,b.y);cx.scale(b.s,b.s);[[-9,-8,10,'#1f4a2f'],[8,-9,9,'#285c3a'],[0,-14,10,'#2f6a43']].forEach(([x,y,r,c])=>{cx.fillStyle=c;cx.beginPath();cx.ellipse(x+s,y,r,r*.8,0,0,6.28);cx.fill()});cx.restore()}
function drawSign(sg){cx.save();cx.translate(sg.x,sg.y);
  cx.save();cx.scale(1,.3);shadow(120,22,.28);cx.restore();
  cx.fillStyle=PAL.wood;cx.fillRect(-98,-62,7,62);cx.fillRect(91,-62,7,62);
  cx.fillStyle='#1b140c';cx.fillRect(-112,-96,224,46);cx.fillStyle='#b98a4a';cx.fillRect(-109,-93,218,40);
  cx.fillStyle='#d3a967';cx.fillRect(-109,-93,218,3);cx.fillStyle='#7d5a2a';cx.fillRect(-109,-56,218,3);
  cx.fillStyle='#1b140c';[[-104,-88],[100,-88],[-104,-60],[100,-60]].forEach(a=>cx.fillRect(a[0],a[1],3,3));
  cx.textAlign='center';cx.textBaseline='alphabetic';try{cx.letterSpacing='2px'}catch(e){}
  cx.fillStyle='#2a1c0a';cx.font='700 15px Georgia,serif';cx.fillText('SERVANTS OF CHRIST',1,-76);
  try{cx.letterSpacing='.5px'}catch(e){}
  cx.font='italic 11px Georgia,serif';cx.fillStyle='#4a3314';cx.fillText('Selah \u00b7 a Bible game for our community',0,-62);
  try{cx.letterSpacing='0px'}catch(e){}
  cx.restore()}
function drawPost(p){cx.save();cx.translate(p.x,p.y);cx.fillStyle=PAL.wood;cx.fillRect(-2,-34,4,34);cx.fillStyle='#caa35a';cx.fillRect(-5,-44,10,10);const f=.8+.2*Math.sin(t*5+p.p);cx.fillStyle='rgba(255,226,150,'+f+')';cx.fillRect(-3,-42,6,6);cx.restore()}
function drawTent(tn){cx.save();cx.translate(tn.x,tn.y);cx.scale(tn.f,1);cx.save();cx.scale(1,.35);shadow(46,34,.3);cx.restore();cx.fillStyle='#8b6f4a';cx.beginPath();cx.moveTo(-34,0);cx.lineTo(0,-52);cx.lineTo(34,0);cx.closePath();cx.fill();cx.fillStyle='#a8895c';cx.beginPath();cx.moveTo(0,-52);cx.lineTo(34,0);cx.lineTo(8,0);cx.closePath();cx.fill();cx.fillStyle='#2a1e14';cx.beginPath();cx.moveTo(-9,0);cx.lineTo(0,-24);cx.lineTo(9,0);cx.closePath();cx.fill();cx.restore()}
function drawSheep(s){const st=s.st||'wander',rest=st==='rest',gz=st==='graze',al=st==='alert'||st==='flee';
  cx.save();cx.translate(s.x,s.y);cx.scale(s.f,1);cx.save();cx.scale(1,.35);shadow(rest?17:15,12,.3);cx.restore();
  const b=Math.abs(Math.sin(s.w*6))*(s.mv?(st==='flee'?2.2:1.5):0),br=Math.sin(s.w*1.8+s.f)*(window.__calm?0:.5),yo=rest?3.5:0;
  if(!rest){cx.fillStyle='#3a3228';cx.fillRect(-7,-6,2.5,6);cx.fillRect(4,-6,2.5,6)}
  cx.fillStyle='#ece6d4';[[-6,-11-b,7],[0,-13-b,8],[6,-11-b,7],[0,-9-b,7]].forEach(([x,y,r])=>{cx.beginPath();cx.arc(x,y+yo+br*.4,r,0,6.28);cx.fill()});
  const hy=gz?-6+Math.sin(s.w*3.2)*.8:(al?-15:-12),hx=gz?12:10;
  cx.fillStyle='#3a3228';cx.beginPath();cx.ellipse(hx,hy-b+yo,4.5,4,gz?.5:0,0,6.28);cx.fill();
  if(rest){cx.fillStyle='rgba(58,50,40,.8)';cx.fillRect(7,-8+yo,3,1.2)}
  cx.restore()}
const ART={
 scroll(){cx.save();cx.scale(1,.38);shadow(60,46,.3);cx.restore();cx.fillStyle='#2a1a10';cx.save();cx.rotate(.4);cx.fillRect(-24,-6,48,8);cx.restore();cx.save();cx.rotate(-.4);cx.fillRect(-24,-6,48,8);cx.restore();
  cx.fillStyle='#5a5a52';for(let i=0;i<10;i++){const a=i/10*6.28;cx.beginPath();cx.ellipse(Math.cos(a)*30,Math.sin(a)*12-2,8,5,0,0,6.28);cx.fill()}
  flame(0,-4,1.5,0);
  cx.fillStyle=PAL.wood;cx.fillRect(-92,12,50,12);cx.fillRect(46,10,50,12);cx.fillStyle='#f0e2b0';cx.fillRect(-82,2,24,11);cx.fillStyle='#b9822c';cx.fillRect(-84,1,3,13);cx.fillRect(-59,1,3,13)},
 rare(){ // the mountain
  cx.save();cx.scale(1,.3);shadow(180,100,.28);cx.restore();
  const peaks=[[-120,0,-70,-140,-10,0,'#3b4a52','#d9e2e6'],[40,0,100,-170,170,0,'#34424a','#e6edf0'],[-70,0,0,-250,110,0,'#46565e','#f4f8fa']];
  peaks.forEach(([x1,y1,x2,y2,x3,y3,c,s])=>{cx.fillStyle=c;cx.beginPath();cx.moveTo(x1,y1);cx.lineTo(x2,y2);cx.lineTo(x3,y3);cx.closePath();cx.fill();cx.fillStyle=s;cx.beginPath();cx.moveTo(x2,y2);cx.lineTo(x2-(x2-x1)*.22,y2+(y1-y2)*.3);cx.lineTo(x2-6,y2+(y1-y2)*.24);cx.lineTo(x2+4,y2+(y1-y2)*.34);cx.lineTo(x2+(x3-x2)*.2,y2+(y1-y2)*.28);cx.closePath();cx.fill();
    cx.fillStyle='rgba(0,0,0,.22)';cx.beginPath();cx.moveTo(x2,y2);cx.lineTo(x3,y3);cx.lineTo(x2+(x3-x2)*.3,y3);cx.closePath();cx.fill()});
  // trail + flag
  cx.strokeStyle='#8d7a56';cx.lineWidth=5;cx.setLineDash([2,9]);cx.lineCap='round';cx.beginPath();cx.moveTo(0,28);cx.bezierCurveTo(-34,-30,40,-80,-4,-170);cx.stroke();cx.setLineDash([]);
  cx.fillStyle='#caa35a';cx.fillRect(-1.5,-262,3,30);cx.fillStyle='#e8c25f';cx.beginPath();cx.moveTo(1.5,-262);cx.lineTo(22+Math.sin(t*4)*3,-255);cx.lineTo(1.5,-248);cx.fill();
  // trailhead cairn + lantern
  cx.fillStyle=PAL.rock;[[0,26,14],[-2,16,10],[1,8,7]].forEach(([x,y,r])=>{cx.beginPath();cx.ellipse(x,y,r,r*.6,0,0,6.28);cx.fill()});
  glow(24,18,26,'rgba(160,240,225,.7)','rgba(95,215,200,0)');cx.fillStyle='#c8fff4';cx.fillRect(21,12,6,9);cx.fillStyle=PAL.wood;cx.fillRect(23,20,2,16)},
 links(){ // wooden bridge over the river
  cx.fillStyle='rgba(0,0,0,.28)';cx.fillRect(-122,16,244,18);
  cx.fillStyle=PAL.woodL;cx.fillRect(-120,-30,240,58);
  for(let i=0;i<=20;i++){cx.fillStyle=i%2?'#6e4f31':'#82603b';cx.fillRect(-120+i*12,-30,11,58)}
  cx.fillStyle='#3a281a';cx.fillRect(-124,-34,248,5);cx.fillRect(-124,26,248,5);
  for(let i=0;i<7;i++){cx.fillStyle='#3a281a';cx.fillRect(-124+i*41,-52,5,24);cx.fillRect(-124+i*41,28,5,22)}
  cx.fillStyle='#4a3322';cx.fillRect(-124,-54,248,4);
  // golden rings sign
  glow(0,-102,90,'rgba(244,200,115,.34)','rgba(244,200,115,0)');
  cx.fillStyle=PAL.wood;cx.fillRect(-104,-98,5,48);cx.fillRect(99,-98,5,48);
  const a=Math.sin(t*1.2)*3;cx.lineWidth=5;cx.strokeStyle='#f4c873';cx.shadowColor='#f4c873';cx.shadowBlur=12;
  cx.beginPath();cx.ellipse(-12,-100+a,22,14,-.3,0,6.28);cx.stroke();cx.beginPath();cx.ellipse(12,-100-a,22,14,.3,0,6.28);cx.stroke();cx.shadowBlur=0},
 heresy(){ // watchtower
  cx.save();cx.scale(1,.35);shadow(70,50,.3);cx.restore();
  cx.fillStyle=PAL.stoneD;cx.beginPath();cx.moveTo(-36,0);cx.lineTo(-24,-190);cx.lineTo(24,-190);cx.lineTo(36,0);cx.closePath();cx.fill();
  cx.fillStyle=PAL.stone;cx.beginPath();cx.moveTo(-6,0);cx.lineTo(0,-190);cx.lineTo(24,-190);cx.lineTo(36,0);cx.closePath();cx.globalAlpha=.35;cx.fill();cx.globalAlpha=1;
  cx.strokeStyle='rgba(0,0,0,.25)';cx.lineWidth=1.2;for(let r=1;r<8;r++){cx.beginPath();cx.moveTo(-36+r*1.6,-r*24);cx.lineTo(36-r*1.6,-r*24);cx.stroke()}
  cx.fillStyle='#ffd88a';[-60,-112,-152].forEach((y,i)=>{cx.globalAlpha=.7+.3*Math.sin(t*2+i);cx.fillRect(-4,y,8,16)});cx.globalAlpha=1;
  cx.fillStyle=PAL.stoneD;cx.fillRect(-42,-208,84,18);cx.fillStyle=PAL.stone;cx.fillRect(-38,-236,76,30);cx.fillStyle=PAL.roof;cx.beginPath();cx.moveTo(-46,-236);cx.lineTo(0,-268);cx.lineTo(46,-236);cx.closePath();cx.fill();
  const ang=t*.9,dx=Math.cos(ang);cx.save();cx.translate(0,-222);const g=cx.createLinearGradient(0,0,dx*260,0);g.addColorStop(0,'rgba(255,235,170,.5)');g.addColorStop(1,'rgba(255,235,170,0)');cx.fillStyle=g;cx.globalAlpha=Math.max(.1,Math.abs(dx));cx.beginPath();cx.moveTo(0,-6);cx.lineTo(dx*260,-30);cx.lineTo(dx*260,30);cx.lineTo(0,6);cx.closePath();cx.fill();cx.restore();cx.globalAlpha=1;
  glow(0,-222,34,'rgba(255,245,200,1)','rgba(255,200,100,0)')},
 tent(){ // the story tent
  cx.save();cx.scale(1,.35);shadow(92,64,.3);cx.restore();
  cx.fillStyle='#8b6f4a';cx.beginPath();cx.moveTo(-76,0);cx.lineTo(0,-104);cx.lineTo(76,0);cx.closePath();cx.fill();
  cx.fillStyle='#a8895c';cx.beginPath();cx.moveTo(0,-104);cx.lineTo(76,0);cx.lineTo(12,0);cx.closePath();cx.fill();
  cx.fillStyle='#b5472e';[-46,-22,26,50].forEach(x=>{cx.beginPath();cx.moveTo(x-5,-(1-Math.abs(x)/76)*104+ (x<0?0:0));cx.lineTo(x+5,-(1-Math.abs(x+10)/76)*104);cx.lineTo(x+(x<0?-3:3),0);cx.lineTo(x-(x<0?-3:3),0);cx.closePath();cx.globalAlpha=.55;cx.fill();cx.globalAlpha=1});
  cx.fillStyle='#2a1e14';cx.beginPath();cx.moveTo(-20,0);cx.lineTo(0,-58);cx.lineTo(20,0);cx.closePath();cx.fill();
  cx.fillStyle='rgba(255,205,110,'+(.7+.2*Math.sin(t*4))+')';cx.beginPath();cx.moveTo(-12,0);cx.lineTo(0,-38);cx.lineTo(12,0);cx.closePath();cx.fill();
  cx.fillStyle='#caa35a';cx.fillRect(-1.5,-128,3,26);cx.fillStyle='#d2603f';cx.beginPath();cx.moveTo(1.5,-128);cx.lineTo(20+Math.sin(t*3.4)*3,-121);cx.lineTo(1.5,-114);cx.fill();
  // sign: an open book on a post
  cx.fillStyle=PAL.wood;cx.fillRect(88,-50,4,50);cx.fillStyle='#f1e7d0';cx.fillRect(74,-72,32,24);cx.fillStyle='#caa35a';cx.fillRect(74,-72,32,3);cx.fillStyle='#8a7a5a';[-58,-52,-46].forEach(y=>cx.fillRect(79,y-8,22,1.5));
  cx.fillStyle=PAL.wood;cx.fillRect(-100,6,40,10);cx.fillStyle='#f0e2b0';cx.fillRect(-92,-2,14,8)},
 case(){ // lamplighter's cottage
  cx.save();cx.scale(1,.35);shadow(90,60,.32);cx.restore();
  cx.fillStyle=PAL.stoneD;cx.fillRect(-56,-72,112,72);cx.fillStyle=PAL.stone;cx.fillRect(-56,-72,56,72);cx.globalAlpha=.3;cx.fillRect(-56,-72,112,72);cx.globalAlpha=1;
  cx.fillStyle=PAL.roof;cx.beginPath();cx.moveTo(-72,-68);cx.lineTo(0,-128);cx.lineTo(72,-68);cx.closePath();cx.fill();cx.fillStyle='rgba(0,0,0,.18)';cx.beginPath();cx.moveTo(0,-128);cx.lineTo(72,-68);cx.lineTo(0,-68);cx.closePath();cx.fill();
  cx.fillStyle='rgba(255,205,110,'+(.82+.15*Math.sin(t*5))+')';cx.fillRect(-42,-54,26,26);cx.fillRect(18,-52,24,52);
  cx.strokeStyle='#2a1e14';cx.lineWidth=2;cx.strokeRect(-42,-54,26,26);cx.beginPath();cx.moveTo(-29,-54);cx.lineTo(-29,-28);cx.moveTo(-42,-41);cx.lineTo(-16,-41);cx.stroke();
  const sw=Math.sin(t*1.8)*.12;cx.save();cx.translate(76,-70);cx.rotate(sw);cx.strokeStyle='#caa35a';cx.lineWidth=2;cx.beginPath();cx.moveTo(0,-10);cx.lineTo(0,10);cx.stroke();glow(0,22,30,'rgba(255,220,130,.95)','rgba(255,160,60,0)');cx.fillStyle='#ffe29a';cx.fillRect(-6,12,12,16);cx.restore();
  cx.save();cx.translate(-84,-6);cx.strokeStyle='#f4c873';cx.lineWidth=4;cx.beginPath();cx.arc(0,-14,13,0,6.28);cx.stroke();cx.beginPath();cx.moveTo(9,-4);cx.lineTo(22,10);cx.stroke();cx.restore()}
};
function pilgrim(){
  const sw=Math.sin(walkT*10)*wk,bob=Math.abs(Math.sin(walkT*10))*2.2*wk+Math.sin(t*1.9)*.5*(1-wk),calm=window.__calm?0:1,br=1+.014*Math.sin(t*1.9)*(1-wk)*calm,hem=(sw*1.6*wk+Math.sin(t*1.5)*.5)*calm,shift=Math.sin(t*.45)*.7*(1-wk)*calm,blink=((t+1.7)%4.6)<.13||((t+.4)%9.1)<.11;
  cx.save();cx.translate(px+shift,py);
  cx.save();cx.scale(1,.35);shadow(15,12,.4);cx.restore();
  const flip=face==='s'?dirx:1;cx.scale(flip,1);
  cx.strokeStyle='#d9cdb0';cx.lineWidth=4.5;cx.lineCap='round';
  if(face==='s'){cx.beginPath();cx.moveTo(-2,-18);cx.lineTo(-2+sw*8,-1);cx.moveTo(2,-18);cx.lineTo(2-sw*8,-1);cx.stroke()}
  else{cx.beginPath();cx.moveTo(-4,-18);cx.lineTo(-4,-1+sw*3);cx.moveTo(4,-18);cx.lineTo(4,-1-sw*3);cx.stroke()}
  cx.translate(0,-bob);cx.translate(0,-19);cx.rotate(.025*wk*(face==='s'?1:0));cx.scale(1,br);cx.translate(0,19);
  cx.fillStyle='#e8dcc0';cx.beginPath();cx.moveTo(-10-hem*.5,-19);cx.quadraticCurveTo(-13,-40,-4,-47);cx.lineTo(5,-47);cx.quadraticCurveTo(13,-40,10+hem*.5,-19);cx.closePath();cx.fill();
  cx.fillStyle='#b8693f';cx.beginPath();cx.moveTo(-10-hem*.5,-19);cx.quadraticCurveTo(hem*.4,-14,10+hem*.5,-19);cx.lineTo(8,-26);cx.lineTo(-8,-26);cx.fill();
  if(face==='u'){cx.fillStyle='#6b4a2e';cx.beginPath();cx.arc(0,-52,8,0,6.28);cx.fill()}
  else{cx.fillStyle='#f0d2a8';cx.beginPath();cx.arc(face==='s'?2:0,-52,6.8,0,6.28);cx.fill();cx.fillStyle='#6b4a2e';cx.beginPath();cx.arc(face==='s'?0:0,-54,8,Math.PI*1.02,Math.PI*2.05);cx.fill();
    cx.fillStyle='#2a1e14';const eh=blink?.5:1.8,ey=blink?-51.3:-52;if(face==='d'){cx.fillRect(-3,ey,1.8,eh);cx.fillRect(2,ey,1.8,eh)}else cx.fillRect(4,ey,1.8,eh)}
  const lsw=(Math.sin(walkT*10+1.1)*2.2*wk+Math.sin(t*1.4)*.7)*calm,lx=(face==='s'?15:13)+lsw*.5,ly=-24+sw*2+Math.abs(lsw)*.15;cx.strokeStyle='#caa35a';cx.lineWidth=1.4;cx.beginPath();cx.moveTo(8,-36);cx.lineTo(lx,ly-7);cx.stroke();
  cx.fillStyle='#ffe9a8';cx.fillRect(lx-3.5,ly-5,7,10);
  cx.restore();
  cx.save();cx.globalCompositeOperation='lighter';glow(px+(face==='s'?dirx*15:13),py-24,36,'rgba(255,210,120,.45)','rgba(255,170,60,0)');cx.restore();
}
function labelFor(p){
  const d=Math.hypot(p.x-px,p.y-py),a=Math.max(0,Math.min(1,(520-d)/260));if(a<=.02)return;
  const ly=p.y-({heresy:290,rare:285,scroll:72,links:128,case:150,tent:150,pond:62,meadow:84}[p.id]||150);
  cx.save();cx.globalAlpha=a;cx.textAlign='center';cx.shadowColor='rgba(0,0,0,.85)';cx.shadowBlur=8;
  cx.font='600 17px Newsreader,Georgia,serif';cx.fillStyle='#f6e6bd';cx.fillText(p.name,p.x,ly);
  cx.font='600 9.5px Hanken Grotesk,sans-serif';cx.fillStyle='#bfe3c8';cx.fillText(p.sub.toUpperCase().split('').join('\u200a'),p.x,ly+14);cx.restore();
}

/* ---------- frame ---------- */
const view=()=>({w:W/z,h:H/z});
/* ---------- time of day (real clock, or fixed by setting) ---------- */
const TK=[[0,.38,[6,14,20],0,[0,0,0],[0,0,0,0],1],[5,.38,[6,14,20],0,[0,0,0],[0,0,0,0],1],[6.2,.16,[70,44,66],.17,[255,196,146],[255,176,140,.30],.7],[7.8,.03,[20,30,40],.22,[255,244,214],[130,180,225,.55],.1],[10,0,[0,0,0],.27,[255,247,220],[120,178,238,.62],0],[16.5,0,[0,0,0],.27,[255,247,220],[120,178,238,.62],0],[18.2,.22,[50,20,40],.12,[255,140,80],[255,140,90,.40],.3],[19.6,.34,[10,16,28],0,[0,0,0],[60,60,110,.18],.9],[21,.38,[6,14,20],0,[0,0,0],[0,0,0,0],1],[24,.38,[6,14,20],0,[0,0,0],[0,0,0,0],1]];
const FIXH={dawn:6.3,day:12.5,dusk:18.3,night:23};
const TOD={da:.38,dr:[6,14,20],ta:0,tr:[0,0,0],sk:[0,0,0,0],fly:1,h:23};
const mixA=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
function todUpdate(){
  const m=window.__todMode||'auto';let h;
  if(m==='auto'){const d=new Date();h=d.getHours()+d.getMinutes()/60}else h=FIXH[m]!=null?FIXH[m]:23;
  let i=0;while(i<TK.length-2&&h>=TK[i+1][0])i++;const a=TK[i],b=TK[i+1],u=Math.min(1,Math.max(0,(h-a[0])/(b[0]-a[0])));
  TOD.h=h;TOD.da=a[1]+(b[1]-a[1])*u;TOD.dr=mixA(a[2],b[2],u);TOD.ta=a[3]+(b[3]-a[3])*u;TOD.tr=mixA(a[4],b[4],u);TOD.sk=mixA(a[5],b[5],u);TOD.ta*=.3;TOD.sk[3]*=.45;TOD.fly=a[6]+(b[6]-a[6])*u;
}
const rgb=(c,a)=>'rgba('+(c[0]|0)+','+(c[1]|0)+','+(c[2]|0)+','+a+')';
function lights(){
  const L=[[1050,1250,300,1+.06*Math.sin(t*11)],[px+(face==='s'?dirx*15:13),py-24,150,1],[2050,598,230,1],[620,1672,230,1],[1650,1250,200,.9],[1000,600,190,.8],[560,1120,120,.8]];
  posts.forEach(p=>L.push([p.x,p.y-38,105,.9]));signs.forEach(p=>L.push([p.x,p.y-70,150,.7]));
  const v=view();lmx.globalCompositeOperation='source-over';lmx.clearRect(0,0,lm.width,lm.height);lmx.fillStyle=rgb(TOD.dr,TOD.da);lmx.fillRect(0,0,lm.width,lm.height);lmx.globalCompositeOperation='destination-out';
  const k=lm.width/v.w;
  L.forEach(([x,y,r,a])=>{const sx=(x-camx)*k,sy=(y-camy)*k,rr=r*k;if(sx<-rr||sx>lm.width+rr||sy<-rr||sy>lm.height+rr)return;const g=lmx.createRadialGradient(sx,sy,0,sx,sy,rr);g.addColorStop(0,'rgba(0,0,0,'+Math.min(1,.95*a)+')');g.addColorStop(1,'rgba(0,0,0,0)');lmx.fillStyle=g;lmx.beginPath();lmx.arc(sx,sy,rr,0,6.28);lmx.fill()});
  lmx.globalCompositeOperation='source-over';
}
const hh=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const tufts=[];[...trees,...rocks,...bushes].forEach((o,i)=>{for(let k=0;k<2;k++)tufts.push({x:o.x+(hh(i*7+k)-.5)*70,y:o.y+3+hh(i*3+k*5)*9,p:hh(i+k*11)*6.28,s:.7+hh(i*5+k)*.6})});
const BH=[[1330,1790,170],[1330,1790,170],[1270,1830,120],[700,985,120],[690,1000,100],[1000,1330,150],[560,1165,110],[1500,1230,100],[900,720,130]].map((a,i)=>({hx:a[0],hy:a[1],r:a[2],p:hh(i+40)*6.28,f:.7+hh(i+60)*.6,c:['#f1d58a','#e8e2cf','#9fc7d6','#f1d58a','#e9b6a0'][i%5]}));
function drawTuft(o){const w=window.__calm?0:Math.sin(t*1.7+o.p)*1.6;cx.save();cx.translate(o.x,o.y);cx.scale(o.s,o.s);cx.lineCap='round';cx.lineWidth=1.8;
  [['#3f6a47',-3,-7],['#4c7d55',0,-9],['#3a6042',3,-6]].forEach(([c,x,h])=>{cx.strokeStyle=c;cx.beginPath();cx.moveTo(x,0);cx.quadraticCurveTo(x+w*.4,h*.55,x+w+x*.4,h);cx.stroke()});cx.restore()}
function drawButterflies(){const a=(1-TOD.fly)*.85;if(a<.04)return;cx.save();BH.forEach(b=>{
  const x=b.hx+Math.cos(t*.33*b.f+b.p)*b.r+Math.sin(t*.9*b.f+b.p*2)*14,y=b.hy+Math.sin(t*.41*b.f+b.p)*b.r*.55+Math.cos(t*1.1*b.f)*8-26+Math.sin(t*2.6+b.p)*3;
  const fl=Math.abs(Math.sin(t*15+b.p)),sx=.25+.75*fl;cx.globalAlpha=a;cx.fillStyle=b.c;
  cx.beginPath();cx.ellipse(x-2.2*sx,y,2.6*sx,3.2,-.4,0,6.28);cx.fill();cx.beginPath();cx.ellipse(x+2.2*sx,y,2.6*sx,3.2,.4,0,6.28);cx.fill();
  cx.fillStyle='#2a2418';cx.fillRect(x-.5,y-2,1,4.5)});cx.restore()}
function drawBirds(){if(window.__low||window.__calm||TOD.fly>.35)return;const per=61,c=(t+17)%per;if(c>11)return;const u=c/11;cx.save();cx.setTransform(DPR,0,0,DPR,0,0);cx.strokeStyle='rgba(16,26,26,'+(.5*Math.min(1,u*8,(1-u)*8))+')';cx.lineWidth=1.6;cx.lineCap='round';
  for(let i=0;i<4;i++){const x=-30+(W+60)*u-i*26,y=H*.13+i*11+Math.sin(u*9+i)*9,f=Math.sin(t*9+i*1.3)*5;cx.beginPath();cx.moveTo(x-8,y-f*.6);cx.quadraticCurveTo(x-3,y-f-1,x,y);cx.quadraticCurveTo(x+3,y-f-1,x+8,y-f*.6);cx.stroke()}cx.restore()}
let last=0,nextStep=0;
function frame(ts){
  requestAnimationFrame(frame);
  const dt=Math.min(.05,(ts-last)/1000||.016);last=ts;t+=dt;
  if(window.__cam){z=window.__cam.z;zl=1}else if(zl){z+=(zb-z)*Math.min(1,dt*2.5);if(Math.abs(z-zb)<.01){z=zb;zl=0}}
  if(paused&&(++skip%3))return;
  // input
  let ix=jx+kx,iy=jy+ky;const il=Math.hypot(ix,iy);if(il>1){ix/=il;iy/=il}
  let mx=0,my=0,sp=0;
  if(il>.08){wp=[];wpEnter=null;mx=ix;my=iy;sp=Math.min(1,il)*215}
  else if(wp.length){const w=wp[0],dx=w[0]-px,dy=w[1]-py,d=Math.hypot(dx,dy);if(d<12){wp.shift();if(!wp.length){const e=wpEnter;wpEnter=null;moving=false;detect();if(e)onArrive(e)}}else{mx=dx/d;my=dy/d;sp=Math.min(215,70+d*2.5)}}
  moving=sp>5;wk+=((moving&&!paused?1:0)-wk)*Math.min(1,dt*7);
  if(moving&&!paused){const ox=px,oy=py;step(mx*sp*dt,my*sp*dt);walkT+=dt*(sp/215);
    if(Math.abs(mx)>Math.abs(my)*.9){face='s';dirx=mx>0?1:-1}else face=my<0?'u':'d';
    if(wp.length&&Math.hypot(px-ox,py-oy)<sp*dt*.15){stuck+=dt;if(stuck>.6){wp=[];wpEnter=null;stuck=0}}else stuck=0;
    nextStep-=dt*(sp/215);if(nextStep<=0){nextStep=.34;if(window.AFX&&AFX.step&&!window.__mutedW)AFX.step()}detect()}
  const v=view(),tx=Math.max(0,Math.min(WX-v.w,px-v.w/2)),ty=Math.max(0,Math.min(WY-v.h,py-v.h*.52));
  camx+=(tx-camx)*Math.min(1,dt*4);camy+=(ty-camy)*Math.min(1,dt*4);
  if(window.__cam){camx=window.__cam.x-W/z/2;camy=window.__cam.y-H/z/2}
  // sheep
  if(lost&&!lost.found&&!paused&&Math.hypot(lost.x-px,lost.y-py)<60){lost.found=true;lost.tx=1330+(Math.random()-.5)*160;lost.ty=1800+(Math.random()-.5)*100;sheep.push(lost);onFind()}
  sheep.forEach(s=>{s.w+=dt;if(!s.st){s.st='graze';s.tm=1+Math.random()*5}
    const ddx=px-s.x,ddy=py-s.y,dp=Math.hypot(ddx,ddy);s.tm-=dt;
    if(dp<46&&!paused){if(s.st!=='flee'){const a=Math.atan2(-ddy,-ddx);s.tx=Math.max(1170,Math.min(1490,s.x+Math.cos(a)*80));s.ty=Math.max(1700,Math.min(1900,s.y+Math.sin(a)*50))}s.st='flee';s.tm=1.2}
    else if(dp<125&&!paused){if(s.st!=='flee'&&s.st!=='alert'){s.st='alert';s.tm=2}if(s.st==='alert'){s.f=ddx>0?1:-1;s.tm=Math.max(s.tm,.6)}}
    else if(s.st==='alert'||(s.st==='flee'&&s.tm<=0)){s.st='graze';s.tm=2+Math.random()*3}
    const dx=s.tx-s.x,dy=s.ty-s.y,d=Math.hypot(dx,dy);
    if(s.st==='wander'||s.st==='flee'){if(d>4){const v=s.st==='flee'?34:15;s.x+=dx/d*v*dt;s.y+=dy/d*v*dt;s.f=dx>0?1:-1;s.mv=true}else{s.mv=false;if(s.st==='wander'){s.st='graze';s.tm=3+Math.random()*5}}}
    else s.mv=false;
    if(s.tm<=0&&(s.st==='graze'||s.st==='rest')){const night=TOD.fly,r=Math.random();
      if(s.st==='rest'){s.st='graze';s.tm=3+Math.random()*5}
      else if(r<.45){s.st='wander';const a=Math.random()*6.28,rr=Math.random()*130;s.tx=1330+Math.cos(a)*rr*1.3;s.ty=1800+Math.sin(a)*rr*.85}
      else if(r<.45+.25*(.4+night)){s.st='rest';s.tm=7+Math.random()*9}
      else s.tm=3+Math.random()*5}
  });
  if(lost&&!lost.found){lost.w+=dt;lost.mv=false}
  // draw
  cx.setTransform(DPR,0,0,DPR,0,0);cx.clearRect(0,0,W,H);
  cx.setTransform(DPR*z,0,0,DPR*z,-camx*DPR*z,-camy*DPR*z);
  cx.drawImage(gcv,camx*GS,camy*GS,v.w*GS,v.h*GS,camx,camy,v.w,v.h);
  // water shimmer
  cx.save();cx.lineWidth=1.6;cx.lineCap='round';for(let y=Math.floor(camy/40)*40;y<camy+v.h+40;y+=40){const xx=xr(y);if(xx<camx-60||xx>camx+v.w+60)continue;cx.strokeStyle='rgba(150,225,215,'+(.18+.18*Math.sin(t*2+y))+')';const o=Math.sin(t*1.3+y*.7)*22;cx.beginPath();cx.moveTo(xx-28+o,y);cx.lineTo(xx-8+o,y+2);cx.stroke()}
  for(let i=0;i<8;i++){const ya=960+Math.sin(t*.9+i)*30,xa=700+Math.cos(t*.7+i*2)*50;cx.strokeStyle='rgba(150,225,215,'+(.2+.15*Math.sin(t*2+i))+')';cx.beginPath();cx.moveTo(xa-9,ya+i*3-12);cx.lineTo(xa+9,ya+i*3-12);cx.stroke()}
  if(!window.__low&&!window.__calm)for(let i=0;i<3;i++){const k=t*.42+i*.333,id=Math.floor(k),u=k-id;const ox=700+(hh(id*3+i)-.5)*120,oy=965+(hh(id*5+i+9)-.5)*70;cx.strokeStyle='rgba(170,235,225,'+(.34*(1-u))+')';cx.lineWidth=1.3;cx.beginPath();cx.ellipse(ox,oy,3+u*24,(3+u*24)*.5,0,0,6.28);cx.stroke()}
  cx.restore();
  // y-sorted entities
  const E=[],m=140,x0=camx-m,x1=camx+v.w+m,y0=camy-60,y1=camy+v.h+330;
  const add=(o,y,f)=>{if(o.x>x0&&o.x<x1&&y>y0&&y<y1)E.push([y,f,o])};
  if(!window.__low)tufts.forEach(o=>add(o,o.y,drawTuft));trees.forEach(o=>add(o,o.y,drawTree));rocks.forEach(o=>add(o,o.y,drawRock));bushes.forEach(o=>add(o,o.y,drawBush));posts.forEach(o=>add(o,o.y,drawPost));signs.forEach(o=>add(o,o.y,drawSign));tents.forEach(o=>add(o,o.y,drawTent));sheep.forEach(o=>add(o,o.y,drawSheep));if(lost&&!lost.found)add(lost,lost.y,drawSheep);
  PLACES.forEach(p=>{if(p.id==='links'||!ART[p.id])return;add(p,p.y,o=>{cx.save();cx.translate(o.x,o.y);ART[o.id]();if(near===o.id&&!window.__nolabel){const k=(t*1.2)%1;cx.strokeStyle='rgba(244,200,115,'+(1-k)+')';cx.lineWidth=3;cx.beginPath();cx.ellipse(0,6,46+k*60,14+k*18,0,0,6.28);cx.stroke()}cx.restore()})});
  add({x:px,y:py},py,pilgrim);
  E.sort((a,b)=>a[0]-b[0]);
  // bridge is flat on the ground: draw before sorted entities
  {const p=PLACES.find(q=>q.id==='links');cx.save();cx.translate(p.x,p.y);ART.links();if(near==='links'&&!window.__nolabel){const k=(t*1.2)%1;cx.strokeStyle='rgba(244,200,115,'+(1-k)+')';cx.lineWidth=3;cx.beginPath();cx.ellipse(0,0,130+k*50,50+k*14,0,0,6.28);cx.stroke()}cx.restore()}
  E.forEach(([y,f,o])=>f(o));
  // fireflies, embers, leaves
  cx.save();cx.globalCompositeOperation='lighter';
  if(!window.__low&&TOD.fly>.02)flies.forEach(f=>{const x=f.x+Math.sin(t*.4*f.s+f.p)*40,y=f.y+Math.cos(t*.5*f.s+f.p)*24;if(x<x0||x>x1||y<y0||y>y1)return;cx.globalAlpha=(.3+.7*Math.abs(Math.sin(t*1.6*f.s+f.p)))*TOD.fly;glow(x,y-18,6,f.c?'rgba(120,255,225,.9)':'rgba(255,230,140,.9)','rgba(255,220,120,0)')});
  if(Math.random()<dt*26)embers.push({x:1050+(Math.random()-.5)*18,y:1240,vx:(Math.random()-.5)*14,vy:-30-Math.random()*50,l:1});
  embers=embers.filter(e=>(e.l-=dt*.6)>0);embers.forEach(e=>{e.x+=e.vx*dt;e.y+=e.vy*dt;cx.globalAlpha=e.l;cx.fillStyle='#ffb25a';cx.fillRect(e.x,e.y,2.2,2.2)});
  [[1050,1236,90,.5],[2050,598,70,.4],[620,1672,70,.4]].forEach(([x,y,r,a])=>{cx.globalAlpha=a;glow(x,y,r,'rgba(255,170,80,.5)','rgba(255,150,60,0)')});
  cx.restore();cx.globalAlpha=1;
  if(!window.__low&&!window.__calm)drawButterflies();
  if(!window.__low)leaves.forEach(l=>{l.y+=l.v*dt;l.x+=Math.sin(t+l.p)*10*dt;if(l.y>WY-110)l.y=520;cx.fillStyle='rgba(180,150,80,.7)';cx.save();cx.translate(l.x,l.y);cx.rotate(t+l.p);cx.fillRect(-2,-1,4,2);cx.restore()});
  if(lost&&!lost.found){const d=Math.hypot(lost.x-px,lost.y-py);if(d<340){cx.save();cx.globalAlpha=Math.min(1,(340-d)/160)*(.55+.45*Math.sin(t*3));cx.font='italic 600 13px Newsreader,Georgia,serif';cx.textAlign='center';cx.fillStyle='#f1e7d0';cx.shadowColor='rgba(0,0,0,.8)';cx.shadowBlur=6;cx.fillText('baa\u2026',lost.x+8,lost.y-30-((t*14)%10));cx.restore()}}
  // labels
  if(!window.__nolabel)PLACES.forEach(labelFor);
  // night light map + vignette
  cx.setTransform(DPR,0,0,DPR,0,0);todUpdate();if(!window.__low){lights();cx.imageSmoothingEnabled=true;cx.drawImage(lm,0,0,W,H)}else{cx.fillStyle=rgb(TOD.dr,TOD.da*.58);cx.fillRect(0,0,W,H)}
  if(TOD.ta>.005||TOD.sk[3]>.005){cx.save();cx.globalCompositeOperation='screen';
    if(TOD.sk[3]>.005){const sy=(640-camy)*z;if(sy>0){const sg=cx.createLinearGradient(0,Math.min(0,sy-640*z),0,sy);sg.addColorStop(0,rgb(TOD.sk,TOD.sk[3]));sg.addColorStop(1,rgb(TOD.sk,0));cx.fillStyle=sg;cx.fillRect(0,0,W,Math.min(H,sy))}}
    if(TOD.ta>.005){cx.fillStyle=rgb(TOD.tr,TOD.ta);cx.fillRect(0,0,W,H)}cx.restore()}
  drawBirds();
  const g=cx.createRadialGradient(W/2,H*.5,Math.min(W,H)*.45,W/2,H*.5,Math.max(W,H)*.85);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(2,6,8,.55)');cx.fillStyle=g;cx.fillRect(0,0,W,H);
  fxStep(dt);minimap();
}
let stuck=0;
function fxStep(dt){
  fx.clearRect(0,0,fxc.width,fxc.height);if(!confetti.length)return;
  fx.save();fx.scale(DPR,DPR);confetti=confetti.filter(c=>c.l>0);
  confetti.forEach(c=>{c.vy+=520*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.r+=c.vr*dt;c.l-=dt*.55;fx.save();fx.translate(c.x,c.y);fx.rotate(c.r);fx.globalAlpha=Math.max(0,Math.min(1,c.l*1.6));fx.fillStyle=c.col;
    if(c.k===0){fx.fillRect(-c.s*.4,-c.s*.25,c.s*.8,c.s*.5)}else if(c.k===1){fx.beginPath();fx.moveTo(0,-c.s*.45);fx.lineTo(c.s*.4,c.s*.35);fx.lineTo(-c.s*.4,c.s*.35);fx.closePath();fx.fill()}else{fx.beginPath();fx.arc(0,0,c.s*.28,0,6.28);fx.fill()}fx.restore()});
  fx.restore();
}
const COLS=['#e0a83e','#efcf88','#d2603f','#8aa586','#f1e7d0','#b5472e'];
function burst(n,x,y){x=x==null?W/2:x;y=y==null?H*.38:y;for(let i=0;i<n;i++){const a=Math.random()*6.28,v=180+Math.random()*420;confetti.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-260,r:Math.random()*6,vr:(Math.random()-.5)*10,s:8+Math.random()*10,k:i%3,col:COLS[i%COLS.length],l:1.4+Math.random()})}}

/* ---------- controls: joystick, action button, minimap, keys, tap ---------- */
const joy=document.createElement('div');joy.id='joy';joy.innerHTML='<b></b><i></i>';document.body.appendChild(joy);
const knob=joy.querySelector('i');let jid=null;
function joyMove(e){const r=joy.getBoundingClientRect(),cxp=r.left+r.width/2,cyp=r.top+r.height/2;let dx=e.clientX-cxp,dy=e.clientY-cyp;const m=r.width*.34,d=Math.hypot(dx,dy);if(d>m){dx*=m/d;dy*=m/d}knob.style.transform=`translate(${dx}px,${dy}px)`;jx=dx/m;jy=dy/m}
joy.addEventListener('pointerdown',e=>{jid=e.pointerId;joy.setPointerCapture(jid);joy.classList.add('on');joyMove(e);e.preventDefault()});
joy.addEventListener('pointermove',e=>{if(e.pointerId===jid)joyMove(e)});
['pointerup','pointercancel'].forEach(n=>joy.addEventListener(n,e=>{if(e.pointerId!==jid)return;jid=null;jx=jy=0;knob.style.transform='';joy.classList.remove('on')}));
const act=document.createElement('button');act.id='act';act.innerHTML='<span>Enter</span>';document.body.appendChild(act);
function actLabel(p){act.querySelector('span').textContent='Enter'}
act.addEventListener('click',()=>{if(near)onArrive(near)});
const mini=document.createElement('canvas');mini.id='mini';mini.width=176;mini.height=160;document.body.appendChild(mini);const mc=mini.getContext('2d');
function minimap(){
  if(((t*60)|0)%3)return;mc.clearRect(0,0,176,160);mc.drawImage(gcv,0,300*GS,WX*GS,(WY-300)*GS,0,0,176,160);
  const sx=176/WX,sy=160/(WY-300);
  PLACES.forEach(p=>{mc.fillStyle=near===p.id?'#fff':PAL.gold;mc.beginPath();mc.arc(p.x*sx,(p.y-300)*sy,near===p.id?5:(p.minor?2.2:3.6),0,6.28);mc.fill()});
  mc.fillStyle='#fff';mc.strokeStyle='rgba(255,255,255,.5)';mc.lineWidth=2;mc.beginPath();mc.arc(px*sx,(py-300)*sy,4+Math.sin(t*5),0,6.28);mc.stroke();mc.beginPath();mc.arc(px*sx,(py-300)*sy,3,0,6.28);mc.fill();
}
const keys={};
addEventListener('keydown',e=>{if(/INPUT|TEXTAREA/.test((e.target||{}).tagName||''))return;const k=e.key.toLowerCase();
  if(paused)return;
  if(['arrowup','w'].includes(k))keys.u=1;if(['arrowdown','s'].includes(k))keys.d=1;if(['arrowleft','a'].includes(k))keys.l=1;if(['arrowright','d'].includes(k))keys.r=1;
  if((k==='enter'||k===' '||k==='e')&&near){onArrive(near);e.preventDefault()}
  kx=(keys.r?1:0)-(keys.l?1:0);ky=(keys.d?1:0)-(keys.u?1:0)});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(['arrowup','w'].includes(k))keys.u=0;if(['arrowdown','s'].includes(k))keys.d=0;if(['arrowleft','a'].includes(k))keys.l=0;if(['arrowright','d'].includes(k))keys.r=0;kx=(keys.r?1:0)-(keys.l?1:0);ky=(keys.d?1:0)-(keys.u?1:0)});
function route(tx,ty){ // straight line, crossing the river only at the bridge
  const side=x=>x<xr(BRY);const pts=[];
  if(side(px)!==side(tx)){pts.push(side(px)?[1500,BRY]:[1800,BRY]);pts.push(side(px)?[1800,BRY]:[1500,BRY])}
  pts.push([tx,ty]);return pts;
}
function walkTo(id,enter){
  const p=PLACES.find(q=>q.id===id);if(!p)return;
  const ap={scroll:[1050,1330],tent:[560,1215],rare:[1000,690],links:[1650,1250],heresy:[2050,890],case:[640,1780],pond:[700,1060],meadow:[1330,1770]}[id];
  if(Math.hypot(p.x-px,p.y-py)<120){wp=[];if(enter){wpEnter=null;onArrive(id)}return}
  wp=route(ap[0],ap[1]);wpEnter=enter?id:null;
}
cv.addEventListener('pointerdown',e=>{
  const wx=e.clientX/z+camx,wy=e.clientY/z+camy;let best=null,bd=150;
  PLACES.forEach(p=>{const d=Math.hypot(p.x-wx,(p.y-70)-wy);if(d<bd){bd=d;best=p}});
  if(best)walkTo(best.id,true);else{wp=route(Math.max(120,Math.min(WX-120,wx)),Math.max(540,Math.min(WY-120,wy)));wpEnter=null}
});
requestAnimationFrame(frame);
window.World={PLACES,walkTo,burst,tod:()=>({h:TOD.h,mode:window.__todMode||'auto'}),
  setWp:a=>{wp=a;wpEnter=null},pos:()=>[px,py,face,dirx,moving],
  onNear:f=>onNear=f,onArrive:f=>onArrive=f,
  pause:v=>{paused=v;skip=0;document.body.classList.toggle('paused',!!v);if(v){jx=jy=kx=ky=0;knob.style.transform='';joy.classList.remove('on');for(const k in keys)keys[k]=0}},
  get near(){return near},playerAt:()=>px,
  setSheep:(i,found)=>{if(lost){const k=sheep.indexOf(lost);if(k>=0)sheep.splice(k,1)}let [x,y]=SPOTS[i%SPOTS.length];for(let k=0;k<20&&blocked(x,y);k++){x+=40;y+=18}lost={x,y,tx:x,ty:y,w:0,f:1,found:!!found,mv:false};if(found){lost.x=1330;lost.y=1800;lost.tx=lost.x;lost.ty=lost.y;sheep.push(lost)}},
  onFind:f=>onFind=f,
  tp:(x,y)=>{px=x;py=y;camx=px-W/z/2;camy=py-H/z/2;detect()}};
})();
