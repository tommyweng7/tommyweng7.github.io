const carousel=document.querySelector('.home-carousel');
if(carousel){
 const track=carousel.querySelector('.home-carousel-track'),cards=[...track.children],pause=carousel.querySelector('[data-carousel-pause]'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let position=0,target=null,width=0,frame=0,last=0,visible=true,hover=false,focused=false,manualPause=reduced.matches;
 const count=cards.length;
 function draw(){
  cards.forEach((card,i)=>{
   const delta=((i-position+count*1.5)%count+count)%count-count/2;
   const angle=delta*.58,depth=Math.cos(angle),distance=Math.abs(delta);
   const x=Math.sin(angle)*width*.47,y=distance*distance*9,z=(depth-1)*180;
   card.style.transform=`translate(-50%,-50%) translate3d(${x}px,${y}px,${z}px) rotateY(${-angle*27}deg) scale(${Math.max(.45,1-distance*.22)})`;
   card.style.opacity=String(Math.max(0,1-Math.pow(distance/2.8,1.4)));
   card.style.zIndex=String(100-Math.round(distance*25));
   card.style.pointerEvents=distance<2.45?'auto':'none';
   card.inert=distance>=2.45;
   card.toggleAttribute('data-centered',distance<.5);
  });
 }
 function tick(now){frame=0;const dt=Math.min((now-last)/1000||0,.05);last=now;
  if(target!==null){const diff=target-position;position+=diff*(1-Math.exp(-dt*7));if(Math.abs(diff)<.002){position=target;target=null;}}
  else if(!manualPause&&!hover&&!focused&&!reduced.matches)position+=dt*.22;
  draw();run();
 }
 function run(){if(!frame&&visible&&!document.hidden&&(target!==null||(!manualPause&&!hover&&!focused&&!reduced.matches))){last=performance.now();frame=requestAnimationFrame(tick);}}
 function stop(){cancelAnimationFrame(frame);frame=0;}
 function syncPause(){pause.textContent=manualPause?'Play':'Pause';pause.setAttribute('aria-label',manualPause?'Play project carousel':'Pause project carousel');}
 pause.addEventListener('click',()=>{manualPause=!manualPause;syncPause();if(manualPause&&target===null)stop();else run();});
 function step(direction){manualPause=true;syncPause();target=Math.round(position)+direction;if(reduced.matches){position=target;target=null;draw();}else run();}
 carousel.querySelector('[data-carousel-prev]').addEventListener('click',()=>step(-1));carousel.querySelector('[data-carousel-next]').addEventListener('click',()=>step(1));
 track.addEventListener('pointerenter',()=>{hover=true;});track.addEventListener('pointerleave',()=>{hover=false;run();});
 track.addEventListener('focusin',()=>{focused=true;});track.addEventListener('focusout',()=>{focused=track.contains(document.activeElement);queueMicrotask(()=>{focused=track.contains(document.activeElement);run();});});
 track.addEventListener('keydown',event=>{if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();step(event.key==='ArrowRight'?1:-1);}});
 new ResizeObserver(()=>{width=track.clientWidth;track.style.setProperty('--carousel-card-width',`${Math.max(200,Math.min(310,width*.48))}px`);draw();run();}).observe(track);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)run();else stop();}).observe(carousel);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else run();});reduced.addEventListener('change',()=>{manualPause=reduced.matches;syncPause();draw();run();});syncPause();
}
