/* ---------- play page ---------- */
const $=id=>document.getElementById(id);
const colr=s=>s==='B'?'var(--blue)':'var(--red)';
const SPD={slow:1000,mid:520,fast:160,max:0};
const AN=k=>k==='human'?'사람':AGENTS[k]?AGENTS[k].n:k;
let ctl={B:'human',R:'ruleA'},mode='menu',view='all',speed='mid',running=false,busy=false,runId=0,hum=null,hist=[],drawnV=-1,insp=null,lyTerr=true,lyRng=true,lyLbl=false,sndOn=true,lyKz=true,lyMdl=true,lyThr=true,lyNm=true,prodTab='G',clrArm=0,lastRep=null,replaying=false;
try{const p=JSON.parse(localStorage.getItem('wg5-pref')||'{}');if(SPD[p.speed]!==undefined)speed=p.speed;if(p.view)view=p.view;if(p.ly2){[lyTerr,lyRng,lyLbl,sndOn,lyKz=true,lyMdl=true,lyThr=true,lyNm=true]=p.ly2}hist=JSON.parse(localStorage.getItem('wg5-hist')||'[]');if(!Array.isArray(hist))hist=[]}catch(e){}
const savePref=()=>{try{localStorage.setItem('wg5-pref',JSON.stringify({speed,view,ly2:[lyTerr,lyRng,lyLbl,sndOn,lyKz,lyMdl,lyThr,lyNm]}))}catch(e){}};
const saveHist=()=>{try{localStorage.setItem('wg5-hist',JSON.stringify(hist.slice(-300)))}catch(e){}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
/* 판정 연출 건너뛰기: 이번 턴(또는 다시 보기)에만 적용 */
let skip=false,showing=false;
const fxMs=()=>skip?0:SPD[speed];

/* ---------- 이어하기·되돌리기 ----------
   사람이 하는 판은 턴이 시작될 때와 명령을 내릴 때마다 저장한다. 확정한 뒤에 닫으면 그 명령 그대로 실행부터 잇는다 */
const SAVEV=1,SAVEK='wg5-save';
let undo=[],turn0='',pend=null,pos0={};   // pos0: 턴 시작 때 부대 자리(이동 화살표의 출발점)
const freeze=st=>{const{log,...r}=st;return JSON.stringify(r)};
function save(go=0){
  if(mode!=='play'||!turn0||replaying)return;
  const cur=state.log[0],log=state.log.filter(e=>!(e===cur&&!e.res.length)).slice(0,12);
  const plan=REC&&(hum||go)?`{"s":"${state.__ps}","go":${go},"rec":${JSON.stringify(REC)},"items":${JSON.stringify(cur?.sides[state.__ps]?.items||[])},"n":${cur?.sides[state.__ps]?.n??null},"m":${cur?.sides[state.__ps]?.m??null},"st":${freeze(state)}}`:'null';
  try{localStorage.setItem(SAVEK,`{"v":${SAVEV},"ctl":${JSON.stringify(ctl)},"map":"${state.map}","seed":${state.seed},"turn":${state.turn},"n":${plan==='null'?0:cur?.sides[state.__ps]?.m??cur?.sides[state.__ps]?.items?.length??0},"log":${JSON.stringify(log)},"plan":${plan},"st":${turn0}}`)}catch(e){}
}
const dropSave=()=>{turn0='';try{localStorage.removeItem(SAVEK)}catch(e){}};
function saved(){try{const d=JSON.parse(localStorage.getItem(SAVEK)||'null');return d&&d.v===SAVEV&&d.st&&MAPS[d.map]&&['B','R'].every(s=>d.ctl[s]==='human'||AGENTS[d.ctl[s]])?d:null}catch(e){return null}}
/* 명령 하나를 내린다. 실제로 기록이 바뀐 명령만 되돌리기 목록에 넣는다 */
function order(fn){
  if(!hum||replaying)return;
  const h=hum,b={st:freeze(state),rec:JSON.stringify(REC),n:h.e.items.length,sel:h.sel};
  fn();
  if(hum!==h||JSON.stringify(REC)===b.rec)return;
  undo.push(b);if(undo.length>80)undo.shift();
  save();renderHud();staffSoon();
}
function undoLast(){
  if(!hum||replaying)return;
  if(!undo.length){toast('되돌릴 명령이 없다');return}
  const b=undo.pop(),log=state.log;state=JSON.parse(b.st);state.log=log;REC=JSON.parse(b.rec);
  const gone=hum.e.items.splice(b.n);hum.mode=null;hum.sel=b.sel&&byId(b.sel)?b.sel:null;
  snap=1;bump();updateSeen();save();renderAll();staffSoon();if(!$('prod').hidden)renderProd();
  const g=gone.find(x=>!x.err)||{},u=byId(g.u);toast(`되돌림: ${u?`${u.id} ${U[u.k].n} `:''}${g.mv||g.act||(g.at?'공격':'설정 변경')}`);
}
/* ---------- 참모 ----------
   직접 명령하지 않은 부대의 계획. 턴 시작 상태에 지금까지의 명령을 얹어 다시 짠다. 화면에 보인 계획이 확정 때 그대로 실행된다 */
let staff={st:'M',buy:true,show:true},plan=null,planTm=0;
try{const p=JSON.parse(localStorage.getItem('wg5-staff')||'{}');if(STAFF[p.st])staff.st=p.st;for(const k of['buy','show'])if(typeof p[k]==='boolean')staff[k]=p[k]}catch(e){}
function staffFor(rec,s){
  const sv=state,r0=REC;
  try{state=JSON.parse(turn0);state.log=[];state.ev={B:[],R:[]};state.pev=[];bump();updateSeen();const p=staffPlan(s,staff.st,rec,!staff.buy);p.op=state.op;return p}
  finally{state=sv;REC=r0;bump();updateSeen()}
}
function staffSoon(){clearTimeout(planTm);planTm=setTimeout(()=>{if(!hum||replaying)return;plan=staffFor(REC,hum.s);drawOverlay();drawPlan();renderCard()},40)}
function setStaff(p){Object.assign(staff,p);try{localStorage.setItem('wg5-staff',JSON.stringify(staff))}catch(e){}renderStaff();if(hum)staffSoon();else drawPlan()}
function renderStaff(){
  document.querySelectorAll('#stf [data-st]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.st===staff.st));
  $('sfN').textContent=STAFF[staff.st].n;$('sfD').textContent=STAFF[staff.st].d;$('sfB').checked=staff.buy;$('sfS').checked=staff.show;
}
/* 직접 명령을 더 내릴 수 있는가. 대기시킨 부대에 명령하면 대기는 풀린다 */
function canCmd(u){
  const o=REC[u.id];if(o&&!o.hold)return true;
  if(cmdUsed(REC)>=CMDN){toast(`이번 턴 직접 명령 ${CMDN}개를 다 썼다. 나머지는 참모가 움직인다`);return false}
  if(o)delete REC[u.id];return true;
}
/* 이 부대가 이번 턴에 더 할 수 있는 일 [글, 남았는가] */
const hits=u=>u.fi?0:visE(u.s).filter(e=>atkKind(u,e)).length;
function left(u){
  const o=[];if(!U[u.k].mv)return null;
  if(isA(u)){const n=u.ld&&(u.mt||rwShut(u)||!oilOk(u))?0:Math.max(0,mvOf(u)-u.mp);o.push([n?`이동 ${n}칸 남음`:u.mp?'이동 끝':'이동 불가',n>0])}
  else{const n=u.mv?0:[...reach(u).D].filter(i=>i!==u.i).length;o.push([u.mv?(REC?.[u.id]?.mv!=null?'이동 명령함':'이동 끝'):n?'이동 1번 남음':'이동 불가',n>0])}
  if(U[u.k].atk>0||u.st){const n=hits(u);o.push([u.fi?(REC?.[u.id]?.at?'공격 명령함':'공격 끝'):n?`공격 1번 남음 · 표적 ${n}`:'칠 표적 없음',n>0])}
  return o;
}
/* 직접 명령할 만한 정도: 기동 부대가 먼저고, 다음은 지금 칠 수 있는 표적이 있는 부대. 최강 AI가 직접 명령을 쓰는 순서를 따랐다 */
function worth(u){
  const en=visE(u.s);let v=MAN.has(u.k)?16:0;
  for(const e of en)if(atkKind(u,e)&&!((state.aim?.[e.id]?.d||0)>=e.hp))v=Math.max(v,4+(PRIO[pk(u.s,e)]||0));
  const d=Math.min(12,...en.map(e=>dist(u.i,e.i)));return v-d*.3;
}
/* 아직 명령을 받지 않은 부대 */
const idle=()=>hum&&REC&&!replaying?state.units.filter(u=>u.s===hum.s&&u.hp>0&&!u.cr&&U[u.k].mv&&!REC[u.id]&&!(isA(u)&&noFly(u))):[];
function nextUnit(){
  if(!hum||replaying)return;const L=idle();if(!L.length){toast('모든 부대에 명령을 내렸다');return}
  if(cmdUsed(REC)>=CMDN){toast(`직접 명령 ${CMDN}개를 다 썼다. 확정하면 나머지는 참모가 움직인다`);return}
  hum.vis??=new Set();let c=L.filter(u=>!hum.vis.has(u.id)&&u.id!==hum.sel);if(!c.length){hum.vis.clear();c=L.filter(u=>u.id!==hum.sel);if(!c.length)c=L}
  const u=c.map(u=>({u,v:worth(u)})).sort((a,b)=>b.v-a.v)[0].u;
  hum.vis.add(u.id);hum.sel=u.id;hum.mode=null;renderAll();showUnit(u);
}

/* ---------- turn flow ---------- */
async function runTurn(id){
  if(hasHuman()){turn0=freeze(state);undo=[]}
  const e={t:state.turn,sides:{},res:[],err:''};
  state.log.unshift(e);if(state.log.length>40)state.log.pop();
  state.ev={B:[],R:[]};state.pev=[];
  const P={};
  for(const s of['B','R'])if(ctl[s]!=='human'){const k=ctl[s],p=(hasHuman()&&!LV[k]?cmdPlan(k):AGENTS[k].plan)(s);P[s]=p.rec;e.sides[s]={c:ctl[s],assess:p.assess,plan:p.plan,items:p.items,n:p.n}}
  for(const s of['B','R'])if(ctl[s]==='human'){
    const real=state,side={c:'human',items:[]};e.sides[s]=side;
    pos0={};for(const u of real.units)pos0[u.id]=u.i;
    state=orderState(s);REC={};let go=0;
    /* 예전 방식으로 저장된 입력 중 명령은 숨은 적이 드러난 판이라 쓰지 않는다. 확정한 것은 그대로 실행한다 */
    if(pend&&pend.s===s&&!pend.go&&!pend.st.set){pend=null;toast('게임이 갱신돼 이번 턴 명령을 비웠다. 다시 내린다')}
    if(pend){if(pend.s===s){const log=state.log;state=pend.st;state.log=log;REC=pend.rec;side.items=pend.items;go=pend.go;if(go&&pend.n!=null){side.n=pend.n;side.m=pend.m}}pend=null;snap=1}
    bump();updateSeen();
    if(!go){await new Promise(res=>{hum={s,e:side,res,sel:null,mode:null};save();renderAll();staffSoon()});if(id!==runId)return;/* 새 판이 이미 시작됐다. REC는 새 판의 것이므로 건드리지 않는다 */
      const own=side.items.length,p=staffFor(REC,s);side.n=cmdUsed(REC);side.items.push(...p.items);side.m=own;REC=p.rec;if(p.op?.[s])(state.op??={})[s]=p.op[s];save(1)}
    const rec=REC,op=state.op?.[s];REC=null;if(op)(real.op??={})[s]=op;   // 참모의 주공 축은 다음 턴까지 이어진다
    state=real;snap=1;bump();updateSeen();P[s]=rec;
  }
  state.pev=[];skip=false;showing=true;renderAll();
  {const{log,...rest}=state;lastRep={t:state.turn,snap:JSON.stringify(rest),P:JSON.stringify(P)}}
  await playOut(resolveGen(P),()=>id===runId,r=>{e.res.push(r);for(const x of state.pev)e.res.push(x);state.pev=[]});
  if(id!==runId)return;
  skip=showing=false;
  endTurn();for(const x of state.pev)e.res.push(x);state.pev=[];
  toastTurn(e);
  if(state.over)finish();
  renderAll();
}
async function loop(){
  if(busy)return;busy=true;const id=runId;renderCtl();
  try{while((running||hasHuman())&&!state.over&&id===runId){await runTurn(id);if(!hasHuman()&&!running)break;await wait(30)/* 즉시 속도에서도 턴마다 화면을 그리고 입력을 받는다 */}}
  catch(err){running=false;console.error(err);if(state.log[0])state.log[0].err=`오류: ${err?.message||err}`}
  finally{if(id===runId){busy=skip=showing=false;if(state.over)running=false;renderAll()}}
}
const hasHuman=()=>ctl.B==='human'||ctl.R==='human';
async function stepOnce(){
  if(busy||state.over)return;busy=true;const id=runId;renderCtl();
  try{await runTurn(id)}catch(err){console.error(err);if(state.log[0])state.log[0].err=`오류: ${err?.message||err}`}
  finally{if(id===runId){busy=skip=showing=false;renderAll()}}
}
/* 실행 결과를 차례로 보여준다. 엔진은 한 단계의 이동을 한꺼번에 끝내고 나서 결과를 하나씩 내놓으므로,
   같은 단계의 이동은 함께 그리고 한 번만 기다린다. 안개에 가려 보이는 것이 없는 결과는 기다리지 않는다.
   판이 바뀌면(live가 거짓) 엔진을 한 단계도 더 돌리지 않는다 */
async function playOut(gen,live,each){
  let tag='',open=0;
  for(const r of gen){
    each(r);if(!fxMs())continue;
    const u=byId(r.u),t=r.at?'at':r.after?'af':r.act?'act':u&&isA(u)?'air':'gnd';
    if(open&&t!==tag){await wait(fxMs());if(!live())return;open=0}
    if(!fxMs())continue;
    if(t!==tag||r.at)renderAll();tag=t;
    if(!fx(r))continue;
    if(r.at){await wait(fxMs()*.5);if(!live())return}else open=1;
  }
  if(open)await wait(fxMs());
}
async function replay(){
  if(!lastRep||replaying||(busy&&!hum))return;
  const own=!busy,id=runId,real=state,rec=REC,sp=speed;
  replaying=true;if(own)busy=true;REC=null;
  document.body.classList.add('replaying');
  if(SPD[speed]<400)speed='mid';
  state=JSON.parse(lastRep.snap);snap=1;state.log=real.log;state.ev={B:[],R:[]};state.pev=[];bump();updateSeen();
  skip=false;showing=true;
  toast(`턴 ${lastRep.t} 다시 보기`);renderAll();await wait(450);
  try{await playOut(resolveGen(JSON.parse(lastRep.P)),()=>id===runId&&!skip,()=>{state.pev=[]})}
  catch(err){console.error(err)}
  finally{
    speed=sp;replaying=false;if(id===runId)REC=rec;/* 그사이 새 판을 시작했으면 REC는 새 판의 것이다 */skip=showing=false;document.body.classList.remove('replaying');
    if(id===runId){state=real;snap=1;bump();updateSeen();if(own)busy=false;renderAll()}
  }
}
function finish(){
  if(state.rec)return;state.rec=1;running=false;if(mode==='play')dropSave();
  hist.push({b:ctl.B,r:ctl.R,w:state.over.w,how:state.over.how,vp:[state.vp.B,state.vp.R],t:state.turn,seed:state.seed,map:state.map});
  saveHist();renderHist();
}
function reset(seed,map=state.map,sv=null){
  runId++;running=false;busy=false;skip=showing=false;insp=null;lastRep=null;undo=[];turn0='';pend=sv?sv.plan:null;
  if(hum){const h=hum;hum=null;h.res()}
  if(sv){state=sv.st;state.log=sv.log;bump();updateSeen()}else{state=newGame(seed,map);updateSeen();initEco()}
  scars=[];VW.k=1;
  for(const k of['lu','lg','ln','lf','lp','lq','toasts'])$(k).innerHTML='';$('news').hidden=true;
  drawTerrain();applyV();renderAll();focusOwn();
  if(hasHuman())loop();
}

/* ---------- human ---------- */
/* 명령 중에는 화살표와 예상 피해만 그린다. 사격·폭발·격파는 확정 뒤 양쪽이 함께 실행할 때 나온다 */
function doAct(r){hum.e.items.push(r);if(r.at)snd('ui');renderAll();if(r.mv)fx(r)}
const onHex=i=>hum?order(()=>hexAct(i)):hexAct(i);
function hexAct(i){
  if(!hum){const us=state.units.filter(x=>x.hp>0&&!x.cr&&x.i===i&&(!viewSide()||x.s===viewSide()||sees(viewSide(),x)&&idd(viewSide(),x)));if(us.length){const ix=us.findIndex(x=>x.id===insp);insp=us[(ix+1)%us.length].id}else insp=null;renderAll();return}
  const s=hum.s,su=hum.sel&&byId(hum.sel),mineAt=state.units.some(x=>x.hp>0&&!x.cr&&x.s===s&&x.i===i);
  /* 적 범위를 보는 중이면 빈 칸을 눌러도 명령이 나가지 않고 범위만 닫는다 */
  const fv=[...visP(s)].filter(e=>e.i===i&&!isFac(e)),fo=hum.foe;
  if(fo){const k=fv.findIndex(e=>RU(e).id===fo);hum.foe=k>=0?(fv[k+1]?RU(fv[k+1]).id:null):fv.length?RU(fv[0]).id:null;if(!mineAt||hum.foe){renderAll();return}}
  if(hum.mode&&su&&su.hp>0){const ty=hum.mode;hum.mode=null;if(engOpts(su,ty).includes(i)&&engCan(su)){if(!canCmd(su)){renderAll();return}const r=engDo(su,ty,i);doAct({u:su.id,k:su.k,act:r.txt,err:r.err,why:''})}else renderAll();return}
  if(su&&su.hp>0){
    const es=state.units.filter(e=>e.hp>0&&e.s!==s&&e.i===i&&sees(s,e)).sort((a,b)=>(isF(su)||su.k==='sam'||su.k==='shd')?air(b)-air(a):air(a)-air(b));
    for(const e of es){const k=atkKind(su,e);if(k){if(!canCmd(su))return;doAct({u:su.id,k:su.k,at:{t:tid(s,e),...fight(su,e,k)},why:''});return}}
    if(es.length&&!mineAt){toast(`${su.id}: ${whyNot(su,es[0])}`,'');if(fv.length){hum.foe=RU(fv[0]).id;renderAll()}return}
  }
  const mine=state.units.filter(x=>x.hp>0&&!x.cr&&x.s===s&&x.i===i);
  if(mine.length&&!(su&&su.hp>0&&!isA(su)&&!su.mv&&reach(su).D.has(i)&&!mine.some(isFac)&&false)){const ix=mine.findIndex(x=>x.id===hum.sel);hum.sel=mine[(ix+1)%mine.length].id;hum.mode=null;renderAll();return}
  if(!su||su.hp<=0){if(fv.length){hum.foe=RU(fv[0]).id;renderAll()}return}
  if(isA(su)){const rem=mvOf(su)-su.mp;if(rem>0&&dist(su.i,i)<=rem){if(!canCmd(su))return;const m=moveA(su,i);if(m.blk){toast(`${su.id}: ${m.note}`);return}doAct({u:su.id,k:su.k,mv:`${lab(m.from)}→${lab(m.to)}`,shots:m.shots,note:m.note,why:''})}return}
  if(!U[su.k].mv){toast(`${su.id} ${U[su.k].n}: 고정 시설이라 옮길 수 없다`);return}
  if(!su.mv){const R=reach(su);if(R.noOil){toast(`${su.id}: 유류 부족, 이동 불가`);return}if(R.D.has(i)){if(!canCmd(su))return;const m=moveG(su,i,R);doAct({u:su.id,k:su.k,mv:`${lab(m.from)}→${lab(m.to)}`,note:[m.note,m.cap].filter(Boolean).join(', '),why:''})}}
}
function endHuman(){if(!hum)return;const h=hum;hum=null;closeProd();h.res()}
function humBuy(k){if(!hum)return;order(()=>{const r=buy(hum.s,k);hum.e.items.push({u:'생산',k:null,act:r.txt,err:r.err,why:''});if(r.err)toast(r.err);renderAll();renderProd()})}

/* ---------- drawing ----------
   화면 좌표는 view3d.js가 만든다. PX·PY는 칸 중심, PS는 원근 배율, hexD·ringD는 지형을 따라가는 윤곽선 */
/* 지형 그림은 캔버스에 한 번 그려 이미지로 깔고, 그 위에 투명한 헥스를 얹는다 */
let gndK='',gndU='';
function ground(){
  const k=state.seed+state.map+state.m.join('');if(k===gndK)return gndU;
  const cv=document.createElement('canvas');paintMap(cv,state,innerWidth<700?1.5:2);gndU=cv.toDataURL('image/jpeg',.9);gndK=k;segs=null;return gndU;
}
function drawTerrain(){
  const u=ground(),im=$('gnd');let h='';
  for(let i=0;i<N;i++){
    const t=state.m[i],p=PS(i);
    h+=`<polygon class="hx" data-i="${i}" points="${hexS(i)}"/>`;
    if(t!=='c')h+=`<text class="hl" x="${f1(PX(i))}" y="${f1(PY(i)-11*p)}">${lab(i)}</text>`;
    const fl=fortL(i);if(fl){h+=`<g class="fort" transform="translate(${f1(PX(i))},${f1(PY(i)+19*p)}) scale(${p.toFixed(3)})"><title>진지 ${fl}단계 · 방어 +${Math.round(FORT_B*fl*100)}%</title>${Array.from({length:fl*2+1},(_,k)=>{const x=(k-fl)*8.4;return`<path d="M${x-4.4} 2.6V-1Q${x-4} -3.4 ${x} -3.4T${x+4.4} -1V2.6Z"/><path class="tp" d="M${x-3.6} -1.6Q${x} -4.6 ${x+3.6} -1.6"/>`}).join('')}</g>`}
  }
  if(im.dataset.k!==gndK){for(const[a,v]of[['x',CAM.x],['y',CAM.y],['width',CAM.w],['height',CAM.h]])im.setAttribute(a,v);im.setAttribute('href',u);im.dataset.k=gndK;$('rimP').setAttribute('d',rimClip())}
  $('map').dataset.look=MAPS[state.map].look;$('lt').innerHTML=h;drawnV=state.mapv;
}
/* 전장 흔적: 포탄 자국과 연기. 화면 표시용이라 판정과 무관 */
let scars=[];
function addScar(i,z=1){if(scars.filter(s=>s.i===i).length>=4)scars.splice(scars.findIndex(s=>s.i===i),1);scars.push({i,x:X(i)+(Math.random()-.5)*30,y:Y(i)+6+(Math.random()-.5)*22,r:(3+Math.random()*3)*z});if(scars.length>90)scars.shift()}
function drawScars(){
  let h='';
  for(const s of scars){const[x,y,p]=pin(s.x,s.y,UP(s.i)),r=s.r*p,e=(k,c,o)=>`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r*k)}" ry="${f1(r*k*.62)}" fill="${c}" fill-opacity="${o}"/>`;h+=`<g class="scar">${e(1.7,'#1a150c',.3)+e(1,'#120e08',.6)}</g>`}
  const sm=new Set();for(const u of state.units)if(isFac(u)&&u.hp<=U[u.k].hp*.6)sm.add(u.i);for(const c of state.cities)if(c.dmg>.3)sm.add(c.i);
  for(const i of[...sm].slice(0,14))h+=`<g class="smk" transform="translate(${f1(PX(i)+7)},${f1(PY(i)-14)}) scale(${PS(i).toFixed(3)})"><circle r="4"/><circle r="5" style="animation-delay:-1.1s"/><circle r="4.5" style="animation-delay:-2.2s"/></g>`;
  $('ls').innerHTML=h;
}
const EDGE=(()=>{const cr=i=>{const o=[];for(let k=0;k<6;k++){const a=Math.PI/3*k;o.push([+(X(i)+S*Math.cos(a)).toFixed(1),+(Y(i)+S*Math.sin(a)).toFixed(1)])}return o};const C=[];for(let i=0;i<N;i++)C.push(cr(i));const E=new Map();for(let i=0;i<N;i++)for(const j of NB[i]){if(j<i)continue;const c=C[i].filter(p=>C[j].some(q=>Math.abs(q[0]-p[0])<.6&&Math.abs(q[1]-p[1])<.6));if(c.length===2)E.set(i*N+j,c)}return E})();
let segs=null;   // 칸 경계선의 화면 좌표. 지형이 바뀌면 다시 만든다
function territory(vs){
  const src={B:[],R:[]};
  for(const u of state.units){if(u.hp<=0||u.cr||!isG(u))continue;if(vs&&u.s!==vs&&!sees(vs,u))continue;src[u.s].push(u.i)}
  if(vs)for(const g of ghosts(vs))if(!g.a&&!isN({k:g.k}))src[foe(vs)].push(g.i);
  for(const c of state.cities)if(c.o)src[c.o].push(c.i);
  const own=new Array(N).fill(null);
  for(let h=0;h<N;h++){if(state.m[h]==='s')continue;let db=99,dr=99;for(const i of src.B){const d=dist(i,h);if(d<db)db=d}for(const i of src.R){const d=dist(i,h);if(d<dr)dr=d}own[h]=Math.min(db,dr)>5?sideOf(h):db<dr?'B':dr<db?'R':null}
  return own;
}
function drawTerritory(){
  if(!lyTerr){$('ltr').innerHTML='';return}
  if(!segs){segs=new Map();for(const[key,c]of EDGE)segs.set(key,segD(c[0],c[1],key))}
  const t=territory(viewSide()),fl={B:'',R:''},ed={B:'',R:'',F:''};
  for(let i=0;i<N;i++)if(t[i])fl[t[i]]+=hexD(i);
  for(const q of RIM){const o=t[q.n[0]];if(o&&q.n.every(i=>t[i]===o))fl[o]+=rimD(q)}
  for(const[key,d]of segs){const i=Math.floor(key/N),j=key%N,a=t[i],b=t[j];if(state.m[i]==='s'||state.m[j]==='s'||a===b)continue;if(a&&b)ed.F+=d;else ed[a||b]+=d}
  $('ltr').innerHTML=`<path class="tB" clip-path="url(#rim)" d="${fl.B}"/><path class="tR" clip-path="url(#rim)" d="${fl.R}"/><path class="tl B" d="${ed.B}"/><path class="tl R" d="${ed.R}"/><path class="tl FS" d="${ed.F}"/><path class="tl F" d="${ed.F}"/>`;
}
function viewSide(){
  if(hum)return hum.s;
  if(ctl.B==='human')return'B';if(ctl.R==='human')return'R';
  return view==='all'?null:view;
}
/* 마지막 목격 위치(old)와 정체 미확인 신호. 확실하지 않은 적은 모형 대신 기호로 둔다 */
const ghostMk=(k,s,t,old)=>`<g class="gho${old?' old':''}"><ellipse class="msh" cx="5" cy="4" rx="20" ry="11"/><g transform="translate(0,-9)"><g fill="${TC[s][0]}" fill-opacity="${old?.36:.72}" stroke="#fff" stroke-width="1.6" stroke-dasharray="4 3">${U[k].d==='a'?'<circle r="17"/>':FRAME[ROLEK[k]]||FRAME.M}</g><g class="${U[k].d==='a'?'air':'ic'}" style="--dk:${TC[s][1]}" fill="${U[k].d==='a'?'#fff':roleC(k)}" stroke="${roleC(k)}" opacity=".85"${U[k].d==='a'?' transform="scale(-.7,.7)"':''}>${AIRS[k]||ICON[k]||''}</g><g transform="translate(18,-13)"><circle r="7" fill="#14180f" stroke="#fff" stroke-width="1.2"/><text class="qm" y="4">?</text></g></g><g class="tn" style="--ty:12px"><g class="tgk">${tagSvg((SHORT[k]||U[k].n)+'?')}</g></g></g>`;
const place=(x,y,p,html)=>`<g transform="translate(${f1(x)},${f1(y)}) scale(${p.toFixed(3)})">${html}</g>`;
/* 참모 계획: 옅은 점선은 이동, 붉은 점선은 공격. 직접 명령한 부대는 금색 고리 */
function drawPlan(){
  let h='',q='';const L=(a,b,c)=>`<path class="${c}" d="M${f1(PX(a))} ${f1(PY(a))}L${f1(PX(b))} ${f1(PY(b))}"/>`;
  if(hum&&REC&&!replaying){
    if(staff.show&&plan)for(const[id,o]of Object.entries(plan.rec)){
      const u=id!=='$buy'&&!REC[id]&&byId(id);if(!u||u.hp<=0)continue;let at=u.i;
      if(o.mv!=null&&o.mv!==u.i){h+=L(u.i,o.mv,'pm '+u.s)+`<circle class="pe ${u.s}" cx="${f1(PX(o.mv))}" cy="${f1(PY(o.mv))}" r="${f1(4*PS(o.mv))}"/>`;at=o.mv}
      if(o.at){const e=byId(o.at.e)||state.units.find(x=>x.sig===o.at.e);if(e&&sees(u.s,e))h+=L(at,e.i,'pa')}}
    /* 직접 명령: 출발한 자리 → 갈 자리, 거기서 → 표적. 항공기는 공격 뒤 돌아갈 자리까지 */
    const tri=(a,b,c)=>{const x=PX(b),y=PY(b),t=Math.atan2(y-PY(a),x-PX(a)),p=PS(b);return`<path class="${c}" transform="translate(${f1(x)},${f1(y)}) rotate(${f1(t*57.296)}) scale(${p.toFixed(2)})" d="M-29 0L-45 -9V9Z"/>`},ar=(a,b,c)=>a===b||a==null||b==null?'':L(a,b,c)+tri(a,b,c+'h');
    for(const id in REC){const u=id!=='$buy'&&byId(id),o=REC[id];if(!u||u.cr||o.hold)continue;const a=pos0[id]??u.i,b=o.mv??a,e=o.at&&byId(o.at.e);
      h+=ar(a,b,'om')+(a!==b?`<circle class="oo" cx="${f1(PX(a))}" cy="${f1(PY(a))}" r="${f1(7*PS(a))}"/>`:'')+(e?ar(b,e.i,'oa'):'')+ar(b,o.after,'om')}
    for(const t in state.aim||{}){const e=byId(t),x=state.aim[t];if(!e||e.hp<=0)continue;const kn=idd(hum.s,e)&&x.d>=e.hp;q+=`<text class="pt go${idd(hum.s,e)?' st':''}" x="${f1(PX(e.i))}" y="${f1(PY(e.i,air(e)?ALT:0)-30*PS(e.i))}">${kn?'예상 격파':x.d?`예상 -${x.d}`:'공격 명령'}</text>`}
    for(const id in REC){const u=id!=='$buy'&&byId(id);if(!u||u.hp<=0||u.cr)continue;const hd=REC[id].hold,go=!hd&&hits(u);
      h+=`<path class="${hd?'ph':'pd'}" d="${hexD(u.i,S-4)}"/>`;q+=`<text class="pt st${go?' go':''}" x="${f1(PX(u.i))}" y="${f1(PY(u.i,isA(u)&&!u.ld?ALT:0)-24*PS(u.i))}">${hd?'대기':go?'공격 가능':'명령함'}</text>`}
  }
  $('lp').innerHTML=h;$('lq').innerHTML=q;
}
/* 칸 묶음의 바깥 윤곽선 */
function outl(f){if(!segs){segs=new Map();for(const[key,c]of EDGE)segs.set(key,segD(c[0],c[1],key))}let d='';for(const[key,s]of segs)if(!f(Math.floor(key/N))!==!f(key%N))d+=s;return d}
const hexes=(f,k)=>{let d='';for(let i=0;i<N;i++)if(f(i))d+=hexD(i,k);return d};
/* 누른 적의 범위를 무엇을 기준으로 그리는가: 고른 아군, 아니면 지상·공중·해상 가운데 칠 수 있는 첫째 */
const PRB=[{k:'inf'},{k:'ftr'},{k:'ddg'}];
const foeW=(e,u)=>u&&eWpn(e.k,u)||PRB.map(p=>eWpn(e.k,p,p.k==='ftr')).find(Boolean);
/* 지금 살펴보는 적(보이는 적만). 정체를 모르면 화면에 뜬 신호 종류로 다룬다 */
function foeSel(){const vs=viewSide(),id=hum?hum.foe:insp;return vs&&id&&!replaying&&visP(vs).find(e=>RU(e).id===id&&!isFac(e))||null}
/* 아군이 사격 때 있을 자리: 직접 명령했으면 지금 자리, 아니면 참모 계획 자리 */
const endAt=u=>REC?.[u.id]?u.i:plan?.rec[u.id]?.mv??u.i;
const inAir=u=>isA(u)&&(!u.ld||!REC?.[u.id]&&plan?.rec[u.id]?.mv!=null);
function drawThreat(){
  const vs=viewSide();if(!lyThr||!hum||!vs||replaying)return'';
  const e=foeSel();
  if(e){const w=foeW(e,byId(hum.sel));if(!w)return'';const z=eZone(e,w).c;return`<path class="rz" d="${hexes(i=>z[i]===2,S-1.5)}"/><path class="rz mvd" d="${hexes(i=>z[i]===1,S-1.5)}"/><path class="rzl" d="${outl(i=>z[i]===2)}"/><path class="rzl mvd" d="${outl(i=>z[i]>0)}"/>`}
  /* 고른 아군이 맞는 범위만 보인다. 아무것도 고르지 않았으면 지도를 비워 둔다 */
  const u=byId(hum.sel);if(!u||u.hp<=0||!U[u.k].mv)return'';const L=foesOn(u,isA(u));
  const c=new Uint8Array(N);for(const x of L)if(!x.z.all)for(let i=0;i<N;i++)if(x.z.c[i])c[i]=1;
  return`<path class="rza" d="${hexes(i=>c[i],S+.3)}"/><path class="rzl" d="${outl(i=>c[i])}"/>`;
}
function drawOverlay(){
  const vs=viewSide(),v=vs&&vision(vs);let h='';
  if(lyKz&&mode!=='menu'){const Ls=(vs?[vs]:['B','R']).map(s=>vs?kzSeen(s):kzTrue(s)),G={};for(let i=0;i<N;i++){const l=Math.max(...Ls.map(L=>L[i]));if(l>=.25){const o=Math.min(.7,.15+l*.25).toFixed(1);G[o]=(G[o]||'')+hexD(i,S-1)}}for(const o in G)h+=`<path class="kz" d="${G[o]}" fill-opacity="${o}"/>`}
  h+=drawThreat();
  const lbl0=(i,r,up,t,s)=>{const q=pin(X(i),Math.max(0,Math.min(MH,Y(i)+(up?-r:r))));return`<text class="rl rg ${s}" x="${f1(q[0])}" y="${f1(q[1]+(up?11:-5))}">${esc(t)}</text>`};
  const ring=(i,r,c,extra)=>`<path class="rg" d="${ringD(i,r)}" ${extra} stroke="${c}"/>`;
  for(const u of state.units){
    if(u.hp<=0||u.ld||u.cr)continue;
    const own=!vs||u.s===vs;if(!own&&!sees(vs,u))continue;
    const lbl=vs&&own&&u.id!==(hum?hum.sel:insp)?()=>'':lbl0;   // 아군 이름표는 고른 부대만 보인다
    const known=own||idd(vs,u),tag=known?u.id:u.sig,i=u.i,c=colr(u.s),jm=jammed(u);
    if(u.k==='rdr'&&u.em){const r=(jm?3:RDR_RAD)*HD+S*.4;h+=ring(i,r,c,'fill="none" stroke-opacity=".6" stroke-width="1.4" stroke-dasharray="7 6"')+lbl(i,r,1,`${tag} 레이더${jm?'(재밍)':''}`,u.s)}
    if(u.k==='aew'&&u.em){const r=(jm?4:AEW_RAD)*HD+S*.4;h+=ring(i,r,c,'fill="none" stroke-opacity=".5" stroke-width="1.3" stroke-dasharray="2 5"')+lbl(i,r,0,`${tag} 조기경보${jm?'(재밍)':''}`,u.s)}
    const samLike=u.k==='sam'||(u.k==='dcy'&&!(vs&&u.s!==vs&&known));
    if(samLike){const r=3*HD+S*.4;
      if(u.em){const lt=!known?`${u.sig} 방공 신호`:u.k==='dcy'?`${u.id} 기만 신호`:`${u.id} 방공`;h+=ring(i,r,c,`fill="${c}" fill-opacity="${u.k==='dcy'&&known?'.03':'.08'}" stroke-opacity=".75" stroke-width="1.6"${u.k==='dcy'&&known?' stroke-dasharray="6 4"':''}`)+lbl(i,r,1,lt,u.s)}
      else if(own&&u.k==='sam')h+=ring(i,r,c,'fill="none" stroke-opacity=".5" stroke-width="1.4" stroke-dasharray="2 4"')+lbl(i,r,1,`${u.id} 방공(무방사)`,u.s)}
    if(u.k==='abm'&&own){const r=ICP.ABR*HD+S*.4;h+=ring(i,r,c,'fill="none" stroke-opacity=".45" stroke-width="1.3" stroke-dasharray="10 4 2 4"')+lbl(i,r,0,`${u.id} 미사일 요격`,u.s)}
    if(u.k==='ddg'&&u.em){const r=engR({k:'ftr',i:u.i})*HD+S*.4;h+=ring(i,r,c,`fill="${c}" fill-opacity=".06" stroke-opacity=".7" stroke-width="1.4" stroke-dasharray="8 3"`)+lbl(i,r,1,`${tag} 함대공`,u.s)}
    if(u.k==='jam'&&u.em){const r=JAM_R*HD+S*.4;h+=ring(i,r,c,`fill="url(#h${u.s})" stroke-opacity=".7" stroke-width="1.4" stroke-dasharray="3 3"`)+lbl(i,r,0,`${tag} 재밍`,u.s)}
    if(u.k==='sub'&&own&&(insp===u.id||hum&&hum.sel===u.id)){const r=SUB_R*HD+S*.4;h+=ring(i,r,c,'fill="none" stroke-opacity=".6" stroke-width="1.4" stroke-dasharray="4 4"')+lbl(i,r,0,`${U[u.k].n} 송전 반경`,u.s)}
  }
  /* 도시 이름은 부대 이름표를 피해 둔다: 빈 도시는 바로 아래, 부대가 있으면 이름표 아래나 부대 위, 둘 다 막히면 크게 볼 때만.
     깃발 색과 자리로 어느 쪽 도시인지 보이므로 앞의 "청군"·"홍군"은 뺀다 */
  let nm='';const occ=new Set(state.units.filter(u=>u.hp>0&&!u.cr&&!isA(u)&&(!vs||u.s===vs||sees(vs,u))).map(u=>u.i));
  for(const c of state.cities){
    const x=PX(c.i),y=PY(c.i),p=PS(c.i),col=c.o?colr(c.o):'#c9c9b8',H=c.hq?46:c.kind==='town'?24:34;
    h+=`<path d="${hexD(c.i,S-2.6)}" fill="none" stroke="${col}" stroke-width="${c.hq?4:c.kind==='town'?1.6:2.6}"/>`+
      place(x,y,p,`<g class="flg" transform="translate(-19,2)"><path class="po" d="M0 0V${-H}"/><path d="M.6 ${-H}q5 -2.4 ${c.hq?10:7} 0t${c.hq?10:7} 0v${c.hq?13:8.4}q-5 2.4 -${c.hq?10:7} 0t-${c.hq?10:7} 0z" fill="${col}"/>${c.hq?`<path d="M10.4 ${-H+2.2}l1.3 3h3.2l-2.6 2 1 3.1-2.9-1.9-2.8 1.9 1-3.1-2.6-2h3.2z" fill="#fff"/>`:''}</g>`);
    nm+=`<text class="cn${c.kind==='town'?'':' ct'}${!occ.has(c.i)?'':!occ.has(c.i+W)?' occ':!occ.has(c.i-W)?' occ up':' occ no'}" x="${f1(x)}" y="${f1(y+29*p)}">${esc(c.n.replace(/^[청홍]군 /,''))}${c.dmg>.05?` ${Math.round((1-c.dmg)*100)}%`:''}</text>`;
  }
  for(const m of state.mines){
    if(vs&&m.s!==vs&&!m.kn[vs])continue;
    h+=place(PX(m.i)+17,PY(m.i)-9,PS(m.i),`<path d="M0 -6L6 0L0 6L-6 0Z" fill="${colr(m.s)}" stroke="#000" stroke-width="1.2"/><text class="mine" y="2.5">${isSM(m)?'기':'지'}</text>`);
  }
  for(const w of state.units)if(w.k==='wing'&&w.hp>0&&w.rw>0&&(!vs||w.s===vs||sees(vs,w)))h+=place(PX(w.i),PY(w.i),PS(w.i),`<rect x="-31" y="19" width="62" height="13" rx="3" fill="#ffcf5a" stroke="#1a1405"/><text class="rwt" y="29">활주로 파손 ${w.rw}</text>`);
  if(v){let d='';for(let i=0;i<N;i++)if(!v.has(i))d+=hexD(i,S+.3);for(const q of RIM)if(q.n.every(i=>!v.has(i)))d+=rimD(q,S+.3);h+=`<path class="fog" clip-path="url(#rim)" d="${d}"/>`}
  if(vs){
    for(const g of ghosts(vs))h+=place(PX(g.i),PY(g.i,g.a?ALT:0),PS(g.i),ghostMk(g.k,foe(vs),g.sig||g.id,1));
    for(const e of visE(vs))if(!air(e)&&!idd(vs,e))h+=place(PX(e.i),PY(e.i),PS(e.i),ghostMk(pk(vs,e),foe(vs),e.sig,0));
  }
  if(hum&&hum.sel&&!foeSel()){
    const u=byId(hum.sel);
    if(u&&u.hp>0&&!isFac(u)){let d='',D=['','',''];const L=lyThr?foesOn(u,isA(u)):[],put=j=>{D[L.length?risk(u,j,L):0]+=hexD(j,S-4)};
      if(hum.mode){for(const j of engOpts(u,hum.mode))d+=hexD(j,S-4);h+=`<path class="ea" d="${d}"/>`}
      else{
        if(isA(u)){const rem=noFly(u)?0:mvOf(u)-u.mp;if(rem>0)for(let j=0;j<N;j++)if(j!==u.i&&dist(u.i,j)<=rem)put(j)}
        else if(!u.mv)for(const j of reach(u).D)put(j);
        D.forEach((d,k)=>{if(d)h+=`<path class="mv${['',' r1',' r2'][k]}" d="${d}"/>`});
        for(const e of visE(u.s))if(atkKind(u,e))h+=place(PX(e.i),PY(e.i,air(e)?ALT:2),PS(e.i),`<ellipse class="tg" rx="27" ry="${air(e)?22:18}"/><path class="tgx" d="M-33 0h9M33 0h-9M0 ${air(e)?-28:-24}v8M0 ${air(e)?28:24}v-8"/>`);
      }
    }
  }
  const fo=foeSel();if(fo)h+=`<path class="pl fo" d="${hexD(fo.i,S-1.5)}"/>`;
  const sh=hum?hum.sel:insp;if(sh){const u=byId(sh);if(u&&u.hp>0)h+=`<path class="pl" d="${hexD(u.i,S-1.5)}"/>`}
  $('lo').innerHTML=h;$('ln').innerHTML=nm;
}
const noFly=u=>u.ld&&(u.mt||abase(u.s)<0||!oilOk(u)||rwShut(u)||wx().gnd&&SMALL.has(u.k));
const PSLOT=[[-14,-14],[14,-14],[-20,2],[20,2],[-11,17],[11,17],[0,-21]];
const SLABK=k=>FIC(k)||k==='wing'||k==='dep'||k==='site';
/* 부대가 서는 화면 위치. 시설·도시가 있는 칸에서는 앞쪽으로 나와 선다 */
function spot(u,pick,slot){
  const p=PS(u.i);let x=PX(u.i),y=PY(u.i),z=p;
  if(isA(u))y-=(u.ld?(pick?22:5):ALT)*p;
  else if(slot){x+=slot[0]*p;y+=slot[1]*.7*p;z*=.62}
  else if(SLABK(u.k))y-=3*p;
  else if(slabs.has(u.i))y+=12*p;else if(state.m[u.i]==='c'||state.m[u.i]==='u'||state.m[u.i]==='v')y+=8*p;
  return[x,y,z];
}
let slabs=new Set(),zTm=0,snap=0;   // snap: 다른 시점의 상태로 바꿔 그릴 때(명령 확정·다시 보기) 부대가 미끄러지지 않게 한 번 건너뛴다
/* 정박 자리. 다른 배가 나가도 남은 배는 제자리에 둔다 */
const berth=new Map();
function berths(){
  const use={},now=new Set();
  for(const u of state.units){if(!isN(u)||u.hp<=0||!cityAt(u.i)?.port)continue;now.add(u.id);const b=berth.get(u.id);if(b&&b.i===u.i&&!(use[u.i]??=new Set()).has(b.n))use[u.i].add(b.n);else berth.delete(u.id)}
  for(const id of berth.keys())if(!now.has(id))berth.delete(id);
  for(const id of now)if(!berth.has(id)){const i=byId(id).i,s=use[i]??=new Set();let n=0;while(s.has(n))n++;s.add(n);berth.set(id,{i,n})}
}
function drawUnits(){
  const vs=viewSide(),L=$('lu'),order=[],ids=new Set(state.units.map(u=>'u-'+u.id));
  $('map').classList.toggle('instant',speed==='max'||!!snap);const pkd={};berths();
  for(const g of[...L.children])if(!ids.has(g.id)){g.remove();document.getElementById('t'+g.id.slice(1))?.remove()}   // 무산된 공사처럼 지금 상태에 없는 것은 지운다
  slabs=new Set(state.units.filter(u=>u.hp>0&&SLABK(u.k)).map(u=>u.i));
  /* 시설 위에 부대가 서 있으면 부대 이름만 적는다 */
  const known=u=>u.hp>0&&!u.cr&&(!vs||u.s===vs||sees(vs,u)&&idd(vs,u)),onSlab=new Set(state.units.filter(u=>!SLABK(u.k)&&!isA(u)&&slabs.has(u.i)&&known(u)).map(u=>u.i));
  for(const u of state.units)if(u.ld&&known(u))pkd[u.s+u.i]=(pkd[u.s+u.i]||0)+1;   // 비행단에 내려앉은 항공기 수
  /* 이름표 둘째 줄: 노린 적은 예상 피해, 직접 명령한 뒤 아직 쏠 수 있으면 공격 가능 */
  const sub=(u,o)=>{if(!hum||!REC||replaying)return'';if(u.s===hum.s)return o&&!o.hold&&hits(u)?'공격 가능':'';const x=state.aim?.[u.id];return x?x.d>=u.hp?'예상 격파':x.d?`예상 -${x.d}`:'공격 명령':''};
  for(const u of state.units){
    let g=document.getElementById('u-'+u.id);
    /* 건물은 움직이지 않는다. 칸이 달라졌으면 같은 번호를 받은 다른 건물이므로 새로 그린다 */
    if(g&&(g.dataset.k!==u.k||SLABK(u.k)&&+g.dataset.i!==u.i)){g.remove();document.getElementById('t-'+u.id)?.remove();g=null}
    if(!g){g=document.createElementNS(NS,'g');g.id='u-'+u.id;g.dataset.k=u.k;if(SLABK(u.k))g.setAttribute('class','fix');g.innerHTML=marker(u);L.appendChild(g)}
    const pick=hum&&hum.sel===u.id||insp===u.id,slot=berth.has(u.id)?PSLOT[berth.get(u.id).n%PSLOT.length]:null,[x,y,z]=spot(u,pick,slot);
    const see=known(u),show=see&&!(u.ld&&!pick&&isAB(u.s,u.i));
    /* 안 보이던 적은 숨어 있던 곳에서 미끄러져 나오지 않고, 시야를 벗어난 적은 마지막에 본 자리에서 사라진다 */
    g.style.transition=g.dataset.v==='0'?'opacity .35s':'';
    if(see||!g.style.transform)g.style.transform=`translate(${f1(x)}px,${f1(y)}px) scale(${z.toFixed(3)})`;
    g.dataset.v=see?1:0;g.dataset.i=u.i;
    g.style.opacity=show?1:0;
    order.push([PY(u.i)+(SLABK(u.k)?-4:0)+(isA(u)?6:0)+(slot?slot[1]*.5:0),g]);
    {let t=document.getElementById('t-'+u.id);if(!show||SLABK(u.k)&&!pick&&onSlab.has(u.i)){if(t)t.style.opacity=0}else{
      const o=hum&&REC&&!replaying&&u.s===hum.s&&REC[u.id],c=`${u.s}${isFac(u)?' fc':''}${o?o.hold?' hd':' dn':''}${pick?' sel':''}`,n=u.k==='wing'&&pkd[u.s+u.i],x0=(o&&!o.hold?'✓':'')+(SHORT[u.k]||U[u.k].n)+(n?` ${n}대`:''),x1=sub(u,o),q=Math.max(0,u.hp)/U[u.k].hp,key=c+x0+x1+q;
      if(!t){t=document.createElementNS(NS,'g');t.id='t-'+u.id;t.innerHTML=`<g class="tn" style="--ty:${SLABK(u.k)?15:isA(u)?13:9}px"><g></g></g>`;$('lg').appendChild(t)}
      if(t.dataset.k!==key){t.dataset.k=key;t.setAttribute('class',c);t.firstChild.firstChild.innerHTML=tagSvg(x0,q,x1)}
      t.style.transition=g.style.transition;t.style.transform=g.style.transform;t.style.opacity=1}}
    const hp=g.querySelector('.hp'),q=Math.max(0,u.hp)/U[u.k].hp;if(hp){hp.setAttribute('width',f1((SLABK(u.k)?32:26)*q));hp.setAttribute('class','hp'+(q<.35?' lo':q<.7?' md':''))}
    g.classList.toggle('ld',!!u.ld);
    g.classList.toggle('sel',!!pick);
    const em=g.querySelector('.emi');if(em)em.style.display=u.em?'':'none';
    const rv=g.querySelector('.rvb');if(rv)rv.style.display=u.rv&&!u.em&&!isA(u)?'':'none';
    if(!isA(u)){const dg=digL(u);let p=g.querySelector('.dig');
      if(!dg){if(p)p.remove()}else{if(!p){p=document.createElementNS(NS,'path');p.setAttribute('class','dig');g.firstElementChild.appendChild(p)}p.setAttribute('d',`M-20 7Q-14 17 0 17.6T20 7${dg>1?'M-23 9Q-16 20.4 0 21T23 9':''}`)}}
  }
  for(const w of state.units)if(w.k==='wing'){const g=document.getElementById('u-'+w.id);if(!g)continue;let b=g.querySelector('.pkd');const n=w.hp>0?pkd[w.s+w.i]||0:0;if(!n){if(b)b.remove();continue}
    if(!b){b=document.createElementNS(NS,'g');b.setAttribute('class','pkd');b.setAttribute('transform','translate(17,-23)');g.firstElementChild.appendChild(b)}
    b.classList.toggle('st',!onSlab.has(w.i));   // 이름표에 대수가 나오면 따로 적지 않는다
    if(b.dataset.n!=n){b.dataset.n=n;b.innerHTML=`<rect x="-15" y="-8.5" width="30" height="17" rx="8.5"/><g transform="translate(-6.4,0) rotate(-90) scale(.42)" stroke-width="0">${AIRS.ftr}</g><text x="6" y="4.6">${n}</text>`}}
  /* 앞줄이 뒷줄을 가리도록 순서를 맞춘다. 옮기는 동작이 끝난 뒤에 해야 움직임이 끊기지 않는다 */
  if(snap){L.getBoundingClientRect();$('lg').getBoundingClientRect();$('map').classList.toggle('instant',speed==='max');snap=0}
  clearTimeout(zTm);const go=()=>{order.sort((a,b)=>a[0]-b[0]);order.forEach(([,g],k)=>{if(g.isConnected&&L.children[k]!==g)L.insertBefore(g,L.children[k]||null)});
    /* 이름표도 앞줄이 위로, 고른 부대는 맨 위로 */
    const G=$('lg'),ts=order.map(([y,g])=>[y+(g.classList.contains('sel')?1e5:hum&&!replaying&&state.aim?.[g.id.slice(2)]?1e4:0),document.getElementById('t'+g.id.slice(1))]).filter(x=>x[1]).sort((a,b)=>a[0]-b[0]);ts.forEach(([,t],k)=>{if(G.children[k]!==t)G.insertBefore(t,G.children[k]||null)})};
  if(speed==='max'||!L.dataset.z){L.dataset.z=1;go()}else zTm=setTimeout(go,430);
}
const unlab=t=>{if(!t||t.length<4)return null;const c=+t.slice(0,2)-1,w=+t.slice(2,4)-1;return c>=0&&c<W&&w>=0&&w<H?w*W+c:null};
const HEAVY=new Set(['msl','cm','rkt','strike','fire','ngf','kami','torp','ssm']);
/* 결과 하나를 그린다. 화면에 보이는 것이 있었으면 참 */
function fx(r){
  if(!r||r.pol||r.u==='생산'||!fxMs())return false;
  const vs=viewSide(),L=$('lf');let seen=false;
  const add=html=>{seen=true;const g=document.createElementNS(NS,'g');g.innerHTML=html;L.appendChild(g);setTimeout(()=>g.remove(),1450)};
  const ln=(x1,y1,x2,y2,s,cl='')=>{ // 직사는 예광탄, 미사일은 휘어진 궤적과 탄두
    const col=s==='B'?'#9cc2ff':'#ffb0a6';if(!cl)return`<line class="shot" x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${col}"/><circle class="muz" cx="${f1(x1)}" cy="${f1(y1)}" r="6"/>`;
    const d=Math.hypot(x2-x1,y2-y1),mx=(x1+x2)/2,my=(y1+y2)/2-Math.min(210,26+d*.42),p=`M${f1(x1)} ${f1(y1)}Q${f1(mx)} ${f1(my)} ${f1(x2)} ${f1(y2)}`;
    return`<path class="gsh" pathLength="1" d="M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}"/><path class="trl" pathLength="1" d="${p}"/><path class="shot msl" pathLength="1" d="${p}" stroke="${col}"/><path class="hd" style="offset-path:path('${p}')" d="M5 0L-4 -2.6L-2.4 0L-4 2.6Z"/><circle class="muz" cx="${f1(x1)}" cy="${f1(y1)}" r="7"/>`};
  const pop=(x,y,t,k='')=>`<text class="pop ${k}" x="${f1(x)}" y="${f1(y)}">${t}</text>`;
  const boom=(x,y,z=1)=>{let deb='';for(let k=0;k<7;k++){const a=k*.9+Math.random(),r=(15+Math.random()*13)*z;deb+=`M${f1(Math.cos(a)*r*.4)} ${f1(Math.sin(a)*r*.4)}L${f1(Math.cos(a)*r)} ${f1(Math.sin(a)*r)}`}
    return`<g transform="translate(${f1(x)},${f1(y)})"><ellipse class="boom ring" rx="${f1(27*z)}" ry="${f1(17*z)}"/><path class="boom deb" d="${deb}"/><circle class="boom sm" cx="3" cy="-12" r="${f1(16*z)}"/><circle class="boom sm s2" cx="-5" cy="-7" r="${f1(11*z)}"/><circle class="boom fl" cy="-4" r="${f1(15*z)}"/><circle class="boom co" cy="-4" r="${f1(8*z)}"/></g>`};
  const mvs=r.mv||r.after;
  if(mvs){const u=byId(r.u),[a,b]=mvs.split('→').map(unlab);
    if(u&&a!=null&&b!=null&&a!==b&&(!vs||u.s===vs||(u.hp>0&&sees(vs,u)&&idd(vs,u)))){const up=isA(u)?ALT:0,xa=PX(a),ya=PY(a,up),xb=PX(b),yb=PY(b,up),e=isA(u)?Math.min(40,Math.hypot(xb-xa,yb-ya)*.16):0;
      add(`<path class="trail ${u.s}" d="M${f1(xa)} ${f1(ya)}Q${f1((xa+xb)/2)} ${f1((ya+yb)/2-e)} ${f1(xb)} ${f1(yb)}"/><ellipse class="trail ${u.s}" rx="4" ry="2.6" cx="${f1(xb)}" cy="${f1(yb)}"/>`)}}
  for(const sh of r.shots||[]){const z=byId(sh.z);if(!z)continue;const x2=PX(sh.ai),y2=PY(sh.ai,ALT);add(ln(PX(sh.zi),PY(sh.zi,sh.ty==='a2a'?ALT:12),x2,y2,z.s,sh.ty==='aaa'?'':'msl')+pop(x2,y2-4,sh.hit?(sh.kill?'격추':`-${sh.d}`):'회피',sh.kill?'k':'')+(sh.kill?boom(x2,y2):''))}
  if(r.at){
    const a=byId(r.u),e=state.units.find(x=>x.id===r.at.t||x.sig===r.at.t);
    if(a&&e){
      const yy=u=>PY(u.i,air(u)||(isA(u)&&!u.ld&&u.hp<=0)?ALT:isFac(u)?12:8);
      const ay=yy(a),ey=yy(e);
      const show=!vs||a.s===vs||(a.hp>0&&sees(vs,a));
      if(show)add(ln(PX(a.i),ay,PX(e.i),ey,a.s,['sead','sam','air','msl','kami','rkt','cm','ssm','atgm','fpv'].includes(r.at.kind)?'msl':''));
      const dl=['sead','sam','air','msl','kami','rkt','cm','ssm','atgm','fpv'].includes(r.at.kind)?' dl':'';
      add(pop(PX(e.i),ey-4,r.at.icp?'요격됨':(r.at.kind==='sam'||r.at.kind==='aaa')&&!r.at.hit?'회피':`-${r.at.d}`,dl)+(r.at.kill?pop(PX(e.i),ey+14,'격파','k'+dl):'')+(r.at.icp?'':boom(PX(e.i),ey,r.at.kill?1.35:HEAVY.has(r.at.kind)?1:.6)));
      if(!r.at.icp&&!air(e)&&!isN(e)&&(r.at.d||0)>0){addScar(e.i,HEAVY.has(r.at.kind)?1.4:1);drawScars()}
      snd(r.at.icp?'icp':r.at.kill?'big':HEAVY.has(r.at.kind)?'boom':'gun');
      if(r.at.r&&show)add(pop(PX(a.i),ay-4,`-${r.at.r}`));
    }
  }
  /* 계획대로 못 움직인 까닭을 그 자리에 띄운다 */
  const why=/지뢰/.test(r.note||'')?'지뢰':/조우/.test(r.note||'')?'조우':/접촉/.test(r.note||'')?'적 접촉 · 정지':'';
  if(why){const u=byId(r.u);if(u&&(!vs||u.s===vs||u.hp>0&&sees(vs,u)&&idd(vs,u)))add(pop(PX(u.i),PY(u.i)-30,why,'nt'))}
  return seen;
}

/* ---------- 소리: 파일 없이 잡음·저음으로 합성 ---------- */
let AC=null,NBUF=null,sndT=0;
function snd(k){
  if(!sndOn||!AC||fxMs()<100)return;const t=AC.currentTime;if(t-sndT<.05)return;sndT=t;
  const[f0,f1,dur,vol,sub]={gun:[2600,500,.13,.10,0],boom:[900,90,.55,.22,70],big:[1300,60,1,.32,52],icp:[4200,1400,.22,.10,0],ui:[1800,1500,.03,.03,0]}[k];
  const n=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();n.buffer=NBUF;fl.type='lowpass';fl.frequency.setValueAtTime(f0,t);fl.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);n.connect(fl).connect(g).connect(AC.destination);n.start(t,Math.random());n.stop(t+dur);
  if(sub){const o=AC.createOscillator(),h=AC.createGain();o.frequency.setValueAtTime(sub*1.7,t);o.frequency.exponentialRampToValueAtTime(sub*.5,t+dur*.8);h.gain.setValueAtTime(vol*.9,t);h.gain.exponentialRampToValueAtTime(.0008,t+dur*.8);o.connect(h).connect(AC.destination);o.start(t);o.stop(t+dur)}
}
addEventListener('pointerdown',()=>{if(AC){if(AC.state==='suspended')AC.resume();return}try{AC=new AudioContext();NBUF=AC.createBuffer(1,AC.sampleRate*2.2|0,AC.sampleRate);const d=NBUF.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){AC=null}});

/* ---------- 확대·이동 ----------
   지도는 화면을 꽉 채우고 보는 범위(viewBox)만 바뀐다. VW.k=1이면 전체가 들어온다 */
const VW={x:0,y:0,k:1};let drag=null,moved=0;const PT=new Map(),small=()=>matchMedia('(max-width:760px)').matches;
const mbox=()=>{const b=$('map').getBoundingClientRect();return b.width?b:{width:900,height:700,left:0,top:0,right:900,bottom:700}};
const fitS=()=>{const b=mbox();return Math.min(b.width/CAM.w,b.height/CAM.h)};
const kMax=()=>Math.max(4,2.6/fitS());
/* 부대 카드가 덮는 만큼 아래로 더 내려볼 수 있게 한다 */
const cardPad=()=>{const c=$('ucard');if(c.hidden)return 0;return Math.max(0,mbox().bottom-c.getBoundingClientRect().top)};
function applyV(){
  const b=mbox(),e1=fitS();VW.k=Math.max(1,Math.min(kMax(),VW.k));const e=e1*VW.k,w=b.width/e,h=b.height/e,M=$('map');
  const cl=(v,o,W,n,pad)=>n>=W&&!pad?o+(W-n)/2:Math.max(Math.min(o,o+(W-n)/2),Math.min(Math.max(o+(W-n)/2,o+W-n+pad),v));
  VW.x=cl(VW.x,CAM.x,CAM.w,w,0);VW.y=cl(VW.y,CAM.y,CAM.h,h,cardPad()/e);
  M.setAttribute('viewBox',`${f1(VW.x)} ${f1(VW.y)} ${f1(w)} ${f1(h)}`);
  M.style.setProperty('--ms',Math.max(1,Math.min(1.34,1.16/Math.pow(e,.4))).toFixed(3));M.style.setProperty('--us',(1.1/Math.pow(Math.max(.34,e),.42)).toFixed(3));M.style.setProperty('--ts',Math.max(4,Math.min(20,12/e)).toFixed(1)+'px');
  M.style.setProperty('--tk',(Math.max(9,Math.min(14,9+(e-.6)*8))/10/e).toFixed(3));M.classList.toggle('tag',lyNm&&e>=.56);
  M.classList.toggle('far',e<.62);M.classList.toggle('tiny',e<.5);
}
const lookAt=(i,k)=>{const b=mbox();if(k)VW.k=k;const e=fitS()*Math.min(kMax(),VW.k);VW.x=PX(i)-b.width/e/2;VW.y=PY(i)-(b.height-cardPad())/e/2;applyV()};
/* 좁은 화면은 자기 부대 쪽을 확대해서, 관전은 화면 높이에 맞춰 시작한다 */
function focusOwn(){const s=ctl.B==='human'?'B':ctl.R==='human'?'R':null;if(!small())return;const e=fitS();
  if(!s){VW.k=mbox().height/CAM.h/e;VW.x=CAM.x+CAM.w/2-mbox().width/(e*VW.k)/2;VW.y=CAM.y;applyV();return}
  const us=state.units.filter(u=>u.s===s&&u.hp>0&&U[u.k].d==='g');if(!us.length)return;const mid=f=>us.map(u=>f(u.i)).sort((a,b)=>a-b)[us.length>>1],b=mbox();
  VW.k=.8/e;VW.x=mid(PX)-b.width/.8/2;VW.y=mid(PY)-b.height/.8/2;applyV()}
const onScr=i=>{const b=mbox(),e=fitS()*VW.k;return[b.left+(PX(i)-VW.x)*e,b.top+(PY(i)-VW.y)*e]};
/* 목록에서 고른 부대가 화면 밖이면 지도를 옮긴다. 좁은 화면에서는 펼친 창을 접는다 */
function showUnit(u){const vs=viewSide();if(u.cr||vs&&u.s!==vs&&!(sees(vs,u)&&idd(vs,u)))return; // 미확인 적의 위치는 알리지 않는다
  if(small())sheet(0);const b=mbox(),[x,y]=onScr(u.i);
  if(x<b.left+b.width*.1||x>b.right-b.width*.1||y<b.top+b.height*.1||y>b.bottom-cardPad()-40)lookAt(u.i)}
/* 고른 부대가 카드에 가리면 지도를 올린다 */
let cardId=null;
function keepClear(){const id=$('ucard').hidden?null:hum?hum.sel:insp;if(id===cardId)return;cardId=id;const u=id&&byId(id);if(!u){applyV();return}
  const c=$('ucard').getBoundingClientRect(),[x,y]=onScr(u.i);if(x>c.left-30&&x<c.right+30&&y>c.top-34&&y<c.bottom+20){VW.y+=(y-c.top+64)/(fitS()*VW.k);applyV()}}
function svgP(cx,cy){const b=mbox(),e=fitS()*VW.k;return{x:VW.x+(cx-b.left)/e,y:VW.y+(cy-b.top)/e}}
function zoomAt(f,cx,cy){const b=mbox(),X0=cx??b.left+b.width/2,Y0=cy??b.top+b.height/2,p=svgP(X0,Y0);VW.k=Math.max(1,Math.min(kMax(),VW.k*f));const e=fitS()*VW.k;VW.x=p.x-(X0-b.left)/e;VW.y=p.y-(Y0-b.top)/e;applyV()}
/* 좁은 화면의 정보 창: 아래에서 올라온다 */
function sheet(v){document.body.classList.toggle('sheet',!!v)}

/* ---------- toasts & tooltip ---------- */
function toast(t,s=''){const d=document.createElement('div');d.className='toast '+s;d.textContent=t;$('toasts').prepend(d);while($('toasts').children.length>(small()?2:4))$('toasts').lastChild.remove();setTimeout(()=>{d.classList.add('out');setTimeout(()=>d.remove(),600)},4200)}
const TOK=/점령|상실|제재|봉쇄|붕괴|전력 부족|완공|기반시설|사이버|취소|방사능|유류 부족|반전|침투 드론|기뢰/;
/* 턴 결과를 카드 한 장으로 묶는다. 지도를 누르면 접히고, 카드를 누르면 전체 기록이 열린다 */
let newsTm=0,newsAt=0;
function toastTurn(e){
  if(state.over){$('news').hidden=true;return}
  const vs=viewSide(),L=[],city={B:[],R:[]},loot={B:0,R:0},sup={B:0,R:0},kill={B:0,R:0},id=t=>state.units.find(x=>x.id===t||x.sig===t),out=new Set(),used=new Set();
  for(const r of e.res){
    const m=r.pol&&/^(.+?) 상실 · .+ 지지도 -([\d.]+)$/.exec(r.pol);
    const g=r.pol&&/ 점령 · 물자 노획 자금 \+(\d+)$/.exec(r.pol);
    if(m){city[r.s].push(m[1]);sup[r.s]+=+m[2]}
    else if(g)loot[r.s]+=+g[1];
    else if(r.pol&&TOK.test(r.pol)&&(!vs||r.s===vs||/점령|기반시설|방사능|붕괴|드론 기습/.test(r.pol)))L.push([r.pol,r.s]);
    if(r.at&&r.at.kill){const x=id(r.at.t);if(x){out.add(x.id);if((isFac(x)||PRIO[x.k]>=7)&&(!vs||r.s===vs||x.s===vs))L.push([`${U[x.k].n} ${x.id} 격파 (${KIND[r.at.kind]||''})`,r.s])}}
    if(r.at?.lost)out.add(r.u);else if(r.at?.kind==='kami')used.add(r.u);   // 자폭은 손실로 세지 않는다
    for(const h of r.shots||[]){if(h.kill)out.add(h.a);if(h.ck)out.add(h.z)}
  }
  /* 손실은 턴 시작과 끝을 비교해 센다(반격·격추·지뢰·유류 고갈 포함). 적 쪽은 교전으로 확인된 것만 센다 */
  if(lastRep?.t===e.t)for(const u of JSON.parse(lastRep.snap).units)if(u.hp>0&&!used.has(u.id)&&!(byId(u.id)?.hp>0)&&(!vs||u.s===vs||out.has(u.id)))kill[u.s]++;
  for(const s of['B','R']){const n=city[s].length;if(n)L.unshift([`${vs===foe(s)?'점령':vs?'상실':SN[s]+' 상실'}: ${city[s].slice(0,3).join(', ')}${n>3?` 외 ${n-3}곳`:''}${vs===foe(s)?loot[vs]?` · 자금 +${loot[vs]}`:'':` · 지지도 -${+sup[s].toFixed(1)}`}`,vs?vs===s?'bad':'good':s])}
  for(const s of['B','R'])if(state.dom?.[s]&&!state.over)L.unshift([`${SN[s]}이 거점 ${Math.round(share(s)*100)}% 장악. ${VIC.turns-state.dom[s]}턴 더 지키면 ${vs?vs===s?'승리':'패배':'승리'}`,vs?vs===s?'good':'bad':s]);
  const max=small()?3:5,el=$('news'),a=vs||'B',b=foe(a);
  if(!L.length&&!kill.B&&!kill.R){el.hidden=true;return}
  el.innerHTML=`<b>${e.t}턴 결과<span>${vs?`적 격파 ${kill[b]} · 아군 손실 ${kill[a]}`:`손실 청 ${kill.B} · 홍 ${kill.R}`}</span></b>${L.slice(0,max).map(([t,s])=>`<i class="${s}">${esc(t)}</i>`).join('')}${L.length>max?`<em>외 ${L.length-max}건 · 눌러서 전체 보기</em>`:''}`;
  el.hidden=false;newsAt=Date.now();clearTimeout(newsTm);newsTm=setTimeout(()=>{el.hidden=true},9000);
}
function hexTip(i,ev){
  const tip=$('tip'),vs=viewSide(),t=state.m[i],c=cityAt(i);
  const us=state.units.filter(x=>x.hp>0&&!x.cr&&x.i===i&&(!vs||x.s===vs||sees(vs,x)));
  let h=`<b>${lab(i)} · ${T[t].n}${c?` · ${esc(c.n)}`:''}</b><span>방어 ×${T[t].d}${c?` · 인구 ${c.pop} · 산업 ${c.ind}${c.o?` · ${SN[c.o]}`:' · 중립'}`:''}</span>`;
  for(const u of us){const kn=!vs||u.s===vs||idd(vs,u);h+=`<span><i class="sd ${u.s}"></i>${kn?`${u.id} ${U[u.k].n} ${u.hp}/${U[u.k].hp}`:`${u.sig} 미확인 신호`}</span>`}
  if(mode!=='menu')for(const s of vs?[vs]:['B','R']){const l=(vs?kzSeen(s):kzTrue(s))[i];if(l>=.1)h+=`<span>${vs?'':SN[s]+' '}드론 피격 위험 칸당 ${Math.round(kzP(l)*100)}%${l>=KZ.slow?' · 이동 +1 · 보급 지연':''}</span>`}
  tip.innerHTML=h;tip.hidden=false;
  const b=$('map').parentElement.getBoundingClientRect();let x=ev.clientX-b.left+14,y=ev.clientY-b.top+14;if(x>b.width-290)x-=300;if(y>b.height-120)y-=130;tip.style.left=x+'px';tip.style.top=y+'px';
}

/* ---------- panels ---------- */
function itemHtml(r){
  if(r.pol)return`<li class="pol"><i class="sd ${r.s}"></i>${esc(r.pol)}</li>`;
  if(r.u==='생산')return`<li><i class="sd ${r.s||''}"></i><b>생산</b> ${esc(r.act||'')}${r.err?` <em>${esc(r.err)}</em>`:''}</li>`;
  let t=r.s?`<i class="sd ${r.s}"></i>`:'';t+=`<b>${esc(r.u)}</b> ${r.k?U[r.k].n:''} `;
  if(r.em)t+=`[${esc(r.em)}] `;
  if(r.mv)t+=`${r.mv} `;
  if(r.act)t+=`· ${esc(r.act)} `;
  if(r.at)t+=(r.at.kind==='sam'||r.at.kind==='aaa')?`→ ${esc(r.at.t)} ${KIND[r.at.kind]} ${r.at.hit?(r.at.kill?'격추':'명중 '+r.at.d):'빗나감'}`:r.at.icp?`→ ${esc(r.at.t)} ${KIND[r.at.kind]} · ${esc(r.at.ex)}`:`→ ${esc(r.at.t)} ${KIND[r.at.kind]} ${r.at.d} 피해${r.at.r?` / 반격 ${r.at.r}`:''}${r.at.kill?' · 격파'+esc(r.at.rev||''):''}${r.at.lost?' · 아군 손실':''}${r.at.ex?' · '+esc(r.at.ex):''}${r.at.kind==='kami'?' · 자폭':''}`;
  if(r.after)t+=` · 이탈 ${r.after}`;
  for(const sh of r.shots||[])t+=` · 적 ${sh.ty==='sam'?'지대공':sh.ty==='aaa'?'대공포':'전투기'} ${esc(sh.z)} ${sh.ty==='aaa'?'사격':sh.ty==='a2a'&&sh.why?'공중전':'요격'} ${sh.hit?(sh.kill?'→ 격추당함':'→ 피격 '+sh.d):sh.cd?`→ 역으로 ${esc(sh.z)}에 ${sh.cd} 피해${sh.ck?'(격추)':''}`:'→ 회피'}`;
  if(!r.mv&&!r.at&&!r.em&&!r.after&&!r.act&&!r.note&&!r.err)t+='대기';
  if(r.note)t+=` · ${esc(r.note)}`;
  if(r.err)t+=` <em>${esc(r.err)}</em>`;
  if(r.why)t+=`<span>${esc(r.why)}</span>`;
  return`<li>${t}</li>`;
}
/* 명령할 때의 예상. 실제 결과는 확정 뒤에 정해진다 */
const aimTxt=a=>a.duel?'(공중전) ':a.p!=null?`(명중률 ${Math.round(a.p*100)}%) `:`(예상 피해 ${a.d}${a.r?`, 반격 ${a.r}`:''}) `;
function planHtml(r){
  let t=`<b>${esc(r.u)}</b> ${r.k?U[r.k].n:''} `;
  if(r.em)t+=`[${esc(r.em)}] `;
  if(r.mv)t+=`이동 ${r.mv.split('→')[1]||r.mv} `;
  if(r.act)t+=`· ${esc(String(r.act).split(' (')[0])} `;
  if(r.at)t+=`· ${KIND[r.at.kind]||'공격'} → ${esc(r.at.t)} ${r.at.set?aimTxt(r.at):''}`;
  if(r.after)t+=`· 이탈 ${r.after.split('→')[1]||r.after}`;
  if(!r.mv&&!r.at&&!r.em&&!r.after&&!r.act)t+='대기';
  if(r.err)t+=` <em>${esc(r.err)}</em>`;
  if(r.why)t+=`<span>${esc(r.why)}</span>`;
  return`<li>${t}</li>`;
}
function renderLog(){
  if(!state.log.length){$('log').innerHTML=`<p class="mut">${hum?'중요한 부대만 직접 명령한다. 나머지는 참모가 움직인다. 다 정했으면 명령 확정(Enter).':'재생을 누르면 양 진영이 같은 상황을 보고 동시에 명령하고, 이동 → 작업 → 생산 → 사격 순서로 함께 실행한다.'}</p>`;return}
  const vs=viewSide();
  $('log').innerHTML=state.log.slice(0,12).map((e,k)=>{
    if(!e.sides)return'';
    const done=e.res.length||k>0;
    const sd=['B','R'].map(s=>{const d=e.sides[s];if(!d)return'';const hide=vs&&vs!==s&&!done;return`<details class="ps ${s}"${k===0&&!done&&!hide?' open':''}><summary><i class="d"></i>${SN[s]} 명령 · ${esc(AN(d.c))} · ${d.n!=null?`직접 ${d.n} · 참모 ${Math.max(0,d.items.filter(x=>x.u!=='생산'&&(x.mv||x.at||x.act||x.em)).length-(d.m??d.n))}`:`${d.items.length}건`}</summary>${d.assess&&!hide?`<p class="as">${esc(d.assess)}</p>`:''}${d.plan&&!hide?`<p class="pl">의도: ${esc(d.plan)}</p>`:''}${hide?'<p class="pl">결과 공개 전까지 비공개</p>':`<ol>${d.items.map(planHtml).join('')}</ol>`}</details>`}).join('');
    const res=e.res.filter(r=>!vs||!r.s||r.s===vs||r.at||r.pol&&TOK.test(r.pol));
    return`<article class="le"><header>턴 ${e.t} · ${e.res.length?'동시 실행 결과':hum?'명령 입력 중':'판단 중'}</header>${sd}${e.err?`<p class="er">${esc(e.err)}</p>`:''}${res.length?`<details class="ps"${k===0?' open':''}><summary>결과 ${res.length}건</summary><ol class="rs">${res.map(itemHtml).join('')}</ol></details>`:''}</article>`;
  }).join('');
}
function renderScore(){
  for(const s of['B','R']){
    const own=alive(s).filter(u=>!isFac(u)),hd=state.set&&s!==state.__ps?state.hid:{g:0,a:0,n:0};
    $('vp'+s).textContent=state.vp[s];
    $('ct'+s).textContent=AN(ctl[s]);
    $('st'+s).textContent=`지상 ${own.filter(isG).length+hd.g} · 항공 ${own.filter(isA).length+hd.a} · 해상 ${own.filter(isN).length+hd.n} · 시설 ${alive(s).filter(isFac).length} · 도시 ${state.cities.filter(c=>c.o===s).length}`;
  }
  const tot=state.vp.B+state.vp.R;
  $('vbB').style.width=tot?(state.vp.B/tot*100)+'%':'50%';$('vbR').style.width=tot?(state.vp.R/tot*100)+'%':'50%';
  $('tk').innerHTML=Array.from({length:MAXT},(_,k)=>`<i class="${k+1<state.turn?'on':k+1===state.turn?'now':''}"></i>`).join('');
}
/* 자원 그림 */
const RIC=Object.fromEntries(Object.entries({'자금':'<ellipse cx="8" cy="4.4" rx="5.4" ry="2.4"/><path d="M2.6 6.4v2.2c0 1.3 2.4 2.4 5.4 2.4s5.4-1.1 5.4-2.4V6.4c0 1.3-2.4 2.4-5.4 2.4S2.6 7.7 2.6 6.4zM2.6 10.4v1.8c0 1.3 2.4 2.4 5.4 2.4s5.4-1.1 5.4-2.4v-1.8c0 1.3-2.4 2.4-5.4 2.4s-5.4-1.1-5.4-2.4z"/>','유류':'<path d="M8 1.4s4.8 5.4 4.8 8.6A4.8 4.8 0 0 1 8 14.8 4.8 4.8 0 0 1 3.2 10C3.2 6.8 8 1.4 8 1.4z"/>','전력':'<path d="M9.4 1L3 9.2h4L6 15l7-8.6H8.6z"/>','지지도':'<path d="M3 1.4h1.6v13.4H3zM5.4 2.2c2.4-1.2 4 1 7.8 0v6.6c-3.8 1-5.4-1.2-7.8 0z"/>','병력':'<circle cx="8" cy="4.6" r="3.2"/><path d="M1.8 14.6c0-3.8 2.6-5.8 6.2-5.8s6.2 2 6.2 5.8z"/>','국제 여론':'<path d="M8 1.4a6.6 6.6 0 1 0 0 13.2A6.6 6.6 0 0 0 8 1.4zm0 1.5c1.2 0 2.1 1.7 2.4 4.1H5.6C5.9 4.6 6.8 2.9 8 2.9zM3 8.7h1c.1 1.4.4 2.7.9 3.7A5.1 5.1 0 0 1 3 8.7zm2.6 0h4.8c-.3 2.5-1.2 4.2-2.4 4.2s-2.1-1.7-2.4-4.2zm5.5 3.7c.5-1 .8-2.3.9-3.7h1a5.1 5.1 0 0 1-1.9 3.7z"/>'}).map(([k,v])=>[k,`<svg class="ri" viewBox="0 0 16 16" aria-hidden="true">${v}</svg>`]));
function chips(s,mini){
  const e=state.eco[s],pr=Math.round(e.pr*100),c=(cls,lab,val,sub)=>`<div class="chip ${cls}" title="${lab}">${RIC[lab]}<span>${lab}</span><b>${val}</b>${sub&&!mini?`<small>${sub}</small>`:''}</div>`;
  const dot=mini?`<div class="chip side ${s}">${SN[s]}</div>`:'';
  return dot+c(e.m<0?'bad':'', '자금',e.m,`+${e.inc} / 유지 -${e.upk}`)+
    c(e.oil<15?'bad':e.oil<35?'warn':'','유류',Math.round(e.oil),`+${e.oi||0} / -${e.ouL||0}${e.blk?(isSea()?' · 봉쇄':' · 철도 차단'):''}`)+
    c(pr<60?'bad':pr<90?'warn':'','전력',pr+'%',`${e.pw}/${e.pd}${e.cy>0?' · 사이버 교란':''}`)+
    c(e.sup<25?'bad':e.sup<45?'warn':'','지지도',Math.round(e.sup),e.sup<25?'반전 시위':e.sup<45?'정치적 압박':'')+
    c(e.mp<6?'bad':e.mp<15?'warn':'','병력',Math.floor(e.mp),`+${e.mpg||mpGen(s)} · ${MOB[e.mob||0].n}`)+
    c(e.intl<20?'bad':e.intl<40?'warn':'','국제 여론',Math.round(e.intl),[pm(s)>1?`수입가 ×${pm(s)}`:'',e.aid?`원조 +${e.aid}`:''].filter(Boolean).join(' · '));
}
function renderHud(){
  const vs=viewSide();
  $('turnTag').textContent=state.over?'종료':`턴 ${state.turn}/${MAXT}`;
  $('wxTag').innerHTML=mode==='menu'?'':`<b class="${wxKey()}">${wxName()}</b> <small>다음 ${wxName(1)}</small>`;$('wx').className=mode==='menu'?'':wxKey()+' '+MAPS[state.map].look;
  const ph=$('phase');ph.textContent=replaying?'다시 보기':state.over?(state.over.w==='D'?'무승부':SN[state.over.w]+' 승리'):hum?`직접 명령 ${CMDN-cmdUsed(REC)>0?`${CMDN-cmdUsed(REC)}개 남음`:'다 씀'}`:busy?'동시 실행 중':mode==='watch'?(running?'관전 중':'일시정지'):'대기';
  ph.classList.toggle('live',!!hum);
  {const b=share('B')*100,r=share('R')*100,H=$('hold'),dm=state.dom||{B:0,R:0},s=dm.B?'B':dm.R?'R':null;
    H.style.setProperty('--h',VIC.hold*100+'%');[...H.children].forEach((e,k)=>e.style.width=[b,100-b-r,r][k]+'%');H.hidden=mode==='menu';
    const t=`거점 점유율 청군 ${Math.round(b)}%, 홍군 ${Math.round(r)}%. ${VIC.hold*100}%를 ${VIC.turns}턴 지키면 승리`;H.title=t;H.setAttribute('aria-label',t);
    $('holdT').innerHTML=`거점 <b>${Math.round(b)}%</b> : <b>${Math.round(r)}%</b> · ${VIC.hold*100}%를 ${VIC.turns}턴 연속 지키면 승리`;
    $('domT').hidden=!s||mode==='menu'||!!state.over;if(s){$('domT').textContent=`${SN[s]} 장악 ${dm[s]}/${VIC.turns}`;$('domT').className='phase dom '+s}}
  $('res').classList.toggle('two',mode!=='menu'&&!vs);$('res').innerHTML=mode==='menu'?'':vs?chips(vs):chips('B',1)+'<i class="brk"></i>'+chips('R',1);
  $('endt').hidden=!hum;$('prodBtn').hidden=!hum;$('stf').hidden=!hum||replaying;if(hum&&REC)$('endN').textContent=`${cmdUsed(REC)}/${CMDN}`;
  $('ord').hidden=!hum||replaying;if(hum&&!replaying){const n=idle().length;$('undo').disabled=!undo.length;$('undoN').textContent=undo.length||'';$('next').disabled=!n||cmdUsed(REC)>=CMDN}
  $('spec').hidden=mode!=='watch';$('spd').hidden=mode==='menu'||replaying||mode!=='watch'&&!showing;$('skip').hidden=!showing||mode==='menu'||speed==='max'&&!replaying;
  $('go').textContent=running?'일시정지':'재생';$('go').disabled=!!state.over;
  $('step').disabled=busy||!!state.over;
  $('replay').hidden=!lastRep||mode==='menu';$('replay').disabled=replaying||(busy&&!hum);
  $('spd').value=speed;$('vw').value=view;
}
const renderCtl=renderHud;
/* 이번 턴에 닿는 가장 가까운 아군 항구 */
function homePort(u){if(cityAt(u.i)?.port)return-1;const D=reach(u).D;return state.cities.filter(c=>c.port&&c.o===u.s&&D.has(c.i)).map(c=>c.i).sort((a,b)=>dist(a,u.i)-dist(b,u.i))[0]??-1}
function ucardHtml(u){
  const vs=viewSide(),own=!vs||u.s===vs,st=[],todo=hum&&u.s===hum.s?left(u):null;const w=x=>`<span class="w">${x}</span>`;
  if(isA(u))st.push(u.ld?(u.mt===1?'정비 대기':u.mt===2?'재무장 중':'착륙'):`공중 · 연료 ${u.fu}/${fuelMax(u)}`);
  if(isA(u)&&!todo)st.push(`이동 ${Math.max(0,mvOf(u)-u.mp)}`);
  if(OIL[u.k])st.push(`유류 ${OIL[u.k]}/${isA(u)?'출격':'이동'}`);
  if(u.mz)for(const t in u.mz)st.push(`${MU[t].n} ${u.mz[t]}/${MAG[u.k][t]}`);
  if(isF(u))st.push(loTxt(u.st));if(u.nl)st.push('다음 '+loTxt(u.nl));
  if(['sam','shd','abm','itc','ddg','ffg'].includes(u.k))st.push(`이번 턴 사격 ${u.sh}`);
  if(EMIT.has(u.k))st.push(u.em?(u.k==='jam'?'재밍 중':'방사 중'):'무방사');
  if(u.k==='eng')st.push(`지뢰 ${u.mn}`);if(SMN[u.k])st.push(`기뢰 ${u.mn}`);if(u.k==='wing')st.push(`정비 부품 ${u.pt}/8`,`엄체호 ${u.hs||0}/${HAS_MAX}`,u.dis?'분산 배치':'집결 배치',...(u.rw?[`활주로 파손 ${u.rw}턴`]:[]));if(u.ni)st.push('야간 이동');if(u.k==='mnt')st.push(`적재 ${u.cg}/3`);if(u.k==='tnk')st.push(`급유 ${u.gs}`);
  if(isG(u)&&!isFac(u)&&T[state.m[u.i]].d!==1)st.push(`${T[state.m[u.i]].n} 방어 ×${T[state.m[u.i]].d}${'hm'.includes(state.m[u.i])?' · 시야 +1':''}`);
  if(isG(u)&&!isFac(u)&&U[u.k].mv>0){const dg=digL(u),fl=fortL(u.i);if(dg||fl)st.push(`방어 ×${digF(u).toFixed(2)}${dg?` · 참호 ${dg}`:''}${fl?` · 진지 ${fl}`:''}`)}
  if(u.car)st.push(`탑재 ${u.car}`);if(u.k==='site')st.push(`${U[u.bt].n} ${u.bl}턴 남음`);
  if(isFac(u)){st.push(grid(u.s,u.i)?'송전 연결':'송전 끊김');if(PF.G&&LINES[u.k])st.push(`생산 라인 ${LINES[u.k]} · 대기 ${state.q[u.s].filter(q=>q.f===u.id).length}`);if(PWD[u.k])st.push(`전력 ${PWD[u.k]}`)}
  const warn=[];if(!isA(u)&&!isN(u)&&!isFac(u)&&!inCmd(u))warn.push('지휘 이탈');if(!isA(u)&&!isN(u)&&!isFac(u)&&!inSup(u))warn.push('보급 끊김');if(jammed(u))warn.push('재밍당함');if(u.rv&&!u.em)warn.push('위치 노출');if(OIL[u.k]&&!oilOk(u))warn.push('유류 부족');
  let ab='',sp='';
  if(hum&&own&&u.s===hum.s&&u.hp>0&&U[u.k].mv&&!u.cr){
    const o=REC?.[u.id];
    if(!o||o.hold)ab+=`<button data-c="hold"${o?' class="on"':''} title="참모가 이 부대를 움직이지 않는다. 직접 명령 수에 들어가지 않는다">대기</button>`;
    const it=!o&&plan?.items.find(x=>x.u===u.id);
    sp=o?.hold?'참모가 움직이지 않는다.':o?'직접 명령함.':it?`참모 계획: ${[it.mv&&`${it.mv} 이동`,it.at&&`${esc(it.at.t)} ${KIND[it.at.kind]||'공격'}`,it.act&&esc(it.act),it.em].filter(Boolean).join(' · ')||'제자리'}`:'';
  }
  if(hum&&own&&u.s===hum.s&&u.hp>0){
    if(EMIT.has(u.k))ab+=`<button data-c="em">${u.em?(u.k==='jam'?'재밍 끄기':'방사 끄기'):(u.k==='jam'?'재밍 켜기':'방사 켜기')}</button>`;
    if(canNi(u)||u.ni&&!u.mv)ab+=`<button data-c="ni"${u.ni?' class="on"':''} title="이동력 절반, 드론 피격 위험 35%로 감소, 근접 공격 ×0.8">야간 이동</button>`;
    if(u.k==='wing')ab+=`<button data-c="dis"${u.dis?' class="on"':''} title="주기 항공기 방어 ×1.5, 정비 부품 생산 절반">항공기 분산</button>`;
    if(isA(u)&&!u.ld&&abase(u.s)>=0&&mvOf(u)-u.mp>0)ab+=`<button data-c="rtb">기지 귀환</button>`;
    if(isN(u)&&!u.mv&&homePort(u)>=0)ab+=`<button data-c="port" title="다른 배가 정박해 있어도 들어간다">항구 입항</button>`;
    if(isF(u)&&u.ld&&(u.mt||!u.mv))ab+=Object.keys(loOf(u)).map(k=>`<button data-l="${k}" title="${loTxt(loOf(u)[k])}"${u.nl&&u.nl.join()===loOf(u)[k].join()?' class="on"':''}>${LON[k]}</button>`).join('');
    if(engCan(u))ab+=Object.keys(ENGA).filter(ty=>engOpts(u,ty).length).map(ty=>`<button data-a="${ty}"${hum.mode===ty?' class="on"':''}>${ENGA[ty]}${BUILD[ty]?` ${BUILD[ty].c}`:ty==='fort'?` ${FORT_C}`:ty==='has'?` ${HAS_C}`:''}</button>`).join('');
  }
  const hint=hum&&u.s===hum.s?(hum.mode?`노란 칸을 눌러 ${ENGA[hum.mode]}`:!U[u.k].mv?`고정 시설: 옮길 수 없다.${u.k==='site'?'':' 공병이 복구한다.'}`:`흰 칸 이동${lyThr?' · 붉은 칸은 적이 칠 수 있는 자리':''} · 빨간 원 공격`):'';
  const mates=state.units.filter(x=>x.hp>0&&!x.cr&&x.i===u.i&&(!vs||x.s===vs||sees(vs,x)&&idd(vs,x))&&(!hum||x.s===hum.s));
  const stk=mates.length>1?`<div class="stk">${mates.map(x=>`<button data-s="${x.id}" class="${x===u?'on':''}${x.ld&&x.mt?' mt':''}" title="${x.id} ${U[x.k].n} ${x.hp}/${U[x.k].hp}${x.ld?x.mt?' · 정비 중':' · 출격 가능':''}">${iconSvg(x.k,x.s,32)}<em>${SHORT[x.k]||U[x.k].n}</em></button>`).join('')}</div>`:'';
  return stk+`<img class="cm" src="${modelImg(u.k,u.s).u}" alt=""><button class="cx" data-x aria-label="선택 해제">✕</button><h4>${iconSvg(u.k,u.s,30)}${u.id} ${U[u.k].n}<small>${lab(u.i)} ${T[state.m[u.i]].n} · 공 ${U[u.k].atk} 방 ${U[u.k].def}</small></h4><div class="hpb"><i style="width:${u.hp/U[u.k].hp*100}%;background:${u.hp/U[u.k].hp<.35?'var(--bad)':u.hp/U[u.k].hp<.7?'#e9b04f':'var(--ok)'}"></i></div>${todo?`<div class="todo">${todo.map(([t,on])=>`<span class="${on?'on':''}">${t}</span>`).join('')}</div>`:''}<div class="st"><span>HP ${u.hp}/${U[u.k].hp}</span>${st.map(x=>`<span>${x}</span>`).join('')}${warn.map(w).join('')}</div>${ab?`<div class="ab">${ab}</div>`:''}${sp?`<p class="sp">${sp}</p>`:''}${riskHtml(u)}${hint?`<p>${hint}</p>`:''}`;
}
/* 적 카드: 사람이 알 수 있는 것만 적는다. 남은 탄약·무장은 넣지 않는다 */
function foeHtml(e){
  const kn=!e._r,sp=eGo(e).length>1,rg=w=>!w?'':w[2]>=30?`거리 ${w[1]>1?w[1]+'칸부터 ':''}제한 없음`:`${w[1]>1?w[1]+'~':''}${w[2]}칸`,L=[['지상',eWpn(e.k,PRB[0],false)],['공중',eWpn(e.k,PRB[1],true)],['저공',eWpn(e.k,{k:'hel'},true)],['해상',eWpn(e.k,PRB[2],false)]].filter(x=>x[1]);
  if(L.length>1){const a=L.find(x=>x[0]==='공중'),b=L.find(x=>x[0]==='저공');if(a&&b&&a[1][2]===b[1][2])L.splice(L.indexOf(b),1)}
  const st=[kn?`HP ${e.hp}/${U[e.k].hp}`:'정체 미확인',U[e.k].mv?`이동 ${U[e.k].mv}칸`:''].filter(Boolean);
  const v=alive(viewSide()).filter(u=>U[u.k].mv&&!u.cr&&!isA(u)).map(u=>({u,x:hitBy(u,endAt(u)).find(x=>x.e===e||x.e.id===e.id)})).filter(q=>q.x).sort((a,b)=>b.x.d/b.u.hp-a.x.d/a.u.hp);
  const w=foeW(e,hum&&byId(hum.sel)),z=w&&eZone(e,w);
  return`<img class="cm" src="${modelImg(e.k,e.s).u}" alt=""><button class="cx" data-x aria-label="닫기">✕</button><h4>${iconSvg(e.k,e.s,30)}${e.id} ${kn?U[e.k].n:`${SIG[e.k]||U[e.k].n} 신호`}<small>${lab(e.i)} ${T[state.m[e.i]].n}</small></h4><div class="todo">${L.length?L.map(([t,w])=>`<span class="rg1">${t} ${rg(w)}</span>`).join(''):'<span>공격 능력 없음</span>'}</div><div class="st">${st.map(x=>`<span>${x}</span>`).join('')}</div>${!w?'':`<p class="sp">${v.length?`칠 수 있는 아군 ${v.length}: ${v.slice(0,3).map(q=>`${q.u.id} ${U[q.u.k].n} -${Math.min(q.x.d,q.u.hp)}`).join(' · ')}${v.length>3?' …':''}`:'지금 칠 수 있는 아군이 없다'}</p><p>${!w[3]||!sp?'진한 칸을 친다. 움직인 턴에는 못 쏜다.':z.all?'진한 칸은 지금 자리, 옅은 칸은 움직인 뒤. 지도 대부분에 닿는다.':'진한 칸은 지금 자리에서, 옅은 칸은 움직인 뒤 칠 수 있다.'}</p>`}`;
}
/* 이 부대를 칠 수 있는, 지금 보이는 적 */
function riskHtml(u){
  if(!lyThr||!hum||u.s!==hum.s||!U[u.k].mv||u.cr||isA(u)&&!inAir(u))return'';
  const h=endAt(u),L=foesOn(u,inAir(u)),x=hitBy(u,h,L),near=x.filter(q=>!q.all||q.kind==='air'&&q.now),at=h!==u.i?`참모 계획 자리(${lab(h)})`:'이 자리';
  if(!x.length)return'';
  const bad=risk(u,h,L)===2,nm=near.slice(0,2).map(q=>`${q.e.id} ${U[q.e.k].n}`).join(', ');
  return near.length?`<p class="sp${bad?' bad':''}">${bad?'격파 위험. ':''}${at}를 칠 수 있는 적: ${nm}${near.length>2?` 외 ${near.length-2}`:''}</p>`:'';
}
function renderCard(){
  const fo=foeSel();if(fo){const el=$('ucard');el.hidden=false;el.classList.add('foe');el.innerHTML=foeHtml(fo);keepClear();return}$('ucard').classList.remove('foe');
  const id=hum?hum.sel:insp,u=id&&byId(id),el=$('ucard');
  const vs=viewSide();
  if(!u||u.hp<=0||vs&&u.s!==vs&&!(sees(vs,u)&&idd(vs,u))){el.hidden=true;keepClear();return}
  el.hidden=false;el.innerHTML=ucardHtml(u);keepClear();
}
function unitLine(u,vs){
  const known=!vs||u.s===vs||(sees(vs,u)&&idd(vs,u)),g=vs&&u.s!==vs?state.seen[vs][u.id]:null;
  if(u.hp<=0)return`<li class="x">${u.id} ${U[u.k].n}</li>`;
  if(!known)return`<li>${u.id} ${U[u.k].n} <span>${g&&!g.sig?`턴${g.t} @${lab(g.i)} 목격`:'미확인'}</span></li>`;
  const st=[`${u.hp}/${U[u.k].hp}`];
  if(isA(u))st.push(u.ld?'착륙':`공중 연료 ${u.fu}`);
  if(EMIT.has(u.k))st.push(u.em?(u.k==='jam'?'재밍':'방사'):'무방사');
  if(u.mz)for(const t in u.mz)st.push(`${MU[t].n} ${u.mz[t]}`);
  if(isF(u))st.push(loTxt(u.st));
  if(u.k==='lst')st.push(u.car?`탑재 ${u.car}`:'빈 배');if(u.cr)st.push(`${u.cr} 탑재 중`);
  if(u.k==='site')st.push(`${U[u.bt].n} ${u.bl}턴`);
  if(isFac(u)&&!grid(u.s,u.i)&&u.k!=='sub')st.push('송전 끊김');
  if(u.rv&&!u.em)st.push('노출');
  if(jammed(u))st.push('재밍당함');
  if(isG(u)&&!inCmd(u))st.push('지휘 이탈');
  if(isG(u)&&!inSup(u))st.push('보급 끊김');
  return`<li>${iconSvg(u.k,u.s,24)}${u.id} ${U[u.k].n} <span>${st.join(' · ')}</span></li>`;
}

function renderRoster(){
  const vs=viewSide();
  const hid=u=>vs&&u.s!==vs&&u.hp>0&&!(sees(vs,u)&&idd(vs,u))&&!(state.seen[vs][u.id]&&!state.seen[vs][u.id].sig);
  const grp=[['지상',u=>isG(u)],['항공',isA],['해상',isN],['시설',isFac]];
  $('ros').innerHTML=['B','R'].map(s=>`<div><h4 class="${s}">${SN[s]}</h4>${grp.map(([n,f])=>{const us=state.units.filter(u=>u.s===s&&f(u)&&(u.hp>0||!isFac(u))),hc=state.set&&s!==state.__ps?state.hid[{지상:'g',항공:'a',해상:'n'}[n]]||0:0,un=us.filter(hid).length+hc;return us.length+hc?`<h5>${n} ${us.filter(u=>u.hp>0).length+hc}</h5><ul>${us.filter(u=>!hid(u)).map(u=>unitLine(u,vs).replace('<li',`<li data-u="${u.id}"`)).join('')}${un?`<li class="un">미확인 ${un}</li>`:''}</ul>`:''}).join('')}</div>`).join('');
}
function renderEco(){
  const vs=viewSide(),bar=(v,c)=>`<div class="ebar"><i style="width:${Math.max(0,Math.min(100,v))}%;background:${c}"></i></div>`;
  const sides=vs?[vs]:['B','R'];
  $('eco').innerHTML=`<div class="ecs" style="grid-template-columns:repeat(${sides.length},1fr)">${sides.map(s=>{const e=state.eco[s],bd=[],need=muNeed(s);
    if(e.sup<25)bd.push('반전 시위: 수입 -30%, 생산 효율 -25%');else if(e.sup<40)bd.push('반전 여론: 수입 -15%');if(e.intl<20)bd.push('전면 제재: 원유 금수');else if(e.intl<40)bd.push('제재: 첨단 장비 금지');if(pm(s)>1)bd.push(`수입 물가 ×${pm(s)}`);if(e.m<0)bd.push('재정 적자');if(e.blk)bd.push('해상 봉쇄');if(e.pr<.8)bd.push('정전');if(e.cy>0)bd.push('사이버 공격');
    const fs=state.units.filter(u=>u.s===s&&isFac(u)).sort((a,b)=>a.k<b.k?-1:1);
    return`<div class="${s}"><h5>${SN[s]}</h5>
    <div class="row"><span>자금</span><b>${e.m} (+${e.inc} / -${e.upk})</b></div>
    <div class="row"><span>유류</span><b>${Math.round(e.oil)} (+${e.oi||0} / -${e.ouL||0})</b></div>
    <div class="row"><span>전력</span><b>${e.pw} / ${e.pd} (${Math.round(e.pr*100)}%)</b></div>${bar(e.pr*100,e.pr<.6?'#ff6b5a':e.pr<.9?'#e9b04f':'#ffd75e')}
    <div class="row"><span>국내 지지도</span><b>${Math.round(e.sup)}</b></div>${bar(e.sup,e.sup<25?'#ff6b5a':e.sup<45?'#e9b04f':'#7fc47f')}
    <div class="row"><span>국제 여론</span><b>${Math.round(e.intl)}</b></div>${bar(e.intl,e.intl<40?'#ff6b5a':'#8db6ff')}
    <div class="row"><span>병력</span><b>${Math.floor(e.mp)} (+${e.mpg||mpGen(s)}/턴 · ${MOB[e.mob||0].n})</b></div>
    <div class="row"><span>해외 원조</span><b>${e.intl>=AID.money?`자금 +${e.aid||0}/턴${e.intl>=AID.mu?' · 탄약 3턴마다':''}${e.intl>=AID.eq?' · 장비 5턴마다':''}`:'없음 (여론 55 미만)'}</b></div>
    <div class="row"><span>민간 피해 유발</span><b>${e.civ}</b></div>
    ${bd.map(x=>`<span class="bdg">${x}</span>`).join('')}
    <h6>기반시설</h6><ul class="fl">${fs.map(f=>`<li class="${f.hp<=0?'dn':''}">${U[f.k].n} <span>${f.hp<=0?'파괴':`${f.hp}/${U[f.k].hp}${grid(s,f.i)||f.k==='sub'?'':' · 송전 끊김'}`}</span></li>`).join('')}</ul>
    <h6>탄약 재고 / 필요</h6><div class="mu">${Object.keys(MU).map(t=>`<span>${MU[t].n}</span><b class="${e.mu[t]<need[t]*.5?'lo':''}">${e.mu[t]} / ${Math.round(need[t])}</b>`).join('')}</div>
    ${state.q[s].length?`<h6>생산 대기</h6><ul class="q">${state.q[s].map(q=>`<li>${nameX(q.k)} · ${Math.max(0,q.t).toFixed(1)}턴</li>`).join('')}</ul>`:''}</div>`}).join('')}</div>`;
}
function renderHist(){
  const g=new Map();
  for(const h of hist){const k=h.b+'|'+h.r;if(!g.has(k))g.set(k,{b:h.b,r:h.r,B:0,R:0,D:0,n:0});const x=g.get(k);x[h.w]=(x[h.w]||0)+1;x.n++}
  const rec=hist.slice(-8).reverse().map(h=>`<li>${esc(AN(h.b))} vs ${esc(AN(h.r))} — ${h.w==='D'?'무승부':SN[h.w]+' 승'} · ${esc(h.how)}${h.map&&MAPS[h.map]?` · ${MAPS[h.map].n} #${h.seed}`:''}</li>`).join('');
  $('hist').innerHTML=g.size?[...g.values()].map(x=>`<div class="mm"><div class="mt"><b style="color:#8db6ff">${esc(AN(x.b))}</b> vs <b style="color:#ff9d93">${esc(AN(x.r))}</b> <span class="n">· ${x.n}판</span></div><div class="sb"><i class="B" style="width:${x.B/x.n*100}%"></i><i class="D" style="width:${x.D/x.n*100}%"></i><i class="R" style="width:${x.R/x.n*100}%"></i></div><div class="ms"><span>청군 ${x.B}승</span><span>무 ${x.D}</span><span>홍군 ${x.R}승</span></div></div>`).join('')+`<ul class="rc">${rec}</ul>`:'<p class="mut">끝난 판이 아직 없다. 많은 판을 돌린 비교는 벤치마크 페이지에서 한다.</p>';
}
function renderBanner(){
  const o=state.over;$('banner').hidden=!o;if(!o)return;
  $('news').hidden=true;   // 턴 결과 카드가 승패 글자를 덮지 않게 한다
  const hs=ctl.B==='human'?'B':ctl.R==='human'?'R':null;
  $('bw').textContent=o.w==='D'?'무승부':hs?(o.w===hs?'승리':'패배'):`${SN[o.w]} 승리`;
  $('bw').style.color=o.w==='D'?'var(--ink)':o.w==='B'?'#8db6ff':'#ff9d93';
  const dB=state.units.filter(u=>u.s==='B'&&u.hp<=0).length,dR=state.units.filter(u=>u.s==='R'&&u.hp<=0).length;
  $('bh').textContent=`${o.how}${o.how.includes('승점')?'':` · 승점 ${state.vp.B} : ${state.vp.R}`} · 손실 청 ${dB} / 홍 ${dR}`;
}
function renderAll(){
  if(!state)return;
  if(hum&&!replaying)state.over=null;
  if(state.mapv!==drawnV)drawTerrain();
  $('map').classList.toggle('symm',!lyMdl);$('map').classList.toggle('nolbl',!lyLbl);$('map').classList.toggle('norng',!lyRng);
  if(!hum)plan=null;drawTerritory();drawScars();drawOverlay();drawPlan();drawUnits();renderHud();renderScore();renderCard();
  const tab=document.querySelector('.tabs button.on')?.dataset.tab;
  if(tab==='ops')renderLog();else if(tab==='eco')renderEco();else if(tab==='units')renderRoster();
  renderBanner();
}

/* ---------- production modal ---------- */
const PTABS=[['G','지상'],['A','항공'],['S','해상'],['M','탄약'],['X','동원·기타']];
const PDESC={'mob:0':'병력 생성 ×1. 지지도·수입 영향 없음','mob:1':'병력 생성 ×2.2 · 매 턴 지지도 -0.4 · 수입 -5% · 발표 시 지지도 -2','mob:2':'병력 생성 ×4 · 매 턴 지지도 -1.2 · 수입 -15% · 발표 시 지지도 -4',oil:`원유 ${OILIMP.n} 도입, 1턴. 항구(내륙은 철도 거점) 필요, 봉쇄·전면 제재 시 불가`,cyb:'적 전력망 교란 시도(성공 55%: 2턴간 발전 -40%). 30%는 발각돼 국제 여론 -3','cov:air':'적 비행장에 세워 둔 항공기를 드론 12대로 기습','cov:oil':'적 정유소·발전소·변전소 기습. 국제 여론 -2','cov:ad':'적 지대공·요격·레이더 기습'};
for(const k in PDESC)if(k.startsWith('cov:'))PDESC[k]+=`. ${COV.t}턴 준비, ${COV.cd}턴에 한 번, ${COV.find*100}% 확률로 사전 적발`;
function openProd(){if(!hum)return;$('prod').hidden=false;renderProd()}
function closeProd(){$('prod').hidden=true}
function renderProd(){
  if($('prod').hidden||!hum)return;const s=hum.s,e=state.eco[s];
  $('prodMoney').textContent=`자금 ${e.m}${pm(s)>1?` · 수입 물가 ×${pm(s)}`:''}`;
  if(prodTab==='S'&&!isSea())prodTab='G';
  $('prodTabs').innerHTML=PTABS.filter(t=>t[0]!=='S'||isSea()).map(([k,n])=>`<button data-pt="${k}"${prodTab===k?' class="on"':''}>${n}</button>`).join('');
  let ks=[];
  if(prodTab==='G')ks=BUYG;else if(prodTab==='A')ks=BUYA;else if(prodTab==='S')ks=BUYN;else if(prodTab==='M')ks=[...Object.keys(MU).map(t=>'mu:'+t)];else ks=['mob:0','mob:1','mob:2','oil','cyb','cov:air','cov:oil','cov:ad'];
  const need=muNeed(s);
  $('prodList').innerHTML=ks.map(k=>{const er=canBuy(s,k),pr=priceX(s,k),f=factoryFor(s,k),mu=k.startsWith('mu:')?k.slice(3):null;
    const where=PDESC[k]?'':PROD[k]==='P'||!mu&&!PROD[k]?'도시 징집':f?`${U[f.k].n} ${f.id} · 대기 ${state.q[s].filter(q=>q.f===f.id).length}`:'공장 없음';
    const sub=mu?`재고 ${e.mu[mu]} · 필요 ${Math.round(need[mu])}`:k==='oil'?`재고 ${Math.round(e.oil)}`:k==='cyb'||k.startsWith('cov:')?'':k.startsWith('mob:')?(+k.slice(4)===(e.mob||0)?'현재 단계':`병력 ${Math.floor(e.mp)} 보유`):`${MPC[k]?`병력 ${MPC[k]} · `:''}${U[k].d==='a'?'항공':U[k].d==='n'?'해상':'지상'} · 공${U[k].atk} 방${U[k].def} 이동${U[k].mv}${MAG[k]?' · '+Object.entries(MAG[k]).map(([t,n])=>MU[t].n+n).join(' '):''}`;
    return`<button class="pi" data-b="${k}"${er?` disabled title="${esc(er)}"`:''}>${U[k]?`<img class="pm" src="${modelImg(k,s).u}" alt="">`:''}<b>${U[k]?iconSvg(k,s,26):''}${esc(nameX(k))}</b><span><span class="pr">${pr}</span> · ${k==='cyb'||k.startsWith('mob:')?'즉시':(mu?MUT[mu]:k==='oil'?1:k.startsWith('cov:')?COV.t:BT(k))+'턴'}${where?' · '+esc(where):''}</span><span class="ct2">${esc(sub)}</span>${PDESC[k]?`<span>${PDESC[k]}</span>`:''}${er?`<em>${esc(er)}</em>`:''}</button>`}).join('');
  $('prodNote').textContent='장비는 해당 공장에서만 만든다. 공장이 송전망(변전소 6칸)에 연결돼야 하고, 전력이 모자라면 생산이 느려진다. 탄약은 처음 재고만 있고 쓰면 사야 한다. 이번 턴에 주문하면 판단 단계에서 함께 처리된다.';
}

/* ---------- rules ---------- */
function renderRules(){
  const NOTE={inf:'휴대용 대공, 도시 방어',arm:'숲·도시 공격 약화, 포병·로켓 피해 ×0.6',ifv:'기동 부대, 전차에 ×1.2, 포병 피해 ×0.8',atg:`거리 ${RG.atg} 대전차 미사일, 차량 ×1.8, 보병 ×0.5`,fpv:`거리 ${RG.fpv.join("~")} 드론 공격, 재밍·대공포 근처면 50% 무력화`,itc:'2칸 안 자폭드론·정찰기 요격(턴당 3발), 적 FPV 약 절반 차단, 살상지대 위험 ×0.5',eng:'지뢰, 건설, 시설·활주로 복구',spg:`거리 ${RG.spg.join("~")} 포격 (24~40km)`,mlrs:`거리 ${RG.mlrs.join("~")} 정밀 로켓, 요격 확률 ×0.7`,msl:`거리 ${RG.msl.join("~")} 탄도미사일 (300km급, 사실상 전 지역)`,cdm:`거리 ${RG.cdm.join("~")} 대함`,sam:`요격 ${RG.sam}(저공 ${RG.samLow}, 레이더 수평선)`,shd:'광학 2, 드론 방어',abm:`미사일 요격 반경 ${ICP.ABR}`,rdr:`항공 탐지 ${RDR_RAD}(저공 2), 대포병`,jam:'재밍 반경 3',dcy:'방공 신호 흉내',cp:'야전 지휘 노드. 피격 시 1턴 마비, 전멸 시 재확보까지 마비',sup:'보급 반경 2',mnt:'정비 부품 운반',sof:'은밀, 시설 사보타주',abn:'공수 강하',mar:'상륙',ftr:`무장 4, 공대공 ${RG.a2a}·공대지 ${RG.strike}·공대함 ${RG.asm}, 대레이더 불가, 2발 동시 투하`,ftrH:'무장 6, 공중전 +1',ftrS:'내부 무장 4, 탐지 절반, 공중전 +2',eww:'공중 재밍',bmb:`거리 ${RG.cm} 순항미사일 발사 (전 지역)`,hel:'저공, 대전차, 느림',lm:'저공 자폭, 느림: 방공 2회 교전·전투기 기관포에 취약',uav:'시야 4, 느림',aew:`탐지 ${AEW_RAD}(저공 10)`,tnk:'반경 2 급유',trn:'공수부대 수송',ddg:'함대공·대함·대잠',ffg:'근접 방공·대잠, 기뢰 2·기뢰 제거',ssk:'어뢰, 은밀, 기뢰 3',usv:'자폭',lst:'상륙',fG:'지상 장비 생산 라인 2',fA:'항공기 생산 라인 1',fS:'함정 생산 라인 1',fM:'탄약·자폭드론 라인 3',ref:`유류 +8/턴`,pwr:'전력 8, 유류 1.5/턴',npp:'전력 14, 타격 시 국제 여론 급락',sub:`반경 ${SUB_R} 송전`};
  const rows=Object.keys(U).filter(k=>k!=='site'&&k!=='wing'&&k!=='dep').map(k=>{const u=U[k];return`<tr><td class="ricn">${iconSvg(k,'B',34)}${u.n}</td><td>${u.atk||'-'}</td><td>${u.def}</td><td>${u.mv}</td><td>${u.hp}</td><td>${COST[k]||'-'}</td><td>${PROD[k]?{P:'도시',G:'지상장비 공장',A:'항공기 공장',S:'조선소',M:'탄약 공장'}[PROD[k]]:FAC.has(k)?'공병 건설':'-'}</td><td>${MAG[k]?Object.entries(MAG[k]).map(([t,n])=>MU[t].n+' '+n).join(', '):'-'}</td><td>${OIL[k]||'-'}</td><td>${NOTE[k]||''}</td></tr>`}).join('');
  $('rulesBody').innerHTML=`<h3>진행</h3><ul>
<li>축척: 헥스 1칸 ≈ 10km, 맵 약 250×220km, 1턴 ≈ 2일(25턴 ≈ 7주). 사거리·속도는 실제 무기 기준이다(부대표 참고). 7주 안에 전투기·함정을 새로 만들 수는 없으므로, 구매는 예비 전력 재가동·전시 인도로 본다. 함정 5턴, 스텔스기·요격 포대·조기경보기·폭격기 4턴.</li>
<li>${MAXT}턴. 매 턴 양 진영이 같은 상황을 보고 동시에 명령한다. 서로의 명령은 모른다. 명령을 넣는 동안에는 턴 시작 때 보이던 적만 보이고, 새 적의 발견·피해·요격·점령은 모두 확정한 뒤에 일어난다.</li>
<li>직접 명령: 사람이 하는 판에서는 양쪽 모두 한 턴에 부대 ${CMDN}개만 직접 명령한다. 나머지는 고른 방침(공격·균형·수비)에 따라 참모가 움직인다. 생산과 "대기"는 세지 않는다. 상대 AI도 같은 제한을 받는다.</li>
<li>적 공격 범위: 아군을 누르면 그 부대가 이번 턴에 맞을 수 있는 칸이, 적을 누르면 그 적이 칠 수 있는 칸이 붉게 나온다. 지금 보이는 적만 센다. 적의 탄약과 무장은 알 수 없어 최대 사거리로 잡는다. 예상 피해는 요격·회피를 뺀 값이다. 진한 붉은 칸(격파 위험)은 칠 수 있는 적의 예상 피해 합이 체력의 2배 이상이라는 뜻이다. 표시 메뉴에서 끌 수 있다.</li>
<li>실행 순서: 방사·무장 설정 → 항공 이동 → 지상·해상 이동 → 작업 → 생산 주문 → 사격 → 항공 귀환.</li>
<li>이동은 양쪽이 한 칸씩 동시에 움직인다. 적 부대가 있는 칸이나 적이 같은 순간 들어오려는 칸에 닿으면 둘 다 멈추고 조우전을 치른다(양측 동시 피해 70%). 선공·후공 이점이 없다.</li>
<li>사격도 동시다. 각 부대는 사격 단계 시작 때의 전력으로 쏘고, 같은 단계에서 격파돼도 계획한 사격은 한다. 표적이 움직였거나 격파됐으면 다른 표적을 찾는다.</li>
<li>승리: 적 수도 점령, 거점 장악, 적 기동 부대 전멸, 적 지지도 0(정부 붕괴).</li>
<li>거점 장악: 거점 점수(마을 1, 도시·공업도시·항구·철도 거점 2, 수도 3)의 ${VIC.hold*100}% 이상을 ${VIC.turns}턴 연속 지키면 이긴다. 위쪽 띠가 점유율이고 흰 눈금이 기준선이다.</li>
<li>${MAXT}턴까지 가면 매 턴 쌓인 거점 점수(승점)로 판정한다. 차이가 ${VIC.mg*100}% 미만이면 무승부.</li>
<li>점령: 적 도시를 처음 점령하면 산업 1당 자금 ${VIC.loot}을 얻고 지지도가 오른다. 잃은 쪽은 마을 ${VIC.lose.town}, 도시 ${VIC.lose.city}, 공업도시·항구·수도 ${VIC.lose.big}만큼 지지도가 떨어진다.</li>
<li>미사일 요격: 탄도미사일·정밀로켓 포대는 방어된 표적에 2발을 연사하고, 발마다 따로 요격된다. 요격 부대는 턴당 사격 횟수가 정해져 있어 여러 포대가 한꺼번에 쏘면 뚫린다(포화 공격). AI 전투기는 개전 제압 단계(공세 10턴, 방어 6턴)에 적 지대공·요격·레이더만 지상 표적으로 삼고 편대로 공격한다.</li>
<li>킬체인: 탄도미사일·순항미사일·정밀로켓은 명령 때 좌표로 날아간다. 표적이 그 턴에 움직였는데 실시간 감시(정찰 무인기 시야, 특수부대 3칸, 인접 아군 기동 부대)가 없으면 빗나가고 탄만 쓴다. 시설·함정·참호 진지는 해당 없음.</li>
<li>진지: 같은 칸에 머문 지상 부대는 매 턴 참호를 판다(최대 2단계, 단계마다 방어 +12%). 공병은 진지를 쌓는다(최대 3단계, 단계마다 방어 +18%, 4 지출). 진지는 그 칸을 차지한 쪽이 쓴다.</li>
<li>지휘: 위성·데이터링크 네트워크라 거리 제한이 없다. 적 재머 반경 안 부대와, 지휘소가 하나도 없거나 지휘소 피격 직후(예비 지휘소가 인계하는 1턴)엔 수도 ${HQ_R}칸 밖 지상군이 지휘 이탈: 이동한 턴엔 공격·작업 불가. 지휘소 피격 시 지지도 −3.</li>
<li>영토 표시는 보기용이다. 아군 지상 부대·도시에 더 가까운 칸을 그쪽 영토로 칠한다. 이동 제한은 없다.</li></ul>
<h3>지형</h3><ul>${MAPK.map(k=>`<li>${MAPS[k].n}: ${MAPS[k].d}</li>`).join('')}
<li>방어 배수: ${Object.values(T).filter(t=>t.c<99).map(t=>`${t.n} ×${t.d}`).join(' · ')}</li>
<li>이동: 숲·언덕·사구·습지·얼음은 2, 산지는 3. 전차는 숲 3. 차량은 산지 진입 불가, 습지 3, 시가지 2. 강·바다는 다리로만 건넌다. 얼어붙은 강은 그대로 건넌다.</li>
<li>숲·시가지 안의 부대는 붙어야 보인다. 언덕·산지에서는 시야가 1칸 늘어난다. 숲·언덕·산지·시가지는 저공 표적을 가린다. 지도에 그려진 길은 장식이고 이동 효과가 없다.</li></ul>
<h3>현대전 요소</h3><ul>
<li>드론 살상지대: 적 기동 부대와 FPV 팀 2칸 안은 드론이 감시한다. 들어서는 칸마다 피격 위험이 있고(1~2 피해, 턴당 최대 ${KZ.cap}), 짙은 지대는 이동 비용 +1, 재보급 절반 실패, 회복 없음. 숲·시가지·참호·진지, 아군 재머(×0.5)·요격드론팀(×0.5)·대공포(×0.7), 악천후, 야간 이동이 위험을 줄인다.</li>
<li>야간 이동: 부대별 전환. 이동력 절반, 드론 피격 위험 ×${KZ.night}, 그 턴 근접 공격 ×0.8.</li>
<li>근접전: 방어 쪽이 먼저 쏜다. 공격 위력 ×${MEL.a}, 반격은 그 1.6배로 계산한다. 포병·드론으로 먼저 약화시키고 들어가야 한다.</li>
<li>요격드론팀: 값싼 요격 드론으로 자폭드론·정찰기를 잡는다. 전투기와 미사일은 못 잡는다.</li>
<li>비행장: 미사일·로켓·폭격에 맞으면 활주로가 파손돼 1~2턴 동안 전투기·대형기가 못 뜨고 정비도 멈춘다. 헬기·무인기는 뜬다. 공병이 바로 복구할 수 있다. 엄체호(${HAS_C} 지출, 최대 ${HAS_MAX}단계)와 분산 배치가 세워 둔 항공기를 지킨다.</li>
<li>GPS 교란: 표적이 상대 재머 3칸 안이면 폭격·정밀로켓 ×0.6, 순항미사일·자폭드론 ×0.75, 탄도미사일 ×0.85. 재머를 먼저 치거나 다른 무기를 쓴다.</li>
<li>기뢰: 잠수함·호위함이 깐다. 밟은 배는 4 피해. 호위함은 2칸 안 기뢰를 찾아 치운다. 항구 3칸 안 적 기뢰 하나마다 원유 수입 -25%(최대 -75%).</li>
<li>침투 드론 작전: 생산 창의 동원·기타에서 ${COV.c}에 주문. ${COV.t}턴 뒤 후방 비행장·정유 전력·방공망 중 고른 곳을 드론 ${COV.n}대로 기습한다. 요격드론팀·대공포·엄체호가 막는다.</li>
<li>날씨: 맑음, 비(드론 ×${WX.rain.dr}), 안개(드론 ×${WX.fog.dr}, 시야 -1), 폭풍(드론 ×${WX.storm.dr}, 폭격 ×${WX.storm.st}, 시야 -1, 헬기·무인기 이륙 불가, 차량 이동 -1). 다음 턴 예보가 보인다. 맵마다 확률이 다르다.</li></ul>
<h3>경제·자원</h3><ul>
<li>자금: 매 턴 기본 8 + 도시 산업×2×도시 기능 + 수도 4. 전력이 모자라면 최대 40% 감소. 유지비는 부대 가격의 3%.</li>
<li>공장: 지상 장비는 지상장비 공장, 항공기는 항공기 공장(+비행장), 함정은 조선소(+항구), 탄약·자폭드론은 탄약 공장에서만 만든다. 보병·대전차팀·FPV팀·특수부대·공수·해병은 도시에서 징집한다. 공장은 라인 수만큼 동시에 만들고, 파괴되면 주문이 다른 공장으로 넘어가거나 50% 환불로 취소된다.</li>
<li>탄약 생산 시간: 포탄·드론·단거리 대공탄 1턴, 유도로켓·공대지·공대공·대함·어뢰 2턴, 지대공·탄도·순항미사일 3턴, 요격미사일 4턴. 탄약 공장 1곳은 라인 3개.</li>
<li>탄약: 포탄·로켓·미사일·어뢰·드론·요격드론은 국가 재고에서 나온다. 처음 재고만 주어지고 쓰면 탄약 공장에서 사야 한다. 부대는 보급 범위(도시 3칸·보급 트럭 2칸·보급기지 3칸)에서, 함정은 항구에서, 항공기는 비행장 정비 때 재고에서 탄을 채운다. 재고가 없으면 빈 채로 싸운다.</li>
<li>유류: 정유소가 매 턴 8을 만든다(전력·피해에 비례). 항공기는 출격 때, 차량·함정은 이동할 때, 공중에 머물면 매 턴 절반, 화력발전소는 매 턴 1.5를 쓴다. 유류가 없으면 항공기는 이륙 못 하고 차량·함정은 못 움직이고 화력발전소는 멈춘다. 원유 수입은 항구가 있어야 하고 해상 봉쇄(적 수상함 3칸, 아군 수상함 없음)나 전면 제재 때 막힌다. 내륙 맵은 철도 거점으로 들어오고, 거점이 60% 넘게 부서지거나 적 기동 부대가 2칸 안에 오면 막힌다.</li>
<li>전력: 화력발전소 8, 원자력발전소 14. 공장·정유소·도시가 전력을 쓴다. 발전소와 공장은 변전소 ${SUB_R}칸 안이어야 송전된다. 공급이 수요보다 적으면 생산이 느려지고 수입이 줄며, 80% 미만이면 정전 피해로 지지도가 떨어진다.</li>
<li>건설: 공병이 인접 칸에 비행장·보급기지·공장·탄약 공장·정유소·발전소·변전소를 짓는다(자기 영역만). 시설은 옮길 수 없고 새로 짓기만 한다. 공병은 시설을 복구한다(4 지출, +4).</li>
<li>시설은 항상 적에게 보인다. 미사일·로켓·폭격·특수부대로 칠 수 있고(원거리 타격 피해 ×${FACD}), 적 기동 부대가 들어오면 장악된다.</li></ul>
<h3>정치</h3><ul>
<li>국내 지지도: 유인 부대 손실, 도시 상실, 민간 피해, 적자, 정전, 장기전(10턴 이후)으로 떨어진다. 45 미만이면 정치적 압박으로 방어 AI가 공세로 바뀐다. 40 미만 수입 -15%, 25 미만 수입 -30%·생산 -25%. 0이면 정부 붕괴.</li>
<li>병력: 보병·대전차팀·전차 등 부대를 만들 때 병력을 쓴다. 자기 도시 인구에서 매 턴 생긴다(점령 도시는 30%). 동원 단계: 평시 ×1, 부분 동원 ×2.2(지지도 -0.4/턴, 수입 -5%), 총동원 ×4(지지도 -1.2/턴, 수입 -15%).</li>
<li>해외 원조: 국제 여론 55 이상이면 매 턴 자금, 65 이상이면 3턴마다 부족한 탄약, 80 이상이면 5턴마다 장비가 온다. 시간이 갈수록 줄어든다(원조 피로).</li>
<li>국제 여론: 민간 피해, 적 도시 점령 유지, 민간 기반시설(발전소·변전소·정유소) 타격, 사이버 작전 발각으로 떨어진다. 원자력발전소 타격은 크게 떨어지고, 파괴하면 방사능 누출로 -25. 60 미만부터 수입 물가가 오른다(40 → ×1.4, 20 → ×1.8). 40 미만 제재(첨단 장비·요격·순항미사일 구매 금지), 20 미만 전면 제재(원유 금수).</li>
<li>민간인: 도시·마을 칸의 표적을 치면 민간 피해가 난다. 도시 기능이 떨어지고 공격한 쪽 국제 여론, 피해 쪽 지지도가 떨어진다.</li></ul>
<h3>부대·시설</h3><p class="rleg">${['M','F','D','E','S','N'].map(r=>`<span>${iconSvg({M:'arm',F:'spg',D:'sam',E:'rdr',S:'sup',N:'ddg'}[r],'B',38)}${ROLE[r].n}</span>`).join('')}<span>${iconSvg('ftrH','B',38)}항공</span><span>${iconSvg('fG','B',38)}시설</span></p><p>지도에서는 입체 모형으로 서 있다. 받침 바깥 테는 진영, 안쪽 테 색은 병과다. 표시 메뉴에서 입체 모형을 끄거나 지도를 멀리 보면 위 기호로 바뀐다. 지도를 확대하거나 부대를 고르면 이름이 붙는다. 비행장의 숫자는 세워 둔 항공기 수다.</p><div class="scroll"><table><thead><tr><th>이름</th><th>공</th><th>방</th><th>이동</th><th>HP</th><th>가격</th><th>생산</th><th>탄약</th><th>유류</th><th>특징</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

/* ---------- menu ---------- */
/* 난이도는 AI 이름을 몰라도 고를 수 있게 한 묶음이다. 벤치마크 목록에는 넣지 않는다 */
const LV={lvE:['쉬움','직접 명령 없이 참모에게만 맡기고, 가끔 명령을 놓친다. 규칙을 익힐 때.'],lvM:['보통','방공망부터 치고 한 축에 힘을 모은다.'],lvH:['어려움','가장 강한 AI. 기반시설과 미사일 포대부터 노린다.']};
let mLv='lvM',mMe='B',newArm=0;
Object.assign(AGENTS,{lvE:{n:'쉬움',plan:planEasy(s=>staffPlan(s,'M'),.1)},lvM:{n:'보통',plan:cmdPlan('tC')},lvH:{n:'어려움',plan:cmdPlan('tP')}});
function openMenu(){
  $('menu').hidden=false;const live=mode!=='menu'&&state&&!state.over,d=live&&mode==='play'?null:saved();
  $('mResume').hidden=!(live&&mode==='watch');
  const c=$('mCont');c.hidden=!(live&&mode==='play')&&!d;
  if(!c.hidden){const x=d||{map:state.map,seed:state.seed,turn:state.turn,ctl,n:hum?hum.e.items.length:0},ai=x.ctl.B==='human'?x.ctl.R:x.ctl.B;$('mContT').textContent=`${MAPS[x.map].n} ${x.seed}번 · ${x.turn}턴 · 상대 ${AN(ai)}${x.n?` · 명령 ${x.n}건 입력함`:''}`}
  armNew(0);
}
/* 진행 중인 판이 있으면 한 번 더 눌러야 새로 시작한다 */
function armNew(v){newArm=v;$('mPlay').textContent=v?'진행 중인 판을 지우고 시작':'전투 시작';$('mPlay').classList.toggle('warn',!!v)}
const playing=()=>{const d=mode==='play'&&!state.over?{turn:state.turn,n:hum?hum.e.items.length:1}:saved();return!!d&&(d.turn>1||d.n>0||!!d.plan?.go)};
function resume(){
  if(mode==='play'&&!state.over){$('menu').hidden=true;return}
  const d=saved();if(!d){openMenu();return}
  startGame('play',d.ctl.B,d.ctl.R,d.seed,d.map,d);
}
let mSd=4127,mKd='coast',thT=0;
function startGame(m,b,r,seed,map='coast',sv=null){
  $('menu').hidden=true;sheet(0);mode=m;ctl={B:b,R:r};if(m==='watch'&&tutI>=0)tutEnd();
  document.querySelectorAll('.tabs button[data-tab]').forEach(x=>x.classList.toggle('on',x.dataset.tab==='ops'));document.querySelectorAll('.pane').forEach(p=>p.hidden=p.id!=='p-ops');
  reset(seed,map,sv);if(m==='watch'){running=false;renderAll()}
}
function initMenu(){
  const opt=(sel,keys,v)=>{sel.innerHTML=keys.map(k=>`<option value="${k}">${esc(AN(k))}</option>`).join('');sel.value=v};
  const ks=Object.keys(AGENTS).filter(k=>!LV[k]);
  try{const p=JSON.parse(localStorage.getItem('wg5-lv')||'{}');if(LV[p.lv])mLv=p.lv;if(p.me==='R')mMe='R'}catch(e){}
  opt($('mOpp'),ks,'');$('mOpp').insertAdjacentHTML('afterbegin','<option value="">난이도로 정함</option>');$('mOpp').value='';
  $('mLv').innerHTML=Object.keys(LV).map(k=>`<button data-lv="${k}">${LV[k][0]}</button>`).join('');opt($('mB'),ks,'ruleD');opt($('mR'),ks,'ruleA');
  /* 맵 고르기: 실제로 하게 될 맵을 작은 그림으로 보여준다 */
  $('mMaps').innerHTML=MAPK.map(k=>`<button class="mp" data-m="${k}" title="${esc(MAPS[k].d)}"><canvas width="197" height="151"></canvas><b>${MAPS[k].n}</b><small>${MAPS[k].sea?'바다 있음':'내륙'}</small></button>`).join('');
  /* 고른 맵을 크게 보여준다 */
  let hT=0;const hero=()=>{clearTimeout(hT);hT=setTimeout(()=>paintMap($('mHero'),{seed:mSd,map:mKd,...genMap(mSd,mKd)},innerWidth<700?.7:.9,1),30)};
  const pick=()=>{setTimeout(()=>setup());document.querySelectorAll('.mp').forEach(b=>b.classList.toggle('on',b.dataset.m===mKd));hero();$('mDesc').textContent=`${MAPS[mKd].n}: ${MAPS[mKd].d}${MAPS[mKd].sea?'':' 해군 대신 지상 부대, 항구 대신 철도 거점이 나온다.'}`};
  const thumbs=()=>{const id=++thT,sd=mSd,ks=[...MAPK];const go=()=>{if(id!==thT||!ks.length)return;const k=ks.shift(),c=document.querySelector(`.mp[data-m="${k}"] canvas`);paintMap(c,{seed:sd,map:k,...genMap(sd,k)},.26,1);setTimeout(go,10)};setTimeout(go,120)};
  const setSd=v=>{mSd=Math.max(1,Math.min(99999,Math.floor(v)||1));$('mSeed').value=mSd;hero();thumbs()};
  $('mMaps').onclick=ev=>{const b=ev.target.closest('.mp');if(b){mKd=b.dataset.m;pick()}};
  $('mSeed').onchange=()=>setSd(+$('mSeed').value);$('mDice').onclick=()=>setSd(1+Math.random()*99999);$('mRnd').onclick=()=>{mKd=MAPK[Math.random()*MAPK.length|0];pick();setSd(1+Math.random()*99999)};
  pick();setSd(mSd);
  const setup=()=>{const o=$('mOpp').value;
    document.querySelectorAll('#mLv button').forEach(b=>b.setAttribute('aria-pressed',!o&&b.dataset.lv===mLv));document.querySelectorAll('#mMe button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.me===mMe));
    $('mLvD').textContent=o?AGENTS[o].d:LV[mLv][1];$('mSum').textContent=`${MAPS[mKd].n} · ${SN[mMe]} · 상대 ${AN(o||mLv)}`;
    try{localStorage.setItem('wg5-lv',JSON.stringify({lv:mLv,me:mMe}))}catch(e){}};
  $('mLv').onclick=ev=>{const b=ev.target.closest('[data-lv]');if(b){mLv=b.dataset.lv;$('mOpp').value='';setup()}};
  $('mMe').onclick=ev=>{const b=ev.target.closest('[data-me]');if(b){mMe=b.dataset.me;setup()}};
  $('mOpp').onchange=setup;$('mCont').onclick=resume;
  $('mPlay').onclick=()=>{if(playing()&&!newArm){armNew(1);return}const me=mMe,o=$('mOpp').value||mLv;startGame('play',me==='B'?'human':o,me==='R'?'human':o,mSd,mKd);let seen=1;try{seen=localStorage.getItem('wg5-tut')}catch(e){}if(!seen)setTimeout(tutStart,350)};
  $('mWatch').onclick=()=>startGame('watch',$('mB').value,$('mR').value,mSd,mKd);
  $('mRules').onclick=()=>{renderRules();$('rules').hidden=false};
  $('mTut').onclick=()=>{if(playing()&&$('mTut').dataset.arm!=='1'){$('mTut').dataset.arm=1;$('mTut').textContent='진행 중인 판을 지우고 튜토리얼 시작';return}$('mTut').dataset.arm='';$('mTut').textContent='튜토리얼 (첫 판 안내)';startGame('play','human','lvE',4127);setTimeout(tutStart,350)};
  $('mResume').onclick=()=>{$('menu').hidden=true};
  openMenu();
}

/* ---------- tutorial ---------- */
const TUT=[
  {t:'목표',b:'적 수도를 점령하거나, 거점의 65%를 3턴 연속 지키거나, 적 지상군을 전멸시키거나, 적 지지도를 0으로 만들면 승리. 25턴이 지나면 승점으로 판정한다. 맨 위 띠가 거점 점유율이다. 양측이 몰래 명령을 입력하고, 둘 다 확정하면 동시에 결과가 나온다.'},
  {sel:'#res',t:'자원',b:'자금으로 생산, 유류는 이동·출격에 소모, 전력은 공장 가동률. 지지도가 0이 되면 패배. 병력은 인구에서 나오고 동원으로 늘린다. 국제 여론이 떨어지면 수입가가 오르고, 높으면 해외 원조가 들어온다.'},
  {sel:'#map',t:'지도',b:'색칠된 영역이 영토. 도시는 돈·병력을 만들고, 공장·정유소·발전소는 따로 표시된다. 솟아오른 칸은 언덕과 산지다. 언덕에 서면 방어가 1.5배, 시야가 1칸 늘어난다. 두 손가락이나 휠로 확대하고 끌어서 움직인다. "표시"에서 부대를 입체 모형이나 기호로 바꾼다.'},
  {sel:'#map',t:'부대 선택',b:'이름표에 부대 이름과 체력이 나온다. 파랑이 청군, 빨강이 홍군이고 물음표는 정체를 모르는 적이다. 아군 부대를 하나 누른다. 보병·전차 같은 지상군부터 시작하면 쉽다.',w:'부대를 선택하면 다음으로 넘어간다',ok:()=>hum&&hum.sel},
  {sel:'#ucard',t:'부대 카드',b:'체력·탄약·연료·방어 배수가 나온다. 아래 버튼으로 공격·사격·공병 작업(진지·지뢰·건설)을 고른다. 지도에 밝게 표시된 칸이 이동 가능 범위.'},
  {sel:'#map',t:'이동·공격',b:'표시된 칸을 누르면 이동 명령, 적을 누르면 공격 명령이 들어간다. 명령 중에는 화살표와 예상 피해만 보인다. 발견·피해·점령은 확정한 뒤 양쪽이 함께 움직이면서 정해진다.',w:'명령을 하나 내리면 다음으로 넘어간다',ok:()=>hum&&hum.e.items.length>0},
  {sel:'#map',t:'적 공격 범위',b:'아군을 누르면 지금 보이는 적에게 그 부대가 맞을 수 있는 칸이 붉게 나온다. 흰 칸은 안전하고, 진한 붉은 칸은 격파될 위험이 크다. 적을 누르면 그 적이 치는 범위가 나온다. 안 보이는 적은 표시되지 않는다.'},
  {sel:'#stf',t:'직접 명령과 참모',b:`한 턴에 직접 명령할 수 있는 부대는 ${CMDN}개다. 명령한 부대는 이름표가 금색으로 바뀐다. 나머지는 참모가 움직인다. 여기서 공격·균형·수비 방침을 고른다. 지도의 옅은 점선이 참모 계획이다. 움직이기 싫은 부대는 부대 카드에서 "대기"를 누른다. "다음 부대"는 직접 명령할 만한 부대를 골라 준다.`},
  {sel:'#prodBtn',t:'생산 (P)',b:'유닛·탄약·시설을 산다. 탄약은 종류별로 생산 시간이 1~4턴 걸린다. 유닛은 병력도 소모한다. "동원·기타" 탭에서 부분·총동원을 선포하면 병력이 빨리 늘지만 지지도와 경제가 깎인다.'},
  {sel:'aside .tabs',t:'정보 패널',b:'작전: 턴 결과 기록. 경제: 수입·유지비·탄약 재고. 부대: 전체 부대 목록. 전적: 지난 경기.'},
  {sel:'#endt',t:'명령 확정 (Enter)',b:'확정하면 양측 명령이 동시에 실행된다. 연출은 상단에서 속도를 바꾸거나 건너뛴다(S). 끝난 뒤 "↺ 다시 보기"(R)로 지난 턴을 다시 재생할 수 있다.'},
  {t:'요령',b:'지휘소는 두 곳 이상 유지한다. 모두 잃으면 다시 확보할 때까지 지휘가 마비된다. 지대공은 전선 뒤에 둔다. 장사정 타격은 움직이는 표적에 무인기·특수부대 실시간 감시가 없으면 빗나간다. 민간 피해는 국제 여론을 깎는다. 공병으로 진지를 쌓으면 방어가 크게 오른다.'},
];
let tutI=-1,tutTm=0;
function tutStart(){tutI=0;$('tut').hidden=false;tutShow();clearInterval(tutTm);tutTm=setInterval(tutTick,300)}
function tutEnd(){tutI=-1;$('tut').hidden=true;$('tutHi').hidden=true;clearInterval(tutTm);try{localStorage.setItem('wg5-tut','1')}catch(e){}}
function tutPlace(){
  const st=TUT[tutI];if(!st)return;const c=$('tut'),hi=$('tutHi'),el=st.sel&&document.querySelector(st.sel);
  const vis=el&&!el.hidden&&el.offsetParent!==null;
  if(!vis){hi.hidden=true;c.style.left=Math.max(12,(innerWidth-c.offsetWidth)/2)+'px';c.style.top=Math.max(12,(innerHeight-c.offsetHeight)/2)+'px';return}
  const r=el.getBoundingClientRect();hi.hidden=false;
  Object.assign(hi.style,{left:r.left-4+'px',top:r.top-4+'px',width:r.width+8+'px',height:r.height+8+'px'});
  const cw=c.offsetWidth,ch=c.offsetHeight;let x,y;
  if(r.bottom+ch+16<innerHeight){y=r.bottom+12;x=r.left}
  else if(r.top-ch-16>0){y=r.top-ch-12;x=r.left}
  else{x=r.right-cw-16;y=r.bottom-ch-16}
  c.style.left=Math.min(Math.max(12,x),innerWidth-cw-12)+'px';c.style.top=Math.min(Math.max(12,y),innerHeight-ch-12)+'px';
}
function tutShow(){
  const st=TUT[tutI];$('tutN').textContent=`${tutI+1} / ${TUT.length}`;$('tutT').textContent=st.t;$('tutB').textContent=st.b;
  $('tutW').hidden=!st.w;$('tutW').textContent=st.w?'▶ '+st.w:'';
  $('tutPrev').disabled=tutI===0;$('tutNext').textContent=tutI===TUT.length-1?'끝':st.ok?'건너뛰기':'다음';
  tutPlace();
}
function tutTick(){if(tutI<0)return;const st=TUT[tutI];if(st.ok&&st.ok()){tutI++;if(tutI>=TUT.length)return tutEnd();tutShow()}else tutPlace()}
$('tutNext').onclick=()=>{if(++tutI>=TUT.length)return tutEnd();tutShow()};
$('tutPrev').onclick=()=>{if(tutI>0){tutI--;tutShow()}};
$('tutSkip').onclick=()=>tutEnd();
addEventListener('resize',()=>{applyV();if(tutI>=0)tutPlace()});

/* ---------- events ---------- */
$('map').addEventListener('click',ev=>{if(moved){moved=0;return}if(replaying)return;const p=ev.target.closest('[data-i]');if(p)onHex(+p.dataset.i)});
/* 지형 말풍선은 마우스로 한 칸에 잠시 머물 때만. 손가락으로 누를 때는 화면을 가리므로 띄우지 않는다 */
let tipI=-1,tipTm=0;const tipOff=()=>{clearTimeout(tipTm);tipI=-1;$('tip').hidden=true};
$('map').addEventListener('pointermove',ev=>{if(ev.pointerType!=='mouse'||ev.buttons)return tipOff();const p=ev.target.closest('[data-i]'),i=p?+p.dataset.i:-1;if(i===tipI)return;tipOff();if(i<0)return;tipI=i;const at={clientX:ev.clientX,clientY:ev.clientY};tipTm=setTimeout(()=>{if(state&&tipI===i)hexTip(i,at)},450)});
$('map').addEventListener('pointerdown',tipOff);
$('map').addEventListener('wheel',ev=>{ev.preventDefault();zoomAt(Math.exp(-ev.deltaY*(ev.ctrlKey?.01:.0016)),ev.clientX,ev.clientY)},{passive:false});
$('map').addEventListener('pointerdown',ev=>{if(Date.now()-newsAt>700)$('news').hidden=true;PT.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});moved=0;drag={x:ev.clientX,y:ev.clientY,vx:VW.x,vy:VW.y}});
addEventListener('pointermove',ev=>{
  if(!PT.has(ev.pointerId))return;const o=PT.get(ev.pointerId);
  if(PT.size===2){const[a,b]=[...PT.values()],d0=Math.hypot(a.x-b.x,a.y-b.y);o.x=ev.clientX;o.y=ev.clientY;const d1=Math.hypot(a.x-b.x,a.y-b.y);moved=1;if(d0>0)zoomAt(d1/d0,(a.x+b.x)/2,(a.y+b.y)/2);drag=null;return}
  if(ev.pointerType==='mouse'&&!ev.buttons){PT.delete(ev.pointerId);drag=null;return}
  o.x=ev.clientX;o.y=ev.clientY;if(!drag)return;const dx=ev.clientX-drag.x,dy=ev.clientY-drag.y;if(!moved&&Math.hypot(dx,dy)<6)return;moved=1;const e=fitS()*VW.k;VW.x=drag.vx-dx/e;VW.y=drag.vy-dy/e;applyV()});
for(const e of['pointerup','pointercancel'])addEventListener(e,ev=>{PT.delete(ev.pointerId);drag=null});
$('zIn').onclick=()=>zoomAt(1.5);$('zOut').onclick=()=>zoomAt(1/1.5);$('zFit').onclick=()=>{VW.k=1;applyV()};
$('map').addEventListener('pointerleave',tipOff);
$('go').onclick=()=>{if(running){running=false;renderHud();return}if(state.over)return;running=true;renderHud();loop()};
$('step').onclick=()=>stepOnce();
$('skip').onclick=()=>{if(showing)skip=true};
$('replay').onclick=()=>replay();
$('spd').onchange=ev=>{speed=ev.target.value;savePref();renderAll()};
$('vw').onchange=ev=>{view=ev.target.value;savePref();renderAll()};
$('stf').addEventListener('click',ev=>{const b=ev.target.closest('[data-st]');if(b)setStaff({st:b.dataset.st})});$('sfB').onchange=ev=>setStaff({buy:ev.target.checked});$('sfS').onchange=ev=>setStaff({show:ev.target.checked});
$('undo').onclick=()=>undoLast();$('next').onclick=()=>nextUnit();
$('endt').onclick=()=>{if(!replaying)endHuman()};
$('prodBtn').onclick=()=>openProd();
$('prodX').onclick=()=>closeProd();
$('prodTabs').addEventListener('click',ev=>{const b=ev.target.closest('[data-pt]');if(b){prodTab=b.dataset.pt;renderProd()}});
$('prodList').addEventListener('click',ev=>{const b=ev.target.closest('[data-b]');if(b&&!b.disabled)humBuy(b.dataset.b)});
$('menuBtn').onclick=()=>openMenu();
$('sheetX').onclick=()=>sheet(0);
$('news').onclick=()=>{$('news').hidden=true;const b=document.querySelector('aside .tabs [data-tab=ops]');if(small()?!document.body.classList.contains('sheet')||!b.classList.contains('on'):1)b.click()};
document.addEventListener('pointerdown',ev=>{for(const l of[$('layers'),$('stf')])if(l.open&&!l.contains(ev.target))l.open=false});
$('rulesX').onclick=()=>{$('rules').hidden=true};
$('b1').onclick=()=>reset(state.seed);
$('b2').onclick=()=>reset(1+Math.floor(Math.random()*99999),state.map);
$('b3').onclick=()=>openMenu();
$('clr').onclick=()=>{if(!clrArm){clrArm=1;$('clr').textContent='한 번 더 누르면 삭제';setTimeout(()=>{clrArm=0;$('clr').textContent='전적 지우기'},3000);return}clrArm=0;hist=[];saveHist();renderHist();$('clr').textContent='전적 지우기'};
document.querySelector('aside .tabs').addEventListener('click',ev=>{const b=ev.target.closest('[data-tab]');if(!b)return;if(small()){const open=document.body.classList.contains('sheet');sheet(!(open&&b.classList.contains('on')))}document.querySelectorAll('aside .tabs button').forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll('.pane').forEach(p=>p.hidden=p.id!=='p-'+b.dataset.tab);if(b.dataset.tab==='hist')renderHist();renderAll()});
$('ros').addEventListener('click',ev=>{const li=ev.target.closest('[data-u]');if(!li)return;const u=byId(li.dataset.u);if(!u||u.hp<=0)return;if(hum&&u.s===hum.s){hum.sel=u.id;hum.mode=null}else insp=u.id;renderAll();showUnit(u)});
$('ucard').addEventListener('click',ev=>hum?order(()=>cardAct(ev)):cardAct(ev));
function cardAct(ev){
  if(ev.target.closest('[data-x]')){if(hum&&hum.foe){hum.foe=null;renderAll();return}if(hum){hum.sel=null;hum.mode=null}insp=null;renderAll();return}
  {const q=ev.target.closest('[data-s]');if(q){if(hum){hum.sel=q.dataset.s;hum.mode=null}else insp=q.dataset.s;renderAll();return}}
  if(!hum||replaying)return;const u=byId(hum.sel);if(!u)return;
  const c=ev.target.closest('[data-c]'),l=ev.target.closest('[data-l]'),a=ev.target.closest('[data-a]');
  if(c&&c.dataset.c==='hold'){if(REC[u.id]?.hold)delete REC[u.id];else if(!REC[u.id])REC[u.id]={hold:1};renderAll();return}
  if((c||l||a&&a.dataset.a==='has')&&!canCmd(u))return;
  if(c&&c.dataset.c==='em'){const r={u:u.id,k:u.k,why:''};setEm(u,!u.em,r);hum.e.items.push(r);renderAll()}
  else if(c&&(c.dataset.c==='ni'||c.dataset.c==='dis')){const r={u:u.id,k:u.k,why:''};if(c.dataset.c==='ni')setNi(u,!u.ni,r);else setDis(u,!u.dis,r);hum.e.items.push(r);renderAll()}
  else if(a&&a.dataset.a==='has'){const r=engDo(u,'has',u.i);doAct({u:u.id,k:u.k,act:r.txt,err:r.err,why:''})}
  else if(c&&c.dataset.c==='rtb'){const m=moveA(u,abase(u.s,u.i));doAct({u:u.id,k:u.k,mv:`${lab(m.from)}→${lab(m.to)}`,shots:m.shots,note:m.note,why:'기지 귀환'})}
  else if(c&&c.dataset.c==='port'){const h=homePort(u);if(h<0||u.mv)return;const m=moveG(u,h,reach(u));doAct({u:u.id,k:u.k,mv:`${lab(m.from)}→${lab(m.to)}`,note:m.note,why:'입항'})}
  else if(l){const r=setLoadout(u,loOf(u)[l.dataset.l]);hum.e.items.push({u:u.id,k:u.k,act:r.txt,err:r.err,why:''});renderAll()}
  else if(a){hum.mode=hum.mode===a.dataset.a?null:a.dataset.a;renderAll()}
}
for(const[id,f]of[['lyTerr',v=>lyTerr=v],['lyRng',v=>lyRng=v],['lyLbl',v=>lyLbl=v],['lySnd',v=>sndOn=v],['lyKz',v=>lyKz=v],['lyMdl',v=>lyMdl=v],['lyThr',v=>lyThr=v],['lyNm',v=>lyNm=v]]){$(id).onchange=ev=>{f(ev.target.checked);savePref();renderAll()}}
$('lyTerr').checked=lyTerr;$('lyRng').checked=lyRng;$('lyLbl').checked=lyLbl;$('lySnd').checked=sndOn;$('lyKz').checked=lyKz;$('lyMdl').checked=lyMdl;$('lyThr').checked=lyThr;$('lyNm').checked=lyNm;
document.addEventListener('keydown',ev=>{
  if(ev.target.matches('input,select,textarea'))return;
  if(showing&&(ev.key==='s'||ev.key==='S'||ev.key==='ㄴ')){$('skip').click();return}
  if(replaying)return;
  if(ev.key==='r'||ev.key==='R'||ev.key==='ㄱ'){$('replay').click();return}
  if(ev.key==='Escape'){if(!$('prod').hidden)closeProd();else if(!$('rules').hidden)$('rules').hidden=true;else if(hum){if(hum.foe)hum.foe=null;else{hum.sel=null;hum.mode=null}renderAll()}else{insp=null;renderAll()}}
  else if((ev.key==='z'||ev.key==='Z'||ev.key==='ㅋ')&&hum){ev.preventDefault();undoLast()}
  else if((ev.key==='n'||ev.key==='N'||ev.key==='ㅜ')&&hum&&!ev.ctrlKey&&!ev.metaKey&&$('prod').hidden)nextUnit();
  else if(ev.key==='Enter'&&hum&&$('prod').hidden){ev.preventDefault();endHuman()}
  else if((ev.key==='p'||ev.key==='P'||ev.key==='ㅔ')&&hum){$('prod').hidden?openProd():closeProd()}
  else if(ev.key==='+'||ev.key==='=')zoomAt(1.3);else if(ev.key==='-')zoomAt(1/1.3);else if(ev.key==='0'){VW.k=1;applyV()}
  else if(ev.key===' '&&mode==='watch'){ev.preventDefault();$('go').click()}
});

state=newGame(4127);updateSeen();initEco();drawTerrain();applyV();renderAll();renderStaff();
initMenu();
