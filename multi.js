/* V5: online room (PeerJS) aur checkpoint race. upgrade.js ke baad load karein */
(()=>{
const LIB='https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js',PRE='yashwant-world-v5-';
const COL=[0xff3d81,0x22d3ee,0xa3e635,0xfb923c];
const MAX_PLAYERS=4;
let peer=null,host=false,link=null,slot=0,code='',from='menu',race=null,ranks=0;
const conns=new Map(),others=new Map();
let myName='';try{myName=localStorage.getItem('yw-name')||''}catch(e){}

/* ---------- screen ---------- */
const el=(tag,text,p)=>{const e=document.createElement(tag);e.textContent=text;p.appendChild(e);return e};
const scr=el('div','',document.body);scr.className='screen hide';
el('h2','Dosto ke saath',scr);
const status=el('p','Online · maximum 4 players (1 Host + 3 friends)',scr);
const field=(hint,max)=>{const i=el('input','',scr);i.placeholder=hint;i.maxLength=max;i.style.cssText='width:min(280px,90%);padding:12px;border-radius:12px;border:2px solid #ffc531;font-size:16px;user-select:text;-webkit-user-select:text;touch-action:auto';return i};
const nameIn=field('Apna naam',10);nameIn.value=myName;
const btn=(t,fn,p=scr)=>{const b=el('button',t,p);b.onclick=fn;return b};
const makeB=btn('Room banao',()=>connect(true));
const codeIn=field('Room code',5);
const joinB=btn('Room se judo',()=>connect(false));
const raceB=btn('Race shuru karo',startRace);
const leaveB=btn('Room chhodo',()=>leave('Room chhod diya'));
btn('Game par jao',()=>show('play'));
btn('Back',()=>show(from));
function ui(){
 for(const b of[makeB,joinB,codeIn,nameIn])b.classList.toggle('hide',!!peer);
 leaveB.classList.toggle('hide',!peer);raceB.classList.toggle('hide',!(peer&&host));
}
const say=t=>{status.textContent=t;toast(t)};

/* ---------- connection ---------- */
function loadLib(){return window.Peer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=LIB;s.onload=ok;s.onerror=()=>{s.remove();no()};document.head.appendChild(s)})}
let busy=false;
async function connect(asHost){
 if(peer||busy)return;
 const alphabet='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
 const c=asHost?Array.from({length:5},()=>alphabet[Math.floor(R()*alphabet.length)]).join(''):codeIn.value.trim().toUpperCase();
 if(c.length!==5)return say('5 akshar ka code daalo');
 myName=nameIn.value.trim()||'Player';try{localStorage.setItem('yw-name',myName)}catch(e){}
 busy=true;status.textContent='Jud rahe hain…';
 try{await loadLib()}catch(e){busy=false;return say('Internet check karo')}
 busy=false;host=asHost;code=c;slot=0;
 try{peer=host?new Peer(PRE+code):new Peer()}catch(e){peer=null;ui();return say('Room shuru nahi hua. Dobara try karo')}
 ui();
 const timer=setTimeout(()=>{if(peer)leave('Connect nahi hua. Dobara try karo')},20000);
 peer.on('open',()=>{
  if(host){clearTimeout(timer);say('Room code: '+code+' · Players: 1/'+MAX_PLAYERS+' (dosto ko bhejo)');return}
  link=peer.connect(PRE+code,{reliable:true});
  link.on('open',()=>{clearTimeout(timer);say('Room '+code+' se jud gaye · 2-'+MAX_PLAYERS+' players')});
  link.on('data',onData);
  link.on('close',()=>{clearTimeout(timer);if(peer)leave('Room band ho gaya')});
  link.on('error',()=>{clearTimeout(timer);if(peer)leave('Connection error. Dobara judo')});
 });
 peer.on('connection',k=>{
  k.on('open',()=>{
   // Host slot 0 + guest slots 1-3 = maximum four players.
   const used=[...conns.values()].map(v=>v.slot);
   const s=[1,2,3].find(n=>!used.includes(n));
   if(!host||!s||conns.size>=MAX_PLAYERS-1){k.close();return}
   conns.set(k.peer,{k,slot:s});
   k.send({t:'hi',slot:s,max:MAX_PLAYERS});
   say('Players: '+(conns.size+1)+'/'+MAX_PLAYERS);
   k.on('data',m=>fromGuest(k.peer,m));
   k.on('close',()=>{
    conns.delete(k.peer);drop(k.peer);send({t:'bye',id:k.peer});
    if(peer&&host)say('Player left · '+(conns.size+1)+'/'+MAX_PLAYERS);
   });
   k.on('error',()=>{conns.delete(k.peer);drop(k.peer)});
  });
 });
 peer.on('disconnected',()=>{if(peer&&!peer.destroyed)peer.reconnect()});
 peer.on('error',e=>{if(e.type==='peer-unavailable'){clearTimeout(timer);leave('Ye room nahi mila')}else if(!peer.open){clearTimeout(timer);leave('Connection error: '+e.type)}});
}
function leave(msg){
 const p=peer;peer=null;link=null;conns.clear();if(p)p.destroy();
 [...others.keys()].forEach(drop);endRace();ui();say(msg);
}
const send=(m,skip)=>{if(host)conns.forEach((v,id)=>{if(id!==skip&&v.k.open)v.k.send(m)});else if(link&&link.open)link.send(m)};

/* ---------- doosre players ---------- */
function drop(id){const o=others.get(id);if(o){scene.remove(o.g,o.tag);others.delete(id)}}
function tagFor(name,c){
 const t=canvasTex(256,64,g=>{g.font='bold 36px sans-serif';g.textAlign='center';g.fillStyle='#000a';g.fillRect(0,0,256,64);g.fillStyle='#'+c.toString(16).padStart(6,'0');g.fillText(name,128,45,244)});
 const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false}));s.scale.set(5,1.25,1);scene.add(s);return s;
}
function apply(id,m){
 if(![m.x,m.y,m.z,m.h].every(Number.isFinite))return;
 const type=Object.keys(SPEC).includes(m.type)?m.type:'foot',s=(m.slot|0)&3;
 let o=others.get(id);
 if(o&&o.type!==type){drop(id);o=null}
 if(!o){
  let g;
  if(type==='foot'){g=makeHuman(COL[s]);scene.add(g)}else{g=makeVehicle(type,COL[s]).g;if(g.userData.rider)g.userData.rider.visible=true}
  g.position.set(m.x,m.y,m.z);o={type,g,tag:tagFor(String(m.n).slice(0,10),COL[s])};others.set(id,o);
 }
 Object.assign(o,{x:m.x,y:m.y,z:m.z,h:m.h,seen:Date.now()});
}
function fromGuest(id,m){
 if(!m||!conns.has(id)||typeof m.t!=='string')return;
 if(m.t==='s'){
  const msg={...m,id,slot:conns.get(id).slot};
  apply(id,msg);send(msg,id);
 }
 if(m.t==='fin'&&Number.isFinite(Number(m.time)))
  finish(String(m.n||'Player').slice(0,10),Math.max(0,Number(m.time)));
}
function onData(m){
 if(!m||typeof m.t!=='string')return;
 if(m.t==='hi'&&Number.isInteger(m.slot)&&m.slot>=1&&m.slot<MAX_PLAYERS)slot=m.slot;
 if(m.t==='s'&&typeof m.id==='string')apply(m.id,m);
 if(m.t==='bye'&&typeof m.id==='string')drop(m.id);
 if(m.t==='race'&&host===false)beginRace(m.pts);
 if(m.t==='res'&&Number.isFinite(m.time))say('#'+m.rank+' '+String(m.name||'Player').slice(0,10)+' · '+m.time.toFixed(1)+'s');
}
setInterval(()=>{
 if(!peer)return;
 const p=driving||me;
 send({t:'s',id:'host',slot,n:myName,x:p.x,y:p.y,z:p.z,h:p.h,type:driving?driving.type:'foot'});
 others.forEach((o,id)=>{if(Date.now()-o.seen>8000)drop(id)});
},100);

/* ---------- race ---------- */
function startRace(){
 const all=[[0,80],[80,200],[160,80],[240,0],[80,-80],[-80,0],[-160,80],[0,160],[-80,-160]];
 const pts=all.sort(()=>R()-.5).slice(0,5);ranks=0;send({t:'race',pts});beginRace(pts);
}
function beginRace(pts){
 if(!Array.isArray(pts))return;
 choose(current);park(driving,-4.5+slot*3,-68,0);
 race={pts,i:0,go:Date.now()+5000,done:false};window.ywRace={x:pts[0][0],z:pts[0][1]};
}
function endRace(){race=null;window.ywRace=null;updateMission()}
function finish(name,time){const m={t:'res',rank:++ranks,name,time};send(m);say('#'+m.rank+' '+name+' · '+time.toFixed(1)+'s')}
const u0=update;
update=dt=>{
 const wait=race&&Date.now()<race.go,hold=wait&&driving?[driving.x,driving.z,driving.h]:null;
 u0(dt);
 if(hold&&driving){[driving.x,driving.z,driving.h]=hold;driving.v=0}
 others.forEach(o=>{
  const k=Math.min(1,dt*12);
  o.g.position.lerp({x:o.x,y:o.y,z:o.z},k);o.g.rotation.y=o.h;
  o.tag.position.set(o.g.position.x,o.g.position.y+4.8,o.g.position.z);
 });
 if(!race||wait||!driving)return;
 const q=race.pts[race.i];
 if(Math.hypot(driving.x-q[0],driving.z-q[1])<14){
  if(++race.i<race.pts.length){window.ywRace={x:race.pts[race.i][0],z:race.pts[race.i][1]};toast('Checkpoint '+race.i+'/5')}
  else{const time=(Date.now()-race.go)/1000;endRace();if(host)finish(myName,time);else send({t:'fin',n:myName,time})}
 }
};
const m0=updateMission;
updateMission=()=>{
 m0();if(!race)return;
 const w=Math.ceil((race.go-Date.now())/1000);
 $('missionText').textContent=w>0?'Race '+w+' second mein':'Checkpoint '+(race.i+1)+'/5 · '+(driving?'gulabi teer dekho':'gaadi mein baitho');
};
const map0=minimap;
minimap=()=>{
 map0();const p=driving||me;
 others.forEach((o,id)=>{mg.fillStyle='#22d3ee';mg.beginPath();mg.arc(60-(o.x-p.x)*.6,60-(o.z-p.z)*.6,4,0,7);mg.fill()});
};
const s0=show;
show=s=>{s0(s);scr.classList.toggle('hide',s!=='online')};
for(const id of['menu','pause'])btn('Dosto ke saath',()=>{from=state;ui();show('online')},$(id));
ui();
})();
