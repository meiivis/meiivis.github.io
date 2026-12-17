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
 if(phone)choose(phone,i=>{
  const img=phone.querySelector('img');img.src='img/folio/'+['home_mood','task_list','add_bill'][i]+'.png';
  img.alt=['Home screen with mood, task and bill summaries','Shared task list','New bill form with amount and roommate fields'][i];
 });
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
