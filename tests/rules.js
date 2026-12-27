// 규칙 위반 검사: node tests/rules.js — 사람 조작과 같은 함수로 무작위 명령을 내리고, 매 턴 있을 수 없는 상태를 찾는다
const {run}=require('../tools/load.js').load();
const r=run(`(()=>{const bad={},B=(k,d)=>{(bad[k]??=[]).push(d)};
let q=20261227;const rn=()=>(q=(q*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(rn()*a.length)],SLB=new Set(['wing','dep','site']);let turns=0,acts=0,fixed=0;
/* 1. 이동력 0은 직접 명령해도 움직이지 않는다 */
for(const k of Object.keys(U)){if(U[k].mv)continue;fixed++;WG.reset(3,'coast');
  const i=[...Array(N).keys()].find(i=>'pfv'.includes(state.m[i])&&i%W<9&&!state.units.some(x=>x.i===i)&&NB[i].filter(j=>state.m[j]==='p'&&!state.units.some(x=>x.i===j)).length>1);
  const u=mkUnit('B',k,i,k==='site'?{bt:'dep',bl:9}:{}),to=NB[i].find(j=>state.m[j]==='p'&&!state.units.some(x=>x.i===j));state.units.push(u);bump();updateSeen();
  if(reach(u).D.size)B('고정 유닛에 갈 수 있는 칸이 있음',k);WG.step({B:{[u.id]:{mv:to}},R:{}});if(byId(u.id).i!==i)B('고정 유닛이 명령으로 이동',k)}
/* 2. 무작위 플레이 */
function plan(s){const real=state;state=sandbox();state.__ps=s;bump();updateSeen();REC={};
  const eng=u=>{if(!engCan(u))return;const o=[];for(const ty of Object.keys(ENGA))for(const h of engOpts(u,ty))o.push([ty,h]);if(o.length){const[ty,h]=pick(o);engDo(u,ty,h)}},
    atk=u=>{const e=visE(s).filter(e=>atkKind(u,e));if(e.length){const x=pick(e);fight(u,x,atkKind(u,x))}},
    mv=u=>{if(isA(u)){const m=mvOf(u)-u.mp,b=abase(s,u.i);if(m>0)moveA(u,u.fu<=1&&!u.ld&&b>=0?b:pick([...Array(N).keys()].filter(j=>dist(u.i,j)<=m)))}else if(!u.mv){const R=reach(u);if(R.D.size)moveG(u,pick([...R.D]),R)}};
  try{for(let pass=0;pass<2;pass++)for(const u of state.units.filter(u=>u.s===s)){if(u.hp<=0||u.cr||rn()<.25)continue;acts++;if(EMIT.has(u.k)&&rn()<.2)setEm(u,!u.em,{});if(canNi(u)&&rn()<.15)setNi(u,1,{});for(const f of pick([[eng,mv,atk],[mv,atk,eng],[atk,mv]]))f(u)}
    for(let k=0;k<3;k++)buy(s,pick([...BUYG,...BUYA,...BUYN,...Object.keys(MU).map(t=>'mu:'+t),'oil','mob:1']))
  }finally{var rec=REC;REC=null;state=real;bump();updateSeen()}return rec}
for(const[map,sd]of[['coast',1],['delta',5],['mount',3]]){WG.reset(sd,map);for(let t=0;t<9&&!state.over;t++){turns++;const at=map+' '+state.turn+'턴 ',P={B:plan('B'),R:plan('R')},b=new Map(state.units.map(u=>[u.id,{i:u.i,k:u.k,cr:u.cr}]));state.ev={B:[],R:[]};state.pev=[];
  for(const _ of resolveGen(P));
  for(const u of state.units){const o=b.get(u.id),d=o?dist(o.i,u.i):0;if(!d)continue;if(!U[o.k].mv)B('고정 유닛 이동',at+u.id+o.k);else if(!isA(u)&&!u.cr&&!o.cr&&d>U[u.k].mv)B('이동력 초과',at+u.id+u.k)}
  endTurn();const g={},f={};
  for(const u of state.units){if(!(u.hp>=0&&u.hp<=U[u.k].hp))B('체력 이상',at+u.id+' '+u.hp);for(const m in u.mz||{})if(!(u.mz[m]>=0))B('탄약 음수',at+u.id+m);if(u.hp<=0||u.cr){if(u.cr&&byId(u.cr).car!==u.id)B('탑재 관계 깨짐',at+u.id);continue}
    if(isN(u)){if(state.m[u.i]!=='s'&&!cityAt(u.i)?.port)B('배가 육지에 있음',at+u.id)}else if(isA(u)){if(u.ld&&!isAB(u.s,u.i))B('비행장 없는 곳에 착륙',at+u.id)}
    else{if(U[u.k].mv&&cost(u.k,state.m[u.i])>=99)B('못 가는 지형',at+u.id+u.k);if(!isFac(u)){if(g[u.i])B('한 칸에 지상 부대 둘',at+g[u.i]+','+u.id);g[u.i]=u.id}if(isFac(u)||SLB.has(u.k)){if(f[u.i])B('한 칸에 건물 둘',at+f[u.i]+','+u.id+u.k);f[u.i]=u.id+u.k}}}
  for(const s of['B','R']){const e=state.eco[s];for(const k of['m','oil','mp','sup','intl','pr'])if(!isFinite(e[k])||k!=='m'&&e[k]<0)B('경제 값 이상',at+s+k+e[k])}
}}
/* 3. 마을 이름: 한 맵에서 겹치지 않고, 같은 번호면 늘 같다 */
let maps=0;for(const m of MAPK)for(let s=1;s<=40;s++){maps++;const n=genMap(s,m).cities.map(c=>c.n);if(new Set(n).size!==n.length||n.some(x=>!x))B('지명이 겹치거나 비어 있음',m+s+' '+n.join(','));if(n.join()!==genMap(s,m).cities.map(c=>c.n).join())B('같은 번호인데 지명이 다름',m+s)}
/* 4. 승패: 거점 장악, 판정승, 노획 */
{const give=(s,p)=>{const L=[...state.cities].filter(c=>!c.hq).sort((a,b)=>cityPt(b)-cityPt(a));for(const c of L)if(share(s)<p)c.o=s},fresh=()=>{WG.reset(11,'plain');for(const u of state.units)if(MAN.has(u.k))u.dg=0},ck=(ok,k)=>{if(!ok)B(k,JSON.stringify([state.turn,state.dom,state.over,share('B')]))};
 fresh();ck(Math.abs(share('B')-share('R'))<.001,'시작 점유율이 양쪽 같지 않음');give('B',VIC.hold);ck(share('B')>=VIC.hold,'시험 준비 실패');
 const m0=state.eco.B.m;endTurn();const got=state.pev.filter(x=>/노획/.test(x.pol||'')).length;ck(got>0,'점령 노획이 없음');ck(state.dom.B===1&&!state.over,'장악 1턴째 계산');
 const c=state.cities.find(c=>c.home==='R'&&c.o==='B');c.o='R';endTurn();const keep=state.dom.B;c.o='B';state.pev=[];endTurn();ck(!state.pev.some(x=>x.pol===c.n+' 점령 · 물자 노획 자금 +'+c.ind*VIC.loot),'같은 도시를 두 번 노획함');
 if(share('B')>=VIC.hold){if(keep)ck(state.dom.B===3&&state.over?.w==='B','3턴 연속 장악인데 안 끝남');else{ck(state.dom.B===1,'끊긴 뒤 다시 세지 않음');endTurn();ck(!state.over,'장악 2턴째에 끝남');endTurn();ck(state.over?.w==='B'&&/거점 장악/.test(state.over.how),'3턴 연속 장악인데 안 끝남')}}
 for(const[b,r,w]of[[300,200,'B'],[200,300,'R'],[251,249,'D']]){fresh();state.turn=MAXT;state.vp={B:b,R:r};endTurn();ck(state.over?.w===w,'마지막 턴 판정 '+w)}}
return{turns,acts,fixed,maps,bad}})()`);
const ks=Object.keys(r.bad);
if(ks.length){console.error('FAIL',ks.map(k=>`${k} ${r.bad[k].length}건: ${r.bad[k].slice(0,3).join(' / ')}`).join('\n     '));process.exit(1)}
console.log(`ok  고정 유닛 ${r.fixed}종 이동 불가, 무작위 명령 ${r.acts}회·${r.turns}턴 규칙 위반 없음, 맵 ${r.maps}개 지명 겹침 없음, 승패 판정 확인`);
