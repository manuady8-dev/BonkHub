/* Chat per gioco: <script src="../core/chat.js" data-game="bonk"></script>. Invio = scrivi. Aggiunge anche il tasto "Home". */
(function(){
const game=document.currentScript.dataset.game||'lobby',pf=window.Profile?Profile.get().name:'Giocatore';
const css=document.createElement('style');
css.textContent='#hc{position:fixed;left:10px;bottom:70px;width:min(300px,70vw);z-index:9;font:13px system-ui;color:#fff}#hcl{max-height:130px;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;pointer-events:none}#hcl div{background:#000a;padding:3px 8px;border-radius:8px;margin-top:2px;word-break:break-word}#hci{display:none;width:100%;box-sizing:border-box;margin-top:4px;padding:7px 10px;border-radius:8px;border:2px solid #ffd43b;font:14px system-ui;user-select:text;-webkit-user-select:text}#hh{position:fixed;right:70px;top:10px;z-index:9;font:700 13px system-ui;background:#000a;color:#fff;border-radius:10px;padding:8px 12px;text-decoration:none}';
document.head.appendChild(css);
const box=document.createElement('div');box.id='hc';box.innerHTML='<div id="hcl"></div><input id="hci" maxlength="120" placeholder="Scrivi e premi Invio (Esc per chiudere)">';document.body.appendChild(box);
const home=document.createElement('a');home.id='hh';home.href='../index.html';home.textContent='🏠 Home';document.body.appendChild(home);
const log=box.querySelector('#hcl'),inp=box.querySelector('#hci');
const add=(n,t)=>{const d=document.createElement('div');d.textContent=n+': '+t;log.appendChild(d);while(log.children.length>6)log.firstChild.remove();setTimeout(()=>d.remove(),20000)};
let room=null;Net.use('chat-'+game).then(r=>{room=r;r.on('c',m=>{const d=m.data;if(d&&typeof d.n==='string'&&typeof d.t==='string')add(d.n.slice(0,16),d.t.slice(0,120))})}).catch(e=>{console.error(e);add('Chat','non disponibile: '+String(e&&e.message||e).slice(0,60))});
inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){inp.style.display='none';inp.blur()}
 if(e.key==='Enter'){const t=inp.value.trim();if(t){add(pf,t);room&&room.emit('c',{n:pf,t})}inp.value='';inp.style.display='none';inp.blur()}});
inp.addEventListener('keyup',e=>e.stopPropagation());
addEventListener('keydown',e=>{if(e.key==='Enter'&&inp.style.display!=='block'&&document.activeElement===document.body){e.preventDefault();document.exitPointerLock&&document.exitPointerLock();inp.style.display='block';inp.focus()}},true);
})();
