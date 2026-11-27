const dialog=document.getElementById('detail-dialog');
dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog){const b=dialog.getBoundingClientRect();if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)dialog.close();}});

const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
// Each section develops into focus once; geometry stays fixed while scrolling.
const revealElements=[...document.querySelectorAll('[data-reveal]')];
let revealObserver;
function revealAll(){
  revealObserver?.disconnect();
  revealElements.forEach(element=>element.classList.add('is-visible'));
}
if(!reducedMotion.matches&&'IntersectionObserver' in window){
  revealObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(!entry.isIntersecting)return;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    });
  },{threshold:.08,rootMargin:'0px 0px -16px 0px'});
  revealElements.forEach(element=>revealObserver.observe(element));
  document.body.classList.add('motion-ready');
}else revealAll();
document.addEventListener('focusin',event=>{
  const element=event.target.closest('[data-reveal]');
  if(element){element.classList.add('is-visible');revealObserver?.unobserve(element);}
});
reducedMotion.addEventListener('change',()=>{
  if(reducedMotion.matches){
    revealAll();
  }
});

// The crop gently follows the pointer; card edges and text remain stationary.
document.querySelectorAll('.project-link').forEach(link=>{
  const cover=link.querySelector('.project-cover');
  let frame=0,x=50,y=50;
  function paint(){cover.style.setProperty('--image-x',`${x}%`);cover.style.setProperty('--image-y',`${y}%`);frame=0;}
  function schedule(){if(!frame)frame=requestAnimationFrame(paint);}
  link.addEventListener('pointermove',event=>{
    if(reducedMotion.matches||event.pointerType==='touch')return;
    const box=cover.getBoundingClientRect();
    x=Math.min(80,Math.max(20,100*(event.clientX-box.left)/box.width));
    y=Math.min(80,Math.max(20,100*(event.clientY-box.top)/box.height));
    schedule();
  });
  link.addEventListener('pointerleave',()=>{x=y=50;schedule();});
});
