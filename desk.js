(()=>{
const desk=document.querySelector('#desk'),open=document.querySelector('[data-desk]');
const tiles=[...document.querySelectorAll('.board-strip .tile')];
const find=s=>desk.querySelector(s), phone=find('.rotary'), reply=find('.answer');
const message=find('.answer span'),email=find('.answer a');
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const words=['HELLO','BONJOUR','你好','こんにちは'],langs=['en','fr','zh','ja'];
const order=[[7,4,11,8,14],[1,14,13,9,15,20,17],[13,7],[10,14,13,8,22]];
const bits=tiles.map((tile,i)=>{
 const el=document.createElement('span');
 el.className='cut';
 find('.letters').append(el);return el;
});
let page=0,loop,closing=false,call,ctx;
const pos=(x,y,a,size)=>`translate(${x}px,${y}px) translate(-50%,-50%) rotate(${a}deg) scale(${size/100})`;
function home(i){
 const r=tiles[i].getBoundingClientRect();
 return pos(r.left+r.width/2,r.top+r.height/2,parseFloat(tiles[i].style.getPropertyValue('--r'))||0,Math.min(r.width,r.height));
}
function scatter(i){
 const w=desk.clientWidth,h=desk.clientHeight;
 const x=[.02,.13,.24,.37,.49,.62,.75,.87,.98][i%9];
 const y=i<9?[.17,.03,.23,.07,.16,.06,.24,.09,.29][i]:i<18?[.83,.96,.75,.93,.84,.97,.76,.92,.82][i-9]:.32+(i-18)%4*.123;
 return pos((i<18?x:(i<22?.015:.985))*w,h*y,(i*97)%92-46,Math.min(w*.085,h*.085,72));
}
function move(el,end,ms,delay=0,via){
 const start=getComputedStyle(el).transform;
 el.getAnimations().forEach(a=>a.cancel());
 el.style.transform=end;
 if(calm.matches)return;
 const frames=[{transform:start}];
 if(via)frames.push({transform:via,offset:.42});
 frames.push({transform:end});
 el.animate(frames,{duration:ms,delay,fill:'backwards',easing:'cubic-bezier(.34,.05,.16,1)'});
}
function stop(){clearTimeout(loop)}
function schedule(){
 stop();
 if(!calm.matches&&page<3&&reply.hidden&&!document.querySelector('#hello').open)
 loop=setTimeout(()=>paint(page+1),page===0?3000:2650);
}
function paint(n,first=false){
 if(closing)return;
 page=n;
 const w=desk.clientWidth,h=desk.clientHeight,N=words[n].length;
 const s=Math.min(w*[.147,.107,.244,.153][n],h*.208);
 const label=find('.saying');label.lang=langs[n];label.textContent=words[n];
 find('.folio-num').textContent='0'+(n+1)+' / 04';
 bits.forEach((el,i)=>{
  const k=order[n].indexOf(i);
  const loose=scatter((i+n*5)%26);
  if(first)el.style.transform=home(i);
  el.className=k<0?'cut':'cut main-cut lang'+n;
  el.lang=k<0?'en':langs[n];el.textContent=k<0?String.fromCharCode(65+i):words[n][k];
  el.dataset.k=k;
  const u=k-(N-1)/2;
  const lift=[k%2?.04:-.04,u*u*.038-.15,k===0?-.1:.1,Math.sin(k*1.6)*.14][n];
  const angle=[[-9,6,-4,3,10][k],u*6,k===0?-7:5,[-6,9,4,-8,7][k]][n];
  const end=k<0?loose:pos(w/2+u*s*.99,h*.485+lift*s,angle,s);
  move(el,end,first&&k>=0?1080:650,k<0?i%6*22:k*45,first&&k>=0?loose:null);
 });
 schedule();
}
function hangup(){
 clearTimeout(call);phone.classList.remove('calling');reply.hidden=true;
 phone.setAttribute('aria-expanded','false');
 if(ctx){ctx.close().catch(()=>{});ctx=null}
}
phone.onclick=()=>{
 if(!reply.hidden){hangup();schedule();return}
 stop();phone.classList.add('calling');reply.hidden=false;
 phone.setAttribute('aria-expanded','true');
 email.hidden=true;message.textContent='Calling Mavis . . .';
 call=setTimeout(()=>{message.textContent='Out collecting hellos.';email.hidden=false;},1350);
 try{
  ctx=new AudioContext();
  for(const t of [0,.45,.9])for(const hz of [480,620]){
   const osc=ctx.createOscillator(),g=ctx.createGain(),at=ctx.currentTime+t;
   osc.frequency.value=hz;osc.connect(g).connect(ctx.destination);
   g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.028,at+.015);
   g.gain.linearRampToValueAtTime(0,at+.23);osc.start(at);osc.stop(at+.24);
  }
 }catch{}
};
open.onclick=()=>{
 desk.showModal();open.setAttribute('aria-expanded','true');
 desk.classList.remove('leaving');closing=false;
 paint(0,true);
};
async function close(){
 if(closing)return;
 stop();hangup();closing=true;
 const animations=[];
 if(!calm.matches){
  // Capture every position before changing the layout, even mid-flight.
  const paths=bits.map((el,i)=>{
   const from=el.getBoundingClientRect(),to=tiles[i].getBoundingClientRect();
   return {start:getComputedStyle(el).transform,end:home(i),
    dx:from.left+from.width/2-to.left-to.width/2,
    dy:from.top+from.height/2-to.top-to.height/2};
  });
  desk.classList.add('leaving');
  bits.forEach((el,i)=>{
   const {start,end,dx,dy}=paths[i];
   el.getAnimations().forEach(a=>a.cancel());
   const timing={duration:690,delay:(i%7)*12,fill:'both',easing:'cubic-bezier(.42,0,.18,1)'};
   // Keep the original greeting intact until the paper is almost home.
   animations.push(el.animate([{transform:start},{transform:end}],timing),
    el.animate([{opacity:1},{opacity:1,offset:.60},{opacity:0,offset:.96},{opacity:0}],timing),
    tiles[i].animate([{translate:dx+'px '+dy+'px',opacity:0},
     {offset:.60,opacity:0},{offset:.96,opacity:1},{translate:'0px 0px',opacity:1}],timing));
  });
  await Promise.allSettled(animations.map(a=>a.finished));
 }
 desk.close();
 animations.forEach(a=>a.cancel());
 open.setAttribute('aria-expanded','false');closing=false;
}
desk.oncancel=e=>{e.preventDefault();close()};
desk.onclick=e=>{if(!e.target.closest('button, .answer'))close()};
find('.exit-desk').onclick=close;
find('.step').onclick=()=>{hangup();paint((page+1)%4)};
find('.book-cover').addEventListener('click',()=>{stop();hangup()});
document.querySelector('#hello').addEventListener('close',()=>{if(desk.open)schedule()});
window.addEventListener('resize',()=>{if(desk.open&&!closing)paint(page)});
})();
