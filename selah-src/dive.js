/* SELAH — dive renderer v2: lantern-lit darkness, trench walls, bioluminescence, spring-physics descent, juice */
window.DiveFX=(function(){
const BOTTOM=10935;
function start(cv,get){
  const c=cv.getContext('2d');
  const lc=document.createElement('canvas'),lx=lc.getContext('2d');
  const gr=document.createElement('canvas');gr.width=gr.height=96;{const g=gr.getContext('2d'),im=g.createImageData(96,96);for(let i=0;i<im.data.length;i+=4){const v=Math.random()*255;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=22}g.putImageData(im,0,0)}
  let W,H,DPR,K,raf=0,alive=true,t=0,d=0,vel=0,last=performance.now(),shake=0,flash=0,boost=0,lowT=0,lastPinT=0,lastPinN=0;
  const size=()=>{DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;lc.width=Math.ceil(W/3);lc.height=Math.ceil(H/3);K=H/760};size();
  addEventListener('resize',size);
  const R=(()=>{let s=29;return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646}})();
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
  const VY=dep=>Math.log(1+dep/25)*110*K,dy=()=>H*.38,dx=()=>W*.56;
  const PAL=[[0,[118,214,232],[54,152,190]],[200,[34,112,160],[20,78,130]],[1000,[14,56,104],[8,34,78]],[4000,[7,22,56],[4,14,38]],[8000,[3,9,26],[2,6,18]],[BOTTOM,[1,3,10],[0,1,6]]];
  const pal=(dep,k)=>{let i=0;PAL.forEach((p,j)=>{if(dep>=p[0])i=j});const a=PAL[i],b=PAL[Math.min(PAL.length-1,i+1)];const f=b[0]===a[0]?0:clamp((dep-a[0])/(b[0]-a[0]),0,1);return a[k].map((x,j)=>Math.round(x+(b[k][j]-x)*f))};
  const rgb=a=>`rgb(${a[0]},${a[1]},${a[2]})`;
  const snow=[...Array(150)].map(()=>({x:R()*1200,y:R()*1000,z:.25+R()*.9,p:R()*6}));
  const specks=[...Array(70)].map(()=>({x:R()*1200,y:R()*1000,p:R()*6,s:.4+R(),h:R()>.5?190:280}));
  const lines=[...Array(30)].map(()=>({x:R(),y:R()*1000,l:.4+R()}));
  let bub=[],rings=[];
  /* cloak (verlet ribbon) */
  const cloak=[...Array(8)].map((_,i)=>({x:0,y:0,px:0,py:0,init:false}));
  /* world content */
  const CR=[
   {k:'school',dep:30,sp:26},{k:'school',dep:105,sp:-22},{k:'turtle',dep:250,sp:16},{k:'school',dep:430,sp:30},{k:'manta',dep:700,sp:-20},{k:'jelly',dep:880,sp:7},
   {k:'ship',dep:1300,x:.3,lab:'A ship bound for Tarshish \u00b7 Jonah 1:3'},{k:'jelly',dep:1560,sp:6},{k:'whale',dep:2150,sp:-15,lab:'The great fish \u00b7 Jonah 1:17'},{k:'jelly',dep:2700,sp:5},
   {k:'hatchet',dep:3150,sp:-14},{k:'wheels',dep:4200,x:.28,lab:'Chariot wheels \u00b7 Exodus 14:25'},{k:'angler',dep:4750,sp:-17},{k:'squid',dep:5700,sp:-9},{k:'hatchet',dep:6400,sp:15},
   {k:'angler',dep:7050,sp:14},{k:'leviathan',dep:8350,sp:-8,lab:'Leviathan \u00b7 Job 41'},{k:'jelly',dep:9500,sp:5}
  ].map((o,i)=>Object.assign({x:R(),ph:R()*6,i},o));
  /* ---------- creature drawing ---------- */
  let glows=[],lights=[];
  const body=()=>{const f=sm(150,900,d);return [Math.round(12+110*f),Math.round(48+122*f),Math.round(76+124*f),.5+.5*f]};
  const fillB=(a)=>{const b=body();c.fillStyle=`rgba(${b[0]},${b[1]},${b[2]},${b[3]*(a==null?1:a)})`;return b};
  function fish(x,y,s,dir,ph){fillB();for(let i=0;i<9;i++){const ox=Math.sin(t*.5+i*1.3+ph)*14+i*(15+i%3*4)*dir*-1,oy=Math.cos(t*.6+i*2+ph)*9+((i%4)-1.5)*11;c.save();c.translate(x+ox,y+oy);c.scale(dir*s,s);c.beginPath();c.moveTo(10,0);c.quadraticCurveTo(3,-6,-6,-2.5);c.lineTo(-9,-2);c.lineTo(-13,-5+Math.sin(t*10+i)*2);c.lineTo(-12,0);c.lineTo(-13,5+Math.sin(t*10+i)*2);c.lineTo(-9,2);c.lineTo(-6,2.5);c.quadraticCurveTo(3,6,10,0);c.fill();c.restore()}}
  function turtle(x,y,s,dir){c.save();c.translate(x,y);c.scale(dir*s,s);fillB();c.beginPath();c.ellipse(0,0,26,16,0,0,6.3);c.fill();c.beginPath();c.ellipse(26,-2,9,6,0,0,6.3);c.fill();const f=Math.sin(t*1.8)*10;c.beginPath();c.ellipse(-2,18+f*.3,18,5,.7+f/40,0,6.3);c.fill();c.beginPath();c.ellipse(-2,-18-f*.3,18,5,-.7-f/40,0,6.3);c.fill();c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=1.5;c.beginPath();c.moveTo(-14,-6);c.lineTo(14,-6);c.moveTo(-16,4);c.lineTo(16,4);c.stroke();c.restore()}
  function manta(x,y,s,dir){c.save();c.translate(x,y);c.scale(dir*s,s);fillB();const fl=Math.sin(t*1.6);c.beginPath();c.moveTo(60,0);c.quadraticCurveTo(10,-34*(1+fl*.5),-34,-4);c.quadraticCurveTo(-8,0,-34,4);c.quadraticCurveTo(10,34*(1-fl*.5),60,0);c.fill();c.strokeStyle='rgba(120,170,200,.6)';c.lineWidth=2.4;c.beginPath();c.moveTo(-30,0);c.quadraticCurveTo(-70,8+fl*6,-110,0);c.stroke();c.restore()}
  function jelly(x,y,s,ph){c.save();c.translate(x,y);c.scale(s,s);const pl=1+.14*Math.sin(t*1.8+ph);const g=c.createRadialGradient(0,-6,2,0,-4,26);g.addColorStop(0,'rgba(230,200,255,.9)');g.addColorStop(1,'rgba(150,110,230,.35)');c.fillStyle=g;c.beginPath();c.ellipse(0,0,24*pl,17/pl,0,Math.PI,0);c.quadraticCurveTo(14,6,0,4);c.quadraticCurveTo(-14,6,-24*pl,0);c.fill();c.strokeStyle='rgba(215,190,255,.55)';c.lineWidth=1.5;for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(i*7,3);for(let k=1;k<=7;k++)c.lineTo(i*7+Math.sin(t*1.6+k*.7+i+ph)*5,3+k*10);c.stroke()}c.restore();glows.push({x,y:y-4*s,r:46*s,c:'200,150,255',a:.5+.2*Math.sin(t*2+ph)})}
  function whale(x,y,s,dir){c.save();c.translate(x,y);c.scale(dir*s,s);fillB();const tl=Math.sin(t*.9)*10;c.beginPath();c.moveTo(-170,-6);c.quadraticCurveTo(-120,-62,-20,-58);c.quadraticCurveTo(90,-60,150,-30);c.quadraticCurveTo(178,-18,184,-4);c.quadraticCurveTo(170,26,120,34);c.quadraticCurveTo(40,50,-40,40);c.quadraticCurveTo(-120,34,-170,-6);c.fill();
    c.beginPath();c.moveTo(-168,-4);c.quadraticCurveTo(-200,-20+tl,-236,-44+tl*1.4);c.quadraticCurveTo(-216,-8+tl,-226,26+tl*1.4);c.quadraticCurveTo(-198,10+tl,-168,0);c.fill();
    c.beginPath();c.moveTo(30,30);c.quadraticCurveTo(60,70+tl,10,82+tl);c.quadraticCurveTo(26,56,-12,34);c.fill();c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.arc(150,-6,3.5,0,6.3);c.fill();c.restore()}
  function angler(x,y,s,dir,ph){c.save();c.translate(x,y);c.scale(dir*s,s);fillB();c.beginPath();c.moveTo(34,0);c.quadraticCurveTo(26,-30,-6,-26);c.quadraticCurveTo(-36,-20,-38,6);c.quadraticCurveTo(-30,26,0,24);c.quadraticCurveTo(26,22,34,6);c.fill();c.beginPath();c.moveTo(-34,4);c.lineTo(-58,-10+Math.sin(t*5+ph)*3);c.lineTo(-58,18+Math.sin(t*5+ph)*3);c.fill();c.strokeStyle='rgba(235,245,255,.9)';c.lineWidth=1.6;for(let i=0;i<6;i++){c.beginPath();c.moveTo(14+i*3.6,6);c.lineTo(14+i*3.6,13+(i%2)*3);c.stroke()}
    c.strokeStyle='rgba(120,160,180,.8)';c.lineWidth=2;c.beginPath();c.moveTo(14,-24);c.quadraticCurveTo(44,-58,62,-36);c.stroke();c.restore();const lx2=x+dir*s*62,ly=y-s*36;glows.push({x:lx2,y:ly,r:70*s,c:'255,225,120',a:.8+.2*Math.sin(t*3+ph),L:1})}
  function hatchet(x,y,s,dir,ph){c.save();c.translate(x,y);c.scale(dir*s,s);fillB();c.beginPath();c.moveTo(16,0);c.quadraticCurveTo(8,-18,-8,-12);c.lineTo(-22,-4);c.lineTo(-22,4);c.lineTo(-8,12);c.quadraticCurveTo(8,18,16,0);c.fill();c.restore();for(let i=0;i<6;i++)glows.push({x:x+dir*s*(8-i*4),y:y+s*(5+Math.sin(i)*2),r:10*s,c:'170,255,240',a:.7+.3*Math.sin(t*3+i+ph)})}
  function squid(x,y,s,dir,ph){c.save();c.translate(x,y);c.scale(dir*s,s);fillB();c.beginPath();c.moveTo(70,0);c.quadraticCurveTo(40,-30,-10,-22);c.quadraticCurveTo(-34,-14,-30,0);c.quadraticCurveTo(-34,14,-10,22);c.quadraticCurveTo(40,30,70,0);c.fill();c.beginPath();c.moveTo(-26,-10);c.lineTo(-44,0);c.lineTo(-26,10);c.fill();c.strokeStyle=c.fillStyle;c.lineWidth=5;c.lineCap='round';for(let i=0;i<8;i++){c.beginPath();c.moveTo(-26,-10+i*2.8);for(let k=1;k<=8;k++)c.lineTo(-26-k*14,-10+i*2.8+Math.sin(t*2+k*.6+i+ph)*8);c.stroke()}c.restore();glows.push({x:x+dir*s*34,y:y,r:40*s,c:'255,170,90',a:.5+.2*Math.sin(t*1.5+ph)})}
  function ship(x,y,s){c.save();c.translate(x,y);c.rotate(-.32);c.scale(s,s);fillB();c.beginPath();c.moveTo(-90,-6);c.quadraticCurveTo(-60,40,10,38);c.quadraticCurveTo(70,38,100,-14);c.lineTo(86,-18);c.lineTo(-80,-14);c.closePath();c.fill();c.fillRect(-4,-78,6,66);c.beginPath();c.moveTo(2,-76);c.lineTo(48,-52);c.lineTo(36,-40);c.lineTo(2,-52);c.fill();c.restore()}
  function wheel(x,y,s,ph){c.save();c.translate(x,y);c.rotate(t*.08+ph);c.scale(s,s);fillB();c.lineWidth=6;c.strokeStyle=c.fillStyle;c.beginPath();c.arc(0,0,30,0,6.3);c.stroke();for(let i=0;i<8;i++){c.save();c.rotate(i*Math.PI/4);c.fillRect(-2,-30,4,30);c.restore()}c.beginPath();c.arc(0,0,6,0,6.3);c.fill();c.restore()}
  function leviathan(x,y,s,dir,ph,px,py){const pts=[];for(let i=0;i<=46;i++){pts.push([x+dir*i*15*s,y+Math.sin(t*.7+i*.26+ph)*38*s*(.4+i/46*.6)])}
    c.save();c.lineCap='round';c.lineJoin='round';const b=body();for(let pass=0;pass<2;pass++){c.strokeStyle=pass?'rgba(255,140,50,.5)':`rgba(${b[0]},${b[1]},${b[2]},${b[3]})`;if(pass)c.setLineDash([2,34]);for(let i=1;i<pts.length;i++){c.lineWidth=(pass?3:(30-i*.45))*s;c.beginPath();c.moveTo(pts[i-1][0],pts[i-1][1]);c.lineTo(pts[i][0],pts[i][1]);c.stroke()}c.setLineDash([])}
    c.restore();const hx=pts[0][0],hy=pts[0][1];const near=Math.hypot(px-hx,py-hy)<520*K;glows.push({x:hx,y:hy,r:(near?120:60)*s,c:'255,90,30',a:near?.95:.45,L:1});
    for(let i=4;i<pts.length;i+=5)glows.push({x:pts[i][0],y:pts[i][1],r:20*s,c:'255,130,50',a:.4+.2*Math.sin(t*2+i)})}
  function drawCreature(o){
    const oy=dy()+(VY(o.dep)-VY(d));if(oy<-260||oy>H+260)return;
    const sp=o.sp||0,dir=sp>=0?1:-1;const span=W+900;const ox=(((o.x*span+t*sp+o.ph*40)%span)+span)%span-450;const x=o.x!=null&&(o.k==='ship'||o.k==='wheels')?o.x*W:ox;const s=K*(o.k==='whale'?1.05:o.k==='leviathan'?1.1:1);
    switch(o.k){case'school':fish(x,oy,s,dir,o.ph);break;case'turtle':turtle(x,oy,s,dir);break;case'manta':manta(x,oy,s*1.1,dir);break;case'jelly':jelly(x,oy,s*1.15,o.ph);break;case'whale':whale(x,oy,s,dir);break;case'angler':angler(x,oy,s,dir,o.ph);break;case'hatchet':hatchet(x,oy,s*1.2,dir,o.ph);break;case'squid':squid(x,oy,s*1.1,dir,o.ph);break;case'ship':ship(x,oy,s*1.1);break;case'wheels':wheel(x,oy,s,0);wheel(x+W*.22,oy+60*s,s*.8,2);wheel(x-W*.18,oy-70*s,s*.9,4);break;case'leviathan':leviathan(x,oy,s,dir,o.ph,dx(),dy());break}
    o._x=x;o._y=oy;
  }
  /* ---------- walls ---------- */
  function wall(side,par,col,a,k){
    const sv=VY(d)*par;c.beginPath();const edge=side<0?0:W;c.moveTo(edge,-10);
    for(let y=-10;y<=H+10;y+=9){const s=sv+(y-dy())*par;const p=W*(.075*k+.05*Math.sin(s*.011+side+k*3)+.03*Math.sin(s*.029+side*3.1+k)+.012*Math.sin(s*.081+k*7));c.lineTo(side<0?p:W-p,y)}
    c.lineTo(edge,H+10);c.closePath();c.fillStyle=col;c.globalAlpha=a;c.fill();c.globalAlpha=1;
  }
  /* ---------- scene ---------- */
  function frame(now){
    if(!alive)return;raf=requestAnimationFrame(frame);
    let dt=Math.min(.05,(now-last)/1000);last=now;const st=get();
    if(st.slow)dt*=.45;t+=dt;
    // spring-damped depth
    const target=st.phase==='count'?0:st.target,kk=st.phase==='ascend'?7:10,cc=st.phase==='ascend'?5.2:4.3;
    const acc=kk*(target-d)-cc*vel;vel+=acc*dt;d+=vel*dt;if(d<0){d=0;vel=0}
    shake=Math.max(0,shake-dt*2.2);flash=Math.max(0,flash-dt*2.4);boost=Math.max(0,boost-dt*.9);
    const K2=K,sx=(R()-.5)*shake*16*K2,sy=(R()-.5)*shake*16*K2;
    c.setTransform(DPR,0,0,DPR,sx*DPR,sy*DPR);glows=[];lights=[];
    // background
    const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,rgb(pal(d,1)));bg.addColorStop(1,rgb(pal(d+350,2)));c.fillStyle=bg;c.fillRect(-20,-20,W+40,H+40);
    // sky + surface
    const sy0=dy()-VY(d);
    if(sy0>-40){const sk=c.createLinearGradient(0,sy0-H,0,sy0);sk.addColorStop(0,'#1d2f6e');sk.addColorStop(.6,'#7a79b8');sk.addColorStop(1,'#f3c08c');c.fillStyle=sk;c.fillRect(-20,-20,W+40,Math.max(0,sy0)+22);
      const sg=c.createRadialGradient(W*.25,sy0,0,W*.25,sy0,W*.55);sg.addColorStop(0,'rgba(255,226,170,.8)');sg.addColorStop(1,'rgba(255,200,120,0)');c.fillStyle=sg;c.fillRect(0,sy0-H*.5,W,H*.5);
      c.fillStyle='rgba(255,255,255,.9)';for(let i=0;i<30;i++){const x=(i*97%W),y=(i*53%Math.max(1,sy0-30));if(y<sy0-80){c.globalAlpha=.3+.4*Math.abs(Math.sin(t+i));c.fillRect(x,y,1.6,1.6)}}c.globalAlpha=1;
      c.beginPath();c.moveTo(-10,sy0);for(let x=-10;x<=W+10;x+=12)c.lineTo(x,sy0+Math.sin(x*.035+t*2)*3+Math.sin(x*.011-t)*2);c.lineTo(W+10,sy0+8);c.lineTo(-10,sy0+8);c.fillStyle='rgba(215,248,255,.55)';c.fill();
      c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=1.4;c.beginPath();for(let x=-10;x<=W+10;x+=12){const y=sy0+Math.sin(x*.035+t*2)*3+Math.sin(x*.011-t)*2;x<0?c.moveTo(x,y):c.lineTo(x,y)}c.stroke()}
    // god rays
    const rl=1-sm(0,1500,d);if(rl>0.02){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=rl*.4;const top=Math.max(-40,sy0);for(let i=0;i<7;i++){const x=(i*.17+.02)*W+Math.sin(t*.35+i)*28;const g=c.createLinearGradient(0,top,0,top+H*1.1);g.addColorStop(0,'rgba(210,248,255,.5)');g.addColorStop(1,'rgba(210,248,255,0)');c.fillStyle=g;c.beginPath();c.moveTo(x-10,top);c.lineTo(x+12,top);c.lineTo(x+120+Math.sin(t*.3+i)*30,top+H*1.1);c.lineTo(x-70,top+H*1.1);c.fill()}c.restore()}
    // trench walls
    const wa=sm(110,800,d);if(wa>.01){const wc=pal(d+200,2).map(x=>Math.round(x*.42));[-1,1].forEach(sd=>{wall(sd,.55,`rgb(${wc[0]+6},${wc[1]+10},${wc[2]+16})`,wa*.9,.75);wall(sd,.85,`rgb(${wc[0]},${wc[1]+3},${wc[2]+6})`,wa,1)})}
    // creatures & relics
    CR.forEach(drawCreature);
    // bottom ruins
    const by=dy()+(VY(BOTTOM)-VY(d));
    if(by<H+260){c.fillStyle='#02040a';c.beginPath();c.moveTo(-10,H+300);c.lineTo(-10,by+70);for(let x=-10;x<=W+10;x+=16)c.lineTo(x,by+62+Math.sin(x*.02)*16+Math.sin(x*.07)*7);c.lineTo(W+10,H+300);c.fill();
      const gx=W*.54,cs=K;c.fillStyle='#0a1426';[[-120,70],[110,58],[-190,40]].forEach(([ox,h])=>{c.fillRect(gx+ox*cs-8*cs,by+50*cs-h*cs,16*cs,h*cs)});
      c.fillStyle='#ffe9b0';c.fillRect(gx-3.5*cs,by-96*cs,7*cs,100*cs);c.fillRect(gx-26*cs,by-68*cs,52*cs,7*cs);glows.push({x:gx,y:by-50*cs,r:230*cs,c:'255,220,140',a:.95,L:1})}
    // marine snow
    snow.forEach(s=>{s.y-=(vel*.045*K*s.z)+(-6*s.z*dt*K);s.x+=Math.sin(t*.5+s.p)*.25;const px2=(s.x%W+W)%W;let py=s.y%H;if(py<0)py+=H;s.y=py;c.fillStyle=`rgba(225,242,255,${.1+.3*s.z*Math.min(1,.4+d/2500)})`;c.beginPath();c.arc(px2,py,.8+s.z*1.5,0,6.3);c.fill()});
    // bubbles
    if(Math.random()<dt*5||st.burst){for(let i=0;i<(st.burst?10:1);i++)bub.push({x:dx()+(Math.random()-.5)*28,y:dy()-44*K,v:46+Math.random()*70,r:1.4+Math.random()*4,p:Math.random()*6})}
    for(let i=bub.length-1;i>=0;i--){const b=bub[i];b.y-=b.v*dt*(1+Math.min(4,Math.abs(vel)/350));b.x+=Math.sin(t*3+b.p)*.5;if(b.y<-10){bub.splice(i,1);continue}c.strokeStyle='rgba(225,250,255,.7)';c.lineWidth=1;c.beginPath();c.arc(b.x,b.y,b.r,0,6.3);c.stroke();c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.arc(b.x-b.r*.3,b.y-b.r*.3,b.r*.25,0,6.3);c.fill()}
    // ---- darkness / lantern light mask ----
    const dark=clamp(Math.pow(clamp(d/2500,0,1),.8)*.94+(d>0?.03:0),0,.96);
    const LR=(310-140*clamp(d/BOTTOM,0,1)+boost*150)*K*(1+.025*Math.sin(t*9)+.02*Math.sin(t*23));
    if(dark>.02){lx.globalCompositeOperation='source-over';lx.setTransform(1,0,0,1,0,0);lx.clearRect(0,0,lc.width,lc.height);lx.fillStyle=`rgba(0,2,14,${dark})`;lx.fillRect(0,0,lc.width,lc.height);lx.globalCompositeOperation='destination-out';
      const hole=(x,y,r,a)=>{const g=lx.createRadialGradient(x/3,y/3,0,x/3,y/3,r/3);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(.45,`rgba(0,0,0,${a*.7})`);g.addColorStop(1,'rgba(0,0,0,0)');lx.fillStyle=g;lx.beginPath();lx.arc(x/3,y/3,r/3,0,6.3);lx.fill()};
      hole(dx()+10*K,dy()+40*K,LR,1);hole(dx()+14*K,dy()-4*K,LR*.45,1);glows.forEach(g=>{if(g.L)hole(g.x,g.y,g.r*2.2,.9)});
      c.setTransform(DPR,0,0,DPR,sx*DPR,sy*DPR);c.drawImage(lc,-6,-6,W+12,H+12)}
    c.setTransform(DPR,0,0,DPR,sx*DPR,sy*DPR);
    // ---- additive pass: glows, plankton, lantern ----
    c.save();c.globalCompositeOperation='lighter';
    glows.forEach(g=>{const gg=c.createRadialGradient(g.x,g.y,0,g.x,g.y,g.r);gg.addColorStop(0,`rgba(${g.c},${g.a})`);gg.addColorStop(.35,`rgba(${g.c},${g.a*.28})`);gg.addColorStop(1,`rgba(${g.c},0)`);c.fillStyle=gg;c.beginPath();c.arc(g.x,g.y,g.r,0,6.3);c.fill()});
    const bio=sm(600,3500,d);if(bio>.02)specks.forEach(s=>{const x=((s.x+Math.sin(t*.3*s.s+s.p)*30)%W+W)%W;let y=((s.y-vel*.03*K*s.s)%H+H)%H;s.y=y;const a=bio*(.25+.5*Math.abs(Math.sin(t*s.s*1.4+s.p)));c.fillStyle=`hsla(${s.h},90%,70%,${a})`;c.beginPath();c.arc(x,y,1.2+s.s,0,6.3);c.fill()});
    // diver lantern bloom
    const lg=c.createRadialGradient(dx()+22*K,dy()+4*K,0,dx()+22*K,dy()+4*K,LR*.55);lg.addColorStop(0,'rgba(255,225,150,.75)');lg.addColorStop(.25,'rgba(255,205,120,.28)');lg.addColorStop(1,'rgba(255,190,90,0)');c.fillStyle=lg;c.beginPath();c.arc(dx()+22*K,dy()+4*K,LR*.55,0,6.3);c.fill();
    // sonar & shock rings
    rings=rings.filter(r=>(r.l-=dt*r.fade)>0);rings.forEach(r=>{const p=1-r.l;c.strokeStyle=`rgba(${r.c},${r.l*.8})`;c.lineWidth=r.w*K;c.beginPath();c.arc(dx(),dy(),r.r0*K+p*r.sp*K,0,6.3);c.stroke()});
    // speed lines
    const sl=clamp(Math.abs(vel)/650,0,1);if(sl>.03){c.lineCap='round';lines.forEach(l=>{l.y=(l.y-(vel*.5*K+ (vel>=0?900:-900))*dt*l.l)%(H+200);if(l.y<-100)l.y+=H+200;const x=l.x*W,len=(40+Math.abs(vel)*.12)*K*l.l;const g=c.createLinearGradient(x,l.y,x,l.y+len);g.addColorStop(0,'rgba(220,250,255,0)');g.addColorStop(1,`rgba(220,250,255,${.4*sl*l.l})`);c.strokeStyle=g;c.lineWidth=1.6*K;c.beginPath();c.moveTo(x,l.y);c.lineTo(x,l.y+len);c.stroke()})}
    c.restore();
    drawDiver(dt);
    // relic captions (when lit)
    c.textAlign='center';CR.forEach(o=>{if(!o.lab||o._y==null)return;const dist=Math.hypot(o._x-dx(),o._y-dy());const a=clamp(1-dist/(LR*.95),0,1);if(a<.05)return;c.font=`italic 600 ${Math.round(13*Math.max(1,K))}px Fraunces,Georgia,serif`;c.fillStyle=`rgba(255,236,190,${a})`;c.shadowColor='rgba(0,0,0,.9)';c.shadowBlur=8;c.fillText(o.lab,clamp(o._x,120,W-120),o._y+56*K);c.shadowBlur=0});
    // ---- ruler & pins ----
    ruler(st);
    // post: vignette, low air, grain, flash
    const vg=c.createRadialGradient(W/2,H*.45,Math.min(W,H)*.35,W/2,H*.45,Math.max(W,H)*.85);vg.addColorStop(0,'rgba(0,0,8,0)');vg.addColorStop(1,`rgba(0,0,8,${.35+.35*clamp(d/4000,0,1)})`);c.fillStyle=vg;c.fillRect(-20,-20,W+40,H+40);
    if(st.air!=null&&st.air<10&&st.phase==='live'){lowT+=dt;const p=.5+.5*Math.sin(lowT*(st.air<5?9:5));const rg=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.75);rg.addColorStop(0,'rgba(255,40,60,0)');rg.addColorStop(1,`rgba(255,40,60,${.12+.28*p})`);c.fillStyle=rg;c.fillRect(-20,-20,W+40,H+40)}
    c.save();c.globalAlpha=1;c.setTransform(1,0,0,1,0,0);const pat=c.createPattern(gr,'repeat');c.translate(Math.floor(Math.random()*96),Math.floor(Math.random()*96));c.fillStyle=pat;c.fillRect(-96,-96,cv.width+96,cv.height+96);c.restore();
    if(flash>0){c.setTransform(1,0,0,1,0,0);c.fillStyle=`rgba(255,244,210,${flash*.55})`;c.fillRect(0,0,cv.width,cv.height)}
  }
  function drawDiver(dt){
    const S=K*1.25,x=dx(),y=dy()+Math.sin(t*1.3)*5*K,tilt=clamp(-vel/5000,-.22,.22)+Math.sin(t*.9)*.03;
    c.save();c.translate(x,y);c.rotate(tilt);
    // cloak ribbon (verlet)
    const sh={x:-3*S,y:-38*S};
    cloak.forEach((n,i)=>{const wx=x+sh.x,wy=y+sh.y;if(!n.init){n.x=n.px=wx-0;n.y=n.py=wy-i*9*S;n.init=true}});
    // simulate in screen space
    const ax=x-3*S,ay=y-38*S;cloak[0].x=ax;cloak[0].y=ay;
    for(let i=1;i<cloak.length;i++){const n=cloak[i];const vx=(n.x-n.px)*.93,vy=(n.y-n.py)*.93;n.px=n.x;n.py=n.y;n.x+=vx+Math.sin(t*2+i*.8)*.18*S;n.y+=vy-(1.1+Math.min(5,Math.abs(vel)/260))*dt*34*S*.1}
    for(let it=0;it<4;it++){for(let i=1;i<cloak.length;i++){const a=cloak[i-1],b=cloak[i];let dxx=b.x-a.x,dyy=b.y-a.y;const dist=Math.hypot(dxx,dyy)||1,diff=(dist-9.5*S)/dist;if(i-1===0){b.x-=dxx*diff;b.y-=dyy*diff}else{a.x+=dxx*diff*.5;a.y+=dyy*diff*.5;b.x-=dxx*diff*.5;b.y-=dyy*diff*.5}}cloak[0].x=ax;cloak[0].y=ay}
    c.restore();
    c.save();c.lineCap='round';c.lineJoin='round';for(let i=1;i<cloak.length;i++){const a=cloak[i-1],b=cloak[i];c.strokeStyle=`rgba(${190-i*6},${170-i*6},255,${.9-i*.07})`;c.lineWidth=Math.max(2,(15-i*1.7)*S);c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}c.restore();
    c.save();c.translate(x,y);c.rotate(tilt);
    // legs
    const kick=Math.sin(t*2.8)*10*S;c.strokeStyle='#e9dcc0';c.lineWidth=6*S;c.lineCap='round';c.beginPath();c.moveTo(-4*S,-6*S);c.quadraticCurveTo(-8*S,10*S,-10*S+kick*.3,24*S+kick*.4);c.moveTo(5*S,-6*S);c.quadraticCurveTo(8*S,10*S,11*S-kick*.3,24*S-kick*.4);c.stroke();
    c.fillStyle='#5a4aa8';c.beginPath();c.ellipse(-10*S+kick*.3,26*S+kick*.4,7*S,3*S,.5,0,6.3);c.fill();c.beginPath();c.ellipse(11*S-kick*.3,26*S-kick*.4,7*S,3*S,-.5,0,6.3);c.fill();
    // torso
    const tg=c.createLinearGradient(-14*S,-40*S,14*S,0);tg.addColorStop(0,'#efe3ff');tg.addColorStop(1,'#a58be8');c.fillStyle=tg;c.beginPath();c.moveTo(-13*S,-6*S);c.quadraticCurveTo(-17*S,-34*S,-5*S,-44*S);c.lineTo(7*S,-44*S);c.quadraticCurveTo(18*S,-34*S,14*S,-6*S);c.quadraticCurveTo(0,0,-13*S,-6*S);c.fill();
    c.fillStyle='rgba(60,40,120,.35)';c.fillRect(-12*S,-18*S,26*S,4*S);
    // head + hood
    c.fillStyle='#f0d2a8';c.beginPath();c.arc(2*S,-52*S,8*S,0,6.3);c.fill();c.fillStyle='#4a3a8e';c.beginPath();c.arc(0,-54*S,10*S,Math.PI*1.02,Math.PI*2.1);c.fill();c.fillStyle='rgba(30,20,60,.8)';c.beginPath();c.arc(5*S,-52*S,1.2*S,0,6.3);c.fill();
    // arm + lantern
    c.strokeStyle='#d9c8ff';c.lineWidth=5.5*S;c.beginPath();c.moveTo(8*S,-36*S);c.quadraticCurveTo(18*S,-28*S,22*S,-14*S);c.stroke();
    c.strokeStyle='#caa35a';c.lineWidth=1.6*S;c.beginPath();c.moveTo(22*S,-14*S);c.lineTo(24*S,-6*S);c.stroke();
    c.fillStyle='#3a2a14';c.fillRect(19*S,-6*S,10*S,2*S);c.fillStyle='#fff1c4';c.fillRect(20*S,-4*S,8*S,12*S);c.fillStyle='#3a2a14';c.fillRect(19*S,8*S,10*S,2*S);
    c.restore();
  }
  function ruler(st){
    c.save();c.textAlign='left';const fs=Math.round(10*Math.max(1,K));c.font=`700 ${fs}px Outfit,sans-serif`;
    const top=200*Math.min(1,H/760),bot=H-130;
    c.strokeStyle='rgba(255,255,255,.2)';c.lineWidth=1;c.beginPath();c.moveTo(18,top);c.lineTo(18,bot);c.stroke();
    [0,100,500,1000,2000,4000,6000,8000,10000].forEach(m=>{const y=dy()+(VY(m)-VY(d));if(y<top||y>bot)return;c.strokeStyle='rgba(255,255,255,.4)';c.beginPath();c.moveTo(18,y);c.lineTo(m>=1000?32:26,y);c.stroke();c.fillStyle='rgba(235,245,255,.55)';c.fillText(m>=1000?(m/1000)+'k':m,36,y+3.5)});
    const LN=[[200,'TWILIGHT'],[1000,'MIDNIGHT'],[4000,'ABYSS'],[8000,'TEHOM'],[BOTTOM,'THE BOTTOM']];
    LN.forEach(([m,n])=>{const y=dy()+(VY(m)-VY(d));if(y<top||y>bot)return;c.strokeStyle='rgba(255,226,160,.28)';c.setLineDash([3,6]);c.beginPath();c.moveTo(60,y);c.lineTo(W,y);c.stroke();c.setLineDash([]);c.textAlign='right';c.fillStyle='rgba(255,226,160,.7)';c.fillText(n.split('').join('\u200a'),W-14,y-5);c.textAlign='left'});
    const pins=st.pins||[];if(pins.length!==lastPinN){lastPinN=pins.length;lastPinT=t}
    pins.forEach((p,i)=>{const y=dy()+(VY(p.d)-VY(d));if(y<top||y>bot)return;const col={1:'#cfe3ff',3:'#79b8ff',6:'#b88cff',10:'#ffd37a'}[p.pts];c.fillStyle=col;c.shadowColor=col;c.shadowBlur=10;c.beginPath();c.arc(18,y,p.pts>=6?5:3.4,0,6.3);c.fill();c.shadowBlur=0;
      if(i===pins.length-1&&t-lastPinT<3.2){c.fillStyle=col;c.font=`800 ${fs+2}px Outfit,sans-serif`;c.globalAlpha=Math.min(1,(3.2-(t-lastPinT)));c.fillText(p.name,40,y+4);c.globalAlpha=1;c.font=`700 ${fs}px Outfit,sans-serif`}});
    const cy=dy();c.fillStyle='#ffe3a1';c.shadowColor='#ffe3a1';c.shadowBlur=8;c.beginPath();c.moveTo(20,cy);c.lineTo(8,cy-7);c.lineTo(8,cy+7);c.fill();c.shadowBlur=0;
    c.restore();
  }
  raf=requestAnimationFrame(frame);
  return {
    stop(){alive=false;cancelAnimationFrame(raf);removeEventListener('resize',size)},
    depth:()=>d,velocity:()=>vel,
    ping(){rings.push({r0:14,sp:W*.95/K,w:1.6,l:1,fade:1.1,c:'150,240,225'});rings.push({r0:14,sp:W*.7/K,w:1,l:1,fade:1.4,c:'150,240,225'})},
    hit(tier){const m={1:.15,3:.35,6:.7,10:1.2}[tier];shake=Math.max(shake,m);boost=Math.max(boost,tier>=6?1:.4);if(tier>=6)flash=Math.max(flash,tier>=10?1:.45);rings.push({r0:10,sp:(tier>=10?W*1.3:W*.8)/K,w:tier>=6?5:3,l:1,fade:tier>=10?.8:1.2,c:{1:'207,227,255',3:'121,184,255',6:'184,140,255',10:'255,211,122'}[tier]});for(let i=0;i<(tier>=6?18:8);i++)bub.push({x:dx()+(Math.random()-.5)*34,y:dy()-40*K,v:60+Math.random()*120,r:1.5+Math.random()*4.5,p:Math.random()*6})},
    flash(a){flash=Math.max(flash,a)},shake(a){shake=Math.max(shake,a)}
  };
}
return {start,BOTTOM};
})();
