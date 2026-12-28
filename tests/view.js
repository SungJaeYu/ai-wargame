// 입체 화면 검사: node tests/view.js — 투영이 뒤집히지 않는지, 칸이 화면에서 겹치지 않는지, 모든 병종에 모형이 있는지 본다
const fs=require('fs'),path=require('path'),vm=require('vm');
const {ctx,run}=require('../tools/load.js').load();
for(const f of['view3d.js','terrain.js','icons.js','models.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..','js',f),'utf8'),ctx,{filename:f});
const r=run(`(()=>{const bad=[];
/* 투영: 남쪽일수록 화면 아래·크게, 높을수록 위 */
for(let y=0;y<MH;y+=10){const a=prj(300,y),b=prj(300,y+10);if(!(b[1]>a[1]&&b[2]>a[2]))bad.push('투영 순서 y='+y)}
if(!(prj(300,600,40)[1]<prj(300,600,0)[1]))bad.push('높이가 위로 가지 않음');
const inside=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[d,e]=P[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
let hexes=0,hills=0;
for(const k of Object.keys(MAPS)){
  const g=genMap(4127,k);relief({seed:4127,map:k,...g});
  for(let i=0;i<N;i++){hexes++;const x=PX(i),y=PY(i);
    if(!isFinite(x+y+PS(i))){bad.push(k+' '+i+': 좌표 오류');continue}
    if(x<CAM.x||x>CAM.x+CAM.w||y<CAM.y||y>CAM.y+CAM.h)bad.push(k+' '+i+': 그림 밖');
    if(g.m[i]!=='b'&&!inside(hexPts(i),x,y))bad.push(k+' '+i+': 중심이 칸 밖');
    for(const j of NB[i])if(Math.hypot(PX(j)-x,PY(j)-y)<14)bad.push(k+' '+i+'-'+j+': 칸이 겹침')}
  /* 솟은 칸이 있어도 화면의 한 점은 한 칸에만 속한다(누르는 칸이 헷갈리지 않는다). 언덕은 옆 평지보다 뚜렷이 높다 */
  const PG=[];for(let i=0;i<N;i++)PG.push(hexPts(i));let two=0,gap=0,pts=0;
  for(let q=0;q<900;q++){const i=(q*37)%N,a=q*2.4,r=(q%10)/10*24,x=PX(i)+Math.cos(a)*r,y=PY(i)+Math.sin(a)*r*.6;if(X(i)<60||X(i)>MW-60||Y(i)<60||Y(i)>MH-60||g.m[i]==='b')continue;let n=0;for(let j=0;j<N;j++)if(inside(PG[j],x,y))n++;pts++;if(n>1)two++;if(!n)gap++}
  if(two>pts*.01||gap>pts*.01)bad.push(k+': 칸이 겹치거나 빔 '+two+'/'+gap+'/'+pts);
  for(let i=0;i<N;i++)if(g.m[i]==='h'){const n=NB[i].filter(j=>g.m[j]==='p');if(n.length){hills++;if(!(zAt(X(i),Y(i))-n.reduce((s,j)=>s+zAt(X(j),Y(j)),0)/n.length>9))bad.push(k+' '+i+': 언덕이 낮음')}}
}
/* 모형: 그림 상자 안에 있고 진영색이 다르다 */
let kinds=0;
for(const k of Object.keys(U)){kinds++;
  if(!MODELS[k]){bad.push(k+': 모형 없음');continue}
  const b=modelFaces(k,'B'),r=modelFaces(k,'R');
  if(b.length<8)bad.push(k+': 면이 너무 적음 '+b.length);
  if(/NaN|undefined/.test(JSON.stringify(b)))bad.push(k+': 잘못된 면');
  if(JSON.stringify(b)===JSON.stringify(r))bad.push(k+': 청군과 홍군이 같음');
}
if(!RIM.length||RIM.some(q=>!q.n.length))bad.push('가장자리 칸 오류');
return{hexes,hills,kinds,bad}})()`);
if(r.bad.length){console.error('FAIL',r.bad.slice(0,20).join('\n     '),r.bad.length);process.exit(1)}
console.log(`ok  투영·칸 ${r.hexes}개(맵 8종), 솟은 언덕 ${r.hills}개, 모형 ${r.kinds}종`);
