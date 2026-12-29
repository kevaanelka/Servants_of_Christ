/* SELAH — pixel-art mountain climb renderer. Rendered per-pixel at low resolution, scaled up crisp. */
window.ClimbFX=(function(){
const SUMMIT=9000,M=12,SP=SUMMIT/M;
const h2=(x,y)=>{let n=(x*374761393+y*668265263)|0;n=(n^(n>>>13))*1274126177|0;return((n^(n>>>16))>>>0)/4294967296};
const clamp=(x,a,b)=>x<a?a:x>b?b:x;
const SPR=['...hhhh.....','..hHhhhh....','..hhsshh....','..hhsshh....','...hhhh.....','..cccccc....','.ccccccc.L..','.cCcccbc.L..','.ccccccc.lL.','..cCcccc.LL.','..cccccc....'];
const LEGS=[['...c..c.....','...k..k.....'],['..c....c....','..k....k....'],['...cc.c.....','...kk.k.....']];
const COL={h:[150,96,60],H:[198,142,92],s:[240,210,168],c:[232,220,192],C:[178,164,134],b:[201,161,90],l:[255,233,168],L:[106,74,20],k:[48,36,28]};
function start(cv,get){
  const c=cv.getContext('2d');let W,H,PX,lo,lx,img,data,raf=0,alive=true,t=0,last=performance.now(),alt=0,vel=0,shake=0,flash=0,boost=0,rings=[],parts=[],pilY=0;
  const size=()=>{PX=window.__px||(innerWidth<520?3:4);W=Math.ceil(innerWidth/PX);H=Math.ceil(innerHeight/PX);lo=document.createElement('canvas');lo.width=W;lo.height=H;lx=lo.getContext('2d');img=lx.createImageData(W,H);data=img.data;cv.width=W*PX;cv.height=H*PX;pilY=Math.floor(H*.6)};size();addEventListener('resize',size);
  const mw=a=>{if(a<0)return 9999;const k=Math.max(0,1-a/(SP*1.03));return W*.44*Math.pow(k,.85)+3*Math.sin(a*.07)+2*Math.sin(a*.19+1.3)};
  const pathX=a=>W*.5+Math.sin(a*.045)*Math.max(4,mw(a))*.5;
  function skyCol(a,px,py,out){
    const g=clamp(a/SP,0,1.2)*5,b=Math.floor(g),f=g-b,d=(h2(px,py)-.5)*.5;const bb=b+(f+d>.5?1:0);
    const P=[[52,70,76],[38,54,60],[26,40,46],[18,28,34],[12,19,24],[8,12,16],[6,8,11]];const p=P[Math.min(6,bb)];
    out[0]=p[0];out[1]=p[1];out[2]=p[2];
    if(a<30){const w=(30-a)/30;out[0]+=w*60;out[1]+=w*34;out[2]+=w*6}
    const sa=Math.floor(a*.4+alt/M*.12);
    if(h2(px*3+7,sa)<.016){const tw=.55+.45*Math.sin(t*3+px*1.7);const v=120+110*tw;out[0]=out[1]=v;out[2]=v+8}
    if(a>SP*.72){const s=Math.sin(px*.06+t*.35+a*.03)*.5+.5;const s2=Math.sin(px*.03-t*.2+a*.05)*.5+.5;const w=Math.max(0,Math.sin(a*.045+px*.02+t*.15))*s*(.5+.5*s2);out[1]+=70*w;out[2]+=50*w;out[0]+=25*w*s2}
  }
  function frame(now){
    if(!alive)return;raf=requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;const st=get();
    const tg=st.target||0;vel+=(10*(tg-alt)-4.3*vel)*dt;alt+=vel*dt;if(alt<0){alt=0;vel=0}
    shake=Math.max(0,shake-dt*2.4);flash=Math.max(0,flash-dt*2.6);boost=Math.max(0,boost-dt);
    const cx=W*.5,altp=alt/M,out=[0,0,0];let i=0;
    for(let py=0;py<H;py++){const a=altp+(pilY-py);
      for(let px=0;px<W;px++,i+=4){
        let r,g,b;
        const wd=mw(a),dx=px-cx;
        if(a<0){ // ground
          const n=h2(px>>1,(py+Math.floor(altp))>>1);const v=n<.3?0:n<.7?1:2;r=[22,34,24][v]+ (a>-3?8:0);g=[44,62,42][v]+(a>-3?14:0);b=[34,46,34][v]+(a>-3?10:0);
          if(a>-1.5&&a<0){r=40;g=70;b=60}
        }else if(Math.abs(dx)<wd){ // mountain
          const f=dx/wd;let v=.58-.26*f+.26*(h2(px>>1,Math.floor(a)>>1)-.5)+.09*Math.sin(a*.3+px*.06);
          v=Math.round(clamp(v,0,1)*5)/5;
          const snow=SP*.6+10*Math.sin(px*.11)+h2(px,Math.floor(a))*5;
          if(a>snow||(a>snow-8&&h2(px,a|0)<.35)){const s=170+70*v;r=s*.92;g=s*.97;b=s+15;if(f>.35){r*=.8;g*=.84}}
          else if(a<46){r=18+34*v;g=44+60*v;b=34+36*v}
          else{r=56+86*v;g=56+82*v;b=58+74*v}
          const pxp=pathX(a);if(Math.abs(px-pxp)<1.1&&((a|0)%5<3)){r=235;g=200;b=120}
        }else{ // sky + far ranges
          skyCol(a,px,py,out);r=out[0];g=out[1];b=out[2];
          const fa=a+altp*.0;const sc=altp*.5;
          const rA=pilY-py+sc;const r1=34+14*Math.sin(px*.06+1)+8*Math.sin(px*.17)+(h2(px>>1,0)*3);
          const r2=18+10*Math.sin(px*.05+3)+6*Math.sin(px*.13+.5);
          const rB=pilY-py+altp*.8;
          if(rB<r2&&rB>-10){r=16;g=26;b=26}
          else if(rA<r1&&rA>-10){r=22;g=34;b=34}
          // clouds
          if(altp>40&&altp<SP*.65){for(let k=0;k<4;k++){const cb=110+k*130;const dd=Math.abs(a-cb-3*Math.sin(px*.07+t*.3+k));const cw=3+3*Math.sin(px*.05+k*2+t*.2);if(dd<cw&&Math.sin(px*.04+k*3-t*.1)>-.2){r=r*.5+150;g=g*.5+146;b=b*.5+140}}}
        }
        data[i]=r;data[i+1]=g;data[i+2]=b;data[i+3]=255;
      }
    }
    lx.putImageData(img,0,0);
    // trees at the foot
    for(let k=0;k<14;k++){const tx=Math.floor((h2(k,3)*1.1-.05)*W),ty=pilY+Math.floor(altp)*0+(k%3)*3+4-altp;if(ty<-20||ty>H+10)continue;const s=3+(k%4);lx.fillStyle='#10301f';lx.fillRect(tx,ty-s*2,1,s*2);lx.fillStyle='#1e5a37';for(let q=0;q<s;q++)lx.fillRect(tx-q,ty-s*2+q*2,q*2+1,2)}
    // campfire
    {const fy=pilY+6-altp;if(fy>-10&&fy<H+10){const fx=Math.floor(W*.5-16);lx.fillStyle='#5a3a1a';lx.fillRect(fx-2,fy,5,1);lx.fillStyle=(Math.floor(t*8)%2)?'#ffb347':'#ff8a2a';lx.fillRect(fx-1,fy-3,3,3);lx.fillStyle='#ffe28a';lx.fillRect(fx,fy-2,1,2);lx.globalAlpha=.1;lx.fillStyle='#ffb347';lx.beginPath();lx.arc(fx,fy-2,16,0,6.3);lx.fill();lx.globalAlpha=1}}
    // summit beacon (cross + star)
    {const sy=pilY-(SP-altp),sx=Math.floor(cx);if(sy>-30&&sy<H+30){lx.fillStyle='#fff4c8';lx.fillRect(sx,sy-9,1,10);lx.fillRect(sx-3,sy-6,7,1);const gl=.18+.06*Math.sin(t*3);lx.globalAlpha=gl;lx.fillStyle='#ffe9a0';lx.beginPath();lx.arc(sx,sy-5,22,0,6.3);lx.fill();lx.globalAlpha=1;
      lx.fillStyle='#fff';for(let k=0;k<4;k++){const ang=k*Math.PI/2+t*.2;lx.fillRect(Math.round(sx+Math.cos(ang)*6),Math.round(sy-5+Math.sin(ang)*6),1,1)}}}
    // camp flags
    [500,1500,3000,5000,7000].forEach(m=>{const a=m/M,fy=pilY-(a-altp);if(fy<-12||fy>H+12)return;const fx=Math.floor(pathX(a));lx.fillStyle='#caa35a';lx.fillRect(fx+2,fy-8,1,9);lx.fillStyle=Math.floor(t*4+m)%2?'#e05a5a':'#c94a4a';lx.fillRect(fx+3,fy-8,4,2);lx.fillRect(fx+3,fy-6,3,1)});
    // speed streaks
    const sp=Math.abs(vel);if(sp>200){lx.fillStyle='rgba(237,230,209,.35)';for(let k=0;k<10;k++){const x=Math.floor(h2(k,9)*W),y=Math.floor((h2(k,11)*H+t*sp*.05*(vel>0?1:-1))%H+H)%H;lx.fillRect(x,y,1,3+Math.floor(sp/300))}}
    // pilgrim
    const pa=altp,px0=Math.floor(pathX(pa)),dir=pathX(pa+2)>=pathX(pa-2)?1:-1,moving=Math.abs(vel)>8,fr=moving?(Math.floor(t*9)%2?1:0):2,bob=moving?0:(Math.floor(t*2)%2);
    const rows=SPR.concat(LEGS[fr]),ox=px0-6,oy=pilY-rows.length+bob;
    for(let ry=0;ry<rows.length;ry++){const row=rows[ry];for(let rx=0;rx<12;rx++){const ch=row[dir>0?rx:11-rx];if(ch==='.'||!COL[ch])continue;const q=COL[ch];lx.fillStyle=`rgb(${q[0]},${q[1]},${q[2]})`;lx.fillRect(ox+rx,oy+ry,1,1)}}
    const lxp=ox+(dir>0?10:1),lyp=oy+8;
    // lantern glow
    const gr=20+boost*20+Math.sin(t*9)*.8;for(let k=3;k>=1;k--){lx.globalAlpha=.07*(boost>0?1.6:1);lx.fillStyle='#ffd27a';lx.beginPath();lx.arc(lxp,lyp,gr*k/3,0,6.3);lx.fill()}lx.globalAlpha=1;
    // rings & particles
    rings=rings.filter(r=>(r.l-=dt*r.f)>0);rings.forEach(r=>{lx.strokeStyle=r.c;lx.globalAlpha=r.l;lx.lineWidth=r.w;lx.beginPath();lx.arc(lxp,lyp,2+(1-r.l)*r.s,0,6.3);lx.stroke()});lx.globalAlpha=1;
    parts=parts.filter(p=>(p.life-=dt)>0);parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;lx.fillStyle=p.c;lx.globalAlpha=Math.min(1,p.life*2);lx.fillRect(Math.round(p.x),Math.round(p.y),p.s,p.s)});lx.globalAlpha=1;
    // upscale
    const sx=(Math.random()-.5)*shake*14,sy=(Math.random()-.5)*shake*14;
    c.imageSmoothingEnabled=false;c.setTransform(1,0,0,1,0,0);c.drawImage(lo,0,0,W,H,sx,sy,W*PX,H*PX);
    const vg=c.createRadialGradient(cv.width/2,cv.height*.55,Math.min(cv.width,cv.height)*.35,cv.width/2,cv.height*.55,Math.max(cv.width,cv.height)*.8);vg.addColorStop(0,'rgba(0,0,10,0)');vg.addColorStop(1,'rgba(0,0,10,.5)');c.fillStyle=vg;c.fillRect(0,0,cv.width,cv.height);
    if(st.air!=null&&st.air<8&&st.phase==='live'){const p=.5+.5*Math.sin(t*(st.air<4?10:6));c.fillStyle=`rgba(255,40,60,${.06+.12*p})`;c.fillRect(0,0,cv.width,cv.height)}
    if(flash>0){c.fillStyle=`rgba(255,244,210,${flash*.5})`;c.fillRect(0,0,cv.width,cv.height)}
  }
  raf=requestAnimationFrame(frame);
  const burst=(n,cols)=>{const lxp=W*.5,lyp=pilY-6;for(let i=0;i<n;i++){const a=Math.random()*6.28,s=20+Math.random()*60;parts.push({x:lxp,y:lyp,vx:Math.cos(a)*s,vy:Math.sin(a)*s-20,g:60,life:.6+Math.random()*.8,s:Math.random()<.3?2:1,c:cols[i%cols.length]})}};
  return{stop(){alive=false;cancelAnimationFrame(raf);removeEventListener('resize',size)},depth:()=>alt,
    ping(){rings.push({s:Math.max(W,H)*.6,w:1,l:1,f:1.2,c:'#9fe8dd'})},
    hit(tier){shake=Math.max(shake,{1:.1,3:.3,6:.6,10:1}[tier]);boost=1.2;if(tier>=6)flash=Math.max(flash,tier>=10?.9:.4);
      const col={1:['#e5deca'],3:['#79b8ff','#e5deca'],6:['#b88cff','#ffe9a8','#fff'],10:['#ffd37a','#fff4c8','#ff9a5a','#fff']}[tier];burst({1:8,3:16,6:34,10:70}[tier],col);
      rings.push({s:Math.max(W,H)*(tier>=10?1.1:.7),w:tier>=6?3:2,l:1,f:tier>=10?.8:1.2,c:{1:'#e5deca',3:'#79b8ff',6:'#b88cff',10:'#ffd37a'}[tier]})},
    flash(a){flash=Math.max(flash,a)}};
}
return{start,SUMMIT};
})();
