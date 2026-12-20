/* Net v5: multiplayer per tutti i giochi.
   const room = await Net.use('nome-stanza' [, {ch:'canale'}]);
   room.emit(tipo,dati) / room.on(tipo,cb) / room.presence(obj) / room.peers() / room.onPeers(cb) / room.id

   Come funziona (più strade in parallelo, così basta che ne funzioni UNA):
   - locale: BroadcastChannel, per le schede aperte nello stesso browser (istantaneo, nessuna libreria)
   - Firebase Realtime Database come relay (passa dal server: funziona anche con NAT/4G)
   - P2P WebRTC con Trystero, scoperta dei giocatori tramite 3 reti indipendenti: Nostr, BitTorrent tracker e MQTT
   I messaggi viaggiano su tutte le strade attive e chi riceve scarta i doppioni (id mittente + numero progressivo).
   Net.use() risponde subito: le reti P2P si agganciano in background, senza bloccare il gioco.
   Net.status(stanza) dice a che punto è ogni strada (la usa il badge 📡 della chat). */
(function(){
const APP='hub3d-v1',V='0.21.8',ME='P'+Array.from({length:11},()=>'abcdefghijklmnopqrstuvwxyz0123456789'[Math.random()*36|0]).join('');
const CDN=(sub,file)=>['https://esm.sh/trystero@'+V+sub,'https://cdn.jsdelivr.net/npm/trystero@'+V+'/src/'+file+'/+esm'];
const LIBS={nostr:CDN('','nostr.js'),torrent:CDN('/torrent','torrent.js'),mqtt:CDN('/mqtt','mqtt.js')};
const NOSTR=['wss://relay.damus.io','wss://nos.lol','wss://relay.primal.net','wss://relay.snort.social','wss://offchain.pub','wss://nostr.mom','wss://yabu.me/v2','wss://relay.nostraddress.com'];
// TURN pubblico gratuito (best effort): aiuta dietro NAT difficili, se è irraggiungibile viene semplicemente ignorato
const TURN=[{urls:['turn:openrelay.metered.ca:80','turn:openrelay.metered.ca:443?transport=tcp'],username:'openrelayproject',credential:'openrelayproject'}];
const EXPIRE=9000,BEAT=2000,libs={},links={};
const withTimeout=(p,ms)=>Promise.race([p,new Promise((_,rj)=>setTimeout(()=>rj(new Error('timeout')),ms))]);
const loadLib=k=>libs[k]||(libs[k]=(async()=>{if(window.__trystero)return window.__trystero;let err;
  for(const u of LIBS[k]){try{const m=await withTimeout(import(u),15000);if(m&&m.joinRoom)return m;err=new Error('API inattesa')}catch(e){err=e;console.warn('[Net] '+k+' non caricato da',u,e&&e.message||e)}}
  throw err||new Error('nessuna sorgente')})());

function addLocal(L){if(typeof BroadcastChannel==='undefined'){L.st.local='non supportato';return}
  const bc=new BroadcastChannel('hub3d-'+APP+'-'+L.name);bc.onmessage=e=>L.deliver(e.data);
  L.tr.push({n:'local',send:m=>{try{bc.postMessage(m)}catch(e){}},up:()=>1,close:()=>bc.close()});L.st.local='ok'}

async function addP2P(L,kind){L.st[kind]='carico…';
  try{const T=await loadLib(kind);if(L.dead)return;
   const cfg={appId:APP,turnConfig:TURN};if(kind==='nostr')cfg.relayUrls=NOSTR;
   const r=T.joinRoom(cfg,L.name),a=r.makeAction('m');let n=0;
   L.tr.push({n:kind,send:m=>{if(n>0)try{Promise.resolve(a[0](m)).catch(()=>{})}catch(e){}},up:()=>n,close:()=>{try{r.leave()}catch(e){}}});
   a[1](m=>L.deliver(m));
   r.onPeerJoin(()=>{n++;L.st[kind]='ok ('+n+')';L.hello()});
   r.onPeerLeave(()=>{n=Math.max(0,n-1);L.st[kind]=n?'ok ('+n+')':'in attesa'});
   L.st[kind]='in attesa'}
  catch(e){L.st[kind]='non disponibile';console.warn('[Net] P2P '+kind+' non disponibile:',e&&e.message||e)}}


// --- Firebase Realtime Database come relay (funziona su qualsiasi rete, anche 4G: passa dal server, niente collegamento diretto) ---
const FB_URL='https://bonkisland-default-rtdb.europe-west1.firebasedatabase.app',FBV='10.12.2';let fbLib;
const loadFb=()=>fbLib||(fbLib=(async()=>{
  const [a,d]=await Promise.all([import('https://www.gstatic.com/firebasejs/'+FBV+'/firebase-app.js'),import('https://www.gstatic.com/firebasejs/'+FBV+'/firebase-database.js')]);
  return{d,db:d.getDatabase(a.initializeApp({databaseURL:FB_URL},'hub3d'))}})());
async function addFirebase(L){L.st.firebase='carico…';
  try{const{d,db}=await withTimeout(loadFb(),15000);if(L.dead)return;
   const root=d.ref(db,'hub3d/'+APP+'/'+L.name);let on=false,pend=null,lastP=0,tm=null;
   const offC=d.onValue(d.ref(db,'.info/connected'),x=>{on=!!x.val();L.st.firebase=on?'ok':'in attesa'});
   const put=m=>{const r=d.push(root);d.set(r,JSON.stringify(m)).catch(()=>{});setTimeout(()=>d.remove(r).catch(()=>{}),4000)};
   const snap=await withTimeout(d.get(root),15000);let last=null;snap.forEach(c=>{last=c.key});
   const q=last?d.query(root,d.orderByKey(),d.startAfter(last)):root;
   const offM=d.onChildAdded(q,c=>{try{L.deliver(JSON.parse(c.val()))}catch(e){}});
   L.tr.push({n:'firebase',up:()=>on?1:0,
    send:m=>{if(!on)return;
     if(m.t==='_p'&&!m.to){const w=200-(Date.now()-lastP);if(w<=0){lastP=Date.now();put(m)}else{pend=m;if(!tm)tm=setTimeout(()=>{tm=null;if(pend){lastP=Date.now();put(pend);pend=null}},w)}}
     else put(m)},
    close:()=>{try{offC();offM()}catch(e){}}});
   L.st.firebase=on?'ok':'in attesa'}
  catch(e){L.st.firebase='non disponibile';console.warn('[Net] Firebase non disponibile:',e&&e.message||e)}}

function link(name){if(links[name])return links[name];
  const L=links[name]={name,seq:0,tr:[],chs:{},seen:{},dd:{},gone:{},st:{},dead:false};
  L.send=env=>{env.f=ME;env.s=++L.seq;for(const t of L.tr)t.send(env)};
  L.hello=to=>{for(const c in L.chs){const h=L.chs[c];if(h.has())L.send({c,t:'_p',d:Object.assign({},h.mine),to})}};
  L.drop=id=>{delete L.seen[id];delete L.dd[id];for(const c in L.chs)L.chs[c].drop(id)};
  L.deliver=env=>{if(!env||typeof env.f!=='string'||env.f===ME||typeof env.t!=='string')return;if(env.to&&env.to!==ME)return;
   if(L.gone[env.f]>Date.now())return;
   const s=L.dd[env.f]||(L.dd[env.f]=new Set());if(s.has(env.s))return;s.add(env.s);if(s.size>400)s.delete(s.values().next().value);
   const first=!L.seen[env.f];L.seen[env.f]=Date.now();
   if(env.t==='_bye'){L.drop(env.f);L.gone[env.f]=Date.now()+3000;return}
   if(first)L.hello(env.f);
   const h=L.chs[env.c||''];if(h)h.recv(env)};
  L.iv=setInterval(()=>{const n=Date.now();for(const id in L.seen)if(n-L.seen[id]>EXPIRE)L.drop(id);
   for(const c in L.chs){const h=L.chs[c];if(h.has()&&n-h.lastP>BEAT*.75)h.sendP()}},1000);
  addLocal(L);addFirebase(L);addP2P(L,'nostr');
  // le altre reti partono scaglionate, per non appesantire tablet/telefoni all'avvio; MQTT solo se nessuno è stato trovato
  setTimeout(()=>addP2P(L,'torrent'),1500);
  setTimeout(()=>{if(!L.dead&&!L.tr.some(t=>t.n!=='local'&&t.up()>0))addP2P(L,'mqtt')},6000);
  return L}

addEventListener('pagehide',()=>{for(const n in links){const L=links[n];L.send({t:'_bye'})}});

const N=window.Net={
  get mode(){const a=[];for(const n in links)for(const t of links[n].tr)if(t.n!=='local'&&t.up()>0&&!a.includes(t.n))a.push(t.n);return a.length?'p2p':'local'},
  status(name){const L=links[name]||links[Object.keys(links)[0]];if(!L)return{me:ME,peers:0,st:{}};
    const p2p=L.tr.filter(t=>t.n!=='local'&&t.up()>0).map(t=>t.n);
    return{me:ME,peers:Object.keys(L.seen).length,st:Object.assign({},L.st),p2p}},
  async use(name,opt){const L=link(name),ch=(opt&&opt.ch)||'';
   if(L.chs[ch])return L.chs[ch].api;
   const pres={},hs={},pcs=[];let mine={};
   const fire=()=>pcs.forEach(f=>{try{f()}catch(e){console.error(e)}});
   const h=L.chs[ch]={mine:null,lastP:0,has:()=>Object.keys(mine).length>0,
     sendP:()=>{h.lastP=Date.now();L.send({c:ch,t:'_p',d:Object.assign({},mine)})},
     drop:id=>{if(pres[id]){delete pres[id];fire()}},
     recv:env=>{if(env.t==='_p'){if(env.d&&typeof env.d==='object'){pres[env.f]=env.d;fire()}}
      else(hs[env.t]||[]).forEach(f=>{try{f({peer:env.f,isMe:false,data:env.d})}catch(e){console.error(e)}})}};
   Object.defineProperty(h,'mine',{get:()=>mine});
   h.api={id:ME,get mode(){return N.mode},
    emit:(t,d)=>L.send({c:ch,t,d}),
    on:(t,f)=>(hs[t]=hs[t]||[]).push(f),
    onPeers:f=>pcs.push(f),
    // la presenza si UNISCE a quella precedente (come un aggiornamento), così non si perdono campi già impostati
    async presence(o){mine=Object.assign(mine,o);pres[ME]=mine;h.sendP();fire()},
    peers:()=>Object.keys(pres).map(id=>({peer:id,isMe:id===ME,sameTab:id===ME,kind:'viewer',presence:pres[id]})),
    leave(){delete L.chs[ch];if(!Object.keys(L.chs).length){L.send({t:'_bye'});L.dead=true;clearInterval(L.iv);L.tr.forEach(t=>t.close());delete links[name]}}};
   return h.api}};
})();
