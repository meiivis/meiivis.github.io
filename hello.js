(()=>{
const book=document.querySelector('#hello');
const q=s=>book.querySelector(s);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const cards=[
  ['New York','NYC','If you were here, I’d take you on a walk with my camera. We’d probably stop every few steps.','#f5e3a3','#92405d','M6 44V26H15V17H21V11H24V3H26V11H29V17H34V31H39V22H46V44Z'],
  ['上海','SHA','你好呀！如果你来上海，我想带你去走走。走累了就找家小店，坐下来慢慢聊。','#f2b9d5','#883b53','M11 45L21 28A8 8 0 0 1 23 14L25 2L27 14A8 8 0 0 1 29 28L39 45H34L25 31L16 45ZM3 48H47'],
  ['Paris','PAR','On fait un tour à pied ? Je te laisse choisir la première rue, et moi, je choisis la suivante.','#c4a6df','#463775','M5 45Q22 28 25 3Q28 28 45 45H35Q25 29 15 45ZM13 32H37M19 19H31'],
  ['京都','KYO','こんにちは。京都の夏は暑かったけど、浴衣で歩いた日のこと、今でもよく覚えています。','#c5e0c4','#285d46','M3 9Q25 14 47 9L45 14H36L39 46H34L32 23H18L16 46H11L14 14H5ZM8 19H42V22H8Z'],
  ['Madrid','MAD','¿Y tú? ¿Cómo dices hola?','#f9b558','#823620','M25 1L29 13L39 5L36 17L49 16L39 25L49 34L36 33L39 45L29 37L25 49L21 37L11 45L14 33L1 34L11 25L1 16L14 17L11 5L21 13Z']
 ];
const names=['New York','Shanghai','Paris','Kyoto','Madrid'];
const greetings=['HELLO','你好','Bonjour','こんにちは','¡Hola!'];
const languages=['en','zh','fr','ja','es'];
const stamp=i=>`<svg aria-hidden="true" viewBox="0 0 76 90">
 <rect x="5" y="5" width="66" height="80" fill="var(--tone)" stroke="currentColor"/>
 <path d="${cards[i][5]}" transform="translate(13 10)" stroke="currentColor" fill="currentColor"/>
 <path d="M10 65H66" stroke="currentColor"/>
 <text x="38" y="79" text-anchor="middle" fill="currentColor" font-family="monospace" font-size="12">${cards[i][1]} · 0${i+1}</text></svg>`;
const storage='moi-stamps-v1';
let current=0, timer, opener;
const saved=new Set();
try{for(const i of JSON.parse(localStorage.getItem(storage)||'[]'))if(cards[i]&&Number.isInteger(i))saved.add(i)}catch{}
const slots=cards.map((c,i)=>{
 const b=document.createElement('button');
 b.style.setProperty('--tone',c[3]); b.style.color=c[4];
 b.innerHTML=stamp(i);
 b.onclick=()=>show(i);
 q('.album').append(b);return b;
});
function refresh(){
 slots.forEach((b,i)=>{
  b.classList.toggle('kept',saved.has(i));
  b.setAttribute('aria-pressed',current===i);
  b.setAttribute('aria-label',names[i]+(saved.has(i)?', collected':', uncollected'));
 });
 const done=saved.size===5;
 q('.tally').textContent=done?'Five hellos, all yours.':saved.size+' / 5 stamps collected';
 q('.gift').hidden=!done;
 const text=done?'Next city':saved.has(current)?'Next uncollected stamp':'Collect stamp';
 q('.collect').textContent=text+' ↗';
 q('.postage').setAttribute('aria-label',text+', '+names[current]);
}
function side(reverse){
 q('.salute').hidden=reverse;q('.reverse').hidden=!reverse;
 q('.turn').textContent=reverse?'Front ↺':'Turn over ↻';
}
function show(i){
 clearTimeout(timer);timer=null;
 current=i;side(false);
 const [city,code,msg,tone,ink]=cards[i];
 const letter=q('.letter');
 letter.style.setProperty('--tone',tone);letter.style.color=ink;letter.style.setProperty("--letterink",ink);
 q('.place').textContent='0'+(i+1)+' / '+names[i];
 q('.postage').innerHTML=stamp(i);
 const seal=q('.seal');seal.textContent=code;seal.hidden=!saved.has(i);
 const note=q('.reverse');note.lang=languages[i];note.textContent=msg;
 const word=q('.salute');word.lang=languages[i];word.replaceChildren();
 word.setAttribute('aria-label',greetings[i]);
 word.style.fontSize=[15,22,13,14,15][i]+'cqw';
 [...greetings[i]].forEach((c,k)=>{
  const piece=document.createElement('span');piece.textContent=c;
  piece.setAttribute('aria-hidden','true');
  piece.style.setProperty('--tilt',[-9,5,-3,8,-6,4,-5][k]+'deg');
  piece.style.setProperty('--lift',[2,-1,1,-2,2,0,1][k]+'cqw');
  word.append(piece);
  if(!reduced.matches)piece.animate([{opacity:0,translate:(k%2?30:-30)+'px -60px',rotate:(k%2?38:-38)+'deg'},{opacity:1,translate:'0 0',rotate:'0deg'}],{duration:440,delay:k*45,fill:'backwards',easing:'cubic-bezier(.2,.8,.3,1.18)'});
 });
 refresh();
}
function next(){
 for(let n=1;n<=5;n++){
  const i=(current+n)%5;
  if(saved.size===5||!saved.has(i))return i;
 }
}
function collect(){
 if(timer)return;
 if(saved.has(current))return show(next());
 saved.add(current);
 try{localStorage.setItem(storage,JSON.stringify([...saved]))}catch{}
 refresh();
 const seal=q('.seal');seal.hidden=false;
 if(!reduced.matches)seal.animate([{scale:2.4,opacity:0},{scale:.9,opacity:1},{scale:1}],{duration:340});
 if(saved.size<5)timer=setTimeout(()=>show(next()),reduced.matches?350:750);
}
q('.collect').onclick=q('.postage').onclick=collect;
q('.turn').onclick=()=>{
 clearTimeout(timer);timer=null;side(q('.reverse').hidden);
 if(!reduced.matches)q('.letter').animate([{transform:'perspective(850px) rotateY(-78deg)'},{transform:'none'}],{duration:360,easing:'ease-out'});
};
document.querySelectorAll('[data-hello]').forEach(b=>{
 b.setAttribute('aria-haspopup','dialog');
 b.onclick=()=>{
  opener=b;b.setAttribute('aria-expanded','true');book.showModal();
  show(saved.size===5?0:cards.findIndex((_,i)=>!saved.has(i)));
  book.scrollTop=0;q('.postage').focus({preventScroll:true});
 };
});
q('.fold').onclick=()=>book.close();
book.onclose=()=>{clearTimeout(timer);opener.setAttribute('aria-expanded','false');opener.focus()};
book.onclick=e=>{if(e.target===book){const r=book.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)book.close()}};
const phrases=['A little hello for you.','Hello, stranger!','Bonjour, toi !','¡Hola, hola!','Hello from M, moi.'];
const phrase=phrases[Math.floor(Math.random()*phrases.length)];
const gift=`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="600" viewBox="0 0 1000 600">
<rect width="1000" height="600" fill="#fff7de"/><rect x="24" y="24" width="952" height="552" stroke="#933650" stroke-width="3" stroke-dasharray="5 7" fill="none"/>
<g fill="#933650" text-anchor="middle"><text x="500" y="103" font-family="monospace" font-size="24">M, MOI   ✳   HELLO STAMP COLLECTION</text>
<text x="500" y="240" font-family="Georgia,serif" font-style="italic" font-size="88">${phrase}</text>
${cards.map((c,i)=>`<g transform="translate(${90+i*172} 310) rotate(${i%2?5:-5} 68 80) scale(1.8)">${stamp(i).replace(/<svg[^>]+>|<\/svg>/g,'').replaceAll('currentColor',c[4]).replace('var(--tone)',c[3])}</g>`).join('')}
<text x="500" y="535" font-size="25">${greetings.join('  ·  ')}</text></g></svg>`;
q('.download').href='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(gift);
})();
