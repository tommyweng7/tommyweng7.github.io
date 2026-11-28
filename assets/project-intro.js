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
  tiles.forEach((tile,i)=>{
   const x=Number(tile.dataset.x),y=Number(tile.dataset.y),base=getComputedStyle(tile).transform;
   const dx=x|| (i===4?-.2:.15),dy=y||(x<0?-.35:.4);
   const out=`translate(calc(-50% + ${dx*115}vw),calc(-50% + ${dy*120}vh)) rotate(${(x||1)*(18+i*3)}deg) scale(.72)`;
   animations.push(tile.animate([{transform:base,opacity:1,offset:0},{transform:base,opacity:1,offset:.4},{transform:out,opacity:0,offset:1}],{duration:2200+i*24,easing:'cubic-bezier(.55,0,.3,1)',fill:'forwards'}));
  });
  const fade=overlay.animate([{opacity:1,offset:0},{opacity:1,offset:.66},{opacity:0,offset:1}],{duration:2500,fill:'forwards'});animations.push(fade);fade.finished.then(finish).catch(()=>{});
 });
 setTimeout(finish,3800);
})();
