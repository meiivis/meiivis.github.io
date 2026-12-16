/* Enhancements only. Every page reads fully without this file.
   Theme: printed matter. Letters paste on, tabs slide out, sheets unfold, tape presses down. */
(()=>{
const d=document,root=d.documentElement;root.classList.add('js');
const calmQ=matchMedia('(prefers-reduced-motion: reduce)'),calm=()=>calmQ.matches;
const fine=matchMedia('(hover: hover) and (pointer: fine)');
const ease='cubic-bezier(.22,.61,.36,1)';

/* 1. Paste-on: cut-paper letters, prints and labels are pasted down once per session */
try{if(!sessionStorage.getItem('pasted')&&!calm()&&d.querySelector('.is-home')){root.classList.add('paste-on');sessionStorage.setItem('pasted','1');
 d.querySelectorAll('.pu-mast .sc, .pu-print, .pu-contents li, .board .tile, .ac-contents li').forEach((el,i)=>el.style.setProperty('--d',i));
 setTimeout(()=>root.classList.remove('paste-on'),2600);}}catch(e){}

/* 2. Cursor lean (ported from the live site): scraps lean toward the pointer, by depth */
d.querySelectorAll('.pu-board, .board').forEach(board=>{
 board.querySelectorAll('[data-depth]').forEach(el=>el.style.setProperty('--depth',el.dataset.depth));
 let x=0,y=0,ax=0,ay=0,run=0;
 const tick=()=>{x+=(ax-x)*.1;y+=(ay-y)*.1;board.style.setProperty('--mx',x.toFixed(3));board.style.setProperty('--my',y.toFixed(3));run=Math.abs(ax-x)+Math.abs(ay-y)>.002?requestAnimationFrame(tick):0;};
 const aim=(tx,ty)=>{ax=tx;ay=ty;if(!run)run=requestAnimationFrame(tick);};
 board.addEventListener('pointermove',e=>{if(!fine.matches||calm())return;const r=board.getBoundingClientRect();aim((e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5);});
 board.addEventListener('pointerleave',()=>aim(0,0));
});

/* 3. Cover A: shuffle the prints. Each print lifts, swaps for another photo, and is taped back down */
const pool=d.getElementById('print-pool');
if(pool){
 const P=JSON.parse(pool.textContent),slots=[...d.querySelectorAll('.pu-print')],btn=d.querySelector('.pu-shuffle'),status=d.getElementById('pu-status');
 const rots=[-8,-6,-3,3,5,9];let at=0,busy=false;
 const count=d.querySelector('.print-count');
 const number=()=>count.textContent='Set '+(1+at/slots.length)+' / '+P.length/slots.length;
 number();
 btn.hidden=false;
 const fill=(fig,item)=>{
  const img=fig.querySelector('img'),link=fig.querySelector('a');
  const picture=img.parentElement;
  picture.querySelectorAll('source').forEach(source=>source.remove());
  if(item.srcset){
   for(const format of ['avif','webp']){
    const source=d.createElement('source');
    source.type='image/'+format;
    source.sizes=img.sizes||'(max-width: 900px) 46vw, 24vw';
    source.srcset=item.srcset.replaceAll('.avif','.'+format);
    picture.insertBefore(source,img);
   }
   img.sizes=picture.firstElementChild.sizes;
   img.srcset=item.srcset.replaceAll('.avif','.jpg');
  }else img.removeAttribute('srcset');
  img.src=item.src.replace('.avif','.jpg');
  img.alt=item.alt;img.width=item.w;img.height=item.h;
  link.href=item.href;link.textContent=item.cap;
 };
 btn.addEventListener('click',()=>{
  if(busy)return;at=(at+slots.length)%P.length;
  const next=slots.map((_,k)=>P[(at+k)%P.length]);
  number();
  status.textContent='New prints: '+next.map(n=>n.cap).join('; ')+'.';
  if(calm()){slots.forEach((f,k)=>fill(f,next[k]));return;}
  busy=true;
  slots.forEach((fig,k)=>{
   const r=rots[(at+k*2)%rots.length];
   fig.querySelectorAll('.tape').forEach(t=>{t.getAnimations().forEach(a=>a.cancel());t.animate([{transform:'none',opacity:1},{transform:'translate(-8px,-14px) rotate(-18deg)',opacity:0}],{duration:240,delay:k*70,easing:ease,fill:'forwards'});}); /* the tape is peeled off */
   const r0=getComputedStyle(fig).getPropertyValue('--r').trim()||'0deg';const lift=fig.animate([{transform:`rotate(${r0})`},{transform:`rotate(${r*1.6}deg) translate(${k%2?40:-40}px,-36px) scale(1.04)`,opacity:.15}],{duration:260,delay:k*70,easing:ease,fill:'forwards'});
   lift.finished.then(()=>{fill(fig,next[k]);fig.style.setProperty('--r',r+'deg');
    const down=fig.animate([{transform:`rotate(${r*1.6}deg) translate(${k%2?-30:30}px,-30px) scale(1.04)`,opacity:.15},{transform:`rotate(${r}deg)`,opacity:1}],{duration:420,easing:ease});
    lift.cancel();fig.querySelectorAll('.tape').forEach(t=>t.getAnimations().forEach(a=>a.cancel()));fig.classList.remove('taped');void fig.offsetWidth;fig.classList.add('taped');
    down.finished.then(()=>{if(k===slots.length-1)busy=false;});
   }).catch(()=>{busy=false;});
  });
 });
}

/* 4. Cover B: a contents row and its letter light each other */
const ac=d.querySelector('.ac-contents');
if(ac){
 const tiles=new Map([...d.querySelectorAll('.ac-board [data-key]')].map(t=>[t.dataset.key,t]));
 const rows=[...ac.querySelectorAll('a[data-key]')];
 const lit=(k,on)=>{tiles.get(k)?.classList.toggle('lit',on);rows.filter(r=>r.dataset.key===k).forEach(r=>r.classList.toggle('lit',on));};
 rows.forEach(r=>{['pointerenter','focus'].forEach(e=>r.addEventListener(e,()=>lit(r.dataset.key,true)));['pointerleave','blur'].forEach(e=>r.addEventListener(e,()=>lit(r.dataset.key,false)));});
 tiles.forEach((t,k)=>{['pointerenter','focus'].forEach(e=>t.addEventListener(e,()=>lit(k,true)));['pointerleave','blur'].forEach(e=>t.addEventListener(e,()=>lit(k,false)));});
}

/* 6. Folder cabinets: tabs slide out of the drawer once; a chosen file's sheet is pulled up out of its folder */
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('drawn');seen.unobserve(e.target);}}),{rootMargin:'0px 0px -12% 0px'});
d.querySelectorAll('.drawer').forEach(dr=>{
 const tabs=[...dr.querySelectorAll('[role=tab]')],panels=tabs.map(t=>d.getElementById(t.getAttribute('aria-controls')));
 const select=(i,focus,animate)=>{tabs.forEach((t,k)=>{const on=k===i;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;panels[k].hidden=!on;});if(focus)tabs[i].focus();
  const sheet=panels[i].querySelector('.file-sheet');if(animate&&sheet&&!calm()){sheet.getAnimations().forEach(a=>a.cancel());
   sheet.animate([{transform:'translateY(28px) rotate(-.6deg)',opacity:.35},{transform:'none',opacity:1}],{duration:420,easing:ease});}};
 tabs.forEach((t,i)=>{t.addEventListener('click',()=>{select(i,false,true);history.replaceState(null,'','#'+t.id.slice(4));});
  t.addEventListener('keydown',e=>{const n=tabs.length;let k=null;if(e.key==='ArrowRight')k=(i+1)%n;if(e.key==='ArrowLeft')k=(i-1+n)%n;if(e.key==='Home')k=0;if(e.key==='End')k=n-1;if(k!==null){e.preventDefault();select(k,true,true);history.replaceState(null,'','#'+tabs[k].id.slice(4));}});});
 const want=location.hash.slice(1),hit=tabs.findIndex(t=>t.id==='tab-'+want);
 select(hit<0?0:hit);if(hit>=0)dr.scrollIntoView({block:'start'});
 if(!calm()){dr.classList.add('stowed');seen.observe(dr);}
});
/* Paper inserts slide in like loose pages when they reach the reader */
if(!calm())d.querySelectorAll('.insert, .case .sheet, .tabline, .namecard').forEach(el=>{el.classList.add('stowed');seen.observe(el);});
})();
