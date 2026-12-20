/* Net: stesso formato della "room" usata da Bonk Island, ma su WebRTC reale (Trystero, nessun server tuo).
   Uso: const room = await Net.use('nome-stanza');  room.emit(tipo,dati) / room.on(tipo,cb) / room.presence(obj) / room.peers() / room.onPeers(cb) */
(function(){
const APP='hub3d-v1';
let lib;const load=()=>lib||(lib=import('https://esm.sh/trystero'));
window.Net={async use(name){
  const T=await load(),r=T.joinRoom({appId:APP},name),me=T.selfId;
  const [send,get]=r.makeAction('m');
  const pres={},hs={},pcs=[];let mine={};
  const fire=()=>pcs.forEach(f=>{try{f()}catch(e){console.error(e)}});
  const dispatch=(t,m)=>(hs[t]||[]).forEach(f=>{try{f(m)}catch(e){console.error(e)}});
  get((msg,peer)=>{
    if(!msg||typeof msg.t!=='string')return;
    if(msg.t==='_p'){pres[peer]=msg.d;fire()}else dispatch(msg.t,{peer,isMe:false,data:msg.d});
  });
  r.onPeerJoin(p=>{send({t:'_p',d:mine},p);fire()});
  r.onPeerLeave(p=>{delete pres[p];fire()});
  return{
    id:me,
    emit:(t,d)=>send({t,d}),
    on:(t,f)=>(hs[t]=hs[t]||[]).push(f),
    onPeers:f=>pcs.push(f),
    async presence(o){mine=o;pres[me]=o;send({t:'_p',d:o});fire()},
    peers:()=>Object.keys(pres).map(id=>({peer:id,isMe:id===me,sameTab:id===me,kind:'viewer',presence:pres[id]})),
    leave:()=>r.leave()
  };
}};
})();
