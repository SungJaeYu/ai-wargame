#!/usr/bin/env node
// 반응표면 탐색: 모든 매개변수를 동시에 ±흔들어 대전하고, 회귀로 매개변수마다 승패 효과를 잰 뒤 유리한 쪽으로 옮긴다.
// 한 판이 모든 매개변수의 정보를 같이 주므로 하나씩 바꿔 보는 것보다 적은 판으로 신호를 찾는다.
// node tools/surface.js <중심> <상대들> [판 수=1600] [시작 시드=20001] [출력=surface-out.json] [보폭=1]
//   중심·상대: 에이전트 이름(ruleA, ruleD, tS, tA, tC, tP) 또는 {base,p} JSON 파일. 상대는 쉼표로 여러 개
//   출력은 validate.js에 그대로 넣어 새 시드로 검증한다
const {Worker,isMainThread,parentPort}=require('worker_threads'),fs=require('fs'),os=require('os'),SPACE=require('./space.js'),{load}=require('./load.js');
if(!isMainThread){
  const {ctx,run}=load();
  parentPort.on('message',j=>{ctx.__j=j;try{
    const r=run(`(()=>{AGENTS.c={plan:s=>planAI(s,__j.b,__j.p)};AGENTS.o={plan:s=>planAI(s,__j.o.base,__j.o.p)};const me=__j.me,f=me==='B'?'R':'B',r=WG.play(me==='B'?'c':'o',me==='B'?'o':'c',__j.s,undefined,'mix');return{w:r.winner,d:r.side[me].support-r.side[f].support}})()`);
    parentPort.postMessage({id:j.id,y:(r.w===j.me?1:r.w==='D'?.5:0)+.25*Math.tanh(r.d/40)})}catch(e){parentPort.postMessage({id:j.id,err:String(e.stack||e).slice(0,300)})}});
  return;
}
const {run}=load(),DEF=JSON.parse(run('JSON.stringify(PDEF)')),TU=JSON.parse(run('JSON.stringify(TUNED)'));
const get=n=>{let c;if(n==='ruleA'||n==='ruleD')c={base:n[4],p:{}};else c=TU.find(t=>t.k===n)||JSON.parse(fs.readFileSync(n,'utf8'));if(c.best)c=c.best[0];return{base:c.base,p:{...DEF[c.base],...c.p}}};
if(!process.argv[3]){console.error('사용법: node tools/surface.js <중심> <상대들> [판 수] [시작 시드] [출력] [보폭]');process.exit(1)}
const C=get(process.argv[2]),OP=process.argv[3].split(',').map(get),G=+process.argv[4]||1600,S0=+process.argv[5]||20001,OUT=process.argv[6]||'surface-out.json',STEP=+process.argv[7]||1,DL=.18,K=Object.keys(SPACE).filter(k=>C.p[k]!=null);
let rs=S0*7919;const rand=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};
const clamp=(k,v)=>{const[a,b,i]=SPACE[k];v=Math.max(a,Math.min(b,v));return i?Math.round(v):+v.toFixed(2)};
const jobs=[];
for(let n=0;n<G;n+=2){const z=K.map(()=>rand()<.5?-1:1); // 짝지은 두 판은 부호만 반대
  for(const sg of[1,-1]){const p={...C.p},x=K.map((k,a)=>{const[lo,hi,i]=SPACE[k],v=clamp(k,i&&hi-lo<=1?(z[a]*sg>0?hi:lo):C.p[k]+z[a]*sg*DL*(hi-lo));p[k]=v;return(v-C.p[k])/(hi-lo)});
    jobs.push({id:jobs.length,b:C.base,p,x,o:OP[(n>>1)%OP.length],s:S0+(n>>2),me:n%4<2?'B':'R'})}}
const Y=[],q=jobs.map(j=>j.id),t0=Date.now();let done=0,errs=0;
const pool=Array.from({length:os.cpus().length},()=>new Worker(__filename));
for(const w of pool){const give=()=>{const i=q.shift();if(i!=null){const{x,...j}=jobs[i];w.postMessage(j)}else if(done===jobs.length)fin()};
  w.on('message',r=>{done++;if(r.err){if(!errs++)console.error(r.err)}else Y[r.id]=r.y;give()});give()}
function fin(){
  const I=jobs.filter(j=>Y[j.id]!=null),N=I.length,P=K.length,m=I.reduce((a,j)=>a+Y[j.id],0)/N,mx=K.map((_,a)=>I.reduce((t,j)=>t+j.x[a],0)/N),A=Array.from({length:P},()=>new Float64Array(P+1));
  for(const j of I)for(let a=0;a<P;a++){const xa=j.x[a]-mx[a];for(let b=0;b<P;b++)A[a][b]+=xa*(j.x[b]-mx[b]);A[a][P]+=xa*(Y[j.id]-m)}
  const dg=A.map((r,a)=>r[a]);for(let a=0;a<P;a++)A[a][a]+=N*.0004; // 능형 회귀
  for(let a=0;a<P;a++){let pv=a;for(let r=a;r<P;r++)if(Math.abs(A[r][a])>Math.abs(A[pv][a]))pv=r;[A[a],A[pv]]=[A[pv],A[a]];for(let r=0;r<P;r++)if(r!==a){const f=A[r][a]/A[a][a];if(f)for(let c=a;c<=P;c++)A[r][c]-=f*A[a][c]}}
  const w=A.map((r,a)=>r[P]/r[a]),sd=Math.sqrt(I.reduce((t,j)=>t+(Y[j.id]-m)**2,0)/N),R=K.map((k,a)=>({k,eff:w[a]*DL,t:w[a]*Math.sqrt(dg[a])/sd})).sort((a,b)=>Math.abs(b.t)-Math.abs(a.t));
  console.log(`${N}판 · 평균 ${m.toFixed(3)} · 오류 ${errs} · ${((Date.now()-t0)/1000).toFixed(0)}초`);
  for(const r of R.slice(0,20))console.log(r.k.padEnd(8),'t',r.t.toFixed(1).padStart(5),' 효과',r.eff.toFixed(3).padStart(6),' 현재',C.p[r.k]);
  const mk=min=>{const p={...C.p};for(const r of R){if(Math.abs(r.t)<min)continue;const[lo,hi,i]=SPACE[r.k];let v=clamp(r.k,p[r.k]+Math.sign(r.t)*Math.min(1.6,Math.abs(r.t)/2.2)*DL*(hi-lo)*STEP);if(i&&v===p[r.k])v=clamp(r.k,v+Math.sign(r.t));p[r.k]=v}return{base:C.base,p}};
  fs.writeFileSync(OUT,JSON.stringify({best:[mk(2),mk(1.4),C]},null,1));console.log(`${OUT}: 후보 3개(효과 큰 것만 이동 · 넓게 이동 · 원래 중심). node tools/validate.js ${OUT} 3 8 <새 시드> <상대>로 검증한다`);process.exit(errs?1:0);
}
