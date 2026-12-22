{
const $=i=>document.getElementById(i),esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const store={get(k,d){try{return JSON.parse(localStorage.getItem('oru.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('oru.'+k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem('oru.'+k)}catch{}}};
const opt=Object.assign({look:'dusk',speed:'normal',tap:false,name:'',level:'sharp',rivals:2},store.get('opt',{}));
const saveOpt=()=>{store.set('opt',opt);document.documentElement.dataset.look=opt.look};saveOpt();
const PACE={slow:1.7,normal:1,fast:.4};
const VERSION='0.1.0';

/* ---------- pictures ---------- */
const SUIT=['<circle cx="12" cy="12" r="5.5"/><path d="M12 1l2 4h-4zM12 23l2-4h-4zM1 12l4-2v4zM23 12l-4-2v4zM4 4l4.300 1.500-2.800 2.800zM20 4l-1.500 4.300-2.800-2.800zM4 20l1.500-4.300 2.800 2.800zM20 20l-4.300-1.500 2.800-2.800z"/>',
 '<path d="M12 1.500C15 7 19.500 10.500 19.500 15a7.500 7.500 0 0 1-15 0C4.500 10.500 9 7 12 1.500z"/>','<path d="M21 3C9 3 3 8 3 14.500c0 2 .6 3.500 1.400 4.600L2.500 22l1.400 1 2-2.600C14 23.500 21 17 21 3zM7 17.500C9 13 12 10 16.500 7.500 13.500 11 10.500 14 8.300 18z" fill-rule="evenodd"/>',
 '<path d="M12 1l7 7-7 15L5 8z"/><path d="M12 1l2.500 7L12 23 9.500 8z" fill="#fff8" />'];
const SNAME=['Sun','Tide','Leaf','Crystal'],SCOL=['#ffc04a','#5dbcf5','#7fd487','#f58ac6'];
const suitSvg=(s,c)=>`<svg viewBox="0 0 24 24" fill="${c||'currentColor'}" aria-hidden="true">${SUIT[s]}</svg>`;
const COMETS='<svg viewBox="0 0 24 24"><path d="M22 2C14 4 7 8 4 13l7 7c5-3 9-10 11-18z" fill="#ff7350"/><path d="M19 5c-5 2-9 5-11.500 9l3 3C15 14 17.500 10 19 5z" fill="#ffd05a"/><circle cx="7.500" cy="16.500" r="5" fill="#fff3da"/></svg>';
const HOLLOWS='<svg viewBox="0 0 24 24"><ellipse cx="12" cy="12" rx="11.500" ry="4.500" fill="none" stroke="#7fd0ff" stroke-width="2" transform="rotate(-20 12 12)"/><circle cx="12" cy="12" r="6" fill="#020709" stroke="#d7a6ff" stroke-width="1.200"/></svg>';
const FACE={11:'J',12:'Q',13:'K',14:'A'},rk=c=>FACE[rankOf(c)]||rankOf(c);
const cardName=c=>c===COMET?'Comet, always wins':c===HOLLOW?'Hollow, always loses':rk(c)+' of '+SNAME[suitOf(c)];
const cardIn=c=>isSpec(c)?`<span>${c===COMET?'Comet':'Hollow'}</span>${c===COMET?COMETS:HOLLOWS}`:`<span>${rk(c)}</span>${suitSvg(suitOf(c))}`;
const cardCls=c=>'card '+(isSpec(c)?'sp':'s'+suitOf(c));
const TOK=['<path d="M2 20a10 11 0 0 1 20 0z"/><path d="M10 20v-6h4v6z" fill="#0007"/>','<path d="M12 2l10 18H2z"/><path d="M12 10l3.500 10h-7z" fill="#0007"/>','<path d="M4 20V8l4 3V5h8v6l4-3v12z"/><path d="M10 20v-6h4v6z" fill="#0007"/>','<path d="M12 2l8 5v8l-8 7-8-7V7z"/><circle cx="12" cy="11" r="3.500" fill="#0007"/>'];
const tok=p=>`<svg viewBox="0 0 24 22" fill="var(--p${p})" aria-hidden="true">${TOK[p]}</svg>`;
/* nine moons, lit from the upper left */
const MART=[
 ['#cfc6ba','#a79c90','<circle cx="34" cy="38" r="11"/><circle cx="66" cy="30" r="7"/><circle cx="60" cy="66" r="14"/><circle cx="28" cy="68" r="6"/>'],
 ['#5cc3c9','#2b8f9e','<path d="M0 44c18-9 30 7 50 0s32-9 50 0v13c-18-9-32 7-50 0s-32 9-50 0zM0 72c18-7 32 7 50 0s32-7 50 0v8H0z"/>'],
 ['#e87a4c','#8e2f22','<path d="M50 18l9 22 21 6-17 13 6 25-19-14-21 13 6-24-17-14 23-4z"/><circle cx="50" cy="50" r="9" fill="#ffd05a"/>'],
 ['#f2d9a4','#c98f4e','<circle cx="30" cy="30" r="9"/><circle cx="58" cy="24" r="5"/><circle cx="72" cy="48" r="10"/><circle cx="42" cy="56" r="7"/><circle cx="24" cy="64" r="5"/><circle cx="58" cy="78" r="8"/>'],
 ['#c94f3d','#ffb347','<path d="M10 40l20 8 8-14 16 12 14-18 22 10-20 8-10 16-18-4-6 22-8-20z"/>'],
 ['#dff1f7','#9cc9dd','<path d="M0 0h100v30c-14 10-22-4-34 4s-22 10-34 0-20 6-32 0z" fill="#fff"/><path d="M20 62l22 6 14-10 24 12M42 68l4 24" fill="none" stroke="#9cc9dd" stroke-width="3"/>'],
 ['#8fe0c0','#3da98b','<path d="M50 6l20 30-20 14-22-14zM28 36l22 14-6 40-30-26zM70 36l24 14-30 40-14-40z" fill-opacity=".55"/>'],
 ['#8d86b8','#5f578f','<ellipse cx="50" cy="34" rx="60" ry="7"/><ellipse cx="50" cy="54" rx="60" ry="5"/><ellipse cx="50" cy="72" rx="60" ry="8"/>'],
 ['#f4a6c8','#7f7fe0','<path d="M-5 30C30 10 60 60 105 30v14C60 74 30 24-5 44z"/><path d="M-5 62C30 42 60 92 105 62v10C60 102 30 52-5 72z" fill="#ffe08a"/>']];
let uid=0;
function moonArt(i){const [a,b,d]=MART[i],k='m'+uid++;return`<defs><clipPath id="${k}"><circle cx="50" cy="50" r="42"/></clipPath></defs><g clip-path="url(#${k})"><rect width="100" height="100" fill="${a}"/><g fill="${b}">${d}</g><path d="M100 0v100H0C60 96 92 60 88 0z" fill="#031b2255"/></g><path d="M13 42A38 38 0 0 1 44 12" stroke="#fff9" stroke-width="3" fill="none" stroke-linecap="round"/>`}
function drawArt(){
  const at=(i,x,y,r)=>`<svg x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}" viewBox="0 0 100 100">${moonArt(i)}</svg>`;
  let st='';for(let i=0;i<46;i++)st+=`<circle cx="${(i*97)%400}" cy="${(i*61)%330}" r="${.8+i%3*.5}" fill="#fff3da" opacity="${.35+i%4*.15}"/>`;
  $('art').innerHTML=`<defs><linearGradient id="pl" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffcf73"/><stop offset="1" stop-color="#e2603f"/></linearGradient><clipPath id="pc"><circle cx="205" cy="265" r="118"/></clipPath></defs>${st}
  <path d="M30 330A190 52 -16 0 1 378 214" fill="none" stroke="#fff3da" stroke-width="16" opacity=".55"/>
  <circle cx="205" cy="265" r="118" fill="url(#pl)"/><g clip-path="url(#pc)"><path d="M80 210c60 26 160-10 260-30v22c-90 14-190 60-260 34zM80 270c80 30 170-16 260-34v34c-90 16-190 60-260 30zM80 340c90 16 160-20 260-40v18c-90 20-180 60-260 44z" fill="#fff3da" opacity=".3"/><path d="M330 130v270H120c120-10 180-120 170-270z" fill="#5a1e1a" opacity=".35"/></g>
  <path d="M30 330C40 392 330 300 378 214" fill="none" stroke="#fff3da" stroke-width="16"/><path d="M34 340C60 384 320 300 374 226" fill="none" stroke="#2f8580" stroke-width="3" opacity=".6"/>
  ${at(5,72,118,34)}${at(8,330,96,46)}${at(2,350,360,26)}${at(6,52,226,18)}${at(1,212,80,17)}
  <path d="M0 470C80 390 170 420 240 445s110-10 160-30v400H0z" fill="#14636a"/><path d="M0 530c90-50 190-20 260-30s100-30 140-50v360H0z" fill="#0a444d"/>
  <g transform="translate(82 372)"><path d="M0 60a46 46 0 0 1 92 0z" fill="#ff7350"/><path d="M60 18a46 46 0 0 1 32 42H70c2-16-2-30-10-42z" fill="#b83c26"/><path d="M36 60V38a10 10 0 0 1 20 0v22z" fill="#ffe9a8"/><path d="M46 14V-14" stroke="#fff3da" stroke-width="3"/><path d="M46-14l22 7-22 8z" fill="#ffd05a"/></g>
  <g transform="translate(232 420)"><path d="M0 44a30 30 0 0 1 60 0z" fill="#ffd05a"/><path d="M40 16a30 30 0 0 1 20 28H46c1-11-1-20-6-28z" fill="#c07d1c"/><circle cx="24" cy="32" r="6" fill="#0a444d"/></g>
  <g transform="translate(322 384)"><path d="M14 0c14 14 16 40 12 62H2C-2 40 0 14 14 0z" fill="#fff3da"/><path d="M14 0c14 14 16 40 12 62h-8c4-24 3-44-4-62z" fill="#a9cfca"/><circle cx="13" cy="28" r="5" fill="#14636a"/><path d="M2 46l-10 24h12zM26 46l10 24H24z" fill="#ff7350"/></g>`;
}
drawArt();
/* the board: a winding path so that neighbours really are neighbours */
const CELL=[0,1,2,5,4,3,6,7,8];
{const o=Array(9);CELL.forEach((c,i)=>o[c]=i);
$('board').innerHTML=`<svg id="orbit" viewBox="0 0 300 300" preserveAspectRatio="none" fill="none" stroke="var(--ink)" stroke-opacity=".5" stroke-width="2.500"><path vector-effect="non-scaling-stroke" stroke-dasharray="2 7" stroke-linecap="round" d="M50 50H250C310 50 310 150 250 150H50C-10 150-10 250 50 250H250"/></svg>`+
 o.map(i=>`<button class="moon" data-m="${i}"><svg viewBox="0 0 100 100" aria-hidden="true">${moonArt(i)}</svg><span class="tok"></span><span class="tag"></span></button>`).join('')}

/* ---------- game session ---------- */
let G=null,timer=0,selM=-1,selC=null,shown='',lastLog=0,prevB=null;
const view=()=>G.mode==='guest'?G.v:G.s,me=()=>G.me;
const seatBot=p=>{const x=G.s.players[p];return x.bot||x.away};
function start(names,mode,extra={}){G={mode,me:0,s:newGame(names),...extra};enter()}
function enter(){selM=-1;selC=null;shown='';prevB=null;lastLog=view().log.length;show('game');changed()}
function show(id){for(const v of document.querySelectorAll('.view'))v.classList.toggle('on',v.id===id);if(id==='menu')$('bResume').hidden=!store.get('save',null)}
function act(a){
  if(G.mode==='guest'){Net.toHost({t:'act',a,seq:G.v.seq});return}
  doAct(G.me,a);
}
function doAct(p,a){try{apply(G.s,p,a)}catch(e){console.log('refused',e.message);return false}changed();return true}
function changed(){
  if(G.mode!=='guest'){
    if(G.s.phase==='over')store.del('save');else store.set('save',{mode:G.mode,s:G.s,code:G.code,tokens:G.tokens});
    if(G.mode==='host')Net.cast();
    schedule();
  }
  selC=null;if(view().phase!=='bid')selM=-1;
  render();
}
function schedule(){
  clearTimeout(timer);const s=G.s,w=pending(s),k=PACE[opt.speed],g=G;
  const later=(f,ms)=>timer=setTimeout(()=>{if(G===g)f()},ms);
  if(w.type==='over')return;
  if(w.type==='auto')return later(()=>doAct(-1,{t:'next'}),1500*k);
  const b=w.seats.filter(seatBot);if(!b.length)return;
  const p=b[0],away=s.players[p].away&&!s.players[p].bot;
  if(w.type==='recap'||w.type==='study')return later(()=>doAct(p,{t:'ok'}),away?6000:60);
  later(()=>doAct(p,AI.act(s,p,s.level||'sharp')),away?8000:(w.type==='play'?750:w.type==='bid'?1000:900)*k);
}
/* ---------- drawing ---------- */
const btn=(html,a,cls='')=>`<button class="${cls}" data-a='${esc(JSON.stringify(a))}'>${html}</button>`;
const who=(v,p)=>p===me()?'You':esc(v.players[p].name);
const plural=(n,w)=>n+' '+w+(n===1?'':'s');
function setText(){
  const v=view(),p=me(),mine=pending(v).seats.includes(p),b=v.bids[p],T=v.turn;let say='',act='';
  const wait=x=>`${esc(v.players[T].name)} ${x}`;
  const trick=()=>v.trick.map((x,i)=>`<div class="tc ${v.phase==='trick'&&x.p===v.win?'win':''}"><div class="${cardCls(x.c)} ${i===v.trick.length-1&&v.phase==='play'?'in':''}">${cardIn(x.c)}</div><span>${who(v,x.p)}</span></div>`).join('');
  if(v.phase==='bid'){
    if(!mine){say=wait('is choosing a bid…');if(selM>=0)selM=-1}
    else if(selM<0){say=`How many of the ${plural(v.round,'trick')} will you win?<small>Tap the moon with that number to bid on it.</small>`;act=btn('Sit this one out<small>Nothing gained, nothing lost</small>',{t:'pass'})}
    else{const n=selM+1,sets=n<=v.round||Array.from({length:v.round+1},(_,t)=>t).some(t=>anomSets(v.anom[p],t,n).length);
      say=`${MOONS[selM]}: reach exactly ${plural(n,'trick')}<small>${!sets?'You cannot reach this, even with anomalies.':n>v.round?'More than you hold, so you will need anomalies.':'Success puts 2 settlers here.'}</small>`;
      act=btn('Charter<small>+ draw a shuttle</small>',{t:'bid',m:selM,f:'charter'},'go')+(raidable(v,p,selM)?btn('Raid<small>+ evict a rival</small>',{t:'bid',m:selM,f:'raid'},'go'):'<button disabled>Raid<small>No rivals here</small></button>')}
  }else if(v.phase==='play'||v.phase==='trick'){
    const inn=b&&b!=='pass',need=inn?b.m+1-v.tricks[p]:0,goal=!inn?'You are sitting out.':`You have ${v.tricks[p]} of ${b.m+1}.`+(need<0?' Over your bid.':'');
    say=v.phase==='trick'?`${who(v,v.win)} ${v.win===p?'win':'wins'} the trick.<small>${goal}</small>`:mine?`Your turn. ${goal}<small>${selC!==null?'Tap it again to play.':v.trick.length?ledSuit(v.trick)>=0?'Follow '+SNAME[ledSuit(v.trick)]+' if you can.':'Any card may set the suit.':'Lead any card.'}</small>`:wait('is playing…')+`<small>${goal}</small>`;
    act=trick();
  }else if(v.phase==='settle'){
    if(!mine)say=wait('is placing settlers…');
    else{say=`Settle ${MOONS[v.target]}${v.left>1?' ('+v.left+' to place)':''}<small>Where does the settler come from?</small>`;act=sources(v,p,v.target).map(f=>btn(f<0?`Reserve (${v.reserve[p]})`:MOONS[f],{t:'place',from:f},f<0?'go':'')).join('')}
  }else if(v.phase==='anom'){
    if(!mine)say=wait('may bend the count…');
    else{say=`You won ${v.tricks[p]}, but bid ${b.m+1}<small>Anomalies can fix it. Each works once per game.</small>`;act=v.opts.map((o,i)=>btn('Use '+o.join(' ').replace('x2','×2').replace(/-/g,'−'),{t:'use',i},'go')).join('')+btn('Accept the miss',{t:'use',i:-1})}
  }else if(v.phase==='raid'){
    if(!mine)say=wait('is choosing who to evict…');
    else{say='Evict one settler from '+MOONS[v.target];act=v.players.map((x,q)=>q!==p&&v.board[v.target][q]>0?btn(tok(q).replace('<svg','<svg width="18" height="16"')+' '+esc(x.name),{t:'evict',q}):'').join('')}
  }else if(v.phase==='shuttle'){
    if(!mine)say=wait('may fly a shuttle…');
    else{say='Fly one shuttle?<small>It moves one settler exactly 1, 2 or 3 moons.</small>';act=btn('Not now',{t:'stay'},'go')+shuttleMoves(v,p).map(m=>btn(`${MOONS[m.from]} → ${MOONS[m.to]}<small>Shuttle ${m.b}</small>`,{t:'fly',...m})).join('')}
  }else if(v.phase==='over')say='The nine expeditions are over.',act='<button class="go" id="fin">See the result</button>';
  else say=v.acks.includes(p)?'Waiting for the other captains…':'';
  $('say').innerHTML=say;$('act').innerHTML=act;if($('fin'))$('fin').onclick=()=>overSheet();
}
function render(){
  const v=view(),p=me(),w=pending(v),mine=w.seats.includes(p),sc=scoreOf(v.board,v.n),tr=suitOf(v.trump);
  $('round').textContent=`Round ${v.round}/9`;
  $('trump').innerHTML=suitSvg(tr,opt.look==='noon'?['#b56a00','#0f69a5','#24772f','#a52a72'][tr]:SCOL[tr])+``;$('trump').insertAdjacentHTML('afterbegin','<span>Trump</span>');$('trump').setAttribute('aria-label','Trump suit: '+SNAME[tr]);
  $('seats').innerHTML=from(v,p).map(q=>{const b=v.bids[q],x=v.players[q];
    const st=b===null?'to bid':b==='pass'?'sits out':`${v.tricks[q]} of ${b.m+1}`;
    return`<button class="seat ${w.seats.includes(q)&&!['recap','study'].includes(w.type)?'turn':''}" data-seat="${q}"><b>${tok(q)}<span>${who(v,q)}</span></b><i>${x.away?'away':st}<em>${sc[q].total}</em></i></button>`}).join('');
  for(const el of document.querySelectorAll('.moon')){const m=+el.dataset.m,q=v.bids.findIndex(b=>b&&b!=='pass'&&b.m===m),bidding=v.phase==='bid'&&mine;
    el.classList.toggle('can',bidding&&q<0&&selM<0);el.classList.toggle('off',bidding&&q>=0);el.classList.toggle('sel',selM===m||(v.phase==='settle'&&v.target===m));
    el.setAttribute('aria-label',`${m+1} ${MOONS[m]}, ${plural(VALUE[m],'point')} per settler. `+v.board[m].map((c,k)=>c?`${v.players[k].name} ${c}`:'').filter(Boolean).join(', '));
    el.querySelector('.tag').innerHTML=`<b>${m+1}</b> ${MOONS[m]}`;
    el.querySelector('.tok').innerHTML=v.board[m].map((c,k)=>c?`<span class="${prevB&&prevB[m][k]<c?'new':''}">${tok(k)}${c}</span>`:'').join('');
    el.querySelector('.flag')?.remove();if(q>=0){const f=document.createElement('span');f.className='flag';f.style.background=`var(--p${q})`;f.textContent=(q===p?'You':v.players[q].name)+(v.bids[q].f==='raid'?' ⚔':'');el.append(f)}}
  prevB=v.board.map(r=>r.slice());
  setText();
  $('game').classList.toggle('wide',!v.hands[p].length&&['settle','anom','raid','shuttle','recap','over'].includes(v.phase));
  const h=v.hands[p],W=$('hand').clientWidth||360,cw=66,step=h.length>1?Math.min(cw+6,(W-cw)/(h.length-1)):0,x0=(W-cw-step*(h.length-1))/2,ok=v.phase==='play'&&mine?legal(h,v.trick):null;
  $('hand').innerHTML=h.map((c,i)=>`<button class="${cardCls(c)} ${selC===c?'up':''} ${ok&&!ok.includes(c)?'no':''}" style="left:${x0+i*step}px" data-c="${c}" aria-label="${cardName(c)}">${cardIn(c)}</button>`).join('');
  /* news */
  const L=v.log;if(L.length&&v.phase!=='over'){const e=L[L.length-1],key=v.seq+e.t;if(render.k!==L.length+e.t+e.p){render.k=L.length+e.t+e.p;if(v.seq&&e.p!==p&&!/^bids/.test(e.t))toast(v.players[e.p].name+' '+e.t.replace('evicts You','evicts you'))}}
  /* sheets that belong to a phase */
  const key=v.phase+v.round;
  if((v.phase==='study'||v.phase==='recap')&&!v.acks.includes(p)&&shown!==key){shown=key;v.phase==='study'?studySheet():recapSheet()}
  if(v.phase==='over'&&shown!==key){shown=key;setTimeout(()=>G&&view().phase==='over'&&overSheet(),900)}
}
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2200)}
$('board').onclick=e=>{const b=e.target.closest('.moon');if(!b||!G)return;const m=+b.dataset.m,v=view();
  if(v.phase==='bid'&&pending(v).seats.includes(me())){if(v.bids.some(x=>x&&x!=='pass'&&x.m===m))return toast('That moon already has a bid');selM=selM===m?-1:m;render()}else moonSheet(m)};
$('hand').onclick=e=>{const b=e.target.closest('.card');if(!b)return;const c=+b.dataset.c,v=view();
  if(v.phase!=='play'||!pending(v).seats.includes(me()))return;
  if(!legal(v.hands[me()],v.trick).includes(c))return toast('You must follow '+SNAME[ledSuit(v.trick)]);
  if(opt.tap||selC===c)act({t:'play',c});else{selC=c;render()}};
$('act').onclick=e=>{const b=e.target.closest('[data-a]');if(b){const a=JSON.parse(b.dataset.a);for(const x of $('act').querySelectorAll('button'))x.disabled=true;selM=-1;act(a)}};
$('seats').onclick=()=>scoreSheet();$('gScore').onclick=()=>scoreSheet();$('gHow').onclick=()=>howSheet();
$('gMenu').onclick=()=>{const g=G;sheet(`<h2>Leave the table?</h2><p>${g.mode==='solo'?'Your game is saved. Pick Resume on the first screen to go on.':g.mode==='host'?'You run this room, so the game pauses for everyone until you resume.':'The computer plays for you while you are away. Join again with the same code to take your seat back.'}</p><div class="row"><button id="stay">Keep playing</button><button class="go" id="leave">Leave</button></div>`);$('stay').onclick=close;$('leave').onclick=()=>{quit();close()}};
function quit(){clearTimeout(timer);Net.stop();G=null;show('menu')}

/* ---------- sheets ---------- */
let lock=false;
function sheet(html,locked=false){lock=locked;$('box').innerHTML=html;$('box').scrollTop=0;$('sheet').classList.add('on')}
function close(){$('sheet').classList.remove('on');lock=false;$('box').innerHTML=''}
$('sheet').onclick=e=>{if(e.target===$('sheet')&&!lock)close()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!lock)close()});
const ack=()=>{close();act({t:'ok'})};
function moonSheet(m){const v=view(),g=GROUPS.filter(g=>g.moons.includes(m));
  sheet(`<h2>${m+1}. ${MOONS[m]}</h2><p>${plural(VALUE[m],'point')} per settler. Leading adds 2, being the only captain here adds 3.</p><ul>${v.players.map((x,q)=>`<li>${tok(q)} ${who(v,q)}: ${plural(v.board[m][q],'settler')}</li>`).join('')}</ul>${g.map(g=>`<p><b>${g.name}</b> (${g.moons.map(i=>MOONS[i]).join(', ')}): lead +${g.lead}, alone +${g.sole}. You need a settler on every moon of the group.</p>`).join('')}<button class="go" id="ok">Close</button>`);$('ok').onclick=close}
function table(v){const s=scoreOf(v.board,v.n),c=v.players.map((_,i)=>i),row=(n,f,k='')=>`<tr class="${k}"><td>${n}</td>${c.map(q=>`<td>${f(q)}</td>`).join('')}</tr>`;
  return`<table><tr><th></th>${c.map(q=>`<th>${tok(q)}</th>`).join('')}</tr>${MOONS.map((n,i)=>row(`${i+1} ${n}`,q=>s[q].moons[i]||'·')).join('')}${GROUPS.map((g,k)=>row(g.name,q=>s[q].groups[k]||'·')).join('')}${row('Total',q=>s[q].total,'tot')}</table>`}
function scoreSheet(){const v=view();
  sheet(`<h2>Scores now</h2><p>${v.players.map((x,q)=>tok(q).replace('<svg','<svg width="18" height="16"')+' '+who(v,q)).join('&ensp;')}</p>${table(v)}<h3>In hand</h3><table><tr><th></th><th>Reserve</th><th>Shuttles</th><th>Anomalies</th></tr>${v.players.map((x,q)=>`<tr><td>${who(v,q)}</td><td>${v.reserve[q]}</td><td>${v.boats[q].join(', ')||'–'}</td><td>${v.anom[q].join(' ').replace('x2','×2').replace('-1','−1')||'–'}</td></tr>`).join('')}</table><div class="row"><button class="go" id="ok">Close</button></div>`);$('ok').onclick=close}
function studySheet(){const v=view();
  sheet(`<h2>Open hands</h2><p>Round ${v.round} is dealt face up. Look well: the cards are hidden once you continue.</p>${from(v,me()).map(q=>`<h3>${who(v,q)}</h3><div class="cards">${v.hands[q].map(c=>`<div class="${cardCls(c)}" title="${cardName(c)}">${cardIn(c)}</div>`).join('')}</div>`).join('')}<div class="row"><button class="go" id="ok">I have seen enough</button></div>`,true);$('ok').onclick=ack}
function recapSheet(){const v=view(),s=scoreOf(v.board,v.n);
  sheet(`<h2>Round ${v.round} is done</h2><table><tr><th></th><th>Bid</th><th>Won</th><th>Result</th><th>Points</th></tr>${from(v,me()).map(q=>{const r=v.results[q];return`<tr><td>${tok(q)} ${who(v,q)}</td>${r?`<td>${r.m+1}</td><td>${r.t}${r.used.length?' '+r.used.join(' ').replace('x2','×2').replace('-1','−1'):''}</td><td>${r.ok?'Made it':'Missed'}${r.note?'<br><span class="dim">'+esc(r.note)+'</span>':''}</td>`:'<td>–</td><td>–</td><td>Sat out</td>'}<td><b>${s[q].total}</b></td></tr>`}).join('')}</table><div class="row"><button id="look">See the board</button><button class="go" id="ok">Round ${v.round+1}</button></div>`,true);
  $('ok').onclick=ack;$('look').onclick=()=>{close();$('say').textContent='The board after round '+v.round;$('act').innerHTML='<button class="go" id="nx">Start round '+(v.round+1)+'</button>';$('nx').onclick=ack}}
function overSheet(){const v=view(),r=ranking(v),w=r[0];
  sheet(`<h2>${w.p===me()?'You rule the moons!':esc(v.players[w.p].name)+' rules the moons'}</h2><p>${r.map((x,i)=>`${i+1}. ${who(v,x.p)}, ${plural(x.total,'point')}`).join('<br>')}</p>${table(v)}<p class="dim">Ties go to the captain on more moons, then with more settlers.</p><div class="row"><button id="mn">Menu</button>${G.mode==='guest'?'':'<button class="go" id="again">Play again</button>'}</div>`);
  $('mn').onclick=()=>{quit();close()};if($('again'))$('again').onclick=()=>{close();const l=G.s.level;G.s=newGame(G.s.players);G.s.level=l;enter()}}
const press=(k,vals)=>`<div class="row">${vals.map(([x,t])=>`<button data-k="${k}" data-v='${JSON.stringify(x)}' aria-pressed="${opt[k]===x}">${t}</button>`).join('')}</div>`;
function wirePress(){for(const b of $('box').querySelectorAll('[data-k]'))b.onclick=()=>{opt[b.dataset.k]=JSON.parse(b.dataset.v);saveOpt();for(const x of $('box').querySelectorAll(`[data-k="${b.dataset.k}"]`))x.setAttribute('aria-pressed',x===b);if(G)render()}}
function howSheet(){sheet(`<h2>How to play</h2>
<p>You lead settlers to nine moons. Over nine rounds you guess how many tricks you will win. The number you name is also the moon you settle.</p>
<h3>1. The deal</h3><p>Round 1 gives everyone 1 card, round 9 gives 9. One more card is turned up: its suit is trump. In rounds 8 and 9 all hands are shown for a moment first.</p>
<h3>2. The bid</h3><p>Tap a moon to promise exactly that many tricks. Each moon takes one bid. Choose how to go:</p><ul><li><b>Charter</b>: 2 settlers and a random shuttle.</li><li><b>Raid</b>: only where a rival lives. 2 settlers, and you evict one rival.</li><li><b>Sit out</b>: you skip the round.</li></ul>
<h3>3. The tricks</h3><p>Follow the suit that was led if you can. The highest trump wins, otherwise the highest card of the led suit. Cards rank up to 10, J, Q, K, A.</p><ul><li><b>Comet</b> always wins. <b>Hollow</b> always loses. You may play them at any time.</li><li>Win a trick <b>with a 9</b> and you place a settler at once, on the moon that matches your trick count so far.</li></ul>
<h3>4. The count</h3><ul><li><b>Made it</b>: put 2 settlers on your moon, from your reserve or from other moons.</li><li><b>Missed</b>: put 1 settler on the moon that matches your tricks, unless someone else bid there.</li><li><b>No tricks at all</b>: you lose a settler for good.</li><li><b>Anomalies</b> −1, +1, ×2 and +3 bend your count to match your bid. You may combine them in any order, but each works once per game.</li></ul>
<h3>5. Shuttles</h3><p>After the count you may fly one shuttle. It moves one settler exactly 1, 2 or 3 moons along the path.</p>
<h3>Points at the end</h3><table><tr><th>Moons</th><th>Each settler</th></tr><tr><td>Ash, Brine</td><td>1</td></tr><tr><td>Cinder, Dapple</td><td>2</td></tr><tr><td>Ember, Frost, Glint</td><td>3</td></tr><tr><td>Hush, Iris</td><td>4</td></tr></table>
<table><tr><th>Bonus</th><th>Most settlers</th><th>Only you</th></tr><tr><td>One moon</td><td>+2</td><td>+3</td></tr>${GROUPS.map(g=>`<tr><td>${g.name} (${g.moons[0]+1}–${g.moons.at(-1)+1})</td><td>+${g.lead}</td><td>+${g.sole}</td></tr>`).join('')}</table><p>A tie for the most gives no bonus. A group counts only if you live on all of its moons. The Belt and the Trine both count.</p>
<div class="row"><button class="go" id="ok">Got it</button></div>`);$('ok').onclick=close}
const LICENSE=`MIT License. Copyright (c) 2026 dusiaclaw. Permission is granted, free of charge, to use, copy, modify, publish and distribute this software, provided this notice is kept. The software comes "as is", without warranty of any kind.`;
function setSheet(){sheet(`<h2>Settings</h2><label>Look</label>${press('look',[['dusk','Dusk'],['noon','Noon'],['night','Night']])}<label>Game speed</label>${press('speed',[['slow','Slow'],['normal','Normal'],['fast','Fast']])}<label>Playing a card</label>${press('tap',[[false,'Two taps'],[true,'One tap']])}
<h3>Install on your phone</h3><p>Open the game at its web address, not inside another app.</p><ul><li><b>Android, Chrome</b>: menu ⋮, then Add to Home screen.</li><li><b>iPhone, Safari</b>: Share, then Add to Home Screen.</li></ul><h3>License</h3><p class="dim">${LICENSE}</p><p class="dim">Moons of Oru ${VERSION}. The rules follow the board game Azorean Settlers by Carlos Domingues (Azorean Board Games, 2026). This is an unofficial fan project with its own theme, text and art.</p><div class="row"><button class="go" id="ok">Done</button></div>`);wirePress();$('ok').onclick=close}
const BOTS=['Mirka','Osk','Tavi'];
function soloSheet(){sheet(`<h2>Play the computer</h2><label>Computer captains</label>${press('rivals',[[1,'1'],[2,'2'],[3,'3']])}<label>How well they play</label>${press('level',[['relaxed','Relaxed'],['sharp','Sharp']])}<div class="row"><button class="go" id="ok">Launch</button></div>`);wirePress();
  $('ok').onclick=()=>{close();start([{name:'You'},...BOTS.slice(0,opt.rivals).map(name=>({name,bot:true}))],'solo');G.s.level=opt.level}}
$('bSolo').onclick=soloSheet;$('bHow').onclick=howSheet;$('bSet').onclick=setSheet;
$('bResume').onclick=()=>resume();
function resume(){const x=store.get('save',null);if(!x)return;if(x.mode==='host'){x.s.players.forEach((p,i)=>{if(i&&!p.bot)p.away=true})}G={mode:x.mode,me:0,s:x.s,code:x.code,tokens:x.tokens};if(x.mode==='host')Net.host(x.code,()=>toast('Room '+x.code+' is open again'));enter()}

/* ---------- online: phone to phone, the host runs the rules ---------- */
const LIB='https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js',ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const Net={peer:null,conns:[],link:null,lobby:null,want:null,retry:0,gen:0,
  id:c=>'moons-of-oru-'+c,
  blocked:()=>!!window.claude||/claude/.test(location.hostname),
  lib(){return window.Peer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=LIB;s.onload=ok;s.onerror=()=>no(new Error('No connection'));document.head.append(s)})},
  async host(code,ready,tries=0){
    const g=++Net.gen;try{await Net.lib()}catch{return netFail('Check your internet connection.')}if(g!==Net.gen)return;
    const fixed=!!code;code=code||Array.from({length:4},()=>ABC[rnd(ABC.length)]).join('');
    const pr=Net.peer=new Peer(Net.id(code),window.ORU_PEER||{});
    pr.on('open',()=>{if(g===Net.gen){Net.code=code;ready(code)}});
    pr.on('error',e=>{if(g!==Net.gen)return;if(e.type==='unavailable-id'&&tries<15){pr.destroy();setTimeout(()=>g===Net.gen&&Net.host(fixed?code:'',ready,tries+1),fixed?4000:50)}else if(e.type!=='peer-unavailable')netFail('The room service did not answer.')});
    pr.on('disconnected',()=>setTimeout(()=>{if(g===Net.gen&&!pr.destroyed&&pr.disconnected)pr.reconnect()},1500));
    pr.on('connection',c=>{c.on('data',m=>Net.hear(c,m));c.on('close',()=>Net.gone(c));c.on('error',()=>Net.gone(c))});
  },
  hear(c,m){
    if(!m||typeof m!=='object')return;
    if(m.t==='hello'){
      const name=String(m.name||'Guest').slice(0,12),token=String(m.token||'').slice(0,40);
      if(!token)return;
      if(G&&G.mode==='host'){const p=G.tokens.indexOf(token);if(p<1)return c.send({t:'no',why:'This game has already started.'});
        for(const o of Net.conns)if(o.seat===p&&o!==c){o.seat=-1;o.close()}
        c.seat=p;Net.conns=Net.conns.filter(x=>x.seat>0&&x!==c);Net.conns.push(c);G.s.players[p].away=false;changed();return}
      if(!Net.lobby)return;
      const old=Net.lobby.find(x=>x.token===token);
      if(old){old.c=c;old.name=name}else if(Net.lobby.length>=4)return c.send({t:'no',why:'The room is full.'});else Net.lobby.push({name,token,c});
      lobbyDraw();
    }
    if(m.t==='act'&&G&&G.mode==='host'&&c.seat>0&&m.a&&typeof m.a==='object'){if(m.seq!==G.s.seq&&!['recap','study'].includes(G.s.phase)||!doAct(c.seat,m.a))c.send({t:'view',v:viewFor(G.s,c.seat),p:c.seat})}
  },
  gone(c){
    if(Net.lobby){Net.lobby=Net.lobby.filter(x=>x.c!==c);lobbyDraw()}
    if(G&&G.mode==='host'&&c.seat>0&&Net.conns.includes(c)){Net.conns=Net.conns.filter(x=>x!==c);G.s.players[c.seat].away=true;toast(G.s.players[c.seat].name+' lost connection');changed()}
  },
  cast(){for(const c of Net.conns)if(c.open)c.send({t:'view',v:viewFor(G.s,c.seat),p:c.seat})},
  token(){let t=store.get('token','')||Net.tok;if(!t){t=Math.random().toString(36).slice(2)+Date.now().toString(36);store.set('token',t)}return Net.tok=t},
  async join(code){
    const g=++Net.gen;Net.want=code;try{await Net.lib()}catch{return netFail('Check your internet connection.')}if(g!==Net.gen)return;
    const pr=Net.peer=new Peer(window.ORU_PEER||{});
    const again=()=>{if(g!==Net.gen)return;pr.destroy();if(++Net.retry>(G?40:3)){Net.retry=0;return netFail(G?'The host is gone.':'No room with that code. Ask your host to keep the room open.')}if(G)toast('Reconnecting…');setTimeout(()=>g===Net.gen&&Net.join(code),2500)};
    let heard=false,ended=false;const once=()=>{if(!ended){ended=true;again()}};
    pr.on('open',()=>{const c=Net.link=pr.connect(Net.id(code),{reliable:true});
      c.on('open',()=>c.send({t:'hello',name:opt.name,token:Net.token()}));
      c.on('data',m=>{if(g!==Net.gen||!m)return;heard=true;Net.retry=0;
        if(m.t==='no'){Net.stop();return netFail(String(m.why))}
        if(m.t==='lobby')waitSheet(code,m.names);
        if(m.t==='view'){const fresh=!G||G.mode!=='guest'||m.v.round<G.v.round;if(fresh){close();G={mode:'guest',me:m.p,v:m.v,code};enter()}else{const lk=G.v;G.v=m.v;if($('sheet').classList.contains('on')&&lock&&m.v.phase!==lk.phase)close();changed()}}});
      c.on('close',once);setTimeout(()=>{if(!heard)once()},9000)});
    pr.on('error',once);
  },
  toHost(m){if(Net.link&&Net.link.open)Net.link.send(m);else toast('Reconnecting…')},
  stop(){Net.gen++;Net.retry=0;if(Net.peer)Net.peer.destroy();Net.peer=Net.link=Net.lobby=null;Net.conns=[]}
};
document.addEventListener('visibilitychange',()=>{const p=Net.peer;if(!document.hidden&&p&&!p.destroyed&&p.disconnected)p.reconnect()});
addEventListener('pagehide',()=>{if(Net.peer)Net.peer.destroy()});
function netFail(t){if(G&&G.mode==='host')return toast(t);if(G&&G.mode==='guest'){G=null;show('menu')}Net.stop();sheet(`<h2>Not connected</h2><p id="why"></p><div class="row"><button class="go" id="ok">Back</button></div>`);$('why').textContent=t;$('ok').onclick=()=>onlineSheet()}
function onlineSheet(){
  if(Net.blocked())return sheet(`<h2>Play with friends</h2><p>Room codes need a direct link between phones, and this preview page does not allow that. They work when the game file runs at its own web address, such as GitHub Pages.</p><div class="row"><button class="go" id="ok">OK</button></div>`),$('ok').onclick=close;
  sheet(`<h2>Play with friends</h2><label for="nm">Your name</label><input type="text" id="nm" maxlength="12" autocomplete="off"><div class="row"><button class="go" id="mk">Open a room</button></div><label for="cd">Or enter a room code</label><input type="text" id="cd" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false"><div class="row"><button id="jn">Join</button></div>`);
  $('nm').value=opt.name;const ok=()=>{opt.name=$('nm').value.trim().slice(0,12);saveOpt();if(!opt.name){$('nm').focus();toast('Enter your name first');return false}return true};
  $('mk').onclick=()=>{if(!ok())return;sheet('<h2>Opening a room…</h2>',true);Net.host('',c=>{Net.lobby=[];lobbyDraw()})};
  $('jn').onclick=()=>{const c=$('cd').value.trim().toUpperCase();if(!ok())return;if(!/^[A-Z0-9]{4}$/.test(c))return toast('A code has 4 characters');sheet('<h2>Looking for the room…</h2>',true);Net.retry=0;Net.join(c)}}
let fill=0;
function lobbyDraw(){
  const L=Net.lobby;if(!L||G)return;const names=[opt.name,...L.map(x=>x.name)],free=4-names.length;fill=Math.min(fill,free);if(names.length+fill<2)fill=1;
  for(const x of L)if(x.c.open)x.c.send({t:'lobby',names});
  sheet(`<h2>Your room</h2><p>Friends enter this code:</p><div id="code">${Net.code}</div><ul>${names.map((n,i)=>`<li>${esc(n)}${i?'':' (you)'}</li>`).join('')}</ul><label>Add computer captains</label><div class="row">${Array.from({length:free+1},(_,i)=>`<button data-f="${i}" aria-pressed="${fill===i}" ${names.length+i<2?'disabled':''}>${i}</button>`).join('')}</div><div class="row"><button id="no">Close room</button><button class="go" id="st">Start</button></div>`,true);
  for(const b of $('box').querySelectorAll('[data-f]'))b.onclick=()=>{fill=+b.dataset.f;lobbyDraw()};
  $('no').onclick=()=>{Net.stop();close()};
  $('st').onclick=()=>{const l=Net.lobby;Net.lobby=null;Net.conns=l.map((x,i)=>(x.c.seat=i+1,x.c));close();
    start([{name:opt.name},...l.map(x=>({name:x.name})),...BOTS.slice(0,fill).map(name=>({name,bot:true}))],'host',{code:Net.code,tokens:['',...l.map(x=>x.token)]});G.s.level=opt.level}}
function waitSheet(code,names){if(!Array.isArray(names)||G)return;sheet(`<h2>Room ${esc(code)}</h2><p>You are in. The host starts the game.</p><ul>${names.slice(0,4).map(n=>`<li>${esc(n)}</li>`).join('')}</ul><div class="row"><button id="no">Leave</button></div>`,true);$('no').onclick=()=>{Net.stop();close()}}
$('bOnline').onclick=onlineSheet;
show('menu');addEventListener('resize',()=>G&&render());
const hot=window.claude?.hot;hot?.snapshot?.(()=>({solo:!!G&&G.mode==='solo'}));hot?.ready?.(d=>{if(d?.solo)resume()});
if(window.ORU_TEST)window.ORU={get G(){return G},Net,AI};
}
