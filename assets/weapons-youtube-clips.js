// Official YouTube player API; only the selected excerpt plays, and offscreen players pause.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let api;
function loadAPI(){
 if(window.YT?.Player)return Promise.resolve(window.YT);
 if(!api)api=new Promise(resolve=>{
  const previous=window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady=()=>{previous?.();resolve(window.YT);};
  const script=document.createElement('script');script.src='https://www.youtube.com/iframe_api';script.async=true;document.head.append(script);
 });return api;
}
document.querySelectorAll('[data-youtube-clip]').forEach(tile=>{
 let player,visible=false,initializing=false;
 const start=Number(tile.dataset.start),end=Number(tile.dataset.end),videoId=tile.dataset.videoId;
 const excerpt={videoId,startSeconds:start,endSeconds:end};
 const observer=new IntersectionObserver(async entries=>{
  visible=entries[0].isIntersecting;
  if(player){if(visible&&!reduced.matches)player.playVideo();else player.pauseVideo();return;}
  if(!visible||initializing)return;initializing=true;
  const YT=await loadAPI();
  player=new YT.Player(tile.querySelector('[data-youtube-target]').id,{
   host:'https://www.youtube-nocookie.com',width:'100%',height:'100%',videoId,
   playerVars:{start,end,autoplay:reduced.matches?0:1,mute:1,controls:1,playsinline:1,rel:0,origin:location.origin},
   events:{
    onReady:({target})=>{tile.classList.add('is-ready');const frame=target.getIframe();frame.title=tile.dataset.clipTitle;frame.referrerPolicy='strict-origin-when-cross-origin';target.mute();if(visible&&!reduced.matches)target.loadVideoById(excerpt);else target.cueVideoById(excerpt);},
    onStateChange:({data,target})=>{if(data===YT.PlayerState.PLAYING)target.mute();if(data===YT.PlayerState.ENDED){if(visible&&!reduced.matches)target.loadVideoById(excerpt);else target.cueVideoById(excerpt);}else if(data===YT.PlayerState.CUED&&visible&&!reduced.matches)target.playVideo();else if(data===YT.PlayerState.PLAYING&&!visible)target.pauseVideo();},
    onError:()=>{tile.classList.add('has-error');tile.querySelector('.youtube-placeholder').textContent='Open the original video below to watch this excerpt.';}
   }
  });
 },{threshold:.15});observer.observe(tile);
 reduced.addEventListener('change',()=>{if(player&&reduced.matches)player.pauseVideo();});
});
