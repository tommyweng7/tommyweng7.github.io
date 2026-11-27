const reduced=matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('[data-thumbnail-cycle]').forEach((tile,index)=>{
 const frames=[...tile.querySelectorAll('img')];let current=0,timer,visible=false,busy=false;
 const stop=()=>{clearTimeout(timer);timer=null;};
 const schedule=()=>{stop();if(visible&&!document.hidden&&!reduced.matches&&frames.length>1)timer=setTimeout(advance,2900+(index%3)*180);};
 async function advance(){if(busy)return;busy=true;const next=(current+1)%frames.length,img=frames[next];
 try{if(img.dataset.src){img.src=img.dataset.src;delete img.dataset.src;}await img.decode();if(visible&&!document.hidden&&!reduced.matches){frames[current].classList.remove('is-current');img.classList.add('is-current');current=next;}}catch{}finally{busy=false;schedule();}}
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule();},{rootMargin:'80px'}).observe(tile);
 document.addEventListener('visibilitychange',schedule);reduced.addEventListener('change',schedule);
});
