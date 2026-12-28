// 적 공격 범위 표시: 실제로 맞은 곳이 범위 안인가, 숨은 적 정보가 새지 않는가
const{load}=require('../tools/load.js');const{run}=load();
const r=run(`(()=>{const J=JSON.stringify,bad={},B=(k,v)=>(bad[k]??=[]).push(v),q={in:0,n:0,turns:0,flag:0,fd:0,rest:0,rd:0};
const mine=s=>state.units.filter(u=>u.s===s&&u.hp>0&&!u.cr&&U[u.k].mv);
const view=s=>J(mine(s).map(u=>[u.id,risk(u,u.i,foesOn(u,isA(u))),hitBy(u,u.i,foesOn(u,isA(u))).map(x=>[x.e.id,x.kind,x.now,x.d])]));
for(let k=0;k<8;k++){WG.reset(900+k,MAPK[k]);for(let t=0;t<10&&!state.over;t++){q.turns++;
  for(const s of['B','R']){const o=foe(s),vis=new Set(visE(s).map(e=>e.id));
    for(const u of mine(s))for(const x of foesOn(u,isA(u)))if(!vis.has(RU(x.e).id)||isFac(x.e))B('보이지 않는 적이 들어감',[k,state.turn,x.e.id]);
    // 숨은 적을 없애거나 다치게 하고, 보이는 적의 탄약·무장·사격 여부를 바꿔도 표시는 같아야 한다
    const a=view(s),real=state;state=sandbox();
    for(const e of state.units)if(e.s===o&&e.hp>0){if(!vis.has(e.id)&&!isFac(e))e.hp=Math.max(1,e.hp-3);else if(vis.has(e.id)){if(e.mz)for(const m in e.mz)e.mz[m]=0;if(e.st)e.st=[];e.fi=1;e.fu=1}}
    bump();if([...vis].join()===visE(s).map(e=>e.id).join()){q.cmp=(q.cmp||0)+1;if(view(s)!==a)B('숨은 정보가 표시에 샘',[k,real.turn,s])}state=real;bump()}
  const vis=new Set(visE('B').map(e=>e.id)),pB=staffPlan('B','M',null).rec,pR=cmdPlan('tC')('R').rec;
  const was=new Map(mine('B').map(u=>{const h=pB[u.id]?.mv??u.i,L=foesOn(u,isA(u)&&(!u.ld||pB[u.id]?.mv!=null));return[u.id,{sig:u.sig,g:!isA(u),ids:new Set(L.filter(x=>x.z.c[h]).map(x=>RU(x.e).id)),r:risk(u,h,L)}]}));
  const ev=WG.step({B:pB,R:pR}).info.events;
  for(const x of ev)if(x.at&&x.at.d>0&&vis.has(x.u)){const u=[...was].find(([id,w])=>id===x.at.t||w.sig===x.at.t);if(u){q.n++;if(u[1].ids.has(x.u))q.in++}}
  for(const[id,w]of was)if(w.g){const dead=!(byId(id)&&byId(id).hp>0);if(w.r===2){q.flag++;q.fd+=dead}else{q.rest++;q.rd+=dead}}}}
if(!(q.cmp>=q.turns))B('정보 차단을 충분히 비교하지 못함',q.cmp);if(q.in/q.n<.9)B('범위 밖에서 맞음',[q.in,q.n]);if(q.fd/q.flag<2*q.rd/q.rest)B('격파 위험 표시가 위험을 가르지 못함',[q.fd,q.flag,q.rd,q.rest]);
return{bad,q}})()`);
if(Object.keys(r.bad).length){console.error('FAIL',JSON.stringify(r.bad).slice(0,900));process.exit(1)}
const q=r.q,p=(a,b)=>(a/b*100).toFixed(0)+'%';
console.log(`ok  적 공격 범위 ${q.turns}턴: 보이던 적의 공격 ${q.n}회 중 ${p(q.in,q.n)}가 범위 안, 숨은 정보 차단. 그 턴 손실: 격파 위험 ${p(q.fd,q.flag)} · 그 밖 ${p(q.rd,q.rest)}`);
