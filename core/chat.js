/* Chat per gioco: <script src="../core/chat.js" data-game="NOME-STANZA-DEL-GIOCO"></script>. Invio = scrivi.
   Usa la stessa connessione del gioco (canale "chat"). Aggiunge il tasto "Home" e il badge 📡 con lo stato della rete. */
(function(){
const game=document.currentScript.dataset.game||'lobby',pf=window.Profile?Profile.get().name:'Giocatore';
const css=document.createElement('style');
css.textContent='#hc{position:fixed;left:10px;bottom:70px;width:min(300px,70vw);z-index:9;font:13px system-ui;color:#fff}#hcl{max-height:130px;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;pointer-events:none}#hcl div{background:#000a;padding:3px 8px;border-radius:8px;margin-top:2px;word-break:break-word}#hci{display:none;width:100%;box-sizing:border-box;margin-top:4px;padding:7px 10px;border-radius:8px;border:2px solid #ffd43b;font:14px system-ui;user-select:text;-webkit-user-select:text}#hh{position:fixed;right:70px;top:10px;z-index:9;font:700 13px system-ui;background:#000a;color:#fff;border-radius:10px;padding:8px 12px;text-decoration:none}#hn{position:fixed;left:10px;bottom:40px;z-index:9;font:600 12px system-ui;background:#000a;color:#fff;border-radius:10px;padding:4px 10px;pointer-events:none}';
document.head.appendChild(css);
const box=document.createElement('div');box.id='hc';box.innerHTML='<div id="hcl"></div><input id="hci" maxlength="120" placeholder="Scrivi e premi Invio (Esc per chiudere)">';document.body.appendChild(box);
const home=document.createElement('a');home.id='hh';home.href='../index.html';home.textContent='🏠 Home';document.body.appendChild(home);
const badge=document.createElement('div');badge.id='hn';badge.textContent='📡 connessione…';document.body.appendChild(badge);
const log=box.querySelector('#hcl'),inp=box.querySelector('#hci');
const add=(n,t)=>{const d=document.createElement('div');d.textContent=n+': '+t;log.appendChild(d);while(log.children.length>6)log.firstChild.remove();setTimeout(()=>d.remove(),20000)};
let room=null;Net.use(game,{ch:'chat'}).then(r=>{room=r;r.on('c',m=>{const d=m.data;if(d&&typeof d.n==='string'&&typeof d.t==='string')add(d.n.slice(0,16),d.t.slice(0,120))})}).catch(e=>{console.error(e);add('Chat','non disponibile: '+String(e&&e.message||e).slice(0,60))});
// badge di stato: quanti giocatori vedo e su quale rete
const t0=Date.now();
setInterval(()=>{if(!window.Net||!Net.status)return;const s=Net.status(game),n=s.peers+1,up=s.p2p&&s.p2p.length,
  st=Object.entries(s.st).filter(([k])=>k!=='local').map(([k,v])=>k+': '+v).join(' · ');
  let txt='📡 '+(n>1?n+' giocatori':'solo tu')+(up?' · online':s.peers?' · stessa scheda/browser':'');
  const allFail=Object.entries(s.st).filter(([k])=>k!=='local').every(([k,v])=>v==='non disponibile');
  if(!s.peers&&allFail)txt='⚠️ online non raggiungibile (solo stesso browser)';else if(!s.peers&&Date.now()-t0>20000&&!up)txt='📡 solo tu · nessun avversario trovato';
  badge.textContent=txt;badge.title=st},1000);
inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){inp.style.display='none';inp.blur()}
 if(e.key==='Enter'){const t=inp.value.trim();if(t){add(pf,t);room&&room.emit('c',{n:pf,t})}inp.value='';inp.style.display='none';inp.blur()}});
inp.addEventListener('keyup',e=>e.stopPropagation());
addEventListener('keydown',e=>{if(e.key==='Enter'&&inp.style.display!=='block'&&document.activeElement===document.body){e.preventDefault();document.exitPointerLock&&document.exitPointerLock();inp.style.display='block';inp.focus()}},true);
})();
