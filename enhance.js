/* enhance.js: loaded after app.js and reusing its globals
   (pages, links, route, board, orchardImages, chapterLabels, reducedMotion, hoverLetters). */
const pad=n=>String(n).padStart(2,'0');
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
const calm=()=>reducedMotion.matches;
const vsrc=src=>src+(src.includes('?')?'&':'?')+'v=8';

/* 1. Photography opens on a catalog of projects; the orchard diary moves to #orchard. */
pages.orchard=pages.photography.replace(/assets\/orchard\/IMG_\d+\.jpg/g,'$&?v=8');
links.Orchard=['An Orchard Afternoon','orchard']; // route() looks page titles up in `links`
const slicesFrames=['outside-1','outside-2','outside-3','rain-1','rain-2','rain-3','sharing-2','sharing-1','sharing-3','together-1','together-2','together-3','candlelight-1','candlelight-2','candlelight-3'].map(name=>`assets/slices-of-life/${name}.jpg`);
const projects=[
 {href:'#orchard',title:'An Orchard Afternoon',kind:'Photo diary',season:'Autumn 2026',note:'Twenty photographs, in the order of the day.',steps:chapterLabels.join(' → '),frames:orchardImages,peek:[0,2,5,7,8,10,12,15,17,19]},
 {href:'slices-of-life.html',title:'Slices of Life',kind:'Print series',season:'Fall 2026',note:'Every frame reveals a little more.',steps:'Exploring · Rippling · Sharing · Looking · Glowing',frames:slicesFrames,peek:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14]}
];
const thumb=src=>`<img src="${vsrc(src)}" alt="" loading="lazy" decoding="async">`;
pages.photography=`<div class="section-top letter-heading photo-index-top"><span class="section-letter" aria-hidden="true">P</span><p class="tiny">P / PHOTOGRAPHY · ${pad(projects.length)} PROJECTS</p><h1>Things<br><em>I see.</em></h1><p class="lead">Two projects, two ways of looking.</p></div>
<ol class="catalog">${projects.map((p,i)=>`<li style="--i:${i}"><a class="catalog-row" href="${p.href}" data-project="${i}"><span class="catalog-no">${pad(i+1)}</span><span class="catalog-title"><span>${p.title}</span></span><span class="catalog-meta"><span>${p.kind}</span><span>${p.season}</span><span>${pad(p.frames.length)} frames</span></span><span class="catalog-note">${p.note} <span class="catalog-go" aria-hidden="true">→</span><span class="catalog-steps">${p.steps}</span></span><span class="catalog-strip" aria-hidden="true">${p.peek.slice(0,6).map(f=>thumb(p.frames[f])).join('')}</span></a></li>`).join('')}</ol>
<p class="catalog-hint" aria-hidden="true">Move across a title to flip through its frames.</p>`;

/* The catalog already lists Slices of Life, so the extra banner app.js fetches is not needed. */
new MutationObserver(records=>{
 for(const record of records)for(const node of record.addedNodes){
  if(node.id==='slices-project-link')node.remove();
  else if(node.querySelector)node.querySelector('#slices-project-link')?.remove();
 }
}).observe(document.body,{childList:true,subtree:true});

/* The catalog preview: a photograph follows the cursor, and its position across the row picks the frame, like a flip book. */
const peek=document.createElement('div');peek.className='catalog-peek';peek.setAttribute('aria-hidden','true');
peek.innerHTML='<div class="peek-card"><img alt="" decoding="async"><span></span></div>';document.body.append(peek);
let peekProject=null,peekFrame=-1,px=0,py=0,tx=0,ty=0,peekRun=0;
function peekTick(){const dx=tx-px;px+=dx*.16;py+=(ty-py)*.16;peek.style.translate=`${px}px ${py}px`;peek.style.rotate=clamp(dx*.06,-7,7)+'deg';peekRun=Math.abs(tx-px)+Math.abs(ty-py)>.3?requestAnimationFrame(peekTick):0;}
function hidePeek(){if(peekProject===null)return;peekProject=null;peek.classList.remove('on');document.querySelectorAll('.catalog-row.lit').forEach(row=>row.classList.remove('lit'));document.querySelector('.catalog')?.classList.remove('peeking');}
document.addEventListener('pointermove',e=>{
 const row=e.target.closest?.('.catalog-row');
 if(!row||e.pointerType!=='mouse'||calm()){hidePeek();return;}
 const p=projects[row.dataset.project],r=row.getBoundingClientRect();
 if(peekProject!==p){
  if(peekProject===null){px=tx=e.clientX;py=ty=e.clientY;}
  peekProject=p;peekFrame=-1;p.peek.forEach(f=>{const img=new Image();img.src=vsrc(p.frames[f]);});
  row.closest('.catalog').classList.add('peeking');document.querySelectorAll('.catalog-row').forEach(x=>x.classList.toggle('lit',x===row));peek.classList.add('on');
 }
 const f=p.peek[clamp(Math.floor((e.clientX-r.left)/r.width*p.peek.length),0,p.peek.length-1)];
 if(f!==peekFrame){peekFrame=f;const img=peek.querySelector('img');img.src=vsrc(p.frames[f]);peek.querySelector('span').textContent=pad(f+1)+' / '+pad(p.frames.length);}
 tx=e.clientX;ty=e.clientY;peekRun||=requestAnimationFrame(peekTick);
});
document.documentElement.addEventListener('mouseleave',hidePeek);

/* 2. Wide screens walk the orchard sideways. Narrow screens keep the vertical diary,
      with a path that stays behind the prints and a counter in the chapter bar. */
const backLink=document.querySelector('.back'),wide=matchMedia('(min-width:900px)'),phone=matchMedia('(max-width:750px)');
const day=[[250,245,238],[250,236,216],[245,219,204]]; // early afternoon → golden hour
const tint=t=>{const s=clamp(t,0,1)*(day.length-1),i=Math.min(Math.floor(s),day.length-2),k=s-i;return 'rgb('+day[i].map((c,j)=>Math.round(c+(day[i+1][j]-c)*k)).join(',')+')';};
let frames=[],walk=null,trailObserver=null,walkObserver=null,vFrame=0;
const seen=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.remove('unseen');seen.unobserve(entry.target);}}),{rootMargin:'0px 0px -8% 0px'});

function placeRail(){
 const rail=document.querySelector('.time-rail'),index=document.querySelector('.journey-index'),content=document.querySelector('#content');
 if(!rail||!content)return;
 if(phone.matches&&index)index.append(rail);else content.append(rail);
}
function fadeCue(){document.querySelector('.walk-cue')?.classList.toggle('is-gone',scrollY>80);}
function revealPassed(){
 const reveal=innerHeight*.96;
 frames.forEach(frame=>{if(frame.getBoundingClientRect().top<reveal){frame.classList.remove('unseen');seen.unobserve(frame);}});
}
function verticalTick(){
 if(!frames.length||walk)return;
 revealPassed();
 const line=innerHeight*.6;
 let now=0;frames.forEach((frame,i)=>{if(frame.getBoundingClientRect().top<line)now=i;});
 const rail=document.querySelector('.time-rail');
 if(rail){rail.firstChild.textContent=pad(now+1);rail.style.setProperty('--done',(now+1)/frames.length);}
 const journey=document.querySelector('.orchard-journey');
 if(journey){
  const r=journey.getBoundingClientRect();
  const progress=clamp((line-r.top)/Math.max(1,r.height),0,1);
  journey.style.setProperty('--walk-progress',progress);
  document.documentElement.style.setProperty('--day',tint(progress));
 }
 fadeCue();
}
function buildTrail(journey){
 const ns='http://www.w3.org/2000/svg',trail=document.createElementNS(ns,'svg');
 trail.classList.add('orchard-trail');trail.setAttribute('aria-hidden','true');trail.setAttribute('preserveAspectRatio','none');
 trail.innerHTML='<path class="trail-base"/><path class="trail-progress" pathLength="1"/>';
 journey.prepend(trail);
 const layout=()=>{
  const w=journey.clientWidth,h=journey.clientHeight;
  if(!w||!h)return;
  trail.setAttribute('viewBox',`0 0 ${w} ${h}`);
  const mobile=innerWidth<=750;
  const points=frames.map(frame=>{let y=0;for(let el=frame;el&&el!==journey;el=el.offsetParent)y+=el.offsetTop;return [mobile?14:frame.offsetLeft+frame.offsetWidth/2,y+frame.offsetHeight/2];});
  const last=points.at(-1),tail=last?[last[0],h]:[mobile?14:w/2,h];
  let d=`M ${mobile?14:w/2} 0`,prev=[mobile?14:w/2,0];
  for(const pt of [...points,tail]){const mid=(prev[1]+pt[1])/2;d+=` C ${prev[0]} ${mid}, ${pt[0]} ${mid}, ${pt[0]} ${pt[1]}`;prev=pt;}
  trail.querySelectorAll('path').forEach(path=>path.setAttribute('d',d));
  verticalTick();
 };
 trailObserver=new ResizeObserver(layout);trailObserver.observe(journey);layout();
}

function buildWalk(journey){
 const pin=document.createElement('div');pin.className='walk';
 pin.innerHTML='<div class="walk-stage"><div class="walk-track"></div><div class="walk-hud" aria-hidden="true"><span class="walk-now">01</span><span class="walk-total">/ '+pad(frames.length)+'</span><span class="walk-caption"></span></div><div class="walk-line"><i class="walk-sun" aria-hidden="true"></i></div></div>';
 journey.before(pin);pin.querySelector('.walk-track').append(journey);
 const track=pin.querySelector('.walk-track'),line=pin.querySelector('.walk-line'),chapters=[...journey.querySelectorAll('.journey-chapter')];
 const marks=chapters.map((chapter,i)=>{const b=document.createElement('button');b.className='walk-mark';b.type='button';b.innerHTML='<span>'+pad(i+1)+'</span>'+chapterLabels[i];line.append(b);return b;});
 walk={pin,track,chapters,marks,dist:1,at:0,run:0,stops:[]};
 const goTo=p=>scrollTo({top:pin.offsetTop+clamp(p,0,1)*walk.dist,behavior:'auto'});
 walk.layout=()=>{
  walk.dist=Math.max(1,track.scrollWidth-innerWidth);
  pin.style.height=walk.dist+innerHeight+'px';
  walk.stops=chapters.map(chapter=>clamp((chapter.offsetLeft-innerWidth*.08)/walk.dist,0,1));
  marks.forEach((mark,i)=>mark.style.left=walk.stops[i]*100+'%');
  walkTick();
 };
 walk.goTo=goTo;
 marks.forEach((mark,i)=>mark.addEventListener('click',()=>goTo(walk.stops[i])));
 track.addEventListener('focusin',e=>{
  const photo=e.target.closest('.journey-photo');
  if(!photo)return;
  let x=0;for(let n=photo;n&&n!==track;n=n.offsetParent)x+=n.offsetLeft;
  goTo((x+photo.offsetWidth/2-innerWidth/2)/walk.dist);
 });
 walkObserver=new ResizeObserver(()=>walk?.layout());
 walkObserver.observe(track);
 walk.layout();
}
function walkTick(){
 if(!walk)return;
 const target=clamp(-walk.pin.getBoundingClientRect().top/walk.dist,0,1);
 walk.at+=(target-walk.at)*(calm()?1:.14);
 if(Math.abs(target-walk.at)<.0004)walk.at=target;
 walk.track.style.transform=`translate3d(${-walk.at*walk.dist}px,0,0)`;
 let now=0;
 frames.forEach((frame,i)=>{
  const r=frame.getBoundingClientRect();
  if(r.right>0&&r.left<innerWidth)frame.classList.remove('unseen');
  if(r.left<innerWidth*.55)now=i;
  if(r.left<innerWidth*2.2&&r.right>-innerWidth){const img=frame.querySelector('img');if(img&&img.loading!=='eager')img.loading='eager';}
 });
 const parallax=calm()?0:1;
 frames.forEach(frame=>{const r=frame.getBoundingClientRect();frame.style.setProperty('--drift',parallax*((r.left+r.width/2)/innerWidth-.5)*-28+'px');});
 const hud=walk.pin.querySelector('.walk-hud');
 hud.querySelector('.walk-now').textContent=pad(now+1);
 hud.querySelector('.walk-caption').textContent=frames[now]?.querySelector('img')?.alt||'';
 walk.pin.style.setProperty('--progress',walk.at);
 walk.marks.forEach((mark,i)=>mark.classList.toggle('passed',walk.stops[i]<=walk.at+.02));
 document.documentElement.style.setProperty('--day',tint(walk.at));
 fadeCue();
 walk.run=Math.abs(walk.at-target)>.0004?requestAnimationFrame(walkTick):0;
}
addEventListener('scroll',()=>{
 if(walk){walk.run||=requestAnimationFrame(walkTick);return;}
 if(!vFrame)vFrame=requestAnimationFrame(()=>{vFrame=0;verticalTick();});
},{passive:true});
addEventListener('resize',()=>walk?.layout());

// On the sideways walk, chapter jumps move along the timeline instead of scrolling to a heading.
document.querySelector('#content').addEventListener('click',e=>{
 const jump=walk&&e.target.closest('[data-section]');if(!jump)return;
 e.preventDefault();e.stopImmediatePropagation();
 const heading=document.getElementById(jump.dataset.section),chapter=heading?.closest('.journey-chapter');
 const index=chapter?walk.chapters.indexOf(chapter):-1;
 walk.goTo(index<0?0:walk.stops[index]||0);
},true);

function afterRoute(){
 seen.disconnect();trailObserver?.disconnect();walkObserver?.disconnect();trailObserver=walkObserver=null;
 const inOrchard=location.hash==='#orchard';
 backLink.href=inOrchard?'#photography':'#';
 backLink.textContent=inOrchard?'Back to Photography':'Back to the alphabet';
 hidePeek();frames=[];walk=null;
 const root=document.documentElement;root.classList.remove('orchard-mode','orchard-walk');root.style.removeProperty('--day');
 if(!inOrchard)return;
 document.querySelector('header nav a[href="#photography"]').setAttribute('aria-current','page');
 const content=document.querySelector('#content'),journey=content.querySelector('.orchard-journey');
 if(!journey)return;
 frames=[...content.querySelectorAll('.journey-photo')];
 root.classList.add('orchard-mode');
 const cue=document.createElement('p');cue.className='walk-cue';cue.innerHTML='<span>Follow the path</span>';
 content.querySelector('.diary-meta')?.after(cue);
 if(wide.matches){
  root.classList.add('orchard-walk');
  buildWalk(journey);
  buildDrift(content.querySelector('.photo-opening'));
  return;
 }
 buildTrail(journey);
 content.insertAdjacentHTML('beforeend','<div class="time-rail" aria-hidden="true"><span class="time-now">01</span><i></i><span>'+pad(frames.length)+'</span></div>');
 placeRail();
 if(!calm())frames.forEach(frame=>{frame.classList.add('unseen');seen.observe(frame);});
 verticalTick();
}
/* The opening: photographs drift up behind the title. Each one that leaves comes back as the next frame. */
function buildDrift(opening){
 if(!opening)return;
 const lane=document.createElement('div');lane.className='drift';lane.setAttribute('aria-hidden','true');
 opening.prepend(lane);opening.classList.add('has-drift');
 let next=0,started=false;
 const cards=[1,1.45,.78].map((speed,n)=>{const el=document.createElement('figure');el.innerHTML='<img alt="" decoding="async"><figcaption></figcaption>';lane.append(el);return {el,n,speed,y:0};});
 const place=(card,y)=>{const i=next++%orchardImages.length;card.el.querySelector('img').src=vsrc(orchardImages[i]);card.el.querySelector('figcaption').textContent=pad(i+1);card.el.style.left=(card.n*31+(calm()?4:Math.random()*9))+'%';card.y=y;card.el.style.translate=`0 ${y}px`;};
 const seat=()=>{const h=lane.clientHeight||opening.clientHeight||640;cards.forEach((card,n)=>place(card,h*[.08,.46,.78][n]));started=true;};
 requestAnimationFrame(()=>{if(lane.isConnected)seat();});
 if(calm())return;
 let last=performance.now(),boost=0,lastY=scrollY,visible=true,run=0;
 const ac=new AbortController();
 const loop=now=>{
  if(!lane.isConnected){watch.disconnect();ac.abort();return;}
  if(!started){run=requestAnimationFrame(loop);return;}
  const dt=Math.min(.05,(now-last)/1000);last=now;
  boost=boost*.92+Math.abs(scrollY-lastY)*1.6;lastY=scrollY;
  cards.forEach(card=>{card.y-=dt*card.speed*(32+boost);if(card.y<-card.el.offsetHeight-24)place(card,lane.clientHeight+16);card.el.style.translate=`0 ${card.y}px`;});
  run=visible&&!document.hidden?requestAnimationFrame(loop):0;
 };
 const watch=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible&&!run&&lane.isConnected){last=performance.now();run=requestAnimationFrame(loop);}});
 watch.observe(lane);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&visible&&!run&&lane.isConnected){last=performance.now();run=requestAnimationFrame(loop);}},{signal:ac.signal});
}
addEventListener('hashchange',afterRoute);
wide.addEventListener('change',()=>{if(location.hash==='#orchard'){route();afterRoute();}});
phone.addEventListener('change',()=>{if(location.hash==='#orchard'&&!wide.matches)placeRail();});
if(location.hash==='#orchard'||location.hash==='#photography')route();
afterRoute();

/* 3. In-site links cross-fade, and a collage letter flies into the big letter of its chapter. */
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]');
 if(!link||e.defaultPrevented||!document.startViewTransition||calm()||e.button||e.metaKey||e.ctrlKey||e.shiftKey||link.getAttribute('href')===(location.hash||'#'))return;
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
if(!calm()){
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
