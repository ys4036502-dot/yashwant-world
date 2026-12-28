/* Anime look: cel-shading aur kaali outline. Sabse aakhir mein load karein */
(()=>{
const steps=new Uint8Array([110,110,110,255,180,180,180,255,255,255,255,255]);
const grad=new T.DataTexture(steps,3,1,T.RGBAFormat);
grad.minFilter=grad.magFilter=T.NearestFilter;grad.needsUpdate=true;
const ink=new T.MeshBasicMaterial({color:0x0a0a12,side:T.BackSide}),made=new Map();
function toon(m){
 if(!(m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshStandardMaterial))return m;
 let n=made.get(m);
 if(!n){
  n=new T.MeshToonMaterial({gradientMap:grad,map:m.map,emissiveMap:m.emissiveMap,transparent:m.transparent,opacity:m.opacity,side:m.side,vertexColors:m.vertexColors});
  // same Color object: paint shop aur raat ki khidkiyan chalti rahein
  n.color=m.color;n.emissive=m.emissive;made.set(m,n);
 }
 return n;
}
function outline(o){
 if(o.userData.real||o.userData.inked||!o.material.isMeshToonMaterial)return;o.userData.inked=true;
 const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();
 const size=g.boundingBox.getSize(new T.Vector3()).multiply(o.scale),mid=g.boundingBox.getCenter(new T.Vector3());
 if(Math.max(size.x,size.y,size.z)<.25)return;
 const line=new T.Mesh(g,ink);line.userData.isInk=true;
 for(const a of['x','y','z']){const k=1+.09/Math.max(size[a],.08);line.scale[a]=k;line.position[a]=mid[a]*(1-k)}
 o.add(line);
}
function paint(){
 const meshes=[];scene.traverse(o=>{if(o.isMesh&&!o.userData.isInk)meshes.push(o)});
 for(const o of meshes){if(o.userData.real)continue;if(!o.geometry.attributes.normal)o.geometry.computeVertexNormals();if(o.material!==roadM)o.material=toon(o.material)}
 for(const g of scene.children)if(g.isGroup&&g!==clouds){const list=[];g.traverse(o=>{if(o.isMesh&&!o.userData.isInk)list.push(o)});list.forEach(outline)}
 ink.visible=cfg.gfx>0;
}
renderer.toneMapping=T.NoToneMapping;
// flat cartoon sadak aur kam chamak wala footpath
roadM.map=null;roadM.color.set(0x474d5c);roadM.needsUpdate=true;
mat(0x9a9ea6).color.set(0x737985);
paint();scene.traverse(o=>{if(o.material)o.material.needsUpdate=true});
setInterval(paint,500);
// lag kam: door ke log aur gaadiyan draw na karein
const u0=update;
update=dt=>{u0(dt);const p=driving||me,far=[70,110,160][cfg.gfx];
 for(const o of [...pedestrians,...traffic])o.g.visible=Math.hypot(o.g.position.x-p.x,o.g.position.z-p.z)<far;};
 // GLB aur online dost baad mein aate hain
})();
