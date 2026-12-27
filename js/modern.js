/* ---------- 현대전 요소 ----------
   날씨, 드론 살상지대, 야간 이동, 요격 드론, 비행장 타격, GPS 교란, 기뢰, 침투 드론.
   엔진(engine.js)이 부르는 규칙과 AI 판단을 여기에 모은다. */

/* 1. 날씨: 번호와 턴으로 정해진다. 다음 턴 예보까지는 양측이 안다.
   dr 드론 효율, st 항공 폭격 위력, v 시야 감소, gnd 소형기 이륙 불가·차량 감속 */
const WX={clear:{n:'맑음',dr:1,st:1,v:0},rain:{n:'비',dr:.6,st:.9,v:0},fog:{n:'안개',dr:.45,st:.85,v:1},storm:{n:'폭풍우',dr:.15,st:.7,v:1,gnd:1}};
const WXK=['clear','rain','fog','storm'];
const WXN={desert:{rain:'강풍',fog:'먼지 안개',storm:'모래폭풍'},snow:{rain:'눈',fog:'얼음 안개',storm:'눈보라'},alpine:{fog:'산안개',storm:'산악 폭풍'}};
const WXP={temperate:[.5,.24,.16,.1],steppe:[.6,.2,.1,.1],alpine:[.42,.22,.22,.14],desert:[.68,.14,.06,.12],snow:[.4,.3,.12,.18],wet:[.38,.32,.2,.1]};
function wxAt(seed,map,turn){
  if(turn<=1)return'clear';
  let r=mkRng(Math.imul(seed+77,48271)^Math.imul(turn,69621)^MAPK.indexOf(map)*911)();
  const p=WXP[MAPS[map].look]||WXP.temperate;for(let k=0;k<4;k++){if(r<p[k])return WXK[k];r-=p[k]}return'clear';
}
let WXC='',WXV=null;
const wxKey=(d=0)=>wxAt(state.seed,state.map||'coast',state.turn+d);
const wx=()=>{const k=state.seed+(state.map||'')+state.turn;if(k!==WXC){WXC=k;WXV=WX[wxKey()]}return WXV};
const wxName=(d=0)=>{const k=wxKey(d);return(WXN[MAPS[state.map||'coast'].look]||{})[k]||WX[k].n};
const SMALL=new Set(['lm','hel','uav']); // 악천후에 못 뜨는 기체

/* 2. 드론 살상지대: 적 기동 부대는 2칸(20km), FPV 팀은 2칸을 드론으로 감시·타격한다.
   지대 안에서는 이동이 느려지고 칸마다 피격 위험, 보급·회복이 막힌다. 엄폐·재밍·요격 드론·대공포·악천후·야간이 줄인다 */
const KZ={p:.32,slow:.8,max:.6,cap:4,night:.35};
const KZT={f:.6,u:.5,c:.5,m:.7,v:.8,h:.9};
function kzCalc(s,es){
  const L=new Float32Array(N),f=wx().dr;
  for(const e of es){
    if(e.cr||e.hp<=0)continue;const k=e.k,w=k==='fpv'?(e._r||mg(e,'dr')>0?1:0):MAN.has(k)&&k!=='eng'?.5:0;if(!w)continue;
    const q=w*(e.hp?str(e):1);for(const h of within(e.i,2))L[h]+=k==='fpv'||dist(h,e.i)<=1?q:q*.6;
  }
  const own=alive(s),it=own.filter(u=>u.k==='itc'&&mg(u,'iq')>0),sh=own.filter(u=>u.k==='shd'&&mg(u,'sr')>0),o=foe(s);
  for(let h=0;h<N;h++)if(L[h]>0){
    let v=Math.min(2.5,L[h])*f*(KZT[state.m[h]]||1);
    if(jamAt(o,h))v*=.5;if(it.some(u=>dist(u.i,h)<=2))v*=.5;if(sh.some(u=>dist(u.i,h)<=1))v*=.7;L[h]=v;
  }
  return L;
}
const kzTrue=memo(s=>kzCalc(s,alive(foe(s)))),kzSeen=memo(s=>kzCalc(s,visE(s).filter(e=>!isA(e)))); // 계획은 보이는 적만으로
const kzP=(L,u)=>Math.min(KZ.max,KZ.p*L)*(u&&u.ni?KZ.night:1)*(u&&u.k==='sof'?.3:1);
function kzHit(u,k=1){
  if(u.hp<=0||(u.kzd||0)>=KZ.cap)return'';const L=kzTrue(u.s)[u.i];if(L<=0||rnd()>=kzP(L,u)*k)return'';
  const d=Math.min(KZ.cap-(u.kzd||0),(VEH.has(u.k)||u.k==='arm'?2:1+(rnd()<.5?1:0))+(u.k==='sup'||u.k==='mnt'?1:0));
  u.kzd=(u.kzd||0)+d;u.hp=Math.max(0,u.hp-d);bump();
  state.ev[u.s].push(`턴${state.turn} 아군 ${u.id} @${lab(u.i)} 드론 살상지대에서 ${d} 피해${u.hp<=0?' → 손실':''}`);
  state.ev[foe(u.s)].push(`턴${state.turn} 전선 드론이 적 ${nm(foe(u.s),u)}에 ${d} 피해${u.hp<=0?' → 격파':''}`);
  checkOver();return`드론 피격 ${d}${u.hp<=0?' → 손실':''}`;
}
/* 3. 야간 이동: 이동력 절반, 드론 피격 위험 ×.35, 같은 턴 근접 공격 ×.8 */
const canNi=u=>isG(u)&&U[u.k].mv>0&&!u.mv&&!u.fi&&!u.cr;
/* 이동력 0(비행단·보급기지·건설 현장·공장·발전소)은 어떤 경우에도 움직이지 않는다 */
const mvG=u=>{if(!U[u.k].mv)return 0;const m=Math.max(1,U[u.k].mv-(wx().gnd&&VEH.has(u.k)?1:0));return u.ni?Math.ceil(m/2):m};
function setNi(u,w,r){w=w?1:0;if((u.ni||0)===w)return;if(w&&!canNi(u)){r.err='야간 이동 불가';return}u.ni=w;if(REC)ord(u.id).ni=w;bump();r.act=w?'야간 이동으로 전환':'주간 이동으로 전환'}

/* 4. 요격 드론: 값싼 드론으로 자폭드론·정찰기를 잡는다. 전투기·미사일은 못 잡는다 */
const ICD={lm:.65,uav:.55,hel:.2};
const itcOk=(z,a)=>z.k==='itc'&&ICD[a.k]>0&&mg(z,'iq')>0&&dist(z.i,a.i)<=2&&airSeen(z.s,a);
function itcVsFpv(e){const z=alive(e.s).find(z=>z.k==='itc'&&z.sh>0&&mg(z,'iq')>0&&dist(z.i,e.i)<=2);if(!z)return null;z.sh--;useM(z,'iq');bump();return rnd()<.5*(.4+.6*wx().dr)?z:null}

/* 5. 비행장: 활주로 파손, 엄체호, 분산 배치 */
const HAS_C=8,HAS_MAX=3,ABK=new Set(['msl','cm','strike','rkt','kami']);
const rwShut=u=>{if(!u.ld||SMALL.has(u.k))return 0;const w=wingAt(u.s,u.i);return w?w.rw||0:0};
const shelt=e=>{const w=e.ld&&wingAt(e.s,e.i);return w?(1+.5*(w.hs||0))*(w.dis?1.5:1):1};
function abHit(a,w,d,kind){
  if(!ABK.has(kind)||w.hp<=0)return'';const out=[];
  if(kind!=='kami'&&d>=2){const n=d>=5?3:2;if((w.rw||0)<n){w.rw=n;out.push(`활주로 파손(${n-1}턴 이륙 불가)`)}}
  for(const u of state.units)if(u.hp>0&&u.s===w.s&&u.ld&&u.i===w.i){const k=shelt(u);if(rnd()<.22/k){const x=Math.min(u.hp,2+Math.floor(rnd()*3));u.hp-=x;out.push(`주기 중 ${U[u.k].n} ${x} 피해${u.hp<=0?' → 파괴':''}`)}}
  bump();return out.join(', ');
}
function setDis(w,v,r){v=v?1:0;if((w.dis||0)===v||w.k!=='wing')return;w.dis=v;if(REC)ord(w.id).dis=v;bump();r.act=v?'항공기 분산 배치(피해 감소, 정비 속도 저하)':'항공기 집결 배치'}

/* 6. GPS 교란: 표적이 상대 재머 범위 안이면 위성유도 무기가 빗나간다. 관성·영상 유도를 함께 쓰는 미사일은 덜하다 */
const GPSK={strike:.6,rkt:.6,cm:.75,msl:.85,kami:.75};
function wpnMod(a,e,kind){
  let k=1;const w=wx();
  if(GPSK[kind]&&(kind!=='strike'||isF(a))&&!isN(e)&&jamAt(a.s,e.i))k*=GPSK[kind];
  if(kind==='strike')k*=w.st;
  if(REC&&(kind==='fpv'||kind==='kami'))k*=w.dr; // 계획용 기댓값. 실제로는 fight에서 성패로 판정
  if(kind==='melee'&&a.ni)k*=.8;
  return k;
}

/* 7. 기뢰: 잠수함·호위함이 깔고 호위함이 찾아 치운다. 항구 주변 기뢰는 원유 수입을 줄인다 */
const SMN={ssk:3,ffg:2},isSM=m=>state.m[m.i]==='s';
const portMines=s=>{const p=portOf(s);return p<0?0:state.mines.filter(m=>m.s!==s&&isSM(m)&&dist(m.i,p)<=3).length};
const oilCut=s=>isSea()?Math.max(.25,1-.25*portMines(s)):1;
function smineOpts(u,ty){
  const s=u.s,hs=[u.i,...NB[u.i]].filter(h=>state.m[h]==='s');
  if(ty==='smine')return u.mn>0?hs.filter(h=>!state.mines.some(m=>m.i===h&&(m.s===s||m.kn[s]))&&!state.units.some(x=>x.hp>0&&x.s!==s&&isN(x)&&x.i===h&&sees(s,x))):[];
  if(ty==='sclr'&&u.k==='ffg')return hs.filter(h=>state.mines.some(m=>m.i===h&&(m.s===s||m.kn[s])));
  return[];
}
function navMine(u,notes){
  const mi=state.mines.findIndex(m=>m.i===u.i&&m.s!==u.s);if(mi<0||!isN(u))return false;
  const m=state.mines[mi];state.mines.splice(mi,1);const d=u.k==='usv'?2:4;u.hp=Math.max(0,u.hp-d);bump();
  notes.push(`기뢰 폭발 ${d} 피해${u.hp<=0?' → 침몰':''}`);
  state.ev[m.s].push(`턴${state.turn} 아군 기뢰 @${lab(u.i)} 폭발: 적 ${nm(m.s,u)}에 ${d} 피해${u.hp<=0?' → 침몰':''}`);
  state.ev[u.s].push(`턴${state.turn} 아군 ${u.id} @${lab(u.i)} 적 기뢰에 ${d} 피해${u.hp<=0?' → 침몰':''}`);
  checkOver();return true;
}

/* 8. 침투 드론 작전: 미리 숨겨 들여보낸 드론으로 후방을 기습. 3턴 준비, 6턴에 한 번 */
const COV={c:26,t:3,cd:6,n:12,find:.2},COVN={air:'비행장',oil:'정유·전력',ad:'방공망'};
const COVT={oil:new Set(['ref','pwr','sub']),ad:new Set(['sam','abm','rdr'])};
const covLeft=s=>Math.max(0,((state.covU||{})[s]??-99)+COV.cd-state.turn);
function covRun(s,ty){
  const o=foe(s),ec=state.eco[s],eo=state.eco[o];
  if(rnd()<COV.find){state.pev.push({s,pol:`침투 드론 작전(${COVN[ty]}) 사전 적발, 실패`});state.pev.push({s:o,pol:'적 침투 드론을 작전 전에 적발'});return}
  const pool=()=>state.units.filter(u=>u.hp>0&&u.s===o&&!u.cr&&(ty==='air'?u.ld&&!SMALL.has(u.k):COVT[ty].has(u.k)));
  const hit=new Map();let used=0;
  for(let k=0;k<COV.n;k++){
    const c=pool();if(!c.length)break;used++;const e=c[Math.floor(rnd()*c.length)];let p=.42*(.35+.65*wx().dr)/shelt(e);
    if(alive(o).some(z=>z.k==='itc'&&mg(z,'iq')>0&&dist(z.i,e.i)<=2))p*=.5;
    if(alive(o).some(z=>z.k==='shd'&&mg(z,'sr')>0&&dist(z.i,e.i)<=1))p*=.6;
    if(jamAt(s,e.i))p*=.7;
    if(rnd()<p){const d=isFac(e)?2:3;e.hp=Math.max(0,e.hp-d);hit.set(e.id,(hit.get(e.id)||0)+d);bump()}
  }
  const tx=[...hit].map(([id,d])=>{const e=byId(id);return`${id} ${U[e.k].n} ${d} 피해${e.hp<=0?' → 파괴':''}`}).join(', ');
  const n=hit.size;if(n){eo.sup=Math.max(0,eo.sup-3);ec.sup=Math.min(100,ec.sup+3)}
  if(ty==='oil'&&n)ec.intl=Math.max(0,ec.intl-2);
  const t=`침투 드론 기습(${COVN[ty]}): ${used?tx||'전부 저지':'표적 없음'}`;
  state.pev.push({s,pol:t});state.ev[s].push(`턴${state.turn} ${t}`);state.ev[o].push(`턴${state.turn} 적 ${t}`);
  bump();checkOver();
}

/* ---------- AI 판단 ---------- */
const kzCost=(P,u,R,h)=>{const r=R.M.get(h);return r&&r.r?r.r*(P.kz||0)*(1+(10-Math.min(10,u.hp))*.08):0};
/* 짧은 이동이면 밤에 움직여 드론을 피한다 */
function aiNight(u,R,h,atk){if(!AP||!AP.night||atk||h===u.i)return;const r=R.M.get(h);if(r&&r.r>=.06&&r.c<=Math.ceil(mvG(u)/2)&&canNi(u))setNi(u,1,{})}
function aiWing(u,out){
  const P=AP||{},e=state.eco[u.s],thr=visP(u.s).some(x=>['msl','bmb','mlrs'].includes(x.k))||state.turn>1;
  if('dis'in P)setDis(u,P.dis&&thr&&u.pt>1,out);
  if((u.hs||0)<(P.shel||0)&&thr&&e.m>=HAS_C+12&&engCan(u)){const r=engDo(u,'has',u.i);if(!r.err)out.act=(out.act?out.act+' · ':'')+r.txt}
}
function aiMine(u,out,sty){ // 잠수함은 적 항구에, 호위함은 자기 항구 앞에 깔고 치운다
  if(!engCan(u))return false;const s=u.s;
  if(u.k==='ffg'){const c=engOpts(u,'sclr').filter(h=>state.mines.some(m=>m.i===h&&m.s!==s));if(c.length){const r=engDo(u,'sclr',c[0]);if(!r.err){out.act=r.txt;out.why='항로 기뢰 제거';return true}}}
  if(!(u.mn>0)||!AP||!AP.smn)return false;
  const p=u.k==='ssk'?portOf(foe(s)):portOf(s);if(p<0||u.k==='ffg'&&sty==='A')return false;
  const own=state.mines.filter(m=>m.s===s&&isSM(m)&&dist(m.i,p)<=3);if(own.length>=4)return false;
  const hs=engOpts(u,'smine').filter(h=>{const d=dist(h,p);return u.k==='ssk'?d<=3:d>=2&&d<=4&&Math.abs(h%W-MID)<Math.abs(p%W-MID)}).sort((a,b)=>dist(a,p)-dist(b,p));
  if(!hs.length)return false;const r=engDo(u,'smine',hs[0]);if(r.err)return false;out.act=r.txt;out.why=u.k==='ssk'?'적 항구 봉쇄 기뢰':'항구 방어 기뢰';return true;
}
function aiCov(s,P){
  const e=state.eco[s];if(!P.covM||e.m<P.covM||canBuy(s,'cov:air'))return null;
  if(wxKey(1)==='storm'&&rnd()<.5)return null;
  return estF(s)>=2||state.turn<=10?'cov:air':visP(s).some(x=>x.k==='sam'||x.k==='abm')?'cov:ad':'cov:oil';
}
