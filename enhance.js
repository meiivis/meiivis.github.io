/* enhance.js: loaded after app.js and reusing its globals
   (pages, links, route, board, orchardImages, chapterLabels, reducedMotion, hoverLetters). */

/* 1. Photography opens on a choice of projects; the orchard diary moves to #orchard. */
pages.orchard=pages.photography;
links.Orchard=['An Orchard Afternoon','orchard']; // route() looks page titles up in `links`
const slice=name=>`<img src="assets/slices-of-life/${name}.jpg" alt="" decoding="async">`;
pages.photography=`<div class="section-top letter-heading photo-index-top"><span class="section-letter" aria-hidden="true">P</span><p class="tiny">P / PHOTOGRAPHY</p><h1>Things<br><em>I see.</em></h1><p class="lead">Two projects, two ways of looking. Choose one to step into.</p></div>
<div class="project-choice">
<a class="project-card" href="#orchard"><span class="project-cover"><img src="${orchardImages[12]}" alt="" decoding="async"></span><span class="tiny">01 · PHOTO DIARY · AUTUMN 2026</span><h2>An Orchard Afternoon</h2><p>Twenty photographs, in the order of the day.</p><p class="project-steps">${chapterLabels.join(' → ')}</p><span class="project-go">Follow the afternoon →</span></a>
<a class="project-card" href="slices-of-life.html"><span class="project-cover">${slice('rain-1')+slice('outside-2')+slice('candlelight-3')}</span><span class="tiny">02 · PRINT SERIES · FALL 2026</span><h2>Slices of Life</h2><p>Five triptychs, fifteen photographs, a shift in distance.</p><p class="project-steps">Rain · Sharing · Outside · Candlelight · Together</p><span class="project-go">Open the series →</span></a>
</div>`;

/* 2. The orchard reads as a timeline: a rail counts the frames and photographs arrive as you reach them. */
const backLink=document.querySelector('.back');
let frames=[];
const seen=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.remove('unseen');seen.unobserve(entry.target);}}),{rootMargin:'0px 0px -8% 0px'});
function updateRail(){
 if(!frames.length)return;
 let now=0;frames.forEach((frame,i)=>{if(frame.getBoundingClientRect().top<innerHeight*.6)now=i;});
 const rail=document.querySelector('.time-rail');
 if(!rail)return;
 rail.firstChild.textContent=String(now+1).padStart(2,'0');rail.style.setProperty('--done',(now+1)/frames.length);
}
function afterRoute(){
 seen.disconnect();
 const inOrchard=location.hash==='#orchard';
 backLink.href=inOrchard?'#photography':'#';
 backLink.textContent=inOrchard?'Back to Photography':'Back to the alphabet';
 frames=[];
 if(!inOrchard)return;
 document.querySelector('header nav a[href="#photography"]').setAttribute('aria-current','page');
 const content=document.querySelector('#content');
 frames=[...content.querySelectorAll('.journey-photo')];
 content.insertAdjacentHTML('beforeend','<div class="time-rail" aria-hidden="true"><span class="time-now">01</span><i></i><span>'+frames.length+'</span></div>');
 if(!reducedMotion.matches)frames.forEach(frame=>{frame.classList.add('unseen');seen.observe(frame);});
 updateRail();
}
addEventListener('scroll',updateRail,{passive:true});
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
