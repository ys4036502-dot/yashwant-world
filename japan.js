/* Japan Edition. update.js ke baad, anime.js se pehle load karein. Map layout wahi hai. */
(()=>{
const tex=(w,h,bg,fg,text,size,vertical)=>canvasTex(w,h,g=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.font='900 '+size+'px sans-serif';g.textAlign='center';g.textBaseline='middle';
 if(vertical)[...text].forEach((c,i,a)=>g.fillText(c,w/2,h*(i+.5)/a.length));else g.fillText(text,w/2,h/2,w-12)});
const flat=(o)=>new T.MeshBasicMaterial(o);
const plane=(w,h,m,x,y,z,ry=0,p=scene)=>{const q=new T.Mesh(new T.PlaneGeometry(w,h),m);q.position.set(x,y,z);q.rotation.y=ry;p.add(q);return q};

/* aasman, zameen, sakura */
DAY.set(0xa9d4f5);DUSK.set(0xff8f8f);
mats[0x2f7d3a].color.set(0xf7a8c4);mats[0x6b4a2b].color.set(0x4a2f2a);mats[0x4f7a45].color.set(0x6f9a58);

/* ghar: plaster aur lakdi ke rang, shoji khidkiyan */
[0xf1e6d0,0x8a5a44,0xd9d4c7,0x5d6b82,0xc9715a].forEach((c,i)=>bMats[i].color.set(c));
const shoji=lit=>canvasTex(64,64,g=>{g.fillStyle=lit?'#000':'#fff';g.fillRect(0,0,64,64);
 for(let y=4;y<64;y+=20)for(let x=4;x<64;x+=20){g.fillStyle=lit?(R()<.6?'#ffcf8a':'#000'):'#efe6cf';g.fillRect(x,y,15,13);g.fillStyle='#3b2a24';g.fillRect(x+7,y,1,13);g.fillRect(x,y+6,15,1)}}).image;
dayT.image=shoji(false);litT.image=shoji(true);dayT.needsUpdate=litT.needsUpdate=true;

/* chhat aur neon */
const houses=scene.children.filter(m=>m.isMesh&&bMats.includes(m.material)),low=houses.filter(m=>m.geometry.parameters.height<=15);
const pyr=new T.CylinderGeometry(0,1,1,4);pyr.rotateY(Math.PI/4);
instanced(pyr,mat(0x2f3b4c),low,(o,m)=>{const d=m.geometry.parameters;o.position.set(m.position.x,d.height+1.8,m.position.z);o.scale.set(d.width*.82,3.2,d.depth*.82)});
instanced(boxG,mat(0x232c3a),low,(o,m)=>{const d=m.geometry.parameters;o.position.set(m.position.x,d.height+.1,m.position.z);o.scale.set(d.width+1.8,.35,d.depth+1.8)});
const neon=[['ラーメン','#e8422f'],['カラオケ','#7a3cc4'],['寿司処','#146c94'],['ホテル','#c2306b']].map(([t,c])=>flat({map:tex(64,256,c,'#fff',t,44,true),side:T.DoubleSide}));
houses.filter(m=>m.geometry.parameters.height>28).forEach((m,i)=>{const d=m.geometry.parameters;plane(3,12,neon[i%4],m.position.x-d.width/2+2,13,m.position.z-d.depth/2-.25,Math.PI)});

/* sign board Japanese mein */
const jp={'Central Park':'中央公園','Rose Garden':'薔薇園','Petrol Station':'ガソリンスタンド','Yashwant Tower':'ヤシュワント塔','Flyover':'高架橋','North Highway':'北高速道路','Grand Hotel':'グランドホテル','City Mall':'商業施設','City Hospital':'市立病院','Sports Stadium':'競技場'};
const shops=['喫茶店','本屋','楽器店','市場','茶屋','うどん'];let n=0;
scene.children.filter(m=>m.isMesh&&m.geometry.type==='PlaneGeometry'&&m.geometry.parameters.width===10).forEach(m=>{
 const q=places.find(q=>Math.abs(q.x+10-m.position.x)<.1&&Math.abs(q.z-m.position.z)<.1);
 m.material.map=q?tex(256,64,'#14406b','#fff',jp[q.name]+' '+q.name,24):tex(256,64,'#3b2a24','#ffe7b0',shops[n++%6],38);
});
const ad=tex(512,192,'#14213d','#f7b2c4','ヤシュワント ワールド',52);
scene.children.filter(m=>m.isMesh&&m.geometry.type==='PlaneGeometry'&&m.geometry.parameters.width===12).forEach(m=>m.material.map=ad);

/* torii, chochin lantern, pagoda */
const shu=0xd63a27;
for(const x of[-160,-80,0,160])for(const z of[-120,40,200]){
 for(const s of[-7.7,7.7]){box(.8,8,.8,shu,x+s,4,z);solid(x+s,z,.8,.8)}
 box(19,.7,1.1,0x1d1d24,x,8.4,z);box(18,.5,.8,shu,x,7.7,z);box(16.2,.45,.6,shu,x,6.3,z);
}
instanced(new T.SphereGeometry(.45,10,8),flat({color:0xff5a36}),lamps,(o,v)=>{o.position.set(v[0]+.6,4.3,v[1]);o.scale.set(1,1.35,1)});
for(const[x,z]of[[-58,52],[102,-108]]){
 for(let i=0;i<5;i++){const w=8-i*1.1,y=i*3.4;box(w*.7,2.6,w*.7,0xb83a2b,x,y+1.3,z);const r=new T.Mesh(pyr,mat(0x2f3b4c));r.scale.set(w*1.15,1.2,w*1.15);r.position.set(x,y+3.2,z);r.castShadow=true;scene.add(r)}
 box(.3,4,.3,0xe9b44c,x,19,z);solid(x,z,6,6);
}

/* Shinkansen: z=-80 wali sadak ke upar */
box(520,.8,6,0x8b9099,0,11.6,-80);
for(let x=-220;x<=220;x+=40)for(const z of[-87.7,-72.3]){box(1,12,1,0x8b9099,x,6,z);solid(x,z,1,1)}
for(let x=-220;x<=220;x+=40)box(1,.8,16.4,0x8b9099,x,11.2,-80);
const train=new T.Group(),white=gloss(0xf5f7fa),blue=gloss(0x1b4fb0),dark=gloss(0x14263d);
for(let i=0;i<6;i++){const x=-i*11;box(10.6,3,3.4,white,x,0,0,train);box(10.65,.4,3.46,blue,x,-.4,0,train);box(9,.8,3.48,dark,x,.6,0,train)}
ell(train,5.2,-.3,0,6,1.5,1.7,white);ell(train,7.6,.4,0,2,.6,1.1,dark);
train.position.set(-300,13.6,-80);scene.add(train);

/* gaadiyan */
const plate=flat({map:tex(128,64,'#fff','#135c3a','品川 12-34',26)});
const addPlate=(g,y,f,r)=>{plane(.9,.42,plate,0,y,f,0,g);plane(.9,.42,plate,0,y,r,Math.PI,g)};
const mine=Object.values(fleet).map(v=>v.g),ink=gloss(0x15161a);
const car=fleet.car.g; /* JDM sports car */
box(2.5,.1,.55,ink,0,1.75,-2.1,car);for(const x of[-.8,.8])box(.1,.35,.15,ink,x,1.55,-2.05,car);
box(1.5,.05,1,ink,0,1.27,1.5,car);for(const x of[-1.14,1.14])box(.04,.16,3.2,0xf5f7fa,x,.8,0,car);
addPlate(car,.78,2.43,-2.43);addPlate(fleet.bike.g,1.05,1.3,-1.45);addPlate(fleet.truck.g,.9,3.55,-3.85);addPlate(fleet.bus.g,1.05,4.45,-4.45);
/* dekotora truck aur Toei bus */
const art=flat({map:tex(512,256,'#14213d','#ffd45c','大和運送',100)});
for(const s of[-1,1]){plane(4.4,2.1,art,s*1.58,2.4,-1.35,s*Math.PI/2,fleet.truck.g);box(.06,.14,4.8,flat({color:0xff3d81}),s*1.56,3.65,-1.35,fleet.truck.g)}
const toei=flat({map:tex(256,64,'#111','#ffb020','都バス 渋谷駅',36)});plane(2,.4,toei,0,3.25,4.4,0,fleet.bus.g);
/* traffic taxi aur patrol car */
const andon=flat({map:tex(128,64,'#ffe27a','#14213d','タクシー',28)});
traffic.forEach((c,i)=>{if(c.type==='car'&&i%3===0)box(.8,.35,.3,andon,0,2.22,-.3,c.g)});
const police=flat({map:tex(256,64,'#111','#fff','警察 POLICE',34)});
scene.children.filter(o=>o.isGroup&&o.userData.w&&!mine.includes(o)&&o.children[0].material.color&&o.children[0].material.color.getHex()===0xf4f4f4).forEach(g=>{
 for(const s of[-1,1]){box(.04,.45,4.3,ink,s*1.12,.75,0,g);plane(2.2,.4,police,s*1.16,1.02,0,s*Math.PI/2,g)}});

/* Fuji aur sakura ki pankhudiyan */
const fm=flat({color:0x6b7fb5,fog:false,depthWrite:false}),sm=flat({color:0xffffff,fog:false,depthWrite:false});
const fuji=new T.Group(),base=new T.Mesh(new T.CylinderGeometry(22,130,70,40,1,true),fm),cap=new T.Mesh(new T.CylinderGeometry(21.8,46,16,40,1,true),sm);
base.position.y=35;cap.position.y=62;base.renderOrder=-3;cap.renderOrder=-2;fuji.add(base,cap);fuji.userData.sky=true;
const mount=new T.Object3D();mount.add(fuji);scene.add(mount);
const N=350,pos=new Float32Array(N*3);for(let i=0;i<N;i++)pos.set([R()*60-30,R()*18,R()*60-30],i*3);
const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pos,3));
const petals=new T.Points(pg,new T.PointsMaterial({color:0xffc2d6,size:.28}));petals.frustumCulled=false;scene.add(petals);
const s0=sky,blueFuji=new T.Color(0x5a6ea8),snow=new T.Color(0xffffff);
sky=dt=>{s0(dt);
 const p=driving||me;
 mount.position.set(camera.position.x,-4,camera.position.z+232);
 fm.color.copy(blueFuji).lerp(scene.background,.35);sm.color.copy(snow).lerp(scene.background,.25);
 if(dt){train.position.x+=38*dt;if(train.position.x>340)train.position.x=-280;
  for(let i=0;i<N;i++){let y=pos[i*3+1]-dt*1.6;if(y<0)y+=18;pos[i*3+1]=y;pos[i*3]+=Math.sin(y+i)*dt*.6;if(pos[i*3]>30)pos[i*3]-=60}
  pg.attributes.position.needsUpdate=true}
 petals.position.set(p.x,0,p.z);petals.visible=cfg.gfx>0&&weather==='clear';
};
})();
