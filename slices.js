/* Slices of Life: ported as-is from meiivis.github.io/slices-of-life.html (@ f1fcd1b). Only the stage selector changed (main -> .slices-stage) for the shared shell. */
(()=>{
const series=[...document.querySelectorAll('.triptych')].map(section=>({section,title:section.querySelector('h2').textContent,button:section.querySelector('.collection-open'),photos:[...section.querySelectorAll('img')]}));
const viewer=document.querySelector('dialog.focus-view'),photos=document.querySelector('#focus-photos'),back=document.querySelector('#back-series');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,n=series.length;
let group=0,single=null;

// Photos that share a view-transition-name before and after a change glide between their two positions
const names=(imgs,on)=>imgs.forEach((img,i)=>img.style.viewTransitionName=on?'photo-'+i:'');
let activeTransition=null;
const morph=change=>{
 if(!document.startViewTransition||calm){change();return null;}
 activeTransition?.skipTransition();
 const transition=document.startViewTransition(change);activeTransition=transition;
 transition.finished.catch(()=>{}).finally(()=>{if(activeTransition===transition)activeTransition=null;});
 return transition;
};

function render(){
 document.querySelector('#focus-title').textContent=series[group].title;
 back.hidden=single===null;
 photos.classList.toggle('single',single!==null);
 photos.replaceChildren();
 const selected=single===null?series[group].photos:[series[group].photos[single]];
 selected.forEach((source,i)=>{const img=source.cloneNode();img.loading='eager';img.style.viewTransitionName='photo-'+(single??i);if(single===null){const button=document.createElement('button');button.className='focus-photo';button.setAttribute('aria-label','Enlarge '+source.alt);button.append(img);button.onclick=()=>{single=i;morph(()=>{render();back.focus();});};photos.append(button);}else{img.onclick=()=>back.click();photos.append(img);}});
 document.querySelector('#count').textContent=single===null?`${group+1} / ${n}`:`${single+1} / 3`;
 document.querySelector('#prev').textContent=single===null?'Previous series':'Previous photo';
 document.querySelector('#next').textContent=single===null?'Next series':'Next photo';
}
function step(delta){if(single===null)group=(group+delta+n)%n;else single=(single+delta+3)%3;morph(render);}
function shut(){
 const source=series[group].photos,done=()=>names(source,false);
 const transition=morph(()=>{viewer.close();photos.replaceChildren();names(source,true);});
 transition?transition.finished.then(done,done):done();
}
series.forEach((item,i)=>item.button.onclick=()=>{group=i;single=null;names(item.photos,true);morph(()=>{names(item.photos,false);render();viewer.showModal();document.body.style.overflow='hidden';});});
back.onclick=()=>{const index=single;single=null;morph(()=>{render();photos.children[index].focus();});};
document.querySelector('#close').onclick=shut;
document.querySelector('#prev').onclick=()=>step(-1);document.querySelector('#next').onclick=()=>step(1);
viewer.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1);}});
viewer.addEventListener('cancel',e=>{e.preventDefault();single!==null?back.click():shut();});
viewer.addEventListener('close',()=>{document.body.style.overflow='';series[group].button.focus({preventScroll:true});});
viewer.addEventListener('click',e=>{if(e.target===viewer||e.target===photos)single!==null?back.click():shut();});

// lazy images below the fold would print blank, so load them all first
const pageImages=series.flatMap(item=>item.photos),loadAll=()=>pageImages.forEach(img=>img.loading='eager');
addEventListener('beforeprint',loadAll);
document.querySelector('.print-button').onclick=async()=>{loadAll();await Promise.all(pageImages.map(img=>img.decode().catch(()=>{})));window.print();};

// Depth stack: the series recede into the page; scrolling pulls them forward and the front one loops to the back
if(calm)document.querySelector('.hint').textContent='Select a series to take a closer look.';
if(!calm){
 const stage=document.querySelector('.slices-stage'),root=document.querySelector('.root'),counter=document.querySelector('#stack-count');
 let at=0,target=0,tiltX=0,tiltY=0,mouseX=0,mouseY=0,lastY=null,dragged=0,idle,drawn=false;
 document.documentElement.classList.add('stack');
 const nudge=amount=>{target+=amount;clearTimeout(idle);idle=setTimeout(()=>target=Math.round(target),160);}; // settle on a whole card once input stops
 const bringForward=i=>{let k=((i-Math.round(target))%n+n)%n;if(k>n/2)k-=n;clearTimeout(idle);target=Math.round(target)+k;};
 function frame(){
  requestAnimationFrame(frame);
  if(drawn&&Math.abs(target-at)+Math.abs(mouseX-tiltX)+Math.abs(mouseY-tiltY)<1e-4)return;
  drawn=true;at+=(target-at)*.12;tiltX+=(mouseX-tiltX)*.08;tiltY+=(mouseY-tiltY)*.08;
  root.style.transform=`rotateX(${-tiltY*4}deg) rotateY(${tiltX*5}deg)`;
  series.forEach((item,i)=>{
   let depth=((i-at)%n+n)%n;if(depth>n-1)depth-=n; // -1 = just passed the camera, n-1 = just arrived at the back
   const opacity=Math.max(0,Math.min(1,1+depth*2.2,n-1-depth));
   item.section.style.transform=`translate(-50%,-50%) translate3d(0,${-depth*20}vh,${-depth*520}px)`;
   item.section.style.opacity=opacity;item.section.style.pointerEvents=opacity<.6?'none':'';
  });
  counter.textContent=`0${(Math.round(at)%n+n)%n+1} / 0${n}`;
 }
 frame();
 addEventListener('wheel',e=>{if(!viewer.open&&!e.ctrlKey)nudge(e.deltaY*(e.deltaMode?40:1)*.0025);},{passive:true});
 addEventListener('keydown',e=>{if(viewer.open)return;const move={ArrowDown:1,ArrowRight:1,PageDown:1,ArrowUp:-1,ArrowLeft:-1,PageUp:-1}[e.key];if(move){e.preventDefault();clearTimeout(idle);target=Math.round(target)+move;}});
 series.forEach((item,i)=>item.button.addEventListener('focus',()=>bringForward(i)));
 stage.addEventListener('pointerdown',e=>{lastY=e.clientY;dragged=0;});
 addEventListener('pointermove',e=>{mouseX=e.clientX/innerWidth-.5;mouseY=e.clientY/innerHeight-.5;if(lastY!==null&&e.pointerType!=='mouse'){nudge((lastY-e.clientY)/(innerHeight*.35));dragged+=Math.abs(lastY-e.clientY);lastY=e.clientY;}});
 addEventListener('pointerup',()=>lastY=null);addEventListener('pointercancel',()=>lastY=null);
 stage.addEventListener('click',e=>{if(dragged>8){e.stopPropagation();e.preventDefault();dragged=0;}},true); // a drag is not a tap
}
})();
