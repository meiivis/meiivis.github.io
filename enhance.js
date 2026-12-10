/* enhance.js: loaded after app.js and reusing its globals
   (pages, links, route, board, orchardImages, chapterLabels, reducedMotion, hoverLetters). */

/* 1. Photography opens on a choice of projects; the orchard diary moves to #orchard. */
pages.orchard=pages.photography.replace(/assets\/orchard\/IMG_\d+\.jpg/g,'$&?v=7');
links.Orchard=['An Orchard Afternoon','orchard']; // route() looks page titles up in `links`
const slice=name=>`<img src="assets/slices-of-life/${name}.jpg" alt="" decoding="async">`;
pages.photography=`<div class="section-top letter-heading photo-index-top"><span class="section-letter" aria-hidden="true">P</span><p class="tiny">P / PHOTOGRAPHY</p><h1>Things<br><em>I see.</em></h1><p class="lead">Two projects, two ways of looking. Choose one to step into.</p></div>
<div class="project-choice">
<a class="project-card" href="#orchard"><span class="project-cover"><img src="${orchardImages[12]}?v=7" alt="" decoding="async"></span><span class="tiny">01 · PHOTO DIARY · AUTUMN 2026</span><h2>An Orchard Afternoon</h2><p>Twenty photographs, in the order of the day.</p><p class="project-steps">${chapterLabels.join(' → ')}</p><span class="project-go">Follow the afternoon →</span></a>
<a class="project-card" href="slices-of-life.html"><span class="project-cover">${slice('outside-2')+slice('candlelight-1')+slice('together-1')}</span><span class="tiny">02 · PRINT SERIES · FALL 2026</span><h2>Slices of Life</h2><p>Every frame reveals a little more.</p><p class="project-steps">Exploring · Rippling · Sharing · Looking · Glowing</p><span class="project-go">Open the series →</span></a>
</div>`;

/* 2. The orchard reads as a timeline: a rail counts the frames and photographs arrive as you reach them. */
const backLink=document.querySelector('.back');
const mobileQuery=matchMedia('(max-width:750px)');
const wideOpening=matchMedia('(min-width:1320px)');
let frames=[],pathResize=null,railFrame=0;
const seen=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.remove('unseen');seen.unobserve(entry.target);}}),{rootMargin:'0px 0px -8% 0px'});
function placeRail(){
 const rail=document.querySelector('.time-rail');
 const index=document.querySelector('.journey-index');
 const content=document.querySelector('#content');
 if(!rail||!content)return;
 if(mobileQuery.matches&&index)index.append(rail);
 else content.append(rail);
}
function updateRail(){
 if(!frames.length)return;
 const line=innerHeight*.6,reveal=innerHeight*.96;
 let now=0;
 frames.forEach((frame,i)=>{
  const top=frame.getBoundingClientRect().top;
  if(top<reveal){frame.classList.remove('unseen');seen.unobserve(frame);}
  if(top<line)now=i;
 });
 const rail=document.querySelector('.time-rail');
 const journey=document.querySelector('.orchard-journey');
 let progress=0;
 if(journey){
  const r=journey.getBoundingClientRect();
  progress=Math.max(0,Math.min(1,(line-r.top)/r.height));
  journey.style.setProperty('--walk-progress',progress);
 }
 document.documentElement.style.setProperty('--afternoon',progress.toFixed(3));
 if(rail){rail.firstChild.textContent=String(now+1).padStart(2,'0');rail.style.setProperty('--done',(now+1)/frames.length);}
 const drift=document.querySelector('.opening-drift');
 if(drift){
  const rise=Math.min(scrollY,360);
  if(!reducedMotion.matches)drift.style.setProperty('--rise',rise.toFixed(1));
  drift.classList.toggle('is-resting',rise>320);
 }
 document.querySelector('.walk-cue')?.classList.toggle('is-gone',scrollY>70);
}
function requestRail(){if(!railFrame)railFrame=requestAnimationFrame(()=>{railFrame=0;updateRail();});}
function afterRoute(){
 seen.disconnect();pathResize?.disconnect();
 document.querySelector('.opening-drift')?.remove();
 const inOrchard=location.hash==='#orchard';
 document.documentElement.classList.toggle('orchard-stroll',inOrchard);
 if(!inOrchard)document.documentElement.style.removeProperty('--afternoon');
 backLink.href=inOrchard?'#photography':'#';
 backLink.textContent=inOrchard?'Back to Photography':'Back to the alphabet';
 frames=[];
 if(!inOrchard)return;
 document.querySelector('header nav a[href="#photography"]').setAttribute('aria-current','page');
 const content=document.querySelector('#content');
 frames=[...content.querySelectorAll('.journey-photo')];
 const journey=content.querySelector('.orchard-journey');
 const ns='http://www.w3.org/2000/svg',trail=document.createElementNS(ns,'svg');
 trail.classList.add('orchard-trail');trail.setAttribute('aria-hidden','true');trail.setAttribute('preserveAspectRatio','none');
 trail.innerHTML='<path class="trail-base"/><path class="trail-progress" pathLength="1"/>';
 journey.prepend(trail);
 const layoutTrail=()=>{
  const w=journey.clientWidth,h=journey.clientHeight;
  trail.setAttribute('viewBox',`0 0 ${w} ${h}`);
  const mobile=innerWidth<=750;
  const points=frames.map(frame=>{let y=0;for(let el=frame;el&&el!==journey;el=el.offsetParent)y+=el.offsetTop;return [mobile?12:frame.offsetLeft+frame.offsetWidth/2,y+frame.offsetHeight/2];});
  const last=points.at(-1);
  const tail=last?[last[0],h]:[mobile?12:w/2,h];
  let d=`M ${mobile?12:w/2} 0`,prev=[mobile?12:w/2,0];
  for(const pt of [...points,tail]){const mid=(prev[1]+pt[1])/2;d+=` C ${prev[0]} ${mid}, ${pt[0]} ${mid}, ${pt[0]} ${pt[1]}`;prev=pt;}
  trail.querySelectorAll('path').forEach(path=>path.setAttribute('d',d));updateRail();
 };
 pathResize=new ResizeObserver(layoutTrail);pathResize.observe(journey);layoutTrail();
 content.querySelector('.photo-preface').textContent='A slow walk through the orchard, in twenty photographs. Follow the path from our arrival to the last light of the afternoon.';
 const cue=document.createElement('p');
 cue.className='walk-cue';cue.innerHTML='<span>Follow the path</span>';
 content.querySelector('.diary-meta').after(cue);
 if(wideOpening.matches){
  const drift=document.createElement('div');
  drift.className='opening-drift';drift.setAttribute('aria-hidden','true');
  [0,2,9].forEach(i=>{
   const fig=document.createElement('span');
   const img=document.createElement('img');
   const size=photoSizes[orchardImages[i]];
   img.src=orchardImages[i]+'?v=7';img.alt='';img.decoding='async';
   if(size){img.width=size[0];img.height=size[1];}
   fig.append(img);drift.append(fig);
  });
  document.body.append(drift);
 }

 content.insertAdjacentHTML('beforeend','<div class="time-rail" aria-hidden="true"><span class="time-now">01</span><i></i><span>'+frames.length+'</span></div>');
 placeRail();
 if(!reducedMotion.matches)frames.forEach(frame=>{frame.classList.add('unseen');seen.observe(frame);});
 updateRail();
}
mobileQuery.addEventListener('change',placeRail);
addEventListener('scroll',requestRail,{passive:true});
addEventListener('hashchange',afterRoute); // registered after app.js, so route() has already drawn the page
if(location.hash==='#orchard'||location.hash==='#photography')route();
afterRoute();

/* 3. In-site links cross-fade, and a collage letter flies into the big letter of its chapter. */
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]');
 if(!link||e.defaultPrevented||!document.startViewTransition||reducedMotion.matches||e.button||e.metaKey||e.ctrlKey||e.shiftKey||link.getAttribute('href')===(location.hash||'#'))return;
 e.preventDefault();
 const glyph=link.matches('.tile')&&link.querySelector('.glyph');let landed;
 if(glyph)glyph.style.viewTransitionName='letter';
 document.startViewTransition(()=>{
  if(glyph)glyph.style.viewTransitionName='';
  history.pushState(null,'',link.getAttribute('href'));dispatchEvent(new HashChangeEvent('hashchange'));
  landed=glyph&&document.querySelector('#content .section-letter,#content .namecard strong');
  if(landed)landed.style.viewTransitionName='letter';
 }).finished.catch(()=>{}).finally(()=>{if(landed)landed.style.viewTransitionName='';});
});

/* 4. The collage: letters are pasted on at first load, then lean toward the cursor (links lean furthest). */
if(!reducedMotion.matches){
 const tiles=[...board.children];
 if(!location.hash.slice(1)){tiles.forEach((tile,i)=>tile.style.setProperty('--i',i));board.classList.add('pasting');setTimeout(()=>board.classList.remove('pasting'),1400);}
 if(hoverLetters.matches){
  tiles.forEach((tile,i)=>tile.style.setProperty('--depth',tile.classList.contains('active')?14:3+i%3*2));
  let x=0,y=0,aimX=0,aimY=0,running=0;
  const tick=()=>{x+=(aimX-x)*.1;y+=(aimY-y)*.1;board.style.setProperty('--mx',x.toFixed(3));board.style.setProperty('--my',y.toFixed(3));running=Math.abs(aimX-x)+Math.abs(aimY-y)>.002?requestAnimationFrame(tick):0;};
  const aim=(toX,toY)=>{aimX=toX;aimY=toY;running||=requestAnimationFrame(tick);};
  board.addEventListener('pointermove',e=>{const r=board.getBoundingClientRect();aim((e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5);});
  board.addEventListener('pointerleave',()=>aim(0,0));
 }
}
