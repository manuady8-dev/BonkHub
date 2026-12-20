/* Game: base comune dei giochi 3D (scena, input, camera, multiplayer, avatar). Richiede three r128, net.js, profile.js */
window.Game={create(o){
const T=THREE,P=Profile.get(),cv=document.createElement('canvas');
document.body.appendChild(cv);cv.style.cssText='position:fixed;inset:0;width:100%;height:100%';
document.body.style.cssText='margin:0;overflow:hidden;background:#000;font:14px system-ui;user-select:none;-webkit-user-select:none';
const R=new T.WebGLRenderer({canvas:cv,antialias:true}),S=new T.Scene(),C=new T.PerspectiveCamera(70,1,.1,600);
S.background=new T.Color(o.sky||0x9bd7ff);S.add(new T.HemisphereLight(0xffffff,0x556655,1));
const sun=new T.DirectionalLight(0xffffff,.8);sun.position.set(30,60,20);S.add(sun);
const rs=()=>{R.setSize(innerWidth,innerHeight,false);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()};addEventListener('resize',rs);rs();
const ui=document.createElement('div');ui.style.cssText='position:fixed;left:50%;top:10px;transform:translateX(-50%);color:#fff;text-shadow:0 1px 3px #000;font-weight:700;text-align:center;pointer-events:none;z-index:8;max-width:90vw';
const mid=document.createElement('div');mid.style.cssText='position:fixed;left:0;right:0;top:35%;text-align:center;color:#fff;font:900 clamp(22px,5vw,44px) system-ui;-webkit-text-stroke:2px #000;paint-order:stroke fill;pointer-events:none;z-index:8';
const hint=document.createElement('div');hint.style.cssText='position:fixed;left:50%;bottom:16px;transform:translateX(-50%);background:#000a;color:#fff;padding:8px 14px;border-radius:10px;z-index:8;pointer-events:none;text-align:center';
document.body.append(ui,mid,hint);
const G={T,S,C,R,cv,P,keys:{},solids:[],ups:[],remotes:{},extra:{},room:null,mdx:0,mdy:0,locked:false,joinT:Date.now(),t:0};
const mat=c=>new T.MeshLambertMaterial({color:c});G.mat=mat;
G.box=(w,h,d,c,x,y,z,solid)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);S.add(m);if(solid)G.solids.push({a:[x-w/2,y-h/2,z-d/2],b:[x+w/2,y+h/2,z+d/2]});return m};
G.hud=h=>ui.innerHTML=h;G.msg=(t,ms)=>{mid.textContent=t;clearTimeout(G._m);if(ms)G._m=setTimeout(()=>mid.textContent='',ms)};
G.hint=h=>hint.innerHTML=h;
// avatar: stesso "pupazzo" di Bonk Island (sfere e cilindri, occhi, cappelli)
const BOX=new T.BoxGeometry(1,1,1),SPH=new T.SphereGeometry(.5,14,10),CYL=new T.CylinderGeometry(.5,.5,1,10).rotateX(Math.PI/2),ZV=new T.Vector3(0,0,1),TV=new T.Vector3(),WV=new T.Vector3();
const HG={ck:new T.CylinderGeometry(.22,.22,.4,10),sp:new T.SphereGeometry(.3,8,6),cr:new T.CylinderGeometry(.2,.26,.2,8),cone:new T.ConeGeometry(.24,.6,12),mast:new T.CylinderGeometry(.04,.04,.15,6),tall:new T.CylinderGeometry(.2,.2,.5,12),brim:new T.CylinderGeometry(.34,.34,.05,12),pcone:new T.ConeGeometry(.2,.5,10),ball:new T.SphereGeometry(.07,6,6),halo:new T.TorusGeometry(.26,.04,6,18),horn:new T.ConeGeometry(.08,.3,6),helm:new T.SphereGeometry(.3,10,8),king:new T.CylinderGeometry(.3,.22,.32,8),gem:new T.OctahedronGeometry(.06),duckb:new T.SphereGeometry(.14,8,6)};
const HM={},hm=c=>HM[c]||(HM[c]=mat(c));
const H=1/60,INV=new T.Matrix4(),UPV=new T.Vector3(0,1,0),REST=[[0,1,.45],[1,2,.6],[1,3,.75],[1,4,.75],[2,5,.85],[2,6,.85],[0,2,1],[3,4,.95],[5,6,.5],[1,5,1.45],[1,6,1.45]],KP=[.5,.6,.7,.28,.28,.5,.5];G.gy=()=>0;
const CH=window.Chars,LK=CH?CH.look():{skin:0,color:0x4dabf7,hat:0,glove:0,cl:0,name:''};
if(LK.name&&/^Giocatore\d+$/.test(P.name))P.name=LK.name;
G.look=LK;Object.assign(G.extra,{c:LK.color,ht:LK.hat,sk:LK.skin,gl:LK.glove,cl:LK.cl});
G.avatar=(col,name,hat,skin,opt)=>{const g=new T.Group();g.rotation.order='YXZ';opt=opt||{};
 const M={sh:mat(col==null?0x4dabf7:col),pa:mat(0x333a55),sk:mat(0xf1c9a0),eye:mat(0xffffff),pup:mat(0x111111),sho:mat(0x2b2b33),glv:mat(0xe03131)};
 const mk=(m,ge)=>{const o=new T.Mesh(ge||BOX,m);g.add(o);return o};
 const to=mk(M.sh,SPH),aL=mk(M.sh,CYL),aR=mk(M.sh,CYL),lL=mk(M.pa,CYL),lR=mk(M.pa,CYL),fL=mk(M.sk,SPH),fR=mk(M.sk,SPH),sL=mk(M.sho,SPH),sR=mk(M.sho,SPH);
 const hd=new T.Group();g.add(hd);const hs=new T.Mesh(SPH,M.sk);hs.scale.setScalar(.62);hd.add(hs);
 const eyes=new T.Group(),xe=new T.Group();
 for(const sd of[-1,1]){const e=new T.Mesh(SPH,M.eye);e.scale.set(.16,.2,.1);e.position.set(.11*sd,.05,.27);const pp=new T.Mesh(SPH,M.pup);pp.scale.set(.5,.5,.5);pp.position.set(0,0,.5);e.add(pp);eyes.add(e);
  for(const r of[.8,-.8]){const b=new T.Mesh(BOX,M.pup);b.scale.set(.2,.04,.02);b.rotation.z=r;b.position.set(.11*sd,.05,.3);xe.add(b)}}
 xe.visible=false;const mo=new T.Mesh(SPH,M.pup);mo.position.set(0,-.1,.29);mo.scale.set(.1,.04,.05);
 const brow=new T.Group();for(const sd of[-1,1]){const b=new T.Mesh(BOX,M.pup);b.scale.set(.18,.04,.04);b.rotation.z=.5*sd;b.position.set(.11*sd,.17,.29);brow.add(b)}brow.visible=false;hd.add(eyes,xe,mo,brow);
 const hg=new T.Group();hg.position.y=.3;hd.add(hg);
 const U=g.userData={sh:M.sh,la:{rotation:{x:0}},ra:{rotation:{x:0}},ht:-1,sit:0,prop:null,sk:0,hb:1,rb:false,tn:false,gl:opt.glove?1:0,tc:null};
 // skin di Bonk Island: colore, fantasma (trasparente), arcobaleno, bruto (testa grande + sopracciglia)
 U.setSkin=i=>{i=CH&&CH.SKINS[i]?i|0:0;const k=CH?CH.SKINS[i]:[0,0x4dabf7,0,0],gh=k[3]===1;U.sk=i;U.hb=i===7?1.2:1;brow.visible=i===7;for(const q of['sh','pa','sk']){M[q].transparent=gh;M[q].opacity=gh?.45:1;M[q].needsUpdate=true}U.rb=k[3]===2&&!U.tn;if(!U.tn)M.sh.color.set(k[1])};
 U.tint=c=>{U.tn=true;U.rb=false;M.sh.color.set(c)};
 U.setHat=id=>{id=id|0;U.ht=id;while(hg.children.length)hg.remove(hg.children[0]);U.prop=null;const add=(ge,c,y,x,z)=>{const m=new T.Mesh(ge,hm(c));m.position.set(x||0,y,z||0);hg.add(m);return m};
  if(id===1){add(HG.ck,0xffffff,0);add(HG.sp,0xffffff,.25)}else if(id===2)add(HG.cr,0xffd43b,0);else if(id===3)add(HG.cone,0xff6b00,.1);
  else if(id===4){add(HG.mast,0x333333,0);U.prop=add(BOX,0xdddddd,.1);U.prop.scale.set(.9,.03,.1)}
  else if(id===5){add(HG.tall,0x1c1c22,.2);add(HG.brim,0x1c1c22,-.02)}else if(id===6){add(HG.pcone,0xda77f2,.15);add(HG.ball,0xffd43b,.42)}
  else if(id===7)add(HG.halo,0xffe066,.28).rotation.x=Math.PI/2;
  else if(id===8){add(HG.helm,0x9aa0a6,.03);add(HG.horn,0xf1e6c8,.15,-.3).rotation.z=.9;add(HG.horn,0xf1e6c8,.15,.3).rotation.z=-.9}
  else if(id===9){add(HG.king,0xffc800,.12);add(HG.gem,0xe03131,.18,0,.28);add(HG.gem,0x4dabf7,.18,.26,0);add(HG.gem,0x40c057,.18,-.26,0)}
  else if(id===10){add(HG.duckb,0xffd43b,.12);add(BOX,0xff8c1a,.12,0,.15).scale.set(.1,.05,.1)}};
 U.setSkin(skin|0);if(col!=null)U.tint(col);const SKH=CH&&CH.SKINS[skin|0]?CH.SKINS[skin|0][2]:0;U.setHat(hat||SKH);
 const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.font='bold 30px system-ui';x.textAlign='center';x.fillStyle=(CH&&CH.COLS[opt.cl|0])||'#fff';x.strokeStyle='#000';x.lineWidth=5;
 x.strokeText(name||'',128,42);x.fillText(name||'',128,42);const sp0=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false}));sp0.scale.set(2,.5,1);sp0.position.y=2.8;g.add(sp0);
 // animazione + ragdoll vero (verlet, come Bonk Island): i punti vivono nel mondo, il corpo li segue con molle
 const P=Array.from({length:7},()=>({x:0,y:1,z:0,px:0,py:1,pz:0})),LV=Array.from({length:7},()=>new T.Vector3());
 let wk=0,sp=0,air=0,pu=0,lp=null,lt=performance.now(),acc=0,rag=0,init=0;
 U.ragdoll=(d,vx,vy,vz)=>{rag=Math.max(rag,d);for(const q of P){q.px=q.x-(vx||0)*H+(Math.random()-.5)*.05;q.py=q.y-(vy||0)*H;q.pz=q.z-(vz||0)*H+(Math.random()-.5)*.05}};
 U.reset=()=>{rag=0;init=0};U.isRag=()=>rag>0;
 const L=(r,u,f)=>[-r,u,f],lb=(m,A,B,w,h,k)=>{const dx=B.x-A.x,dy=B.y-A.y,dz=B.z-A.z,l=Math.hypot(dx,dy,dz)||.01;m.position.set((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2);m.scale.set(w,h,l*(k||1));m.quaternion.setFromUnitVectors(ZV,TV.set(dx/l,dy/l,dz/l))};
 const upd=()=>{const now=performance.now(),dt=Math.min(.1,(now-lt)/1000);if(dt<=0)return;lt=now;
  const e=g.matrixWorld.elements,S=Math.hypot(e[0],e[1],e[2])||1,yaw=Math.atan2(e[8],e[10]),rx=e[12],ry=e[13],rz=e[14];let spd=0,vy=0,tele=false;
  if(lp){spd=Math.hypot(rx-lp[0],rz-lp[2])/dt;vy=(ry-lp[1])/dt}lp=[rx,ry,rz];if(spd>40){spd=0;tele=true}
  sp+=(Math.min(1,spd/9)-sp)*Math.min(1,dt*10);if(spd>.5)wk+=dt*(6+spd*.7);air+=((Math.abs(vy)>2.5&&Math.abs(vy)<60?1:0)-air)*Math.min(1,dt*12);
  pu=U.ra.rotation.x<-1?1:Math.max(0,pu-dt*8);const a=Math.sin(wk)*sp,b=Math.cos(wk)*sp,A=air;
  let T0;
  if(U.sit)T0=[L(0,1.32,.1),L(0,1,.05),L(0,.62,0),L(-.35,1.05,.8),pu>0?L(.4,1.25,.5+pu*.9):L(.35,1.05,.8),L(-.25,.5,.7),L(.25,.5,.7)];
  else T0=[L(0,1.75,0),L(0,1.35,0),L(0,.85,0),L(-.5,1+A*.8,-a*.5),pu>0?L(.4,1.35,.5+pu*.9):L(.5,1+A*.8,a*.5),L(-.15,.1+Math.max(0,b)*.2*sp+A*.35,a*.55),L(.15,.1+Math.max(0,-b)*.2*sp+A*.35,-a*.55)];
  const sn=Math.sin(yaw),cs=Math.cos(yaw),tw=T0.map(t=>[rx+S*(t[0]*cs+t[2]*sn),ry+S*t[1],rz+S*(-t[0]*sn+t[2]*cs)]);
  if(!init||tele||Math.hypot(P[2].x-tw[2][0],P[2].z-tw[2][2])>6){P.forEach((q,i)=>{q.x=q.px=tw[i][0];q.y=q.py=tw[i][1];q.z=q.pz=tw[i][2]});init=1}
  const act=rag<=0;if(rag>0)rag-=dt;acc+=dt;let n=0;
  while(acc>=H&&n++<4){acc-=H;
   for(const q of P){const vx=(q.x-q.px)*.985,vy2=(q.y-q.py)*.985,vz=(q.z-q.pz)*.985;q.px=q.x;q.py=q.y;q.pz=q.z;q.x+=vx;q.y+=vy2-18*H*H;q.z+=vz}
   if(act)for(let i=0;i<7;i++){const q=P[i],k=KP[i];q.x+=(tw[i][0]-q.x)*k;q.y+=(tw[i][1]-q.y)*k;q.z+=(tw[i][2]-q.z)*k}
   else for(let it=0;it<4;it++)for(const[i,j,l] of REST){const p1=P[i],p2=P[j];let dx=p2.x-p1.x,dy=p2.y-p1.y,dz=p2.z-p1.z;const d=Math.hypot(dx,dy,dz)||1e-4,f=(d-l*S)/d*.5;dx*=f;dy*=f;dz*=f;p1.x+=dx;p1.y+=dy;p1.z+=dz;p2.x-=dx;p2.y-=dy;p2.z-=dz}
   for(const q of P){const f=G.gy(q.x,q.z,q.y)+.1;if(q.y<f){q.y=f;q.px+=(q.x-q.px)*.3;q.pz+=(q.z-q.pz)*.3}
    if(!act)for(const o of G.solids)if(q.x>o.a[0]-.1&&q.x<o.b[0]+.1&&q.y>o.a[1]-.1&&q.y<o.b[1]+.1&&q.z>o.a[2]-.1&&q.z<o.b[2]+.1){
     const d=[q.x-o.a[0]+.1,o.b[0]+.1-q.x,q.y-o.a[1]+.1,o.b[1]+.1-q.y,q.z-o.a[2]+.1,o.b[2]+.1-q.z];let m=0;for(let i=1;i<6;i++)if(d[i]<d[m])m=i;
     if(m===0)q.x-=d[0];else if(m===1)q.x+=d[1];else if(m===2)q.y-=d[2];else if(m===3)q.y+=d[3];else if(m===4)q.z-=d[4];else q.z+=d[5];q.px=q.x;q.py=q.y;q.pz=q.z}}}
  g.updateWorldMatrix(true,false);INV.copy(g.matrixWorld).invert();P.forEach((q,i)=>LV[i].set(q.x,q.y,q.z).applyMatrix4(INV));
  lb(to,LV[1],LV[2],.62,.46,1.55);lb(aL,LV[1],LV[3],.17,.17);lb(aR,LV[1],LV[4],.17,.17);lb(lL,LV[2],LV[5],.21,.21);lb(lR,LV[2],LV[6],.21,.21);
  hd.scale.setScalar(U.hb);hd.position.set(LV[0].x,LV[0].y+.05,LV[0].z);TV.set(LV[0].x-LV[1].x,LV[0].y-LV[1].y,LV[0].z-LV[1].z).normalize();hd.quaternion.setFromUnitVectors(UPV,TV);
  const dz=rag>0;eyes.visible=!dz;xe.visible=dz;mo.scale.set(dz?.14:.1,dz?.16:.04,.05);
  fL.position.copy(LV[3]);fR.position.copy(LV[4]);fL.scale.setScalar(.24);fR.scale.setScalar(U.gl?.5:.24);fR.material=U.gl?M.glv:M.sk;
  const so=(m,q)=>{m.position.set(q.x,q.y+.03,q.z+.06);m.scale.set(.28,.2,.44)};so(sL,LV[5]);so(sR,LV[6]);if(U.prop)U.prop.rotation.y=now/40;if(U.rb)M.sh.color.setHSL((now/1500)%1,.8,.5)};
 to.onBeforeRender=upd;return g};
G.me={x:0,y:0,z:0,vy:0,ry:0,cy:0,cp:.35,g:null,on:false};
G.setColor=c=>{G.extra.c=c;G.extra.tc=1;const u=G.me.g&&G.me.g.userData;if(u)(u.tint||(k=>u.sh.color.set(k)))(c)};
// il TUO personaggio: skin, cappello, guanto e colore nome di Bonk Island
G.myAvatar=name=>G.avatar(null,name,G.look.hat,G.look.skin,{glove:G.look.glove,cl:G.look.cl});
// input
addEventListener('keydown',e=>{G.keys[e.code]=1;if(e.code==='Space'&&e.target===document.body)e.preventDefault()});addEventListener('keyup',e=>G.keys[e.code]=0);
addEventListener('blur',()=>G.keys={});
document.addEventListener('pointerlockchange',()=>G.locked=document.pointerLockElement===cv);
document.addEventListener('mousemove',e=>{if(G.locked){G.mdx+=e.movementX;G.mdy+=e.movementY}});
cv.addEventListener('mousedown',e=>{if(G.touch)return;if(!G.locked){cv.requestPointerLock&&cv.requestPointerLock();return}G.onClick&&G.onClick(e.button)});
cv.addEventListener('contextmenu',e=>e.preventDefault());
// --- touch (tablet/telefono): joystick a sinistra, trascina a destra per la camera, pulsanti azione a destra in basso
G.touch=('ontouchstart' in window)||navigator.maxTouchPoints>0;
if(G.touch){G.locked=true;
 const st=document.createElement('style');st.textContent='html,body{touch-action:none;overscroll-behavior:none}.tb{position:fixed;width:66px;height:66px;border-radius:50%;border:3px solid #fff;background:#0008;color:#fff;font:700 28px system-ui;display:flex;align-items:center;justify-content:center;z-index:9;touch-action:none;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}.tb.on{background:#ffb703cc}#jr,#jk{position:fixed;border-radius:50%;z-index:8;pointer-events:none;display:none}#jr{width:120px;height:120px;margin:-60px 0 0 -60px;border:3px solid #fff9;background:#fff3}#jk{width:54px;height:54px;margin:-27px 0 0 -27px;background:#fffd}';
 const jr=document.createElement('div'),jk=document.createElement('div');jr.id='jr';jk.id='jk';document.head.appendChild(st);document.body.append(jr,jk);
 let jid=null,jo=null,cid=null,cx=0,cy=0;const setK=(c,v)=>{G.keys[c]=v?1:0};
 const joy=(x,y)=>{let dx=(x-jo.x)/55,dy=(y-jo.y)/55;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}jk.style.left=(jo.x+dx*55)+'px';jk.style.top=(jo.y+dy*55)+'px';setK('KeyW',dy<-.3);setK('KeyS',dy>.3);setK('KeyA',dx<-.3);setK('KeyD',dx>.3)};
 const stop=()=>{jid=null;jr.style.display=jk.style.display='none';for(const c of['KeyW','KeyS','KeyA','KeyD'])setK(c,0)};
 cv.addEventListener('touchstart',e=>{e.preventDefault();for(const t of e.changedTouches){if(t.clientX<innerWidth*.45&&jid===null){jid=t.identifier;jo={x:t.clientX,y:t.clientY};jr.style.left=jk.style.left=t.clientX+'px';jr.style.top=jk.style.top=t.clientY+'px';jr.style.display=jk.style.display='block'}else if(cid===null){cid=t.identifier;cx=t.clientX;cy=t.clientY}}},{passive:false});
 cv.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches){if(t.identifier===jid)joy(t.clientX,t.clientY);else if(t.identifier===cid){G.mdx+=(t.clientX-cx)*1.3;G.mdy+=(t.clientY-cy)*1.3;cx=t.clientX;cy=t.clientY}}},{passive:false});
 const end=e=>{for(const t of e.changedTouches){if(t.identifier===jid)stop();if(t.identifier===cid)cid=null}};cv.addEventListener('touchend',end);cv.addEventListener('touchcancel',end);
 const BT=o.touch||[{t:'⤒',k:'Space'},{t:'👊',f:()=>G.onClick&&G.onClick(0)}];
 BT.forEach((b,i)=>{const d=document.createElement('div');d.className='tb';d.textContent=b.t;d.style.right=(16+(i%2)*78)+'px';d.style.bottom=(16+Math.floor(i/2)*78)+'px';document.body.appendChild(d);
  d.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();d.classList.add('on');if(b.k)setK(b.k,1);if(b.f)b.f()},{passive:false});
  const up=e=>{e.preventDefault();d.classList.remove('on');if(b.k)setK(b.k,0)};d.addEventListener('touchend',up,{passive:false});d.addEventListener('touchcancel',up,{passive:false})})}
// collisioni
const hit=(x,y,z)=>{for(const s of G.solids)if(x+.4>s.a[0]&&x-.4<s.b[0]&&z+.4>s.a[2]&&z-.4<s.b[2]&&y+1.8>s.a[1]+.01&&y<s.b[1]-.01)return s;return null};
G.walk=(dt,speed,jump,blocked)=>{const m=G.me;if(!blocked){m.cy-=G.mdx*.0025;m.cp=Math.max(-.3,Math.min(1.1,m.cp+G.mdy*.0025))}G.mdx=G.mdy=0;
 const fw=(G.keys.KeyW|0)-(G.keys.KeyS|0),rt=(G.keys.KeyD|0)-(G.keys.KeyA|0);
 let dx=0,dz=0;if(!blocked&&(fw||rt)){const fx=Math.sin(m.cy),fz=Math.cos(m.cy);dx=fx*fw-fz*rt;dz=fz*fw+fx*rt;const l=Math.hypot(dx,dz);dx=dx/l*speed;dz=dz/l*speed;
  let d=Math.atan2(dx,dz)-m.ry;d=Math.atan2(Math.sin(d),Math.cos(d));m.ry+=d*Math.min(1,dt*14)}
 if(m.kx){dx+=m.kx;dz+=m.kz;m.kx*=.9;m.kz*=.9;if(Math.abs(m.kx)+Math.abs(m.kz)<.3)m.kx=m.kz=0}
 let nx=m.x+dx*dt;if(hit(nx,m.y,m.z))nx=m.x;m.x=nx;let nz=m.z+dz*dt;if(hit(m.x,m.y,nz))nz=m.z;m.z=nz;
 m.vy-=30*dt;if(m.gr&&!blocked&&G.keys.Space)m.vy=jump||11;let ny=m.y+m.vy*dt;m.gr=false;
 const s=hit(m.x,ny,m.z);if(s){if(m.vy<0){ny=s.b[1];m.gr=true}else ny=s.a[1]-1.8;m.vy=0}if(ny<=0){ny=0;m.vy=0;m.gr=true}m.y=ny;
 const lim=o.limit||80;m.x=Math.max(-lim,Math.min(lim,m.x));m.z=Math.max(-lim,Math.min(lim,m.z))};
G.cam=()=>{const m=G.me,d=7,h=Math.cos(m.cp)*d;C.position.set(m.x-Math.sin(m.cy)*h,m.y+1.6+Math.sin(m.cp)*d,m.z-Math.cos(m.cy)*h);C.lookAt(m.x,m.y+1.5,m.z)};
// rete
const hs=[];G.on=(t,f)=>{hs.push([t,f]);if(G.room)G.room.on(t,f)};G.emit=(t,d)=>{G.room&&G.room.emit(t,d)};
G.order=()=>G.room?G.room.peers().filter(p=>p.presence&&p.presence.t).sort((a,b)=>a.presence.t-b.presence.t||(a.peer<b.peer?-1:1)):[];
G.isHost=()=>{if(!G.room)return true;const q=G.order();return !q.length||q[0].peer===G.room.id};
G.others=()=>Object.values(G.remotes);
const pres=()=>Object.assign({t:G.joinT,n:P.name,x:+G.me.x.toFixed(2),y:+G.me.y.toFixed(2),z:+G.me.z.toFixed(2),r:+G.me.ry.toFixed(2),v:1},G.extra);
G.sync=()=>{const ids={};for(const p of G.room.peers()){if(p.isMe||!p.presence||!p.presence.t)continue;ids[p.peer]=1;let r=G.remotes[p.peer];
  if(!r){r={id:p.peer,g:o.makeRemote?o.makeRemote(p.presence):G.avatar(p.presence.tc?p.presence.c:null,p.presence.n,p.presence.ht|0,p.presence.sk|0,{glove:p.presence.gl,cl:p.presence.cl}),d:p.presence};r.g.position.set(p.presence.x||0,p.presence.y||0,p.presence.z||0);S.add(r.g);G.remotes[p.peer]=r;G.onJoin&&G.onJoin(r)}r.d=p.presence}
 for(const id in G.remotes)if(!ids[id]){S.remove(G.remotes[id].g);const r=G.remotes[id];delete G.remotes[id];G.onLeave&&G.onLeave(r)}
 G.count=1+Object.keys(G.remotes).length;G.onPeers&&G.onPeers()};
G.count=1;
Net.use(o.room).then(r=>{G.room=r;hs.forEach(h=>r.on(h[0],h[1]));r.onPeers(G.sync);r.presence(pres());setInterval(()=>r.presence(pres()),80);G.sync();G.onReady&&G.onReady()}).catch(e=>{console.error(e);G.msg('Multiplayer non disponibile: '+String(e&&e.message||e).slice(0,70),6000)});
// loop
let last=performance.now();
const loop=now=>{requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;G.t+=dt;
 for(const f of G.ups)f(dt);
 for(const id in G.remotes){const r=G.remotes[id],d=r.d,g=r.g,k=Math.min(1,dt*12);g.position.x+=((d.x||0)-g.position.x)*k;g.position.y+=((d.y||0)-g.position.y)*k;g.position.z+=((d.z||0)-g.position.z)*k;
  let a=(d.r||0)-g.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));g.rotation.y+=a*k;g.visible=d.v!==0;
  if(g.userData.tint&&d.c!=null&&(d.tc||g.userData.kart)&&g.userData.tc!==d.c){g.userData.tc=d.c;g.userData.tint(d.c)}if(g.userData.setSkin&&d.sk!=null&&(d.sk|0)!==g.userData.sk)g.userData.setSkin(d.sk|0);if(g.userData.setHat&&d.ht!=null&&(d.ht|0)!==g.userData.ht)g.userData.setHat(d.ht|0);G.onRemote&&G.onRemote(r,dt)}
 hint.style.display=(G.locked||o.nolock)?'none':'block';R.render(S,C)};
G.start=()=>{G.hint(o.help||'Clicca per giocare · WASD muovi · Spazio salta · Invio chat');requestAnimationFrame(loop)};
G.floor=(size,c)=>{const m=new T.Mesh(new T.PlaneGeometry(size,size),mat(c));m.rotation.x=-Math.PI/2;S.add(m);return m};
return G}};
