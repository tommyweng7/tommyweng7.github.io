import {glyphs,advances} from './lettering.js';
import {clamp,projectPoint,flagPoint} from './name-motion.js?v=flag-ripple-3';

const canvas=document.getElementById('name-canvas');
const name=canvas.closest('.name');
const ctx=canvas.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const shapes=[];
let advance=0;
for(const letter of 'TOMMY WENG'){
  if(letter===' '){advance+=390;continue;}
  const offset=advance;
  shapes.push(glyphs[letter].map(path=>{
    const points=[];
    path.forEach((p,i)=>{
      const q=path[(i+1)%path.length];
      const count=Math.max(2,Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/65));
      for(let j=0;j<count;j++){const f=j/count;points.push([offset+p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f]);}
    });
    return points;
  }));
  advance+=advances[letter];
}
const wordWidth=advance-32;
let width=0,height=0,frame=0,last=0,start=0,wavePhase=0,intro=reduced.matches?1:0;
let curl=0,velocity=0,target=0,pointerY=.5,pointerX=.5,hoverX=.5,hoverY=.5,hovered=false,scrollDepth=0,scrollTarget=0;
const duration=3000;
const scrollText=[...document.querySelectorAll('.scroll-text')].map(element=>({element,anchor:element.parentElement,top:0,depth:0,target:0}));

function draw(){
  if(!ctx||!width)return;
  ctx.clearRect(0,0,width,height);
  ctx.fillStyle=getComputedStyle(canvas).color;
  // Fixed bounds keep the far edge still during hover.
  const sx=(width-6)/2.4,sy=(height-26)/1.65;
  for(const shape of shapes){
    ctx.beginPath();
    for(const path of shape){
      path.forEach((point,i)=>{
        const base=projectPoint(point,wordWidth,intro,0,pointerY,scrollDepth);
        const [x,y]=flagPoint(base,point[0]/wordWidth,(1000-point[1])/1000,hoverX,hoverY,curl,wavePhase);
        const px=width/2+x*sx,py=height/2+y*sy;
        i?ctx.lineTo(px,py):ctx.moveTo(px,py);
      });
      ctx.closePath();
    }
    ctx.fill('evenodd');
  }
  name.dataset.ready='true';
}
function tick(now){
  const dt=Math.min((now-last)/1000||1/60,1/30);last=now;
  if(!reduced.matches)wavePhase+=dt*5.2;
  if(!start)start=now;
  const t=clamp((now-start)/duration,0,1);
  intro=reduced.matches?1:t*t*(3-2*t);
  if(reduced.matches){curl=target=velocity=0;}
  else {
    curl+=(target-curl)*(1-Math.exp(-dt/.13));
    if(Math.abs(target-curl)<.00005)curl=target;
  }
  const ease=1-Math.exp(-dt/.12);
  hoverX+=(pointerX-hoverX)*(1-Math.exp(-dt/.2));
  hoverY+=(pointerY-hoverY)*(1-Math.exp(-dt/.2));
  scrollDepth=reduced.matches?0:scrollDepth+(scrollTarget-scrollDepth)*ease;
  let scrolling=Math.abs(scrollTarget-scrollDepth)>.0001;
  for(const item of scrollText){
    item.depth=reduced.matches?0:item.depth+(item.target-item.depth)*ease;
    item.element.style.setProperty('--scroll-depth',item.depth.toFixed(4));
    if(Math.abs(item.target-item.depth)>.0001)scrolling=true;
  }
  draw();
  if(!reduced.matches&&(t<1||hovered||curl!==target||velocity!==0||scrolling||Math.abs(pointerX-hoverX)>.0001||Math.abs(pointerY-hoverY)>.0001))frame=requestAnimationFrame(tick);
  else frame=0;
}
function run(){if(!frame){last=performance.now();frame=requestAnimationFrame(tick);}}
function resize(){
  const box=canvas.getBoundingClientRect();width=box.width;height=box.height;
  const ratio=Math.min(devicePixelRatio||1,2);
  canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
  ctx?.setTransform(ratio,0,0,ratio,0,0);draw();
  measureText();
}
function measureText(){
  scrollText.forEach(item=>{item.top=item.anchor.getBoundingClientRect().top+window.scrollY;});
  updateScroll();
}
function updateScroll(){
  const scroll=window.scrollY;
  scrollTarget=reduced.matches?0:clamp(scroll/Math.max(height+80,1),0,1);
  for(const item of scrollText){
    const onset=Math.max(0,item.top-innerHeight*.9);
    item.target=reduced.matches?0:clamp((scroll-onset)/(innerHeight*.9),0,1);
  }
  run();
}
canvas.addEventListener('pointermove',event=>{
  if(reduced.matches||event.pointerType==='touch')return;
  const box=canvas.getBoundingClientRect();
  pointerX=clamp((event.clientX-box.left)/box.width,0,1);
  hovered=true;target=1;
  pointerY=clamp((event.clientY-box.top)/box.height,0,1);
  run();
});
canvas.addEventListener('pointerleave',()=>{hovered=false;target=0;run();});
window.addEventListener('blur',()=>{hovered=false;target=0;run();});
reduced.addEventListener('change',()=>{if(reduced.matches){intro=1;curl=target=velocity=scrollDepth=0;}updateScroll();});
window.addEventListener('scroll',updateScroll,{passive:true});
window.addEventListener('resize',measureText,{passive:true});
document.fonts.ready.then(measureText);
new ResizeObserver(resize).observe(canvas);
resize();run();

// Let the name's perspective settle into view after the project montage.
document.addEventListener('portfolio-intro-complete',()=>{start=0;intro=reduced.matches?1:0;run();});
