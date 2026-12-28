/* ---------- 보이는 적의 공격 범위 ----------
   지금 보이는 적만 센다. 마지막 목격 위치나 숨은 적은 넣지 않는다. 적의 남은 탄약·무장·유류·이미 쏜 횟수는
   사람이 알 수 없으므로 부대 종류의 최대치로 본다. 정체 미확인 신호는 화면에 보이는 종류(visP)로 다룬다 */
/* 종류 k인 적이 u를 치는 수단 [공격 종류, 최소 거리, 최대 거리, 움직인 뒤에도 쏘는가]. 못 치면 null. up: u가 떠 있는가 */
function eWpn(k,u,up=air(u)){
  const f=FTR.has(k),sea=isN(u);
  if(up){
    if(k==='sam'||k==='ddg')return['sam',0,LOW.has(u.k)?RG.samLow:RG.sam,1];
    if(k==='shd'||k==='ffg'||k==='itc'&&ICD[u.k]>0)return['aaa',0,2,1];
    return f?['air',0,RG.a2a,1]:null;
  }
  if(u.k==='ssk')return k==='ffg'||k==='ddg'?['asw',0,RG.asw[k],1]:k==='ssk'?['torp',0,RG.torp,1]:null;
  if(f){if(k!=='ftr'&&u.em&&EMIT.has(u.k))return['sead',0,RG.sead,1];return k==='eww'?null:sea?['ssm',0,RG.asm,1]:['strike',0,RG.strike,1]}
  if(k==='hel')return['strike',0,RG.hel,1];
  if(k==='bmb')return['cm',0,RG.cm,1];
  if(k==='lm')return['kami',0,1,1];
  if(U[k].d==='n'){
    if(k==='usv')return sea?['kami',0,1,1]:null;
    if(k==='ssk')return sea?['torp',0,RG.torp,1]:null;
    if(k==='lst')return null;
    return sea?['ssm',0,RG.shipSsm[1],1]:['ngf',0,RG.ngf,1];
  }
  if(k==='cdm')return sea?['ssm',...RG.cdm,0]:null;
  if(sea||NOATK.has(k)||k==='sam'||k==='shd'||k==='itc')return null;
  if(k==='spg')return['fire',...RG.spg,0];
  if(k==='mlrs')return['rkt',...RG.mlrs,0];
  if(k==='msl')return['msl',...RG.msl,0];
  if(k==='atg')return['atgm',1,RG.atg,1];
  if(k==='fpv')return['fpv',...RG.fpv,1];
  return[k==='sof'?'raid':'melee',1,1,1];
}
let rgV='',rgC={};
/* 범위는 적의 자리·지형·날씨로만 정해진다. 명령을 내릴 때마다 다시 세지 않는다 */
const rgMemo=(k,f)=>{const v=[state.seed,state.map,state.turn,state.mapv,state.m.join('')].join();if(rgV!==v){rgV=v;rgC={}}return rgC[k]??=f()};
/* 적 e가 이번 턴에 갈 수 있는 칸. 지형만 본다: 적이 아군을 봤는지 못 봤는지가 새지 않게 길막기는 넣지 않는다 */
const eGo=e=>rgMemo('go'+e.k+e.i,()=>{
  const n=U[e.k].d==='n',m=Math.max(0,U[e.k].mv-(U[e.k].d==='g'&&wx().gnd&&VEH.has(e.k)?1:0)),C=new Map([[e.i,0]]),q=[e.i];
  if(isA(e)){for(const j of within(e.i,m))C.set(j,1);return[...C.keys()]}
  while(q.length){const i=q.shift(),c=C.get(i);for(const j of NB[i]){const s=n?(state.m[j]==='s'||cityAt(j)?.port?1:99):cost(e.k,state.m[j]),x=c+s;if(s>=99||x>m&&(c>0||m<=0))continue;if(x<(C.get(j)??99)){C.set(j,x);q.push(j)}}}
  return[...C.keys()];
});
/* 칸마다 2: 지금 자리에서 친다, 1: 움직인 뒤 친다, 0: 못 친다. all: 거의 모든 칸을 칠 수 있는 무기 */
const eZone=(e,w)=>rgMemo([e.k,e.i,...w].join(),()=>{
  const c=new Uint8Array(N),put=(p,v)=>{for(const j of within(p,w[2]))if(c[j]<v&&dist(p,j)>=w[1])c[j]=v};
  put(e.i,2);if(w[3])for(const p of eGo(e))put(p,1);
  let n=0;for(const v of c)if(v)n++;
  return{c,all:n>N*.6};
});
/* 적 하나가 u를 h에서 쳤을 때 예상 피해. 요격·회피와 보급 상태는 모르므로 넣지 않는다 */
function eDmg(e,kind,u,h){
  if(kind==='sam'||kind==='aaa'||kind==='air'&&isF(u))return kind==='aaa'?3:5;
  let a=(kind==='ngf'?5:kind==='asw'?7:kind==='ssm'?8:kind==='raid'?(MAN.has(u.k)?3:8):U[e.k].atk)*str(e);
  if(kind==='melee')a*=MEL.a;
  if(kind==='msl'||kind==='rkt'||kind==='strike'&&FTR.has(e.k))a*=1.6;
  if(kind==='atgm')a*=VEH.has(u.k)?1.8:.5;
  if((kind==='fire'||kind==='rkt')&&(u.k==='arm'||u.k==='ifv'))a*=u.k==='arm'?.6:.8;
  const t=T[state.m[h]].d,g=isG(u)&&!isFac(u)&&!u.ld&&U[u.k].mv>0?(1+DIG_B*(h===u.i?digL(u):0))*(1+FORT_B*fortL(h)):1;
  return Math.max(1,Math.round(3*a/(U[u.k].def*str(u)*(isA(u)||isN(u)?1:kind==='fpv'||kind==='strike'?Math.sqrt(t):t)*g)));
}
/* u를 칠 수 있는, 지금 보이는 적과 그 범위 */
const foesOn=(u,up=air(u))=>visP(u.s).map(e=>{const w=!isFac(e)&&eWpn(e.k,u,up);return w?{e,w,z:eZone(e,w)}:null}).filter(Boolean);
/* u가 h에 있을 때 맞을 수 있는 적들. 피해가 큰 순서 */
const hitBy=(u,h=u.i,L=foesOn(u))=>L.filter(x=>x.z.c[h]).map(x=>({e:x.e,kind:x.w[0],now:x.z.c[h]===2,all:x.z.all,d:eDmg(x.e,x.w[0],u,h)})).sort((a,b)=>b.d-a.d);
/* 0 밖, 1 맞을 수 있음, 2 격파 위험(칠 수 있는 적의 예상 피해 합이 체력의 2배 이상). 모두가 한 부대만 노리지는
   않으므로 1배로는 너무 자주 뜬다. 어디든 닿는 무기는 칸을 가르지 못하므로 뺀다.
   모의 374턴: 2인 지상·해상 부대는 턴당 약 5개이고 그 턴에 18~22%가 죽었다(전체 평균 5~7%) */
function risk(u,h,L){let d=0,n=0;for(const x of hitBy(u,h,L))if(!x.all||x.kind==='air'&&x.now){n++;d+=x.d}return!n?0:d>=u.hp*2?2:1}
