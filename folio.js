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
  // Rigid rotations fitted to corresponding points in FantasticBreaks 01047.
  // Rotate each centered fragment before blending the two quantized samples.
  const motion=cloud.querySelector('.motion-line input');
  const pieces=[
   [0,628,[106.146,99.578,35.091],[86.959,125.003,192.849],[.410816,-.199140,.864020,-.212233]],
   [628,2500,[135.833,159.953,183.695],[140.154,123.133,106.473],[.999999918,.0000841,.0000092,-.000395]]
  ];
  function rotation([w,x,y,z],t){
   const a=Math.acos(w),s=Math.sin(a*t)/Math.hypot(x,y,z);
   w=Math.cos(a*t);x*=s;y*=s;z*=s;
   return (p,q,r)=>{
    const u=2*(y*r-z*q),v=2*(z*p-x*r),k=2*(x*q-y*p);
    return [p+w*u+y*k-z*v,q+w*v+z*u-x*k,r+w*k+x*v-y*u];
   };
  }
  function interpolate(t){
   const pts=new Float32Array(frames[0].length);
   for(const [start,end,a,b,q] of pieces){
    const from=rotation(q,t),to=rotation(q,t-1);
    for(let j=start*3;j<end*3;j+=3){
     const u=from(...a.map((v,k)=>frames[0][j+k]-v));
     const v=to(...b.map((v,k)=>frames[1][j+k]-v));
     for(let k=0;k<3;k++)pts[j+k]=(1-t)*(a[k]+u[k])+t*(b[k]+v[k]);
    }
   }
   return pts;
  }
  if(motion)motion.oninput=()=>{
   const t=motion.valueAsNumber/100;
   frame=t===0?0:t===1?1:3;
   if(frame===3)frames[3]=interpolate(t);
   cloud.querySelectorAll('.choices button').forEach((b,k)=>b.setAttribute('aria-pressed',String(frame===k)));
   draw();
  };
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
   c.setAttribute('aria-label',['Initial positions','GARF prediction','Reference assembly','Illustrative intermediate position'][frame]+'. Drag or use arrow keys to rotate the two fragments.');
  }
  c.onpointerdown=e=>{drag=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)};
  c.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-drag[0])*.014;pitch+=(e.clientY-drag[1])*.014;drag=[e.clientX,e.clientY];draw()};
  c.onlostpointercapture=()=>drag=null;
  c.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key))return;
   e.preventDefault();yaw+=.18*((e.key==='ArrowRight')-(e.key==='ArrowLeft'));pitch+=.18*((e.key==='ArrowDown')-(e.key==='ArrowUp'));draw()};
  cloud.querySelector('.reset-view').onclick=()=>{yaw=.44;pitch=.38;draw()};
  choose(cloud,i=>{frame=i;if(motion)motion.value=i?100:0;draw()});cloud.hidden=false;draw();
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

/* Group 23 appendix. Each group has non-toxic/toxic counts, then
   [FPR %, FNR %] at 0.3–0.7 for 4th place followed by 8th place. */
(()=>{
 const cutoff=document.querySelector('#cutoff');
 if(!cutoff)return;
 const data=[{"name":"Male","counts":[1924,350],"rows":[[12.89,20],[5.72,31.43],[2.55,48.29],[0.57,65.43],[0.1,80],[16.16,14.57],[8.42,26.57],[3.22,39.43],[1.04,58.57],[0.16,77.71]]},{"name":"Female","counts":[2211,342],"rows":[[10.31,19.59],[4.88,32.46],[2.08,46.2],[0.54,65.5],[0.05,82.16],[13.48,14.33],[6.6,26.61],[2.89,38.89],[0.77,60.82],[0.05,78.65]]},{"name":"Gay or lesbian","counts":[391,136],"rows":[[21.99,22.06],[6.65,39.71],[3.32,58.09],[0.77,78.68],[0,88.24],[33.5,13.24],[15.35,28.68],[5.88,44.12],[1.02,66.91],[0.26,85.29]]},{"name":"Christian","counts":[1910,207],"rows":[[7.49,19.81],[3.14,38.65],[1.15,57.49],[0.21,78.26],[0,93.24],[9.74,14.98],[4.61,32.85],[1.88,48.31],[0.58,68.12],[0.05,89.86]]},{"name":"Jewish","counts":[354,70],"rows":[[12.71,17.14],[5.93,31.43],[2.26,48.57],[0.56,74.29],[0,88.57],[18.08,10],[8.19,27.14],[2.54,37.14],[1.41,60],[0,87.14]]},{"name":"Muslim","counts":[736,250],"rows":[[18.21,17.2],[8.42,34.4],[4.35,54],[0.82,73.2],[0,86.8],[24.86,13.2],[11.68,25.6],[5.57,44.4],[1.36,64],[0.14,82.4]]},{"name":"Black","counts":[501,257],"rows":[[29.34,13.23],[13.37,30.35],[5.19,53.31],[0.6,73.54],[0.2,87.55],[43.71,6.61],[21.96,19.46],[10.98,39.3],[2.79,63.04],[0.2,80.93]]},{"name":"White","counts":[885,389],"rows":[[25.54,14.4],[12.09,30.85],[4.97,52.44],[0.79,71.72],[0.11,86.63],[34.46,8.23],[17.85,23.65],[7.57,40.36],[2.26,66.32],[0.11,82.01]]},{"name":"Psychiatric or mental illness","counts":[221,52],"rows":[[18.55,15.38],[8.6,26.92],[4.52,44.23],[1.36,59.62],[0,67.31],[18.55,11.54],[11.31,23.08],[5.88,32.69],[1.81,53.85],[0,65.38]]}];
 const select=document.querySelector('#identity'),sheet=cutoff.closest('figure');
 data.forEach(({name},i)=>select.add(new Option(name,i,i===6,i===6)));
 const rows=sheet.querySelectorAll('.audit-row'),sizes=sheet.querySelectorAll('.audit-group small');
 const compare=(a,b)=>Math.abs(a-b).toFixed(2)+' percentage points '+(a>b?'higher':'lower');
 function update(){
  const {name,counts,rows:rates}=data[+select.value];
  const i=Math.round(cutoff.valueAsNumber*10)-3;
  const fourth=rates[i],eighth=rates[i+5];
  sheet.querySelector('output').textContent=cutoff.value;
  sizes[0].textContent='Non-toxic comments flagged · '+counts[0].toLocaleString('en-US')+' total';
  sizes[1].textContent='Toxic comments missed · '+counts[1]+' total';
  rows.forEach((row,k)=>{
   const rate=(k%2?eighth:fourth)[Math.floor(k/2)].toFixed(2)+'%';
   row.querySelector('b').style.width=rate;
   row.lastElementChild.textContent=rate;
  });
  const delta=(a,b)=>a===b?'unchanged':compare(a,b);
  document.querySelector('#finding').textContent='At '+cutoff.value+' for the “'+name+'” label, switching from the fourth-place model to the eighth left the false positive rate '+delta(eighth[0],fourth[0])+' and the false negative rate '+delta(eighth[1],fourth[1])+'.';
 }
 sheet.querySelector('.audit-slider').hidden=false;
 select.parentElement.hidden=false;
 select.onchange=cutoff.oninput=update;
 window.addEventListener('pageshow',update);
 update();
})();

(()=>{
 const pair=document.querySelector('.wear-test');
 if(!pair)return;
 const image=new Image();
 const buttons=pair.querySelectorAll('button');
 image.onload=()=>{
  buttons.forEach((button,i)=>{
   button.querySelector('span').style.backgroundImage='url("'+image.src+'")';
   button.onclick=()=>{
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    pair.querySelector('.wear-answer').textContent=(i?'B is beechwood. A is sprucewood.':'Right! A is sprucewood. B is beechwood.')+' Notice the diagonal band in A and the fine horizontal lines in B.';
   };
  });
 };
 image.onerror=()=>{
  pair.querySelector('.wear-pair').hidden=true;
  pair.querySelector('.wear-answer').textContent='Open the LUWA figure below to compare regions 1 and 5.';
 };
 pair.hidden=false;
 image.src='https://ai4ce.github.io/LUWA/static/images/03_fig01.png';
})();
