(()=>{
 const one=s=>document.querySelector(s);
 function choose(box,fn){
  const buttons=[...box.querySelectorAll('.choices button')];
  buttons.forEach((b,i)=>b.onclick=()=>{
   buttons.forEach(t=>t.setAttribute('aria-pressed',String(t===b)));fn(i);
  });
 }
 const cloud=one('.cloud');
 if(cloud&&typeof garfSample!=='undefined'){
  const c=cloud.querySelector('canvas'),ctx=c.getContext('2d');
  const frames=garfSample.map(x=>Uint8Array.from(atob(x),v=>v.charCodeAt(0)));
  let frame=0,yaw=.44,pitch=.38,drag;
  function draw(){
   const a=frames[frame],sy=Math.sin(yaw),cy=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch);
   ctx.clearRect(0,0,c.width,c.height);
   const points=[];
   for(let i=0;i<a.length;i+=3){
    const x=a[i]-128,y=a[i+1]-128,z=a[i+2]-128,v=x*sy-y*cy;
    points.push([320+(x*cy+y*sy)*1.58,210+(v*sp-z*cp)*1.58,v*cp+z*sp,i<628*3]);
   }
   points.sort((a,b)=>a[2]-b[2]);
   for(const [x,y,z,first] of points){
    ctx.fillStyle=first?'#b73171':'#315e54';ctx.globalAlpha=.72+.002*z;
    ctx.beginPath();ctx.arc(x,y,3.6+.009*z,0,Math.PI*2);ctx.fill();
   }
   c.setAttribute('aria-label',['Initial positions','GARF prediction','Reference assembly'][frame]+'. Drag or use arrow keys to rotate the two fragments.');
  }
  c.onpointerdown=e=>{drag=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)};
  c.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-drag[0])*.014;pitch+=(e.clientY-drag[1])*.014;drag=[e.clientX,e.clientY];draw()};
  c.onlostpointercapture=()=>drag=null;
  c.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key))return;
   e.preventDefault();yaw+=.18*((e.key==='ArrowRight')-(e.key==='ArrowLeft'));pitch+=.18*((e.key==='ArrowDown')-(e.key==='ArrowUp'));draw()};
  cloud.querySelector('.reset-view').onclick=()=>{yaw=.44;pitch=.38;draw()};
  choose(cloud,i=>{frame=i;draw()});cloud.hidden=false;draw();
 }
 const map=one('.map-print button');
 if(map)map.onclick=()=>{
  const img=map.querySelector('img');img.hidden=!img.hidden;map.querySelector('span').hidden=!img.hidden;
  map.setAttribute('aria-pressed',String(img.hidden));map.parentNode.querySelector('em').textContent=img.hidden?'Front':'Flip';
 };
 const whale=one('.whale');
 if(whale){
  const photo=whale.querySelector('.fluke img'),caption=whale.querySelector('.caption');
  const notes=[caption.textContent,'Three possible clues: pale patches on the left, flecks on the right and a dip in the middle.','The pale patches near the left tip stand out most clearly. The outline is approximate.'];
  function fallback(){whale.classList.add('missing');whale.querySelector('.fluke').textContent='Photo unavailable · See the NPS source below.'}
  photo.onerror=fallback;if(photo.complete&&!photo.naturalWidth)fallback();
  choose(whale,i=>{whale.dataset.step=i;caption.textContent=notes[i]});
 }
 const phone=one('.phone');
 if(phone){
  const viewer=one('#habita-view'),panels=[phone,viewer];
  let current=0;
  function screen(i){
   current=i;
   for(const panel of panels){
    const el=panel.querySelector('iframe'),url='habita-'+['home','tasks','bills'][i]+'.html';
    if((panel===phone||viewer.open)&&el.getAttribute('src')!==url)el.src=url;
    el.title='Habita '+['home','tasks','add bill'][i]+', read-only preview';
    panel.querySelectorAll('.choices button').forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
   }
  }
  const size=el=>{
   const w=el.clientWidth;
   if(!w)return;
   const frame=el.querySelector('iframe');
   frame.style.transform='scale('+w/460+')';
   frame.style.height=Math.ceil(el.clientHeight*460/w)+'px';
  };
  const observer=new ResizeObserver(entries=>entries.forEach(e=>size(e.target)));
  panels.forEach(panel=>{choose(panel,screen);observer.observe(panel.querySelector('.phone-body'))});
  phone.querySelector('.expand-app').onclick=()=>{viewer.showModal();screen(current);size(viewer.querySelector('.phone-body'))};
  viewer.querySelector('.app-bar button').onclick=()=>viewer.close();
  viewer.onclick=e=>{if(e.target===viewer){const r=viewer.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)viewer.close()}};
 }
 const disc=one('.vinyl');
 if(disc)disc.onclick=()=>{
  const b=disc.getAttribute('aria-pressed')==='false';
  disc.setAttribute('aria-pressed',String(b));disc.setAttribute('aria-label',b?'Flip to track count':'Flip to model score');
  disc.querySelector('span').innerHTML=b?'Side B<b>0.9318</b>macro AUC':'Side A<b>50k+</b>tracks';
  disc.nextElementSibling.textContent=b?'Side B · PyTorch, 0.9318 macro AUC':'Side A · Over 50,000 tracks';
 };
 const periods=one('.periods');
 if(periods){
  periods.hidden=false;
  const buttons=[...periods.querySelectorAll('button')];
  buttons.forEach(b=>b.onclick=()=>{
   b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));
   let n=0;
   buttons.forEach(t=>{const low=t.getAttribute('aria-pressed')==='true';n=low?n+1:0;t.setAttribute('aria-label','Period '+t.textContent+(low?', low usage':', active'))});
   periods.querySelector('output').textContent=n+' consecutive low period'+(n===1?'':'s')+' · '+(n===6?'Review candidate':'Keep monitoring');
  });
 }
 const copy=one('.copy-mail');
 if(copy){
  copy.hidden=false;copy.onclick=async()=>{
   const email=copy.previousElementSibling.href.slice(7);
   try{await navigator.clipboard.writeText(email);copy.textContent='Email copied';setTimeout(()=>copy.textContent='Copy email',2200)}
   catch{copy.textContent=email}
  };
 }
})();

/* One print per project in the Builds index. */
(()=>{
 const deck=document.querySelector('.build-prints');
 if(!deck)return;
 const samples=[...deck.querySelectorAll('.sample')];
 const links=[...document.querySelectorAll('.build-index a')];
 const caption=deck.querySelector('[aria-live]');
 const open=deck.querySelector('.print-open');
 const controls=deck.querySelectorAll('.print-controls button');
 const count=deck.querySelector('.print-page');
 let current=-1;
 function show(i){
  if(i===current)return;
  if(i<0||i>=links.length)return;
  current=i;
  samples.forEach((sample,k)=>sample.dataset.slot=(k-i+samples.length)%samples.length);
  links.forEach((link,k)=>link.classList.toggle('on-top',k===i));
  caption.textContent=links[i].querySelector('.build-name').textContent;
  if(open){
   open.href=links[i].hash;
   count.textContent=(i+1)+'/'+links.length;
   open.setAttribute('aria-label','Open '+caption.textContent);
  }
 }
 links.forEach((link,i)=>{
  link.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')show(i)});
  link.addEventListener('click',()=>show(i));
  link.addEventListener('focus',()=>show(i));
 });
 const photo=deck.querySelector('.sample-map img');
 function unavailable(){photo.hidden=true;photo.parentElement.classList.add('no-photo');}
 photo.addEventListener('error',unavailable);
 if(photo.complete&&!photo.naturalWidth)unavailable();
 const step=delta=>show((current+delta+samples.length)%samples.length);
 if(open){
  controls[0].onclick=()=>step(-1);
  controls[1].onclick=()=>step(1);
  deck.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();
    step(e.key==='ArrowLeft'?-1:1);
   }
  });
  let origin=null,swiped=false;
  open.addEventListener('pointerdown',e=>{
   swiped=false;
   origin=e.isPrimary&&e.pointerType==='touch'?e:null;
  });
  open.addEventListener('pointercancel',()=>{origin=null});
  open.addEventListener('pointerup',e=>{
   if(!origin||origin.pointerId!==e.pointerId)return;
   const dx=e.clientX-origin.clientX,dy=e.clientY-origin.clientY;
   origin=null;
   if(Math.abs(dx)>Math.max(36,1.5*Math.abs(dy))){
    swiped=true;
    step(dx<0?1:-1);
   }
  });
  open.addEventListener('click',e=>{if(swiped&&e.detail)e.preventDefault();swiped=false});
 }else deck.querySelector('button').onclick=()=>step(1);
 function fromHash(){
  const i=links.findIndex(link=>link.hash===location.hash);
  if(i>=0)show(i);
 }
 show(0);
 fromHash();
 window.addEventListener('hashchange',fromHash);
 document.querySelectorAll('.build-turn a[href="#builds"]').forEach(back=>{
  back.addEventListener('click',()=>{
   const section=back.closest('section');
   show(links.findIndex(link=>link.hash==='#'+section.id));
   if(open)open.focus({preventScroll:true});
  });
 });
 deck.hidden=false;
 const room=deck.querySelector('.sample-room');
 const fit=()=>room.style.setProperty('--zoom',room.clientWidth/400);
 fit();
 if(window.ResizeObserver)new ResizeObserver(fit).observe(room);
})();

/* Group 23 appendix. Rows are [false positive %, false negative %]
   for comments mentioning Black identity, at cutoffs 0.3 through 0.7. */
(()=>{
 const cutoff=document.querySelector('#cutoff');
 if(!cutoff)return;
 const sheet=cutoff.closest('figure');
 const fourth=[[29.34,13.23],[13.37,30.35],[5.19,53.31],[0.6,73.54],[0.2,87.55]];
 const eighth=[[43.71,6.61],[21.96,19.46],[10.98,39.3],[2.79,63.04],[0.2,80.93]];
 const rows=sheet.querySelectorAll('.audit-row');
 function update(){
  const i=Math.round(cutoff.valueAsNumber*10)-3;
  sheet.querySelector('output').textContent=cutoff.valueAsNumber.toFixed(1);
  rows.forEach((row,k)=>{
   const rate=(k%2?eighth:fourth)[i][Math.floor(k/2)].toFixed(2)+'%';
   row.querySelector('b').style.width=rate;
   row.lastElementChild.textContent=rate;
  });
 }
 sheet.querySelector('.audit-slider').hidden=false;
 cutoff.addEventListener('input',update);
 window.addEventListener('pageshow',update);
 update();
})();
