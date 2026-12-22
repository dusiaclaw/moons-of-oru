/* ---------- Rules engine: pure state in, state out. No DOM. ---------- */
const MOONS=['Ash','Brine','Cinder','Dapple','Ember','Frost','Glint','Hush','Iris'];
const VALUE=[1,1,2,2,3,3,3,4,4];
const GROUPS=[
  {name:'Inner Pair',moons:[0,1],lead:4,sole:6},
  {name:'The Belt',moons:[2,3,4,5,6],lead:4,sole:6},
  {name:'The Trine',moons:[4,5,6],lead:6,sole:9},
  {name:'Far Pair',moons:[7,8],lead:4,sole:6}];
const COMET=100,HOLLOW=101;                       // always wins / always loses
const isSpec=c=>c>=100, suitOf=c=>isSpec(c)?-1:Math.floor(c/20), rankOf=c=>c%20;
const rnd=n=>Math.floor(Math.random()*n);
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const lowRank=n=>n===4?6:n===3?7:8;
function fullDeck(n){const d=[COMET,HOLLOW];for(let s=0;s<4;s++)for(let r=lowRank(n);r<=14;r++)d.push(s*20+r);return d}
const from=(s,start)=>Array.from({length:s.n},(_,i)=>(start+i)%s.n);
const active=s=>from(s,s.holder).filter(p=>s.bids[p]&&s.bids[p]!=='pass');
const nm=(s,p)=>s.players[p].name;
function say(s,p,t){s.log.push({p,t,r:s.round});if(s.log.length>60)s.log.shift()}

function newGame(players){
  const n=players.length;
  const s={n,players,round:0,holder:rnd(n),board:MOONS.map(()=>Array(n).fill(0)),reserve:Array(n).fill(9),lost:Array(n).fill(0),
    anom:players.map(()=>['-1','+1','x2','+3']),boats:players.map(()=>[]),supply:shuffle([1,1,1,2,2,2,3,3,3]),used:[],log:[],seq:0};
  startRound(s);return s;
}
function startRound(s){
  if(s.round)s.holder=(s.holder+1)%s.n;
  s.round++;
  let d,t;
  do{ d=shuffle(fullDeck(s.n));s.hands=s.players.map(()=>d.splice(0,s.round).sort(cardOrder));
      do t=d.pop(); while(t!==undefined&&isSpec(t)); }while(t===undefined);
  s.trump=t;s.bids=Array(s.n).fill(null);s.tricks=Array(s.n).fill(0);s.trick=[];s.results=Array(s.n).fill(null);s.acks=[];
  s.played=[];s.turn=s.holder;s.phase=s.round>=8?'study':'bid';
}
const cardOrder=(a,b)=>(isSpec(a)-isSpec(b))||a-b;
const ledSuit=trick=>{for(const x of trick)if(!isSpec(x.c))return suitOf(x.c);return -1};
function legal(hand,trick){const l=ledSuit(trick);if(l<0||!hand.some(c=>suitOf(c)===l))return hand.slice();return hand.filter(c=>isSpec(c)||suitOf(c)===l)}
function power(c,led,tr){if(c===COMET)return 1000;if(c===HOLLOW)return -1;const u=suitOf(c);return u===tr?100+rankOf(c):u===led?rankOf(c):0}
function bestIn(trick,tr){const l=ledSuit(trick);let b=0;for(let i=1;i<trick.length;i++)if(power(trick[i].c,l,tr)>power(trick[b].c,l,tr))b=i;return b}

/* every set of anomalies that turns t tricks into exactly b */
function anomSets(have,t,b){
  const out={};
  (function go(v,used){ if(used.length&&v===b){const k=used.slice().sort().join(' ');if(!out[k])out[k]=used.slice()}
    for(const a of have)if(!used.includes(a))go(a==='x2'?v*2:v+Number(a),[...used,a]);})(t,[]);
  const all=Object.values(out);                    // drop wasteful sets that contain a smaller one
  return all.filter(x=>!all.some(y=>y.length<x.length&&y.every(a=>x.includes(a)))).sort((x,y)=>x.length-y.length);
}
/* where can p take a settler from, for a landing on moon m (-1 = reserve) */
function sources(s,p,m){const o=[];if(s.reserve[p]>0)o.push(-1);s.board.forEach((b,i)=>{if(i!==m&&b[p]>0)o.push(i)});return o}
const raidable=(s,p,m)=>s.board[m].some((v,q)=>q!==p&&v>0);
function shuttleMoves(s,p){const o=[];for(const b of [...new Set(s.boats[p])].sort())s.board.forEach((x,i)=>{if(x[p]>0)for(const d of[-1,1]){const to=i+d*b;if(to>=0&&to<9)o.push({b,from:i,to})}});return o}

function pending(s){
  if(s.phase==='study'||s.phase==='recap')return{type:s.phase,seats:s.players.map((_,i)=>i).filter(i=>!s.acks.includes(i))};
  if(s.phase==='trick')return{type:'auto',seats:[]};
  if(s.phase==='over')return{type:'over',seats:[]};
  return{type:s.phase,seats:[s.turn]};
}
function bad(m){throw new Error(m)}
function apply(s,p,a){
  const w=pending(s);
  if(w.type==='auto'){if(p!==-1||a.t!=='next')bad('wait');finishTrick(s);s.seq++;return s}
  if(!w.seats.includes(p))bad('not your turn');
  switch(s.phase){
    case'study':case'recap':
      if(a.t!=='ok')bad('ok expected');s.acks.push(p);
      if(s.acks.length===s.n){s.acks=[];if(s.phase==='study')s.phase='bid';else startRound(s)}break;
    case'bid':
      if(a.t==='pass'){s.bids[p]='pass';say(s,p,'sits this one out')}
      else if(a.t==='bid'){
        if(!Number.isInteger(a.m)||a.m<0||a.m>8)bad('moon');
        if(s.bids.some(b=>b&&b!=='pass'&&b.m===a.m))bad('taken');
        if(a.f!=='charter'&&a.f!=='raid')bad('face');
        if(a.f==='raid'&&!raidable(s,p,a.m))bad('nobody to raid');
        s.bids[p]={m:a.m,f:a.f};say(s,p,`bids ${a.m+1} on ${MOONS[a.m]} (${a.f})`)}
      else bad('bid');
      {const nx=from(s,s.holder).find(q=>s.bids[q]===null);
       if(nx!==undefined)s.turn=nx;else afterBids(s)}break;
    case'play':{
      if(a.t!=='play'||!legal(s.hands[p],s.trick).includes(a.c))bad('card');
      s.hands[p].splice(s.hands[p].indexOf(a.c),1);s.trick.push({p,c:a.c});s.played.push(a.c);
      const act=active(s);
      if(s.trick.length===act.length){s.phase='trick';s.win=s.trick[bestIn(s.trick,suitOf(s.trump))].p}
      else{let q=p;do q=(q+1)%s.n;while(!act.includes(q));s.turn=q}break}
    case'settle':
      if(a.t!=='place'||!sources(s,p,s.target).includes(a.from))bad('source');
      land(s,p,a.from);settleStep(s);break;
    case'anom':
      if(a.t!=='use'||!Number.isInteger(a.i)||a.i<-1||a.i>=s.opts.length)bad('anomaly');
      if(a.i<0)failBid(s,p);
      else{const set=s.opts[a.i];s.anom[p]=s.anom[p].filter(x=>!set.includes(x));s.results[p].used=set;
        say(s,p,`uses ${set.join(' ').replace('x2','×2')} to reach ${s.bids[p].m+1}`);winBid(s,p)}break;
    case'raid':
      if(a.t!=='evict'||a.q===p||!(s.board[s.target][a.q]>0))bad('target');
      evict(s,p,a.q);nextCount(s);break;
    case'shuttle':
      if(a.t==='fly'){
        const mv=shuttleMoves(s,p).find(x=>x.b===a.b&&x.from===a.from&&x.to===a.to);if(!mv)bad('move');
        s.board[mv.from][p]--;s.board[mv.to][p]++;s.boats[p].splice(s.boats[p].indexOf(mv.b),1);s.used.push(mv.b);
        say(s,p,`flies from ${MOONS[mv.from]} to ${MOONS[mv.to]}`)
      }else if(a.t!=='stay')bad('shuttle');
      s.ci++;shuttleStep(s);break;
    default:bad('over');
  }
  s.seq++;return s;
}
function afterBids(s){
  const act=active(s);
  if(act.length>1){s.phase='play';s.turn=act[0];s.trick=[];return}
  if(act.length===1){s.tricks[act[0]]=s.round;say(s,act[0],`is alone and wins all ${s.round}`)}
  beginCount(s);
}
function finishTrick(s){
  const w=s.win,c=s.trick.find(x=>x.p===w).c;s.tricks[w]++;s.turn=w;
  if(!isSpec(c)&&rankOf(c)===9){                   // a winning 9 settles at once
    s.target=s.tricks[w]-1;s.left=1;s.after='trick';say(s,w,`wins with a 9 and settles ${MOONS[s.target]}`);settleStep(s);
  }else nextTrick(s);
}
function nextTrick(s){s.trick=[];if(s.hands[s.win].length){s.phase='play';s.turn=s.win}else beginCount(s)}
function land(s,p,f){if(f<0)s.reserve[p]--;else s.board[f][p]--;s.board[s.target][p]++;s.left--}
function settleStep(s){
  const p=s.turn;
  while(s.left>0){const o=sources(s,p,s.target);if(!o.length){s.left=0;break}if(o.length===1){land(s,p,o[0]);continue}s.phase='settle';return}
  if(s.after==='trick')return nextTrick(s);
  if(s.after==='raid'){
    const v=s.players.map((_,q)=>q).filter(q=>q!==p&&s.board[s.target][q]>0);
    if(v.length===1)evict(s,p,v[0]);else if(v.length>1){s.phase='raid';return}
  }
  nextCount(s);
}
function evict(s,p,q){s.board[s.target][q]--;s.reserve[q]++;say(s,p,`evicts ${nm(s,q)} from ${MOONS[s.target]}`)}
function beginCount(s){s.trick=[];s.order=active(s);s.ci=-1;nextCount(s)}
function nextCount(s){
  s.ci++;
  if(s.ci>=s.order.length){s.ci=0;return shuttleStep(s)}
  const p=s.turn=s.order[s.ci],b=s.bids[p],t=s.tricks[p];
  s.results[p]={m:b.m,f:b.f,t,used:[],ok:false,note:''};
  if(t===b.m+1)return winBid(s,p);
  s.opts=anomSets(s.anom[p],t,b.m+1);
  if(s.opts.length){s.phase='anom';return}
  failBid(s,p);
}
function winBid(s,p){
  const b=s.bids[p],r=s.results[p];r.ok=true;s.target=b.m;s.left=2;s.after=b.f==='raid'?'raid':'count';
  say(s,p,`makes the bid on ${MOONS[b.m]}`);
  if(b.f==='charter'){
    if(!s.supply.length&&s.used.length){s.supply=shuffle(s.used);s.used=[]}
    if(s.supply.length){const x=s.supply.pop();s.boats[p].push(x);r.note='Shuttle '+x}
  }
  settleStep(s);
}
function failBid(s,p){
  const t=s.tricks[p],r=s.results[p];
  if(t===0){                                      // lost for good: reserve first, else the least valuable moon
    if(s.reserve[p]>0){s.reserve[p]--;s.lost[p]++}
    else{const i=s.board.findIndex(b=>b[p]>0);if(i>=0){s.board[i][p]--;s.lost[p]++}}
    r.note='Lost a settler';say(s,p,'wins nothing and loses a settler');return nextCount(s)}
  if(s.bids.some((b,q)=>q!==p&&b&&b!=='pass'&&b.m===t-1)){r.note=MOONS[t-1]+' was claimed';say(s,p,`misses, and ${MOONS[t-1]} is claimed`);return nextCount(s)}
  r.note='1 settler to '+MOONS[t-1];say(s,p,`misses the bid and lands on ${MOONS[t-1]}`);
  s.target=t-1;s.left=1;s.after='count';settleStep(s);
}
function shuttleStep(s){
  while(s.ci<s.order.length){const p=s.order[s.ci];if(shuttleMoves(s,p).length){s.phase='shuttle';s.turn=p;return}s.ci++}
  s.phase=s.round===9?'over':'recap';s.acks=[];
}
function scoreOf(board,n){
  const out=Array.from({length:n},()=>({moons:Array(9).fill(0),groups:Array(4).fill(0),total:0,settled:0,count:0}));
  const rate=(arr,p,lead,sole)=>{let o=0,mx=0;arr.forEach((v,q)=>{if(q!==p){o+=v;if(v>mx)mx=v}});return arr[p]<=0?0:o===0?sole:arr[p]>mx?lead:0};
  for(let p=0;p<n;p++){const r=out[p];
    for(let i=0;i<9;i++){const v=board[i][p];if(v){r.settled++;r.count+=v}r.moons[i]=v*VALUE[i]+rate(board[i],p,2,3)}
    GROUPS.forEach((g,k)=>{if(g.moons.every(i=>board[i][p]>0)){const sum=Array(n).fill(0);for(const i of g.moons)for(let q=0;q<n;q++)sum[q]+=board[i][q];r.groups[k]=rate(sum,p,g.lead,g.sole)}});
    r.total=r.moons.reduce((a,b)=>a+b,0)+r.groups.reduce((a,b)=>a+b,0)}
  return out;
}
function ranking(s){const r=scoreOf(s.board,s.n);return r.map((x,p)=>({p,...x})).sort((a,b)=>b.total-a.total||b.settled-a.settled||b.count-a.count)}
/* what seat p may see */
function viewFor(s,p){const v=JSON.parse(JSON.stringify(s));if(s.phase!=='study')v.hands=v.hands.map((h,q)=>q===p?h:h.map(()=>-1));v.supply=v.supply.length;if(!(s.phase==='anom'&&s.turn===p))v.opts=[];return v}

/* ---------- Computer opponents ---------- */
const AI={
  strength(c,tr){return c===COMET?200:c===HOLLOW?-1:suitOf(c)===tr?50+rankOf(c):rankOf(c)},
  policy(hand,trick,tr,need,nAct){
    const L=legal(hand,trick);if(L.length===1)return L[0];
    const st=c=>AI.strength(c,tr);L.sort((a,b)=>st(a)-st(b));
    const l=ledSuit(trick);let top=-2;for(const x of trick){const v=power(x.c,l,tr);if(v>top)top=v}
    const wins=trick.length?L.filter(c=>power(c,l<0?suitOf(c):l,tr)>top):L;
    if(need>0){if(!wins.length)return L[0];return trick.length===nAct-1&&need<hand.length?wins[0]:wins[wins.length-1]}
    if(!trick.length)return L[0];
    const lose=L.filter(c=>!wins.includes(c));return lose.length?lose[lose.length-1]:L[0];
  },
  worth(s,p,board,res){const sc=scoreOf(board,s.n);let o=0;sc.forEach((x,q)=>{if(q!==p&&x.total>o)o=x.total});
    const left=(9-s.round)/9;return sc[p].total-.45*o+res*(s.round<9?.4+.9*left:0)},
  setCost(s,set){const c={'-1':1.2,'+1':1.8,'x2':1.8,'+3':3};return set.reduce((a,x)=>a+c[x],0)*(9-s.round)/9},
  /* value of ending the round on t tricks with this bid */
  outcome(s,p,m,f,t){
    let cost=0,ok=t===m+1;
    if(!ok){let best=1e9;for(const o of anomSets(s.anom[p],t,m+1)){const c=AI.setCost(s,o);if(c<best)best=c}if(best<1e9){ok=true;cost=best}}
    const b=s.board.map(x=>x.slice());let res=s.reserve[p],bonus=0;
    const put=to=>{if(res>0){res--;b[to][p]++;return}const i=b.findIndex((x,i)=>i!==to&&x[p]>0);if(i>=0&&i<to){b[i][p]--;b[to][p]++}};
    if(ok){put(m);put(m);if(f==='charter')bonus=.3+1.4*(9-s.round)/9;else{let q=-1;b[m].forEach((v,k)=>{if(k!==p&&v>0&&(q<0||v<b[m][q]))q=k});if(q>=0)b[m][q]--}}
    else if(t>0){if(!s.bids.some((x,q)=>q!==p&&x&&x!=='pass'&&x.m===t-1))put(t-1)}
    else res--;
    return AI.worth(s,p,b,res)+bonus-cost;
  },
  /* deal the unseen cards at random */
  deal(s,p,open){
    if(open)return s.hands.map(h=>h.slice());
    const gone=new Set([...s.hands[p],...s.played,s.trump]);const pool=shuffle(fullDeck(s.n).filter(c=>!gone.has(c)));
    return s.hands.map((h,q)=>q===p?h.slice():pool.splice(0,h.length));
  },
  rollout(s,p,hands,seats,trick,turn,first,want,mine){
    const tr=suitOf(s.trump),got=s.tricks.slice(),n=seats.length;trick=trick.slice();let k=seats.indexOf(turn);
    while(true){
      if(trick.length===n){const w=trick[bestIn(trick,tr)].p;got[w]++;trick=[];k=seats.indexOf(w);if(!hands[w].length)return got[p]}
      const q=seats[k],h=hands[q];if(!h.length)return got[p];
      let c;if(first!==null&&q===p){c=first;first=null}else c=AI.policy(h,trick,tr,(q===p?mine:want[q])-got[q],n);
      h.splice(h.indexOf(c),1);trick.push({p:q,c});k=(k+1)%n;
    }
  },
  wants(s){return s.players.map((_,q)=>{const b=s.bids[q];return b&&b!=='pass'?Math.min(b.m+1,s.round):Math.max(1,Math.round(s.round/s.n))})},
  bid(s,p,sharp){
    const K=sharp?36:9,r=s.round,want=AI.wants(s),dist=[];
    const seats=from(s,s.holder).filter(q=>s.bids[q]!=='pass');
    if(seats.length<2)seats.push(...from(s,s.holder).filter(q=>!seats.includes(q)).slice(0,1));
    for(let need=0;need<=r;need++){const d=Array(r+1).fill(0);for(let k=0;k<K;k++)d[AI.rollout(s,p,AI.deal(s,p,sharp&&r>=8),seats,[],seats[0],null,want,need)]+=1/K;dist.push(d)}
    let best={t:'pass'},bv=AI.worth(s,p,s.board,s.reserve[p])+(sharp?.2:.0);
    for(let m=0;m<9;m++){if(s.bids.some(b=>b&&b!=='pass'&&b.m===m))continue;
      for(const f of raidable(s,p,m)?['charter','raid']:['charter']){
        const U=Array.from({length:r+1},(_,t)=>AI.outcome(s,p,m,f,t));
        for(const d of dist){let v=0;for(let t=0;t<=r;t++)v+=d[t]*U[t];if(!sharp)v+=Math.random()*5-2.5;if(v>bv){bv=v;best={t:'bid',m,f}}}}}
    return best;
  },
  play(s,p,sharp){
    const L=legal(s.hands[p],s.trick),b=s.bids[p],have=s.tricks[p],rem=s.hands[p].length;
    if(L.length===1)return{t:'play',c:L[0]};
    const U=Array.from({length:s.round+1},(_,t)=>AI.outcome(s,p,b.m,b.f,t));
    let goal=have;for(let t=have;t<=have+rem;t++)if(U[t]>U[goal]+1e-9)goal=t;
    const seats=active(s),want=AI.wants(s);
    if(!sharp)return{t:'play',c:Math.random()<.18?L[rnd(L.length)]:AI.policy(s.hands[p],s.trick,suitOf(s.trump),goal-have,seats.length)};
    let best=L[0],bv=-1e9;const K=26,deals=Array.from({length:K},()=>AI.deal(s,p,false));
    for(const c of L){let v=0;for(const d of deals)v+=U[AI.rollout(s,p,d.map(h=>h.slice()),seats,s.trick,p,c,want,goal)];if(v>bv){bv=v;best=c}}
    return{t:'play',c:best};
  },
  act(s,p,level){
    const sharp=level!=='relaxed';
    const tryIt=(list,extra=()=>0)=>{let b=null,bv=-1e9;for(const a of list){const x={...s,board:s.board.map(r=>r.slice()),reserve:s.reserve.slice()};
      if(a.t==='place'){if(a.from<0)x.reserve[p]--;else x.board[a.from][p]--;x.board[s.target][p]++}
      if(a.t==='evict'){x.board[s.target][a.q]--}
      if(a.t==='fly'){x.board[a.from][p]--;x.board[a.to][p]++}
      const v=AI.worth(s,p,x.board,x.reserve[p])+extra(a);if(v>bv){bv=v;b=a}}return b};
    switch(s.phase){
      case'study':case'recap':return{t:'ok'};
      case'bid':return AI.bid(s,p,sharp);
      case'play':return AI.play(s,p,sharp);
      case'settle':return tryIt(sources(s,p,s.target).map(f=>({t:'place',from:f})));
      case'raid':return tryIt(s.players.map((_,q)=>q).filter(q=>q!==p&&s.board[s.target][q]>0).map(q=>({t:'evict',q})));
      case'shuttle':return tryIt([{t:'stay'},...shuttleMoves(s,p).map(m=>({t:'fly',...m}))],a=>a.t==='fly'?-1.3*(9-s.round)/9*a.b/2:0);
      case'anom':{ // compare the cheapest fix with accepting the miss
        const b=s.bids[p],t=s.tricks[p],bare={...s,anom:s.anom.map((x,q)=>q===p?[]:x)};
        let i=0;s.opts.forEach((o,k)=>{if(AI.setCost(s,o)<AI.setCost(s,s.opts[i]))i=k});
        return{t:'use',i:AI.outcome(s,p,b.m,b.f,t)>AI.outcome(bare,p,b.m,b.f,t)?i:-1}}
    }
  }
};
