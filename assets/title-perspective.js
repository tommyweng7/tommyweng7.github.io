import {titleGlyphs} from './title-glyphs.js';

const canvas=document.getElementById('title-perspective');
const title=canvas?.closest('.name');
const ctx=canvas?.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
if(canvas&&title&&ctx){
  let width=0,height=0,frame=0,last=0,started=null,progress=reduced.matches?1:0;
  let curl=0,velocity=0,target=0,visible=true;
  const duration=3000;
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const smooth=t=>t*t*(3-2*t);
  function project([u,v]){
    const horizontal=u*2-1;
    const perspective=1/(1+.20*v*progress);
    let x=horizontal*perspective;
    let y=v*(1+.10*progress)+.20*(1-horizontal*horizontal)*progress;
    // Only the edge nearest the pointer changes; the other side stays fixed.
    if(Math.abs(curl)>.00001){
      const side=curl<0?-1:1;
      const distance=side<0?u:1-u;
      const edge=Math.pow(clamp(1-distance/.26,0,1),2.5)*Math.abs(curl);
      x-=side*.10*edge;
      y-=.11*edge;
      y+=(v-.5)*.10*edge;
    }
    return [width*.5+x*(width-8)*.5,height*(.075+y*.64)];
  }
  function draw(){
    if(!width||!height)return;
    ctx.clearRect(0,0,width,height);
    for(const glyph of titleGlyphs){
      ctx.fillStyle=glyph.accent?'#689dff':'#f4f6fa';
      ctx.beginPath();
      for(const path of glyph.paths){
        path.forEach((p,i)=>{const [x,y]=project(p);i?ctx.lineTo(x,y):ctx.moveTo(x,y);});
        ctx.closePath();
      }
      ctx.fill('evenodd');
    }
    title.dataset.ready='true';
  }
  function tick(now){
    frame=0;
    if(started===null)started=now;
    const dt=Math.min((now-last)/1000||1/60,1/30);last=now;
    const t=clamp((now-started)/duration,0,1);
    progress=reduced.matches?1:smooth(t);
    if(reduced.matches){curl=velocity=target=0;}
    else {
      velocity+=(target-curl)*185*dt;
      velocity*=Math.exp(-19*dt);
      curl+=velocity*dt;
      if(Math.abs(curl-target)<.00004&&Math.abs(velocity)<.0004){curl=target;velocity=0;}
    }
    draw();
    if(!reduced.matches&&(t<1||curl!==target||velocity!==0))run();
  }
  function run(){if(!frame&&visible&&!document.hidden){last=performance.now();frame=requestAnimationFrame(tick);}}
  canvas.addEventListener('pointermove',event=>{
    if(reduced.matches||event.pointerType==='touch')return;
    const rect=canvas.getBoundingClientRect();const u=clamp((event.clientX-rect.left)/rect.width,0,1);
    target=u<.26?-smooth((.26-u)/.26):u>.74?smooth((u-.74)/.26):0;
    run();
  });
  function release(){target=0;run();}
  canvas.addEventListener('pointerleave',release);
  window.addEventListener('blur',release);
  reduced.addEventListener('change',()=>{if(reduced.matches){progress=1;curl=velocity=target=0;draw();}run();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else run();});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)run();else{cancelAnimationFrame(frame);frame=0;}}).observe(title);
  new ResizeObserver(()=>{
    const rect=canvas.getBoundingClientRect();width=rect.width;height=rect.height;
    const ratio=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);draw();run();
  }).observe(title);
}
