(()=>{
const hud=document.getElementById('hud');
let s={km:0,top:0};
try{Object.assign(s,JSON.parse(localStorage.getItem('yw-extra')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('yw-extra',JSON.stringify(s))}catch(e){}};
const bar=document.createElement('div');
bar.style.cssText='position:fixed;left:8px;top:200px;display:flex;flex-direction:column;gap:6px;font:700 12px system-ui;text-shadow:0 1px 3px #000';
hud.appendChild(bar);
const add=(text,fn)=>{const b=document.createElement('button');b.textContent=text;b.style.cssText='min-width:64px;height:40px;font-size:13px';b.onclick=fn;bar.appendChild(b);return b};
const toast=t=>{const e=document.getElementById('toast');e.textContent=t;setTimeout(()=>{if(e.textContent===t)e.textContent=''},2500)};

// Horn
let ac;
add('Horn',()=>{const A=window.AudioContext||window.webkitAudioContext;if(!A||!cfg.sound)return;ac=ac||new A();ac.resume();
 for(const f of [370,466]){const o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=f;g.gain.value=.08;o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.45)}});

// Radio: phone se apne gaane
const player=new Audio(),pick=document.createElement('input');
pick.type='file';pick.accept='audio/*';pick.multiple=true;pick.style.display='none';pick.setAttribute('aria-label','Choose music files');document.body.appendChild(pick);
let resume=false,songs=[],n=0,currentUrl='';
player.volume=.7;
window.addEventListener('yw-state',e=>{if(e.detail!=='play'){resume=resume||!!(songs.length&&!player.paused);player.pause()}else if(resume){resume=false;player.play().catch(()=>{})}});
window.addEventListener('yw-volume',e=>{player.volume=Math.max(0,Math.min(1,Number(e.detail)||0))});
const play=()=>{if(!songs.length)return;const f=songs[n%songs.length];if(currentUrl)URL.revokeObjectURL(currentUrl);currentUrl=URL.createObjectURL(f);player.src=currentUrl;player.play().catch(()=>toast('Gaana nahi chala'));toast('♪ '+f.name)};
pick.onchange=()=>{if(pick.files.length){songs=[...pick.files];n=0;play();radio.textContent='Next ♪'}};
player.onended=()=>{n++;play()};
const radio=add('Radio',()=>{if(!songs.length)pick.click();else{n++;play()}});
add('Stop ♪',()=>{resume=false;player.pause();player.currentTime=0;if(currentUrl){URL.revokeObjectURL(currentUrl);currentUrl=''}toast('Radio stopped')});
window.addEventListener('pagehide',()=>{player.pause();if(currentUrl)URL.revokeObjectURL(currentUrl)});

// Trip meter aur badges
const info=document.createElement('div');bar.appendChild(info);
const badges=[[1,'Naya Driver'],[5,'Sheher ka Musafir'],[20,'Highway King'],[50,'Yashwant World Legend']];
let ticks=0;
setInterval(()=>{
 if(hud.classList.contains('hide')||document.querySelector('.screen:not(.hide)'))return;
 const v=Math.abs(parseFloat(document.getElementById('speed').textContent))||0,old=s.km;
 s.km+=v/7200;
 for(const [k,name] of badges)if(old<k&&s.km>=k)toast('Badge mila: '+name);
 if(v>s.top)s.top=v;
 info.innerHTML=s.km.toFixed(2)+' km<br>Top '+Math.round(s.top);
 if(++ticks%10===0)save();
},500);
})();
// Tirchi screen par extra buttons ek line mein, taaki controls na dhakein
(()=>{const bar=document.getElementById('hud').lastElementChild,q=matchMedia('(orientation:landscape)');
const fit=()=>{bar.style.flexDirection=q.matches?'row':'column';bar.style.top=q.matches?'124px':'200px'};
q.addEventListener('change',fit);fit()})();
