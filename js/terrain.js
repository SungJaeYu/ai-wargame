/* ---------- 지형 그림 ----------
   게임 판정과 무관한 그림. 헥스 지형값을 부드러운 장(field)으로 펴서
   ① 높이장과 햇빛·그림자(relief) ② 위에서 본 땅 색과 밭·길(paintGround, 평면)을 만들고
   ③ 비스듬한 시점으로 옮긴 뒤 ④ 나무·건물·다리를 입체로 세운다.
   paintMap(캔버스, {seed,map,m,cities}, 배율, 미리보기 여부) */
const LOOK={
  temperate:{g:['#8fa35a','#a9b26b','#7d944f'],ff:'#5d7a3c',rk:['#8f8466','#b5a98a'],sn:0,sand:'#d9c994',wt:['#6fb3c4','#2d6f94','#1d4c70'],mr:'#6f8a4c',dn:'#d8bd82',tn:'#b3aa93',tree:['#3f6330','#5b8240','#83a656'],crop:['#c9b45a','#a8b552','#d6c981','#8f9f45','#b98f4a'],road:'#e6dcc0'},
  steppe:{g:['#b9ae66','#cdbf7c','#a39d58'],ff:'#7f8c48',rk:['#9a8a63','#c0ae82'],sn:0,sand:'#dccb94',wt:['#74b1bd','#35748f','#245670'],mr:'#8a9350',dn:'#d8bd82',tn:'#bdb296',tree:['#50692f','#6d8739','#97a852'],crop:['#dcc35c','#c7a748','#e6d68c','#a7a24a','#b8863f'],road:'#efe4c4'},
  alpine:{g:['#7f9358','#96a469','#6c8350'],ff:'#4c683c',rk:['#7d776d','#aaa398'],sn:.8,sand:'#c4bb9d',wt:['#6fb0c2','#2b6a8c','#1c4b69'],mr:'#6a7f4c',dn:'#cbb688',tn:'#aaa594',tree:['#27462d','#3a5f3b','#5c8353'],crop:['#b9b25c','#93a355','#cbc07c'],road:'#dfd6bf',con:1},
  desert:{g:['#dcb97c','#e8cb93','#cfa968'],ff:'#a9a35c',rk:['#a77d52','#cda274'],sn:0,sand:'#f0dcae',wt:['#62c0bf','#1f8a9c','#12607d'],mr:'#b3a060',dn:'#ecca88',tn:'#cdb48c',tree:['#4f6b2f','#6b8a3b','#93ab54'],crop:['#6f9a48','#86ab50','#9db660'],road:'#a08a68',palm:1},
  snow:{g:['#dfe6e8','#edf1f1','#cfd9dd'],ff:'#aebdb8',rk:['#8b9196','#b7bfc4'],sn:.35,sand:'#d5dadb',wt:['#a9cbd8','#7fafc4','#5e93ac'],mr:'#b8c4bb',dn:'#e2e4de',tn:'#bfc3c1',tree:['#23423a','#35584b','#dfe9e8'],crop:['#d5dcd8','#c7cfc9','#e4e8e4'],road:'#a9a8a0',con:1},
  wet:{g:['#7e9c54','#92ab60','#6b8b4b'],ff:'#4d7038',rk:['#877f62','#aca281'],sn:0,sand:'#b9ad7c',wt:['#6fa99b','#3a7a7f','#265a68'],mr:'#5f7f48',dn:'#cbb47c',tn:'#ada58a',tree:['#2f5a30','#467a3e','#6fa053'],crop:['#79b09a','#8dbd8f','#a9c46a','#6ea58e'],road:'#d9cfae'}
};
const HX=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
/* 이어 붙는 잡음 타일(512). 0~1 */
const NZ=(()=>{let c=null;return()=>{if(c)return c;const n=512,mk=(sd,ridge)=>{const o=new Float32Array(n*n);let amp=1,tot=0;for(let f=4;f<=128;f*=2){const r=mkRng(sd+f),g=new Float32Array(f*f);for(let i=0;i<g.length;i++)g[i]=r();const st=n/f;const ix=new Int32Array(n),fx=new Float32Array(n);for(let x=0;x<n;x++){const v=x/st;ix[x]=v|0;const t=v-ix[x];fx[x]=t*t*(3-2*t)}
  for(let y=0;y<n;y++){const y0=ix[y]*f,y1=((ix[y]+1)%f)*f,ty=fx[y];for(let x=0;x<n;x++){const x0=ix[x],x1=(x0+1)%f,tx=fx[x],a=g[y0+x0]+(g[y0+x1]-g[y0+x0])*tx,b=g[y1+x0]+(g[y1+x1]-g[y1+x0])*tx;let v=a+(b-a)*ty;if(ridge)v=1-Math.abs(v*2-1);o[y*n+x]+=v*amp}}tot+=amp;amp*=.55}
  let lo=9,hi=-9;for(const v of o){if(v<lo)lo=v;if(v>hi)hi=v}for(let i=0;i<o.length;i++)o[i]=(o[i]-lo)/(hi-lo);return o};
  return c={a:mk(11,0),b:mk(77,0),r:mk(5,1)}}})();
/* 헥스값 → 6px 간격 격자의 부드러운 장. 0 물 1 깊은 물 2 높이 3 숲 4 습지 5 사구 6 시가지 7 얼음 8 고지대(언덕과 산지) */
let FLD={k:''};
function fieldOf(st){
  const key=st.seed+(st.map||'coast')+st.m.join('');if(FLD.k===key)return FLD;
  const m=st.m,{a:NA_,b:NB_,r:NR}=NZ(),G=6,fw=Math.ceil(MW/G)+2,fh=Math.ceil(MH/G)+2,K=9,F=new Float32Array(fw*fh*K),Wt=new Float32Array(fw*fh),R=HD*1.02;
  const V={w:[1,0,0,0,0,0,0,0],b:[1,0,0,0,0,0,0,0],s:[1,1,0,0,0,0,0,0],h:[0,0,.1,0,0,0,0,0,1],m:[0,0,1,0,0,0,0,0,1],f:[0,0,.06,1,0,0,0,0],k:[0,0,0,0,1,0,0,0],d:[0,0,.1,0,0,1,0,0],c:[0,0,0,0,0,0,1,0],u:[0,0,0,0,0,0,1,0],i:[0,0,0,0,0,0,.8,0],a:[0,0,0,0,0,0,.35,0],v:[0,0,0,0,0,0,.45,0],e:[0,0,0,0,0,0,0,1],p:[0,0,0,0,0,0,0,0]};
  const put=(cx,cy,v)=>{const x0=Math.max(0,Math.ceil((cx-R)/G)),x1=Math.min(fw-1,Math.floor((cx+R)/G)),y0=Math.max(0,Math.ceil((cy-R)/G)),y1=Math.min(fh-1,Math.floor((cy+R)/G));for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const dx=x*G-cx,dy=y*G-cy,d=1-(dx*dx+dy*dy)/(R*R);if(d<=0)continue;const k=d*d,o=(y*fw+x);Wt[o]+=k;for(let j=0;j<K;j++)if(v[j])F[o*K+j]+=v[j]*k}};
  for(let i=0;i<N;i++){const v=V[m[i]]||V.p,c=i%W,y=i/W|0;put(X(i),Y(i),v);
    if(c===0)put(X(i)-1.5*S,Y(i)-HD/2,v),put(X(i)-1.5*S,Y(i)+HD/2,v);if(c===W-1)put(X(i)+1.5*S,Y(i)-HD/2,v),put(X(i)+1.5*S,Y(i)+HD/2,v);if(y===0)put(X(i),Y(i)-HD,v);if(y===H-1)put(X(i),Y(i)+HD,v)}
  for(let o=0;o<Wt.length;o++){const k=Wt[o]||1;for(let j=0;j<K;j++)F[o*K+j]/=k}
  const at=(x,y,j)=>{const gx=x/G,gy=y/G;let ix=gx|0,iy=gy|0;if(ix<0)ix=0;if(iy<0)iy=0;if(ix>fw-2)ix=fw-2;if(iy>fh-2)iy=fh-2;const tx=Math.max(0,gx-ix),ty=Math.max(0,gy-iy),o=(iy*fw+ix)*K+j,p=o+fw*K,a=F[o]+(F[o+K]-F[o])*tx,b=F[p]+(F[p+K]-F[p])*tx;return a+(b-a)*ty};
  const off=(st.seed*37)&511,ny=(t,x,y)=>t[((y+off)&511)*512+((x+off)&511)];
  /* 강 가운데 도시: 물길이 양옆으로 돌아간다 */
  let isl=null;{const c=st.cities.find(c=>c.i%W===MID&&c.home===null);if(c&&m[c.i-W]==='w'&&m[c.i+W]==='w')isl=[X(c.i),Y(c.i)]}
  const wet=(x,y,wx,wy,nf)=>{let v=at(wx,wy,0)+(nf-.5)*.10;if(isl){const d=Math.hypot(wx-isl[0],(wy-isl[1])*.94);if(d<48)v=Math.max(v,.86-Math.abs(d-30)/14)}return v};
  return FLD={k:key,at,ny,wet,NA_,NB_,NR};
}
/* 고지대: 언덕 칸은 둘레가 비탈지고 위가 평평한 대지로 솟는다. 0 아래 ~ 1 위. 칸 모양을 따라가도록 조금만 흔든다 */
const MESA=14,mesa=(at,x,y,n2,n3)=>{const v=at(x+(n2-.5)*5,y+(n3-.5)*5,8),t=v<.3?0:v>.5?1:(v-.3)/.2;return t*t*(3-2*t)},mesaH=hi=>{const t=Math.max(0,Math.min(1,(hi-.4)/.5));return MESA*(1-.85*t*t*(3-2*t))};
/* 높이장과 빛. 결과를 RL에 두고 칸 좌표까지 맞춘다 */
function relief(st){
  const key=st.seed+(st.map||'coast')+st.m.join('');if(RL&&RL.k===key)return RL;
  const{at,ny,wet,NA_,NB_,NR}=fieldOf(st),m=st.m,g=3,w=Math.ceil(MW/g)+1,h=Math.ceil(MH/g)+1,Z=new Float32Array(w*h),M=new Float32Array(w*h),ss=(a,b,v)=>{const t=v<a?0:v>b?1:(v-a)/(b-a);return t*t*(3-2*t)};
  const PK=[];for(let i=0;i<N;i++)if(m[i]==='m'){const r=mkRng(st.seed*17+(i%W>MID?mir(i):i)*331);PK.push([X(i)+(r()-.5)*16*(i%W>MID?-1:1),Y(i)+(r()-.5)*14,20+r()*20,31])}
  for(let j=0,o=0;j<h;j++)for(let i=0;i<w;i++,o++){
    const x=i*g,y=j*g,xi=x|0,yi=y|0,n1=ny(NA_,xi,yi),n2=ny(NB_,xi,yi),nf=ny(NB_,xi*3,yi*3),wx=x+(n2-.5)*34,wy=y+(ny(NA_,xi+91,yi+40)-.5)*34;
    const hi=at(wx,wy,2),r=ny(NR,xi,yi),r2=ny(NR,xi*2,yi*2);
    let z=Math.pow(hi,1.4)*(9+34*r)+hi*9*r2+(n1-.5)*3.4+at(wx,wy,5)*(4+5*Math.sin((x*.12+y*.2)+n1*14));
    const tn=at(x,y,6);z*=1-.85*ss(.2,.7,tn);
    const wt=ss(.4,.5,wet(x,y,wx,wy,nf));M[o]=mesa(at,x,y,n2,ny(NA_,xi+91,yi+40))*mesaH(hi)*(1-wt);
    z-=at(wx,wy,4)*2+at(wx,wy,7)*4;
    z+=(-7-z)*wt;
    Z[o]=z}
  for(const[cx,cy,a,R]of PK)for(let j=Math.max(0,Math.ceil((cy-R)/g));j<=Math.min(h-1,(cy+R)/g);j++)for(let i=Math.max(0,Math.ceil((cx-R)/g));i<=Math.min(w-1,(cx+R)/g);i++){const d=Math.hypot(i*g-cx,j*g-cy)/R;if(d<1){const o=j*w+i;if(Z[o]>-3)Z[o]+=a*Math.pow(1-d,1.25)*(.3+1.05*ny(NR,(i*g*1.5)|0,(j*g*1.5)|0))}}
  const Pb=playZ(Z,w,h,g),up=Array.from({length:N},(_,i)=>m[i]==='h'||m[i]==='m'?mesaH(at(X(i),Y(i),2)):0);for(let o=0;o<Z.length;o++)Z[o]+=M[o];
  /* 뒤 칸이 너무 가려지면 누를 자리가 없다. 비탈과 겹친 언덕은 칸 높이를 그만큼 줄인다 */
  {const pz_=(x,y)=>Pb[Math.max(0,Math.min(h-1,Math.round(y/g)))*w+Math.max(0,Math.min(w-1,Math.round(x/g)))];
    for(let i=W;i<N;i++)if(up[i]){const x=X(i),y=Y(i),b=pz_(x,y-HD);up[i]=Math.max(0,Math.min(up[i],15-(pz_(x,y-HD/2)-b),19-(pz_(x,y)-b)))}}
  /* 빛: 기울기 × 드리운 그림자 × 골짜기 어두움 */
  const L=new Float32Array(w*h),z=(i,j)=>Z[(j<0?0:j>h-1?h-1:j)*w+(i<0?0:i>w-1?w-1:i)],st_=6,dx=SUN[0]/Math.hypot(SUN[0],SUN[1]),dy=SUN[1]/Math.hypot(SUN[0],SUN[1]),tn=SUN[2]/Math.hypot(SUN[0],SUN[1]);
  for(let j=0,o=0;j<h;j++)for(let i=0;i<w;i++,o++){
    const c=Z[o],gx=(z(i+1,j)-z(i-1,j))/(2*g)*1.25,gy=(z(i,j+1)-z(i,j-1))/(2*g)*1.25,n=1/Math.sqrt(gx*gx+gy*gy+1);
    let l=Math.max(0,(-gx*SUN[0]-gy*SUN[1]+SUN[2])*n)/SUN[2],sh=0;
    if(c>-6)for(let k=1;k<=12;k++){const d=k*st_,v=z(Math.round(i+dx*d/g),Math.round(j+dy*d/g))-(c+tn*d);if(v>sh)sh=v}
    const ao=c-(z(i-4,j)+z(i+4,j)+z(i,j-4)+z(i,j+4))/4;
    L[o]=Math.max(.34,Math.min(1.5,(.36+.64*l)*(1-.42*Math.min(1,sh/4))+Math.max(-.16,Math.min(.14,ao*.03))))}
  RL={k:key,g,w,h,Z,L,P:Pb,up};setHexes(m);return RL;
}
/* 위에서 본 땅 색(빛 없음) */
function paintGround(st,q){
  const L=LOOK[MAPS[st.map||'coast'].look],{at,ny,wet,NA_,NB_,NR}=fieldOf(st),w=Math.round(MW*q),h=Math.round(MH*q);
  const C={g:L.g.map(HX),ff:HX(L.ff),rk:L.rk.map(HX),sand:HX(L.sand),wt:L.wt.map(HX),mr:HX(L.mr),dn:HX(L.dn),tn:HX(L.tn)},snowy=L.sn;
  const img=new ImageData(w,h),P=img.data,mix=(a,b,t)=>a+(b-a)*t,cl=t=>t<0?0:t>1?1:t;
  for(let py=0,o=0;py<h;py++)for(let px=0;px<w;px++,o++){
    const x=px/q,y=py/q,xi=x|0,yi=y|0,n1=ny(NA_,xi,yi),n2=ny(NB_,xi,yi),nf=ny(NB_,xi*3,yi*3),wx=x+(n2-.5)*34,wy=y+(ny(NA_,xi+91,yi+40)-.5)*34;
    const wat=wet(x,y,wx,wy,nf),ice=at(wx,wy,7)+(nf-.5)*.12;let r,g,b;
    if(wat>.5){ // 물
      const deep=at(x,y,1),t=cl((wat-.5)*2.6),t2=cl((deep-.55)*2.4*(.7+n1*.6));
      r=mix(mix(C.wt[0][0],C.wt[1][0],t),C.wt[2][0],t2);g=mix(mix(C.wt[0][1],C.wt[1][1],t),C.wt[2][1],t2);b=mix(mix(C.wt[0][2],C.wt[1][2],t),C.wt[2][2],t2);
      const rip=Math.sin(y*.55+x*.1+n2*22)*.5+.5,k=(rip>.9?1:0)*(n1>.5?9:0)+(n1-.5)*22;r+=k;g+=k;b+=k;
      if(wat<.545){const f=(.545-wat)/.045*78;r+=f;g+=f;b+=f}
    }else{
      const t=cl(n1*1.5-.25),t3=cl((n2-.52)*4);r=mix(mix(C.g[0][0],C.g[1][0],t),C.g[2][0],t3);g=mix(mix(C.g[0][1],C.g[1][1],t),C.g[2][1],t3);b=mix(mix(C.g[0][2],C.g[1][2],t),C.g[2][2],t3);
      const fo=cl((at(wx,wy,3)-.3+(nf-.5)*.3)*2.6);if(fo>0){r=mix(r,C.ff[0],fo);g=mix(g,C.ff[1],fo);b=mix(b,C.ff[2],fo)}
      const dn=cl((at(wx,wy,5)-.25)*2.4);if(dn>0){const rp=Math.sin((x*.32+y*.62)+n1*26)*9;r=mix(r,C.dn[0]+rp,dn);g=mix(g,C.dn[1]+rp,dn);b=mix(b,C.dn[2]+rp*.8,dn)}
      const mr=cl((at(wx,wy,4)-.25)*2.6);if(mr>0){r=mix(r,C.mr[0],mr);g=mix(g,C.mr[1],mr);b=mix(b,C.mr[2],mr);const pd=cl((n2*.6+nf*.4-.53)*14)*mr;r=mix(r,C.wt[0][0]*.78,pd);g=mix(g,C.wt[0][1]*.82,pd);b=mix(b,C.wt[0][2]*.86,pd)}
      const hi=at(wx,wy,2),z=zAt(x,y),rk=cl((hi-.2)*1.9+(n2-.5)*.7);if(rk>0){const v=ny(NR,xi,yi);r=mix(r,mix(C.rk[0][0],C.rk[1][0],v),rk);g=mix(g,mix(C.rk[0][1],C.rk[1][1],v),rk);b=mix(b,mix(C.rk[0][2],C.rk[1][2],v),rk)}
      const up=mesa(at,x,y,n2,ny(NA_,xi+91,yi+40))*cl(1.3-hi*1.1);
      if(up>0){ // 고지대: 위는 밝은 마른 땅, 둘레는 층진 바위 비탈
        const v=ny(NR,xi,yi),k=up*(.34+.3*n1),cf=cl(4*up*(1-up)*1.5-.12),s=.66+.13*Math.sin(z*1.7+n1*7)+(nf-.5)*.3;
        r=mix(mix(r,C.rk[1][0]*1.1,k),mix(C.rk[0][0],C.rk[1][0],v*.5)*s,cf);g=mix(mix(g,C.rk[1][1]*1.1,k),mix(C.rk[0][1],C.rk[1][1],v*.5)*s,cf);b=mix(mix(b,C.rk[1][2]*1.06,k),mix(C.rk[0][2],C.rk[1][2],v*.5)*s,cf)}
      if(snowy&&hi>.4){const sc=cl((z-(snowy<.5?16:31)+(nf-.5)*16+(ny(NR,xi*2,yi*2)-.5)*-18)/8);r=mix(r,222,sc);g=mix(g,228,sc);b=mix(b,236,sc)}
      const tn=cl((at(x,y,6)-.35+(nf-.5)*.25)*2.2)*.8;if(tn>0){r=mix(r,C.tn[0],tn);g=mix(g,C.tn[1],tn);b=mix(b,C.tn[2],tn)}
      if(wat>.36){const k=cl((wat-.36)/.1);r=mix(r,C.sand[0],k);g=mix(g,C.sand[1],k);b=mix(b,C.sand[2],k)}
      const gr=(nf-.5)*17;r+=gr;g+=gr;b+=gr;
      if(ice>.45){const k=cl((ice-.45)*12),cr=ny(NR,xi,yi)>.9?26:0,v=(n1-.5)*26;r=mix(r,C.wt[0][0]+v+cr,k);g=mix(g,C.wt[0][1]+v+cr,k);b=mix(b,C.wt[0][2]+v+cr*.7,k)}
    }
    const j=o*4;P[j]=r;P[j+1]=g;P[j+2]=b;P[j+3]=255;
  }
  return img;
}
/* 길: 거점을 잇는 최단 경로. 이미 깐 길은 싸게 쳐서 서로 합쳐진다. 왼쪽만 구해 뒤집는다(그림만, 이동 효과 없음) */
function roadsOf(st){
  const m=st.m,C={p:2,v:2,c:2,i:2,a:2,b:2,u:2,f:4,h:5,e:9,d:6,k:9},on=new Set(),P=[];const hq=st.cities.find(c=>c.hq==='B').i;on.add(hq);
  const tg=[...st.cities.filter(c=>c.i%W<=MID).map(c=>c.i)];for(let i=0;i<N;i++)if(i%W<=MID&&(m[i]==='b'||m[i]==='a'||i%W===MID&&m[i]==='h'&&st.map==='mount'))tg.push(i);
  tg.sort((a,b)=>dist(a,hq)-dist(b,hq));
  for(const t of tg){if(on.has(t))continue;const D={[t]:0},F={},q=[[0,t]];let end=-1;while(q.length){let b=0;for(let k=1;k<q.length;k++)if(q[k][0]<q[b][0])b=k;const[c,i]=q.splice(b,1)[0];if(c>D[i])continue;if(on.has(i)){end=i;break}for(const j of NB0[i]){if(j%W>MID||!C[m[j]])continue;const nc=c+C[m[j]];if(D[j]===undefined||nc<D[j]){D[j]=nc;F[j]=i;q.push([nc,j])}}}
    if(end<0)continue;const p=[];for(let i=end;i!==undefined;i=F[i]){p.push(i);on.add(i)}P.push(p)}
  return P.concat(P.map(p=>p.map(mir)));
}
/* 시점 옮기기: 화면 세로줄마다 북쪽에서 남쪽으로 훑으며 칠한다. 앞쪽 땅이 뒤쪽을 덮는다 */
function tilt(st,src,q){
  const L=LOOK[MAPS[st.map||'coast'].look],T=src.data,tw=src.width,th=src.height,tq=tw/MW,w=Math.round(CAM.w*q),h=Math.round(CAM.h*q),out=new ImageData(w,h),D=new Uint32Array(out.data.buffer);
  const{g:gs,w:gw,h:gh,Z,L:LT}=RL,rows=Math.round(MH*q*1.02),last=new Int16Array(w).fill(-1),fogC=L.sn&&L.g[0]>'#d'?[214,224,230]:[178,196,206];
  for(let r=0;r<=rows;r++){
    const y=Math.min(MH-.01,r/rows*MH),p=pz(y),s0=(CAMH*(p-CAM.p0)-CAM.y)*q,ty=Math.min(th-1,(y*tq)|0)*tw,gy=y/gs,j=Math.min(gh-2,gy|0),v=gy-j,o0=j*gw,x0=MW/2+(CAM.x-MW/2)/p,dx=1/q/p,hz=Math.max(0,.2*(1-y/(MH*.62)));
    let a=Math.max(0,Math.ceil(-x0/dx)),b=Math.min(w-1,Math.floor((MW-.01-x0)/dx));
    for(let px=a;px<=b;px++){
      const x=x0+px*dx,gx=x/gs;let i=gx|0;if(i>gw-2)i=gw-2;const u=gx-i,o=o0+i,za=Z[o]+(Z[o+1]-Z[o])*u,zb=Z[o+gw]+(Z[o+gw+1]-Z[o+gw])*u,z=za+(zb-za)*v;
      const sy=Math.round(s0-z*p*q);let t=last[px];last[px]=sy;if(t<0||t>=sy)t=sy-1;if(sy<0||sy>=h)continue;
      const la=LT[o]+(LT[o+1]-LT[o])*u,lb=LT[o+gw]+(LT[o+gw+1]-LT[o+gw])*u,l=(la+(lb-la)*v)*(1-hz),k=(ty+Math.min(tw-1,(x*tq)|0))*4;
      let R=T[k]*l+fogC[0]*hz,G=T[k+1]*l+fogC[1]*hz,B=T[k+2]*l+fogC[2]*hz;R=R>255?255:R;G=G>255?255:G;B=B>255?255:B;
      const c=0xff000000|(B<<16)|(G<<8)|R;for(let yy=t+1;yy<=sy;yy++)D[yy*w+px]=c}
  }
  /* 남쪽 단면: 흙·암반·물 */
  const{ny,NA_,NB_}=fieldOf(st),wt=L.wt.map(HX),top=HX(L.g[2]),dz=CAM.slab;
  for(let px=0;px<w;px++){const x=px/q+CAM.x;if(last[px]<0)continue;const zt=zAt(x,MH),a=last[px]+1,b=Math.round((CAM.G-CAM.y+dz)*q),n=ny(NA_,x|0,7),n2=ny(NB_,(x*3)|0,31),sea=zt<-5.5;
    for(let yy=a;yy<=b&&yy<h;yy++){const d=yy/q+CAM.y-CAM.G+zt,f=yy/q+CAM.y-CAM.G,bed=22+n*10;let c;   // d: 지표에서 깊이
      if(sea&&f<bed){const t=Math.min(1,(f-6)/20);c=[wt[1][0]*(1-t)+wt[2][0]*t*.8,wt[1][1]*(1-t)+wt[2][1]*t*.8,wt[1][2]*(1-t)+wt[2][2]*t*.86];if(f<8.4)c=c.map(v=>v+46)}
      else if(d<2.6)c=top.map(v=>v*.72);else{const s=(f+n*7)/7,k=.86+.14*Math.sin(s*2.4)+(n2-.5)*.3;c=f+n*12<20?[126*k,96*k,66*k]:[92*k,82*k,72*k]}
      const fade=1-.35*Math.max(0,f/dz);if(f>dz-4){c=f>dz-3.2?[34,36,30]:[126,128,112]}
      D[yy*w+px]=0xff000000|(Math.min(255,c[2]*fade)<<16)|(Math.min(255,c[1]*fade)<<8)|Math.min(255,c[0]*fade)}}
  return out;
}
const TABLE='#12160f';
function paintMap(cv,st,q=2,keep=0){const old=[RL,HC_];
  const L=LOOK[MAPS[st.map||'coast'].look],m=st.m;relief(st);
  const tq=Math.max(.3,q),gq=Math.min(1,tq),mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  const fine=q>=.6,near=(i,r,f)=>within(i,r).some(j=>f(m[j])),R=i=>mkRng(st.seed*131+(i%W>MID?mir(i):i)*977),sx=i=>i%W>MID?-1:1;
  /* ---- 평면: 땅 색, 밭, 길 ---- */
  const tmp=mk(Math.round(MW*gq),Math.round(MH*gq));tmp.getContext('2d').putImageData(paintGround(st,gq),0,0);
  const flat=mk(Math.round(MW*tq),Math.round(MH*tq));let g=flat.getContext('2d',{willReadFrequently:true});
  g.imageSmoothingQuality='high';g.drawImage(tmp,0,0,flat.width,flat.height);g.setTransform(tq,0,0,tq,0,0);
  const el=(x,y,a,b,f)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
  for(let i=0;i<N;i++){if(m[i]!=='p')continue;const r=R(i),x=X(i),y=Y(i),s=sx(i);if(!near(i,2,t=>t==='v'||t==='c')||near(i,1,t=>'swe'.includes(t))||r()>.72)continue;
    g.save();g.translate(x,y);g.scale(s,1);
    if(L.palm){for(let k=0;k<2;k++){const cx=-10+r()*20,cy=-10+r()*20,rr=7+r()*6;g.globalAlpha=.8;el(cx,cy,rr,rr,L.crop[(r()*L.crop.length)|0]);g.globalAlpha=.25;g.strokeStyle='#2c401d';g.lineWidth=.7;g.beginPath();g.arc(cx,cy,rr*.6,0,7);g.moveTo(cx,cy);g.lineTo(cx+rr,cy);g.stroke()}}
    else{g.rotate((r()-.5)*.9);let cx=-21;while(cx<19){const cw=8+r()*9;let cy=-19;while(cy<16){const ch=9+r()*13;if(Math.hypot(cx+cw/2,cy+ch/2)<22&&r()<.86){g.globalAlpha=.7;g.fillStyle=L.crop[(r()*L.crop.length)|0];g.fillRect(cx,cy,cw-1,ch-1);if(fine){g.globalAlpha=.2;g.strokeStyle='#3b3516';g.lineWidth=.6;g.beginPath();for(let z=cx+2;z<cx+cw-1;z+=2.4){g.moveTo(z,cy);g.lineTo(z,cy+ch-1)}g.stroke()}}cy+=ch}cx+=cw}}
    g.restore()}
  g.globalAlpha=1;
  const RD=roadsOf(st),J=i=>{const r=R(i);if('cbva'.includes(m[i]))return[X(i),Y(i)];return[X(i)+sx(i)*(r()-.5)*13,Y(i)+(r()-.5)*13]};
  const trace=p=>{const q0=p.map(J);g.beginPath();g.moveTo(...q0[0]);for(let k=1;k<q0.length-1;k++){const a=q0[k],b=q0[k+1];g.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}g.lineTo(...q0[q0.length-1])};
  g.lineCap='round';g.lineJoin='round';
  for(const[c,wd,al]of[['#2a2415',6,.42],[L.road,3.8,1]]){g.strokeStyle=c;g.lineWidth=wd;g.globalAlpha=al;for(const p of RD){trace(p);g.stroke()}}g.globalAlpha=1;
  for(let i=0;i<N;i++){const t=m[i],x=X(i),y=Y(i),s=sx(i);
    if(t==='a'){g.save();g.translate(x,y);g.scale(s,1);g.rotate(-.42);g.globalAlpha=.5;g.fillStyle='#8b8a7a';g.fillRect(-29,-13,58,27);g.globalAlpha=1;g.fillStyle='#4b4d4c';g.fillRect(-29,-10,58,9.5);g.fillStyle='#6b6c68';g.fillRect(-24,3.5,48,4.6);g.fillRect(-20,-1,3,5);g.fillRect(17,-1,3,5);g.fillStyle='#f1efe0';for(let k=-23;k<24;k+=6)g.fillRect(k,-5.8,3.4,1.1);for(let k=0;k<4;k++){g.fillRect(-28,-9+k*2.1,3.4,1);g.fillRect(24.6,-9+k*2.1,3.4,1)}g.restore()}
    else if(t==='i'){g.globalAlpha=.6;g.fillStyle='#8f897b';g.beginPath();for(let k=0;k<6;k++){const a=Math.PI/3*k;g.lineTo(x+25*Math.cos(a),y+25*Math.sin(a))}g.closePath();g.fill();g.globalAlpha=.35;g.strokeStyle='#5c574b';g.lineWidth=1;g.stroke();g.globalAlpha=1}}
  /* ---- 입체 ---- */
  const w=Math.round(CAM.w*q),h=Math.round(CAM.h*q),lay=mk(w,h);lay.getContext('2d').putImageData(tilt(st,g.getImageData(0,0,flat.width,flat.height),q),0,0);
  cv.width=w;cv.height=h;g=cv.getContext('2d');g.fillStyle=TABLE;g.fillRect(0,0,w,h);
  {const a=prj(0,MH,-CAM.slab),b=prj(MW,MH,-CAM.slab);g.save();g.filter=`blur(${9*q}px)`;g.fillStyle='#000';g.globalAlpha=.75;g.fillRect((a[0]-CAM.x-6)*q,(a[1]-CAM.y-14)*q,(b[0]-a[0]+12)*q,18*q);g.restore()}
  g.drawImage(lay,0,0);
  const P=(x,y,z)=>{const a=prj(x,y,z);return[(a[0]-CAM.x)*q,(a[1]-CAM.y)*q,a[2]]},pol=(pp,f)=>{g.fillStyle=f;g.beginPath();pp.forEach((a,k)=>k?g.lineTo(a[0],a[1]):g.moveTo(a[0],a[1]));g.closePath();g.fill()};
  const hid=(x,y,z)=>{const s=P(x,y,z)[1];for(let t=8;t<96&&y+t<MH;t+=8)if(P(x,y+t,zAt(x,y+t))[1]<s-1.5*q)return 1;return 0};
  const rgb=(c,f)=>{const v=typeof c==='string'?HX(c):c;return`rgb(${v.map(a=>Math.min(255,a*f)|0).join()})`};
  const OB=[],SHD=[];
  const hull=a=>{a=a.slice().sort((p,q)=>p[0]-q[0]||p[1]-q[1]);const hf=v=>{const o=[];for(const p of v){while(o.length>1&&(o[o.length-1][0]-o[o.length-2][0])*(p[1]-o[o.length-2][1])-(o[o.length-1][1]-o[o.length-2][1])*(p[0]-o[o.length-2][0])<=0)o.pop();o.push(p)}o.pop();return o};return hf(a).concat(hf(a.slice().reverse()))};
  const feet=(cx,cy,l,d,a)=>{const c=Math.cos(a),s=Math.sin(a);return[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[cx+u*l/2*c-v*d/2*s,cy+u*l/2*s+v*d/2*c])};
  const cast=(F,z,hh)=>SHD.push(()=>{const b=F.map(p=>P(p[0],p[1],z)),t=F.map(p=>P(p[0]+SHX*hh,p[1]+SHY*hh,z));pol(hull([...b,...t]),'#0c120828')});
  /* 상자 건물: 앞을 향한 벽 둘과 지붕. gb가 있으면 박공지붕 */
  const block=(cx,cy,l,d,hh,a,roof,wall,gb=0,z=zAt(cx,cy))=>{
    if(hid(cx,cy,z+hh*.5))return;const F=feet(cx,cy,l,d,a);cast(F,z,hh+gb*.6);
    OB.push([cy+d*.3,()=>{
      for(let k=0;k<4;k++){const p=F[k],r=F[(k+1)%4],nx=r[1]-p[1],ny=p[0]-r[0],n=Math.hypot(nx,ny);if(ny<=0)continue;const f=shade(nx/n,ny/n,0),A=P(p[0],p[1],z),B=P(r[0],r[1],z),C=P(r[0],r[1],z+hh),E=P(p[0],p[1],z+hh);
        pol([A,B,C,E],rgb(wall,f));
        if(gb&&(k===1||k===3)){const M=P((p[0]+r[0])/2,(p[1]+r[1])/2,z+hh+gb);pol([E,C,M],rgb(wall,f*.96))}
        if(fine&&hh>6&&!gb){g.fillStyle=f>.8?'#26323c66':'#ffe6a05c';const nz=Math.floor(hh/3.1),nw=Math.max(2,Math.floor(n/2.4));for(let i=0;i<nz;i++)for(let j=0;j<nw;j++){const t=(j+.28)/nw,v=(j+.74)/nw,zz=(i+.35)/nz,zy=(i+.8)/nz,x1=A[0]+(B[0]-A[0])*t,x2=A[0]+(B[0]-A[0])*v,y1=A[1]+(B[1]-A[1])*t,y2=A[1]+(B[1]-A[1])*v,hx=E[1]-A[1];g.beginPath();g.moveTo(x1,y1+hx*zz);g.lineTo(x2,y2+hx*zz);g.lineTo(x2,y2+hx*zy);g.lineTo(x1,y1+hx*zy);g.fill()}}}
      const T=F.map(p=>P(p[0],p[1],z+hh));
      if(!gb){pol(T,rgb(roof,1.02));if(fine){g.strokeStyle='#ffffff3a';g.lineWidth=.5*q;g.beginPath();g.moveTo(T[3][0],T[3][1]);g.lineTo(T[2][0],T[2][1]);g.stroke()}}
      else{const m1=P((F[0][0]+F[3][0])/2,(F[0][1]+F[3][1])/2,z+hh+gb),m2=P((F[1][0]+F[2][0])/2,(F[1][1]+F[2][1])/2,z+hh+gb),c=Math.cos(a),s=Math.sin(a);const sl=[[0,1,-1],[3,2,1]].map(([i,j,v])=>[v*c,()=>pol([T[i],T[j],m2,m1],rgb(roof,shade(-v*s*.6,v*c*.6,.8)*1.05))]);sl.sort((p,r)=>p[0]-r[0]).forEach(p=>p[1]())}
    }])};
  /* 둥근 탱크·굴뚝 */
  const drum=(x,y,r,hh,c,z=zAt(x,y))=>{SHD.push(()=>{const a=P(x,y,z),b=P(x+SHX*hh,y+SHY*hh,z);g.strokeStyle='#0c120830';g.lineWidth=r*2*q*a[2];g.lineCap='round';g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()});
    OB.push([y,()=>{const a=P(x,y,z),t=P(x,y,z+hh),rr=r*q*a[2],gr=g.createLinearGradient(a[0]-rr,0,a[0]+rr,0);gr.addColorStop(0,rgb(c,.98));gr.addColorStop(.35,rgb(c,1.08));gr.addColorStop(1,rgb(c,.52));g.fillStyle=gr;g.beginPath();g.ellipse(a[0],a[1],rr,rr*.66,0,0,Math.PI);g.lineTo(t[0]-rr,t[1]);g.lineTo(t[0]+rr,t[1]);g.fill();g.fillStyle=rgb(c,1.12);g.beginPath();g.ellipse(t[0],t[1],rr,rr*.66,0,0,7);g.fill()}])};
  /* 나무 */
  const TR=[];
  for(let i=0;i<N;i++){const t=m[i],r=R(i),x=X(i),y=Y(i),s=sx(i);r();
    const n=t==='f'?(L.palm?9:L.con?21:19):t==='v'?4:t==='h'?(L.palm?1:4):t==='m'?1:t==='p'?(near(i,1,z=>z==='f')?3:L.palm?(r()<.25?1:0):r()<.4?2:0):t==='u'?3:t==='k'?4:0;
    for(let k=0;k<n;k++){const a=r()*6.28,d=Math.sqrt(r())*(t==='f'?28:27),z=(t==='f'?6:4.4)+r()*2.4,v=r()*6,tx=x+s*Math.cos(a)*d,ty=y+Math.sin(a)*d*.95;if((t==='v'||t==='u')&&d<17)continue;if(tx<4||tx>MW-4||ty<4||ty>MH-5||zAt(tx,ty)<-3)continue;TR.push([tx,ty,z,v])}}
  for(const[x,y,s,v]of TR){const z=zAt(x,y);if(hid(x,y,z+s*.6))continue;
    if(fine)SHD.push(()=>{const a=P(x+s*.75,y-s*.4,z);g.fillStyle='#0a10063c';g.beginPath();g.ellipse(a[0],a[1],s*1.15*q*a[2],s*.55*q*a[2],-.25,0,7);g.fill()});
    OB.push([y,()=>{const a=P(x,y,z),u=q*a[2]*s,cx=a[0],cy=a[1],e=(dx,dy,rx,ry,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(cx+dx*u,cy+dy*u,rx*u,ry*u,0,0,7);g.fill()};
      if(L.palm){g.strokeStyle='#7a5a34';g.lineWidth=.2*u;g.beginPath();g.moveTo(cx,cy);g.quadraticCurveTo(cx+.2*u,cy-u,cx+.1*u,cy-1.9*u);g.stroke();g.lineWidth=.26*u;for(let k=0;k<6;k++){const b=k*1.05+v;g.strokeStyle=L.tree[k%2];g.beginPath();g.moveTo(cx+.1*u,cy-1.9*u);g.quadraticCurveTo(cx+(.1+Math.cos(b)*.6)*u,cy+(-2.2+Math.sin(b)*.25)*u,cx+(.1+Math.cos(b)*1.05)*u,cy+(-1.6+Math.sin(b)*.4)*u);g.stroke()}}
      else if(L.con){g.fillStyle='#4a3a28';g.fillRect(cx-.1*u,cy-.3*u,.2*u,.35*u);for(let k=0;k<3;k++){const b=-.2-k*.62,r=.74-k*.19,t=b-.98;pol([[cx-r*u,cy+b*u],[cx,cy+(b+.16)*u],[cx+r*u,cy+b*u],[cx,cy+t*u]],L.tree[0]);pol([[cx-r*u,cy+b*u],[cx,cy+(b+.16)*u],[cx+.05*u,cy+t*u]],L.tree[k===2?2:1])}}
      else{g.fillStyle='#4f3d27';g.fillRect(cx-.12*u,cy-.55*u,.24*u,.6*u);e(0,-.95,.86,.76,L.tree[0]);e(-.12,-1.12,.68,.58,L.tree[1]);if(fine)e(-.3,-1.32,.34,.27,L.tree[2])}}])}
  /* 바위·갈대 */
  if(fine)for(let i=0;i<N;i++){const t=m[i];if(t!=='k'&&t!=='h'&&t!=='m'&&t!=='d')continue;const r=R(i),x=X(i),y=Y(i),s=sx(i);
    if(t==='k')for(let k=0;k<12;k++){const a=x+s*(r()-.5)*44,b=y+(r()-.5)*40;if(b>MH-4)continue;OB.push([b,()=>{const p=P(a,b,zAt(a,b)),u=q*p[2];g.strokeStyle='#c7c07a';g.lineWidth=.9*u;g.beginPath();for(const[c,d]of[[-2,-5],[0,-6.5],[2,-5]]){g.moveTo(p[0]+c*u,p[1]);g.lineTo(p[0]+c*1.3*u,p[1]+d*u)}g.stroke()}])}
    else if(t!=='d'||r()<.4)for(let k=0;k<(t==='m'?6:3);k++){const a=x+s*(r()-.5)*46,b=y+(r()-.5)*42,z=1.8+r()*3;if(a<5||a>MW-5||b>MH-5||hid(a,b,zAt(a,b)))continue;OB.push([b,()=>{const p=P(a,b,zAt(a,b)),u=q*p[2]*z,o=(...v)=>v.map(([c,d])=>[p[0]+c*u,p[1]+d*u]);pol(o([-1,.3],[-.5,-.9],[.4,-1],[1,.3],[.2,.6]),rgb(L.rk[0],.72));pol(o([-1,.3],[-.5,-.9],[.4,-1],[0,.1],[.2,.6]),rgb(L.rk[1],1.02))}])}}
  /* 다리 */
  for(let i=0;i<N;i++)if(m[i]==='b'){const nb=NB0[i],ok=j=>'pvcbhfauidk'.includes(m[j]),A=nb.filter(j=>X(j)<X(i)-9&&ok(j)),B=nb.filter(j=>X(j)>X(i)+9&&ok(j));const on=RD.find(p=>p.includes(i)),k=on?on.indexOf(i):-1;let a=on&&k>0?on[k-1]:-1,b=on&&k<on.length-1?on[k+1]:-1;if(a<0||a===b)a=A.find(j=>j!==b)??a;if(b<0)b=(a>=0&&X(a)>X(i)?A:B)[0]??-1;
    const c=[X(i),Y(i)],e=j=>j<0||j===undefined?c:[(X(j)*.56+c[0]*.44),(Y(j)*.56+c[1]*.44)],pa=e(a),pb=e(b),Q=[pa,c,pb],zd=4;
    SHD.push(()=>{g.strokeStyle='#04101840';g.lineWidth=10*q;g.lineCap='butt';g.beginPath();Q.forEach((v,k)=>{const p=P(v[0]+8,v[1]-5,-7);k?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.stroke()});
    OB.push([c[1]+4,()=>{const line=(dz,dy,col,wd)=>{g.strokeStyle=col;g.lineWidth=wd*q;g.lineCap='butt';g.lineJoin='round';g.beginPath();Q.forEach((v,k)=>{const p=P(v[0],v[1]+dy,zd+dz);k?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.stroke()};
      for(let s=0;s<2;s++)for(const t of[.3,.75]){const v=[Q[s][0]+(Q[s+1][0]-Q[s][0])*t,Q[s][1]+(Q[s+1][1]-Q[s][1])*t],u=P(v[0],v[1]+3,-8),d=P(v[0],v[1]+3,zd);g.fillStyle='#8d887a';g.fillRect(u[0]-1.8*q,d[1],3.6*q,u[1]-d[1])}
      line(-1.6,3,'#5b564b',7.6);line(0,0,'#b3ad9c',9.4);line(.2,0,'#57544d',6.4);line(.3,0,'#e9e2cc',.8);line(3,-6,'#d9d3c0',1);line(3.4,6.4,'#efe9d6',1.2)}])}
  /* 건물 */
  const RF=L===LOOK.snow?['#e8eef0','#dbe4e8','#cfd9de']:L.palm?['#d9c19a','#c9ad82','#e4d0ab']:['#b45a40','#c46f4e','#94503c','#80705f'];
  for(let i=0;i<N;i++){const t=m[i];if(!'cuva'.includes(t))continue;const r=R(i),x=X(i),y=Y(i),s=sx(i),c=st.cities.find(c=>c.i===i),ang=s*(.3+r()*.25);
    if(t==='v')for(let k=0;k<10;k++){const a=r()*6.28,d=6+r()*16,l=5.4+r()*2.4;block(x+s*Math.cos(a)*d,y+Math.sin(a)*d*.85,l,l*.72,3,ang+(r()<.3?1.57:0),RF[(r()*RF.length)|0],'#e2d8c0',2.6)}
    else if(t==='c'||t==='u'){const big=c&&c.hq,n=5,cs=9.6,ca=Math.cos(ang),sa=Math.sin(ang);
      for(let yy=0;yy<n;yy++)for(let k=0;k<n;k++){const u=(k-(n-1)/2)*cs,v=(yy-(n-1)/2)*cs,cd=Math.hypot(u,v),px=x+s*(u*ca*1-v*sa*s),py=y+(u*sa*s+v*ca);if(cd>25||r()<(t==='u'?.28:.08)){r();r();r();continue}
        const hh=t==='u'?3+r()*6:(big?25:17)*Math.max(.2,1-cd/27)*(.6+r()*.7)+2.5,pit=t==='u'&&r()<.6,rf=pit?RF[(r()*RF.length)|0]:['#cfcabc','#b9b5a9','#ddd7c7','#a9adb0'][(r()*4)|0];block(px,py,cs-2.6,cs-3.2,pit?3.4:hh,ang,rf,t==='u'?'#cdc3ab':['#b9b3a2','#a3abb3','#c4b79f'][(r()*3)|0],pit?2.8:0)}
      if(c&&c.port){for(const d of[-16,1,18])OB.push([y+20,()=>{const z=zAt(x+d,y+18),p=(a,b)=>P(x+d+a,y+20,z+b),ln=(A,B,w)=>{g.lineWidth=w*q;g.beginPath();g.moveTo(...A);g.lineTo(...B);g.stroke()};g.strokeStyle='#e08a2e';ln(p(-3,0),p(0,15),1.5);ln(p(3,0),p(0,15),1.5);ln(p(-6,13),p(11,17),1.4);g.strokeStyle='#5a3a18';ln(p(9,16.4),p(9,8),.7)}]);block(x-8,y+22,10,4.4,3,0,'#4f6e8a','#3f5a72');block(x+9,y+22,9,4.4,3,0,'#b4553c','#8e4230')}
      if(c&&c.rail){SHD.unshift(()=>{g.strokeStyle='#3d382f';g.lineWidth=1.1*q;for(const d of[18,21.5,25]){const a=P(x-27,y+d,zAt(x-27,y+d)),b=P(x+27,y+d,zAt(x+27,y+d));g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}});block(x-7,y+18,18,3,3.6,0,'#a35a42','#8a4b36');block(x+12,y+21.5,15,3,3.6,0,'#5f7886','#4f6470')}}
    else if(t==='a')for(let k=0;k<4;k++){const u=-15+k*10,v=14.5,a=-.42*s;block(x+s*(u*Math.cos(.42)+v*Math.sin(.42)),y-u*Math.sin(.42)+v*Math.cos(.42),7.4,6,3,a,'#a9b2ab','#8b958e',2)}}
  for(const f of SHD)f();OB.sort((a,b)=>a[0]-b[0]);for(const o of OB)o[1]();
  if(keep)[RL,HC_]=old;   // 메뉴 미리보기는 진행 중인 판의 시점을 바꾸지 않는다
}
