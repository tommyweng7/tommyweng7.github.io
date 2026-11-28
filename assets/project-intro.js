(()=>{
 const root=document.documentElement,overlay=document.getElementById('project-intro');
 if(!overlay)return;
 if(!root.dataset.projectIntro){overlay.remove();return;}
 try{sessionStorage.setItem('tommy-project-intro','seen');}catch{}
 let done=false;const animations=[];
 const covered=[...document.body.children].filter(e=>e!==overlay&&!['SCRIPT','STYLE'].includes(e.tagName)&&!e.inert);
 covered.forEach(e=>e.inert=true);
 function finish(){if(done)return;done=true;animations.forEach(a=>a.cancel());delete root.dataset.projectIntro;covered.forEach(e=>e.inert=false);overlay.remove();document.dispatchEvent(new Event('portfolio-intro-complete'));}
 overlay.querySelector('button').addEventListener('click',finish);
 function escape(e){if(e.key==='Escape')finish();}
 document.addEventListener('keydown',escape);
 const media=matchMedia('(prefers-reduced-motion: reduce)');media.addEventListener('change',()=>{if(media.matches)finish();},{once:true});
 const loaded=Promise.all([...overlay.querySelectorAll('img')].map(img=>img.decode().catch(()=>{})));
 Promise.race([loaded,new Promise(resolve=>setTimeout(resolve,450))]).then(()=>{
  if(done)return;
  const tiles=[...overlay.querySelectorAll('.project-intro-tile')];
  const hold=2400;
  tiles.forEach((tile,i)=>{
   const row=Math.floor(i/3),direction=row===1?1:-1;
   const base=getComputedStyle(tile).transform;
   const matrix=new DOMMatrixReadOnly(base);
   // Each row unlocks slightly, then all three tiles travel on the same rail.
   const unlocked=`translate(${matrix.m41+direction*16}px,${matrix.m42+(row-1)*14}px)`;
   const out=`translate(${matrix.m41+direction*(innerWidth+420)}px,${matrix.m42+(row-1)*14}px)`;
   animations.push(tile.animate([
    {transform:base,opacity:1,offset:0},
    {transform:unlocked,opacity:1,offset:.2,easing:'cubic-bezier(.65,0,.25,1)'},
    {transform:out,opacity:1,offset:.88},
    {transform:out,opacity:0,offset:1}
   ],{delay:hold+row*90,duration:1350,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'}));
  });
  const fade=overlay.animate([{opacity:1},{opacity:0}],{delay:hold+850,duration:1050,fill:'forwards'});animations.push(fade);fade.finished.then(finish).catch(()=>{});
 });
 setTimeout(finish,6000);
})();
