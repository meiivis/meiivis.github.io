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
 const followHash=()=>{
  const hit=tabs.findIndex(t=>t.id==='tab-'+location.hash.slice(1));
  if(hit<0)return;
  select(hit,false,false);
  dr.scrollIntoView({block:'start'});
 };
 select(0);
 followHash();
 addEventListener('hashchange',followHash);
 if(!calm()){dr.classList.add('stowed');seen.observe(dr);}
});
/* Paper inserts slide in like loose pages when they reach the reader */
if(!calm())d.querySelectorAll('.insert, .case .sheet, .tabline, .namecard').forEach(el=>{el.classList.add('stowed');seen.observe(el);});
})();

/* A pocket index. Only the public pages are listed, so the secret chapter stays hidden. */
(()=>{
 const issue=document.querySelector('.masthead .issue');
 if(!issue||!window.HTMLDialogElement)return;
 const entries=[
  ['Work','RBC Capital Markets','Idle servers, MCP and Grafana','work-austin.html','python sqlmodel capacity analytics internship'],
  ['Research','Sanborn Maps','Brooklyn atlases from the Library of Congress','research-sanborn.html','urban modeling lab laefer tanya thomas python colab iiif'],
  ['Builds','Marine Research Atlas','Whale identification at the NYU × OpenAI Hackathon','projects.html#atlas','ai map'],
  ['Builds','Toxicity audit','Compare false alarms and missed toxic comments','projects.html#toxicity','jigsaw fairness bias nlp bert xlnet gpt-2 thresholds responsible data science'],
  ['Builds','Habita','Roommate tasks, moods and shared bills','projects.html#habita','react express mongodb product owner scrum'],
  ['Research','AI4CE Lab','LUWA stone tools and GARF 3D assembly','research-luwa.html','computer vision pytorch resnet hpc point clouds'],
  ['Photos','A Familiar Face','Portraits of Sihan, my roommate','photography-sihan.html'],
  ['CV','Mavis Liu','Education, experience and skills','cv.html#cv-h','resume résumé meixuan 刘美萱'],
  ['CV','Now','Three notes from December 2026','index.html#now','lately'],
  ['CV','About me','Meixuan, Mavis and 刘美萱','cv.html#about','studio art nyu'],
  ['CV','Get in touch','Email and LinkedIn','cv.html#contact','contact'],
  ['Work','Deloitte','Automating checks for an SAP migration','work.html#deloitte','power query excel vba python internship'],
  ['Work','HP Tech Ventures','Screening AI startups in media','work.html#hp','venture capital internship'],
  ['Work','Live Media Group','Product operations across eight teams','work.html#live'],
  ['Work','NYU Leadership Launch','Peer mentoring and community service','work.html#leadership'],
  ['Builds','Spotify genres','Classifying music across 50,000+ tracks','projects.html#spotify','pytorch neural networks machine learning'],
  ['Builds','M, moi','How I made this personal alphabet','projects.html#alphabet','portfolio website'],
  ['Photos','An Orchard Afternoon','A day of apple picking','photography-orchard.html'],
  ['Photos','Slices of Life','Five chapters of everyday moments','photography-slices.html','exploring rippling sharing looking glowing'],
  ['Photos','Getting dressed','My outfits','photography-outfits.html','fashion']
 ];
 const open=document.createElement('button'),panel=document.createElement('dialog');
 open.type='button'; open.className='index-trigger';
 open.setAttribute('aria-haspopup','dialog');
 open.setAttribute('aria-keyshortcuts','/');
 open.innerHTML='Search <kbd aria-hidden="true">/</kbd>';
 issue.append(open);
 panel.className='pocket-index';
 panel.setAttribute('aria-labelledby','index-title');
 panel.innerHTML='<header><h2 id="index-title">Portfolio index</h2><button type="button" aria-label="Close index">×</button></header>'+
  '<input autofocus type="search" aria-label="Search the portfolio" placeholder="Try Python, Habita or portraits" autocomplete="off">'+
  '<div class="index-filters" role="group" aria-label="Section"></div><p role="status"></p><div class="index-results"></div>';
 document.body.append(panel);
 const input=panel.querySelector('input'),filters=panel.querySelector('.index-filters'),list=panel.querySelector('.index-results');
 let section='All';
 function render(){
  const terms=input.value.trim().toLowerCase().split(/\s+/);
  const hits=entries.filter(row=>(section==='All'||row[0]===section)&&terms.every(t=>
   [row[0]==='Photos'?'photos photography':row[0],row[1],row[2],row[4]].join(' ').toLowerCase().includes(t)));
  for(const b of filters.children)b.setAttribute('aria-pressed',b.textContent===section);
  panel.querySelector('[role=status]').textContent=hits.length?hits.length+(hits.length===1?' entry':' entries'):'No matches. Try another word or section.';
  list.replaceChildren();
  for(const [group,title,detail,url] of hits){
   const link=document.createElement('a');
   link.href=url;link.dataset.group=group;
   link.innerHTML='<span>'+group+'</span><strong>'+title+'</strong><small>'+detail+'</small>';
   list.append(link);
  }
  list.scrollTop=0;
 }
 for(const name of ['All','Work','Research','Builds','Photos','CV']){
  const b=document.createElement('button');
  b.type='button';b.textContent=name;
  b.onclick=()=>{section=name;render()};
  filters.append(b);
 }
 function show(){section='All';input.value='';render();panel.showModal();input.focus()}
 open.onclick=show;
 panel.querySelector('header button').onclick=()=>panel.close();
 panel.onclick=e=>{
  const link=e.target.closest('a');
  if(link){
   panel.close();
   if(link.pathname===location.pathname&&link.hash===location.hash&&link.hash){
    const id=link.hash.slice(1);
    const target=document.getElementById(id)||document.getElementById('tab-'+id)?.closest('.drawer');
    target?.scrollIntoView({block:'start'});
   }
  }else if(e.target===panel){
   const r=panel.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close();
  }
 };
 input.oninput=render;
 panel.onkeydown=e=>{
  e.stopPropagation();
  if(e.isComposing)return;
  if(e.target===input&&e.key==='Enter'){e.preventDefault();list.firstElementChild?.click()}
  if(!['ArrowDown','ArrowUp'].includes(e.key))return;
  if(e.target!==input&&!list.contains(e.target))return;
  e.preventDefault();
  if(e.target===input)(e.key==='ArrowDown'?list.firstElementChild:list.lastElementChild)?.focus();
  else (e.key==='ArrowDown'?e.target.nextElementSibling:e.target.previousElementSibling||input)?.focus();
 };
 document.addEventListener('keydown',e=>{
  if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.isComposing&&!document.querySelector('dialog[open]')&&
    !e.target.closest('input,textarea,select,[contenteditable]')){e.preventDefault();show()}
 });
})();

/* N opens the dated notes from the alphabet or a shared link. */
(()=>{
 const note=document.querySelector('#now');
 for(const chip of document.querySelectorAll('.foot-alpha li[aria-hidden]')){
  if(chip.textContent.trim()!=='N')continue;
  const a=document.createElement('a');
  a.className='chip live';
  a.style.cssText=chip.style.cssText;
  a.href=note?'#now':'index.html#now';
  a.innerHTML='<span>N</span><span class="vh">, Now</span>';
  chip.removeAttribute('aria-hidden');
  chip.removeAttribute('class');
  chip.removeAttribute('style');
  chip.replaceChildren(a);
 }
 if(!note)return;
 const cards=[...note.querySelectorAll('article')];
 let n=0;
 function show(){
  if(location.hash==='#now'&&!note.open)note.showModal();
  else if(location.hash!=='#now'&&note.open)note.close();
 }
 note.querySelector('footer button').onclick=()=>{
  n=(n+1)%cards.length;
  cards.forEach((el,i)=>el.hidden=i!==n);
  note.querySelector('footer span').textContent='0'+(n+1)+' / 03';
 };
 note.querySelector('header button').onclick=()=>note.close();
 note.onclose=()=>{if(location.hash==='#now')history.replaceState(null,'',location.pathname+location.search)};
 document.querySelectorAll('a[href="#now"]').forEach(a=>{
  a.setAttribute('aria-haspopup','dialog');
  a.addEventListener('click',e=>{
   if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
   e.preventDefault();
   history.replaceState(null,'','#now');show();
  });
 });
 addEventListener('hashchange',show);
 show();
})();
