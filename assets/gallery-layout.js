// Pack the existing reading order into a grid with natural-height thumbnail cards.
document.querySelectorAll('.compact-index .project-index-grid').forEach(grid=>{
 if(!window.ResizeObserver)return;
 grid.classList.add('gallery-masonry');
 const cards=[...grid.children];let pending;
 const layout=()=>{
  cancelAnimationFrame(pending);pending=requestAnimationFrame(()=>{
   const style=getComputedStyle(grid),row=parseFloat(style.gridAutoRows),gap=parseFloat(style.rowGap)||0;
   if(!Number.isFinite(row)||row<=0)return;
   for(const card of cards){const height=card.getBoundingClientRect().height+(parseFloat(getComputedStyle(card).marginBottom)||0);card.style.gridRowEnd=`span ${Math.max(1,Math.ceil((height+gap)/(row+gap)))}`;}
  });
 };
 const observer=new ResizeObserver(layout);cards.forEach(card=>observer.observe(card));
 document.fonts?.ready.then(layout);layout();
});
