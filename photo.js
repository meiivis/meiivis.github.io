/* Photography: ported from meiivis.github.io (enhance.js @ f1fcd1b) and restyled for the paper system.
   1 catalog flip-book peek, 2 orchard footpath (scroll-scrubbed dots, prints settle once), 6 viewer with filmstrip and a print-lift transition. */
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
 let moving=false;
 const go=k=>{
  if(!d.startViewTransition||calm()||moving){show(k);return;}
  moving=true;
  const t=d.startViewTransition(()=>show(k));
  t.finished.catch(()=>{}).finally(()=>{moving=false;});
 };
 const open=(btn)=>{from=btn;const k=+btn.dataset.i,thumb=btn.querySelector('img');
  if(!d.startViewTransition||calm()){show(k);v.showModal();return;}
  thumb.style.viewTransitionName='print';
  const t=d.startViewTransition(()=>{thumb.style.viewTransitionName='';show(k);v.showModal();img.style.viewTransitionName='print';});
  t.finished.finally(()=>{img.style.viewTransitionName='';});};
 d.querySelectorAll('.view[data-i]').forEach(b=>b.addEventListener('click',()=>open(b)));
 v.querySelector('.prev').onclick=()=>go(i-1);v.querySelector('.next').onclick=()=>go(i+1);
 v.querySelector('.close').onclick=()=>v.close();
 addEventListener('keydown',e=>{if(!v.open)return;if(e.key==='ArrowRight'){e.preventDefault();go(i+1);}if(e.key==='ArrowLeft'){e.preventDefault();go(i-1);}});
 let sx=0,sy=0;v.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;});
 v.addEventListener('pointerup',e=>{if(!v.open)return;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.abs(dx)<56||Math.abs(dx)<Math.abs(dy)*1.2)return;go(dx<0?i+1:i-1);});
 v.addEventListener('click',e=>{if(e.target===v)v.close();});
 v.addEventListener('close',()=>from?.focus({preventScroll:true}));
}

/* Orchard: one footpath. Scrolling draws the dots; each print settles onto the page once. */
const route=d.querySelector('.route');
if(!route)return;
const stops=[...route.querySelectorAll('.stop')],list=route.querySelector('.route-stops');
const spine=()=>route.clientWidth/2;
/* Pack the two sides of the path separately: each print sits right under the last one on its own side,
   and a little below the one before it on the other side, so the day still reads left, right, left… in order. */
const pack=()=>{
 route.classList.add('packed');
 const gap=matchMedia('(max-width:720px)').matches?16:26,side=[0,0];let prevTop=0,prevH=0,bottom=0;
 stops.forEach((s,i)=>{
  const col=s.classList.contains('flip')?1:0,h=s.offsetHeight,top=i?Math.max(side[col],prevTop+prevH*.3):0;
  s.style.top=top+'px';side[col]=top+h+gap;prevTop=top;prevH=h;bottom=Math.max(bottom,top+h);
 });
 list.style.height=bottom+'px';
};
const layout=()=>{
 pack();
 const w=route.clientWidth,h=route.clientHeight;if(!w||!h)return;
 const svg=route.querySelector('.route-path');svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
 const x=spine(),rr=route.getBoundingClientRect();
 let dpath=`M ${x} 0`,prev=0;
 stops.forEach(s=>{const r=s.querySelector('figure').getBoundingClientRect();const y=r.top-rr.top+r.height*.42;const my=(prev+y)/2;dpath+=` C ${x} ${my}, ${x} ${my}, ${x} ${y}`;prev=y;});
 dpath+=` L ${x} ${h}`;
 route.querySelectorAll('.route-draw,.route-dots').forEach(p=>p.setAttribute('d',dpath));
 route.classList.add('pathed');tick();
};
const lay=()=>{stops.forEach(s=>{if(s.getBoundingClientRect().top<innerHeight*.92)s.classList.add('laid');});};
function tick(){
 lay();
 if(calm()){route.style.setProperty('--left','0');return;}
 const r=route.getBoundingClientRect(),p=clamp((innerHeight*.66-r.top)/Math.max(1,r.height),0,1);
 route.style.setProperty('--left',(1-p).toFixed(4));
}
let raf=0;
addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;tick();});},{passive:true});
route.addEventListener('focusin',e=>{const s=e.target.closest('.stop');if(s)s.classList.add('laid');});
const ro=new ResizeObserver(layout);ro.observe(route);stops.forEach(s=>ro.observe(s)); // a note's height can change when the fonts arrive
layout();
})();
