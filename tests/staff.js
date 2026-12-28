// 직접 명령 제한과 참모 계획: 받은 명령 유지, 대기 존중, 결정성, 상태 보존, 숨은 정보 차단, AI 직접 명령 수
const{load}=require('../tools/load.js');const{run}=load();
const r=run(`(()=>{const bad={},B=(k,x)=>(bad[k]??=[]).push(x);let turns=0,dir=0,most=0;const J=JSON.stringify,snap=()=>{const{log,op,...q}=state;return J(q)};
for(let k=0;k<8;k++){WG.reset(700+k,MAPK[k]);const s=k%2?'R':'B',o=foe(s);
 while(!state.over&&state.turn<=14){turns++;
  const a0=snap(),full=AGENTS.tP.plan(s).rec,ids=Object.keys(full).filter(id=>id!=='$buy');
  const pre={};ids.filter((_,i)=>i%4===0).slice(0,CMDN).forEach(id=>pre[id]=full[id]);const hold=alive(s).filter(u=>U[u.k].mv&&!pre[u.id]&&!u.cr).slice(0,3).map(u=>u.id);for(const id of hold)pre[id]={hold:1};if(full.$buy)pre.$buy=full.$buy.slice(0,1);
  const st=['A','M','D'][turns%3],p=staffPlan(s,st,pre),q=staffPlan(s,st,pre);
  if(snap()!==a0)B('계획이 실제 상태를 바꿈',state.turn);if(J(p.rec)!==J(q.rec))B('같은 상황에서 계획이 다름',state.turn);
  for(const id in pre){if(id==='$buy'){if(J((p.rec.$buy||[]).slice(0,pre.$buy.length))!==J(pre.$buy))B('생산 주문이 바뀜',state.turn)}else if(pre[id].hold){if(p.rec[id])B('대기 부대가 움직임',id)}else if(J(p.rec[id])!==J(pre[id]))B('직접 명령이 바뀜',id)}
  if(p.items.some(x=>pre[x.u]))B('직접 명령한 부대를 참모도 계획함',state.turn);
  if(staffPlan(s,st,pre,1).rec.$buy?.length>(pre.$buy||[]).length)B('생산을 맡기지 않았는데 주문함',state.turn);
  /* 안 보이는 적과 적의 재정을 바꿔도 계획은 같아야 한다 */
  {const real=state;state=sandbox();const vis=new Set(visE(s).map(e=>e.id));for(const u of state.units)if(u.s===o&&u.hp>0&&!vis.has(u.id)&&!isFac(u)&&!isN(u)){u.hp=Math.max(1,u.hp-3);u.i=base(o)}state.eco[o].m+=77;bump();const same=new Set(visE(s).map(e=>e.id)).size===vis.size;const h=same&&staffPlan(s,st,pre).rec;state=real;bump();if(same&&J(h)!==J(p.rec))B('숨은 정보가 계획에 샘',state.turn)}
  const f=cmdPlan('tC')(o);dir+=f.n;most=Math.max(most,f.n);
  WG.step({[s]:p.rec,[o]:f.rec})}}
if(most>CMDN)B('AI가 직접 명령 수를 넘김',most);if(cmdUsed({a:{mv:1},b:{hold:1},$buy:['inf']})!==1)B('직접 명령 수 계산',0);
return{turns,dir:dir/turns,bad}})()`);
if(Object.keys(r.bad).length){console.error('실패',JSON.stringify(r.bad).slice(0,900));process.exit(1)}
console.log(`ok  참모 계획 ${r.turns}턴: 직접 명령·대기 유지, 같은 상황 같은 계획, 숨은 정보 차단. AI 직접 명령 평균 ${r.dir.toFixed(1)}개`);
