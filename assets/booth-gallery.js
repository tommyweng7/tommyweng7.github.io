const links=[...document.querySelectorAll('[data-gallery-image]')];
const viewer=document.querySelector('#booth-lightbox');
if(viewer){
 const image=viewer.querySelector('[data-gallery-full]');
 const count=viewer.querySelector('[data-gallery-count]');
 let current=0;
 const show=index=>{
  current=(index+links.length)%links.length;
  image.src=links[current].href;
  image.alt=`${viewer.dataset.gallerySubject||'Evolution of Music Booth'} photo ${current+1}`;
  count.textContent=`${current+1} / ${links.length}`;
 };
 links.forEach((link,i)=>link.addEventListener('click',event=>{event.preventDefault();show(i);viewer.showModal();}));
 viewer.querySelector('[data-gallery-close]').addEventListener('click',()=>viewer.close());
 viewer.querySelector('[data-gallery-prev]').addEventListener('click',()=>show(current-1));
 viewer.querySelector('[data-gallery-next]').addEventListener('click',()=>show(current+1));
 viewer.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'){event.preventDefault();show(current-1);}if(event.key==='ArrowRight'){event.preventDefault();show(current+1);}});
 viewer.addEventListener('click',event=>{if(event.target===viewer)viewer.close();});
 viewer.addEventListener('close',()=>{image.removeAttribute('src');links[current].focus({preventScroll:true});});
}
const launch=document.querySelector('[data-tour-launch]');
launch?.addEventListener('click',()=>{
 const frame=document.createElement('iframe');
 frame.src='https://drive.google.com/file/d/1rb_O1vKy8e892fz6GWnzFRHaxBSjcdTm/preview';
 frame.title='Evolution of Music Booth Tour';
 frame.allow='autoplay; fullscreen';
 frame.allowFullscreen=true;
 document.querySelector('[data-tour-player]').replaceChildren(frame);
});
