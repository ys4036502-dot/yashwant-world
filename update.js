/* V6: signals, raat/baarish, models, rooftops, challenges */
(()=>{
/* signals: traffic red light par rukta hai */
const mz=new T.MeshBasicMaterial(),mx=new T.MeshBasicMaterial();lightM.visible=false;
for(const x of roads)for(const z of roads){const a=x+8,b=z+8;box(.75,.9,.75,0x22252b,a,5.4,b);
 for(const s of[-.42,.42]){box(.4,.4,.1,mz,a,5.4,b+s);box(.1,.4,.4,mx,a+s,5.4,b)}}
let clk=0;const state_=axis=>{const t=(clk+(axis?7:0))%14;return t<6?'#22dd55':t<7?'#ffbb22':'#ee3333'};
const u0=update;
update=dt=>{
 const old=traffic.map(c=>c.p);u0(dt);if(!dt)return;clk+=dt;
 mz.color.set(state_(0));mx.color.set(state_(1));
 traffic.forEach((c,i)=>{
  if(state_(c.axis)==='#22dd55'||!roads.some(r=>{const d=(r-old[i])*c.dir;return d>9&&d<12}))return;
  c.p=old[i];c.x=c.axis?c.p:c.road-c.dir*3.5;c.z=c.axis?c.road+c.dir*3.5:c.p;c.g.position.set(c.x,0,c.z);
 });
};
/* raat ki street light aur geeli sadak */
const glow=new T.MeshBasicMaterial({color:0xffd98a,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending});
const disc=new T.CircleGeometry(4.5,16);disc.rotateX(-Math.PI/2);
instanced(disc,glow,lamps,(o,v)=>o.position.set(v[0],.14,v[1]));
const s0=sky;
sky=dt=>{s0(dt);
 const e=Math.sin((clock-.25)*Math.PI*2);glow.opacity=e<.1?.22:0;
 const wet=weather==='rain';roadM.shininess=wet?120:18;roadM.specular.setHex(wet?0x8899bb:0x111111);
};
/* car aur bike ki detail */
const chrome=gloss(0xc9d1d9),black=gloss(0x101216),lamp=new T.MeshBasicMaterial({color:0xffa726});
const car=fleet.car.g,cp=car.children[0].material;
for(const x of[-1.12,1.12]){box(.1,.18,2,black,x,.55,0,car);box(.04,.7,.03,black,x,.95,.1,car);box(.06,.07,.3,chrome,x,1.12,-.25,car);box(.12,.12,.2,lamp,x*.9,.95,2.24,car)}
for(const y of[.74,.84,.94])box(1,.04,.06,chrome,0,y,2.37,car);
box(.7,.2,.04,0xffffff,0,.62,2.38,car);box(.7,.2,.04,0xffd400,0,.78,-2.38,car);
for(const x of[-.7,.7])box(.1,.25,.2,black,x,1.45,-2.05,car);
box(.3,.14,.2,black,-.6,.5,-2.35,car);
const bike=fleet.bike.g,bp=bike.children[3].material;
ell(bike,0,1.02,1.05,.16,.12,.55,bp);ell(bike,0,1.05,-1.02,.18,.12,.5,bp);ell(bike,0,.82,.05,.24,.24,.3,chrome);
for(const x of[-.55,.55]){box(.04,.3,.04,black,x*.9,1.82,.65,bike);ell(bike,x,2,.65,.13,.09,.04,chrome)}
/* rooftop tanki aur dukaan ke chhajje */
const tanks=[],shades=[];
scene.children.filter(m=>m.isMesh&&bMats.includes(m.material)).forEach((m,i)=>{
 const d=m.geometry.parameters;
 tanks.push([m.position.x+d.width*.3,d.height+1,m.position.z+d.depth*.3]);
 if(i%2===0)shades.push([m.position.x,3,m.position.z-d.depth/2-.6,d.width*.8]);
});
instanced(new T.CylinderGeometry(1,1,2,10),mat(0x2b2f36),tanks,(o,v)=>o.position.set(...v));
instanced(boxG,mat(0xd9365e),shades,(o,v)=>{o.position.set(v[0],v[1],v[2]);o.scale.set(v[3],.25,1.4)});

/* challenges aur inaam */
let done=[];try{done=JSON.parse(localStorage.getItem('yw-rewards'))||[]}catch(e){}
const list=[['5 jagah khojo',500,()=>found.length>=5],['Saari jagah khojo',2000,()=>found.length>=places.length],
 ['5 mission poore karo',600,()=>missionIndex>=5],['15 mission poore karo',1500,()=>missionIndex>=15],
 ['100 km/h chhuo',400,()=>driving&&Math.abs(driving.v)*3.6>=100],
 ['Raat ki baarish mein drive karo',700,()=>driving&&Math.abs(driving.v)>8&&weather==='rain'&&(clock<.25||clock>.75)]];
setInterval(()=>{if(state!=='play')return;for(const[n,r,ok]of list)if(!done.includes(n)&&ok()){
 done.push(n);cash+=r;toast('Challenge poora: '+n+' +₹'+r);try{localStorage.setItem('yw-rewards',JSON.stringify(done))}catch(e){}persist();updateMission()}},1000);
const scr=document.createElement('div');scr.className='screen hide';document.body.appendChild(scr);
let from='menu';
const btn=(t,fn,p)=>{const b=document.createElement('button');b.textContent=t;b.onclick=fn;p.appendChild(b)};
const s1=show;show=s=>{s1(s);scr.classList.toggle('hide',s!=='goals')};
for(const id of['menu','pause'])btn('Challenges',()=>{from=state;scr.innerHTML='<h2>Challenges</h2>';
 for(const[n,r]of list){const p=document.createElement('p');p.textContent=(done.includes(n)?'✅ ':'⬜ ')+n+' · ₹'+r;scr.appendChild(p)}
 btn('Back',()=>show(from),scr);show('goals')},$(id));

/* radio: saved volume aur Sound Off */
const vol=()=>window.dispatchEvent(new CustomEvent('yw-volume',{detail:cfg.sound?cfg.vol/100:0}));
$('snd').addEventListener('click',vol);$('vol').addEventListener('input',vol);vol();
})();
