/* Photography: ported from meiivis.github.io (enhance.js @ f1fcd1b) and restyled for the paper system.
   1 catalog flip-book peek, 2 orchard sideways walk / vertical diary with trail, 3 drifting opening prints,
   4 the afternoon warming as you go, 5 prints developing as they arrive, 6 viewer with filmstrip and a print-lift transition. */
(()=>{
const d=document,root=d.documentElement,pad=n=>String(n).padStart(2,'0'),clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
const calmQ=matchMedia('(prefers-reduced-motion: reduce)'),calm=()=>calmQ.matches;

/* 1. Catalog peek: a print follows the cursor; its position across the series picks the frame, like a flip book */
const peekData=d.getElementById('peek-data');
if(peekData){
 const P=JSON.parse(peekData.textContent),row=d.querySelector('.series-row');
 const peek=d.createElement('div');peek.className='catalog-peek';peek.setAttribute('aria-hidden','true');
 peek.innerHTML='<div class="peek-card"><img alt="" decoding="async"><span></span></div>';d.body.append(peek);
 let cur=null,frame=-1,px=0,py=0,tx=0,ty=0,run=0;
 const tick=()=>{const dx=tx-px;px+=dx*.16;py+=(ty-py)*.16;peek.style.translate=`${px}px ${py}px`;peek.style.rotate=clamp(dx*.06,-7,7)+'deg';run=Math.abs(tx-px)+Math.abs(ty-py)>.3?requestAnimationFrame(tick):0;};
 const hide=()=>{if(cur===null)return;cur=null;peek.classList.remove('on');row.classList.remove('peeking');row.querySelectorAll('.lit').forEach(x=>x.classList.remove('lit'));};
 d.addEventListener('pointermove',e=>{
  const a=e.target.closest?.('.series-card a');
  if(!a||e.pointerType!=='mouse'||calm()){hide();return;}
  const n=+a.dataset.project,frames=P[n],r=a.getBoundingClientRect();
  if(cur!==n){if(cur===null){px=tx=e.clientX;py=ty=e.clientY;}cur=n;frame=-1;frames.forEach(s=>{const i=new Image();i.src=s;});
   row.classList.add('peeking');row.querySelectorAll('.series-card').forEach(c=>c.classList.toggle('lit',c.contains(a)));peek.classList.add('on');}
  const f=clamp(Math.floor((e.clientX-r.left)/r.width*frames.length),0,frames.length-1);
  if(f!==frame){frame=f;peek.querySelector('img').src=frames[f];peek.querySelector('span').textContent=pad(f+1)+' / '+pad(frames.length);}
  tx=e.clientX;ty=e.clientY;if(!run)run=requestAnimationFrame(tick);
 });
 root.addEventListener('mouseleave',hide);
}

/* 6. Viewer: the print lifts off the page into the viewer (View Transition), with a filmstrip of every frame */
const v=d.querySelector('dialog.viewer'),data=d.getElementById('frames');
if(v&&data&&v.showModal){
 const F=JSON.parse(data.textContent),img=v.querySelector('.viewer-fig img'),cap=v.querySelector('figcaption'),cnt=v.querySelector('.count'),strip=v.querySelector('.filmstrip');let i=0,from=null;
 F.forEach((f,k)=>{const b=d.createElement('button');b.type='button';b.className='film';b.setAttribute('aria-label','Frame '+f.no+', '+f.cap);b.innerHTML=`<img src="${f.thumb}" alt="" loading="lazy" decoding="async">`;b.onclick=()=>go(k);strip.append(b);});
 const show=k=>{i=(k+F.length)%F.length;const f=F[i];img.src=f.src;img.width=f.w;img.height=f.h;img.alt=f.cap;cap.textContent=f.no+'  '+f.cap;cnt.textContent=(i+1)+' / '+F.length;
  strip.querySelectorAll('.film').forEach((b,n)=>b.toggleAttribute('aria-current',n===i));strip.children[i]?.scrollIntoView({block:'nearest',inline:'center'});};
 const vt=fn=>(!d.startViewTransition||calm())?fn():d.startViewTransition(fn);
 const go=k=>vt(()=>show(k));
 const open=(btn)=>{from=btn;const k=+btn.dataset.i,thumb=btn.querySelector('img');
  if(!d.startViewTransition||calm()){show(k);v.showModal();return;}
  thumb.style.viewTransitionName='print';
  const t=d.startViewTransition(()=>{thumb.style.viewTransitionName='';show(k);v.showModal();img.style.viewTransitionName='print';});
  t.finished.finally(()=>{img.style.viewTransitionName='';});};
 d.querySelectorAll('.view[data-i]').forEach(b=>b.addEventListener('click',()=>open(b)));
 v.querySelector('.prev').onclick=()=>go(i-1);v.querySelector('.next').onclick=()=>go(i+1);
 v.querySelector('.close').onclick=()=>v.close();
 v.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();go(i+1);}if(e.key==='ArrowLeft'){e.preventDefault();go(i-1);}});
 v.addEventListener('click',e=>{if(e.target===v)v.close();});
 v.addEventListener('close',()=>from?.focus({preventScroll:true}));
}

/* Orchard */
const journey=d.querySelector('.orchard-journey');
if(!journey)return;
const frames=[...journey.querySelectorAll('.journey-photo')],chapters=[...journey.querySelectorAll('.journey-chapter')];
const wide=matchMedia('(min-width:900px)').matches,phone=matchMedia('(max-width:750px)').matches;
const labels=[...d.querySelectorAll('.journey-index a')].map(a=>a.textContent.replace(/^\d+\s*/,''));
/* 4. The afternoon warms: three creams, early afternoon to golden hour (all light paper) */
const day=[[250,245,238],[250,236,216],[245,219,204]];
const tint=t=>{const s=clamp(t,0,1)*(day.length-1),k=Math.min(Math.floor(s),day.length-2),f=s-k;return 'rgb('+day[k].map((c,j)=>Math.round(c+(day[k+1][j]-c)*f)).join(',')+')';};
root.classList.add('orchard-mode');
if(calm())return; /* reduced motion: the plain vertical diary, every print already developed */

/* 3. The opening: prints drift up behind the title; scrolling speeds them, and each one that leaves comes back as the next frame */
const driftSrc=JSON.parse(d.getElementById('drift-data').textContent),opening=d.querySelector('.photo-opening');
if(wide&&opening){
 const lane=d.createElement('div');lane.className='drift';lane.setAttribute('aria-hidden','true');opening.prepend(lane);opening.classList.add('has-drift');
 let next=0;const cards=[1,1.45,.78].map((speed,n)=>{const el=d.createElement('figure');el.innerHTML='<img alt="" decoding="async"><figcaption></figcaption>';lane.append(el);return {el,n,speed,y:0};});
 const place=(c,y)=>{const k=next++%driftSrc.length;c.el.querySelector('img').src=driftSrc[k];c.el.querySelector('figcaption').textContent=pad(k+1);c.el.style.left=(c.n*31+Math.random()*9)+'%';c.el.style.rotate=([-4,3,-2][c.n])+'deg';c.y=y;c.el.style.translate=`0 ${y}px`;};
 requestAnimationFrame(()=>{const h=lane.clientHeight||640;cards.forEach((c,n)=>place(c,h*[.08,.46,.78][n]));});
 let last=performance.now(),boost=0,lastY=scrollY,visible=true,run=0;
 const loop=now=>{const dt=Math.min(.05,(now-last)/1000);last=now;boost=boost*.92+Math.abs(scrollY-lastY)*1.6;lastY=scrollY;
  cards.forEach(c=>{c.y-=dt*c.speed*(32+boost);if(c.y<-c.el.offsetHeight-24)place(c,lane.clientHeight+16);c.el.style.translate=`0 ${c.y}px`;});
  run=visible&&!d.hidden?requestAnimationFrame(loop):0;};
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible&&!run){last=performance.now();run=requestAnimationFrame(loop);}}).observe(lane);
 d.addEventListener('visibilitychange',()=>{if(!d.hidden&&visible&&!run){last=performance.now();run=requestAnimationFrame(loop);}});
}

/* 5. Prints develop as they arrive: from a pale, unfixed print to full colour */
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('unseen');seen.unobserve(e.target);}}),{rootMargin:'0px 0px -8% 0px'});
frames.forEach(f=>{f.classList.add('unseen');seen.observe(f);});

if(wide){
 /* 2a. Wide screens walk the orchard sideways while the page scrolls (pinned), with a sun on the timeline */
 root.classList.add('orchard-walk');
 const pin=d.createElement('div');pin.className='walk';
 pin.innerHTML='<div class="walk-stage"><div class="walk-track"></div><div class="walk-hud" aria-hidden="true"><span class="walk-now">01</span><span class="walk-total">/ '+pad(frames.length)+'</span><span class="walk-caption"></span></div><div class="walk-line"><i class="walk-sun" aria-hidden="true"></i></div></div>';
 journey.before(pin);const track=pin.querySelector('.walk-track');track.append(journey);
 const line=pin.querySelector('.walk-line');
 const marks=chapters.map((c,i)=>{const b=d.createElement('button');b.className='walk-mark';b.type='button';b.innerHTML='<span>'+pad(i+1)+'</span>'+labels[i];line.append(b);return b;});
 const W={dist:1,at:0,run:0,stops:[]};
 const goTo=p=>scrollTo({top:pin.offsetTop+clamp(p,0,1)*W.dist,behavior:'auto'});
 const layout=()=>{W.dist=Math.max(1,track.scrollWidth-innerWidth);pin.style.height=W.dist+innerHeight+'px';W.stops=chapters.map(c=>clamp((c.offsetLeft-innerWidth*.08)/W.dist,0,1));marks.forEach((m,i)=>m.style.left=W.stops[i]*100+'%');tick();};
 marks.forEach((m,i)=>m.addEventListener('click',()=>goTo(W.stops[i])));
 d.querySelectorAll('.journey-index a').forEach((a,i)=>a.addEventListener('click',e=>{e.preventDefault();goTo(W.stops[i]);}));
 track.addEventListener('focusin',e=>{const ph=e.target.closest('.journey-photo');if(!ph)return;let x=0;for(let n=ph;n&&n!==track;n=n.offsetParent)x+=n.offsetLeft;goTo((x+ph.offsetWidth/2-innerWidth/2)/W.dist);});
 function tick(){
  const target=clamp(-pin.getBoundingClientRect().top/W.dist,0,1);W.at+=(target-W.at)*.14;if(Math.abs(target-W.at)<.0004)W.at=target;
  track.style.transform=`translate3d(${-W.at*W.dist}px,0,0)`;let now=0;
  frames.forEach((f,i)=>{const r=f.getBoundingClientRect();if(r.right>0&&r.left<innerWidth)f.classList.remove('unseen');if(r.left<innerWidth*.55)now=i;
   if(r.left<innerWidth*2.2&&r.right>-innerWidth){const im=f.querySelector('img');if(im&&im.loading!=='eager')im.loading='eager';}
   f.style.setProperty('--drift',((r.left+r.width/2)/innerWidth-.5)*-28+'px');});
  const hud=pin.querySelector('.walk-hud');hud.querySelector('.walk-now').textContent=pad(now+1);hud.querySelector('.walk-caption').textContent=frames[now]?.querySelector('img')?.alt||'';
  pin.style.setProperty('--progress',W.at);marks.forEach((m,i)=>m.classList.toggle('passed',W.stops[i]<=W.at+.02));
  root.style.setProperty('--day',tint(W.at));
  W.run=Math.abs(W.at-target)>.0004?requestAnimationFrame(tick):0;}
 addEventListener('scroll',()=>{if(!W.run)W.run=requestAnimationFrame(tick);},{passive:true});
 new ResizeObserver(layout).observe(track);addEventListener('resize',layout);layout();
}else{
 /* 2b. Narrow screens: a vertical diary with a dotted path behind the prints and a time rail with a sun */
 root.classList.add('orchard-diary');
 const ns='http://www.w3.org/2000/svg',trail=d.createElementNS(ns,'svg');trail.classList.add('orchard-trail');trail.setAttribute('aria-hidden','true');trail.setAttribute('preserveAspectRatio','none');
 trail.innerHTML='<path class="trail-base"/><path class="trail-progress" pathLength="1"/>';journey.prepend(trail);
 const rail=d.createElement('div');rail.className='time-rail';rail.setAttribute('aria-hidden','true');rail.innerHTML='<span class="time-now">01</span><i></i><span>'+pad(frames.length)+'</span>';d.body.append(rail);
 const layout=()=>{const w=journey.clientWidth,h=journey.clientHeight;if(!w||!h)return;trail.setAttribute('viewBox',`0 0 ${w} ${h}`);
  const x0=phone?10:w/2;const pts=frames.map(f=>{let y=0;for(let el=f;el&&el!==journey;el=el.offsetParent)y+=el.offsetTop;return [phone?10:f.offsetLeft+f.offsetWidth/2,y+f.offsetHeight/2];});
  let dd=`M ${x0} 0`,prev=[x0,0];for(const p of [...pts,[pts.at(-1)?.[0]??x0,h]]){const m=(prev[1]+p[1])/2;dd+=` C ${prev[0]} ${m}, ${p[0]} ${m}, ${p[0]} ${p[1]}`;prev=p;}
  trail.querySelectorAll('path').forEach(p=>p.setAttribute('d',dd));tick();};
 let raf=0;
 function tick(){const lineY=innerHeight*.6;let now=0;frames.forEach((f,i)=>{if(f.getBoundingClientRect().top<lineY)now=i;});
  rail.firstChild.textContent=pad(now+1);rail.style.setProperty('--done',(now+1)/frames.length);
  const r=journey.getBoundingClientRect(),p=clamp((lineY-r.top)/Math.max(1,r.height),0,1);journey.style.setProperty('--walk-progress',p);root.style.setProperty('--day',tint(p));
  rail.classList.toggle('on',r.top<innerHeight*.5&&r.bottom>innerHeight*.5);}
 addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;tick();});},{passive:true});
 new ResizeObserver(layout).observe(journey);layout();
}
})();
