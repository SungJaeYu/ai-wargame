#!/usr/bin/env node
// 규칙 AI 파라미터 진화 탐색.
// node tools/tune.js [세대=6] [개체=16] [훈련 시드 수=4] [출력=tune-out.json]
// 각 후보는 ruleA·ruleD를 상대로 양 진영에서 같은 맵 시드로 대전한다(공통 난수).
const {Worker,isMainThread,parentPort}=require('worker_threads');
const os=require('os'),fs=require('fs'),path=require('path');

// 탐색 공간: [최소, 최대, 정수 여부]
const SPACE={
  adv:[.6,2.4],terr:[2,16],thr:[.5,4],atkM:[.6,2.4],city:[6,30],hqDef:[4,24],infDef:[1,6],cmdP:[0,3],supP:[0,3],
  airRisk:[2,10],airThr:[0,8],lmThr:[6,22],mslThr:[6,22],strM:[.6,1.6],teamThr:[2,9],civA:[.3,2.5],civI:[1,8],
  spgHold:[0,1,1],samAgg:[0,1,1],airIdle:[0,1,1],pres:[0,60],
  reserve:[0,20],muR:[.4,1.4],manCap:[6,20,1],fill:[20,90],maxBuy:[1,6,1],nSpg:[0,4,1],nMlrs:[0,4,1],nMsl:[0,5,1],
  nSam:[0,4,1],nShd:[0,4,1],nAtg:[0,5,1],nFpv:[0,5,1],nLm:[0,4,1],ftrX:[-1,3,1],nEww:[0,2,1],nBmb:[0,2,1],bmbM:[40,150],cybM:[30,200],fillK:[0,4,1],oilLo:[20,80],facW:[0,25],facCap:[0,30],nCp:[0,3,1],ftrCap:[2,10,1],mobLo:[0,30],mobHi:[20,80],mobSup:[20,70],fortThr:[2,14],digStay:[0,6],focus:[0,3],focusF:[0,10],dead:[0,20],deadT:[0,14,1],kz:[0,25],night:[0,1,1],nItc:[0,3,1],covM:[0,140],shel:[0,3,1],dis:[0,1,1],abW:[0,16],gps:[0,1,1],smn:[0,1,1]
};
let OPP=[{n:'ruleA'},{n:'ruleD'}],LGN=0; // 리그: 세대마다 명예의 전당 상위가 상대로 추가된다

if(!isMainThread){
  const {load}=require('./load.js');const {ctx,run}=load();
  run(`var CAND={},OPPP={};AGENTS.cand={n:'cand',plan:s=>planAI(s,CAND.b,CAND.p)};AGENTS.lg={n:'lg',plan:s=>planAI(s,OPPP.b,OPPP.p)}`);
  parentPort.on('message',j=>{
    ctx.__j=j;
    try{
      run(`CAND={b:__j.base,p:__j.p};if(__j.opp.p)OPPP={b:__j.opp.base,p:__j.opp.p}`);
      const on=j.opp.p?'lg':j.opp.n,a=j.side==='B'?'cand':on,b=j.side==='B'?on:'cand';
      const r=run(`WG.play(${JSON.stringify(a)},${JSON.stringify(b)},${j.seed},undefined,'mix')`);
      const me=j.side,fo=me==='B'?'R':'B';
      parentPort.postMessage({id:j.id,w:r.winner===me?1:r.winner===fo?0:.5,m:r.vp[me]-r.vp[fo],how:r.how,turns:r.turns});
    }catch(e){parentPort.postMessage({id:j.id,err:String(e.message||e)})}
  });
  return;
}

const G=+(process.argv[2]||6),POP=+(process.argv[3]||16),NS=+(process.argv[4]||4),OUT=process.argv[5]||path.join(__dirname,'..','tune-out.json');
const SEEDS=Array.from({length:NS},(_,i)=>101+i*7);
const NW=Math.max(1,os.cpus().length);
let rs=Date.now()%100000;const rand=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};
const gauss=()=>{let u=0,v=0;while(!u)u=rand();while(!v)v=rand();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};

function clampP(k,v){const[a,b,i]=SPACE[k];if(!Number.isFinite(v))v=(a+b)/2;v=Math.max(a,Math.min(b,v));return i?Math.round(v):+v.toFixed(2)}
function randG(){const p={};for(const k in SPACE){const[a,b]=SPACE[k];p[k]=clampP(k,a+rand()*(b-a))}return{base:rand()<.5?'A':'D',p}}
function mutate(g,rate=.25,sc=.2){const p={...fromDef(g.base).p,...g.p};for(const k in p)if(p[k]==null)p[k]=0;for(const k in SPACE){if(rand()>rate)continue;const[a,b]=SPACE[k];p[k]=clampP(k,p[k]+gauss()*sc*(b-a))}return{base:rand()<.1?(g.base==='A'?'D':'A'):g.base,p}}
function cross(x,y){const p={};for(const k in SPACE)p[k]=rand()<.5?x.p[k]:y.p[k];return{base:rand()<.5?x.base:y.base,p}}
function fromDef(base){const src0=fs.readFileSync(path.join(__dirname,'..','js','engine.js'),'utf8'),src=src0.slice(src0.indexOf('PDEF='));const m=src.match(new RegExp(base+':\\{([^}]*)\\}'));const p={};for(const kv of m[1].replace(/\s/g,'').split(',')){const[k,v]=kv.split(':');if(k in SPACE)p[k]=+v}return{base,p}}

const pool=Array.from({length:NW},()=>new Worker(__filename));
function evalAll(cands,seeds){
  return new Promise(res=>{
    const jobs=[];let id=0;
    cands.forEach((c,ci)=>{for(const seed of seeds)for(const opp of OPP)for(const side of['B','R'])jobs.push({id:id++,ci,base:c.base,p:c.p,opp,side,seed})});
    const out=cands.map(()=>({w:0,m:0,n:0,err:0}));let done=0;const total=jobs.length,q=[...jobs];
    const give=w=>{const j=q.shift();if(j)w.postMessage(j)};
    for(const w of pool){
      w.removeAllListeners('message');
      w.on('message',r=>{const j=jobs[r.id],o=out[j.ci];if(r.err){o.err++;console.error('ERR',r.err)}else{o.w+=r.w;o.m+=r.m;o.n++}
        if(++done===total){res(out.map(o=>({...o,wr:o.n?o.w/o.n:0,mm:o.n?o.m/o.n:0,fit:o.n?o.w/o.n+.3*Math.tanh(o.m/o.n/50):-1})))}else give(w)});
      give(w);
    }
  });
}
const fmt=x=>`${x.base} 승률 ${(x.r.wr*100).toFixed(0)}% 점차 ${x.r.mm.toFixed(1)} fit ${x.r.fit.toFixed(3)}`;

const CACHE=new Map(),key=c=>JSON.stringify([c.base,c.p,OPP.map(o=>o.n)]);
async function evalPop(pop){
  const todo=pop.filter(c=>!CACHE.has(key(c)));
  const r=await evalAll(todo,SEEDS);todo.forEach((c,i)=>CACHE.set(key(c),r[i]));
  pop.forEach(c=>c.r=CACHE.get(key(c)));
}
(async()=>{
  const t0=Date.now();
  let pop=[fromDef('A'),fromDef('D')];
  const prev=fs.existsSync(OUT)?JSON.parse(fs.readFileSync(OUT,'utf8')):null;
  if(prev&&prev.best)for(const b of prev.best.slice(0,4))pop.push({base:b.base,p:{...fromDef(b.base).p,...b.p}});
  while(pop.length<POP)pop.push(randG());
  let hall=[];
  for(let g=0;g<G;g++){
    await evalPop(pop);
    const seen=new Set();hall=[...hall,...pop].sort((a,b)=>b.r.fit-a.r.fit).filter(c=>{const k=key(c);if(seen.has(k))return false;seen.add(k);return true}).slice(0,8);
    console.log(`리그 상대: ${OPP.map(o=>o.n).join(', ')}`);
    console.log(`세대 ${g+1}/${G} · ${((Date.now()-t0)/1000).toFixed(0)}초 · 최고 ${fmt(hall[0])} · 세대 평균 승률 ${(pop.reduce((a,c)=>a+c.r.wr,0)/pop.length*100).toFixed(0)}% · 기본A ${(()=>{const r=CACHE.get(key(fromDef('A')));return r?(r.wr*100).toFixed(0)+'%':'-'})()} 기본D ${(()=>{const r=CACHE.get(key(fromDef('D')));return r?(r.wr*100).toFixed(0)+'%':'-'})()}`);
    fs.writeFileSync(OUT,JSON.stringify({gen:g+1,seeds:SEEDS,best:hall.map(h=>({base:h.base,p:h.p,r:h.r}))},null,1));
    // 리그 갱신: 명예의 전당 1·2위를 상대로 고정(최대 4개 추가). 상대가 바뀌면 점수를 다시 매긴다
    if(g<G-1){const add=hall.slice(0,2).filter(h=>!OPP.some(o=>o.p&&JSON.stringify(o.p)===JSON.stringify(h.p)));for(const h of add)OPP.push({n:'L'+(++LGN),base:h.base,p:{...h.p}});if(OPP.length>6)OPP=[OPP[0],OPP[1],...OPP.slice(-4)];
      if(add.length){await evalPop(hall);hall.sort((a,b)=>b.r.fit-a.r.fit)}}
    const el=hall.slice(0,4);pop=el.map(e=>({base:e.base,p:{...e.p}}));
    while(pop.length<POP){const r=rand(),a=el[Math.floor(rand()*el.length)];pop.push(r<.35?mutate(cross(a,el[Math.floor(rand()*el.length)]),.15,.15):r<.85?mutate(a):randG())}
  }
  for(const w of pool)w.terminate();
})();
