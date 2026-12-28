/* YASHWANT WORLD Open World Expansion V1
   Additive environment pack: Indian village, roadside market, railway, airport and lake.
   Keeps the original game systems and save key intact. */
(()=>{
  const addLabel=(text,x,z,color='#f5c542')=>{
    const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');
    g.fillStyle='#142033';g.fillRect(0,0,512,128);g.strokeStyle=color;g.lineWidth=8;g.strokeRect(5,5,502,118);
    g.fillStyle=color;g.font='bold 48px sans-serif';g.textAlign='center';g.fillText(text,256,80,470);
    const t=new T.CanvasTexture(c),m=new T.Mesh(new T.PlaneGeometry(13,3.2),new T.MeshBasicMaterial({map:t,side:T.DoubleSide}));
    m.position.set(x,5,z);scene.add(m);return m;
  };
  const house=(x,z,wall,roof)=>{
    box(12,6,10,wall,x,3,z);box(13,1,11,roof,x,6.5,z);
    box(2.2,3.5,.18,0x573b2a,x,1.8,z+5.08);
    for(const dx of[-3.5,3.5])box(2,1.8,.2,0x8bd3ed,x+dx,3.6,z+5.1);
    box(1.2,.25,1.2,0x8b8b8b,x,7.1,z-2.8);
  };
  // A compact Indian village district along the southern edge of the existing map.
  const village=[[-210,325],[-178,325],[-146,325],[-210,355],[-178,355],[-146,355]];
  village.forEach((p,i)=>{
    solid(p[0],p[1],13,11);house(p[0],p[1],[0xd9b98a,0xc9d6c4,0xe0c1a5][i%3],[0x9c4937,0x6e747c,0x8d5a36][i%3]);
    if(i%2===0){box(2,.4,2,0x6b4b2d,p[0]+9,.2,p[1]);}
  });
  addLabel('YASHWANT VILLAGE',-178,310);
  // Dhaba and village market stalls.
  box(18,5,10,0xe4c99d,-105,2.5,338);box(19,.7,11,0x9e382b,-105,5.2,338);
  box(5,2,.25,0x236b48,-105,3.8,343.2);addLabel('HIGHWAY DHABA',-105,328);
  for(let i=0;i<4;i++){
    const x=-65+i*13;box(8,3,7,0xcaa77a,x,1.5,338);box(8,.5,7,0x287a50,x,3.2,338);
    box(2,1.3,.2,[0xd84a3a,0xe5b33c,0x3c77ad,0x7d4c9b][i],x,1.7,341.6);
  }
  addLabel('VILLAGE MARKET',-45,324);
  // Small service garage and a restaurant storefront.
  box(17,6,13,0x7d8d99,-15,3,355);box(18,.8,14,0x35485d,-15,6.4,355);
  box(8,4,.22,0x303944,-15,2.2,361.6);addLabel('VILLAGE GARAGE',-15,346);
  box(15,5,10,0xd8ad76,35,2.5,355);box(16,.7,11,0x9b3e2f,35,5.2,355);
  box(6,2,.2,0x2a6b4b,35,3.6,360.2);addLabel('RESTAURANT',35,342);
  // Farm plots, crop rows and a small water tank.
  for(let i=0;i<5;i++){
    const x=85+i*25;box(20,.12,32,0x806c3e,x,.03,338);
    for(let j=0;j<8;j++)for(let k=0;k<5;k++){
      const stem=box(.16,.8,.16,0x3e7b36,x-8+j*2,.48,325+k*6);stem.rotation.z=(j%2?.12:-.12);
    }
  }
  solid(-105,338,19,11);for(let i=0;i<4;i++)solid(-65+i*13,338,8,7);
  solid(-15,355,18,14);solid(35,355,16,11);
  // Railway corridor and station. The train is a harmless moving world prop.
  const railX=-285;
  box(8,.16,470,0x8a7d6c,railX,.08,0);
  for(const x of[railX-2,railX+2])box(.22,.25,470,0x45484d,x,.25,0);
  for(let z=-230;z<235;z+=4)box(7,.18,1,0x684b35,railX,.18,z);
  box(24,5,12,0xd7c4a0,railX+17,2.5,165);box(25,.7,13,0x2b6a9d,railX+17,5.2,165);
  addLabel('RAILWAY STATION',railX+17,155);solid(railX+17,165,25,13);
  const train=new T.Group();
  const carriage=(z,col)=>{
    const g=new T.Group();box(5,3.2,13,col,0,2.1,z,g);box(5.1,.5,13,0x303844,0,3.95,z,g);
    for(const zz of[-4,0,4])for(const xx of[-2.56,2.56])box(.12,1.1,1.5,0x9bd5ed,xx,2.6,z+zz,g);
    for(const zz of[-4.5,4.5])for(const xx of[-2.2,2.2]){const w=new T.Mesh(new T.CylinderGeometry(.65,.65,.35,12),mat(0x17191c));w.rotation.z=Math.PI/2;w.position.set(xx,.7,z+zz);g.add(w)}
  };
  carriage(-10,0x1b6b48);carriage(5,0x1b6b48);carriage(20,0x1b6b48);scene.add(train);
  // Airport apron and runway on the east side.
  box(46,.12,180,0x333840,360,.04,-80);
  for(let z=-160;z<5;z+=18)box(1,.04,8,0xf2f2e8,360,.12,z);
  for(const x of[336,384])box(.3,.12,180,0xd7dce2,x,.12,-80);
  box(26,8,18,0x9aa7b2,360,4,-178);solid(360,-178,27,19);box(27,.7,19,0x3f5266,360,8.3,-178);
  addLabel('YASHWANT AIRPORT',360,-194);
  const plane=new T.Group();
  const fus=new T.Mesh(new T.CylinderGeometry(.8,.95,13,10),gloss(0xe6e9ed));fus.rotation.x=Math.PI/2;fus.position.y=3;plane.add(fus);
  box(20,.35,3,0xd6dce2,0,3,0,plane);box(6,.25,2,0xd6dce2,0,4.2,-4,plane);
  for(const x of[-.65,.65]){const e=new T.Mesh(new T.CylinderGeometry(.45,.45,1.4,8),mat(0x343a40));e.rotation.z=Math.PI/2;e.position.set(x,2.5,1);plane.add(e)}
  plane.position.set(360,0,-80);scene.add(plane);
  // Lake, shoreline and a small moving boat.
  const lake=new T.Mesh(new T.CircleGeometry(24,32),new T.MeshPhongMaterial({color:0x287fa8,shininess:100,transparent:true,opacity:.92}));lake.rotation.x=-Math.PI/2;lake.position.set(330,.13,160);scene.add(lake);
  for(let i=0;i<32;i++){const a=i*Math.PI*2/32;const rock=new T.Mesh(new T.DodecahedronGeometry(1.2,0),mat(0x8b927f));rock.position.set(330+Math.cos(a)*25,.5,160+Math.sin(a)*25);rock.scale.y=.6;scene.add(rock)}
  const boat=new T.Group();
  const hull=new T.Mesh(new T.ConeGeometry(2.2,9,4),gloss(0x8b3f2d));hull.rotation.x=Math.PI/2;hull.position.y=.8;boat.add(hull);
  box(2.4,1.2,2,0xd6c7a4,0,1.4,0,boat);boat.position.set(330,.1,160);scene.add(boat);
  addLabel('LAKE & BOAT RIDE',330,130);
  solid(330,160,36,36);solid(330,160,50,20);solid(330,160,20,50);
  // Extra parked vehicle variety around the station, village and airport.
  const parked=[];
  [[-265,190,'truck',0xd6a12b],[-120,372,'bus',0x2479a8],[318,-150,'car',0xeeeeee],[285,190,'truck',0x477a55]].forEach(([x,z,t,c])=>{
    const v=makeVehicle(t,c);v.g.position.set(x,0,z);v.g.rotation.y=Math.PI/2;scene.add(v.g);parked.push(v);solid(x,z,{car:4.6,truck:7,bus:9}[t],t==='car'?2.4:3.2);
  });
  // A few villagers use the same procedural NPC system as the existing city pedestrians.
  const villagers=[];
  for(let i=0;i<8;i++){
    const g=makeHuman([0x9b4937,0x2f6b52,0x315b8a,0xb47a31][i%4],0x34313a,[0x9c684b,0xb87952,0x7d503b][i%3]);
    scene.add(g);villagers.push({g,x:-220+(i%4)*18,z:315+Math.floor(i/4)*24,phase:i*.8});
  }
  const oldUpdate=update;
  update=dt=>{
    const before=(driving||me).x;
    oldUpdate(dt);
    if(dt>0){
      const t=performance.now()*.0001;
      train.position.set(railX,0,Math.sin(t)*205);
      // Train collision: dibbe local z -16.5 se 26.5 tak hain
      const p=driving||me,r=driving?driving.s.r:me.r,dz=p.z-train.position.z,half=2.6+r;
      if(p.y<3&&dz>-16.5-r&&dz<26.5+r&&(Math.abs(p.x-railX)<half||(before-railX)*(p.x-railX)<0)){
        p.x=railX+(before<railX?-half:half);
        if(driving){driving.v*=.4;driving.g.position.x=p.x;}else man.position.x=p.x;
      }
      boat.position.set(330,.1,160+Math.sin(t*1.8)*8);boat.rotation.y=Math.sin(t*1.8)*.25;
      plane.position.x=360+Math.sin(t*.45)*8;plane.position.z=-80+Math.cos(t*.45)*38;plane.rotation.y=Math.PI/2-t*.45;
      villagers.forEach((v,i)=>{v.g.position.set(v.x+Math.sin(t+i)*2,0,v.z+Math.cos(t*.7+i)*2);v.g.rotation.y=t+i});
    }
  };
  // Simple player clothing customization; the original player and controls remain intact.
  const shirtColors=[0x246b83,0x9b3448,0x34764d,0x8b672b,0x4a4c91];
  let shirtIndex=0;try{shirtIndex=Math.max(0,shirtColors.indexOf(Number(localStorage.getItem('yw-shirt'))));}catch(e){}
  // Shirt ke materials ek baar yaad rakho, taaki rang baar-baar badle
  const shirtMats=[];
  man.traverse(o=>{if(o.isMesh&&o.material&&o.material.color&&o.material.color.getHex()===0x246b83)shirtMats.push(o.material);});
  const recolor=()=>shirtMats.forEach(m=>m.color.setHex(shirtColors[shirtIndex]));
  recolor();
  // Add a discoverable world guide without replacing any existing menu or game controls.
  const menu=$('menu');
  if(menu&&!menu.querySelector('[data-expansion-guide]')){
    const b=document.createElement('button');b.textContent='World Explorer';b.dataset.expansionGuide='1';menu.appendChild(b);
    const style=document.createElement('button');menu.appendChild(style);
    // Button par hi rang dikhao, kyunki menu mein toast nahi dikhta
    const shirtNames=['Neela','Laal','Hara','Bhura','Baingani'];
    const label=()=>{style.textContent='Character Style: '+shirtNames[shirtIndex];style.style.background='#'+shirtColors[shirtIndex].toString(16).padStart(6,'0');};
    label();
    style.addEventListener('click',()=>{shirtIndex=(shirtIndex+1)%shirtColors.length;recolor();label();try{localStorage.setItem('yw-shirt',String(shirtColors[shirtIndex]));}catch(e){}toast('Character shirt updated');});
    b.addEventListener('click',()=>{
      let panel=document.getElementById('ywWorldGuide');
      if(!panel){panel=document.createElement('div');panel.id='ywWorldGuide';panel.className='screen';panel.style.zIndex='9';panel.innerHTML='<h2>YASHWANT WORLD · Explorer</h2><p>Village · Highway Dhaba · Village Market</p><p>Railway Station · Moving Train</p><p>Airport · Runway · Aircraft</p><p>Lake · Boat Ride · Extra Parked Vehicles</p><p>These are new scenery and moving world props in this build.</p><button id="ywGuideBack">Back</button>';document.body.appendChild(panel);panel.querySelector('#ywGuideBack').addEventListener('click',()=>panel.classList.add('hide'));}
      panel.classList.remove('hide');
    });
  }
  console.info('YASHWANT WORLD expansion loaded: village, market, railway, airport, lake and vehicle props.');
})();
