/* ---------- 지형 그림 ----------
   게임 판정과 무관한 그림. 헥스 지형값을 부드러운 장(field)으로 펴서 픽셀마다 땅·물·높이를 칠하고 그 위에 숲·밭·길·건물을 그린다.
   paintMap(캔버스, {seed,map,m,cities}, 배율) */
const MW=1140,MH=1170;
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
function paintGround(ctx,st,q){
  const L=LOOK[MAPS[st.map||'coast'].look],m=st.m,w=Math.round(MW*q),h=Math.round(MH*q),{a:NA_,b:NB_,r:NR}=NZ();
  /* 헥스값 → 6px 간격 격자의 부드러운 장 */
  const G=6,fw=Math.ceil(MW/G)+2,fh=Math.ceil(MH/G)+2,K=8,F=new Float32Array(fw*fh*K),Wt=new Float32Array(fw*fh),R=HD*1.02;
  const V={w:[1,0,0,0,0,0,0,0],b:[1,0,0,0,0,0,0,0],s:[1,1,0,0,0,0,0,0],h:[0,0,.56,0,0,0,0,0],m:[0,0,1,0,0,0,0,0],f:[0,0,.06,1,0,0,0,0],k:[0,0,0,0,1,0,0,0],d:[0,0,.1,0,0,1,0,0],c:[0,0,0,0,0,0,1,0],u:[0,0,0,0,0,0,1,0],i:[0,0,0,0,0,0,.8,0],a:[0,0,0,0,0,0,.35,0],v:[0,0,0,0,0,0,.45,0],e:[0,0,0,0,0,0,0,1],p:[0,0,0,0,0,0,0,0]};
  const put=(cx,cy,v)=>{const x0=Math.max(0,Math.ceil((cx-R)/G)),x1=Math.min(fw-1,Math.floor((cx+R)/G)),y0=Math.max(0,Math.ceil((cy-R)/G)),y1=Math.min(fh-1,Math.floor((cy+R)/G));for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const dx=x*G-cx,dy=y*G-cy,d=1-(dx*dx+dy*dy)/(R*R);if(d<=0)continue;const k=d*d,o=(y*fw+x);Wt[o]+=k;for(let j=0;j<K;j++)if(v[j])F[o*K+j]+=v[j]*k}};
  for(let i=0;i<N;i++){const v=V[m[i]]||V.p,c=i%W,y=i/W|0;put(X(i),Y(i),v);
    if(c===0)put(X(i)-1.5*S,Y(i)-HD/2,v),put(X(i)-1.5*S,Y(i)+HD/2,v);if(c===W-1)put(X(i)+1.5*S,Y(i)-HD/2,v),put(X(i)+1.5*S,Y(i)+HD/2,v);if(y===0)put(X(i),Y(i)-HD,v);if(y===H-1)put(X(i),Y(i)+HD,v)}
  for(let o=0;o<Wt.length;o++){const k=Wt[o]||1;for(let j=0;j<K;j++)F[o*K+j]/=k}
  const at=(x,y,j)=>{const gx=x/G,gy=y/G;let ix=gx|0,iy=gy|0;if(ix<0)ix=0;if(iy<0)iy=0;if(ix>fw-2)ix=fw-2;if(iy>fh-2)iy=fh-2;const tx=gx-ix,ty=gy-iy,o=(iy*fw+ix)*K+j,p=o+fw*K,a=F[o]+(F[o+K]-F[o])*tx,b=F[p]+(F[p+K]-F[p])*tx;return a+(b-a)*ty};
  const C={g:L.g.map(HX),ff:HX(L.ff),rk:L.rk.map(HX),sand:HX(L.sand),wt:L.wt.map(HX),mr:HX(L.mr),dn:HX(L.dn),tn:HX(L.tn)};
  const off=(st.seed*37)&511,s2=Math.max(1,1/q);
  const ny=(t,x,y)=>t[((y+off)&511)*512+((x+off)&511)];
  /* 강 가운데 도시: 물길이 양옆으로 돌아간다 */
  let isl=null;{const c=st.cities.find(c=>c.i%W===MID&&c.home===null);if(c&&m[c.i-W]==='w'&&m[c.i+W]==='w')isl=[X(c.i),Y(c.i)]}
  /* 높이 → 음영 */
  const HM=new Float32Array(w*h),snowy=L.sn;
  for(let py=0,o=0;py<h;py++)for(let px=0;px<w;px++,o++){const x=px/q,y=py/q,xi=x|0,yi=y|0,wx=x+(ny(NB_,xi,yi)-.5)*34,wy=y+(ny(NA_,xi+91,yi+40)-.5)*34;const hi=at(wx,wy,2);HM[o]=Math.pow(hi,1.45)*(24+205*ny(NR,xi,yi))+hi*30*ny(NR,xi*2,yi*2)+ny(NA_,xi,yi)*7}
  const img=ctx.createImageData(w,h),P=img.data,mix=(a,b,t)=>a+(b-a)*t,cl=t=>t<0?0:t>1?1:t;
  for(let py=0,o=0;py<h;py++)for(let px=0;px<w;px++,o++){
    const x=px/q,y=py/q,xi=x|0,yi=y|0,n1=ny(NA_,xi,yi),n2=ny(NB_,xi,yi),nf=ny(NB_,xi*3,yi*3),wx=x+(n2-.5)*34,wy=y+(ny(NA_,xi+91,yi+40)-.5)*34;
    let wat=at(wx,wy,0)+(nf-.5)*.10;if(isl){const d=Math.hypot(wx-isl[0],(wy-isl[1])*.94);if(d<48)wat=Math.max(wat,.86-Math.abs(d-30)/14)}const ice=at(wx,wy,7)+(nf-.5)*.12;let r,g,b;
    const shx=(HM[py*w+Math.min(w-1,px+1)]-HM[py*w+Math.max(0,px-1)])*q,shy=(HM[Math.min(h-1,py+1)*w+px]-HM[Math.max(0,py-1)*w+px])*q;
    if(wat>.5){ // 물
      const deep=at(x,y,1),t=cl((wat-.5)*2.6),t2=cl((deep-.55)*2.4*(.7+n1*.6));
      r=mix(mix(C.wt[0][0],C.wt[1][0],t),C.wt[2][0],t2);g=mix(mix(C.wt[0][1],C.wt[1][1],t),C.wt[2][1],t2);b=mix(mix(C.wt[0][2],C.wt[1][2],t),C.wt[2][2],t2);
      const rip=Math.sin(y*.55+x*.1+n2*22)*.5+.5,k=(rip>.92?1:0)*(n1>.5?9:0)+(n1-.5)*16;r+=k;g+=k;b+=k;
      if(wat<.535){const f=(.535-wat)/.035*70;r+=f;g+=f;b+=f}
    }else{
      const t=cl(n1*1.5-.25),t3=cl((n2-.52)*4);r=mix(mix(C.g[0][0],C.g[1][0],t),C.g[2][0],t3);g=mix(mix(C.g[0][1],C.g[1][1],t),C.g[2][1],t3);b=mix(mix(C.g[0][2],C.g[1][2],t),C.g[2][2],t3);
      const fo=cl((at(wx,wy,3)-.3+(nf-.5)*.3)*2.6);if(fo>0){r=mix(r,C.ff[0],fo);g=mix(g,C.ff[1],fo);b=mix(b,C.ff[2],fo)}
      const dn=cl((at(wx,wy,5)-.25)*2.4);if(dn>0){const rp=Math.sin((x*.32+y*.62)+n1*26)*13;r=mix(r,C.dn[0]+rp,dn);g=mix(g,C.dn[1]+rp,dn);b=mix(b,C.dn[2]+rp*.8,dn)}
      const mr=cl((at(wx,wy,4)-.25)*2.6);if(mr>0){r=mix(r,C.mr[0],mr);g=mix(g,C.mr[1],mr);b=mix(b,C.mr[2],mr);const pd=cl((n2*.6+nf*.4-.53)*14)*mr;r=mix(r,C.wt[0][0]*.78,pd);g=mix(g,C.wt[0][1]*.82,pd);b=mix(b,C.wt[0][2]*.86,pd)}
      const hi=at(wx,wy,2),rk=cl((hi-.2)*1.9+(n2-.5)*.7);if(rk>0){const v=ny(NR,xi,yi);r=mix(r,mix(C.rk[0][0],C.rk[1][0],v),rk);g=mix(g,mix(C.rk[0][1],C.rk[1][1],v),rk);b=mix(b,mix(C.rk[0][2],C.rk[1][2],v),rk)}
      if(snowy&&hi>.45){const sc=cl((HM[o]-(snowy<.5?74:128))/34);r=mix(r,246,sc);g=mix(g,249,sc);b=mix(b,252,sc)}
      const tn=cl((at(x,y,6)-.35+(nf-.5)*.25)*2.2)*.8;if(tn>0){r=mix(r,C.tn[0],tn);g=mix(g,C.tn[1],tn);b=mix(b,C.tn[2],tn)}
      if(wat>.36){const k=cl((wat-.36)/.1);r=mix(r,C.sand[0],k);g=mix(g,C.sand[1],k);b=mix(b,C.sand[2],k)}
      const li=1-(shx*.62+shy*.78)*-.030*(1),lm=Math.max(.45,Math.min(1.5,2-li));r*=lm;g*=lm;b*=lm;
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
function paintMap(cv,st,q=2){
  const L=LOOK[MAPS[st.map||'coast'].look],m=st.m;cv.width=Math.round(MW*q);cv.height=Math.round(MH*q);const g=cv.getContext('2d');
  const gq=Math.min(1,q),tmp=document.createElement('canvas');tmp.width=Math.round(MW*gq);tmp.height=Math.round(MH*gq);tmp.getContext('2d').putImageData(paintGround(tmp.getContext('2d'),st,gq),0,0);
  g.imageSmoothingQuality='high';g.drawImage(tmp,0,0,cv.width,cv.height);g.setTransform(q,0,0,q,0,0);
  const fine=q>=.6,near=(i,r,f)=>within(i,r).some(j=>f(m[j])),R=i=>mkRng(st.seed*131+(i%W>MID?mir(i):i)*977),sx=i=>i%W>MID?-1:1;
  const poly=(p,f)=>{g.fillStyle=f;g.beginPath();p.forEach(([x,y],k)=>k?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
  const el=(x,y,a,b,f)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
  /* 농경지 */
  for(let i=0;i<N;i++){if(m[i]!=='p')continue;const r=R(i),x=X(i),y=Y(i),s=sx(i);if(!near(i,2,t=>t==='v'||t==='c')||near(i,1,t=>'swe'.includes(t))||r()>.72)continue;
    g.save();g.translate(x,y);g.scale(s,1);
    if(L.palm){for(let k=0;k<2;k++){const cx=-10+r()*20,cy=-10+r()*20,rr=7+r()*6;g.globalAlpha=.8;el(cx,cy,rr,rr,L.crop[(r()*L.crop.length)|0]);g.globalAlpha=.25;g.strokeStyle='#2c401d';g.lineWidth=.7;g.beginPath();g.arc(cx,cy,rr*.6,0,7);g.moveTo(cx,cy);g.lineTo(cx+rr,cy);g.stroke()}}
    else{g.rotate((r()-.5)*.9);let cx=-21;while(cx<19){const cw=8+r()*9;let cy=-19;while(cy<16){const ch=9+r()*13;if(Math.hypot(cx+cw/2,cy+ch/2)<22&&r()<.86){g.globalAlpha=.62;g.fillStyle=L.crop[(r()*L.crop.length)|0];g.fillRect(cx,cy,cw-1,ch-1);if(fine){g.globalAlpha=.16;g.strokeStyle='#3b3516';g.lineWidth=.6;g.beginPath();for(let z=cx+2;z<cx+cw-1;z+=2.4){g.moveTo(z,cy);g.lineTo(z,cy+ch-1)}g.stroke()}}cy+=ch}cx+=cw}}
    g.restore()}
  g.globalAlpha=1;
  /* 나무 */
  const tree=(x,y,z,r)=>{
    g.globalAlpha=.28;el(x+z*.45,y+z*.35,z*.95,z*.55,'#101a08');g.globalAlpha=1;
    if(L.palm){g.strokeStyle='#7a5a34';g.lineWidth=1.1;g.beginPath();g.moveTo(x,y+z*.4);g.lineTo(x+1,y-z*.7);g.stroke();g.strokeStyle=L.tree[1];g.lineWidth=1.6;for(let k=0;k<6;k++){const a=k*1.05+r;g.beginPath();g.moveTo(x+1,y-z*.7);g.quadraticCurveTo(x+1+Math.cos(a)*z*.6,y-z*.95+Math.sin(a)*z*.3,x+1+Math.cos(a)*z*.95,y-z*.55+Math.sin(a)*z*.5);g.stroke()}}
    else if(L.con){poly([[x-z*.62,y+z*.45],[x,y-z*1.35],[x+z*.62,y+z*.45]],L.tree[0]);poly([[x-z*.62,y+z*.45],[x,y-z*1.35],[x-z*.02,y+z*.45]],L.tree[1]);if(fine)poly([[x-z*.34,y-z*.4],[x,y-z*1.35],[x+z*.1,y-z*.5]],L.tree[2])}
    else{el(x,y,z*.86,z*.8,L.tree[0]);el(x-z*.16,y-z*.18,z*.64,z*.58,L.tree[1]);if(fine)el(x-z*.32,y-z*.36,z*.28,z*.24,L.tree[2])}
  };
  const TR=[];
  for(let i=0;i<N;i++){const t=m[i],r=R(i+5000>N*20?i:i),x=X(i),y=Y(i),s=sx(i);r();
    const n=t==='f'?(L.palm?9:L.con?19:17):t==='v'?4:t==='h'?(L.palm?1:4):t==='m'?1:t==='p'?(near(i,1,z=>z==='f')?3:L.palm?(r()<.25?1:0):r()<.4?2:0):t==='u'?3:t==='k'?4:0;
    for(let k=0;k<n;k++){const a=r()*6.28,d=Math.sqrt(r())*(t==='f'?28:27),z=(t==='f'?5.6:4)+r()*2.2;if((t==='v'||t==='u')&&d<17)continue;TR.push([x+s*Math.cos(a)*d,y+Math.sin(a)*d*.95,z,r()*6])}}
  TR.sort((a,b)=>a[1]-b[1]);for(const t of TR)tree(...t);
  /* 갈대·바위 */
  if(fine)for(let i=0;i<N;i++){const t=m[i];if(t!=='k'&&t!=='h'&&t!=='m'&&!(t==='d'))continue;const r=R(i),x=X(i),y=Y(i),s=sx(i);if(t==='k'){g.strokeStyle='#c7c07a';g.lineWidth=.9;for(let k=0;k<12;k++){const a=x+s*(r()-.5)*44,b=y+(r()-.5)*40;g.beginPath();g.moveTo(a-2,b);g.lineTo(a-2.6,b-5);g.moveTo(a,b);g.lineTo(a,b-6.5);g.moveTo(a+2,b);g.lineTo(a+2.8,b-5);g.stroke()}}
    else if(t!=='d'||r()<.4)for(let k=0;k<(t==='m'?7:3);k++){const a=x+s*(r()-.5)*44,b=y+(r()-.5)*40,z=1.6+r()*2.6;poly([[a-z,b+z*.5],[a-z*.4,b-z*.7],[a+z*.6,b-z*.5],[a+z,b+z*.5]],L.rk[0]);poly([[a-z,b+z*.5],[a-z*.4,b-z*.7],[a+z*.1,b-z*.6],[a-z*.1,b+z*.5]],L.rk[1])}}
  /* 길·다리 */
  const RD=roadsOf(st),J=i=>{const r=R(i);if('cbva'.includes(m[i]))return[X(i),Y(i)];return[X(i)+sx(i)*(r()-.5)*13,Y(i)+(r()-.5)*13]};
  const trace=p=>{const q0=p.map(J);g.beginPath();g.moveTo(...q0[0]);for(let k=1;k<q0.length-1;k++){const a=q0[k],b=q0[k+1];g.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}g.lineTo(...q0[q0.length-1])};
  g.lineCap='round';g.lineJoin='round';
  for(const[c,wd,al]of[['#2a2415',5.4,.42],[L.road,3.4,1]]){g.strokeStyle=c;g.lineWidth=wd;g.globalAlpha=al;for(const p of RD){trace(p);g.stroke()}}g.globalAlpha=1;
  for(let i=0;i<N;i++)if(m[i]==='b'){const nb=NB0[i],ok=j=>'pvcbhfauidk'.includes(m[j]),A=nb.filter(j=>X(j)<X(i)-9&&ok(j)),B=nb.filter(j=>X(j)>X(i)+9&&ok(j));const on=RD.find(p=>p.includes(i)),k=on?on.indexOf(i):-1;let a=on&&k>0?on[k-1]:-1,b=on&&k<on.length-1?on[k+1]:-1;if(a<0||a===b)a=A.find(j=>j!==b)??a;if(b<0)b=(a>=0&&X(a)>X(i)?A:B)[0]??-1;const c=[X(i),Y(i)],e=j=>j<0||j===undefined?null:[(X(j)+c[0])/2,(Y(j)+c[1])/2],pa=e(a),pb=e(b);
    const go=(col,wd,dx=0,dy=0)=>{g.strokeStyle=col;g.lineWidth=wd;g.lineCap='butt';g.beginPath();if(pa){g.moveTo(pa[0]+dx,pa[1]+dy);g.lineTo(c[0]+dx,c[1]+dy)}else g.moveTo(c[0]+dx,c[1]+dy);if(pb)g.lineTo(pb[0]+dx,pb[1]+dy);g.stroke()};
    g.globalAlpha=.35;go('#0b1a22',12,3,5);g.globalAlpha=1;go('#6d675c',12);go('#a8a294',10);go('#57544d',7);go('#e9e2cc',.9)}
  /* 건물 */
  const bx=(x,y,w,d,h,roof,wall)=>{g.globalAlpha=.3;poly([[x,y+d],[x+w,y+d],[x+w+h*.6,y+d+h*.35],[x+w+h*.6,y+h*.35],[x+w,y]],'#10140a');g.globalAlpha=1;g.fillStyle=wall;g.fillRect(x,y-h+d,w,h);g.fillStyle=roof;g.fillRect(x,y-h,w,d);if(fine){g.fillStyle='#ffffff30';g.fillRect(x,y-h,w,.9);if(h>7){g.fillStyle='#fff6c455';for(let a=1.4;a<w-1;a+=2.4)for(let b=1.6;b<h-1;b+=2.8)g.fillRect(x+a,y-h+d+b,1,1.3)}}};
  const house=(x,y,z,roof)=>{g.globalAlpha=.3;poly([[x+z,y+z*.5],[x+z*1.6,y+z*.8],[x+z*.6,y+z*.9],[x-z*.8,y+z*.7]],'#10140a');g.globalAlpha=1;g.fillStyle='#d9ceb4';g.fillRect(x-z,y-z*.1,z*2,z*.75);poly([[x-z*1.15,y],[x-z*.8,y-z*.75],[x+z*.8,y-z*.75],[x+z*1.15,y]],roof);if(fine){g.fillStyle='#ffffff2c';g.fillRect(x-z*.8,y-z*.75,z*1.6,.8)}};
  const RF=L===LOOK.snow?['#e8eef0','#dbe4e8','#cfd9de']:L.palm?['#d9c19a','#c9ad82','#e4d0ab']:['#a8553c','#b9694a','#8f4a38','#7a6a5b'];
  for(let i=0;i<N;i++){const t=m[i];if(!'cuvia'.includes(t))continue;const r=R(i),x=X(i),y=Y(i),s=sx(i),c=st.cities.find(c=>c.i===i);
    if(t==='v'){const P=[];for(let k=0;k<9;k++){const a=r()*6.28,d=6+r()*15;P.push([x+s*Math.cos(a)*d,y+Math.sin(a)*d*.8,3+r()*1.3,RF[(r()*RF.length)|0]])}P.sort((a,b)=>a[1]-b[1]).forEach(p=>house(...p))}
    else if(t==='c'||t==='u'){const big=c&&c.hq,n=5,cs=9.4;g.globalAlpha=.5;g.fillStyle=L.tn;for(let a=0;a<1;a++){}g.globalAlpha=1;
      for(let yy=0;yy<n;yy++)for(let k=0;k<n;k++){const xx=s>0?k:n-1-k,px=x-n*cs/2+xx*cs,py=y-n*cs/2+yy*cs+2,cd=Math.hypot(px+4-x,py+4-y);if(cd>25||r()<(t==='u'?.3:.1)){r();r();r();continue}
        const hh=t==='u'?2.5+r()*5:(big?15:10)*Math.max(.18,1-cd/24)*(.6+r()*.7)+2,rf=t==='u'&&r()<.6?RF[(r()*RF.length)|0]:['#c9c4b6','#b3afa4','#d8d2c2','#a4a6a4'][(r()*4)|0];bx(px+.8,py+.6,cs-2.4,cs-3.4,hh,rf,t==='u'?'#a39a86':['#8c8a80','#7c8288','#9a917f'][(r()*3)|0])}
      if(c&&c.port){g.fillStyle='#8b8577';g.fillRect(x-26,y+17,52,5);for(const d of[-15,2,17]){g.strokeStyle='#d8893a';g.lineWidth=1.5;g.beginPath();g.moveTo(x+d,y+18);g.lineTo(x+d,y+6);g.lineTo(x+d+9,y+9);g.moveTo(x+d-3,y+18);g.lineTo(x+d,y+6);g.stroke()}}
      if(c&&c.rail){g.strokeStyle='#4d473d';g.lineWidth=1;for(const d of[17,20.5,24]){g.beginPath();g.moveTo(x-26,y+d);g.lineTo(x+26,y+d);g.stroke()}g.fillStyle='#8a4b36';g.fillRect(x-12,y+15.4,15,3);g.fillStyle='#4f6470';g.fillRect(x+5,y+19,14,3)}}
    else if(t==='i'){g.globalAlpha=.55;g.fillStyle='#8f897b';g.fillRect(x-20,y-13,40,30);g.globalAlpha=1;bx(x-17,y-6,15,8,6,'#8a9096','#6d7175');bx(x+1,y-9,15,7,8,'#a07b5e','#7d624c');if(fine){g.fillStyle='#ffffff55';for(let k=0;k<4;k++)g.fillRect(x-16+k*3.8,y-12,1.6,8)}for(let k=0;k<3;k++){const a=x-14+k*9,b=y+12;g.globalAlpha=.3;el(a+2,b+1.6,4,2.4,'#10140a');g.globalAlpha=1;el(a,b,3.7,2.6,'#8f9698');el(a,b-2.6,3.7,2.6,'#d3d7d6')}g.fillStyle='#70665a';g.fillRect(x+13,y-26,2.6,18);g.fillStyle='#c4523f';g.fillRect(x+13,y-26,2.6,3)}
    else if(t==='a'){g.save();g.translate(x,y);g.scale(s,1);g.rotate(-.42);g.globalAlpha=.4;g.fillStyle='#8b8a7a';g.fillRect(-29,-12,58,26);g.globalAlpha=1;g.fillStyle='#4b4d4c';g.fillRect(-29,-9,58,8.5);g.fillStyle='#6b6c68';g.fillRect(-24,3.5,48,4);g.fillRect(-20,-1,3,5);g.fillRect(17,-1,3,5);g.fillStyle='#f1efe0';for(let k=-23;k<24;k+=6)g.fillRect(k,-5.1,3.4,.9);for(let k=0;k<4;k++){g.fillRect(-28,-8+k*1.9,3.4,.9);g.fillRect(24.6,-8+k*1.9,3.4,.9)}for(let k=0;k<4;k++){g.fillStyle='#98a09a';g.beginPath();g.arc(-15+k*10,13,3.6,Math.PI,0);g.fill()}g.restore()}}
  /* 가장자리 어둡게 */
  const v=g.createRadialGradient(MW/2,MH/2,MH*.42,MW/2,MH/2,MH*.78);v.addColorStop(0,'#0000');v.addColorStop(1,'#0a120a70');g.fillStyle=v;g.fillRect(0,0,MW,MH);
  g.setTransform(1,0,0,1,0,0);
}
