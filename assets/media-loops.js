const reduced=matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('[data-media-loop]').forEach(image=>{
 const update=()=>{image.src=reduced.matches?image.dataset.mediaPoster:image.dataset.mediaLoop;};
 reduced.addEventListener('change',update);update();
});
document.querySelectorAll('[data-video-loop]').forEach(video=>{
 video.muted=true;
 const update=()=>{if(reduced.matches){video.pause();video.controls=true;}else{video.controls=false;video.play().catch(()=>{video.controls=true;});}};
 reduced.addEventListener('change',update);update();
});
