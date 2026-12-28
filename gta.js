/* V3: police chase, turbo, rain, lights, billboards */
(()=>{
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
const q0=quality;quality=()=>{q0();sun.castShadow=cfg.gfx>=1};quality();

const stars=document.createElement('div');
stars.style.cssText='position:fixed;top:56px;right:8px;font-size:20px;color:#ffc531;text-shadow:0 1px 3px #000;z-index:5;pointer-events:none';
stars.id='wantedStars';$('hud').appendChild(stars);
const turbo=document.createElement('button');turbo.textContent='Turbo';turbo.id='turboBtn';
turbo.style.cssText='position:fixed;left:12px;bottom:165px;width:68px;height:48px;z-index:6';
$('hud').appendChild(turbo);
let boost=false;
turbo.onpointerdown=e=>{e.preventDefault();turbo.setPointerCapture(e.pointerId);boost=true};
turbo.onpointerup=turbo.onpointercancel=turbo.onlostpointercapture=()=>boost=false;
addEventListener('keydown',e=>{if(e.key=='Shift')boost=true});
addEventListener('keyup',e=>{if(e.key=='Shift')boost=false});

const cops=[0,1,2].map(()=>{const c=makeVehicle('car',0xf4f4f4);
 c.red=box(.6,.2,.4,new T.MeshBasicMaterial({color:0xff0000}),-.35,2.15,-.3,c.g);
 c.blue=box(.6,.2,.4,new T.MeshBasicMaterial({color:0x0055ff}),.35,2.15,-.3,c.g);
 c.g.visible=false;c.stuck=0;return c});
let wanted=0,cool=0,safe=0,caught=0;
function crime(msg){if(cool>0)return;cool=2;wanted=Math.min(3,wanted+1);safe=0;toast(msg+' Police peeche hai!')}
function clearPolice(){wanted=0;caught=0;cops.forEach(c=>c.g.visible=false)}
function spawn(c,p,i){
 const near=v=>roads.reduce((a,b)=>Math.abs(b-v)<Math.abs(a-v)?b:a);
 c.x=near(p.x);c.z=clamp(p.z+(p.z>0?-1:1)*(55+i*14),-245,245);c.v=0;c.stuck=0;c.g.visible=true;
}

const u0=update;
update=dt=>{
 if(driving)driving.s=boost?{...SPEC[driving.type],max:SPEC[driving.type].max*1.4,acc:SPEC[driving.type].acc*2}:SPEC[driving.type];
 const old=traffic.map(c=>c.p);
 u0(dt);
 if(!dt)return;
 cool-=dt;
 traffic.forEach((c,i)=>{if(traffic.some(o=>o!==c&&o.axis===c.axis&&o.road===c.road&&o.dir===c.dir&&(o.p-c.p)*c.dir>0&&(o.p-c.p)*c.dir<11))c.p=old[i]});
 const p=driving||me,fast=driving&&Math.abs(driving.v)>7;
 pedestrians.forEach(n=>{
  if(n.down>0){n.down-=dt;n.g.rotation.x=-Math.PI/2;n.g.position.y=.2;if(n.down<=0){n.speed=n.old;n.g.rotation.x=0}}
  else if(fast&&driving.y<2&&Math.hypot(n.x-p.x,n.z-p.z)<driving.s.r+.6){n.down=4;n.old=n.speed;n.speed=0;crime('Takkar!')}
 });
 if(fast&&traffic.some(c=>Math.hypot(c.x-p.x,c.z-p.z)<driving.s.r+c.s.r+.4))crime('Accident!');
 if(!wanted)return;
 let nearest=999;
 cops.forEach((c,i)=>{
  if(i>=wanted){c.g.visible=false;return}
  if(!c.g.visible)spawn(c,p,i);
  const dx=p.x-c.x,dz=p.z-c.z,l=Math.hypot(dx,dz)||1;
  c.h=Math.atan2(dx,dz);c.v=l>4?17+wanted*3:0;
  c.x+=dx/l*c.v*dt;c.z+=dz/l*c.v*dt;
  c.stuck=collide(c)?c.stuck+dt:0;
  if(c.stuck>1.5||l>150)spawn(c,p,i);
  c.g.position.set(c.x,0,c.z);c.g.rotation.y=c.h;
  const f=(performance.now()/200|0)%2;c.red.visible=!!f;c.blue.visible=!f;
  nearest=Math.min(nearest,l);
 });
 safe=nearest>60?safe+dt:0;
 if(safe>7){safe=0;if(--wanted<=0){clearPolice();toast('Bach gaye!')}}
 caught=nearest<5.5&&(!driving||Math.abs(driving.v)<4)&&p.y<2?caught+dt:0;
 if(caught>2){cash=Math.max(0,cash-200);clearPolice();toast('Pakde gaye! Jurmana ₹200');persist()}
};

const N=600,pos=new Float32Array(N*6);
for(let i=0;i<N;i++){const x=R()*60-30,y=R()*30,z=R()*60-30;pos.set([x,y,z,x,y-1,z],i*6)}
const rg=new T.BufferGeometry();rg.setAttribute('position',new T.BufferAttribute(pos,3));
const rain=new T.LineSegments(rg,new T.LineBasicMaterial({color:0xbcd6ff,transparent:true,opacity:.6}));
rain.frustumCulled=false;scene.add(rain);
const lamp=new T.SpotLight(0xfff2cc,0,45,.5,.5);scene.add(lamp,lamp.target);

const s0=sky,grey=new T.Color(0x7c8794);
sky=dt=>{
 s0(dt);
 const p=driving||me,night=Math.sin((clock-.25)*Math.PI*2)<.1,baseSun=.08+.85*clamp(Math.sin((clock-.25)*Math.PI*2)*2+.5,0,1);
 if(weather!='clear'){scene.background.lerp(grey,night?.32:.62);scene.fog.color.copy(scene.background);sun.intensity=baseSun*(weather==='fog'?.78:.62)}
 scene.fog.near=weather=='fog'?12:weather=='rain'?35:80;
 scene.fog.far=weather=='fog'?125:weather=='rain'?240:camera.far-30;
 rain.visible=weather=='rain';
 if(rain.visible)rain.position.set(p.x,-(performance.now()*.03%10),p.z);
 lamp.intensity=driving&&night?(weather==='fog'?3.1:2.6):0;
 lamp.position.set(p.x,p.y+1.5,p.z);
 lamp.target.position.set(p.x+Math.sin(p.h)*15,p.y,p.z+Math.cos(p.h)*15);
 stars.textContent='★'.repeat(wanted)+'☆'.repeat(3-wanted);
};

const ad=canvasTex(512,192,g=>{g.fillStyle='#190b2e';g.fillRect(0,0,512,192);g.textAlign='center';g.font='italic 900 58px sans-serif';g.fillStyle='#ff3d81';g.fillText('YASHWANT',256,82);g.fillStyle='#ffc531';g.fillText('STYLE',256,152)});
const am=new T.MeshBasicMaterial({map:ad}),ag=new T.PlaneGeometry(12,4.5);
for(const[x,z]of[[12,25],[-12,-70],[92,-90],[-68,92]]){
 for(const a of[0,Math.PI]){const m=new T.Mesh(ag,am);m.position.set(x,8,z+(a?-.05:.05));m.rotation.y=a;scene.add(m)}
 box(.4,6,.4,0x333333,x,3,z);solid(x,z,.6,.6);
}
})();
