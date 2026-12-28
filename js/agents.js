/* Agents + Gym-style environment API. Shared by play page, benchmark page (Web Worker) and Node (tools/). */
function planWith(s,fn){
  const real=state;state=planState(s);bump();REC={};
  let items=[];try{items=fn(s)||[]}finally{var rec=REC;REC=null;state=real;bump()}
  return{rec,items};
}
function planRandom(s,rate=.7){
  return planWith(s,()=>{
    const items=[];
    for(const u of shuf(alive(s).filter(x=>!isFac(x)))){
      if(u.hp<=0||u.cr||state.over)continue;const out={u:u.id,k:u.k,why:'무작위'};
      if(rnd()<rate){
        if(isA(u)){if(!(u.ld&&(u.mt||rwShut(u)))){const r=mvOf(u)-u.mp,h=[];for(let j=0;j<N;j++)if(dist(u.i,j)<=r)h.push(j);const d=h[Math.floor(rnd()*h.length)];const m=moveA(u,d);if(!m.blk)out.mv=`${lab(m.from)}→${lab(m.to)}`}}
        else if(!u.mv){const R=reach(u),D=[...R.D];if(D.length){const m=moveG(u,D[Math.floor(rnd()*D.length)],R);out.mv=`${lab(m.from)}→${lab(m.to)}`}}
      }
      if(u.hp>0&&!state.over){const ts=visE(s).filter(e=>atkKind(u,e));if(ts.length){const e=ts[Math.floor(rnd()*ts.length)];out.at={t:tid(s,e),...fight(u,e,atkKind(u,e))}}}
      items.push(out);
    }
    const ks=[...BUYG,...BUYA,...BUYN].filter(k=>!canBuy(s,k));if(ks.length&&rnd()<.6){const k=ks[Math.floor(rnd()*ks.length)];buy(s,k);items.push({u:'생산',k:null,act:nameX(k),why:''})}
    return items;
  });
}
function planGreedy(s){
  /* one-step greedy: every unit takes its best immediate shot from where it stands, otherwise holds. Buys like the defensive rule AI. */
  return planWith(s,()=>{
    const items=[];
    for(const u of ruleOrder(s)){
      if(u.hp<=0||u.cr||state.over)continue;const out={u:u.id,k:u.k,why:'즉시 최선 사격'};
      let best=null;for(const e of visE(s)){const k=atkKind(u,e);if(!k)continue;const x=resolve(u,pv(s,e),k);const v=x.d*2+PRIO[e.k]+(x.d>=e.hp?8:0)-x.r;if(!best||v>best.v)best={e,k,v}}
      if(best&&best.v>0)out.at={t:tid(s,best.e),...fight(u,best.e,best.k)};
      else if(!isA(u)&&!isFac(u)&&MAN.has(u.k)){const d=decideG(u,'A');if(d.h!==u.i){const m=moveG(u,d.h,d.R);out.mv=`${lab(m.from)}→${lab(m.to)}`}}
      items.push(out);
    }
    const b=aiBuy(s,'D');if(b.length)items.push({u:'생산',k:null,act:b.join(', '),why:''});
    return items;
  });
}
const AGENTS={
  ruleA:{n:'규칙 AI · 공세',d:'공세형 가중치 규칙 AI',plan:s=>planAI(s,'A')},
  ruleD:{n:'규칙 AI · 방어',d:'방어형 가중치 규칙 AI(지지도 45 미만이면 공세 전환)',plan:s=>planAI(s,'D')},
  greedy:{n:'탐욕 AI',d:'제자리 최선 사격, 기동 부대만 전진',plan:s=>planGreedy(s)},
  random:{n:'무작위',d:'무작위 이동·사격·구매 (하한선)',plan:s=>planRandom(s)}
};
/* 리그 탐색(tools/tune.js)으로 찾고 새 시드로 검증(tools/validate.js)한 규칙 AI 파라미터 */
const TUNED=[
  {k:"tS",n:"탐색 AI · 전면 압박",d:"리그 탐색 2차 결과(공세 기반). 주공 축 집중을 끄고 전 전선을 동시에 민다. 예비금 0, 항공 적극 운용. 리그 점수(상대당 32판) ruleA 0.58 · ruleD 0.58 · tA 0.39 · tC 0.55 · tP 0.11",base:"A",p:{"adv":1.68,"terr":2.69,"thr":0.71,"atkM":2.4,"city":14.92,"hqDef":4,"infDef":1.74,"cmdP":2.43,"supP":1.25,"airRisk":2.81,"airThr":6.93,"lmThr":9.73,"mslThr":17.73,"strM":0.94,"teamThr":9,"civA":1.35,"civI":1.71,"spgHold":1,"samAgg":0,"airIdle":0,"pres":38.07,"reserve":0.02,"muR":0.4,"manCap":7,"fill":42.68,"maxBuy":5,"nSpg":0,"nMlrs":1,"nMsl":2,"nSam":0,"nShd":3,"nAtg":3,"nFpv":3,"nLm":4,"ftrX":1,"nEww":1,"nBmb":1,"bmbM":67.88,"cybM":184.72,"fillK":1,"oilLo":59.57,"facW":0,"facCap":8.29,"nCp":2,"ftrCap":0,"mobLo":8,"mobHi":67.06,"mobSup":62.61,"fortThr":9,"digStay":1.39,"focus":0,"focusF":0.99}},
  {k:"tA",n:"탐색 AI · 강습",d:"리그 탐색 3차 결과(공세 기반). 대전차·FPV를 더 사고 전투기가 2기 밑으로 떨어지면 보충한다. 장거리 지대공 1개 유지, 진지 구축을 오래 한다. 리그 점수(상대당 32판) ruleA 0.66 · ruleD 0.69 · tS 0.61 · tC 0.61 · tP 0.16",base:"A",p:{"adv":1.68,"terr":2,"thr":0.71,"atkM":2.4,"city":14.92,"hqDef":4,"infDef":3.33,"cmdP":2.43,"supP":1.25,"airRisk":2.81,"airThr":6.93,"lmThr":10.21,"mslThr":17.73,"strM":0.6,"teamThr":9,"civA":1.58,"civI":1.44,"spgHold":1,"samAgg":0,"airIdle":0,"pres":38.07,"reserve":0.02,"muR":0.4,"manCap":7,"fill":42.68,"maxBuy":5,"nSpg":0,"nMlrs":1,"nMsl":2,"nSam":1,"nShd":3,"nAtg":4,"nFpv":4,"nLm":4,"ftrX":1,"nEww":1,"nBmb":1,"bmbM":64.7,"cybM":200,"fillK":1,"oilLo":80,"facW":0,"facCap":8.29,"nCp":2,"ftrCap":2,"mobLo":0,"mobHi":79.83,"mobSup":62.61,"fortThr":9,"digStay":2.91,"focus":0,"focusF":0.99,"dead":8}},
  {k:"tC",n:"탐색 AI · 종심 타격",d:"리그 탐색 3차 결과(공세 기반). 방공망 제압 가중이 가장 높다(10). 진지에 머물지 않고 주공 축에 집중한다. 리그 점수(상대당 32판) ruleA 0.52 · ruleD 0.61 · tS 0.45 · tA 0.39 · tP 0.13",base:"A",p:{"adv":1.41,"terr":2.69,"thr":0.81,"atkM":2.4,"city":14.92,"hqDef":4,"infDef":1,"cmdP":2.43,"supP":0.81,"airRisk":2,"airThr":6.93,"lmThr":14.31,"mslThr":17.73,"strM":1.08,"teamThr":9,"civA":1.35,"civI":2.63,"spgHold":1,"samAgg":0,"airIdle":0,"pres":26.8,"reserve":0,"muR":0.4,"manCap":7,"fill":42.68,"maxBuy":6,"nSpg":0,"nMlrs":1,"nMsl":2,"nSam":0,"nShd":3,"nAtg":3,"nFpv":3,"nLm":4,"ftrX":1,"nEww":1,"nBmb":1,"bmbM":67.88,"cybM":174.25,"fillK":1,"oilLo":80,"facW":0,"facCap":11.94,"nCp":2,"ftrCap":2,"mobLo":8,"mobHi":67.06,"mobSup":62.61,"fortThr":10.35,"digStay":0.15,"focus":0,"focusF":3.89,"dead":10.2}},
  {k:"tP",n:"탐색 AI · 기반 타격(최강)",d:"4차 탐색 결과(반응표면 탐색, 공세 기반). 병력을 아끼면서 미사일 포대와 FPV를 모으고, 적 변전소를 먼저 쳐 전력망과 지지도를 무너뜨린다. 가장 강한 AI. 리그 점수(상대당 32판) ruleA 0.97 · ruleD 0.94 · tS 0.89 · tA 0.84 · tC 0.88",base:"A",p:{"adv":0.5,"terr":2.69,"thr":0.3,"atkM":2.4,"city":14.92,"hqDef":4,"infDef":1,"cmdP":2.43,"supP":0,"airRisk":4.68,"airThr":6.93,"lmThr":14.31,"mslThr":14.32,"strM":0.47,"teamThr":6.76,"civA":1.35,"civI":0.5,"spgHold":1,"samAgg":0,"airIdle":0,"pres":26.8,"reserve":0,"muR":0.2,"manCap":16,"fill":20.72,"maxBuy":6,"nSpg":1,"nMlrs":2,"nMsl":5,"nSam":0,"nShd":2,"nAtg":4,"nFpv":7,"nLm":4,"ftrX":0,"nEww":1,"nBmb":1,"bmbM":67.88,"cybM":151.26,"fillK":1,"oilLo":90,"facW":0,"facCap":11.94,"nCp":2,"ftrCap":2,"mobLo":8,"mobHi":67.06,"mobSup":55.5,"fortThr":10.35,"digStay":0,"focus":0.36,"focusF":3.89,"dead":10.2,"deadT":10,"deadX":0,"nav":1,"kz":8,"night":1,"nItc":2,"covM":29.71,"shel":0,"dis":0,"abW":12.81,"gps":0,"smn":1,"grd":2,"itr":1.5,"raid":1.08,"raidE":5.47,"prs":1,"hqK":10,"kb":1,"pwF":1,"subW":79.79}},
];
for(const t of TUNED)AGENTS[t.k]={n:t.n,d:t.d,plan:s=>planAI(s,t.base,t.p)};

/* ---------- environment ---------- */
function obsOf(s){
  const e=state.eco[s];
  return{
    turn:state.turn,maxTurn:MAXT,map:state.map,weather:wxKey(),forecast:wxKey(1),side:s,over:state.over,
    eco:{money:e.m,income:e.inc,upkeep:e.upk,oil:e.oil,power:e.pw,powerDemand:e.pd,powerRatio:+e.pr.toFixed(2),support:+e.sup.toFixed(1),intl:+e.intl.toFixed(1),priceMult:pm(s),sanctioned:sanc(s),blockade:!!e.blk,munitions:{...e.mu},manpower:e.mp,manpowerGain:e.mpg,mobilization:e.mob||0,aid:e.aid||0},
    vp:{...state.vp},hold:{B:share('B'),R:share('R'),need:VIC.hold,streak:{...(state.dom||{B:0,R:0})},turns:VIC.turns}, // 거점 점유율과 장악 연속 턴
    fort:{...(state.fort||{})},
    own:alive(s).map(u=>({id:u.id,k:u.k,hex:u.i,hp:u.hp,dig:u.i===u.dI?(u.dg||0):0,maxHp:U[u.k].hp,landed:!!u.ld,maint:u.mt||0,fuel:u.fu,emit:!!u.em,mag:{...(u.mz||{})},stores:u.st?[...u.st]:null,moved:!!u.mv,mines:u.mn||0,...(u.k==='wing'?{runway:u.rw||0,shelter:u.hs||0,dispersed:!!u.dis}:{})})),
    killzone:[...kzSeen(s)].map((v,i)=>[i,+v.toFixed(2)]).filter(x=>x[1]>0),
    mines:state.mines.filter(m=>m.s===s||m.kn[s]).map(m=>({hex:m.i,own:m.s===s,sea:isSM(m)})),
    covertReady:covLeft(s),
    enemy:visE(s).map(x=>({tag:tid(s,x),k:pk(s,x),hex:x.i,hp:idd(s,x)?x.hp:null,air:air(x),identified:idd(s,x)})),
    cities:state.cities.map(c=>({hex:c.i,name:c.n,owner:c.o,kind:c.kind,hq:c.hq,dmg:+c.dmg.toFixed(2)})),
    queue:state.q[s].map(q=>({k:q.k,left:q.t}))
  };
}
function legalOf(s){
  const units=[];
  for(const u of alive(s)){
    if(isFac(u)||u.k==='site'||u.k==='dep')continue;
    const o={id:u.id,k:u.k,hex:u.i,moves:[],attacks:[],acts:[]};
    if(u.k==='wing')o.disperse=true;else if(canNi(u))o.night=true;
    if(isA(u)){if(!(u.ld&&(u.mt||!oilOk(u)||rwShut(u)||wx().gnd&&SMALL.has(u.k)))){const r=mvOf(u)-u.mp;for(let j=0;j<N;j++)if(j!==u.i&&dist(u.i,j)<=r)o.moves.push(j)}}
    else o.moves=[...reach(u).D];
    for(const e of visE(s)){const k=atkKind(u,e);if(k)o.attacks.push({t:tid(s,e),kind:k})}
    if(engCan(u))for(const ty of Object.keys(ENGA)){const hs=engOpts(u,ty);if(hs.length)o.acts.push({ty,hexes:hs})}
    if(EMIT.has(u.k))o.emit=true;
    if(isF(u)&&u.ld)o.loadouts=Object.keys(loOf(u));
    units.push(o);
  }
  const buy=[...BUYG,...BUYA,...BUYN,...Object.keys(MU).map(t=>'mu:'+t),'oil','cyb','cov:air','cov:oil','cov:ad','mob:0','mob:1','mob:2'].filter(k=>!canBuy(s,k));
  return{units,buy};
}
function sanitize(rec,s){
  const o={},ok=h=>Number.isInteger(h)&&h>=0&&h<N;
  if(!rec||typeof rec!=='object')return o;
  for(const id in rec){
    if(id==='$buy'){if(Array.isArray(rec.$buy))o.$buy=rec.$buy.filter(k=>typeof k==='string').slice(0,12);continue}
    const u=byId(id),x=rec[id];if(!u||u.s!==s||!x||typeof x!=='object')continue;const y={};
    if(ok(x.mv))y.mv=x.mv;if(ok(x.after))y.after=x.after;
    if(x.at&&typeof x.at.e==='string')y.at={e:x.at.e,k:String(x.at.k||'')};
    if(x.act&&ENGA[x.act.ty]&&ok(x.act.h))y.act={ty:x.act.ty,h:x.act.h};
    if(x.ni)y.ni=1;if('dis'in x&&u.k==='wing')y.dis=x.dis?1:0;
    if(x.em===0||x.em===1||x.em===true||x.em===false)y.em=x.em?1:0;
    const okL=v=>typeof v==='string'||Array.isArray(v)&&v.length<=8&&v.every(t=>typeof t==='string');if(okL(x.lo))y.lo=Array.isArray(x.lo)?[...x.lo]:x.lo;if(okL(x.nl))y.nl=Array.isArray(x.nl)?[...x.nl]:x.nl;
    o[id]=y;
  }
  return o;
}
function policyAgent(name,fn){
  AGENTS[name]={n:name,d:'사용자 정책',plan:s=>{let r={};try{r=fn(obsOf(s),legalOf(s),{N,W,H,dist,lab,MU,U,params:PDEF,rule:(base,over)=>planAI(s,base==='A'?'A':'D',over||{}).rec})||{}}catch(e){r={}}return{rec:sanitize(r,s),items:[]}}};
}
function scoreOf(s){const o=foe(s),e=state.eco;return(state.vp[s]-state.vp[o])/2+(e[o].lost-e[s].lost)/10}
const WG={
  agents:AGENTS,
  maps:MAPS,
  reset(seed=1,map='coast'){state=newGame(seed,map);updateSeen();initEco();return{B:obsOf('B'),R:obsOf('R')}},
  obs:s=>obsOf(s),
  legal:s=>legalOf(s),
  plan:(agent,s)=>AGENTS[agent].plan(s),
  /* rule AI with parameter overrides: base 'A'|'D', over = {param:value} (see PDEF) */
  planParams:(base,over,s)=>planAI(s,base==='A'?'A':'D',over||{}),
  params:()=>JSON.parse(JSON.stringify(PDEF)),
  step(orders){
    const before={B:scoreOf('B'),R:scoreOf('R')};
    state.ev={B:[],R:[]};state.pev=[];const res=[];
    for(const r of resolveGen({B:sanitize(orders.B,'B'),R:sanitize(orders.R,'R')}))res.push(r);
    const pol=state.pev;state.pev=[];endTurn();pol.push(...state.pev);state.pev=[];
    const done=!!state.over,rw={};
    for(const s of['B','R']){rw[s]=(scoreOf(s)-before[s])/100;if(done)rw[s]+=state.over.w===s?1:state.over.w==='D'?0:-1}
    return{obs:{B:obsOf('B'),R:obsOf('R')},reward:rw,done,info:{over:state.over,events:res,politics:pol}};
  },
  summary(){
    const o={map:state.map,turns:state.turn,winner:state.over?state.over.w:null,how:state.over?state.over.how:'',vp:{...state.vp},side:{}};
    for(const s of['B','R']){const e=state.eco[s],al=alive(s).filter(u=>!isFac(u));o.side[s]={lost:e.lost,support:Math.round(e.sup),intl:Math.round(e.intl),civ:e.civ,money:e.m,oil:Math.round(e.oil),power:+e.pr.toFixed(2),units:al.length,facilities:alive(s).filter(isFac).length,cities:state.cities.filter(c=>c.o===s).length}}
    return o;
  },
  play(a,b,seed,maxT=MAXT,map='coast'){
    state=newGame(seed,map);updateSeen();initEco();let g=0;
    while(!state.over&&g++<maxT+2){const P={B:AGENTS[a].plan('B').rec,R:AGENTS[b].plan('R').rec};this.step(P)}
    return this.summary();
  }
};
/* 쉬운 상대: 다른 계획(f)의 명령 가운데 p만큼, 생산 주문은 그 60%만큼 흘린다. 같은 상황이면 늘 같은 명령을 흘린다 */
const planEasy=(f,p)=>s=>{const r=f(s),h=i=>{let x=Math.imul(state.rs^i*0x9E3779B1,0x85EBCA6B);x^=x>>>13;return((Math.imul(x,0xC2B2AE35)>>>0)/4294967296)};const cut=new Set(Object.keys(r.rec).filter((id,i)=>id!=='$buy'&&h(i+1)<p));for(const id of cut)delete r.rec[id];if(r.rec.$buy)r.rec.$buy=r.rec.$buy.filter((_,i)=>h(i+997)>=p*.6);r.items=(r.items||[]).filter(x=>!cut.has(x.u));return r};
/* ---------- 직접 명령과 참모 ----------
   사람이 하는 판에서는 양쪽 모두 한 턴에 CMDN개 부대만 직접 명령한다. 나머지는 고른 방침에 따라 참모가 움직인다.
   생산은 세지 않는다. 직접 '대기'시킨 부대도 세지 않고, 참모가 건드리지 않는다 */
const CMDN=8;
const STAFF={A:{n:'공격',d:'도시를 노리고 앞으로 나간다',b:'A',p:{}},M:{n:'균형',d:'빈틈이 보이면 나가고 아니면 지킨다',b:'D',p:{pres:0}},D:{n:'수비',d:'우리 도시와 진지를 지킨다',b:'D',p:{pres:0,adv:.4,terr:14,hqDef:20,infDef:7,digStay:5,thr:4}}};
const staffPlan=(s,st,pre,noBuy)=>planAI(s,STAFF[st].b,STAFF[st].p,pre||{},noBuy);
const cmdUsed=rec=>Object.keys(rec||{}).filter(id=>id!=='$buy'&&!rec[id].hold).length;
/* AI 지휘관: 자기 계획 가운데 참모와 생각이 다른 명령만 중요한 순서로 n개 직접 내린다 */
function cmdPlan(k,st='M',n=CMDN){return s=>{
  const m=AGENTS[k].plan(s),b=staffPlan(s,st,null,1).rec,v=id=>{const o=m.rec[id],u=byId(id);let x=0;
    if(o.at){const e=byId(o.at.e)||state.units.find(e=>e.sig===o.at.e);x+=4+(e?PRIO[e.k]||0:0)}
    if(o.mv!=null&&o.mv!==u.i){const c=cityAt(o.mv);x+=2+(canCap(u.k)&&c&&c.o!==s?6+cityPt(c)*3:0)+(MAN.has(u.k)?2:0)}
    if(o.act)x+=4;return x};
  const ids=Object.keys(m.rec).filter(id=>id!=='$buy'&&byId(id)&&JSON.stringify(m.rec[id])!==JSON.stringify(b[id])).map((id,i)=>({id,i,v:v(id)})).sort((p,q)=>q.v-p.v||p.i-q.i).slice(0,n);
  const pre={};for(const{id}of ids)pre[id]=m.rec[id];if(m.rec.$buy)pre.$buy=m.rec.$buy;
  const r=staffPlan(s,st,pre,1);r.assess=m.assess;r.plan=m.plan;r.n=ids.length;
  const own=new Set(ids.map(x=>x.id));r.items=[...(m.items||[]).filter(x=>own.has(x.u)||x.u==='생산'),...r.items];return r}}
