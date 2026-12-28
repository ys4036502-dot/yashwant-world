/* V4: mission teer, taxi mission, gaadi upgrade. gta.js ke baad load karein */
(()=>{
/* ---------- teer, beacon, minimap ---------- */
const red=new T.MeshBasicMaterial({color:0xff3d81,depthTest:false});
const cg=new T.ConeGeometry(.6,1.8,4);cg.rotateX(Math.PI/2);
const arrow=new T.Mesh(cg,red);arrow.renderOrder=9;scene.add(arrow);
const beacon=new T.Mesh(new T.CylinderGeometry(2,2,40,12,1,true),new T.MeshBasicMaterial({color:0xff3d81,transparent:true,opacity:.3,side:T.DoubleSide,depthWrite:false}));
scene.add(beacon);

/* ---------- taxi ---------- */
const near=v=>roads.reduce((a,b)=>Math.abs(b-v)<Math.abs(a-v)?b:a);
const stops=places.filter(q=>q.name!=='Flyover').map(q=>{
 const rx=near(q.x),rz=near(q.z);
 return Math.abs(q.x-rx)<Math.abs(q.z-rz)?{name:q.name,x:rx+3.5,z:q.z}:{name:q.name,x:q.x,z:rz+3.5}});
let job=null;
const rider=makeHuman(0xd9365e,0x202a3a,0xb87952);rider.visible=false;scene.add(rider);
const pickStop=not=>{const a=stops.filter(s=>s!==not&&Math.hypot(s.x-(driving||me).x,s.z-(driving||me).z)>40);return a[R()*a.length|0]};
const target=()=>window.ywRace?window.ywRace:job?(job.onboard?job.to:job.from):places[missionIndex%places.length];
function endJob(msg){job=null;rider.visible=false;taxi.textContent='Taxi';if(msg)toast(msg);updateMission()}
function startJob(){
 if(job)return endJob('Taxi duty band');
 if(driving!==fleet.car)return toast('Taxi ke liye Car mein baitho');
 const from=pickStop(),to=pickStop(from),d=Math.hypot(to.x-from.x,to.z-from.z);
 job={from,to,onboard:false,fare:Math.round(100+d),time:d/10+20};
 rider.position.set(from.x+4,0,from.z);rider.visible=true;taxi.textContent='Band karo';
 toast('Sawari '+from.name+' par hai');updateMission();
}
const m0=updateMission;
updateMission=()=>{
 m0();if(!job)return;
 const q=target(),p=driving||me,d=Math.round(Math.hypot(p.x-q.x,p.z-q.z));
 $('missionText').textContent=job.onboard
  ?q.name+' chhodo · '+d+' m · ₹'+job.fare+(job.time>0?' · tip '+Math.ceil(job.time)+'s':'')
  :q.name+' se sawari lo · '+d+' m';
};
const u0=update;
update=dt=>{
 u0(dt);if(!dt)return;
 const p=driving||me,q=target();
 if(job&&!window.ywRace){
  if(job.onboard)job.time-=dt;
  if(driving===fleet.car&&Math.abs(driving.v)<2&&Math.hypot(p.x-q.x,p.z-q.z)<10){
   if(!job.onboard){job.onboard=true;rider.visible=false;toast('Sawari baith gayi!')}
   else{const pay=Math.round(job.fare*(job.time>0?1.5:1));cash+=pay;endJob('Kiraya mila +₹'+pay);persist()}
  }
 }
 const t=target(),dx=t.x-p.x,dz=t.z-p.z;
 arrow.position.set(p.x,p.y+6+Math.sin(performance.now()/250)*.25,p.z);
 arrow.rotation.y=Math.atan2(dx,dz);arrow.visible=Math.hypot(dx,dz)>12;
 beacon.position.set(t.x,20,t.z);
};
const map0=minimap;
minimap=()=>{
 map0();
 const p=driving||me,t=target();let x=-(t.x-p.x)*.6,y=-(t.z-p.z)*.6;
 const k=Math.min(1,50/(Math.hypot(x,y)||1));
 mg.fillStyle='#ff3d81';mg.strokeStyle='#fff';mg.lineWidth=2;mg.beginPath();
 mg.arc(60+x*k,60+y*k,(performance.now()/400|0)%2?6:5,0,7);mg.fill();mg.stroke();
};

/* ---------- upgrade shop ---------- */
const KEY='yw-upg',names={car:'Car',bike:'Motorcycle',truck:'Truck',bus:'City Bus'};
const orig={car:0xd9365e,bike:0xffc531,truck:0x2f6fe0,bus:0x168b70};
const colors=[null,0xf4f4f4,0x15161a,0x7b5cd6,0xf08a24,0x2bb3a3];
let up={};try{up=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
const base={},paintM={};
for(const k in names){
 base[k]={max:SPEC[k].max,acc:SPEC[k].acc};
 up[k]=Object.assign({lv:0,col:0,own:[0]},up[k]);
 const set=new Set();fleet[k].g.traverse(o=>{if(o.material&&o.material.isMeshPhongMaterial&&o.material.color.getHex()===orig[k])set.add(o.material)});
 paintM[k]=[...set];
}
const apply=()=>{for(const k in names){
 const u=up[k];SPEC[k].max=base[k].max*(1+.12*u.lv);SPEC[k].acc=base[k].acc*(1+.2*u.lv);
 paintM[k].forEach(m=>m.color.setHex(colors[u.col]??orig[k]))}};
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(up))}catch(e){}persist();apply();draw();updateMission()};
function spend(n){if(cash<n){$('shopMsg').textContent='₹'+(n-cash)+' aur chahiye. Mission ya taxi se kamao.';return false}cash-=n;return true}

const shop=document.createElement('div');shop.className='screen hide';document.body.appendChild(shop);
const btn=(text,fn,parent)=>{const b=document.createElement('button');b.textContent=text;b.onclick=fn;parent.appendChild(b);return b};
let sel='car',from='menu';
function draw(msg){
 const u=up[sel],price=[500,1000,2000][u.lv],next=(u.col+1)%colors.length,free=u.own.includes(next);
 shop.innerHTML='<h2>Upgrade shop</h2><p>₹ '+cash+'</p><p id="shopMsg"></p>';
 btn('Gaadi: '+names[sel],()=>{const a=Object.keys(names);sel=a[(a.indexOf(sel)+1)%a.length];draw()},shop);
 btn(price?'Speed level '+(u.lv+1)+' kharido · ₹'+price:'Speed full (level 3)',()=>{if(price&&spend(price)){u.lv++;keep()}},shop);
 btn('Agla rang'+(free?'':' · ₹300'),()=>{if(free||spend(300)){if(!free)u.own.push(next);u.col=next;keep()}},shop);
 btn('Back',()=>show(from),shop);
}
const s0=show;
show=s=>{s0(s);shop.classList.toggle('hide',s!=='shop')};
for(const id of['menu','pause'])btn('Upgrade shop',()=>{from=state;draw();show('shop')},$(id));

const taxi=btn('Taxi',startJob,$('hud'));taxi.id='taxiBtn';
const css=document.createElement('style');
css.textContent='#taxiBtn{position:fixed;right:8px;top:180px;width:80px;height:40px;z-index:6;font-size:13px}@media(orientation:landscape){#taxiBtn{right:150px;top:8px;height:48px}}';
document.head.appendChild(css);
apply();updateMission();
})();
