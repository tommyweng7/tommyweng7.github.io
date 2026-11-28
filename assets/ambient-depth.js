// Three lightweight depth planes: distant dust, mid-field points, and near glints.
const canvas=document.querySelector('.ambient-depth');
if(canvas){
 const ctx=canvas.getContext('2d'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const home=document.body.classList.contains('home-page');
 let width=0,height=0,frame=0,last=0,time=0,scroll=window.scrollY;
 let seed=4819;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const points=Array.from({length:240},(_,i)=>({x:random(),y:random(),phase:random()*Math.PI*2,layer:i%3,velocity:.75+random()*.5}));
 const planes=[{speed:.07,r:.8,alpha:.20,drift:5},{speed:.19,r:1.4,alpha:.29,drift:10},{speed:.38,r:2.2,alpha:.35,drift:16}];
 function paint(){
  ctx.clearRect(0,0,width,height);
  const count=home?(width<650?60:120):(width<650?125:points.length);
  for(let i=0;i<count;i++){
   const p=points[i],d=planes[p.layer],motion=reduced.matches?0:1;
   const drift=d.drift*(home?1:2);
   const x=p.x*width+Math.sin(time*(home?.18:.28)+p.phase)*drift*motion;
   const autonomous=time*drift*.55*p.velocity+Math.sin(time*.38+p.phase)*(home?0:drift*.35);
   const raw=p.y*(height+80)-scroll*d.speed*motion-autonomous*motion;
   const y=((raw%(height+80))+height+80)%(height+80)-40;
   ctx.beginPath();ctx.arc(x,y,d.r,0,Math.PI*2);ctx.fillStyle=`rgba(54,94,147,${d.alpha})`;ctx.fill();
  }
 }
 function tick(now){frame=0;if(document.hidden||reduced.matches)return;if(now-last>32){time+=Math.min((now-last)/1000,.05);last=now;paint();}frame=requestAnimationFrame(tick);}
 function run(){if(!frame&&!reduced.matches&&!document.hidden){last=performance.now();frame=requestAnimationFrame(tick);}}
 function resize(){width=innerWidth;height=innerHeight;const ratio=Math.min(devicePixelRatio||1,2);canvas.width=width*ratio;canvas.height=height*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);paint();run();}
 addEventListener('resize',resize,{passive:true});addEventListener('scroll',()=>{scroll=scrollY;run();},{passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else run();});
 reduced.addEventListener('change',()=>{cancelAnimationFrame(frame);frame=0;paint();run();});resize();
}
