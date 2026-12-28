/* ---------- 부대 아이콘 ----------
   병과는 테두리 모양과 아이콘 색으로, 종류는 실루엣으로 구분한다. 그림 상자: x -15~15, y -11~8 */
const ROLE={M:{n:'기동',c:'#ffffff'},F:{n:'화력',c:'#ffe27a'},D:{n:'방공',c:'#9df3ff'},E:{n:'전자·감시',c:'#efc4ff'},S:{n:'지휘·지원',c:'#c9f5b0'},N:{n:'해군',c:'#ffffff'},A:{n:'항공',c:'#ffffff'},I:{n:'시설',c:'#ffffff'}};
const ROLEK={};
for(const[r,ks]of Object.entries({M:'inf arm ifv eng mar abn sof',F:'spg mlrs msl cdm atg fpv',D:'sam shd abm itc',E:'rdr jam dcy',S:'cp sup mnt wing dep site',N:'ddg ffg ssk usv lst',A:'ftr ftrH ftrS eww hel lm uav aew trn tnk bmb',I:'fG fA fS fM ref pwr npp sub'}))for(const k of ks.split(' '))ROLEK[k]=r;
/* 확대했을 때 붙는 짧은 이름 */
const SHORT={inf:'보병',arm:'전차',eng:'공병',spg:'자주포',msl:'미사일',sam:'지대공',shd:'대공포',rdr:'레이더',jam:'재머',dcy:'기만체',cp:'지휘소',sup:'보급',wing:'비행단',mnt:'정비',sof:'특수부대',abn:'공수부대',site:'건설 중',dep:'보급기지',abm:'요격포대',mar:'해병',ftrH:'제공기',ftrS:'스텔스',eww:'전자전기',ftr:'경전투기',hel:'헬기',lm:'자폭드론',uav:'정찰기',aew:'조기경보',trn:'수송기',tnk:'급유기',ddg:'구축함',ffg:'호위함',ssk:'잠수함',usv:'무인정',lst:'상륙함',ifv:'장갑차',mlrs:'다연장',atg:'대전차',fpv:'FPV드론',itc:'요격드론',cdm:'대함',bmb:'폭격기',fG:'지상공장',fA:'항공공장',fS:'조선소',fM:'탄약공장',ref:'정유소',pwr:'화력발전',npp:'원전',sub:'변전소'};
const{ICON,AIRS,FRAME}=(()=>{
const FRAME={
  M:'<rect class="bd" x="-20" y="-14" width="40" height="28" rx="4"/>',
  F:'<path class="bd" d="M-20 -6L-12 -14H12L20 -6V11Q20 14 17 14H-17Q-20 14 -20 11Z"/>',
  D:'<path class="bd" d="M-20 11V-3C-20 -11 -11 -15.5 0 -15.5S20 -11 20 -3V11Q20 14 17 14H-17Q-20 14 -20 11Z"/>',
  E:'<path class="bd" d="M-22 0L-14 -14H14L22 0L14 14H-14Z"/>',
  S:'<rect class="bd" x="-20" y="-14" width="40" height="28" rx="13"/>',
  N:'<path class="bd" d="M-22 -13H22L15 11Q14 14 11 14H-11Q-14 14 -15 11Z"/>'
};
const L=(d,w=2.2)=>`<path d="${d}" fill="none" stroke-width="${w}"/>`,P=d=>`<path d="${d}"/>`,C=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}"/>`;
const DK=(...a)=>`<g class="dk">${a.join('')}</g>`,wheels=(xs,y=6,r=2.6)=>xs.map(x=>C(x,y,r)).join('')+DK(...xs.map(x=>C(x,y,r*.42)));
const man=(x,y,z=1)=>`<g transform="translate(${x},${y}) scale(${z})">${P('M-4.6 -4.2A4.6 4.8 0 0 1 4.6 -4.2H6V-2.6H-6V-4.2Z')}${P('M-3 -1.8H3V.4Q3 2 0 2T-3 .4Z')}${P('M-7 9.5V6.5Q-7 3 -3 3H3Q7 3 7 6.5V9.5Z')}</g>`;
const truck=P('M-15 3.6H15V1Q15 -.6 14 -1.8L11.4 -5H6V1.6H-15Z')+DK(P('M8 -3.4H10.7L12.8 -.8H8Z'))+wheels([-11,-5,10]);
const tracks=P('M-15 5Q-15 1.4 -11.5 1.4H11.5Q15 1.4 15 5T11.5 8.4H-11.5Q-15 8.4 -15 5Z')+DK(C(-10.5,5,1.7),C(-5.2,5,1.7),C(0,5,1.7),C(5.2,5,1.7),C(10.5,5,1.7));
const quad=(z=1)=>`<g transform="scale(${z})">${L('M-7.5 -6L7.5 6M7.5 -6L-7.5 6',2.6)}<rect x="-3.6" y="-2.8" width="7.2" height="5.6" rx="1.4"/>${L('M-13 -7H-3.4M3.4 -7H13M-13 5.2H-3.4M3.4 5.2H13',2)}</g>`;
const sea=L('M-15 7.6q2.5 -2.6 5 0t5 0t5 0t5 0t5 0t5 0',1.7);
const ICON={
  /* 기동 */
  inf:man(-8.6,0,.82)+man(8.6,0,.82)+man(0,-1,1),
  arm:tracks+P('M-9.5 .6V-3.4L-6.5 -6.8H4L7 -3.4V.6Z')+L('M6 -3.6H16.5',2.8)+P('M-4.5 -9.4H.5V-6.8H-4.5Z'),
  ifv:P('M-15 3.4V-.5L-11 -4.6H5.5L15 .4V3.4Z')+P('M-6.5 -5.4V-9H1V-5.4Z')+L('M1 -7.6H9.5',1.7)+wheels([-11,-4,3.6,10.8],5.6,2.9),
  eng:tracks+P('M-10.5 .6V-9.5H-.5L1.5 -4.5H7.5V.6Z')+DK(P('M-8 -7.4H-2L-.6 -4H-8Z'))+P('M11.5 -8Q15.5 -3 15.8 7.4H12.4Q13 0 9.6 -5Z'),
  mar:man(-6.5,-.5,1)+L('M7.5 -6.5V7M3.8 -2.8H11.2M1.8 2Q2.4 7.4 7.5 7.6T13.2 2',2.3)+`<circle cx="7.5" cy="-8.3" r="2" fill="none" stroke-width="1.7"/>`,
  abn:P('M-14.5 -2.5Q-13 -11.5 0 -11.5T14.5 -2.5Q11.8 -4.6 9.4 -2.5Q7 -4.6 4.6 -2.5Q2.3 -4.6 0 -2.5Q-2.3 -4.6 -4.6 -2.5Q-7 -4.6 -9.4 -2.5Q-11.8 -4.6 -14.5 -2.5Z')+L('M-13.5 -2L-1.4 3M13.5 -2L1.4 3M-4.6 -2L-.6 3M4.6 -2L.6 3',.9)+C(0,3.4,2.1)+P('M-3 8.8V7Q-3 5.6 0 5.6T3 7V8.8Z'),
  sof:P('M-1.9 -11.8H1.9V-3.6H-1.9Z')+P('M-6.4 -4.4H6.4V-2.2H-6.4Z')+P('M-2.9 -1.8H2.9V4.4L0 9.4L-2.9 4.4Z')+L('M-13.5 -4.5L-9.4 0L-13.5 4.5M13.5 -4.5L9.4 0L13.5 4.5',2.1),
  /* 화력 */
  spg:tracks+P('M-12 .6V-5H1.5L3.5 .6Z')+L('M-2 -4L14 -10.6',3)+L('M12.6 -10L15.4 -11.2',4.4),
  mlrs:P('M-15 3.4H14.6V.2L11.5 -3.4H7V1.2H-15Z')+wheels([-11,-5,10])+`<g transform="rotate(-24 -4 -3)"><rect x="-15" y="-8.6" width="20" height="8.8" rx=".8"/>${DK(C(2,-6.4,1.2),C(2,-2.2,1.2),C(-2.4,-6.4,1.2),C(-2.4,-2.2,1.2),C(-6.8,-6.4,1.2),C(-6.8,-2.2,1.2),C(-11.2,-6.4,1.2),C(-11.2,-2.2,1.2))}</g>`,
  msl:P('M-15 3.6H15V1.2H-15Z')+wheels([-11.5,-6,5.5,11])+`<g transform="rotate(-33 -8 0)"><path d="M-11 -4.4H8Q14 -4 16 -1.7Q14 .6 8 1H-11Z"/><path d="M-11 -4.4L-14.6 -7.4V4L-11 1Z"/>${DK(P('M5.5 -4.4H7.3V1H5.5Z'))}</g>`,
  cdm:`<g transform="translate(0,-3.4) rotate(-12)"><path d="M-12 -2.3H7Q12.5 -2 15 0Q12.5 2 7 2.3H-12Z"/><path d="M-12 -2.3L-15 -6H-10.5L-6.5 -2.3ZM-12 2.3L-15 6H-10.5L-6.5 2.3ZM-2 -2.3L-5 -5.6H-1.6L3 -2.3ZM-2 2.3L-5 5.6H-1.6L3 2.3Z"/></g>`+sea,
  atg:L('M-13 -2.8L8 -8',5)+P('M8.6 -11.6L16 -10L10.6 -4.6Z')+L('M-3 -4.4L-9.5 7.8M-2.6 -4.4L5 7.8M-2.8 -4.4L-2.4 7.8',2),
  fpv:quad(1.05)+DK(C(0,0,1.4)),
  /* 방공 */
  sam:P('M-15 3.6H15V1.2H-15Z')+wheels([-11,-5.5,5.5,11])+[0,1,2].map(i=>`<g transform="translate(${-9+i*7.4},1) rotate(-60)"><path d="M0 -1.7H9L12.4 0L9 1.7H0Z"/></g>`).join(''),
  shd:tracks+P('M-7.5 .6V-3.8Q-7.5 -6.2 -5 -6.2H2.4Q4.6 -6.2 4.6 -3.8V.6Z')+L('M1 -4.8L12.6 -12M4 -1.6L15.6 -8.8',2)+L('M-6 -7V-9.4M-9.6 -10.2Q-6 -7.4 -2.4 -10.2',1.8),
  abm:P('M-2.6 8.6V-3.4Q-2.4 -8 0 -10.6Q2.4 -8 2.6 -3.4V8.6Z')+P('M-2.6 3L-6.2 6.4V8.8H-2.6ZM2.6 3L6.2 6.4V8.8H2.6Z')+L('M-14 3.4A14.4 14.4 0 0 1 -5.6 -9.8M14 3.4A14.4 14.4 0 0 0 5.6 -9.8',2.6),
  itc:`<g transform="translate(0,-1.4)">${quad(.68)}</g>`+L('M-14.5 -5V-10H-9M9 -10H14.5V-5M14.5 2.6V7.6H9M-9 7.6H-14.5V2.6',2.3),
  /* 전자·감시 */
  rdr:P('M-12.5 -8.4Q-12.4 3.6 2.6 5Z')+L('M-5 -1.8L3.4 -8',1.8)+C(4,-8.4,2)+P('M-6.6 3L-10 8.6H2.6L-1.6 4.2Z')+L('M8 -4.6Q11.4 -1 9.4 3.4M11.6 -7Q17 -1 13.6 5.6',1.9),
  jam:L('M0 -8.5V8M-4.6 8L0 -3L4.6 8',2)+C(0,-9,2.2)+P('M-8.4 -9.6L-14.4 -.6H-10.6L-13 7L-5.8 -3H-9.6Z')+P('M8.4 -9.6L14.4 -.6H10.6L13 7L5.8 -3H9.6Z'),
  dcy:`<g stroke-dasharray="2.6 2" fill="none" stroke-width="1.8"><path d="M-14.5 1.4H14.5V5H-14.5Z"/><path d="M-9 1L-3.4 -9L-.4 -7.4L-5.4 1M-1.6 1L4 -9L7 -7.4L2 1"/></g>`+`<text class="ictx" x="11" y="-2.6">?</text>`,
  /* 지휘·지원 */
  cp:L('M-8.4 8.6V-11',2.4)+P('M-7.6 -11H13L9.4 -5.6L13 -.2H-7.6Z')+DK(P('M1.4 -9.6L2.5 -7H5.2L3.1 -5.3L3.9 -2.7L1.4 -4.3L-1.1 -2.7L-.3 -5.3L-2.4 -7H.3Z')),
  sup:truck+P('M-15 -8.6H4.4V.6H-15Z')+DK(P('M-6.2 -8.6H-4.4V.6H-6.2Z'),P('M-15 -4.8H4.4V-3.4H-15Z')),
  mnt:`<g transform="rotate(-38) scale(1.06)"><path d="M-14.4 -3.6Q-12 -6.4 -8 -5Q-5.8 -4 -5.2 -2H5.2Q5.8 -4 8 -5Q12 -6.4 14.4 -3.6L10 -2.3V2.3L14.4 3.6Q12 6.4 8 5Q5.8 4 5.2 2H-5.2Q-5.8 4 -8 5Q-12 6.4 -14.4 3.6L-10 2.3V-2.3Z"/></g>`,
  wing:P('M-13.6 -11H.6L-1.4 -5H-11.6Z')+DK(P('M-10.8 -9.4H-7.4V-6.8H-10ZM-6 -9.4H-1.6L-2.6 -6.8H-6Z'))+P('M-9.4 -4.2H-3.6L-2.6 8.6H-10.4Z')+`<g transform="translate(8,1.6) rotate(-90) scale(.56)"><path d="M14 0L5 -2.4L-1 -11L-5 -11L-2.6 -2.4L-10 -2.4L-13 -6.4H-15V6.4H-13L-10 2.4L-2.6 2.4L-5 11L-1 11L5 2.4Z"/></g>`,
  dep:P('M-15 8.4V-3.6L0 -11L15 -3.6V8.4Z')+DK(P('M-9 -1H9V8.4H-9Z'))+P('M-7.4 3.6H-.6V8.4H-7.4ZM.8 3.6H7.6V8.4H.8ZM-3.4 -.6H3.4V2.8H-3.4Z'),
  site:L('M-7 8.6V-10.4M-13 -7H14M-7 -10.8L10 -7M-7 -10.8L-13 -7',2)+L('M9.4 -7V-1.6',1.4)+P('M6 -1.6H12.8V3.4H6Z')+L('M-12 8.4H13',2.4),
  /* 해군 */
  ddg:P('M-16 2.2H16.4L12.4 8.4H-13.4Z')+P('M-9.4 1.4V-3.4H-6V-7.2H2.2L4.4 1.4Z')+L('M-2.6 -7V-11.6M-5.6 -9.6H.4',1.8)+P('M7 1.4V-1.2H11V1.4Z')+L('M10.4 -.6L15.2 -2',1.5)+DK(P('M-4.4 -5.6H-.4V-2.4H-4.4Z')),
  ffg:P('M-15.6 2.6H15.6L11.6 8.4H-12.6Z')+P('M-1.6 1.8V-4.2H5.4L7.4 1.8Z')+L('M2 -4V-8.6',1.8)+L('M-14 -7.4H-3',1.5)+P('M-10.8 -1.6Q-10.8 -5.4 -7.4 -5.4Q-4.2 -5.4 -4.2 -2.6V-.8H-9L-14.6 -2.6V-3.8H-10.8Z'),
  ssk:P('M-12.4 3.2Q-12 -1 -5 -1H8.6Q15.8 -.6 15.8 3.2T8.6 7.4H-5Q-12 7.4 -12.4 3.2Z')+P('M-1.6 -.6V-6.8H5.4L6.6 -.6Z')+L('M1 -6.6V-10.6H4.4',1.6)+P('M-15.6 -1.4H-13.2V7.8H-15.6Z')+L('M-13.4 3.2H-11',2.4),
  usv:P('M-13.6 1.8H8.6L15.6 -2.4L11 7.2H-10.6Z')+P('M-7.6 1.2V-3.2H1.4L4.6 1.2Z')+L('M-4.4 -3V-9.4',1.6)+L('M-8.2 -8Q-4.4 -12.6 -.6 -8',1.6)+DK(P('M-5 -1.8H.8L2.4 .2H-5Z')),
  lst:P('M-16 -1.4H10.6L16.4 7.6H-13Z')+P('M-14.6 -2V-9.4H-7V-2Z')+L('M-10.8 -9V-11.8',1.6)+`<g transform="translate(3.4,-4.4) scale(.42)">${tracks+P('M-9.5 .6V-3.4L-6.5 -6.8H4L7 -3.4V.6Z')+L('M6 -3.6H16.5',3.4)}</g>`+L('M11 -1.4L17 4.4',1.8)+DK(P('M-10 1.6H8.4L9.6 3.4H-9.2Z')),
  /* 시설 */
  fG:P('M-15 8.4V-2L-7.6 -6.8V-2L-.2 -6.8V-2L7.2 -6.8V-11H11.4V8.4Z')+DK(P('M-11.6 1.6H-7.6V4.8H-11.6ZM-4.4 1.6H-.4V4.8H-4.4ZM2.8 1.6H6.8V4.8H2.8Z')),
  fA:P('M-15 8.4V0Q-15 -8.6 -2 -8.6T11 0V8.4Z')+DK(`<g transform="translate(-2,1.6) rotate(-90) scale(.6)"><path d="M14 0L5 -2.4L-1 -13L-5 -13L-2.6 -2.4L-10 -2.4V2.4L-2.6 2.4L-5 13L-1 13L5 2.4Z"/></g>`),
  fS:P('M-15 3.4H8.4L13.4 .2L10.4 8.4H-12Z')+L('M-8 3V-11H8M-8 -5.6L-2 -11',2)+L('M6 -11V-4.6',1.4)+P('M3.4 -4.6H8.6V-.8H3.4Z'),
  fM:[-9.6,0,9.6].map(x=>P(`M${x-3.4} 8.4V-3.4Q${x-3.2} -8 ${x} -11Q${x+3.2} -8 ${x+3.4} -3.4V8.4Z`)+DK(P(`M${x-3.4} 3.6H${x+3.4}V5.2H${x-3.4}Z`))).join(''),
  ref:P('M-15 8.4V-3Q-15 -5.4 -10 -5.4T-5 -3V8.4Z')+P('M-3.4 8.4V.6H4.4V8.4Z')+L('M8 8.4V-6.4M12.4 8.4V-3',2.6)+P('M8 -12.4Q11.4 -9.4 9.8 -7H6.2Q4.8 -9 8 -12.4Z')+DK(P('M-15 .4H-5V2H-15Z')),
  pwr:P('M-15 8.4V-1.4H1V8.4Z')+P('M3.6 8.4L4.6 -7.4H8.2L9.2 8.4ZM10.4 8.4L11.2 -4.4H14.2L15 8.4Z')+L('M6.4 -10.4Q9 -13 12.4 -10.6',2)+DK(P('M-6 .2L-10.6 4.4H-7.6L-9 7.6L-4 3.2H-7Z')),
  npp:P('M-14.6 8.4Q-10.4 0 -13 -7.4H-2.6Q-5.2 0 -1 8.4Z')+P('M1.4 8.4V1.4Q1.4 -4.6 8 -4.6T14.6 1.4V8.4Z')+L('M-11 -10.4Q-7.8 -13 -4.4 -10.4',2)+DK(C(8,2.4,1.5),P('M8 1.2L6.2 -2.2H9.8ZM6.9 3L3.2 3.2L5 6.4ZM9.1 3L12.8 3.2L11 6.4Z')),
  sub:P('M2.6 -11.6L-8 -.4H-1.4L-4.4 8.6L8 -3.4H1.2Z')+L('M-13.6 8V-7M-16 -4H-11.2M13.6 8V-7M11.2 -4H16',2)
};
/* 항공기: 위에서 본 모양. 앞이 오른쪽 */
const AIRS={
  ftr:P('M17 0L8 -2.2L2 -2.6L-5 -10.4H-8.4L-6.4 -2.6L-11 -2.6L-14 -6.4H-16.4L-14.6 0L-16.4 6.4H-14L-11 2.6L-6.4 2.6L-8.4 10.4H-5L2 2.6L8 2.2Z'),
  ftrH:P('M20 0L11 -2.8L5 -3.6L-5 -14.6H-9.6L-8 -4.6H-11L-16 -9.6H-19L-17 -3.4V3.4L-19 9.6H-16L-11 4.6H-8L-9.6 14.6H-5L5 3.6L11 2.8Z')+DK(P('M-16.6 -3H-9V-1.4H-16.6ZM-16.6 1.4H-9V3H-16.6Z')),
  ftrS:P('M18 0L9 -4.4L3 -5L-7 -14.4L-10.6 -11L-9 -5.4L-13 -9.8L-16.6 -7L-13.4 0L-16.6 7L-13 9.8L-9 5.4L-10.6 11L-7 14.4L3 5L9 4.4Z')+DK(P('M10 0L3 -2.4L-8 0L3 2.4Z')),
  eww:P('M19 0L10 -2.4L4 -3L-5 -13H-9L-7.4 -3.6H-11L-15 -8H-18L-16.4 0L-18 8H-15L-11 3.6H-7.4L-9 13H-5L4 3L10 2.4Z')+P('M-4 -15.4H3V-12.4H-9V-15.4ZM-4 15.4H3V12.4H-9V15.4Z')+`<path class="bolt" d="M4 -5L-4 .8H.2L-3 6L6 -.9H1.6Z"/>`,
  bmb:P('M11 0L-7.6 -20H-12.6L-8 -10.6L-12.4 -6.4L-7.4 -2.6L-10.4 0L-7.4 2.6L-12.4 6.4L-8 10.6L-12.6 20H-7.6Z')+DK(P('M6.6 0L-1.4 -4.4V4.4Z')),
  hel:`<circle class="rot" r="13.6" cx="1"/>`+P('M12.6 0Q12 -4.6 4 -5Q-3 -5 -5 -1.6L-17 -1.2V-5.4H-19.4V5.4H-17V1.2L-5 1.6Q-3 5 4 5Q12 4.6 12.6 0Z')+`<path d="M-8.6 -9.6L10.6 9.6M-8.6 9.6L10.6 -9.6" fill="none" stroke-width="2.2" class="bl"/>`,
  lm:P('M15.6 0L-9 -13H-12L-9.4 0L-12 13H-9Z')+DK(C(2,0,2.4))+`<path d="M-12.6 -5V5" fill="none" stroke-width="2" class="bl"/>`,
  uav:P('M14 0Q13 -2.6 8 -2.4H4L1.8 -19.4H-1.6L-2.4 -2.2L-10.4 -1.6L-14.6 -7.4H-16.8L-14.6 0L-16.8 7.4H-14.6L-10.4 1.6L-2.4 2.2L-1.6 19.4H1.8L4 2.4H8Q13 2.6 14 0Z'),
  aew:P('M18.6 0Q17 -2.6 12 -2.8H6L-2 -17.6H-6L-3 -2.8H-12L-15.6 -8H-18L-16.8 0L-18 8H-15.6L-12 2.8H-3L-6 17.6H-2L6 2.8H12Q17 2.6 18.6 0Z')+`<circle cx="-2.6" cy="0" r="7.4"/>`+DK(P('M-9.4 -1.4H4.2V1.4H-9.4Z')),
  trn:P('M19 0Q17.4 -4 12 -4.2H5.6L3.6 -20H-1.8L-2.6 -4.2L-12 -3L-14.4 -9.4H-18.4L-17.4 0L-18.4 9.4H-14.4L-12 3L-2.6 4.2L-1.8 20H3.6L5.6 4.2H12Q17.4 4 19 0Z')+P('M2 -9.6H7.4V-7H2ZM1.6 -15.6H7V-13H1.6ZM2 9.6H7.4V7H2ZM1.6 15.6H7V13H1.6Z')+DK(P('M-8 -1.6H-2V1.6H-8ZM0 -1.6H6V1.6H0Z')),
  tnk:P('M19 0Q17.4 -3 12 -3.2H6.4L-5 -18.6H-9.4L-4.6 -3.2H-12L-15.6 -8.6H-18.4L-17 0L-18.4 8.6H-15.6L-12 3.2H-4.6L-9.4 18.6H-5L6.4 3.2H12Q17.4 3 19 0Z')+`<path d="M-17 0H-25M-25 -3V3" fill="none" stroke-width="2" class="bl"/><path d="M-8 -18V-22M-8 18V22" fill="none" stroke-width="2" class="bl"/>`+DK(P('M-2.4 -2H-.2L2 .6H3.6L0 2.4H-2.4Z'))
};
return{ICON,AIRS,FRAME};
})();
const TC={B:['#2f72e4','#173a80'],R:['#df4034','#7d1b14']};
const FIC=k=>U[k].d==='f';
const roleC=k=>ROLE[ROLEK[k]||'M'].c;
/* 지도 기호: 모형 대신 쓰는 납작한 표식. 아래로 두께를 준다 */
function symbol(u){
  const k=u.k,[c,dk]=TC[u.s],r=ROLEK[k]||'M';
  if(r==='A'){const g=AIRS[k]||AIRS.ftr,f=u.s==='B'?1:-1;return`<g class="bd air" style="--dk:${dk}" transform="scale(${f},1)" fill="${c}">${g}</g>`}
  if(r==='I')return`<rect x="-19" y="-11.4" width="38" height="29" rx="2" fill="#0c0f0a"/><rect class="bd" x="-19" y="-15" width="38" height="29" rx="2" fill="${dk}" stroke="#ffffffb0" stroke-width="1.4"/><g class="ic" style="--dk:${dk}" fill="#fff" stroke="#fff" transform="translate(0,-1.4) scale(.94)">${ICON[k]}</g>`;
  return`<g fill="${dk}" stroke="#0c0f0a" stroke-width="1.6" transform="translate(0,3.4)">${FRAME[r].replace('class="bd"','')}</g><g fill="${c}" stroke="#0c0f0a" stroke-width="1.6">${FRAME[r]}</g><g class="ic" style="--dk:${dk}" fill="${roleC(k)}" stroke="${roleC(k)}" transform="translate(0,-1.6)">${ICON[k]||''}</g>`;
}
const ALT=36;   // 비행 높이
/* 지도에 세우는 부대: 모형(.mdl)과 기호(.sym)를 함께 넣고 화면 설정에 따라 하나만 보인다 */
function marker(u){
  const k=u.k,m=modelImg(k,u.s),z=m.air?1.24:1,bw=m.slab?32:26,by=m.slab?16.5:m.air?15:14;
  const alt=m.air?`<g class="alt"><path d="M0 6V${ALT-3}"/><ellipse cx="3" cy="${ALT}" rx="17" ry="7"/></g>`:'';
  return`<g class="sz">${alt}<ellipse class="mring" cy="1" rx="${m.slab?29:22}" ry="${m.slab?19:14.6}"/>${m.air||m.sea?'':`<ellipse class="msh" cx="${m.slab?7:6}" cy="-2" rx="${m.slab?26:20}" ry="${m.slab?15:12}"/>`}
<image class="mdl" href="${m.u}" x="${-m.ox*z}" y="${-m.oy*z}" width="${m.w*z}" height="${m.h*z}"/><g class="sym">${symbol(u)}</g>
<ellipse class="rvb" rx="24" ry="16.4" cy="1"/><g class="bar"><rect x="${-bw/2-1}" y="${by-1}" width="${bw+2}" height="5" rx="2.5" fill="#0a0d08d0"/><rect class="hp" x="${-bw/2}" y="${by}" width="${bw}" height="3" rx="1.5"/></g>${EMIT.has(k)?'<g class="emi"><path d="M21 -17a6 6 0 0 1 0 9M25 -21a12 12 0 0 1 0 17"/></g>':''}</g>`;
}
/* 이름표: 부대 이름과 체력 막대를 한 판에 담는다. 크기는 화면 픽셀 기준이라 확대해도 비슷하게 보인다(--tk).
   t 글자, q 체력 비율(없으면 막대 없음), sub 둘째 줄(예상 피해·공격 가능) */
const tagW=t=>[...t].reduce((a,c)=>a+(c===' '?3:c.charCodeAt(0)>255?9.6:6.4),8);
function tagSvg(t,q,sub){
  const w=Math.max(tagW(t),sub?tagW(sub):0),x=-w/2,hp=q!=null,y=sub?10.4:0;
  return`<rect class="tp" x="${x.toFixed(1)}" y="0" width="${w.toFixed(1)}" height="${(hp?15.4:12.6)+y}" rx="2.8"/><text y="9.9">${t}</text>${sub?`<text class="sb" y="20.2">${sub}</text>`:''}${hp?`<rect class="tb" x="${(x+2).toFixed(1)}" y="${11.8+y}" width="${(w-4).toFixed(1)}" height="2.3" rx="1.1"/><rect class="hp${q<.35?' lo':q<.7?' md':''}" x="${(x+2).toFixed(1)}" y="${11.8+y}" width="${((w-4)*Math.max(0,q)).toFixed(1)}" height="2.3" rx="1.1"/>`:''}`;
}
/* 목록·생산·규칙표에 쓰는 작은 그림 */
function iconSvg(k,s='B',z=30){
  const[c,dk]=TC[s],r=ROLEK[k]||'M';
  const g=r==='A'?`<g class="air" style="--dk:${dk}" fill="${c}" transform="scale(.78)">${AIRS[k]}</g>`:r==='I'?`<rect x="-19" y="-15" width="38" height="29" rx="2" fill="${dk}"/><g class="ic" style="--dk:${dk}" fill="#fff" stroke="#fff" transform="translate(0,1)">${ICON[k]}</g>`:`<g fill="${c}">${FRAME[r].replace('class="bd"','')}</g><g class="ic" style="--dk:${dk}" fill="${roleC(k)}" stroke="${roleC(k)}" transform="translate(0,1)">${ICON[k]}</g>`;
  return`<svg class="uic" viewBox="-23 -17 46 34" width="${z}" height="${Math.round(z*.74)}" aria-hidden="true">${g}</svg>`;
}
