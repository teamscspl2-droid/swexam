(()=>{
'use strict';
const root=document.documentElement,toggle=document.getElementById('motion-switch'),reduced=matchMedia('(prefers-reduced-motion: reduce)'),pref='swetark-stdp-main-motion';let choice=true,view='';
try{choice=localStorage.getItem(pref)!=='off'}catch{}
const enabled=()=>choice&&!reduced.matches;
function setting(){root.dataset.motion=enabled()?'on':'off';toggle.setAttribute('aria-pressed',String(enabled()));toggle.querySelector('span').textContent=reduced.matches?'Reduced motion':enabled()?'Motion on':'Motion off';toggle.disabled=reduced.matches;}
toggle.addEventListener('click',()=>{choice=!choice;try{localStorage.setItem(pref,choice?'on':'off')}catch{}setting()});reduced.addEventListener('change',setting);
function show(page){if(view===page)return;view=page;if(!enabled()||page!=='home')return;const m=document.getElementById('main'),nodes=page==='home'?[...m.querySelectorAll('.hero > div,.hero-signal,.phase')]:[...m.children].slice(0,7);nodes.forEach((el,i)=>{el.classList.add('enter');el.style.setProperty('--order',Math.min(i,6))});}

const main=document.getElementById('main'),fine=matchMedia('(hover: hover) and (pointer: fine)');
let frame=0,active=null,aimX=0,aimY=0;
const axes=[['arch-rx',0,-4,'deg'],['arch-ry',5,0,'deg'],['sky-x',-9,0,'px'],['sky-y',0,-6,'px'],['main-x',5,0,'px'],['main-y',0,4,'px'],['side-x',10,0,'px'],['side-y',0,7,'px'],['steps-x',15,0,'px'],['steps-y',0,8,'px']];
function resetArt(){cancelAnimationFrame(frame);frame=0;if(active)for(const [name] of axes)active.style.removeProperty('--'+name);active=null;}
main.addEventListener('pointermove',e=>{
 if(!enabled()||!fine.matches||e.pointerType==='touch')return;
 const art=e.target.closest('.hero-signal');if(!art)return;
 if(active!==art){resetArt();active=art;}
 aimX=e.clientX;aimY=e.clientY;
 if(!frame)frame=requestAnimationFrame(()=>{
  frame=0;if(!active?.isConnected||!enabled()){resetArt();return;}
  const b=active.getBoundingClientRect(),clamp=n=>Math.max(-1,Math.min(1,n));
  const x=clamp(2*(aimX-b.left)/b.width-1),y=clamp(2*(aimY-b.top)/b.height-1);
  for(const [name,dx,dy,unit] of axes)active.style.setProperty('--'+name,(x*dx+y*dy).toFixed(2)+unit);
 });
});
main.addEventListener('pointerout',e=>{if(active&&e.target.closest('.hero-signal')===active&&!(e.relatedTarget instanceof Node&&active.contains(e.relatedTarget)))resetArt();});
toggle.addEventListener('click',resetArt);
reduced.addEventListener('change',resetArt);
fine.addEventListener('change',resetArt);
document.addEventListener('signal:view',()=>{if(active&&!active.isConnected)resetArt();});
// On touch screens, keep the layered motion linked to a natural page scroll.
let scrollFrame=0;
function phoneArt(){
 if(scrollFrame)return;
 scrollFrame=requestAnimationFrame(()=>{
  scrollFrame=0;
  if(fine.matches||!enabled())return;
  const art=main.querySelector('.hero-signal');if(!art)return;
  const b=art.getBoundingClientRect();if(b.bottom<0||b.top>innerHeight)return;
  const y=Math.max(-1,Math.min(1,(innerHeight/2-b.top-b.height/2)/(innerHeight/2)));
  for(const [name,dx,dy,unit] of axes)art.style.setProperty('--'+name,(y*(dy||dx*.35)).toFixed(2)+unit);
 });
}
window.addEventListener('scroll',phoneArt,{passive:true});
window.addEventListener('resize',phoneArt,{passive:true});
toggle.addEventListener('click',phoneArt);
reduced.addEventListener('change',phoneArt);
document.addEventListener('signal:view',phoneArt);
document.addEventListener('signal:view',e=>show(e.detail.page));setting();show(document.getElementById('main').dataset.view);phoneArt();
})();
