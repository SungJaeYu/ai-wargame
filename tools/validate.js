#!/usr/bin/env node
// 탐색 결과 검증: 훈련에 안 쓴 시드로 상위 후보를 내장 에이전트와 대전.
// node tools/validate.js [tune-out.json] [상위 N=3] [시드 수=8] [시작 시드=301] [상대=ruleA,ruleD,greedy]
const {Worker,isMainThread,parentPort}=require('worker_threads');
const os=require('os'),fs=require('fs'),path=require('path');
if(!isMainThread){
  const {load}=require('./load.js');const {ctx,run}=load();
  parentPort.on('message',j=>{
    ctx.__j=j;
    try{
      run(`for(const [k,c] of Object.entries(__j.cands))AGENTS[k]={n:k,plan:s=>planAI(s,c.base,c.p)}`);
      const r=run(`WG.play(__j.a,__j.b,__j.seed,undefined,'mix')`);
      parentPort.postMessage({id:j.id,winner:r.winner,vp:r.vp,how:r.how,side:r.side});
    }catch(e){parentPort.postMessage({id:j.id,err:String(e.message||e)})}
  });
  return;
}
const F=process.argv[2]||path.join(__dirname,'..','tune-out.json'),TOP=+(process.argv[3]||3),NS=+(process.argv[4]||8),S0=+(process.argv[5]||301);
const OPP=(process.argv[6]||'ruleA,ruleD,greedy').split(',');
const best=JSON.parse(fs.readFileSync(F,'utf8')).best.slice(0,TOP);
const cands={};best.forEach((b,i)=>cands['T'+(i+1)]={base:b.base,p:b.p});
const jobs=[];let id=0;
for(const t of Object.keys(cands))for(const o of OPP)for(let k=0;k<NS;k++){jobs.push({id:id++,t,o,a:t,b:o,seed:S0+k,cands});jobs.push({id:id++,t,o,a:o,b:t,seed:S0+k,cands})}
const res={};let done=0;const t0=Date.now(),q=[...jobs];
const pool=Array.from({length:os.cpus().length},()=>new Worker(__filename));
for(const w of pool){
  const give=()=>{const j=q.shift();if(j)w.postMessage(j)};
  w.on('message',r=>{
    const j=jobs[r.id],me=j.a===j.t?'B':'R',fo=me==='B'?'R':'B',k=j.t+' vs '+j.o;
    const x=res[k]??={w:0,d:0,l:0,m:0,n:0,err:0,how:{}};
    if(r.err){x.err++;console.error(r.err)}else{x.n++;x.m+=r.vp[me]-r.vp[fo];if(r.winner===me)x.w++;else if(r.winner===fo)x.l++;else x.d++;const h=r.how.replace(/청군|홍군/g,'X').replace(/\d+/g,'#');x.how[h]=(x.how[h]||0)+1}
    if(++done===jobs.length){
      for(const[k,x]of Object.entries(res))console.log(`${k.padEnd(16)} 승 ${x.w} 무 ${x.d} 패 ${x.l} · 승률 ${((x.w+x.d/2)/x.n*100).toFixed(0)}% · 평균 점차 ${(x.m/x.n).toFixed(1)}${x.err?' · ERR '+x.err:''} · ${JSON.stringify(x.how)}`);
      console.log(`${((Date.now()-t0)/1000).toFixed(0)}초`);pool.forEach(p=>p.terminate());
    }else give();
  });
  give();
}
