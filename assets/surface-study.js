const canvas=document.getElementById('surface-canvas');
const figure=canvas.closest('.surface-study');
const button=figure.querySelector('.surface-toggle');
const ctx=canvas.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let width=0,height=0,frame=0,last=0,time=0,visible=true,animate=!reduced.matches;
let yaw=.58,targetYaw=.58;
function project(u,v){
  const z=Math.sin(u*.85+time*.35)*Math.cos(v*.72-time*.2)*.7+Math.sin(u*.4+v*.5+time*.3)*.22;
  const x=u*Math.cos(yaw)+v*Math.sin(yaw),y=v*Math.cos(yaw)-u*Math.sin(yaw);
  const scale=Math.min(width/11.8,height/6.4);
  return [width*.51+x*scale,height*.53+y*scale*.45-z*scale*1.38];
}
function draw(){
  if(!ctx||!width||!height)return;
  ctx.clearRect(0,0,width,height);
  const segments=28,samples=40;
  for(let i=0;i<=segments;i++){
    const fixed=-4+i/segments*8;
    for(let axis=0;axis<2;axis++){
      ctx.beginPath();
      for(let j=0;j<=samples;j++){
        const t=-4+j/samples*8,[x,y]=project(axis?fixed:t,axis?t:fixed);
        if(j)ctx.lineTo(x,y);else ctx.moveTo(x,y);
      }
      ctx.strokeStyle=i===14?'#86b2ff':axis?'rgba(117,154,212,.53)':'rgba(171,195,231,.42)';
      ctx.lineWidth=i===14?1.2:.65;ctx.stroke();
    }
  }
  figure.dataset.ready='true';
}
function tick(now){
  frame=0;
  const dt=Math.min((now-last)/1000||0, .05);last=now;
  if(animate)time+=dt;
  yaw+=(targetYaw-yaw)*.055;
  draw();
  if(visible&&!document.hidden&&(animate||Math.abs(targetYaw-yaw)>.0001))frame=requestAnimationFrame(tick);
}
function run(){if(!frame&&visible&&!document.hidden){last=performance.now();frame=requestAnimationFrame(tick);}}
function state(){button.textContent=animate?'Pause ↔':'Animate ↔';button.setAttribute('aria-label',animate?'Pause surface animation':'Play surface animation');run();}
button.addEventListener('click',()=>{animate=!animate;state();});
canvas.addEventListener('pointermove',event=>{
  if(reduced.matches||event.pointerType==='touch')return;
  const r=canvas.getBoundingClientRect();targetYaw=.58+((event.clientX-r.left)/r.width-.5)*.25;run();
});
canvas.addEventListener('pointerleave',()=>{targetYaw=.58;run();});
reduced.addEventListener('change',()=>{animate=!reduced.matches;targetYaw=.58;state();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else run();});
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible){cancelAnimationFrame(frame);frame=0;}else run();}).observe(figure);
new ResizeObserver(()=>{
  const r=canvas.getBoundingClientRect();width=r.width;height=r.height;
  const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
  ctx?.setTransform(dpr,0,0,dpr,0,0);draw();run();
}).observe(canvas);
state();
