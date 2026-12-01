(()=>{
  const by=(id)=>document.getElementById(id);
  const page=by('page'), scene=by('scene'), navy=by('navy'), mark=by('mark'), halo=by('halo'), lock=by('lockup'), slot=by('slot'), word=by('word'), dust=by('dust'), replay=by('replay'), skip=by('skip');
  const target=document.querySelector('.top .brand-logo');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let run=0, running=false, animations=[], timer;
  const timing={arrive:950, reveal:1270, hold:2000, dock:1560};
  const glide='cubic-bezier(.40,0,.20,1)';
  const center=(r)=>[r.left+r.width/2,r.top+r.height/2];
  function motion(el, frames, duration, easing=glide, delay=0){
    const a=el.animate(frames,{duration,easing,delay,fill:'both'});
    animations.push(a);
    return a.finished.catch(()=>{});
  }
  function finish(focus=false){
    ++run; running=false; if(timer){clearTimeout(timer.handle);timer.resolve();timer=null;} document.documentElement.classList.remove("intro-boot");
    scene.hidden=true; replay.hidden=false;
    animations.forEach(a=>a.cancel()); animations=[];
    dust.replaceChildren(); target.classList.remove('motion-target-hidden'); page.inert=false;
    if(focus) replay.focus({preventScroll:true});
  }
  const pose=(x=0,y=0,s=1)=>'translate(-50%, -50%) translate('+x+'px,'+y+'px) scale('+s+')';
  function vapor(){
    const bounds=word.getBoundingClientRect();
    for(let i=0;i<58;i++){
      const dot=document.createElement('i'), u=((i*73+21)%191)/191, v=((i*37+19)%101)/101;
      const size=i%6===0?2.2:1.2;
      dot.style.cssText='left:'+(bounds.left+u*bounds.width)+'px;top:'+(bounds.top+v*bounds.height)+'px;width:'+size+'px;height:'+size+'px';
      dust.append(dot);
      motion(dot,[{opacity:0,transform:'translate(0,0)'},{offset:.23,opacity:.55},{opacity:0,transform:'translate('+(14+u*41)+'px,'+(-13-v*43)+'px) scale(.22)'}],850+(i%7)*33,'ease-out',i%9*14);
    }
  }
  async function play(){
    if(running||typeof mark.animate!=='function')return;
    const id=++run; running=true; page.inert=true;
    window.scrollTo(0,0);
    scene.hidden=false; document.documentElement.classList.remove("intro-boot"); replay.hidden=true; lock.style.visibility='visible';
    // Keep the original header visible for layout measurement; the navy layer covers it.
    const [cx,cy]=center(scene.getBoundingClientRect());
    const initialBox=target.getBoundingClientRect();
    const introHeight=slot.getBoundingClientRect().height;
    const targetStyle=getComputedStyle(target);
    const dockFilter=targetStyle.filter;
    if(!initialBox.width||!initialBox.height||!introHeight){finish();return;}
    mark.style.height=introHeight+'px';
    mark.style.width=(introHeight*initialBox.width/initialBox.height)+'px';
    mark.style.objectPosition=targetStyle.objectPosition;
    target.classList.add('motion-target-hidden');
    let [x,y]=center(slot.getBoundingClientRect());
    x-=cx; y-=cy;
    const settled=pose(x,y);
    await Promise.all([
      motion(mark,[{transform:pose(0,12,.84),opacity:0},{transform:pose(),opacity:1}],timing.arrive),
      motion(halo,[{opacity:0,scale:.84},{opacity:1,scale:1}],timing.arrive)
    ]);
    if(id!==run)return;
    await Promise.all([
      motion(mark,[{transform:pose(),opacity:1},{transform:settled,opacity:1}],timing.reveal),
      motion(word,[{transform:'translateX(-105%)',opacity:0},{offset:.16,opacity:1},{transform:'translateX(0)',opacity:1}],timing.reveal)
    ]);
    if(id!==run)return;
    await new Promise(resolve=>{timer={resolve,handle:setTimeout(resolve,timing.hold)};});
    if(id!==run)return;
    const to=target.getBoundingClientRect(), [tx,ty]=center(to);
    const [fx,fy]=center(scene.getBoundingClientRect());
    const resting=pose(tx-fx,ty-fy,to.height/introHeight);
    vapor();
    const dock=motion(mark,[{transform:settled,opacity:1,filter:'drop-shadow(0 12px 28px #d8a76c44)'},{transform:resting,opacity:1,filter:dockFilter}],timing.dock,'cubic-bezier(.42,0,.23,1)');
    motion(word,[{opacity:1,transform:'translateX(0)',filter:'blur(0px)'},{opacity:0,transform:'translate(17px,-14px) scale(1.03)',filter:'blur(12px)'}],850,'cubic-bezier(.30,.10,.28,1)');
    motion(navy,[{opacity:1},{opacity:1,offset:.27},{opacity:0}],timing.dock);
    motion(halo,[{opacity:1},{opacity:0}],900);
    motion(page,[{opacity:0},{opacity:1}],950,glide,470);
    await dock;
    if(id===run)finish();
  }
  skip.addEventListener('click',()=>finish(true)); replay.addEventListener('click',()=>play().catch(()=>finish()));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&running)finish(true);});
  window.addEventListener('resize',()=>{if(running)finish();});
  window.addEventListener('scroll',()=>{if(running&&scrollY>0)finish();},{passive:true});
  reduced.addEventListener('change',e=>{if(e.matches&&running)finish();});
  if(!reduced.matches){
    const ready=mark.decode?mark.decode().catch(()=>{}):Promise.resolve();
    ready.then(play).catch(()=>finish());
  }
})();
(()=>{
  const halo=document.getElementById('cursor-halo');
  const enabled=matchMedia('(any-hover:hover) and (any-pointer:fine) and (prefers-reduced-motion:no-preference) and (forced-colors:none)');
  const followTime=54; // Lower values make the ring catch up faster.
  let frame=0,lastTime=0,x=0,y=0,aimX=0,aimY=0,pressed=false,visible=false;
  function draw(now){
    frame=0;
    const dt=lastTime?Math.min(now-lastTime,48):16;
    lastTime=now;
    const amount=1-Math.exp(-dt/followTime);
    x+=(aimX-x)*amount;y+=(aimY-y)*amount;
    const moving=Math.hypot(aimX-x,aimY-y)>.12;
    if(!moving){x=aimX;y=aimY;lastTime=0;}
    halo.style.transform='translate3d('+x+'px,'+y+'px,0)';
    if(moving)frame=requestAnimationFrame(draw);
  }
  function hide(){
    if(frame)cancelAnimationFrame(frame);
    frame=0;lastTime=0;pressed=false;visible=false;halo.dataset.state='off';
  }
  function move(e){
    if(!enabled.matches||e.pointerType!=='mouse'){hide();return;}
    if(e.target.closest('input,textarea,[contenteditable=true]')){hide();return;}
    aimX=e.clientX;aimY=e.clientY;
    if(!visible){visible=true;x=aimX;y=aimY;draw(performance.now());}
    else if(!frame&&(x!==aimX||y!==aimY))frame=requestAnimationFrame(draw);
    halo.dataset.state=pressed?'press':e.target.closest('button:not(:disabled),a[href],summary')?'hover':'idle';
  }
  window.addEventListener('pointermove',move,{passive:true});
  window.addEventListener('pointerover',move,{passive:true});
  window.addEventListener('pointerdown',e=>{pressed=true;move(e);},{passive:true});
  window.addEventListener('pointerup',e=>{pressed=false;move(e);},{passive:true});
  window.addEventListener('pointercancel',hide);
  document.documentElement.addEventListener('pointerleave',hide);
  window.addEventListener('blur',hide);
  enabled.addEventListener('change',hide);
})();
