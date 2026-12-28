/* Naya hero: Indian ladka. game.js ke turant baad load karein */
(()=>{
man.children.slice().forEach(c=>man.remove(c));
const std=(c,r=.75,extra)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:r},extra));
const skin=std(0xb57a55,.6),hairM=std(0x120d0b,.45),shirt=std(0x1f3a5f,.85),tee=std(0xe9e6df,.9),jeans=std(0x34496b,.9),belt=std(0x3a2416,.5),shoeM=std(0xf0f0f0,.5),sole=std(0x8a5a35,.8),lipM=std(0x8f4a42,.5);
const add=(p,g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.userData.real=true;p.add(o);return o};
const ball=(p,m,x,y,z,sx,sy,sz)=>{const o=add(p,new T.SphereGeometry(1,24,18),m,x,y,z);o.scale.set(sx,sy,sz);return o};
// gol, smooth shape: [radius, height] points ko ghumao
const lathe=(p,pts,m,depth=1,y=0)=>{const o=add(p,new T.LatheGeometry(pts.map(q=>new T.Vector2(q[0],q[1])),24),m,0,y,0);o.scale.set(1,1,depth);return o};
const group=(p,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};

// dhad: shirt, andar tee, collar, belt
lathe(man,[[.215,1.1],[.205,1.25],[.245,1.45],[.29,1.66],[.285,1.76],[.2,1.85],[.085,1.9]],shirt,.62);
lathe(man,[[.205,.93],[.235,1.0],[.218,1.11]],jeans,.66);
lathe(man,[[.224,1.09],[.224,1.14]],belt,.66);
box(.09,.06,.02,0xc9a227,0,1.115,.152,man).userData.real=true;
const v=ball(man,tee,0,1.75,.145,.065,.14,.04);v.rotation.x=-.12;
for(const s of[-1,1]){const c=ball(man,shirt,s*.075,1.855,.11,.075,.028,.055);c.rotation.z=s*.55}
for(const y of[1.58,1.46,1.34,1.22])ball(man,tee,0,y,.17,.014,.014,.01);

// gardan aur sir
lathe(man,[[.085,1.84],[.078,2.0]],skin,1);
ball(man,skin,0,2.13,0,.158,.195,.165);
ball(man,skin,0,2.045,.035,.12,.09,.125); // jabda
for(const s of[-1,1]){
 ball(man,skin,s*.158,2.13,-.005,.025,.048,.032); // kaan
 ball(man,std(0xf5f1ea,.3),s*.058,2.15,.148,.029,.017,.016);
 ball(man,std(0x2a160c,.2),s*.056,2.15,.163,.013,.014,.008);
 const b=ball(man,hairM,s*.062,2.19,.155,.045,.011,.014);b.rotation.z=-s*.1;
}
ball(man,skin,0,2.105,.168,.024,.048,.03);
ball(man,skin,0,2.082,.176,.036,.022,.024);
ball(man,lipM,0,2.035,.152,.048,.011,.014);
ball(man,std(0x4a2f24,.9),0,1.99,.115,.075,.035,.05); // halki daadhi
// baal: side chhote, upar se uthe hue
ball(man,hairM,0,2.215,-.035,.17,.14,.168);
for(let i=0;i<9;i++){const x=-.11+i*.0275,h=ball(man,hairM,x,2.315-Math.abs(x)*.25,.055,.04,.06,.11);h.rotation.x=-.35;h.rotation.z=-.25}

// haath: aadhi baanh wali shirt, haath mein kada
const arms=[-1,1].map(s=>{const a=group(man,s*.33,1.76,0);
 ball(a,shirt,0,0,0,.095,.1,.095);
 lathe(a,[[.062,-.36],[.075,-.2],[.09,0]],shirt);
 lathe(a,[[.043,-.7],[.063,-.48],[.052,-.35]],skin);
 ball(a,skin,0,-.76,.005,.046,.078,.032);
 ball(a,skin,-s*.038,-.735,.02,.018,.04,.018);
 if(s>0)lathe(a,[[.049,-.69],[.049,-.665]],std(0xb8bec6,.25,{metalness:.8}));
 return a});
// pair: jeans aur sneakers
const legs=[1,-1].map(s=>{const l=group(man,s*.12,1.02,0),k=group(l,0,-.48,0);
 lathe(l,[[.082,-.48],[.095,-.3],[.118,0]],jeans);
 ball(k,jeans,0,0,0,.082,.085,.082);
 lathe(k,[[.065,-.45],[.072,-.3],[.082,0]],jeans);
 ball(k,shoeM,0,-.47,.06,.09,.07,.17);
 const so=box(.17,.04,.32,sole,0,-.52,.06,k);so.userData.real=true;
 l.userData.knee=k;return l});
limbs.splice(0,limbs.length,...arms,...legs);
})();
