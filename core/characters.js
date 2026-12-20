/* Characters: i personaggi di Bonk Island, condivisi da tutti i giochi.
   - Chars.look()  → l'aspetto del TUO personaggio (skin, cappello, guanto, colore nome) letto dal salvataggio di Bonk Island ('bonk2').
                     Cambia skin/cappello nel negozio di Bonk Island e lo ritrovi identico in tutti i giochi.
   - Chars.cast(G,opts) → il "cast" di Bonk Island (Gino, Filosofo, Nonna Pina, Capitano Anatra, Tonino, Turista Bob) come
                     personaggi di contorno: passeggiano (o fanno il tifo) e ti salutano. Stesso movimento su tutti i client
                     (dipende solo dall'orologio), quindi ogni giocatore li vede negli stessi posti.
   I dati (SKINS/HATS/NPCS) sono gli stessi di games/bonk-island.html: se aggiungi una skin lì, aggiungila anche qui. */
window.Chars=(function(){
// [nome, colore maglia, cappello della skin, effetto: 0 nessuno · 1 fantasma · 2 arcobaleno]
const SKINS=[['Classico',0x4dabf7,0,0],['Pomodoro',0xe03131,1,0],['Re Oro',0xffc800,2,0],['Cono Stradale',0xff8c1a,3,0],['Elicottero',0x37b24d,4,0],['Fantasma',0xffffff,0,1],['Arcobaleno',0xff00ff,0,2],['Bruto',0x7a1f1f,0,0]];
// [nome, id cappello]
const HATS=[['Nessuno',0],['Cilindro',5],['Cappello da festa',6],['Aureola',7],['Elmo Vichingo',8],['Paperella',10]];
const COLS=['#ffd43b','#ff6b6b','#74c0fc','#8ce99a','#da77f2','#ffa94d','#ffffff','#63e6be'];
const NPCS=[
 {k:'shop',n:'Gino',ic:'🛒',sk:3,ho:0,lines:['Il negozio è aperto lo stesso!','Su Bonk Island vendo skin e cappelli. Passa a trovarmi!']},
 {k:'phil',n:'Filosofo',ic:'🤔',sk:5,ho:0,lines:['Se un pianoforte cade e nessuno lo suona, fa comunque BONK.','Non fidarti mai di un bruto che sorride.','Il vero tesoro erano i gettoni che abbiamo perso lungo il cammino.']},
 {k:'nonna',n:'Nonna Pina',ic:'👵',sk:0,ho:7,lines:['Mangia, che sei magro come un pupazzo.','Ai miei tempi i pugni erano più gentili!']},
 {k:'duck',n:'Capitano Anatra',ic:'🦆',sk:2,ho:10,lines:['QUACK! Questo è ammutinamento!','Ho visto un\'anatra. Mi ha visto. Ci siamo capiti.']},
 {k:'mech',n:'Tonino',ic:'🔧',sk:4,ho:0,lines:['Occhio alla carrozzeria!','Con quel go-kart ci faccio un monopattino.']},
 {k:'bob',n:'Turista Bob',ic:'📸',sk:1,ho:6,lines:['Sorridi! 📸','Mi hai rovinato la foto!']}];
function save(){let b={};try{b=JSON.parse(localStorage.getItem('bonk2')||localStorage.getItem('bonk1')||'{}')||{}}catch(e){}return b}
function look(){const b=save(),sk=SKINS[b.eq|0]?b.eq|0:0,hi=HATS[b.hat|0]?b.hat|0:0;
 return{skin:sk,color:SKINS[sk][1],hat:HATS[hi][1]||SKINS[sk][2],glove:b.glove?1:0,cl:COLS[b.col|0]?b.col|0:0,name:typeof b.name==='string'?b.name.slice(0,12):''}}

// numero pseudo-casuale deterministico in [0,1)
const hash=(a,b)=>{let h=(Math.imul(a|0,374761393)+Math.imul(b|0,668265263))>>>0;h=Math.imul(h^(h>>>13),1274126177)>>>0;return((h^(h>>>16))>>>0)/4294967296};
const LEG=6,BLOCK=12; // ogni tratto dura 6 s; ogni 12 tratti (72 s) il percorso ricomincia dalla postazione

function cast(G,o){o=o||{};const T=G.T,S=G.S,mode=o.mode||'wander',who=(o.who||NPCS.map(n=>n.k)).map(k=>NPCS.find(n=>n.k===k)).filter(Boolean),gnd=o.ground||(()=>0);
 const bub=document.createElement('div');bub.style.cssText='position:fixed;left:50%;bottom:110px;transform:translateX(-50%);max-width:min(80vw,460px);background:#000c;color:#fff;border:2px solid #ffd43b;border-radius:12px;padding:8px 14px;font:700 14px system-ui;text-align:center;pointer-events:none;z-index:8;display:none';document.body.appendChild(bub);let bubT=0;
 const rect=o.area||{x0:-30,x1:30,z0:-30,z1:30};
 const free=(x,z)=>{if(x<rect.x0||x>rect.x1||z<rect.z0||z>rect.z1)return false;for(const s of G.solids)if(x>s.a[0]-.8&&x<s.b[0]+.8&&z>s.a[2]-.8&&z<s.b[2]+.8&&s.a[1]<1.8&&s.b[1]>.1)return false;return true};
 const clear=(a,b)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(d/.7);for(let i=1;i<=n;i++)if(!free(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true};
 const cache={};
 const route=(c,blk)=>{const key=c.i+':'+blk;if(cache[key])return cache[key];const home=c.home,p=[home];
  for(let i=1;i<BLOCK-1;i++){let q=p[i-1];for(let k=0;k<7;k++){const r=hash(c.i*977+blk,i*13+k),r2=hash(c.i*131+blk+5,i*29+k),
     cand=[rect.x0+(rect.x1-rect.x0)*r,rect.z0+(rect.z1-rect.z0)*r2],len=Math.hypot(cand[0]-p[i-1][0],cand[1]-p[i-1][1]);
     if(len<26&&len>3&&free(cand[0],cand[1])&&clear(p[i-1],cand)){q=cand;break}}p.push(q)}
  p.push(clear(p[BLOCK-2],home)?home:p[BLOCK-2]);cache[key]=p;const ks=Object.keys(cache);if(ks.length>40)delete cache[ks[0]];return p};
 const cs=who.map((n,i)=>{const sp=o.spots&&o.spots[i%o.spots.length];let hx=0,hz=0;
  if(sp){hx=sp[0];hz=sp[1]}else for(let k=0;k<40;k++){hx=rect.x0+(rect.x1-rect.x0)*(.1+.8*hash(i*7+k,3));hz=rect.z0+(rect.z1-rect.z0)*(.1+.8*hash(i*11+k,5));if(free(hx,hz))break}
  const g=G.avatar(null,n.n+' '+n.ic,n.ho||SKINS[n.sk][2],n.sk,{cl:0});S.add(g);
  const c={i,n,g,home:[hx,hz],yaw:hash(i,9)*6.28,say:0,hop:0,x:hx,z:hz};g.position.set(c.home[0],gnd(c.home[0],c.home[1]),c.home[1]);return c});
 const me=G.me;
 G.ups.push(dt=>{const t=Date.now()/1000;let near=null;
  for(const c of cs){let x,z,moving=false;
   if(mode==='wander'){const L=Math.floor(t/LEG),f=(t%LEG)/LEG,blk=Math.floor(L/BLOCK),i=L%BLOCK,r=route(c,blk),a=r[i],b=r[i+1]||r[0],w=Math.min(1,f/.75),e=w*w*(3-2*w);
    x=a[0]+(b[0]-a[0])*e;z=a[1]+(b[1]-a[1])*e;moving=f<.75&&(a[0]!==b[0]||a[1]!==b[1]);if(moving)c.yaw=Math.atan2(b[0]-a[0],b[1]-a[1])}
   else{x=c.home[0];z=c.home[1]}
   const dx=me.x-x,dz=me.z-z,d=Math.hypot(dx,dz);
   if(!moving||mode!=='wander'){if(d<14){let da=Math.atan2(dx,dz)-c.yaw;da=Math.atan2(Math.sin(da),Math.cos(da));c.yaw+=da*Math.min(1,dt*5)}}
   let y=gnd(x,z);
   if(mode==='cheer'){const hop=d<(o.cheerR||12)?1:0;c.hop+=((hop)-c.hop)*Math.min(1,dt*6);y+=c.hop*Math.abs(Math.sin(t*7+c.i))*.55}
   c.g.position.set(x,y,z);c.g.rotation.y=c.yaw;
   if(d<5&&Math.abs(me.y-y)<5&&(!near||d<near[0]))near=[d,c]}
  if(near&&bubT<=0&&(Date.now()-(near[1].say||0))>25000){const c=near[1];c.say=Date.now();bub.textContent=c.n.n+' '+c.n.ic+': «'+c.n.lines[Math.floor(Math.random()*c.n.lines.length)]+'»';bub.style.display='block';bubT=4}
  if(bubT>0){bubT-=dt;if(bubT<=0)bub.style.display='none'}});
 return cs}
return{SKINS,HATS,COLS,NPCS,look,cast}})();
