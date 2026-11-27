const network=document.querySelector('.project-network');
if(network){
  const nodes=[...network.querySelectorAll('.featured-project')];
  const circles=nodes.map(node=>node.querySelector('.project-cover'));
  const svg=network.querySelector('.network-lines');
  const paths=[...svg.querySelectorAll('path')];
  const particleLayer=svg.querySelector('.network-particles');
  let particles=[],fieldWidth=0,fieldHeight=0;
  function seedParticles(){
    const count=Math.max(48,Math.min(260,Math.round(fieldWidth*fieldHeight/3600)));
    if(particles.length===count)return;
    let seed=1937;
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    particleLayer.replaceChildren();
    particles=Array.from({length:count},()=>{
      const dot=document.createElementNS('http://www.w3.org/2000/svg','circle');
      const particle={dot,u:random(),v:random(),phase:random()*Math.PI*2,speed:10+random()*14,opacity:.5+random()*.3};
      dot.setAttribute('r',(1.35+random()*1.65).toFixed(2));
      dot.setAttribute('fill',getComputedStyle(document.documentElement).getPropertyValue('--particle').trim()||'#6c747a');
      particleLayer.append(dot);
      return particle;
    });
  }
  function paintParticles(){
    const w=Math.max(1,fieldWidth-76),h=Math.max(1,fieldHeight-24);
    for(const p of particles){
      const x=38+p.u*w+Math.sin(elapsed*.7+p.phase)*26+Math.cos(elapsed*.31+p.phase)*8;
      const drift=p.v*h-elapsed*p.speed+Math.sin(elapsed*.45+p.phase)*16;
      const y=((drift%h)+h)%h;
      const edge=Math.min(1,y/28,(h-y)/28);
      p.dot.setAttribute('cx',x.toFixed(2));
      p.dot.setAttribute('cy',(12+y).toFixed(2));
      p.dot.setAttribute('opacity',(p.opacity*edge).toFixed(3));
    }
  }
  const toggle=document.querySelector('.network-toggle');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0,visible=false,paused=reduced.matches,anchors=[],offsets=nodes.map(()=>[0,0]);
  let elapsed=0,last=0;
  function paint(){
    paintParticles();
    const points=anchors.map(([x,y],i)=>[x+offsets[i][0],y+offsets[i][1]]);
    paths.forEach((path,i)=>{
      if(!points[i]||!points[i+1])return;
      const [x1,y1]=points[i],[x2,y2]=points[i+1],middle=(y1+y2)/2;
      path.setAttribute('d',`M${x1},${y1} C${x1},${middle} ${x2},${middle} ${x2},${y2}`);
    });
  }
  function measure(){
    const rect=network.getBoundingClientRect();
    fieldWidth=rect.width;fieldHeight=rect.height;
    svg.setAttribute('viewBox',`0 0 ${fieldWidth} ${fieldHeight}`);
    seedParticles();
    anchors=circles.map((circle,i)=>{const r=circle.getBoundingClientRect();return [r.left-rect.left+r.width/2-offsets[i][0],r.top-rect.top+r.height/2-offsets[i][1]];});
    paint();
  }
  function tick(now){
    frame=0;
    elapsed+=Math.min((now-last)/1000||0,.05);last=now;
    offsets=nodes.map((node,i)=>{
      const pace=.42+i*.035;
      const x=Math.sin(elapsed*pace+i*1.7)*7+Math.sin(elapsed*.19+i)*1.5;
      const y=Math.sin(elapsed*(pace*.82)+i*1.25)*11;
      node.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
      return [x,y];
    });
    paint();run();
  }
  function run(){if(!frame&&visible&&!paused&&!document.hidden){last=performance.now();frame=requestAnimationFrame(tick);}}
  function stop(){cancelAnimationFrame(frame);frame=0;}
  function updateControl(){if(!toggle)return;toggle.textContent=paused?'Resume Motion':'Pause Motion';toggle.setAttribute('aria-pressed',String(paused));}
  toggle?.addEventListener('click',()=>{paused=!paused;updateControl();if(paused)stop();else run();});
  reduced.addEventListener('change',()=>{paused=reduced.matches;updateControl();if(paused){stop();offsets=nodes.map(node=>{node.style.transform='none';return [0,0];});measure();}else run();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else run();});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)run();else stop();},{rootMargin:'80px'}).observe(network);
  new ResizeObserver(measure).observe(network);
  document.fonts.ready.then(measure);
  measure();updateControl();
}

// Hold the team photo longer, then cut through three selected build details.
document.querySelectorAll('[data-booth-cycle], [data-feature-cycle]').forEach(cover=>{
 const frames=[...cover.querySelectorAll('.booth-cycle-frame, .feature-cycle-frame')];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const durations=cover.hasAttribute('data-feature-cycle')?cover.dataset.durations.split(',').map(Number):[3000,1600,1600,1600];
 let index=0,timer=0,visible=false;
 const stop=()=>{clearTimeout(timer);timer=0;};
 function show(next){frames[index].classList.remove('is-current');index=next;frames[index].classList.add('is-current');cover.dataset.slide=String(index);if(frames[index].dataset.description)cover.setAttribute('aria-label',frames[index].dataset.description);}
 function run(){if(timer||!visible||document.hidden||reduced.matches)return;timer=setTimeout(async()=>{timer=0;const next=(index+1)%frames.length;const image=frames[next].querySelector('img');try{await image.decode();}catch{}if(!visible||document.hidden||reduced.matches)return;if(image.complete&&image.naturalWidth)show(next);run();},durations[index]);}
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)run();else stop();}).observe(cover);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else run();});
 reduced.addEventListener('change',()=>{stop();if(reduced.matches)show(0);else run();});
 cover.dataset.slide='0';
});
