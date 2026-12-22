const fs=require('fs'),assert=require('assert');
const src=fs.readFileSync(__dirname+'/../src/engine.js','utf8');
const E=new Function(src+';return{newGame,apply,pending,scoreOf,AI,anomSets,legal,bestIn,ranking,COMET,HOLLOW,viewFor,suitOf,isSpec}')();
// rulebook scoring example: red 3 + green 1 on moon 1, green 3 on moon 2
const b=Array.from({length:9},()=>[0,0]);b[0]=[3,1];b[1]=[0,3];
const r=E.scoreOf(b,2);assert.deepEqual([r[0].total,r[1].total],[5,11]);
assert(E.anomSets(['-1','+1','x2','+3'],2,6).some(x=>x.slice().sort().join()===['+1','x2'].sort().join())); // rulebook example
assert(E.bestIn([{c:14},{c:E.COMET},{c:26}],1)===1&&E.bestIn([{c:E.HOLLOW},{c:26},{c:14}],3)===1&&E.bestIn([{c:14},{c:26}],1)===1);
assert.deepEqual(E.legal([8,28,E.COMET],[{c:E.HOLLOW},{c:10}]),[8,E.COMET]);
const check=s=>{for(let p=0;p<s.n;p++){const on=s.board.reduce((a,x)=>a+x[p],0);assert.equal(on+s.reserve[p]+s.lost[p],9)}
 assert.equal(s.supply.length+s.used.length+s.boats.flat().length,9);
 for(const x of s.board)for(const v of x)assert(v>=0)};
let stat={};
function run(levels){const s=E.newGame(levels.map((l,i)=>({name:'P'+i})));let g=0,worst=0;
 while(E.pending(s).type!=='over'){assert(g++<3000);const w=E.pending(s);
  if(w.type==='auto')E.apply(s,-1,{t:'next'});else{const p=w.seats[0];const t=performance.now();const a=E.AI.act(s,p,levels[p]);worst=Math.max(worst,performance.now()-t);
   if(s.phase==='bid'){stat.bids=(stat.bids||0)+1;if(a.t==='pass')stat.pass=(stat.pass||0)+1}
   E.apply(s,p,a)}
  check(s);if(s.phase==='recap')for(const x of s.results)if(x){stat.n=(stat.n||0)+1;if(x.ok)stat.ok=(stat.ok||0)+1}}
 stat.worst=Math.max(stat.worst||0,worst);return s}
for(const n of[2,3,4]){let w=0,N=60,tot=0;for(let i=0;i<N;i++){const lv=Array(n).fill('relaxed');const k=i%n;lv[k]='sharp';const s=run(lv);const R=E.ranking(s);if(R[0].p===k)w++;tot+=R[0].total}
 console.log(n,'players: sharp wins',w,'/',N,'avg winning score',(tot/N).toFixed(1))}
console.log(stat);
