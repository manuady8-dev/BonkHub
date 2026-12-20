/* Net: multiplayer per i giochi. Stessa interfaccia "room" di Bonk Island:
   const room = await Net.use('nome-stanza');  room.emit(tipo,dati) / room.on(tipo,cb) / room.presence(obj) / room.peers() / room.onPeers(cb)
   1) WebRTC peer-to-peer con Trystero (nessun server tuo). 2) Se non si carica: schede dello stesso browser (BroadcastChannel). */
(function(){
const APP='hub3d-v1',V='0.21.8',SRC=['https://esm.sh/trystero@'+V,'https://cdn.jsdelivr.net/npm/trystero@'+V+'/+esm'];
let lib;
const load=()=>lib||(lib=(async()=>{if(window.__trystero)return window.__trystero;let err;
  for(const u of SRC){try{const m=await import(u);if(m&&m.joinRoom&&m.selfId)return m;err=new Error('libreria multiplayer con API inattesa')}catch(e){err=e;console.warn('Trystero non caricato da',u,e)}}
  throw err})());
async function viaP2P(name){const T=await load(),r=T.joinRoom({appId:APP},name),a=r.makeAction('m');
  return{id:T.selfId,send:(m,to)=>a[0](m,to),get:f=>a[1](f),onJoin:f=>r.onPeerJoin(f),onLeave:f=>r.onPeerLeave(f),leave:()=>r.leave()}}
function viaLocal(name){const id='L'+Math.random().toString(36).slice(2,10),bc=new BroadcastChannel('hub3d-'+APP+'-'+name),jf=[],lf=[],gf=[],seen={},post=m=>bc.postMessage(m);
  const touch=p=>{const n=!seen[p];seen[p]=Date.now();if(n)jf.forEach(f=>f(p))};
  bc.onmessage=e=>{const m=e.data;if(!m||m.from===id||(m.to&&m.to!==id))return;
   if(m.k==='bye'){if(seen[m.from]){delete seen[m.from];lf.forEach(f=>f(m.from))}return}
   touch(m.from);if(m.k==='hi'&&!m.to)post({k:'hi',from:id,to:m.from});if(m.k==='m')gf.forEach(f=>f(m.p,m.from))};
  const iv=setInterval(()=>{post({k:'ping',from:id});const n=Date.now();for(const p in seen)if(n-seen[p]>5000){delete seen[p];lf.forEach(f=>f(p))}},1500);
  addEventListener('pagehide',()=>post({k:'bye',from:id}));post({k:'hi',from:id});
  return{id,send:(m,to)=>post({k:'m',from:id,to,p:m}),get:f=>gf.push(f),onJoin:f=>jf.push(f),onLeave:f=>lf.push(f),leave(){post({k:'bye',from:id});clearInterval(iv);bc.close()}}}
const N=window.Net={mode:'',async use(name){let a;
  try{a=await viaP2P(name);N.mode='p2p'}catch(e){console.warn('Multiplayer P2P non disponibile:',e);if(typeof BroadcastChannel!=='undefined'){a=viaLocal(name);N.mode='local'}else throw e}
  const pres={},hs={},pcs=[];let mine={};
  const fire=()=>pcs.forEach(f=>{try{f()}catch(e){console.error(e)}});
  a.get((msg,peer)=>{if(!msg||typeof msg.t!=='string')return;
    if(msg.t==='_p'){pres[peer]=msg.d;fire()}else(hs[msg.t]||[]).forEach(f=>{try{f({peer,isMe:false,data:msg.d})}catch(e){console.error(e)}})});
  a.onJoin(p=>{a.send({t:'_p',d:mine},p);fire()});
  a.onLeave(p=>{delete pres[p];fire()});
  return{id:a.id,mode:N.mode,
    emit:(t,d)=>a.send({t,d}),
    on:(t,f)=>(hs[t]=hs[t]||[]).push(f),
    onPeers:f=>pcs.push(f),
    async presence(o){mine=o;pres[a.id]=o;a.send({t:'_p',d:o});fire()},
    peers:()=>Object.keys(pres).map(id=>({peer:id,isMe:id===a.id,sameTab:id===a.id,kind:'viewer',presence:pres[id]})),
    leave:()=>a.leave()};
}};
})();
