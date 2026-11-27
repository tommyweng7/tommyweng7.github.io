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

// Seek the initial viewing position once; visitors can still scrub back to zero.
document.querySelectorAll('video[data-start-time]').forEach(video=>{
 const seek=()=>{const start=Number(video.dataset.startTime);if(Number.isFinite(start)&&start>=0&&start<video.duration)video.currentTime=start;};
 if(video.readyState>=1)seek();else video.addEventListener('loadedmetadata',seek,{once:true});
});
