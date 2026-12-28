'use strict';
const $=id=>document.getElementById(id);
if(!window.THREE){$('loading').textContent='Game library could not load. Check your internet connection and refresh.';throw new Error('Three.js library unavailable');}
const T=THREE,R=Math.random,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const SAVE='yashwantWorld1';
let save={};try{save=JSON.parse(localStorage.getItem(SAVE))||{}}catch(e){}
const cfg=Object.assign({sound:true,vol:50,gfx:1},save.cfg||{});
cfg.sound=cfg.sound!==false;cfg.vol=clamp(Number(cfg.vol)||50,0,100);cfg.gfx=Math.round(clamp(Number(cfg.gfx)||1,0,2));
if(!Array.isArray(save.found))save.found=[];if(!Number.isFinite(Number(save.cash)))save.cash=0;if(!Number.isFinite(Number(save.missionIndex)))save.missionIndex=0;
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
box(840,1,840,0x4f7a45,60,-.55,80);
const asphalt=canvasTex(64,64,g=>{g.fillStyle='#3a3d44';g.fillRect(0,0,64,64);for(let i=0;i<500;i++){g.fillStyle=R()<.5?'#33363c':'#43464e';g.fillRect(R()*64,R()*64,2,2)}});
asphalt.wrapS=asphalt.wrapT=T.RepeatWrapping;asphalt.repeat.set(2,70);
const roadM=new T.MeshPhongMaterial({map:asphalt,shininess:18});
const dashes=[];
const linkRoads=[[0,267,14,40],[0,287,400,14],[292,0,90,14],[276,160,58,14],[-251.5,160,9,14]];
for(const[x,z,w,d]of linkRoads)box(w,.1,d,0x474d5c,x,-.015,z);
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
place('Grand Hotel',120,-120);place('City Mall',-120,80);place('City Hospital',-160,-80);place('Sports Stadium',160,160);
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
function wheel(g,x,z,s=1){
 const w=new T.Group();w.position.set(x,.5*s,z);
 const tyre=new T.Mesh(wheelG,mat(0x111215));tyre.scale.set(1,s,s);tyre.castShadow=true;w.add(tyre);
 const rim=new T.Mesh(wheelG,gloss(0xc9d1d9));rim.scale.set(1.08,s*.58,s*.58);w.add(rim);
 for(const a of[0,Math.PI/3,-Math.PI/3]){const k=box(.46,.07*s,.5*s,0x333a44,0,0,0,w);k.rotation.x=a}
 g.add(w);g.userData.w.push(w);
}
// side profile ko chaudai mein kheench kar gol body banata hai
function prof(g,pts,width,m){
 const s=new T.Shape();s.moveTo(...pts[0]);pts.slice(1).forEach(q=>s.lineTo(...q));
 const geo=new T.ExtrudeGeometry(s,{depth:width-.2,bevelThickness:.1,bevelSize:.08,bevelSegments:2});
 geo.translate(0,0,-(width-.2)/2);geo.rotateY(-Math.PI/2);
 const mesh=new T.Mesh(geo,m);mesh.castShadow=true;g.add(mesh);return mesh;
}
function makeVehicle(type,color){
 const g=new T.Group(),p=gloss(color),glass=gloss(0x14263d),chrome=gloss(0xaab4be),black=gloss(0x171a20);g.userData.w=[];
 const head=new T.MeshBasicMaterial({color:0xfff2bf}),tail=new T.MeshBasicMaterial({color:0xff2a2a});
 const lamps=(x,y,f,r)=>{for(const s of[-x,x]){box(.4,.18,.1,head,s,y,f,g);box(.4,.18,.1,tail,s,y,r,g)}};
 if(type=='car'){
  prof(g,[[-2.2,.5],[2.2,.5],[2.25,.95],[1.95,1.15],[.9,1.27],[-1.6,1.3],[-2.2,1.2]],2.2,p);
  prof(g,[[-1.6,1.3],[1,1.27],[.3,1.93],[-.9,1.96]],1.9,glass);
  box(1.95,.1,1.25,p,0,2,-.32,g);box(1.96,.66,.1,p,0,1.62,-.35,g);
  for(const x of[-1.18,1.18]){box(.24,.16,.2,p,x,1.4,.75,g);for(const z of[-1.4,1.4])wheel(g,x*.94,z)}
  box(1.3,.25,.08,black,0,.82,2.32,g);box(2,.15,.12,chrome,0,.55,2.3,g);box(2,.15,.12,chrome,0,.55,-2.3,g);
  box(1.7,.08,.35,black,0,1.42,-2.05,g);lamps(.75,1,2.32,-2.32);
 }else if(type=='bike'){
  wheel(g,0,1.05,1.2);wheel(g,0,-1,1.2);
  prof(g,[[-.7,.6],[.55,.6],[.75,1.1],[-.3,1.05]],.42,black);
  ell(g,0,1.3,.15,.3,.27,.55,p);box(.4,.16,.9,black,0,1.22,-.55,g);ell(g,0,1.22,-1.05,.22,.16,.35,p);
  for(const x of[-.22,.22]){const f=box(.09,1.15,.09,chrome,x,1.08,.88,g);f.rotation.x=-.35}
  box(1.05,.07,.07,black,0,1.68,.65,g);ell(g,0,1.45,.86,.2,.2,.16,head);
  box(.14,.14,1.2,chrome,.33,.55,-.45,g);box(.25,.15,.1,tail,0,1.25,-1.4,g);
  const r=new T.Group(),jacket=gloss(0x20252c),jeans=gloss(0x2b4470);
  const bar=(x,y,z,w,h,d,a,m)=>{const b=box(w,h,d,m,x,y,z,r);b.rotation.x=a};
  bar(0,1.85,-.3,.52,.8,.32,.45,jacket);ell(r,0,2.45,-.02,.27,.28,.28,p);box(.4,.14,.08,glass,0,2.47,.24,r);
  for(const x of[-.3,.3]){bar(x,1.82,.28,.13,.13,.85,.3,jacket);bar(x,1.32,-.22,.2,.2,.75,.1,jeans);bar(x,.92,.18,.17,.7,.17,.25,jeans)}
  r.visible=false;g.add(r);g.userData.rider=r;
 }else if(type=='bus'){
  prof(g,[[-4.25,.6],[4.25,.6],[4.25,2.2],[4,3.45],[-4.25,3.45]],3,p);
  box(3.08,.95,7.4,glass,0,2.5,-.2,g);box(2.7,1.2,.15,glass,0,2.5,4.24,g);box(2.9,.25,8,0xffc531,0,1.6,0,g);
  for(const z of[-2.6,-1.2,.2,1.6,3])box(3.12,.95,.1,p,0,2.5,z,g);
  box(1.8,.35,.1,black,0,3.25,4.2,g);box(2,.3,2.5,chrome,0,3.65,-1.5,g);
  for(const x of[-1.45,1.45])for(const z of[-2.8,2.8])wheel(g,x,z,1.25);
  lamps(1,1.05,4.35,-4.35);
 }else{
  prof(g,[[1.35,.8],[3.3,.8],[3.35,2],[2.9,3.1],[1.35,3.15]],2.8,p);
  prof(g,[[2.35,2.1],[3.38,2.1],[2.97,2.95],[2.35,2.95]],2.9,glass);
  box(3,2.5,4.8,0xdde1e6,0,2.35,-1.35,g);for(const z of[-3,-2,-1,0])box(3.08,2.4,.1,chrome,0,2.35,z,g);
  box(2.4,.35,7,black,0,.9,-.1,g);box(2.8,.4,.25,chrome,0,.8,3.4,g);box(1.6,.6,.1,black,0,1.45,3.42,g);
  for(const x of[-1.25,1.25]){box(.16,1.6,.16,chrome,x,3,1.2,g);for(const z of[-2.9,-1.5,2.5])wheel(g,x*1.12,z,1.3)}
  lamps(1.05,1.2,3.45,-3.8);
 }
 scene.add(g);return{type,g,x:0,y:0,z:0,h:0,v:0,s:SPEC[type]};
}
const fleet={car:makeVehicle('car',0xd9365e),bike:makeVehicle('bike',0xffc531),truck:makeVehicle('truck',0x2f6fe0),bus:makeVehicle('bus',0x168b70)};
// More detailed third-person human avatar with articulated limbs and clothing.
const skin=gloss(0xb87952),shirt=gloss(0x246b83),pants=gloss(0x202a3a),shoe=gloss(0x15191f),hair=gloss(0x171719);
function ell(parent,x,y,z,sx,sy,sz,material){const m=new T.Mesh(new T.SphereGeometry(1,18,14),material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;parent.add(m);return m}
function limb(parent,x,y,z,length,r,material){const g=new T.Group();g.position.set(x,y,z);const m=new T.Mesh(new T.CylinderGeometry(r*.78,r,length,14),material);m.position.y=-length/2;m.castShadow=true;g.add(m);ell(g,0,-length,0,r,r,r,material);parent.add(g);return g}
function makeHuman(topColor=0x246b83,bottomColor=0x202a3a,skinColor=0xb87952){
 const g=new T.Group(),top=gloss(topColor),bottom=gloss(bottomColor),flesh=gloss(skinColor),dark=gloss(0x17120f),shoeM=gloss(0xf2f2f2),moving=[];
 const tube=(p,y,len,a,b,m)=>{const c=new T.Mesh(new T.CylinderGeometry(a,b,len,10),m);c.position.y=y;c.castShadow=true;p.add(c);return c};
 tube(g,1.45,.7,.3,.21,top).scale.z=.65;ell(g,0,1.78,0,.34,.13,.2,top);
 tube(g,1.09,.1,.215,.215,dark).scale.z=.7;ell(g,0,1.02,0,.22,.14,.16,bottom);
 tube(g,1.9,.14,.075,.085,flesh);ell(g,0,2.14,0,.19,.23,.19,flesh);
 ell(g,0,2.29,-.03,.215,.13,.215,dark);ell(g,0,2.34,.09,.17,.08,.13,dark);
 for(const x of[-.07,.07]){ell(g,x,2.17,.175,.025,.022,.015,dark);ell(g,x,2.22,.178,.05,.012,.012,dark)}
 ell(g,0,2.11,.19,.03,.045,.035,flesh);box(.09,.018,.02,0x8a3b3b,0,2.03,.175,g);
 for(const x of[-.39,.39]){
  const arm=new T.Group();arm.position.set(x,1.76,0);
  ell(arm,0,0,0,.11,.12,.11,top);tube(arm,-.18,.34,.095,.075,top);tube(arm,-.49,.32,.065,.05,flesh);
  ell(arm,0,-.7,0,.06,.09,.05,flesh);g.add(arm);moving.push(arm);
 }
 for(const x of[.14,-.14]){
  const leg=new T.Group(),knee=new T.Group();leg.position.set(x,1,0);knee.position.y=-.45;
  tube(leg,-.22,.46,.13,.095,bottom);tube(knee,-.2,.42,.095,.07,bottom);
  ell(knee,0,-.45,.07,.11,.085,.21,shoeM);box(.2,.04,.38,0x222222,0,-.53,.07,knee);
  leg.add(knee);leg.userData.knee=knee;g.add(leg);moving.push(leg);
 }
 g.userData.limbs=moving;
 return g;
}
const man=makeHuman(0x246b83,0x202a3a,0xb87952),limbs=man.userData.limbs;
scene.add(man);
// YWR Protagonist: load the supplied GLB model; keep the original animated
// procedural avatar as a fallback if the model or network loader is unavailable.
if (T.GLTFLoader) {
 const avatarLoader = new T.GLTFLoader();
 avatarLoader.load('YWR_Protagonist.glb', gltf => {
  const avatar = gltf.scene;
  avatar.scale.setScalar(0.92);
  avatar.position.set(0, 0, 0);
  avatar.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  man.add(avatar);
  // Static model ke parts ko joints mein baandh kar chalne ki animation
  const parts=[];avatar.traverse(o=>{if(o.isMesh)parts.push(o)});
  const joint=(parent,x,y)=>{const j=new T.Group();j.position.set(x,y,0);parent.add(j);return j};
  man.updateMatrixWorld(true);
  const at=(x,y)=>[x*.92,y*.92];
  const arms=[-1,1].map(s=>joint(man,...at(s*.45,1.8))),legs=[1,-1].map(s=>joint(man,...at(s*.17,1.05)));
  legs.forEach(l=>l.userData.knee=joint(l,0,-.57*.92));
  man.updateMatrixWorld(true);
  for(const o of parts){
   const n=o.name.replace(/_/g,' ')+' '+(o.parent.name||'').replace(/_/g,' ');
   const side=/Left/.test(n)?-1:1;
   if(/upper arm|elbow|forearm|hand|Watch/i.test(n))arms[side<0?0:1].attach(o);
   else if(/thigh/i.test(n))legs[side>0?0:1].attach(o);
   else if(/knee|lower leg|sneaker/i.test(n))legs[side>0?0:1].userData.knee.attach(o);
  }
  limbs.splice(0,limbs.length,...arms,...legs);
  // The supplied GLB is a static first-pass model, so retain the old avatar
  // invisibly as a fallback and for its existing movement state/limb logic.
  for (const child of [...man.children]) if (child !== avatar && !limbs.includes(child)) child.visible = false;
 }, undefined, err => console.warn('YWR GLB could not load; using built-in character.', err));
}
const me={x:3.5,y:0,z:-20,h:0,v:0,r:.5,walk:0};
let driving=null,current=fleet[save.type]?save.type:'car';
function park(o,x,z,h){Object.assign(o,{x,z,h,v:0,y:0})}
park(fleet.car,3.5,-12,0);park(fleet.bike,-4,-26,0);park(fleet.truck,3.5,-38,0);park(fleet.bus,-4,-48,0);
if(save.pos){me.x=save.pos[0];me.z=save.pos[1];park(fleet[current],me.x+4,me.z,0)}
const traffic=[];
for(let i=0;i<20;i++){const c=makeVehicle(i%5?'car':'truck',[0xffffff,0x2bb3a3,0xf08a24,0x7b5cd6,0x333a46][i%5]);Object.assign(c,{axis:i%2,road:[-160,-80,0,160][i/2%4|0],dir:i%4<2?1:-1,p:R()*480-240});traffic.push(c)}


// Ambient pedestrians: small groups walking on sidewalks and around park paths.
const pedestrians=[];
for(let i=0;i<24;i++){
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
let cash=Math.max(0,Number(save.cash)||0),missionIndex=Math.max(0,Math.floor(Number(save.missionIndex)||0)),weather=['clear','fog','rain'].includes(save.weather)?save.weather:'clear';
function persist(){const o=driving||me;try{localStorage.setItem(SAVE,JSON.stringify({cfg,type:current,pos:[o.x,o.z],time:clock,found,cash,missionIndex,weather}))}catch(e){}}
function updateMission(){const target=places[missionIndex%places.length],reward=250+Math.min(missionIndex,20)*25;$('missionText').textContent='Reach '+target.name+' · '+Math.round(Math.hypot((driving||me).x-target.x,(driving||me).z-target.z))+' m · ₹'+reward;$('cash').textContent='₹ '+cash}

/* ---------- menus, sound, quality ---------- */
let state='menu',back='menu',audio,osc,gain;
function show(s){
 state=s;for(const id of['menu','garage','settings','about','pause'])$(id).classList.toggle('hide',id!=s);
 $('hud').classList.toggle('hide',s!='play');for(const k in key)key[k]=false;drag=null;
 if(gain)gain.gain.value=0;
 window.dispatchEvent(new CustomEvent('yw-state',{detail:s}));
}
function startAudio(){
 if(!audio)try{audio=new(window.AudioContext||window.webkitAudioContext)();osc=audio.createOscillator();gain=audio.createGain();osc.type='sawtooth';gain.gain.value=0;const f=audio.createBiquadFilter();f.frequency.value=500;osc.connect(f);f.connect(gain);gain.connect(audio.destination);osc.start()}catch(e){}
 if(audio)audio.resume();
}
function quality(){
 const mobile=matchMedia('(max-width: 800px)').matches;
 renderer.setPixelRatio([.65,Math.min(devicePixelRatio,mobile?1.35:1.5),Math.min(devicePixelRatio,mobile?1.5:2)][cfg.gfx]);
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
 else if(a=='garage'||a=='settings'||a=='about'){back=state;show(a)}
 else if(a=='back')show(back);
 else if(a=='menu')show('menu');
 else{if(a=='sound')cfg.sound=!cfg.sound;else if(a=='weather'){weather=weather=='clear'?'fog':weather=='fog'?'rain':'clear';scene.fog.near=weather=='fog'?12:80;scene.fog.far=weather=='fog'?125:([260,450,700][cfg.gfx]-30);scene.background.set(weather=='fog'?0x9aa6b2:weather=='rain'?0x536477:0x87bdf0);toast('Weather: '+weather.toUpperCase())}else{cfg.gfx=(cfg.gfx+1)%3;quality()}labels();persist()}
}));
$('vol').addEventListener('input',e=>{cfg.vol=clamp(+e.target.value,0,100);window.dispatchEvent(new CustomEvent('yw-volume',{detail:cfg.vol/100}));persist()});
window.dispatchEvent(new CustomEvent('yw-volume',{detail:cfg.vol/100}));
document.addEventListener('visibilitychange',()=>{if(document.hidden){persist();if(state=='play')show('pause');if(audio)audio.suspend();}else if(audio)audio.resume()});

/* ---------- simulation ---------- */
function collide(o){
 const r=o.s?o.s.r:o.r;let hit=false;
 if(o.y<3)for(const c of colliders){
  const dx=o.x-c.x,dz=o.z-c.z,px=c.hw+r-Math.abs(dx),pz=c.hd+r-Math.abs(dz);
  if(px>0&&pz>0){hit=true;if(px<pz)o.x+=dx<0?-px:px;else o.z+=dz<0?-pz:pz}
 }
 o.x=clamp(o.x,-295,410);o.z=clamp(o.z,-250,390);return hit;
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
  limbs.forEach((l,i)=>{l.rotation.x=(i%2===0?a:-a)*(key.brake?1.35:1);l.rotation.z=(i<2?-.04:.02);if(l.userData.knee)l.userData.knee.rotation.x=Math.max(0,l.rotation.x)*1.1});

 }
 fleet.bike.g.userData.rider.visible=driving===fleet.bike;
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
 const target=places[missionIndex%places.length];if(Math.hypot(p.x-target.x,p.z-target.z)<15){const reward=250+Math.min(missionIndex,20)*25;cash+=reward;missionIndex++;toast('MISSION COMPLETE! +₹'+reward);persist()}updateMission();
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
 for(const[x,z,w,d]of linkRoads)mg.fillRect(X(x+w/2),Y(z+d/2),w*S,d*S);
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
