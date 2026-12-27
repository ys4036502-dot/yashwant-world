'use strict';
const $=id=>document.getElementById(id),T=THREE,R=Math.random,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const SAVE='yashwantWorld1';
let save={};try{save=JSON.parse(localStorage.getItem(SAVE))||{}}catch(e){}
const cfg=Object.assign({sound:true,vol:50,gfx:1},save.cfg);
let renderer;
try{renderer=new T.WebGLRenderer({canvas:$('game'),antialias:true,powerPreference:'high-performance'})}
catch(e){$('loading').textContent='WebGL is not available on this browser.';throw e}
const scene=new T.Scene(),camera=new T.PerspectiveCamera(65,1,.5,700);
scene.fog=new T.Fog(0x87bdf0,80,420);scene.background=new T.Color(0x87bdf0);
const hemi=new T.HemisphereLight(0xcfe6ff,0x556040,.7),sun=new T.DirectionalLight(0xfff0d0,.9);
Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60,far:250});sun.shadow.mapSize.set(1024,1024);
scene.add(hemi,sun,sun.target);

const mats={};
const mat=c=>mats[c]||(mats[c]=new T.MeshLambertMaterial({color:c}));
const gloss=c=>new T.MeshPhongMaterial({color:c,shininess:90,specular:0x999999});
const boxG=new T.BoxGeometry(1,1,1);
function box(w,h,d,c,x,y,z,p=scene){const m=new T.Mesh(boxG,typeof c=='object'?c:mat(c));m.scale.set(w,h,d);m.position.set(x,y,z);m.receiveShadow=true;m.castShadow=h>.4;p.add(m);return m}
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));return new T.CanvasTexture(c)}

/* ---------- city ---------- */
const colliders=[],solid=(x,z,w,d)=>colliders.push({x,z,hw:w/2,hd:d/2});
const roads=[-240,-160,-80,0,80,160,240];
box(600,1,600,0x4f7a45,0,-.55,0);
const asphalt=canvasTex(64,64,g=>{g.fillStyle='#3a3d44';g.fillRect(0,0,64,64);for(let i=0;i<500;i++){g.fillStyle=R()<.5?'#33363c':'#43464e';g.fillRect(R()*64,R()*64,2,2)}});
asphalt.wrapS=asphalt.wrapT=T.RepeatWrapping;asphalt.repeat.set(2,70);
const roadM=new T.MeshPhongMaterial({map:asphalt,shininess:18});
const dashes=[];
for(const r of roads){
 box(14,.1,494,roadM,r,-.01,0);
 const h=box(14,.1,494,roadM,0,-.02,r);h.rotation.y=Math.PI/2;
 for(let p=-236;p<240;p+=8)if(!roads.some(q=>Math.abs(q-p)<10))dashes.push([r,p,.3,3],[p,r,3,.3]);
}
function instanced(geo,m,list,fn){const im=new T.InstancedMesh(geo,m,list.length),o=new T.Object3D();list.forEach((v,i)=>{o.position.set(0,0,0);o.scale.set(1,1,1);fn(o,v);o.updateMatrix();im.setMatrixAt(i,o.matrix)});scene.add(im);return im}
instanced(boxG,mat(0xffd966),dashes,(o,v)=>{o.position.set(v[0],.05,v[1]);o.scale.set(v[2],.02,v[3])});

const winTex=lit=>canvasTex(64,64,g=>{g.fillStyle=lit?'#000':'#fff';g.fillRect(0,0,64,64);for(let y=6;y<64;y+=16)for(let x=6;x<64;x+=16){g.fillStyle=lit?(R()<.6?'#ffd27a':'#000'):'#47688c';g.fillRect(x,y,9,10)}});
const dayT=winTex(false),litT=winTex(true);
const bMats=[0xc9d2dc,0x9fb6c9,0xd8b59a,0xb8c4a8,0xd99a8b].map(c=>new T.MeshPhongMaterial({color:c,map:dayT,emissiveMap:litT,emissive:0xffffff,shininess:50}));
function building(x,z,w,h,d,label){
 const g=new T.BoxGeometry(w,h,d),uv=g.attributes.uv;
 for(let i=0;i<uv.count;i++){const f=i/4|0;uv.setXY(i,uv.getX(i)*(f<2?d:w)/10,f==2||f==3?0:uv.getY(i)*h/10)}
 [dayT,litT].forEach(t=>t.wrapS=t.wrapT=T.RepeatWrapping);
 const m=new T.Mesh(g,bMats[R()*bMats.length|0]);m.position.set(x,h/2,z);m.castShadow=m.receiveShadow=true;scene.add(m);
 box(w*.5,1.5,d*.5,0x59606b,x,h+.75,z);solid(x,z,w,d);
 if(label)sign(label,x,4,z-d/2-.3);
}
function sign(text,x,y,z){
 const t=canvasTex(256,64,g=>{g.fillStyle='#14704a';g.fillRect(0,0,256,64);g.fillStyle='#fff';g.font='bold 28px sans-serif';g.textAlign='center';g.fillText(text,128,42,244)});
 const m=new T.Mesh(new T.PlaneGeometry(10,2.5),new T.MeshBasicMaterial({map:t,side:T.DoubleSide}));m.position.set(x,y,z);m.rotation.y=Math.PI;scene.add(m);
}
const trees=[],places=[];
const place=(name,x,z)=>{places.push({name,x,z});sign(name,x+10,5,z);box(.3,4,.3,0x777777,x+10,2,z)};
for(let i=0;i<6;i++)for(let j=0;j<6;j++){
 const x=-200+i*80,z=-200+j*80,key=i+','+j;
 box(66,.12,66,0x9a9ea6,x,0,z);
 if(key=='2,3'||key=='4,1'){
  box(58,.14,58,0x5da04a,x,.02,z);box(6,.15,58,0xd8c38f,x,.04,z);
  const water=box(14,.2,14,gloss(0x2e8fc9),x+17,.06,z+17);water.castShadow=false;
  for(let n=0;n<24;n++){const a=x-27+R()*20+(n%2)*34,b=z-27+R()*36;trees.push([a,b])}
  place(key=='2,3'?'Central Park':'Rose Garden',x-10,z-31);
 }else if(key=='3,2'){
  box(30,1,20,0xd9365e,x,7,z);for(const a of[-12,12]){box(1,7,1,0xeeeeee,x+a,3.5,z);solid(x+a,z,1,1)}
  for(const a of[-5,5]){box(1.5,2.4,1,0xffc531,x+a,1.2,z);solid(x+a,z,1.5,1)}
  building(x,z+22,30,7,10,'SHOP');place('Petrol Station',x-10,z-31);
 }else if(i==0||i==5){
  for(const a of[-18,0,18])for(const b of[-17,17]){
   building(x+a,z+b,10,5+(R()*3|0)*3,10);
   trees.push([x+a+7,z+b])}
 }else if(j==0||j==5){
  for(const a of[-18,0,18])for(const b of[-18,18])building(x+a,z+b,14,8,14,b<0?['CAFE','BOOKS','MUSIC','BAZAAR'][R()*4|0]:'');
 }else{
  for(const a of[-16,16])for(const b of[-16,16])building(x+a,z+b,18+R()*6,18+R()*(i>1&&i<4?60:30),18+R()*6);
 }
}
place('Yashwant Tower',-40,10);place('Flyover',60,-55);place('North Highway',20,229);
instanced(new T.CylinderGeometry(.3,.4,3,6),mat(0x6b4a2b),trees,(o,v)=>o.position.set(v[0],1.5,v[1]));
instanced(new T.IcosahedronGeometry(2.2,0),mat(0x2f7d3a),trees,(o,v)=>o.position.set(v[0],4.2,v[1])).castShadow=true;
trees.forEach(v=>solid(v[0],v[1],.8,.8));
const lamps=[];for(const r of roads)for(let p=-220;p<=220;p+=40)if(!roads.includes(p))lamps.push([r+8,p],[p,r-8]);
instanced(new T.CylinderGeometry(.12,.18,6,5),mat(0x444a55),lamps,(o,v)=>o.position.set(v[0],3,v[1]));
const bulbM=new T.MeshBasicMaterial({color:0x777777});
instanced(new T.SphereGeometry(.45,6,4),bulbM,lamps,(o,v)=>o.position.set(v[0],6.1,v[1]));
const lightM=new T.MeshBasicMaterial({color:0x22dd55});
for(const x of roads)for(const z of roads){box(.25,5,.25,0x333333,x+8,2.5,z+8);box(.7,1.4,.7,lightM,x+8,5.4,z+8)}
/* flyover on road x=80, from z=-40 to 160 */
const deck=(x,z)=>{const d=z+40;return Math.abs(x-80)<4.6&&d>0&&d<200?7*Math.min(1,d/40,(200-d)/40):0};
for(let d=0;d<200;d+=5){
 const a=deck(80,-40+d+.01),b=deck(80,-40+d+4.99),y=(a+b)/2,tilt=-Math.atan2(b-a,5);
 for(const[w,h,x,up,c]of[[9.2,.4,80,-.2,0x55585f],[.3,1,75.5,.4,0xffc531],[.3,1,84.5,.4,0xffc531]])box(w,h,5.1,c,x,y+up,-37.5+d).rotation.x=tilt;
}
for(const z of[15,40,65,95,120])for(const x of[74.9,85.1]){box(.8,7,.8,0x8b9099,x,3.5,z);solid(x,z,.8,.8)}
const clouds=new T.Group(),cloudM=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.75,fog:false});
for(let n=0;n<18;n++){const c=new T.Mesh(new T.SphereGeometry(12,7,5),cloudM);c.scale.set(1+R()*2,.35,1);c.position.set(R()*600-300,110+R()*40,R()*600-300);clouds.add(c)}
scene.add(clouds);

/* ---------- vehicles & player ---------- */
const SPEC={car:{max:32,acc:14,turn:1.9,r:1.7,cam:9},bike:{max:40,acc:21,turn:2.7,r:.9,cam:7},truck:{max:21,acc:7,turn:1.15,r:2.4,cam:14},bus:{max:24,acc:8,turn:1.05,r:2.7,cam:16}};
const wheelG=new T.CylinderGeometry(.5,.5,.4,12);wheelG.rotateZ(Math.PI/2);
function wheel(g,x,z,s=1){const w=new T.Mesh(wheelG,mat(0x15161a));w.position.set(x,.5*s,z);w.scale.set(1,s,s);g.add(w);g.userData.w.push(w)}
function makeVehicle(type,color){
 const g=new T.Group(),p=gloss(color),glass=gloss(0x1d2b3d);g.userData.w=[];
 if(type=='car'){box(2.2,.7,4.4,p,0,.85,0,g);box(1.9,.7,2.2,glass,0,1.5,-.3,g);box(1.95,.12,1.6,p,0,1.9,-.4,g);for(const x of[-1.1,1.1])for(const z of[-1.4,1.4])wheel(g,x,z)}
 else if(type=='bike'){box(.5,.5,1.6,p,0,.9,0,g);box(.4,.2,.8,0x222222,0,1.22,-.4,g);box(1.1,.1,.1,0x999999,0,1.45,.7,g);box(.15,.9,.15,0x999999,0,1,.85,g);wheel(g,0,1,1.1);wheel(g,0,-1,1.1)}
 else if(type=='bus'){box(3,2.8,8.5,p,0,2,0,g);box(2.85,1.05,8.1,glass,0,2.75,-.05,g);box(3.05,.35,8.55,0xffc531,0,3.35,0,g);for(const x of[-1.52,1.52])for(const z of[-2.8,0,2.8])wheel(g,x,z,1.25)}
 else{box(2.8,2.2,2,p,0,1.9,2.3,g);box(2.6,.9,.1,glass,0,2.4,3.33,g);box(3,2.6,4.8,0xdde1e6,0,2.2,-1.3,g);box(2.4,.4,7,0x333333,0,.9,0,g);for(const x of[-1.4,1.4])for(const z of[-2.8,-1.2,2.4])wheel(g,x,z,1.2)}
 // Vehicle details: bumpers, grille, mirrors, window frames, wheel hubs and lamps.
 const wheelHub=gloss(0x9aa3ad),rubber=gloss(0x15171b),chrome=gloss(0x89939c);
 if(type!=='bike'){
  const width=type==='car'?2.2:type==='truck'?3:3;
  const length=type==='car'?4.4:type==='truck'?8.5:8.5;
  box(width*.94,.18,.18,chrome,0,.48,length/2-.04,g);
  box(width*.94,.18,.18,chrome,0,.48,-length/2+.04,g);
  box(width*.72,.28,.06,gloss(0x20252c),0,.92,length/2+.015,g);
  for(const x of[-width*.34,width*.34]){
   box(.32,.18,.07,new T.MeshBasicMaterial({color:0xfff2bf}),x,1.05,length/2+.02,g);
   box(.30,.17,.07,new T.MeshBasicMaterial({color:0xff3030}),x,1.02,-length/2-.02,g);
   box(.18,.16,.32,chrome,x*1.18,1.45,0,g);
  }
  for(const w of g.userData.w){
   const hub=new T.Mesh(new T.CylinderGeometry(.19,.19,.43,12),wheelHub);
   hub.rotation.z=Math.PI/2;hub.position.copy(w.position);hub.scale.set(1,.42,.42);g.add(hub);
  }
  if(type==='car'){
   for(const x of[-.98,.98])for(const z of[-.25,.75])box(.035,.48,.85,chrome,x,1.48,z,g);
   box(.07,.22,.32,glass,-1.12,1.48,.15,g);box(.07,.22,.32,glass,1.12,1.48,.15,g);
  }else{
   for(const x of[-1.53,1.53])for(const z of[-2.4,0,2.4])box(.05,.72,.06,chrome,x,2.7,z,g);
  }
 }else{
  // motorcycle tank, fork, handlebar, headlamp, exhaust and seat details
  ell(g,0,1.30,-.05,.34,.30,.48,p);
  box(.52,.16,.78,gloss(0x22252b),0,1.18,-.60,g);
  box(1.0,.08,.10,chrome,0,1.55,.78,g);
  box(.18,.42,.18,chrome,0,1.20,.93,g);
  const lamp=new T.Mesh(new T.SphereGeometry(.20,12,10),new T.MeshBasicMaterial({color:0xfff1bf}));
  lamp.position.set(0,1.35,1.03);g.add(lamp);
  const exhaust=new T.Mesh(new T.CylinderGeometry(.08,.11,1.0,10),chrome);exhaust.rotation.x=Math.PI/2;exhaust.position.set(.34,.55,-.25);g.add(exhaust);
  for(const w of g.userData.w){const hub=new T.Mesh(new T.CylinderGeometry(.23,.23,.45,12),wheelHub);hub.rotation.z=Math.PI/2;hub.position.copy(w.position);hub.scale.set(1,.35,.35);g.add(hub)}
 }
 const rear=type=='bus'?-4.25:type=='truck'?-3.75:type=='car'?-2.22:-.85,front=type=='bus'?4.25:type=='truck'?3.34:type=='car'?2.22:.95;
 box(.5,.2,.05,new T.MeshBasicMaterial({color:0xff3030}),0,1,rear,g);box(.5,.2,.05,new T.MeshBasicMaterial({color:0xfff6c0}),0,1,front,g);
 scene.add(g);return{type,g,x:0,y:0,z:0,h:0,v:0,s:SPEC[type]};
}
const fleet={car:makeVehicle('car',0xd9365e),bike:makeVehicle('bike',0xffc531),truck:makeVehicle('truck',0x2f6fe0),bus:makeVehicle('bus',0x168b70)};
// More detailed third-person human avatar with articulated limbs and clothing.
const skin=gloss(0xb87952),shirt=gloss(0x246b83),pants=gloss(0x202a3a),shoe=gloss(0x15191f),hair=gloss(0x171719);
function ell(parent,x,y,z,sx,sy,sz,material){const m=new T.Mesh(new T.SphereGeometry(1,18,14),material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;parent.add(m);return m}
function limb(parent,x,y,z,length,r,material){const g=new T.Group();g.position.set(x,y,z);const m=new T.Mesh(new T.CylinderGeometry(r*.78,r,length,14),material);m.position.y=-length/2;m.castShadow=true;g.add(m);ell(g,0,-length,0,r,r,r,material);parent.add(g);return g}
function makeHuman(topColor=0x246b83,bottomColor=0x202a3a,skinColor=0xb87952){
 const g=new T.Group(),top=gloss(topColor),bottom=gloss(bottomColor),flesh=gloss(skinColor),dark=gloss(0x171719),shoeM=gloss(0x11151b),moving=[];
 // torso, hips and neck
 ell(g,0,1.48,0,.34,.48,.22,top);ell(g,0,1.12,0,.25,.20,.17,bottom);
 const neck=new T.Mesh(new T.CylinderGeometry(.085,.10,.18,12),flesh);neck.position.y=1.91;g.add(neck);
 // head, ears, nose, eyes, brows and hair
 ell(g,0,2.17,0,.205,.265,.19,flesh);
 ell(g,-.205,2.17,0,.045,.07,.045,flesh);ell(g,.205,2.17,0,.045,.07,.045,flesh);
 ell(g,0,2.25,.177,.035,.045,.035,flesh);
 for(const x of[-.073,.073]){ell(g,x,2.22,.174,.022,.022,.014,dark);ell(g,x,2.27,.18,.035,.012,.012,dark)}
 ell(g,0,2.39,-.018,.215,.105,.195,dark);
 // hair back and side locks
 ell(g,0,2.20,-.145,.20,.22,.06,dark);
 // arms with shoulder, upper arm and forearm
 for(const x of[-.39,.39]){
  const arm=new T.Group();arm.position.set(x,1.78,0);
  ell(arm,0,0,0,.13,.14,.13,top);
  const upper=limb(arm,0,-.04,0,.34,.085,flesh);
  const elbow=ell(arm,0,-.37,0,.085,.085,.085,flesh);
  const lower=limb(arm,0,-.40,0,.31,.067,flesh);
  ell(arm,0,-.73,.015,.075,.105,.065,flesh);
  g.add(arm);moving.push(arm);
 }
 // legs with knees and shoes
 for(const x of[-.16,.16]){
  const leg=new T.Group();leg.position.set(x,1.02,0);
  ell(leg,0,-.03,0,.14,.16,.15,bottom);
  limb(leg,0,-.12,0,.34,.105,bottom);
  ell(leg,0,-.47,0,.105,.105,.105,bottom);
  const shin=limb(leg,0,-.49,0,.37,.078,bottom);
  const foot=ell(leg,0,-.87,.08,.12,.075,.22,shoeM);
  g.add(leg);moving.push(leg);
 }
 g.userData.limbs=moving;
 return g;
}
const man=makeHuman(0x246b83,0x202a3a,0xb87952),limbs=man.userData.limbs;
scene.add(man);
const me={x:3.5,y:0,z:-20,h:0,v:0,r:.5,walk:0};
let driving=null,current=fleet[save.type]?save.type:'car';
function park(o,x,z,h){Object.assign(o,{x,z,h,v:0,y:0})}
park(fleet.car,3.5,-12,0);park(fleet.bike,-4,-26,0);park(fleet.truck,3.5,-38,0);park(fleet.bus,-4,-48,0);
if(save.pos){me.x=save.pos[0];me.z=save.pos[1];park(fleet[current],me.x+4,me.z,0)}
const traffic=[];
for(let i=0;i<14;i++){const c=makeVehicle(i%5?'car':'truck',[0xffffff,0x2bb3a3,0xf08a24,0x7b5cd6,0x333a46][i%5]);Object.assign(c,{axis:i%2,road:[-160,-80,0,160][i/2%4|0],dir:i%4<2?1:-1,p:R()*480-240});traffic.push(c)}


// Ambient pedestrians: small groups walking on sidewalks and around park paths.
const pedestrians=[];
for(let i=0;i<16;i++){
 const palette=[0x355c7d,0x8b4a62,0x65734b,0xb17a3a,0x4c596d,0x8c8c8c];
 const npc=makeHuman(palette[i%palette.length],i%2?0x30343d:0x202a3a,[0xb87952,0x8d5b3d,0xd19a72][i%3]);
 scene.add(npc);
 const axis=i%2,road=[-200,-120,-40,40,120,200][i%6],dir=i%3===0?-1:1;
 const pos=-210+(i*29)%420;
 pedestrians.push({g:npc,x:axis?pos:road+10,z:axis?road+10:pos,axis,road,dir,walk:i*.7,speed:1.0+(i%4)*.25});
}
/* ---------- input ---------- */
const key={};
document.querySelectorAll('[data-k]').forEach(b=>{
 const set=v=>{key[b.dataset.k]=v;b.classList.toggle('on',v)};
 b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);set(true)});
 for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>set(false));
});
const KB={ArrowUp:'gas',KeyW:'gas',ArrowDown:'rev',KeyS:'rev',Space:'brake',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',KeyQ:'camL',KeyE:'camR'};
addEventListener('keydown',e=>{if(KB[e.code])key[KB[e.code]]=true;if(e.code=='KeyF'&&state=='play')useVehicle()});
addEventListener('keyup',e=>{if(KB[e.code])key[KB[e.code]]=false});
addEventListener('contextmenu',e=>e.preventDefault());
let camYaw=0,drag=null;
$('game').addEventListener('pointerdown',e=>drag={id:e.pointerId,x:e.clientX});
addEventListener('pointermove',e=>{if(drag&&e.pointerId==drag.id){camYaw-=(e.clientX-drag.x)*.008;drag.x=e.clientX}});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(drag&&e.pointerId==drag.id)drag=null});

let toastT=0;function toast(s){$('toast').textContent=s;toastT=3}
function labels(){$('use').textContent=driving?'Exit':'Enter';$('gas').textContent=driving?'Accelerate':'Walk';$('brk').textContent=driving?'Brake':'Run';$('snd').textContent='Sound: '+(cfg.sound?'On':'Off');$('gfx').textContent='Graphics: '+['Low','Medium','High'][cfg.gfx];$('vol').value=cfg.vol}
function useVehicle(){
 if(driving){
  if(Math.abs(driving.v)>3)return toast('Slow down to get out');
  if(driving.y>.5)return toast('Drive off the flyover first');
  const o=driving.s.r+1;me.x=driving.x+Math.cos(driving.h)*o;me.z=driving.z-Math.sin(driving.h)*o;me.h=driving.h;driving.v=0;driving=null;collide(me);
 }else{
  const v=Object.values(fleet).find(v=>Math.hypot(v.x-me.x,v.z-me.z)<v.s.r+3);
  if(!v)return toast('Walk closer to a vehicle');
  driving=v;current=v.type;
 }
 camYaw=0;labels();persist();
}
$('use').addEventListener('pointerdown',e=>{e.preventDefault();useVehicle()});
function choose(type){
 const old=driving||me,x=old.x,z=old.z,h=old.h;
 if(driving)park(driving,x-7*Math.cos(h),z+7*Math.sin(h),h);
 current=type;driving=fleet[type];park(driving,x,z,h);collide(driving);camYaw=0;labels();persist();show('play');
}
let cash=save.cash||0,missionIndex=save.missionIndex||0,weather=save.weather||'clear';
function persist(){const o=driving||me;try{localStorage.setItem(SAVE,JSON.stringify({cfg,type:current,pos:[o.x,o.z],time:clock,found,cash,missionIndex,weather}))}catch(e){}}
function updateMission(){const target=places[missionIndex%places.length];$('missionText').textContent='Reach '+target.name+' · '+Math.round(Math.hypot((driving||me).x-target.x,(driving||me).z-target.z))+' m';$('cash').textContent='₹ '+cash}

/* ---------- menus, sound, quality ---------- */
let state='menu',back='menu',audio,osc,gain;
function show(s){
 state=s;for(const id of['menu','garage','settings','pause'])$(id).classList.toggle('hide',id!=s);
 $('hud').classList.toggle('hide',s!='play');for(const k in key)key[k]=false;drag=null;
 if(gain)gain.gain.value=0;
}
function startAudio(){
 if(!audio)try{audio=new(window.AudioContext||window.webkitAudioContext)();osc=audio.createOscillator();gain=audio.createGain();osc.type='sawtooth';gain.gain.value=0;const f=audio.createBiquadFilter();f.frequency.value=500;osc.connect(f);f.connect(gain);gain.connect(audio.destination);osc.start()}catch(e){}
 if(audio)audio.resume();
}
function quality(){
 renderer.setPixelRatio([.7,1,Math.min(devicePixelRatio,2)][cfg.gfx]);
 renderer.shadowMap.enabled=true;sun.castShadow=cfg.gfx==2;clouds.visible=cfg.gfx>0;
 camera.far=[260,450,700][cfg.gfx];scene.fog.far=camera.far-30;resize();
}
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
addEventListener('resize',resize);
document.querySelectorAll('[data-a],[data-v]').forEach(b=>b.addEventListener('click',()=>{
 startAudio();const a=b.dataset.a;
 if(b.dataset.v)return choose(b.dataset.v);
 if(a=='play'||a=='resume'){show('play');}
 else if(a=='pause'){persist();show('pause')}
 else if(a=='garage'||a=='settings'){back=state;show(a)}
 else if(a=='back')show(back);
 else if(a=='menu')show('menu');
 else{if(a=='sound')cfg.sound=!cfg.sound;else if(a=='weather'){weather=weather=='clear'?'fog':weather=='fog'?'rain':'clear';scene.fog.near=weather=='fog'?12:80;scene.fog.far=weather=='fog'?125:([260,450,700][cfg.gfx]-30);scene.background.set(weather=='fog'?0x9aa6b2:weather=='rain'?0x536477:0x87bdf0);toast('Weather: '+weather.toUpperCase())}else{cfg.gfx=(cfg.gfx+1)%3;quality()}labels();persist()}
}));
$('vol').addEventListener('input',e=>{cfg.vol=+e.target.value;persist()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){persist();if(state=='play')show('pause');if(audio)audio.suspend();}else if(audio)audio.resume()});

/* ---------- simulation ---------- */
function collide(o){
 const r=o.s?o.s.r:o.r;let hit=false;
 if(o.y<3)for(const c of colliders){
  const dx=o.x-c.x,dz=o.z-c.z,px=c.hw+r-Math.abs(dx),pz=c.hd+r-Math.abs(dz);
  if(px>0&&pz>0){hit=true;if(px<pz)o.x+=dx<0?-px:px;else o.z+=dz<0?-pz:pz}
 }
 o.x=clamp(o.x,-250,250);o.z=clamp(o.z,-250,250);return hit;
}
function update(dt){
 const turn=(key.left?1:0)-(key.right?1:0);
 camYaw+=((key.camL?1:0)-(key.camR?1:0))*dt*2;
 if(driving){
  const d=driving,s=d.s;
  if(key.brake)d.v-=Math.sign(d.v)*Math.min(Math.abs(d.v),30*dt);
  else if(key.gas)d.v+=(d.v<0?30:s.acc*(1-d.v/s.max))*dt;
  else if(key.rev)d.v-=(d.v>0?30:s.acc*.6)*dt;
  else d.v-=d.v*.5*dt;
  d.v=clamp(d.v,-s.max*.3,s.max);
  d.h+=turn*s.turn*dt*clamp(d.v/8,-1,1)*(1-.45*Math.abs(d.v)/s.max);
  d.x+=Math.sin(d.h)*d.v*dt;d.z+=Math.cos(d.h)*d.v*dt;
  if(d.y>1&&deck(80,d.z)>1)d.x=clamp(d.x,76.6,83.4);
  if(collide(d))d.v*=.6;
  for(const o of[...traffic,...Object.values(fleet)]){
   if(o==d||Math.abs(o.y-d.y)>2)continue;
   const dx=d.x-o.x,dz=d.z-o.z,l=Math.hypot(dx,dz),min=d.s.r+o.s.r;
   if(l<min&&l>0){d.x+=dx/l*(min-l);d.z+=dz/l*(min-l);d.v*=.8}
  }
  const h=deck(d.x,d.z);
  if(h&&Math.abs(h-d.y)<1.3)d.y=h;else d.y=Math.max(0,d.y-12*dt);
  d.g.userData.w.forEach(w=>w.rotation.x+=d.v*dt*2);
  d.g.rotation.z=d.type=='bike'?-turn*d.v/s.max*.45:0;
 }else{
  me.h+=turn*2.8*dt;
  const direction=key.gas?1:key.rev?-.6:key.brake?1:0;const sp=direction*(key.brake?10.5:4.2);
  me.x+=Math.sin(me.h)*sp*dt;me.z+=Math.cos(me.h)*sp*dt;collide(me);
  for(const o of[...traffic,...Object.values(fleet)]){
   if(o.y>2)continue;
   const dx=me.x-o.x,dz=me.z-o.z,l=Math.hypot(dx,dz),min=o.s.r;
   if(l<min&&l>0){me.x=o.x+dx/l*min;me.z=o.z+dz/l*min}
  }
  me.walk+=Math.abs(sp)*dt*2.4;const a=sp?Math.sin(me.walk)*.72:0;
  limbs.forEach((l,i)=>{l.rotation.x=(i%2===0?a:-a)*(key.brake?1.35:1);l.rotation.z=(i<2?-.04:.02)});
 }
 const p=driving||me;
 for(const c of traffic){
  const x=c.axis?c.p:c.road-c.dir*3.5,z=c.axis?c.road+c.dir*3.5:c.p;
  const ahead=((c.axis?p.x-x:p.z-z))*c.dir,side=Math.abs(c.axis?p.z-z:p.x-x);
  if(!(ahead>0&&ahead<9&&side<3))c.p+=c.dir*11*dt;
  if(Math.abs(c.p)>244)c.p=-244*c.dir;
  c.x=c.axis?c.p:c.road-c.dir*3.5;c.z=c.axis?c.road+c.dir*3.5:c.p;c.h=(c.axis?Math.PI/2:0)+(c.dir<0?Math.PI:0);
  c.g.position.set(c.x,0,c.z);c.g.rotation.y=c.h;
 }
 for(const npc of pedestrians){
  npc.walk+=dt*npc.speed*3.2;
  if(npc.axis)npc.x+=npc.dir*npc.speed*dt;else npc.z+=npc.dir*npc.speed*dt;
  const pos=npc.axis?npc.x:npc.z;
  if(pos>225){npc.dir=-1;npc.g.rotation.y=npc.axis?Math.PI/2:Math.PI}
  if(pos< -225){npc.dir=1;npc.g.rotation.y=npc.axis?-Math.PI/2:0}
  const swing=Math.sin(npc.walk)*.55;
  npc.g.userData.limbs.forEach((l,i)=>{l.rotation.x=(i%2===0?swing:-swing);});
  npc.g.position.set(npc.x,0,npc.z);
  if(npc.axis)npc.g.rotation.y=npc.dir>0?Math.PI/2:-Math.PI/2;
  else npc.g.rotation.y=npc.dir>0?0:Math.PI;
 }
 for(const v of Object.values(fleet)){v.g.position.set(v.x,v.y,v.z);v.g.rotation.y=v.h}
 man.visible=!driving;man.position.set(me.x,0,me.z);man.rotation.y=me.h;
 for(const q of places)if(!found.includes(q.name)&&Math.hypot(p.x-q.x,p.z-q.z)<18){found.push(q.name);toast('Discovered: '+q.name+' ('+found.length+'/'+places.length+')');persist()}
 const target=places[missionIndex%places.length];if(Math.hypot(p.x-target.x,p.z-target.z)<15){cash+=250;missionIndex++;toast('MISSION COMPLETE! +₹250');persist()}updateMission();
}
const camPos=new T.Vector3();
function follow(dt){
 const p=driving||me,a=p.h+camYaw;let d=driving?driving.s.cam*1.25:8.0;
 const blocked=k=>colliders.some(c=>c.hw>2&&Math.abs(p.x-Math.sin(a)*k-c.x)<c.hw+.5&&Math.abs(p.z-Math.cos(a)*k-c.z)<c.hd+.5);
 while(d>2.5&&blocked(d))d-=.8;
 camPos.set(p.x-Math.sin(a)*d,p.y+(driving?2.8:2.8)+d*(driving?.28:.18),p.z-Math.cos(a)*d);
 camera.position.lerp(camPos,1-Math.exp(-8*dt));camera.lookAt(p.x,p.y+(driving?1.8:1.45),p.z);
}
let clock=save.time??.3,found=save.found||[];
const DAY=new T.Color(0x87bdf0),NIGHT=new T.Color(0x0b1230),DUSK=new T.Color(0xf29a6b);
function sky(dt){
 clock=(clock+dt/240)%1;
 const e=Math.sin((clock-.25)*Math.PI*2),day=clamp(e*2+.5,0,1),p=driving||me;
 scene.background.copy(NIGHT).lerp(DAY,day).lerp(DUSK,Math.max(0,1-Math.abs(e)*4)*.6);scene.fog.color.copy(scene.background);
 hemi.intensity=.3+.45*day;sun.intensity=.08+.85*day;
 sun.position.set(p.x+Math.cos(clock*6.28)*60,30+Math.max(0,e)*70,p.z+40);sun.target.position.set(p.x,0,p.z);
 bMats.forEach(m=>m.emissive.setScalar(1-day));bulbM.color.set(day<.5?0xffe39a:0x777777);cloudM.opacity=.15+.6*day;
 clouds.position.x=Math.sin(performance.now()/60000)*100;
 lightM.color.set(['#22dd55','#ffbb22','#ee3333'][[0,0,0,1,2,2,2][(performance.now()/1000|0)%7]]);
}
const mg=$('map').getContext('2d');
function minimap(){
 const p=driving||me,S=.6,X=x=>60-(x-p.x)*S,Y=z=>60-(z-p.z)*S;
 mg.fillStyle='#24402c';mg.fillRect(0,0,120,120);mg.fillStyle='#8a909c';
 for(const r of roads){mg.fillRect(X(r)-4,Y(247),8,494*S);mg.fillRect(X(247),Y(r)-4,494*S,8)}
 const dot=(x,z,c,r=3)=>{mg.fillStyle=c;mg.beginPath();mg.arc(X(x),Y(z),r,0,7);mg.fill()};
 places.forEach(q=>dot(q.x,q.z,found.includes(q.name)?'#3ee07a':'#ffc531'));
 Object.values(fleet).forEach(v=>dot(v.x,v.z,'#4aa8ff'));
 mg.save();mg.translate(60,60);mg.rotate(-p.h);mg.fillStyle='#fff';mg.beginPath();mg.moveTo(0,-8);mg.lineTo(5,6);mg.lineTo(-5,6);mg.fill();mg.restore();
}
let last=performance.now(),frame=0,saveT=0;
function loop(now){
 requestAnimationFrame(loop);
 const dt=Math.min(.05,(now-last)/1000);last=now;
 if(state=='play'){
  update(dt);sky(dt);
  if(frame++%4==0){minimap();$('speed').textContent=Math.round(Math.abs(driving?driving.v:0)*3.6);$('where').textContent=(driving?driving.type:'on foot')+' · '+(clock>.25&&clock<.75?'day':'night')+' · '+weather}
  if(toastT>0&&(toastT-=dt)<=0)$('toast').textContent='';
  if((saveT+=dt)>10){saveT=0;persist()}
  if(audio){gain.gain.value=cfg.sound&&driving?cfg.vol/100*.08:0;osc.frequency.value=45+Math.abs(driving?driving.v:0)*4}
 }else{update(0);sky(0)}
 follow(dt);renderer.render(scene,camera);
}
quality();labels();updateMission();update(0);camera.position.set(0,20,-50);
$('loading').classList.add('hide');show('menu');requestAnimationFrame(loop);
