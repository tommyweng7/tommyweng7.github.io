const board=document.querySelector('.circuit-board');
if(board){
  const layer=board.querySelector('.circuit-signals');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const toggle=document.querySelector('.network-toggle');
  const signals=[...board.querySelectorAll('.circuit-traces path')].map((path,i)=>{
    const dot=document.createElementNS('http://www.w3.org/2000/svg','g');
    const halo=document.createElementNS('http://www.w3.org/2000/svg','circle');
    halo.setAttribute('r','6');halo.setAttribute('opacity','.13');
    const core=document.createElementNS('http://www.w3.org/2000/svg','circle');
    core.setAttribute('r','2.3');
    dot.append(halo,core);layer.append(dot);
    return {path,dot,length:path.getTotalLength(),speed:65+(i%5)*17,phase:(i*.381966)%1,reverse:i%3===0};
  });
  let frame=0,last=0,elapsed=0,visible=false;
  let paused=reduced.matches||toggle?.getAttribute('aria-pressed')==='true';
  function draw(){
    signals.forEach(signal=>{
      const distance=(elapsed*signal.speed+signal.phase*signal.length)%(signal.length+100);
      if(distance>signal.length){signal.dot.setAttribute('opacity','0');return;}
      const point=signal.path.getPointAtLength(signal.reverse?signal.length-distance:distance);
      const fade=Math.min(1,distance/14,(signal.length-distance)/14);
      signal.dot.setAttribute('opacity',fade.toFixed(3));
      signal.dot.setAttribute('transform',`translate(${point.x.toFixed(2)} ${point.y.toFixed(2)})`);
    });
  }
  function tick(now){frame=0;elapsed+=Math.min((now-last)/1000||0,.05);last=now;draw();run();}
  function run(){if(!frame&&visible&&!paused&&!document.hidden){last=performance.now();frame=requestAnimationFrame(tick);}}
  function stop(){cancelAnimationFrame(frame);frame=0;}
  function sync(){paused=reduced.matches||toggle?.getAttribute('aria-pressed')==='true';if(paused)stop();else run();}
  if(toggle)new MutationObserver(sync).observe(toggle,{attributes:true,attributeFilter:['aria-pressed']});
  reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else run();});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)run();else stop();}).observe(board);
  draw();
}
