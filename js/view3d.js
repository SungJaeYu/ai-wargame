/* ---------- 입체 시점 ----------
   게임 판정과 무관한 보기용 좌표. 평면 지도 (x 동쪽, y 남쪽)와 높이 z를 화면 좌표로 바꾼다.
   남쪽 위에서 비스듬히 내려다보는 원근 투영이라 북쪽이 작고 촘촘하다 */
const MW=1140,MH=1170;
const CAM={p0:.86,G:790,x:-46,y:-86,w:1232,h:942,slab:46};   // 먼 쪽 배율, 땅 높이(화면), 그림 전체 상자, 모형판 두께
const CAMH=CAM.G/(1-CAM.p0),CAMA=1/CAM.p0-1;
const pz=y=>1/(1+CAMA*(1-y/MH));
const prj=(x,y,z=0)=>{const p=pz(y);return[MW/2+(x-MW/2)*p,CAMH*(p-CAM.p0)-z*p,p]};
/* 햇빛: 왼쪽 앞에서 비춘다. 그림자는 오른쪽 뒤로 */
const SUN=(()=>{const v=[-.62,.36,.7],n=Math.hypot(...v);return v.map(a=>a/n)})(),SHX=-SUN[0]/SUN[2],SHY=-SUN[1]/SUN[2];
const shade=(nx,ny,nz)=>.5+.66*Math.max(0,nx*SUN[0]+ny*SUN[1]+nz*SUN[2]);
/* 높이장. relief()가 지형으로 만들고 zAt·칸 좌표가 읽는다 */
let RL=null;
function zAt(x,y,Z=RL&&RL.Z){
  if(!RL)return 0;const g=RL.g,w=RL.w;let a=x/g,b=y/g;a=a<0?0:a>w-1.001?w-1.001:a;b=b<0?0:b>RL.h-1.001?RL.h-1.001:b;
  const i=a|0,j=b|0,s=a-i,t=b-j,o=j*w+i,u=Z[o]+(Z[o+1]-Z[o])*s,v=Z[o+w]+(Z[o+w+1]-Z[o+w])*s;return u+(v-u)*t}
/* 칸·부대가 따라가는 높이(RL.P). 봉우리 뒤쪽 비탈을 완만하게 눌러 뒤 칸이 앞 칸에 겹치지 않게 한다 */
function playZ(Z,w,h,g,c=.3){const A=Z.slice(),B=new Float32Array(Z.length);for(let j=1;j<h;j++)for(let i=0,o=j*w;i<w;i++,o++)A[o]=Math.min(A[o],A[o-w]+c*g);
  const R=4;for(let j=0;j<h;j++)for(let i=0;i<w;i++){let s=0,n=0;for(let k=-R;k<=R;k++){const q=i+k;if(q>=0&&q<w){s+=A[j*w+q];n++}}B[j*w+i]=s/n}return B}
/* RL.P는 고지대를 뺀 바닥 높이, RL.up[i]는 그 칸이 통째로 솟은 높이(언덕·산지) */
const UP=i=>RL&&RL.up?RL.up[i]||0:0;
const pin=(x,y,l=0)=>prj(x,y,zAt(x,y,RL&&RL.P)+l);
/* 칸 중심의 화면 위치와 배율, 지형을 따라 휘는 칸 테두리 */
let HC_=[];
function setHexes(m){HC_=[];for(let i=0;i<N;i++){const x=X(i),y=Y(i),z=m[i]==='b'?4:zAt(x,y,RL&&RL.P)+UP(i),p=prj(x,y,z);HC_.push({x:p[0],y:p[1],p:p[2],z})}}
const PX=i=>HC_[i].x,PY=(i,up=0)=>HC_[i].y-up*HC_[i].p,PS=i=>HC_[i].p;
const f1=v=>v.toFixed(1);
/* 칸의 화면 모양. 안쪽 표시(r이 작을 때)는 솟은 윗면만 그린다. 칸 전체는 앞(남쪽) 세 변을 앞 칸의 높이에 맞춘다:
   솟은 칸은 비탈까지 자기 칸이 되고, 솟은 칸 뒤의 칸은 가려진 만큼 줄어서 틈도 겹침도 없다 */
const FRONT=(()=>{const o=[];for(let i=0;i<N;i++)o.push([[1.5*S,HD/2],[0,HD],[-1.5*S,HD/2]].map(([a,b])=>NB[i].find(j=>Math.abs(X(j)-X(i)-a)<2&&Math.abs(Y(j)-Y(i)-b)<2)??-1));return o})();
function hexPts(i,r=S){const l=UP(i);return hexAt(X(i),Y(i),r,l,r<S-1.2?null:FRONT[i].map(j=>j<0?l:UP(j)))}
function hexAt(x,y,r,l=0,fr=null){
  const c=[];for(let k=0;k<6;k++){const a=Math.PI/3*k;c.push([x+r*Math.cos(a),y+r*Math.sin(a)])}
  const o=[],h=k=>fr&&k<3?fr[k]:l;for(let k=0;k<6;k++){const a=c[k],b=c[(k+1)%6],z=h(k);if(h((k+5)%6)!==z)o.push(pin(a[0],a[1],h((k+5)%6)));o.push(pin(a[0],a[1],z),pin((a[0]+b[0])/2,(a[1]+b[1])/2,z))}return o}
const pathD=P=>'M'+P.map(p=>f1(p[0])+' '+f1(p[1])).join('L')+'Z',hexD=(i,r)=>pathD(hexPts(i,r));
const hexS=(i,r)=>hexPts(i,r).map(p=>f1(p[0])+','+f1(p[1])).join(' ');
/* 지형을 따라가는 원. 지도 밖은 가장자리에 붙인다 */
function ringD(i,r,n=56){let d='';for(let k=0;k<n;k++){const a=k/n*6.2832,x=Math.max(0,Math.min(MW,X(i)+Math.cos(a)*r)),y=Math.max(0,Math.min(MH,Y(i)+Math.sin(a)*r)),q=pin(x,y);d+=(k?'L':'M')+f1(q[0])+' '+f1(q[1])}return d+'Z'}
/* 두 칸 사이의 변: 앞 칸의 높이에 그린다 */
const segD=(a,b,key)=>{const i=Math.floor(key/N),j=key%N,l=UP(Y(i)>Y(j)?i:j);let d='';for(let k=0;k<=2;k++){const q=pin(a[0]+(b[0]-a[0])*k/2,a[1]+(b[1]-a[1])*k/2,l);d+=(k?'L':'M')+f1(q[0])+' '+f1(q[1])}return d};
/* 칸 배열이 지도 네모를 다 덮지 못해 가장자리에 반쪽 틈이 남는다. 틈을 메우는 바깥 칸과 가장 가까운 안쪽 칸 */
const RIM=(()=>{const o=new Map(),dx=1.5*S,dy=HD;for(let i=0;i<N;i++){if(NB[i].length>5)continue;for(const[a,b]of[[0,-dy],[0,dy],[dx,-dy/2],[dx,dy/2],[-dx,-dy/2],[-dx,dy/2]]){const x=X(i)+a,y=Y(i)+b,k=Math.round(x)+','+Math.round(y);if(x-S>=MW||x+S<=0||y-dy/2>=MH||y+dy/2<=0)continue;let j=0;for(;j<N;j++)if(Math.hypot(X(j)-x,Y(j)-y)<S*.5)break;if(j===N){const e=o.get(k)||{x,y,n:[]};e.n.push(i);o.set(k,e)}}}return[...o.values()]})();
const rimD=(q,r=S)=>pathD(hexAt(q.x,q.y,r,Math.max(...q.n.map(UP))));
/* 지도 윤곽: 바깥 칸을 여기서 자른다 */
function rimClip(){const P=[],n=120,E=(x,y)=>prj(x,y,Math.max(zAt(x,y),zAt(x,y,RL&&RL.P)));for(let k=0;k<n;k++)P.push(E(MW*k/n,0));for(let k=0;k<n;k++)P.push(E(MW,MH*k/n));for(let k=0;k<n;k++)P.push(E(MW*(1-k/n),MH));for(let k=0;k<n;k++)P.push(E(0,MH*(1-k/n)));return pathD(P)}
