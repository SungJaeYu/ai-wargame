// 명령을 넣는 동안에는 아무 일도 일어나지 않는가: 발견·피해·요격·점령 없음, 주사위 없음, 숨은 적에 좌우되지 않음
const{load}=require('../tools/load.js');const{run}=load();
const r=run(`(()=>{const J=JSON.stringify,bad={},B=(k,v)=>(bad[k]??=[]).push(v),q={turns:0,n:0,at:0,mv:0,cap:0,cmp:0,ran:0};
let sd=1;const R=n=>{sd=Math.imul(sd^sd>>>15,1597334677)+0x6D2B79F5|0;return((sd>>>7)%n+n)%n};
// 사람이 할 수 있는 명령을 무작위로 넣는다
const play=(s,seed)=>{sd=seed;const out=[];REC={};
  for(const u0 of alive(s).filter(u=>U[u.k].mv)){const u=byId(u0.id);if(u.cr||u.hp<=0)continue;
    for(let k=0;k<2;k++){const es=visE(s).filter(e=>atkKind(u,e));
      if(es.length&&R(3)){const e=es[R(es.length)],kd=atkKind(u,e);q.at++;out.push([u.id,fight(u,e,kd)])}
      else if(isA(u)){const m=mvOf(u)-u.mp;if(m>0){const c=[...within(u.i,Math.min(m,9))];const x=moveA(u,c[R(c.length)]);q.mv++;out.push([u.id,x]);if(x.shots.length)B('명령 중에 요격당함',[u.id,x.shots])}}
      else if(!u.mv){const X=reach(u),D=[...X.D];if(D.length){const x=moveG(u,D[R(D.length)],X);q.mv++;if(/점령|장악/.test(x.cap))q.cap++;out.push([u.id,x])}}}
    for(const ty of Object.keys(ENGA))if(!u.fi&&engCan(u)&&R(2)){const h=engOpts(u,ty);if(h.length)out.push([u.id,engDo(u,ty,h[R(h.length)])])}
    if(EMIT.has(u.k)&&!R(4)){const o={};setEm(u,!u.em,o);out.push([u.id,o])}}
  for(const k of['inf','cyb','oil','mu:sh'])if(!canBuy(s,k))out.push(buy(s,k));
  const rec=REC;REC=null;q.n+=out.length;return{rec,out}};
const foeV=o=>J(state.units.filter(u=>u.s===o).map(u=>[u.id,u.i,u.hp,u.k]));
for(let k=0;k<8;k++){WG.reset(1200+k,MAPK[k]);for(let t=0;t<9&&!state.over;t++){q.turns++;const P={};
  for(const s of['B','R']){const o=foe(s),real=state,rj=J({...real,log:0}),vis=visE(s).map(e=>e.id).join(),seed=k*977+t*31+(s==='B'?7:3);
    state=orderState(s);bump();updateSeen();
    const a0=foeV(o),h0=alive(s).map(u=>[u.id,u.hp]),sn=J([state.seen,state.idf]),c0=J(state.cities.map(c=>[c.o,c.dmg])),rs=state.rs,e0=J([state.eco[s].intl,state.eco[o]]),fog=[...vision(s)].length;
    if(visE(s).map(e=>e.id).join()!==vis)B('명령 시작 때 보이는 적이 다름',[k,t,s]);
    const p=play(s,seed);
    if(foeV(o)!==a0)B('명령 중에 적이 바뀜',[k,t,s]);{const w=h0.find(([id,h])=>!(byId(id)?.hp>=h));if(w)B('명령 중에 아군이 다침',[k,t,s,w])}
    if(J([state.seen,state.idf])!==sn||visE(s).map(e=>e.id).join()!==vis||[...vision(s)].length!==fog)B('명령 중에 새로 발견함',[k,t,s]);
    if(J(state.cities.map(c=>[c.o,c.dmg]))!==c0)B('명령 중에 점령됨',[k,t,s]);if(state.rs!==rs)B('명령 중에 주사위를 굴림',[k,t,s]);
    if(J([state.eco[s].intl,state.eco[o]])!==e0)B('명령 중에 정치·적 경제가 바뀜',[k,t,s]);if(state.over)B('명령 중에 승패가 남',[k,t,s]);
    state=real;bump();if(J({...real,log:0})!==rj)B('실제 판이 바뀜',[k,t,s]);
    // 숨은 적을 옮기거나 다치게 해도 명령 화면은 똑같아야 한다
    const vs=new Set(visE(s).map(e=>e.id));state=sandbox();for(const e of state.units)if(e.s===o&&e.hp>0&&!vs.has(e.id)&&!isFac(e)){e.hp=Math.max(1,e.hp-2);if(isG(e)&&U[e.k].mv){const j=NB[e.i].find(j=>!NOGO.has(state.m[j])&&!state.units.some(x=>x.i===j));if(j!=null)e.i=j}}bump();
    if(visE(s).map(e=>e.id).join()===[...vs].join()){q.cmp++;state=orderState(s);bump();const p2=play(s,seed);if(J(p2)!==J(p))B('숨은 적이 명령 화면에 샘',[k,t,s,p.out.map(J).find((x,i)=>x!==J(p2.out[i]))])}
    state=real;bump();updateSeen();P[s]=p.rec}
  const ev=WG.step(P).info.events;q.ran+=ev.length;if(ev.some(x=>/undefined|NaN/.test(J(x))))B('실행 결과 이상',ev.find(x=>/undefined|NaN/.test(J(x))))}}
if(!(q.cmp>=q.turns)||!q.cap||q.at<200)B('확인한 양이 모자람',q);
return{bad,q}})()`);
if(Object.keys(r.bad).length){console.error('FAIL',JSON.stringify(r.bad).slice(0,1500));process.exit(1)}
const q=r.q;console.log(`ok  명령 입력 ${q.turns}턴·${q.n}건(이동 ${q.mv}, 공격 ${q.at}, 점령 예정 ${q.cap}): 발견·피해·요격·점령·주사위 없음, 숨은 적과 무관(${q.cmp}회 비교), 확정 뒤 실행 정상`);
