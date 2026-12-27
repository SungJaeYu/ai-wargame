/* ---------- 맵 종류 ----------
   같은 번호라도 종류가 다르면 다른 맵. 왼쪽 절반을 만들고 거울로 뒤집어 양측 조건을 똑같이 맞춘다.
   sea: 바다 유무(없으면 해군 대신 같은 역할의 지상 부대, 항구 대신 철도 거점), look: 그림 스타일 */
const MAPS={
  coast:{n:'하천·해안',sea:1,look:'temperate',d:'가운데 강과 다리 두 개, 남쪽 바다. 기본 맵.'},
  plain:{n:'내륙 평원',sea:0,look:'steppe',d:'바다도 큰 강도 없는 개활지. 막을 곳이 적어 기갑 기동전이 된다.'},
  mount:{n:'산악',sea:0,look:'alpine',d:'차량이 못 넘는 산맥. 고개 몇 곳을 두고 싸운다. 보병은 산을 탄다.'},
  desert:{n:'사막·만',sea:1,look:'desert',d:'숲이 거의 없어 숨을 곳이 없다. 사구가 차량을 늦춘다. 남쪽은 만.'},
  strait:{n:'해협',sea:1,look:'temperate',d:'바다가 두 땅을 가른다. 다리와 가운데 섬, 상륙과 제해권이 중요하다.'},
  snow:{n:'설원',sea:0,look:'snow',d:'얼어붙은 강과 호수를 그대로 건널 수 있지만 몸을 숨길 데가 없다. 침엽수림이 넓다.'},
  urban:{n:'대도시권',sea:1,look:'temperate',d:'시가지가 넓게 퍼져 방어가 유리하다. 오폭하면 민간 피해가 크다.'},
  delta:{n:'습지 삼각주',sea:1,look:'wet',d:'강 갈래와 습지가 차량을 묶는다. 다리를 잃으면 길이 끊긴다.'}
};
const MAPK=Object.keys(MAPS);
const mapOf=(seed,mt)=>mt==='mix'?MAPK[seed%MAPK.length]:MAPS[mt]?mt:'coast';
/* 내륙 맵: 해군을 같은 값어치의 지상 전력으로 바꾼다 */
const LAND_ALT={ddg:['sam',3,14],ffg:['arm',5,14],ssk:['mlrs',2,13],usv:['atg',6,13],lst:['ifv',5,15],mar:['inf',4,15],cdm:['spg',3,15]};
function setupOf(mt){
  if(MAPS[mt].sea)return{ros:ROSTER,fac:FACR};
  let uv=0;const V=[['atg',6,13],['fpv',6,14],['shd',4,14]];
  return{ros:ROSTER.map(r=>r[0]==='usv'?V[uv++]:LAND_ALT[r[0]]||r),fac:FACR.map(r=>r[0]==='fS'?['fG',5,16]:r)};
}
function genBiome(seed,mt){
  const sea=!!MAPS[mt].sea,r=mkRng(seed*31+MAPK.indexOf(mt)*7919|0),m=Array(N).fill('p'),bot=sea?LH:H,M=W-1,id=(c,y)=>y*W+c;
  const ri=(a,b)=>a+Math.floor(r()*(b-a+1)),IMP=new Set(['w','s','m']);
  const S0=setupOf(mt),dy=sea?0:ri(0,3),HQ=(LH-1)/2+dy; // 내륙 맵은 본대 위치도 위아래로 달라진다
  const ros=S0.ros.map(([k,c,y])=>[k,c,y+dy]),fac=S0.fac.map(([k,c,y])=>[k,c,y+dy]);
  const used=new Set([...ros.filter(u=>U[u[0]].d!=='n'),...fac].map(([,c,y])=>id(c,y)));
  const blob=(t,n,len,o={})=>{const c0=o.c0??0,c1=o.c1??MID,y0=o.y0??0,y1=o.y1??bot-1;for(let k=0;k<n;k++){let i=id(ri(c0,c1),ri(y0,y1));for(let s=0;s<len;s++){const c=i%W,y=i/W|0;if(c<=MID&&y<bot&&(!o.on||o.on.includes(m[i])))m[i]=t;const nb=NB0[i];i=nb[Math.floor(r()*nb.length)]}}};
  const line=(t,c0,c1,y0,y1,p=1)=>{let c=ri(c0,c1);for(let y=y0;y<=y1;y++){if(r()<p)m[id(c,y)]=t;if(y<y1&&r()<.55){const d=r()<.5?-1:1;if(c+d>=c0&&c+d<=c1){c+=d;m[id(c,y)]=t}}}};
  /* 1. 지형 */
  const rows=[ri(1,3),HQ,sea?ri(LH-5,LH-3):ri(H-6,H-3)]; // 가운데를 건너는 길목
  if(mt==='plain'){blob('f',9,4);blob('h',6,4);blob('h',3,3,{c0:9})}
  else if(mt==='mount'){
    blob('f',12,6);
    for(let y=0;y<bot;y++){m[id(MID,y)]='m';if(r()<.75)m[id(MID-1,y)]='m';else m[id(MID-1,y)]='h';if(r()<.3)m[id(MID-2,y)]='m'}
    for(let k=0;k<3;k++){let i=id(ri(4,9),ri(1,bot-7));for(let s=0;s<8;s++){m[i]='m';const o=NB0[i].filter(j=>j%W>2&&j%W<10&&(j/W|0)>=(i/W|0));i=o[Math.floor(r()*o.length)]??i}}
    for(let i=0;i<N;i++)if(i%W<=MID&&m[i]!=='m'&&NB0[i].some(j=>m[j]==='m')&&r()<.5)m[i]='h';
    for(const y of rows)for(const c of[MID,MID-1,MID-2]){m[id(c,y)]=r()<.5?'h':'p'}
  }else if(mt==='desert'){blob('d',12,7);blob('d',3,6,{c0:9});blob('h',7,4);blob('f',3,2,{c1:8});}
  else if(mt==='snow'){blob('f',18,7);blob('h',5,4);blob('e',3,4,{c0:5,c1:9});for(let y=0;y<bot;y++){m[id(MID,y)]='e';if(r()<.3)m[id(MID-1,y)]='e'}}
  else if(mt==='urban'){blob('f',6,4);blob('h',3,3);}
  else if(mt==='delta'){blob('k',11,6,{y0:4});blob('f',9,5,{y1:11});}
  else if(mt==='strait'){blob('f',10,6);blob('h',7,4);}
  /* 2. 물 */
  if(sea){
    for(let y=LH;y<H;y++)for(let c=0;c<=MID;c++)m[id(c,y)]='s';
    let o=0;for(let c=7;c<=MID;c++){o=Math.max(-3,Math.min(1,o+ri(-1,1)));if(mt==='urban')o=Math.max(-1,o);if(o<0)for(let y=LH+o;y<LH;y++)m[id(c,y)]='s';else if(o>0&&c>7)m[id(c,LH)]=mt==='desert'?'p':'s'}
    for(let c=0;c<7;c++)if(Math.abs(c-PORT[0])>1&&r()<.4)m[id(c,LH-1)]='s';
  }
  if(mt==='delta')line('w',6,8,0,LH-1);
  if(['urban','delta'].includes(mt))for(let y=0;y<LH;y++)if(m[id(MID,y)]!=='s')m[id(MID,y)]='w';
  if(mt==='strait')for(let y=0;y<LH;y++){m[id(MID,y)]='s';if(r()<.5)m[id(MID-1,y)]='s'}
  /* 3. 도시·시설 자리 */
  const n1=[ri(8,9),ri(2,3)],n2=[ri(8,9),sea?ri(10,11):ri(15,18)];
  const defs=[[1,HQ,'hq','청군 수도','홍군 수도',10,4],[2,3+dy,'ind','청군 북부 공업도시','홍군 북부 공업도시',6,5],[n1[0],n1[1],'city','북서','북동',4,2],[n2[0],n2[1],'city','남서','남동',4,2],[PORT[0],PORT[1]+dy,sea?'port':'rail',sea?'청군 항구':'청군 철도 거점',sea?'홍군 항구':'홍군 철도 거점',4,3]];
  const ncity=mt==='urban'?2:0;
  for(const i of used)if(!'pfh'.includes(m[i]))m[i]='p';
  for(const i of used)for(const j of NB0[i])if(m[j]==='k'||m[j]==='d'&&r()<.6)m[j]='p'; // 시작하자마자 갇히는 부대가 없게
  for(const[k,c,y]of ros)if(U[k].d!=='n'&&m[id(c,y)]==='h'&&r()<.5)m[id(c,y)]='p';
  if(mt==='urban')for(const d of defs){let i=id(d[0],d[1]);for(let s=0;s<(d[2]==='hq'?14:11);s++){if(i%W<MID&&!IMP.has(m[i]))m[i]='u';const nb=NB0[i];i=nb[Math.floor(r()*nb.length)]}}
  if(mt==='urban')blob('u',3,6,{c0:9,y0:5,y1:12,on:['p','f']});
  const tw=[],nT=sea?4:5;
  for(let k=0,g=0;k<nT&&g<600;g++){const i=id(ri(0,MID-2),ri(0,bot-2));if(used.has(i)||IMP.has(m[i])||m[i]==='e')continue;if(defs.some(d=>dist(id(d[0],d[1]),i)<3)||tw.some(t=>dist(t,i)<3))continue;tw.push(i);k++}
  for(const i of tw)m[i]='v';
  for(const[c,y]of defs)m[id(c,y)]='c';
  for(const[,c,y]of fac)m[id(c,y)]='i';
  m[id(AB[0],AB[1]+dy)]='a';
  const ctr=id(MID,HQ);m[ctr]='c';
  if(mt==='strait')for(const y of[HQ-1,HQ+1])m[id(MID,y)]=r()<.5?'p':'h'; // 가운데 섬
  /* 4. 길목: 강·해협은 다리, 산은 고개 */
  if(['urban','delta','strait'].includes(mt)){const bs=mt==='urban'?[ri(1,2),ri(4,5),ri(11,12),ri(14,15)]:mt==='delta'?[ri(1,2),ri(4,5),ri(11,12),ri(14,15)]:[ri(1,2),ri(4,5)];for(const y of bs)for(const c of[MID-2,MID-1,MID])if(IMP.has(m[id(c,y)]))m[id(c,y)]='b';
    if(mt==='strait')for(const c of[MID-2,MID-1])if(m[id(c,HQ)]==='s')m[id(c,HQ)]='b'}
  if(mt==='delta'){let k=ri(0,2);for(let y=0;y<LH-1;y++)for(const c of[6,7,8])if(m[id(c,y)]==='w'&&NB0[id(c,y)].some(j=>j%W<c&&!IMP.has(m[j]))&&NB0[id(c,y)].some(j=>j%W>c&&!IMP.has(m[j]))&&y>=k){m[id(c,y)]='b';k=y+4}}
  /* 5. 모든 거점이 차량으로 이어지게: 막히면 산은 고개로, 강은 다리로 바꾼다 */
  const start=id(1,HQ),SC={w:9,m:7,k:2,e:1,s:mt==='strait'?30:99};
  for(const goal of new Set([ctr,...used,...tw,...defs.map(d=>id(d[0],d[1])),...rows.map(y=>id(MID,y)).filter(i=>m[i]!=='s')])){
    if(m[goal]==='s')continue;const D=new Map([[start,0]]),P={},q=[[0,start]];
    while(q.length){let b=0;for(let k=1;k<q.length;k++)if(q[k][0]<q[b][0])b=k;const[c,i]=q.splice(b,1)[0];if(i===goal)break;if(c>D.get(i))continue;for(const j of NB0[i]){if(j%W>MID)continue;const nc=c+(SC[m[j]]||1);if(nc>=99)continue;if(!D.has(j)||nc<D.get(j)){D.set(j,nc);P[j]=i;q.push([nc,j])}}}
    if(m[goal]==='w'||m[goal]==='m')continue;
    for(let i=goal;i!=null;i=P[i]){if(m[i]==='w'||m[i]==='s')m[i]='b';else if(m[i]==='m')m[i]='h'}
  }
  for(let y=0;y<H;y++)for(let c=0;c<MID;c++)m[id(M-c,y)]=m[id(c,y)];
  /* 6. 도시 목록 */
  const cities=[],TN=townNames(seed,m,tw.flatMap(i=>[i,mir(i)])),add=(i,o,hq,n,kind,pop,ind,home)=>cities.push({i,o,hq,n,kind,pop,ind,dmg:0,port:kind==='port'?1:0,rail:kind==='rail'?1:0,home});
  for(const[c,y,kind,nb,nr,pop,ind]of defs){const hq=kind==='hq',own=kind!=='city';add(id(c,y),own?'B':null,hq?'B':null,nb,kind,pop+ncity,ind,'B');add(id(M-c,y),own?'R':null,hq?'R':null,nr,kind,pop+ncity,ind,'R')}
  tw.forEach((i,k)=>{add(i,'B',null,TN[2*k],'town',2,1,'B');add(mir(i),'R',null,TN[2*k+1],'town',2,1,'R')});
  add(ctr,null,null,'중앙','city',3+ncity,1,null);
  return{m,cities,ros,fac};
}
/* ---------- 지상 이동 거리 ----------
   강·산·바다를 돌아가는 실제 경로 길이(평지 1칸=1). 목표 칸별로 한 번 계산해 지형이 바뀔 때까지 쓴다 */
let GDK='',GDC=new Map();
function gdist(goal,k){
  const key=state.seed+state.map+state.mapv;if(key!==GDK){GDK=key;GDC=new Map()}
  const cl=k==='arm'?2:VEH.has(k)?1:0,ck=goal*3+cl;let D=GDC.get(ck);if(D)return D;
  D=new Float32Array(N).fill(-1);const B=[[goal]],kk=cl===2?'arm':cl?'spg':'inf';D[goal]=0;const best=new Int32Array(N).fill(1e6);best[goal]=0;
  for(let c=0;c<B.length;c++)for(const i of B[c]||[]){if(best[i]!==c)continue;const t=cost(kk,state.m[i]);const w=i===goal&&t>=99?2:t>=99?0:1+t;if(!w)continue;for(const j of NB[i]){if(cost(kk,state.m[j])>=99&&j!==goal)continue;const nc=c+w;if(nc<best[j]){best[j]=nc;(B[nc]??=[]).push(j)}}}
  for(let i=0;i<N;i++)D[i]=best[i]<1e6?best[i]/2:dist(i,goal)+25;
  GDC.set(ck,D);return D;
}
