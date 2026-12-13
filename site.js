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
 const fill=(fig,item)=>{const img=fig.querySelector('img');fig.querySelectorAll('source').forEach(source=>{if(source.type==='image/avif')source.srcset=item.srcset;else source.removeAttribute('srcset');});img.srcset=item.srcset;img.src=item.src;img.alt=item.alt;img.width=item.w;img.height=item.h;fig.querySelector('figcaption').textContent=item.cap;};
 btn.addEventListener('click',()=>{
  if(busy)return;at=(at+slots.length)%P.length;
  const next=slots.map((_,k)=>P[(at+k)%P.length]);
  next.forEach(it=>{const i=new Image();i.srcset=it.srcset;i.src=it.src;});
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

/* 5. The hello: typeset from magazine scraps, opened by any [data-hello] trigger */
const spread=d.getElementById('hello');
if(spread){
 const words=[['en','HELLO'],['zh','你好'],['fr','BONJOUR'],['ja','こんにちは']],rot=[-8,6,-4,9,-5,3,-7],papers=['#d6e98f','#f2b9d5','#c4a6df','#c5e0c4','#fffdf9'];
 const line=spread.querySelector('.hello-word'),btns=[...spread.querySelectorAll('.hello-langs button')],triggers=[...d.querySelectorAll('[data-hello]')];let from=null;
 const cards=[
  ['New York','NYC','If you were here, I’d take you on a walk with my camera. We’d probably stop every few steps.','#f5e3a3','#92405d','M6 44V26H15V17H21V11H24V3H26V11H29V17H34V31H39V22H46V44Z'],
  ['上海','SHA','你好呀！如果你来上海，我想带你去走走。走累了就找家小店，坐下来慢慢聊。','#f2b9d5','#883b53','M11 45L21 28A8 8 0 0 1 23 14L25 2L27 14A8 8 0 0 1 29 28L39 45H34L25 31L16 45ZM3 48H47'],
  ['Paris','PAR','On fait un tour à pied ? Je te laisse choisir la première rue, et moi, je choisis la suivante.','#c4a6df','#463775','M5 45Q22 28 25 3Q28 28 45 45H35Q25 29 15 45ZM13 32H37M19 19H31'],
  ['京都','KYO','こんにちは。京都の夏は暑かったけど、浴衣で歩いた日のこと、今でもよく覚えています。','#c5e0c4','#285d46','M3 9Q25 14 47 9L45 14H36L39 46H34L32 23H18L16 46H11L14 14H5ZM8 19H42V22H8Z']
 ];
 const face=d.createElement('div');
 face.className='post-face';
 spread.classList.add('postcard');
 spread.querySelector('.hello-hand').replaceWith(face);
 face.innerHTML='<div class="post-top"><span class="post-place"></span><span class="post-mark" aria-hidden="true"></span><span class="post-stamp" aria-hidden="true"><svg viewBox="0 0 50 50" width="48" height="48"><path fill="currentColor" stroke="currentColor"/></svg></span></div><p class="post-message" hidden></p><button class="post-turn" type="button">Turn over ↻</button>';
 const note=face.querySelector('.post-message'),turn=face.querySelector('.post-turn');
 note.before(line);
 spread.querySelector('.hello-note').firstChild.textContent='';
 spread.querySelector('.hello-note a').textContent='Write back ↗';
 let back=false;
 const showSide=()=>{
  line.hidden=back;note.hidden=!back;
  turn.textContent=back?'See the greeting ↺':'Turn over ↻';
 };
 turn.onclick=()=>{
  back=!back;showSide();
  if(!calm())face.animate([{transform:'perspective(900px) rotateY(-84deg)'},{transform:'none'}],{duration:450,easing:ease});
 };
 const set=i=>{
  const [city,code,message,paper,ink,path]=cards[i];
  const [lang,w]=words[i];
  back=false;showSide();
  face.style.setProperty('--paper',paper);
  face.style.setProperty('--postink',ink);
  face.querySelector('.post-place').textContent='M, moi  /  0'+(i+1)+'  ·  '+city;
  face.querySelector('.post-stamp path').setAttribute('d',path);
  const mark=face.querySelector('.post-mark');mark.textContent=code;
  if(!calm())mark.animate([{opacity:0,scale:1.7},{opacity:1,scale:1}],{duration:250,easing:ease});
  note.lang=lang;note.textContent=message;
  line.lang=lang;line.replaceChildren();
  line.style.setProperty('--size',Math.min(17,77/w.length)+'cqw');
  const t=d.createElement('span');t.className='vh';t.textContent=btns[i].textContent;line.append(t);
  [...w].forEach((c,k)=>{const s=d.createElement('span');s.className='sc f'+(k%4)+(calm()?'':' drop');s.textContent=c;s.setAttribute('aria-hidden','true');s.style.setProperty('--r',rot[k%7]+'deg');s.style.backgroundColor=papers[(k+i)%5];s.style.setProperty('--d',k);line.append(s);});
  btns.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));};
 btns.forEach((b,i)=>b.addEventListener('click',()=>set(i)));
 const fold=()=>{spread.hidden=true;triggers.forEach(t=>t.setAttribute('aria-expanded','false'));from?.focus();};
 triggers.forEach(t=>t.addEventListener('click',()=>{if(!spread.hidden)return fold();from=t;spread.hidden=false;triggers.forEach(x=>x.setAttribute('aria-expanded','true'));set(0);
  if(!calm())spread.animate([{transform:'scaleY(.2) rotate(-1deg)',opacity:0,transformOrigin:'top'},{transform:'none',opacity:1,transformOrigin:'top'}],{duration:520,easing:ease});
  spread.scrollIntoView({behavior:calm()?'auto':'smooth',block:'nearest'});btns[0].focus({preventScroll:true});}));
 spread.querySelector('.hello-fold').addEventListener('click',fold);
 spread.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();fold();}});
}

/* 6. Folder cabinets: tabs slide out of the drawer once; a chosen file's sheet is pulled up out of its folder */
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('drawn');seen.unobserve(e.target);}}),{rootMargin:'0px 0px -12% 0px'});
d.querySelectorAll('.drawer').forEach(dr=>{
 const tabs=[...dr.querySelectorAll('[role=tab]')],panels=tabs.map(t=>d.getElementById(t.getAttribute('aria-controls')));
 const select=(i,focus,animate)=>{tabs.forEach((t,k)=>{const on=k===i;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;panels[k].hidden=!on;});if(focus)tabs[i].focus();
  const sheet=panels[i].querySelector('.file-sheet');if(animate&&sheet&&!calm()){sheet.getAnimations().forEach(a=>a.cancel());
   sheet.animate([{transform:'translateY(28px) rotate(-.6deg)',opacity:.35},{transform:'none',opacity:1}],{duration:420,easing:ease});}};
 tabs.forEach((t,i)=>{t.addEventListener('click',()=>{select(i,false,true);history.replaceState(null,'','#'+t.id.slice(4));});
  t.addEventListener('keydown',e=>{const n=tabs.length;let k=null;if(e.key==='ArrowRight')k=(i+1)%n;if(e.key==='ArrowLeft')k=(i-1+n)%n;if(e.key==='Home')k=0;if(e.key==='End')k=n-1;if(k!==null){e.preventDefault();select(k,true,true);}});});
 const want=location.hash.slice(1),hit=tabs.findIndex(t=>t.id==='tab-'+want);
 select(hit<0?0:hit);if(hit>=0)dr.scrollIntoView({block:'start'});
 if(!calm()){dr.classList.add('stowed');seen.observe(dr);}
});
/* Paper inserts slide in like loose pages when they reach the reader */
if(!calm())d.querySelectorAll('.insert, .case .sheet, .tabline, .namecard').forEach(el=>{el.classList.add('stowed');seen.observe(el);});
})();
