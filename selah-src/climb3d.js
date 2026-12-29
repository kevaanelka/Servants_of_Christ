/* SELAH — 3D vertical climb (three.js r128). The pilgrim scales a tall cliff spire; the camera follows him straight up.
   Same API as the 2D renderer; falls back to it when WebGL / three.js is unavailable or the player turns 3D off. */
(function(){
const two=window.ClimbFX,SUMMIT=two.SUMMIT;
function start3(cv,get){
  const T=window.THREE,clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
  const R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
  R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.setSize(innerWidth,innerHeight,false);
  R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.1;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(56,innerWidth/innerHeight,.3,1600);scene.fog=new T.Fog(0xaabbd0,40,420);
  /* ---------- noise ---------- */
  const hs=(x,y,z)=>{const n=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return n-Math.floor(n)};
  const vn=(x,y,z)=>{const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),xf=x-xi,yf=y-yi,zf=z-zi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),w=zf*zf*(3-2*zf),L=(a,b,t)=>a+(b-a)*t;
    return L(L(L(hs(xi,yi,zi),hs(xi+1,yi,zi),u),L(hs(xi,yi+1,zi),hs(xi+1,yi+1,zi),u),v),L(L(hs(xi,yi,zi+1),hs(xi+1,yi,zi+1),u),L(hs(xi,yi+1,zi+1),hs(xi+1,yi+1,zi+1),u),v),w)};
  const ridged=(x,y,z)=>{let a=.5,f=1,s=0,n=0;for(let i=0;i<4;i++){s+=a*(1-Math.abs(vn(x*f,y*f,z*f)*2-1));n+=a;a*=.5;f*=2.07}return s/n};
  const fbm=(x,y,z)=>{let a=.5,f=1,s=0,n=0;for(let i=0;i<4;i++){s+=a*vn(x*f,y*f,z*f);n+=a;a*=.5;f*=2}return s/n};
  const tileTex=(size,seed2,rep)=>{const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d'),im=x.createImageData(size,size);
    const lat=(ix,iy,p)=>{ix=((ix%p)+p)%p;iy=((iy%p)+p)%p;const n=Math.sin(ix*127.1+iy*311.7+seed2*74.7)*43758.5453;return n-Math.floor(n)};
    const v2=(px,py,p)=>{const xi=Math.floor(px),yi=Math.floor(py),xf=px-xi,yf=py-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);return lat(xi,yi,p)*(1-u)*(1-v)+lat(xi+1,yi,p)*u*(1-v)+lat(xi,yi+1,p)*(1-u)*v+lat(xi+1,yi+1,p)*u*v};
    for(let py=0;py<size;py++)for(let px=0;px<size;px++){let a=.5,f=4,s2=0,n=0;for(let o=0;o<5;o++){s2+=a*v2(px/size*f,py/size*f,f);n+=a;a*=.55;f*=2}const v=.86+.5*(s2/n-.5)+(Math.random()-.5)*.05,k=(py*size+px)*4,g=clamp(v,0,1)*255;im.data[k]=im.data[k+1]=im.data[k+2]=g;im.data[k+3]=255}
    x.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep||1,rep||1);t.anisotropy=4;return t};
  const detail=tileTex(256,1,1),waterTex=tileTex(256,9,1);
  /* ---------- the spire ---------- */
  const WH=380,WX=9,routeX=y=>2.4*Math.sin(y*.05)+1.5*Math.sin(y*.113+1.3);
  const relief=(x,y)=>{const edge=sstep(5.4,WX,Math.abs(x));
    let z=2.4*ridged(x*.15+3,y*.4,1.7)+.7*ridged(x*.55,y*1.5,5.1)+1.8*fbm(x*.07,y*.06,2)+.45*Math.max(0,Math.sin(y*.8+vn(x*.3,y*.1,0)*5));
    const d=Math.abs(x-routeX(y)),carve=sstep(.9,2.8,d);z=z*(.3+.7*carve)+(1-carve)*.14*Math.sin(y*5.2);
    const cap=sstep(WH+1,WH+7,y);return z-edge*17-cap*8};
  const topC=new T.Color(),botC=new T.Color();
  const skyU={top:{value:topC},bot:{value:botC},sunDir:{value:new T.Vector3(-.45,.32,-.83).normalize()},time:{value:0},cloud:{value:1},sunCol:{value:new T.Color(0xffd08a)}};
  const dome=new T.Mesh(new T.SphereGeometry(1200,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:skyU,
    vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform vec3 top;uniform vec3 bot;uniform vec3 sunDir;uniform vec3 sunCol;uniform float time;uniform float cloud;varying vec3 d;
    float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p*=2.03;a*=.5;}return s;}
    void main(){float y=max(d.y,0.);float k=smoothstep(-.1,.7,d.y);vec3 c=mix(bot,top,pow(k,.75));
      float sd=max(dot(d,normalize(sunDir)),0.);c+=sunCol*(pow(sd,5.)*.3+pow(sd,40.)*.5)+sunCol*pow(sd,800.)*3.;
      vec2 p=d.xz/(y+.25)*1.3+vec2(time*.012,time*.004);float n=fb(p*1.2);float cov=smoothstep(.5,.78,n)*cloud*smoothstep(.0,.2,d.y)*(1.-smoothstep(.6,.95,d.y));
      float lit=.78+.3*fb(p*1.2+vec2(.2,.1))+pow(sd,3.)*.45;vec3 cc=mix(vec3(.62,.67,.78),vec3(1.,.97,.93),clamp(lit,0.,1.))+sunCol*pow(sd,5.)*.4;
      c=mix(c,cc,cov*.85);gl_FragColor=vec4(c,1.);}`}));
  scene.add(dome);
  /* wall mesh */
  const NX=84,STEP=.5,NY=Math.round((WH+14)/STEP),Y0=-3,W=NX+1,pos=new Float32Array(W*(NY+1)*3),uv=new Float32Array(W*(NY+1)*2),zf=new Float32Array(W*(NY+1));
  for(let i=0;i<=NY;i++){const y=Y0+i*STEP;for(let j=0;j<=NX;j++){const x=-WX+j/NX*WX*2,z=relief(x,y),k=i*W+j;pos[k*3]=x;pos[k*3+1]=y;pos[k*3+2]=z;uv[k*2]=x*.13;uv[k*2+1]=y*.13;zf[k]=z}}
  const idx=[];for(let i=0;i<NY;i++)for(let j=0;j<NX;j++){const a=i*W+j,b=a+1,c=a+W,d=c+1;idx.push(a,b,c,b,d,c)}
  const mg=new T.BufferGeometry();mg.setAttribute('position',new T.BufferAttribute(pos,3));mg.setAttribute('uv',new T.BufferAttribute(uv,2));mg.setIndex(idx);mg.computeVertexNormals();
  {const nr=mg.attributes.normal,col=new Float32Array(W*(NY+1)*3),c=new T.Color();
   const PAL=[[0,0x7a6a45],[.08,0x9b7a52],[.22,0x8a7a6a],[.4,0x70767f],[.58,0x5c6c86],[.75,0x8fa6c6],[1,0xdfe8f5]].map(([u,h])=>[u,new T.Color(h)]);const moss=new T.Color(0x587a3a),snow=new T.Color(0xc4d0e2);
   const pal=(u,o)=>{let k=0;u=clamp(u+o,0,1);while(k<PAL.length-2&&u>PAL[k+1][0])k++;return c.copy(PAL[k][1]).lerp(PAL[k+1][1],clamp((u-PAL[k][0])/(PAL[k+1][0]-PAL[k][0]),0,1))};
   for(let i=0;i<=NY;i++)for(let j=0;j<=NX;j++){const v=i*W+j,x=pos[v*3],y=pos[v*3+1],u=clamp(y/WH,0,1),ny=nr.getY(v),nz=nr.getZ(v);
     const nn=fbm(x*.25,y*.25,3),strata=.5+.5*Math.sin(y*.9+nn*5);pal(u,(nn-.5)*.12);c.multiplyScalar(.82+.3*strata*.5+.12*nn);
     const mo=sstep(.25,.7,ny)*(1-sstep(.1,.3,u))*(.6+.4*nn);c.lerp(moss,mo*.8);
     const sw=sstep(.18,.5,u)*sstep(.15,.55,ny+(nn-.5)*.5)+sstep(.6,.9,u)*.5*sstep(0,.5,nz);c.lerp(snow,clamp(sw,0,.8));
     const g2=(ii,jj)=>zf[clamp(ii,0,NY)*W+clamp(jj,0,NX)],av=(g2(i+4,j)+g2(i-4,j)+g2(i,j+4)+g2(i,j-4))/4,ao=clamp((av-zf[v])*.55,-.3,.55);
     const sh=1-ao*.8;col[v*3]=c.r*sh;col[v*3+1]=c.g*sh;col[v*3+2]=c.b*sh}
   mg.setAttribute('color',new T.BufferAttribute(col,3))}
  const wall=new T.Mesh(mg,new T.MeshStandardMaterial({vertexColors:true,map:detail,bumpMap:detail,bumpScale:.9,roughness:.92,metalness:0,side:T.DoubleSide}));wall.castShadow=wall.receiveShadow=true;scene.add(wall);
  /* summit cap: flat ledge + flag + beacon */
  let flagG=new T.PlaneGeometry(2.6,1.5,8,1);
  {const top=new T.Mesh(new T.BoxGeometry(8,.8,5),new T.MeshStandardMaterial({color:0xe8eef8,roughness:.9}));top.position.set(routeX(WH),WH+1.4,relief(routeX(WH),WH)-.5);top.receiveShadow=true;scene.add(top);
   const pole=new T.Mesh(new T.CylinderGeometry(.07,.07,6,6),new T.MeshLambertMaterial({color:0xe8dcc0}));pole.position.set(top.position.x+2,WH+4.8,top.position.z);scene.add(pole);
   const fl=new T.Mesh(flagG,new T.MeshLambertMaterial({color:0xe0a83e,side:T.DoubleSide}));fl.position.set(pole.position.x+1.3,WH+6.9,pole.position.z);scene.add(fl);
   const bm=new T.Mesh(new T.CylinderGeometry(.9,2.2,260,16,1,true),new T.MeshBasicMaterial({color:0xffe6a0,transparent:true,opacity:.2,blending:T.AdditiveBlending,depthWrite:false,fog:false,side:T.DoubleSide}));bm.position.set(pole.position.x,WH+130,pole.position.z);scene.add(bm)}
  /* helpers */
  let seed=11;const rn=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  const merge=list=>{const pa=[],ca=[],tc=new T.Color();list.forEach(([g,hex,y])=>{const q=g.toNonIndexed();q.translate(0,y||0,0);const p=q.attributes.position;tc.setHex(hex);for(let i=0;i<p.count;i++){pa.push(p.getX(i),p.getY(i),p.getZ(i));ca.push(tc.r,tc.g,tc.b)}});
    const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(pa,3));o.setAttribute('color',new T.Float32BufferAttribute(ca,3));o.computeVertexNormals();return o};
  /* boulders jutting from the wall, icicles under ledges */
  {const N=300,im=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),new T.MeshStandardMaterial({color:0xffffff,roughness:.95,flatShading:true}),N),m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),sv=new T.Vector3(),ic=new T.Color();let n=0;
   for(let k=0;k<2000&&n<N;k++){const y=rn()*WH,x=(rn()-.5)*2*6.2;if(Math.abs(x-routeX(y))<2.1)continue;const u=y/WH,s=.35+rn()*1.0;e.set(rn()*3,rn()*6,rn()*3);q.setFromEuler(e);sv.set(s*(1+rn()*.6),s*(.7+rn()*.5),s);m4.compose(new T.Vector3(x,y,relief(x,y)+s*.25),q,sv);im.setMatrixAt(n,m4);
     ic.setHSL(.08+u*.1,.08+.1*(1-u),.5+rn()*.25+u*.15);im.setColorAt(n,ic);n++}im.count=n;im.castShadow=true;im.receiveShadow=true;scene.add(im)}
  {const N=170,ig=new T.ConeGeometry(.12,1,5);ig.rotateX(Math.PI);ig.translate(0,-.5,0);const im=new T.InstancedMesh(ig,new T.MeshStandardMaterial({color:0xcfe6ff,roughness:.15,metalness:.1,transparent:true,opacity:.85}),N),m4=new T.Matrix4(),q=new T.Quaternion(),sv=new T.Vector3();let n=0;
   for(let k=0;k<2000&&n<N;k++){const y=(.3+rn()*.7)*WH,x=(rn()-.5)*2*6;if(Math.abs(x-routeX(y))<1.6)continue;const L=.5+rn()*1.8;m4.compose(new T.Vector3(x,y,relief(x,y)+.15),q.identity(),sv.set(1,L,1));im.setMatrixAt(n++,m4)}im.count=n;scene.add(im)}
  /* trees on low ledges + ground forest */
  const pine=merge([[new T.CylinderGeometry(.1,.14,.9,5),0x4a3524,.45],[new T.ConeGeometry(1.1,1.9,7),0x2f5a3c,1.6],[new T.ConeGeometry(.88,1.7,7),0x37663f,2.45],[new T.ConeGeometry(.6,1.35,7),0x3f7243,3.2]]);
  {const sp=[];for(let k=0;k<1600&&sp.length<90;k++){const y=rn()*WH*.2,x=(rn()-.5)*2*6.4;if(Math.abs(x-routeX(y))<1.9)continue;sp.push(new T.Vector3(x,y,relief(x,y)+.1))}
   for(let k=0;k<2000&&sp.length<420;k++){const x=(rn()-.5)*320,z=-30+rn()*130;if(x>-8&&x<9&&z>-2&&z<24)continue;if(Math.abs(x)<9&&z<0)continue;if(fbm(x*.03,4,z*.03)<.42)continue;sp.push(new T.Vector3(x,Y0-.1,z))}
   const im=new T.InstancedMesh(pine,new T.MeshLambertMaterial({vertexColors:true}),sp.length),m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),sv=new T.Vector3(),ic=new T.Color();
   sp.forEach((p,i)=>{const s=.9+rn()*1.5,on=p.y>Y0+.2;const k=on?.55:1;e.set(0,rn()*6.28,0);q.setFromEuler(e);sv.set(s*k,s*k*(.9+rn()*.5),s*k);m4.compose(p,q,sv);im.setMatrixAt(i,m4);ic.setHSL(.3+rn()*.07,.3+rn()*.2,.55+rn()*.3);im.setColorAt(i,ic)});im.castShadow=true;scene.add(im)}
  /* ground + lake */
  {const g=new T.PlaneGeometry(1400,1400,120,120);g.rotateX(-Math.PI/2);const p=g.attributes.position,col=new Float32Array(p.count*3),c=new T.Color();
   for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),d=Math.hypot(x,z),k=sstep(30,260,d);p.setY(i,Y0+k*(14*fbm(x*.01,0,z*.01)-3)-(1-sstep(12,50,Math.hypot(x+60,z-40)))*2.4);c.setHex(0x3a6634).lerp(new T.Color(0x5d8a3e),fbm(x*.03,3,z*.03)).lerp(new T.Color(0x2f5238),sstep(150,500,d)*.7);col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b}
   g.setAttribute('color',new T.BufferAttribute(col,3));g.computeVertexNormals();const dt2=detail.clone();dt2.needsUpdate=true;dt2.repeat.set(140,140);const gm=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1,map:dt2}));gm.receiveShadow=true;scene.add(gm);
   waterTex.repeat.set(5,5);const lk=new T.Mesh(new T.CircleGeometry(44,40),new T.MeshStandardMaterial({color:0x2f6c8f,roughness:.12,metalness:.25,bumpMap:waterTex,bumpScale:.5,transparent:true,opacity:.94}));lk.rotation.x=-Math.PI/2;lk.position.set(-60,Y0-.9,40);scene.add(lk)}
  /* distant ranges + far spires (depth behind the climber) */
  [[330,50,0x5c6f93],[440,75,0x7183a4],[560,100,0x8c9dbb]].forEach(([rad,amp,hex],li)=>{const N=180,pp=[],pi=[];for(let j=0;j<=N;j++){const th=j/N*Math.PI*2,hh=amp*(.25+.75*ridged(Math.cos(th)*2.4+li*7,li,Math.sin(th)*2.4))*(0.7+.5*fbm(th*3,li*3,2));pp.push(Math.cos(th)*rad,-12,Math.sin(th)*rad,Math.cos(th)*rad,hh,Math.sin(th)*rad);if(j<N){const a=j*2;pi.push(a,a+1,a+3,a,a+3,a+2)}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pp,3));g.setIndex(pi);g.computeVertexNormals();scene.add(new T.Mesh(g,new T.MeshBasicMaterial({color:hex,side:T.DoubleSide})))});
  {const sm=new T.MeshStandardMaterial({color:0x6f7f9f,roughness:1,flatShading:true});for(let i=0;i<16;i++){const side=i%2?1:-1,x=side*(22+rn()*50),z=-28-rn()*110,h=60+rn()*260;const g=new T.ConeGeometry(7+rn()*9,h,6);const m=new T.Mesh(g,sm);m.position.set(x,Y0+h/2-4,z);m.rotation.y=rn()*3;scene.add(m)}}
  /* waymark ledges every 1,000 m */
  const signTex=txt=>{const c=document.createElement('canvas');c.width=256;c.height=96;const x=c.getContext('2d');x.fillStyle='#e8d6a8';x.fillRect(0,0,256,96);x.strokeStyle='#5a3d18';x.lineWidth=7;x.strokeRect(4,4,248,88);x.fillStyle='#3a2810';x.font='700 44px Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,128,52);const t=new T.CanvasTexture(c);t.anisotropy=4;return t};
  for(let m=1000;m<SUMMIT;m+=1000){const y=m/SUMMIT*WH,x=routeX(y)+2.3,z=relief(x,y);
    const sh=new T.Mesh(new T.BoxGeometry(3.4,.3,2.2),new T.MeshStandardMaterial({color:0x8a6a40,roughness:.9}));sh.position.set(x,y-.4,z+.2);sh.castShadow=sh.receiveShadow=true;scene.add(sh);
    const sg=new T.Mesh(new T.PlaneGeometry(2.3,.86),new T.MeshBasicMaterial({map:signTex(m.toLocaleString('en-US')+' m'),side:T.DoubleSide}));sg.position.set(x,y+1.3,z+.5);scene.add(sg);
    const pl=new T.Mesh(new T.CylinderGeometry(.05,.05,1.6,5),new T.MeshLambertMaterial({color:0x6a4a14}));pl.position.set(x,y+.45,z+.45);scene.add(pl);
    const ls=new T.Sprite(new T.SpriteMaterial({color:0xffd98a,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));ls.scale.set(2.2,2.2,1);ls.position.set(x-1.5,y+.5,z+.7);scene.add(ls)}
  /* soft sprite textures */
  const mkTex=(a)=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,3,64,64,62);g.addColorStop(0,'rgba(255,255,255,'+a+')');g.addColorStop(.45,'rgba(255,255,255,'+a*.45+')');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new T.CanvasTexture(c)};
  const ctex=mkTex(.95),gtex=mkTex(1);
  /* clouds: near ones drift across the camera as you climb; far ones form a sea beyond the spire */
  const near=[],far=[];
  for(let i=0;i<26;i++){const s=new T.Sprite(new T.SpriteMaterial({map:ctex,transparent:true,opacity:.5,depthWrite:false,fog:false}));s.userData={x:(rn()-.5)*24,z:3+rn()*5,dy:(rn()-.5)*30,sp:(rn()-.5)*.5,sz:7+rn()*9};near.push(s);scene.add(s)}
  for(let i=0;i<70;i++){const s=new T.Sprite(new T.SpriteMaterial({map:ctex,transparent:true,opacity:.6,depthWrite:false}));const a=rn()*6.28,d=70+rn()*320,y=rn()*WH*.9-6,sz=70+rn()*120;s.position.set(Math.cos(a)*d,y,Math.sin(a)*d-30);s.scale.set(sz,sz*.4,1);far.push(s);scene.add(s)}
  /* stars, snow, speed lines */
  const sg=new T.BufferGeometry(),sp=new Float32Array(900*3);for(let i=0;i<900;i++){const a=Math.random()*6.283,e=.05+Math.random()*1.4,r=1100;sp[i*3]=Math.cos(a)*Math.cos(e)*r;sp[i*3+1]=Math.sin(e)*r;sp[i*3+2]=Math.sin(a)*Math.cos(e)*r}
  sg.setAttribute('position',new T.BufferAttribute(sp,3));const stars=new T.Points(sg,new T.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false}));scene.add(stars);
  const NS=300,snG=new T.BufferGeometry(),snP=new Float32Array(NS*3);for(let i=0;i<NS;i++){snP[i*3]=(Math.random()-.5)*22;snP[i*3+1]=Math.random()*26-8;snP[i*3+2]=Math.random()*14-3}
  snG.setAttribute('position',new T.BufferAttribute(snP,3));const snow=new T.Points(snG,new T.PointsMaterial({color:0xffffff,size:3.2,map:ctex,transparent:true,opacity:0,depthWrite:false,sizeAttenuation:false,fog:false}));snow.frustumCulled=false;scene.add(snow);
  const NL=46,lnG=new T.BufferGeometry(),lnP=new Float32Array(NL*6),lnS=[];for(let i=0;i<NL;i++){lnS.push({x:(Math.random()-.5)*14,y:Math.random()*30-12,z:2+Math.random()*7,l:1+Math.random()*2.4,v:.6+Math.random()*.8})}
  lnG.setAttribute('position',new T.BufferAttribute(lnP,3));const lines=new T.LineSegments(lnG,new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:0,fog:false,depthWrite:false}));lines.frustumCulled=false;scene.add(lines);
  /* lights */
  const hemi=new T.HemisphereLight(0xd6e4ff,0x5a4d3a,.95),sun=new T.DirectionalLight(0xffe2b4,1.5),lightDir=new T.Vector3(-.55,.5,.7).normalize();
  sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);{const s=sun.shadow.camera;s.left=-16;s.right=16;s.top=16;s.bottom=-16;s.near=5;s.far=120}sun.shadow.bias=-.0005;sun.shadow.normalBias=.15;scene.add(sun,sun.target,hemi);
  const sunS=new T.Sprite(new T.SpriteMaterial({map:gtex,color:0xffd08a,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));scene.add(sunS);
  /* birds crossing the view */
  const birds=[];{const wg=new T.PlaneGeometry(.7,.22);wg.translate(.35,0,0);const bm=new T.MeshBasicMaterial({color:0x2b2f3a,side:T.DoubleSide});
   for(let i=0;i<6;i++){const g=new T.Group(),a=new T.Mesh(wg,bm),b=new T.Mesh(wg,bm);b.scale.x=-1;g.add(a,b);g.userData={x:(rn()-.5)*30,dy:(rn()-.5)*22,z:4+rn()*5,sp:(.8+rn()*.9)*(rn()<.5?-1:1),ph:rn()*6,wa:a,wb:b};birds.push(g);scene.add(g)}}
  /* pilgrim (seen from behind, hugging the wall) */
  const pil=new T.Group(),skin=new T.MeshLambertMaterial({color:0xe9c29a}),robeM=new T.MeshLambertMaterial({color:0xeee3c8}),cloakM=new T.MeshLambertMaterial({color:0xb4552f,side:T.DoubleSide}),darkM=new T.MeshLambertMaterial({color:0x2e2219});
  const rig=new T.Group();pil.add(rig);
  const torso=new T.Mesh(new T.CylinderGeometry(.3,.36,1.0,8),robeM);torso.position.y=1.3;rig.add(torso);
  const cloak=new T.Mesh(new T.ConeGeometry(.5,1.25,8,1,true),cloakM);cloak.position.set(0,1.3,.12);cloak.rotation.x=-.1;rig.add(cloak);
  const head=new T.Mesh(new T.SphereGeometry(.24,12,10),skin);head.position.y=2.0;rig.add(head);
  const hood=new T.Mesh(new T.SphereGeometry(.29,12,10,0,6.283,0,1.9),cloakM);hood.position.set(0,2.03,.03);rig.add(hood);
  const pack=new T.Mesh(new T.BoxGeometry(.5,.62,.3),new T.MeshLambertMaterial({color:0x9a6a34}));pack.position.set(0,1.35,.36);rig.add(pack);
  const coil=new T.Mesh(new T.TorusGeometry(.2,.06,6,12),new T.MeshLambertMaterial({color:0xd9c28a}));coil.position.set(0,1.62,.52);rig.add(coil);
  const lamp=new T.Sprite(new T.SpriteMaterial({map:gtex,color:0xffd98a,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));lamp.scale.set(.9,.9,1);lamp.position.set(.55,1.0,.5);rig.add(lamp);
  const mkArm=sx=>{const sh=new T.Group();sh.position.set(sx*.4,1.72,0);const up=new T.Mesh(new T.CylinderGeometry(.09,.08,.6,6),robeM);up.position.y=-.3;sh.add(up);const el=new T.Group();el.position.y=-.6;sh.add(el);const lo=new T.Mesh(new T.CylinderGeometry(.08,.07,.55,6),robeM);lo.position.y=-.27;el.add(lo);const hd=new T.Mesh(new T.SphereGeometry(.1,8,6),skin);hd.position.y=-.58;el.add(hd);sh.userData.el=el;rig.add(sh);return sh};
  const armL=mkArm(-1),armR=mkArm(1);
  const mkLeg=sx=>{const hp=new T.Group();hp.position.set(sx*.16,.85,0);const th=new T.Mesh(new T.CylinderGeometry(.12,.1,.6,6),darkM);th.position.y=-.3;hp.add(th);const kn=new T.Group();kn.position.y=-.6;hp.add(kn);const sn=new T.Mesh(new T.CylinderGeometry(.1,.08,.6,6),darkM);sn.position.y=-.3;kn.add(sn);const ft=new T.Mesh(new T.BoxGeometry(.16,.1,.3),new T.MeshLambertMaterial({color:0x5a3d18}));ft.position.set(0,-.62,-.08);kn.add(ft);hp.userData.kn=kn;rig.add(hp);return hp};
  const legL=mkLeg(-1),legR=mkLeg(1);
  pil.scale.setScalar(1.5);pil.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(pil);
  /* rope ribbon trailing below him, anchored along the wall */
  const RN=44,rpG=new T.BufferGeometry(),rpP=new Float32Array((RN+1)*6),rpI=[];for(let k=0;k<RN;k++){const a=k*2;rpI.push(a,a+1,a+2,a+1,a+3,a+2)}rpG.setAttribute('position',new T.BufferAttribute(rpP,3));rpG.setIndex(rpI);
  const rope=new T.Mesh(rpG,new T.MeshBasicMaterial({color:0xd9c28a,side:T.DoubleSide}));rope.frustumCulled=false;scene.add(rope);
  /* burst particles, rings, light beam */
  const NP=240,pg=new T.BufferGeometry(),pP=new Float32Array(NP*3),pC=new Float32Array(NP*3),pV=new Float32Array(NP*3),pL=new Float32Array(NP);
  pg.setAttribute('position',new T.BufferAttribute(pP,3));pg.setAttribute('color',new T.BufferAttribute(pC,3));
  const parts=new T.Points(pg,new T.PointsMaterial({size:11,map:gtex,vertexColors:true,transparent:true,sizeAttenuation:false,depthWrite:false,blending:T.AdditiveBlending,fog:false}));parts.frustumCulled=false;scene.add(parts);
  for(let i=0;i<NP;i++)pP[i*3+1]=-999;let pi2=0;
  const emit=(p,n,cols,spd,down)=>{for(let k=0;k<n;k++){const i=pi2++%NP,a=Math.random()*6.283,s=spd*(.4+Math.random());pP[i*3]=p.x+(Math.random()-.5)*.4;pP[i*3+1]=p.y;pP[i*3+2]=p.z+.2;pV[i*3]=Math.cos(a)*s;pV[i*3+1]=down?-Math.random()*s*.6:Math.sin(a)*s*.9+spd*.2;pV[i*3+2]=Math.random()*s*.5;pL[i]=.8+Math.random()*.9;const c=new T.Color(cols[k%cols.length]);pC[i*3]=c.r;pC[i*3+1]=c.g;pC[i*3+2]=c.b}};
  const bc2=document.createElement('canvas');bc2.width=64;bc2.height=256;{const x=bc2.getContext('2d'),g=x.createLinearGradient(0,0,64,0);g.addColorStop(0,'rgba(255,230,160,0)');g.addColorStop(.5,'rgba(255,240,190,.9)');g.addColorStop(1,'rgba(255,230,160,0)');x.fillStyle=g;x.fillRect(0,0,64,256)}
  const beam=new T.Mesh(new T.PlaneGeometry(4.5,46),new T.MeshBasicMaterial({map:new T.CanvasTexture(bc2),transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false,side:T.DoubleSide}));scene.add(beam);
  const ring=[];const addRing=(color,s,f)=>{const m=new T.Mesh(new T.RingGeometry(.9,1,48),new T.MeshBasicMaterial({color,transparent:true,opacity:.85,side:T.DoubleSide,depthWrite:false,fog:false,blending:T.AdditiveBlending}));scene.add(m);ring.push({m,l:1,s,f})};
  /* overlays */
  const host=cv.parentElement,fl=document.createElement('div');fl.style.cssText='position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:1';
  const vg=document.createElement('div');vg.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:0;background:radial-gradient(ellipse at 50% 55%,rgba(0,0,0,0) 55%,rgba(8,12,20,.4) 100%)';
  if(host){if(getComputedStyle(host).position==='static')host.style.position='relative';host.appendChild(fl);host.insertBefore(vg,cv.nextSibling)}
  /* state */
  let alt=0,vel=0,shake=0,flash=0,fovK=0,alive=true,raf=0,t=0,last=performance.now(),first=true,beamL=0;
  const camP=new T.Vector3(),look=new T.Vector3(),want=new T.Vector3(),tgt=new T.Vector3(),CP=new T.Vector3();
  const KY=[[0,[84,118,176],[250,208,158]],[.3,[58,114,200],[186,216,244]],[.62,[28,56,126],[116,156,216]],[1,[6,10,40],[56,86,160]]];
  const skyAt=u=>{let i=0;while(i<KY.length-2&&u>KY[i+1][0])i++;const a=KY[i],b=KY[i+1],t2=clamp((u-a[0])/(b[0]-a[0]),0,1);const mx=(x,y)=>[0,1,2].map(k=>lerp(x[k],y[k],t2)/255);return[mx(a[1],b[1]),mx(a[2],b[2])]};
  const sunLo=new T.Color(0xffb870),sunHi=new T.Color(0xfff2d8);
  const size=()=>{R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};addEventListener('resize',size);
  function frame(now){
    if(!alive)return;raf=requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;
    const g=get()||{},target=clamp(g.target||0,0,SUMMIT);const prev=alt;alt+=(target-alt)*Math.min(1,dt*1.7);const spd=(alt-prev)/Math.max(dt,.001)/SUMMIT*60;vel+=(clamp(spd,0,1.5)-vel)*Math.min(1,dt*6);
    const u=alt/SUMMIT,Y=u*WH,cx=routeX(Y),cz=relief(cx,Y)+.45;
    /* climbing animation */
    const ph=t*(5+vel*7),mv=vel>.03?1:.0,s1=Math.sin(ph),s2=Math.sin(ph+Math.PI);
    const reach=(s,idle)=>mv?(Math.PI-.3-.55*s):(Math.PI-.55+idle);
    armL.rotation.x=reach(s1,Math.sin(t*1.1)*.05);armR.rotation.x=reach(s2,Math.sin(t*1.1+1)*.05);armL.rotation.z=.18;armR.rotation.z=-.18;
    armL.userData.el.rotation.x=-.5-.4*(mv?(1-s1)*.5:0);armR.userData.el.rotation.x=-.5-.4*(mv?(1-s2)*.5:0);
    legL.rotation.x=.75+(mv?.5*s2:.05*Math.sin(t*1.3));legR.rotation.x=.75+(mv?.5*s1:.05*Math.sin(t*1.3+1));legL.userData.kn.rotation.x=-1.2-(mv?.3*s2:0);legR.userData.kn.rotation.x=-1.2-(mv?.3*s1:0);
    rig.rotation.x=-.12;rig.rotation.z=mv?.05*Math.sin(ph):.02*Math.sin(t*.9);rig.position.y=(mv?.1*Math.abs(Math.sin(ph)):.03*Math.sin(t*1.6));
    cloak.rotation.x=-.1+vel*.4+Math.sin(t*4)*.04;
    pil.position.set(cx,Y,cz);pil.rotation.y=0;
    /* camera: behind and slightly to the side, tilted up the wall */
    const dist=12+vel*2.2,sway=Math.sin(t*.35)*.5;want.set(cx+3.1+sway,Y+3.4,cz+dist);if(first){camP.copy(want);look.set(cx,Y+2.4,cz);first=false}
    camP.lerp(want,1-Math.exp(-dt*3));tgt.set(cx-.2,Y+2.5+vel*.6,cz-1);look.lerp(tgt,1-Math.exp(-dt*3.4));
    shake*=.9;flash*=.9;fovK*=.9;cam.fov=56+vel*8+fovK*12;cam.updateProjectionMatrix();
    cam.position.copy(camP);cam.position.x+=(Math.random()-.5)*shake*.5;cam.position.y+=(Math.random()-.5)*shake*.5;cam.lookAt(look);
    /* sky, light, fog by altitude */
    const [tc,bc]=skyAt(u);topC.setRGB(...tc);botC.setRGB(...bc);scene.fog.color.setRGB(...bc);scene.fog.near=lerp(45,90,u);scene.fog.far=lerp(380,820,u);
    stars.material.opacity=clamp((u-.5)/.4,0,1);hemi.intensity=lerp(1.0,.55,u);sun.intensity=lerp(1.55,.85,u);sun.color.copy(sunLo).lerp(sunHi,clamp(u*1.5,0,1));
    skyU.time.value=t;skyU.cloud.value=1-sstep(.5,.9,u)*.9;skyU.sunCol.value.copy(sun.color);
    dome.position.copy(cam.position);stars.position.copy(cam.position);sunS.material.color.copy(sun.color);sunS.position.copy(cam.position).addScaledVector(skyU.sunDir.value,1000);sunS.scale.setScalar(lerp(520,320,u));
    CP.set(cx,Y+1.5,cz);sun.target.position.copy(CP);sun.position.copy(CP).addScaledVector(lightDir,60);
    /* clouds */
    near.forEach(c=>{const d=c.userData;d.x+=d.sp*dt;if(d.x>13)d.x=-13;if(d.x<-13)d.x=13;let y=Y+d.dy;if(y<camP.y-17){d.dy+=34;y=Y+d.dy}else if(y>camP.y+17){d.dy-=34;y=Y+d.dy}
      c.position.set(d.x,y,d.z);c.scale.set(d.sz,d.sz*.5,1);c.material.opacity=.42*(1-sstep(.55,.92,u)*.7)});
    {const p=flagG.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)+1.3;p.setZ(i,Math.sin(t*5+x*2.2)*.15*x)}p.needsUpdate=true}
    birds.forEach(b=>{const d=b.userData;d.x+=d.sp*dt*3;if(d.x>16)d.x=-16;if(d.x<-16)d.x=16;b.position.set(d.x,Y+d.dy+Math.sin(t*.7+d.ph)*1.2,d.z);b.scale.x=d.sp>0?1:-1;const w=Math.sin(t*9+d.ph)*.6;d.wa.rotation.z=w;d.wb.rotation.z=-w;b.visible=u<.7});
    /* snow + speed lines */
    snow.material.opacity=clamp((u-.3)/.35,0,.85);if(snow.material.opacity>.01){for(let i=0;i<NS;i++){snP[i*3+1]-=dt*(3+(i%4)+vel*18);snP[i*3]+=Math.sin(t+i)*dt;if(snP[i*3+1]<-9)snP[i*3+1]=17}snG.attributes.position.needsUpdate=true}snow.position.set(camP.x-3,camP.y-3,camP.z-12);
    lines.material.opacity=clamp((vel-.25)*1.1,0,.5);if(lines.material.opacity>.01){for(let i=0;i<NL;i++){const L=lnS[i];L.y-=dt*(14+vel*55)*L.v;if(L.y<-14)L.y=16;const k=i*6;lnP[k]=lnP[k+3]=L.x;lnP[k+1]=L.y;lnP[k+4]=L.y+L.l*(1+vel*2);lnP[k+2]=lnP[k+5]=L.z}lnG.attributes.position.needsUpdate=true}lines.position.set(camP.x-1,camP.y-1,camP.z-12);
    /* rope */
    for(let k=0;k<=RN;k++){const yy=Y+.7-k*1.1,xx=routeX(yy)+Math.sin(t*1.2+k*.35)*.06*k*.2,zz=relief(xx,yy)+.22,w=.045;rpP[k*6]=xx-w;rpP[k*6+1]=yy;rpP[k*6+2]=zz;rpP[k*6+3]=xx+w;rpP[k*6+4]=yy;rpP[k*6+5]=zz}rpG.attributes.position.needsUpdate=true;
    /* particles */
    for(let i=0;i<NP;i++){if(pL[i]>0){pL[i]-=dt;pP[i*3]+=pV[i*3]*dt;pP[i*3+1]+=pV[i*3+1]*dt;pP[i*3+2]+=pV[i*3+2]*dt;pV[i*3+1]-=7*dt;if(pL[i]<=0)pP[i*3+1]=-999}}
    if(mv&&Math.random()<vel*.5)emit(new T.Vector3(cx+(Math.random()-.5)*.6,Y+.2,cz),1,[0xd8cdb4],1.4,true);pg.attributes.position.needsUpdate=true;pg.attributes.color.needsUpdate=true;
    for(let i=ring.length-1;i>=0;i--){const r=ring[i];r.l-=dt*r.f;if(r.l<=0){scene.remove(r.m);ring.splice(i,1);continue}const s=1+(1-r.l)*r.s;r.m.scale.set(s,s,s);r.m.material.opacity=r.l*.85;r.m.position.set(cx,Y+1.8,cz+.9);r.m.lookAt(cam.position)}
    beamL*=.96;beam.material.opacity=beamL*.7;beam.position.set(cx,Y+10,cz+.5);
    fl.style.opacity=String(Math.min(.8,flash));
    R.render(scene,cam);
  }
  raf=requestAnimationFrame(frame);
  const here=()=>{const Y=alt/SUMMIT*WH,x=routeX(Y);return new T.Vector3(x,Y+1.8,relief(x,Y)+.6)};
  return{stop(){alive=false;cancelAnimationFrame(raf);removeEventListener('resize',size);try{fl.remove();vg.remove();R.dispose()}catch(e){}},depth:()=>alt,
    ping(){addRing(0x9fe8dd,10,1.3)},
    hit(tier){shake=Math.max(shake,{1:.15,3:.4,6:.8,10:1.3}[tier]);fovK=Math.max(fovK,{1:.2,3:.4,6:.7,10:1}[tier]);if(tier>=6)flash=Math.max(flash,tier>=10?.8:.3);if(tier>=3)beamL=Math.max(beamL,tier>=10?1.3:tier>=6?1:.6);
      const cols={1:[0xe5deca],3:[0x79b8ff,0xe5deca],6:[0xb88cff,0xffe9a8,0xffffff],10:[0xffd37a,0xfff4c8,0xff9a5a,0xffffff]}[tier];
      emit(here(),{1:12,3:26,6:60,10:130}[tier],cols,{1:5,3:7,6:10,10:14}[tier]);addRing(cols[0],{1:8,3:12,6:18,10:30}[tier],tier>=10?.8:1.2)},
    flash(a){flash=Math.max(flash,a)}};
}
window.ClimbFX={SUMMIT,start(cv,get){let off=false;try{off=!(window.__selah&&window.__selah.S&&window.__selah.S.no3d===false)}catch(e){}if(window.THREE&&!window.__low&&!off){try{return start3(cv,get)}catch(e){}}return two.start(cv,get)}};
})();
