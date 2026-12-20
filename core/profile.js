/* Profilo condiviso da home e giochi (localStorage) */
(function(){
const K='hub3d_profile';
const def={name:'',skin:'#f4c28a',shirt:'#e8590c',pants:'#1c7ed6',hat:'none',coins:150,owned:['none']};
let p;try{p=Object.assign({},def,JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){p=Object.assign({},def)}
if(!p.name)p.name='Giocatore'+(100+Math.floor(Math.random()*900));
window.Profile={get:()=>p,save(){try{localStorage.setItem(K,JSON.stringify(p))}catch(e){}},
 spend(n){if(p.coins<n)return false;p.coins-=n;this.save();return true}};
Profile.save();
})();
