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
  const bolts=[];
  if(document.body.classList.contains('home-page')){
    const group=document.createElementNS('http://www.w3.org/2000/svg','g');group.setAttribute('class','circuit-bolts');board.append(group);
    for(let i=0;i<3;i++){const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('opacity','0');group.append(path);bolts.push(path);}
  }
  let frame=0,last=0,elapsed=0,visible=false;
  let paused=reduced.matches||toggle?.getAttribute('aria-pressed')==='true';
  function draw(){
    bolts.forEach((bolt,i)=>{
      const clock=elapsed+i*1.4,phase=clock%4.2;
      if(phase>.46||reduced.matches){bolt.setAttribute('opacity','0');return;}
      const cycle=Math.floor(clock/4.2),signal=signals[(cycle*7+i*9+3)%signals.length],progress=phase/.46;
      const start=progress*Math.max(0,signal.length-90),points=[];
      // Compact QRS-like peaks with fine jitter along the circuit trace.
      const peaks=[0,.08,-.12,.22,-.1,.05,.15,-.2,1,-.85,.22,-.08,.12,-.35,.25,-.1,.06,0,0];
      const crackle=Math.floor(elapsed*28);
      for(let j=0;j<peaks.length;j++){
        const at=Math.min(signal.length,start+j*5),p=signal.path.getPointAtLength(at),q=signal.path.getPointAtLength(Math.min(signal.length,at+1));
        const length=Math.hypot(q.x-p.x,q.y-p.y)||1;
        const jitter=j===0||j===peaks.length-1?0:peaks[j]*5.4+Math.sin(crackle*2.3+j*4.1)*.65;
        points.push([p.x-(q.y-p.y)/length*jitter,p.y+(q.x-p.x)/length*jitter]);
      }
      bolt.setAttribute('d',points.map(([x,y],j)=>`${j?'L':'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' '));
      bolt.setAttribute('opacity',(Math.pow(Math.sin(progress*Math.PI),.7)*.82).toFixed(3));
    });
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
  function sync(){paused=reduced.matches||toggle?.getAttribute('aria-pressed')==='true';if(paused){stop();bolts.forEach(b=>b.setAttribute('opacity','0'));}else run();}
  if(toggle)new MutationObserver(sync).observe(toggle,{attributes:true,attributeFilter:['aria-pressed']});
  reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else run();});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)run();else stop();}).observe(board);
  draw();
}
