export const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));

// One signed spring controls a single edge. There is no opposite-edge curl.
export function edgeTarget(u){
  if(u<.28)return -Math.pow(clamp((.28-u)/.28,0,1),.75);
  if(u>.72)return Math.pow(clamp((u-.72)/.28,0,1),.75);
  return 0;
}

export function projectPoint(point,wordWidth,intro,curl,pointerY=.5,scrollDepth=0){
  const u=point[0]/wordWidth;
  let x=u*2-1;
  let y=(500-point[1])/1000;
  const perspective=1/(1+y*(.23*intro+.05*scrollDepth));
  x*=perspective;
  y*=perspective*(1+.1*intro+.06*scrollDepth);
  const magnitude=Math.min(Math.abs(curl),1.08);
  if(magnitude>.00001){
    const side=curl<0?-1:1;
    const distance=side<0?u:1-u;
    const edge=Math.pow(clamp(1-distance/.28,0,1),2.5);
    const bend=edge*magnitude;
    x-=side*.105*bend;
    y+=(pointerY-.5-y)*.12*bend;
    y-=.025*bend;
  }
  return [x,y];
}

export function springStep(value,velocity,target,dt){
  const previous=value;
  velocity+=(target-value)*230*dt;
  velocity*=Math.exp(-21*dt);
  value+=velocity*dt;
  if(target===0&&previous*value<0)return [0,0];
  if(Math.abs(value-target)<.00005&&Math.abs(velocity)<.0005)return [target,0];
  return [value,velocity];
}

// A broad traveling ripple follows the pointer like a waving flag.
export function flagPoint([x,y],u,v,px,py,strength,phase=0){
  if(strength<.00001)return [x,y];
  const dx=u-px,dy=v-py;
  const envelope=Math.exp(-dx*dx/.15-dy*dy/1.2);
  const wave=Math.sin(dx*15-phase)*.12+Math.sin(dx*27-phase*1.35)*.025;
  return [x+strength*.022*envelope*Math.sin(dx*12-phase*.8),y+strength*envelope*wave];
}
