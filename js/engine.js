const W=25,H=22,LH=17,N=W*H,S=30,R3=Math.sqrt(3),HD=R3*S,MAXT=25,MID=12,NS='http://www.w3.org/2000/svg';
/* 축척: 헥스 1칸 ≈ 10km, 1턴 ≈ 2일(25턴 ≈ 7주). 사거리는 실제 무기 기준(괄호 안은 참고 실물). */
const RG={spg:[1,4]/*155mm 24~40km*/,mlrs:[2,8]/*GMLRS·천무 15~80km*/,msl:[3,30]/*SRBM 300km+*/,cdm:[2,20]/*해안 대함 200~300km*/,shipSsm:[2,15]/*함대함 120~200km*/,
  cm:30/*공중발사 순항미사일 1000km+*/,atg:1/*대전차미사일 4~8km*/,asw:{ffg:3,ddg:2}/*함재 헬기·소나 20~30km*/,fpv:[1,2]/*FPV 10~20km*/,torp:3/*어뢰 30~50km*/,ngf:2/*함포 24~37km*/,
  sam:8,samLow:3/*지대공 100~150km, 저공은 수평선 제한*/,a2a:6/*공대공 60km+*/,sead:6/*대레이더 50~150km*/,strike:3/*활강·정밀유도폭탄 20~100km*/,asm:6/*공대함*/,hel:2/*JAGM·스파이크 NLOS 16~30km*/};
const ICP={abm:.7,sam:.6,ffg:.4,shd:.3,max:3,ABR:8};
const SAM_RAD=10,RDR_RAD=15,RDR_CB=6,JAM_R=3,AEW_RAD=25,CP_R=5,HQ_R=3,SUP_R=2,CITY_SUP=3;
const T={p:{n:'평지',c:1,d:1},f:{n:'숲',c:2,d:1.35},h:{n:'언덕',c:2,d:1.5},c:{n:'도시',c:1,d:1.6},w:{n:'강',c:99,d:1},b:{n:'다리',c:1,d:.85},a:{n:'비행장',c:1,d:1.2},v:{n:'마을',c:1,d:1.3},i:{n:'산업지구',c:1,d:1.3},s:{n:'바다',c:99,d:1},
  m:{n:'산지',c:3,d:1.9},d:{n:'사구',c:2,d:1.1},u:{n:'시가지',c:1,d:1.5},k:{n:'습지',c:2,d:.95},e:{n:'결빙 수면',c:2,d:.75}};
const FILL={p:'#c3c08f',f:'#6b8851',h:'#b09767',c:'#d8d2bf',w:'#4f88aa',b:'#4f88aa',a:'#a9a797',v:'#cfc6a8',i:'#b7b2a2',s:'#2f6688',m:'#8d8478',d:'#dcc08a',u:'#b5ada0',k:'#8f9a6a',e:'#c9dde6'};
const U={
  inf:{n:'보병',d:'g',atk:4,def:5,mv:3,vis:2,hp:10},
  arm:{n:'기갑',d:'g',atk:7,def:4,mv:5,vis:2,hp:10},
  eng:{n:'공병',d:'g',atk:3,def:4,mv:3,vis:2,hp:8},
  spg:{n:'자주포',d:'g',atk:7,def:2,mv:4,vis:1,hp:8,ret:1},
  msl:{n:'미사일',d:'g',atk:9,def:2,mv:4,vis:1,hp:6,ret:0},
  sam:{n:'방공포',d:'g',atk:0,def:3,mv:2,vis:1,hp:8,ret:1},
  shd:{n:'대공포',d:'g',atk:0,def:4,mv:4,vis:2,hp:8,ret:2},
  rdr:{n:'레이더',d:'g',atk:0,def:2,mv:2,vis:1,hp:6,ret:0},
  jam:{n:'재머',d:'g',atk:0,def:2,mv:3,vis:1,hp:6,ret:0},
  dcy:{n:'기만체',d:'g',atk:0,def:1,mv:3,vis:1,hp:3,ret:0},
  cp:{n:'지휘소',d:'g',atk:0,def:3,mv:2,vis:1,hp:8,ret:1},
  sup:{n:'육군 보급',d:'g',atk:0,def:2,mv:4,vis:1,hp:6,ret:0},
  wing:{n:'비행단',d:'g',atk:0,def:3,mv:0,vis:2,hp:10,ret:1},
  mnt:{n:'정비 트럭',d:'g',atk:0,def:2,mv:4,vis:1,hp:6,ret:0},
  sof:{n:'특수부대',d:'g',atk:8,def:3,mv:3,vis:3,hp:6,ret:3},
  abn:{n:'공수부대',d:'g',atk:5,def:4,mv:3,vis:2,hp:8},
  site:{n:'건설 현장',d:'g',atk:0,def:2,mv:0,vis:1,hp:6},
  dep:{n:'보급기지',d:'g',atk:0,def:3,mv:0,vis:2,hp:10},
  abm:{n:'요격 포대',d:'g',atk:0,def:3,mv:2,vis:1,hp:8},
  mar:{n:'해병',d:'g',atk:5,def:5,mv:3,vis:2,hp:10},
  ftrH:{n:'제공 전투기',d:'a',atk:6,def:6,mv:16,vis:2,hp:10,fuel:1},
  ftrS:{n:'스텔스 전투기',d:'a',atk:6,def:5,mv:16,vis:2,hp:8,fuel:2},
  eww:{n:'전자전기',d:'a',atk:5,def:4,mv:14,vis:2,hp:8,fuel:2},
  ftr:{n:'경전투기',d:'a',atk:6,def:5,mv:16,vis:2,hp:8,fuel:1},
  hel:{n:'공격헬기',d:'a',atk:6,def:3,mv:6,vis:2,hp:6,fuel:3,ammo:2},
  lm:{n:'자폭드론',d:'a',atk:8,def:1,mv:8,vis:1,hp:2,fuel:2},
  uav:{n:'정찰기',d:'a',atk:0,def:1,mv:6,vis:4,hp:4,fuel:8},
  aew:{n:'조기경보기',d:'a',atk:0,def:2,mv:8,vis:2,hp:6,fuel:4},
  trn:{n:'수송기',d:'a',atk:0,def:2,mv:8,vis:2,hp:6,fuel:3},
  tnk:{n:'공중급유기',d:'a',atk:0,def:2,mv:8,vis:2,hp:6,fuel:4},
  ddg:{n:'구축함',d:'n',atk:8,def:5,mv:8,vis:3,hp:10,ret:0,am:4,tp:2},
  ffg:{n:'호위함',d:'n',atk:8,def:4,mv:8,vis:3,hp:8,ret:0,am:2,tp:3},
  ssk:{n:'잠수함',d:'n',atk:10,def:3,mv:5,vis:1,hp:6,ret:0,am:4,tp:0},
  usv:{n:'무인수상정',d:'n',atk:9,def:1,mv:8,vis:1,hp:2,ret:0,am:1,tp:0},
  lst:{n:'상륙함',d:'n',atk:0,def:3,mv:6,vis:2,hp:8,ret:0,am:0,tp:0},
  ifv:{n:'보병전투차',d:'g',atk:5,def:5,mv:5,vis:2,hp:10},
  mlrs:{n:'다연장로켓',d:'g',atk:9,def:2,mv:4,vis:1,hp:6,ret:0},
  atg:{n:'대전차팀',d:'g',atk:5,def:4,mv:3,vis:2,hp:6,ret:2},
  fpv:{n:'FPV 드론팀',d:'g',atk:5,def:2,mv:3,vis:3,hp:4,ret:1},
  itc:{n:'요격드론팀',d:'g',atk:0,def:2,mv:3,vis:2,hp:4,ret:1},
  cdm:{n:'해안 대함미사일',d:'g',atk:9,def:2,mv:4,vis:1,hp:6,ret:0},
  bmb:{n:'폭격기',d:'a',atk:9,def:3,mv:12,vis:2,hp:10,fuel:3},
  fG:{n:'지상장비 공장',d:'f',atk:0,def:4,mv:0,vis:1,hp:12,ret:0},
  fA:{n:'항공기 공장',d:'f',atk:0,def:4,mv:0,vis:1,hp:12,ret:0},
  fS:{n:'조선소',d:'f',atk:0,def:4,mv:0,vis:1,hp:12,ret:0},
  fM:{n:'탄약 공장',d:'f',atk:0,def:3,mv:0,vis:1,hp:10,ret:0},
  ref:{n:'정유소',d:'f',atk:0,def:3,mv:0,vis:1,hp:10,ret:0},
  pwr:{n:'화력발전소',d:'f',atk:0,def:3,mv:0,vis:1,hp:10,ret:0},
  npp:{n:'원자력발전소',d:'f',atk:0,def:7,mv:0,vis:1,hp:14,ret:0},
  sub:{n:'변전소',d:'f',atk:0,def:2,mv:0,vis:1,hp:6,ret:0}
};
const FAC=new Set(['fG','fA','fS','fM','ref','pwr','npp','sub']);
const isFac=u=>U[u.k].d==='f';
const FACR=[['fG',1,2],['fM',3,2],['fA',0,13],['fS',5,16],['ref',2,16],['pwr',0,5],['pwr',3,13],['npp',0,15],['sub',1,5],['sub',2,14]];
const SUB_R=6;
/* munitions: national stockpile, batch = one purchase */
const MU={sh:{n:'포탄',c:4,b:12},rk:{n:'유도로켓',c:7,b:4},bm:{n:'탄도미사일',c:10,b:2},cm:{n:'순항미사일',c:10,b:4},as:{n:'대함미사일',c:8,b:4},sm:{n:'지대공미사일',c:12,b:4},sr:{n:'단거리 대공탄',c:3,b:10},ib:{n:'요격미사일',c:14,b:3},aa:{n:'공대공미사일',c:7,b:6},ag:{n:'공대지 유도탄',c:6,b:6},ar:{n:'대레이더미사일',c:7,b:4},at:{n:'대전차미사일',c:4,b:6},tp:{n:'어뢰',c:7,b:4},dr:{n:'FPV 기체',c:3,b:8},iq:{n:'요격드론',c:2,b:10}};
/* 탄약 생산 시간(턴): 포탄·드론은 빠르고 요격·탄도·순항미사일은 느리다 */
const MUT={sh:1,sr:1,dr:1,iq:1,at:1,rk:2,ag:2,aa:2,ar:2,tp:2,as:2,sm:3,bm:3,cm:3,ib:4};
const MU0={sh:30,rk:6,bm:10,cm:4,as:10,sm:16,sr:20,ib:6,aa:24,ag:16,ar:8,at:12,tp:8,dr:12,iq:12};
const ADVM=new Set(['ib','cm']);
const MAG={spg:{sh:6},mlrs:{rk:2},msl:{bm:2},sam:{sm:4},shd:{sr:6},abm:{ib:4},ddg:{sm:6,as:4,tp:2},ffg:{sr:4,as:2,tp:3},ssk:{tp:4},hel:{at:2},atg:{at:3},fpv:{dr:4},itc:{iq:6},cdm:{as:4},bmb:{cm:4}};
const STM={aam:'aa',agm:'ag',arm:'ar',asm:'as'};
const KMU={fire:'sh',msl:'bm',rkt:'rk',cm:'cm',torp:'tp',asw:'tp',atgm:'at',fpv:'dr'};
/* oil: per takeoff (air), per move (vehicles, ships) */
const OIL={ftr:1.5,ftrH:1.8,ftrS:1.8,eww:1.5,hel:.75,lm:0,uav:.45,aew:1.5,trn:1.5,tnk:2.25,bmb:3,arm:.6,ifv:.45,spg:.45,mlrs:.45,msl:.45,sam:.3,shd:.3,abm:.3,rdr:.3,jam:.3,dcy:.15,cp:.3,sup:.45,mnt:.45,cdm:.3,ddg:.9,ffg:.75,ssk:.45,usv:.15,lst:.75};
const PROD={inf:'P',eng:'P',sof:'P',abn:'P',mar:'P',atg:'P',fpv:'P',itc:'P',arm:'G',ifv:'G',spg:'G',mlrs:'G',msl:'G',sam:'G',shd:'G',abm:'G',rdr:'G',jam:'G',dcy:'G',cp:'G',sup:'G',mnt:'G',cdm:'G',ftr:'A',ftrH:'A',ftrS:'A',eww:'A',hel:'A',uav:'A',aew:'A',tnk:'A',trn:'A',bmb:'A',ddg:'S',ffg:'S',ssk:'S',usv:'S',lst:'S',lm:'M'};
const PF={G:'fG',A:'fA',S:'fS',M:'fM'},LINES={fG:2,fA:1,fS:1,fM:3};
const PWD={fG:3,fA:3,fS:3,fM:3,ref:2};
const ROSTER=[['inf',3,7],['inf',3,9],['inf',1,8],['arm',4,7],['arm',4,9],['eng',5,8],['spg',2,7],['msl',0,8],['sam',3,8],['shd',4,8],['rdr',0,7],['jam',2,9],['dcy',0,9],['cp',2,6],['sup',3,10],['wing',1,12],['mnt',1,11],['ftr',1,12],['ftr',1,12],['ftrH',1,12],['hel',1,12],['lm',1,12],['lm',1,12],['uav',1,12],['aew',1,12],['tnk',1,12],['ddg',4,17],['ffg',5,17],['ssk',4,19],['usv',3,17],['usv',6,18],['usv',7,19],['lst',4,16],['mar',4,16],['abm',2,10],['sof',7,4],['trn',1,12],['abn',1,12],['ifv',5,10],['mlrs',1,9],['atg',5,6],['fpv',4,10],['cdm',6,15],['bmb',1,12],['cp',0,10],['itc',3,6]];
const AB=[1,12],PORT=[4,16];
const EMIT=new Set(['sam','rdr','jam','dcy','aew','ddg','abm','eww']);
const LOW=new Set(['hel','lm']);
const MAN=new Set(['inf','arm','eng','mar','abn','ifv']);
const NOATK=new Set(['fG','fA','fS','fM','ref','pwr','npp','sub','site','dep','trn','abm','rdr','jam','dcy','cp','sup','wing','mnt','uav','aew','tnk','lst']);
const STO={aam:'공대공',agm:'공대지',arm:'대레이더',asm:'공대함',tank:'연료탱크'};
const LO={cap:['aam','aam','aam','tank'],strike:['aam','agm','agm','tank'],sead:['aam','arm','arm','tank'],mix:['aam','aam','agm','arm'],long:['aam','agm','tank','tank'],ship:['aam','asm','asm','tank']};
const COST={inf:6,arm:16,eng:7,spg:8,msl:12,sam:18,shd:8,rdr:8,jam:6,dcy:1,cp:6,sup:5,mnt:5,abm:26,sof:9,abn:7,mar:7,ftr:14,ftrH:22,ftrS:24,eww:20,hel:12,lm:2,uav:5,aew:24,tnk:18,trn:12,ddg:30,ffg:18,ssk:24,usv:2,lst:14,wing:30,dep:15,site:0,ifv:11,mlrs:10,atg:5,fpv:4,itc:4,cdm:12,bmb:30};
const UPKR={g:.03,a:.05,n:.04};
/* 진지: 자동 참호(제자리 유지) + 공병 진지 구축 */
const DIG_MAX=2,DIG_B=.12,FORT_MAX=3,FORT_B=.18,FORT_C=4;
/* 병력: 유닛 생산 시 소모. 도시 인구에서 매 턴 동원 */
const MPC={inf:4,mar:4,abn:4,eng:3,sof:2,atg:2,fpv:1,itc:1,arm:3,ifv:3,spg:2,mlrs:1,msl:1,cdm:1,sam:2,shd:2,abm:2,rdr:1,jam:1,cp:2,sup:2,mnt:2,ftr:1,ftrH:1,ftrS:1,eww:1,bmb:1,hel:1,aew:1,tnk:1,trn:1,ddg:3,ffg:2,ssk:2,lst:2};
const MOB=[{n:'평시 모병',g:1,sup:0,inc:1},{n:'부분 동원',g:2.2,sup:.4,inc:.95},{n:'총동원',g:4,sup:1.2,inc:.85}];
const mpGen=s=>{const e=state.eco[s];let g=0;for(const c of state.cities)if(c.o===s)g+=c.pop*.09*(1-c.dmg)*(c.home===s?1:.3);return Math.round(g*MOB[e.mob||0].g*10)/10};
/* 해외 원조: 국제 여론 55 이상 자금, 65 이상 탄약, 80 이상 장비. 시간이 갈수록 감소 */
const AID={money:55,mu:65,eq:80};
const aidFat=()=>Math.max(.3,1-state.turn/40);
const BT=k=>U[k].d==='n'&&COST[k]>=18?5:k==='ftrS'||k==='abm'||k==='aew'||k==='bmb'?4:COST[k]<=7?1:COST[k]<=14?2:3; // 신규 생산이 아니라 예비 전력 재가동·전시 인도 기준
const ADV=new Set(['ftrS','eww','aew','abm','ddg','ssk','bmb']);
const BUILD={bab:{k:'wing',c:30,t:3,n:'비행장'},bdp:{k:'dep',c:15,t:2,n:'보급기지'},bfg:{k:'fG',c:40,t:8,n:'지상장비 공장'},bfm:{k:'fM',c:32,t:6,n:'탄약 공장'},bref:{k:'ref',c:35,t:8,n:'정유소'},bpw:{k:'pwr',c:30,t:6,n:'화력발전소'},bsub:{k:'sub',c:12,t:2,n:'변전소'}};
const BUYG=['inf','atg','fpv','itc','eng','sof','abn','mar','arm','ifv','spg','mlrs','msl','cdm','sam','shd','abm','rdr','jam','dcy','cp','sup','mnt'],BUYA=['ftr','ftrH','ftrS','eww','bmb','hel','lm','uav','aew','tnk','trn'],BUYN=['ffg','ddg','ssk','usv','lst'];
const INFP={npp:10,pwr:2,sub:1.5,ref:1.5};
const CIVK={msl:1,fire:.8,ngf:.8,strike:.5,sead:.3,kami:.6,melee:.4,raid:.1,ssm:.6,rkt:.4,cm:.5,atgm:.2,fpv:.2};
const UNM=new Set(['lm','usv','uav','dcy','site','fG','fA','fS','fM','ref','pwr','npp','sub']);
const ECO0={m:60,inc:0,upk:0,sup:70,intl:70,civ:0,lost:0,oil:60,oi:0,ou:0,pw:0,pd:0,pr:1,cy:0,blk:0,mp:24,mob:0,mpg:0,aid:0};
const LOT={ftr:{cap:LO.cap,strike:LO.strike,long:LO.long,ship:LO.ship},
  ftrH:{cap:['aam','aam','aam','aam','tank','tank'],strike:['aam','aam','agm','agm','agm','tank'],sead:['aam','aam','arm','arm','arm','tank'],ship:['aam','aam','asm','asm','asm','tank'],mix:['aam','aam','aam','agm','arm','tank']},
  ftrS:{cap:['aam','aam','aam','aam'],strike:['aam','aam','agm','agm'],sead:['aam','arm','agm','agm'],ship:['aam','aam','asm','asm']}, /* 방공망 파괴: 켜진 레이더는 대레이더, 꺼진 포대는 활강폭탄 */
  eww:{sead:['arm','arm'],cap:['aam','arm']}};
const LON={cap:'제공',strike:'공대지',sead:'대레이더',mix:'혼합',long:'장거리',ship:'공대함'};
const SIG={_:'',sam:'방공 레이더',dcy:'방공 레이더',rdr:'탐색 레이더',jam:'재밍',aew:'공중 레이더',ddg:'함정 레이더',abm:'요격 레이더',eww:'공중 재밍'};
const KIND={melee:'근접 공격',fire:'포격',msl:'미사일 타격',strike:'지상 공격',sead:'대레이더 공격',air:'공대공',sam:'요격',aaa:'대공 사격',kami:'자폭 공격',raid:'기습 공격',ssm:'대함 미사일',rkt:'정밀 로켓',cm:'순항미사일',atgm:'대전차 미사일',fpv:'FPV 드론 공격',torp:'어뢰 공격',asw:'대잠 공격',ngf:'함포 사격'};
const PRIO={site:4,dep:6,ftrH:6,ftrS:7,eww:7,sof:3,abn:2,trn:6,abm:6,inf:1,arm:2,eng:2,spg:4,msl:6,sam:6,shd:4,rdr:5,jam:5,dcy:6,cp:7,sup:3,wing:7,mnt:4,ftr:4,uav:3,aew:7,hel:4,lm:2,mar:2,tnk:6,ddg:7,ffg:5,ssk:6,usv:2,lst:6,ifv:2,mlrs:6,atg:3,fpv:3,itc:3,cdm:6,bmb:7,fG:7,fA:7,fS:6,fM:8,ref:8,pwr:6,npp:2,sub:6};
const ENGA={fort:'진지 구축',mine:'지뢰 매설',clear:'지뢰 제거',bab:'비행장 건설',bdp:'보급기지 건설',load:'탑재',unload:'상륙',drop:'공수 강하',rep:'시설 복구',bfg:'공장 건설',bfm:'탄약공장 건설',bref:'정유소 건설',bpw:'발전소 건설',bsub:'변전소 건설',has:'엄체호 건설',smine:'기뢰 부설',sclr:'기뢰 제거'};
const SAM_P={bmb:.5,ftrH:.3,ftrS:.12,eww:.3,trn:.6,tnk:.6,ftr:.35,hel:.5,lm:.55,uav:.7,aew:.6}; // 교전 1회당. 전투기는 자체 전자전·회피
const SHD_P={bmb:.3,ftrH:.2,ftrS:.1,eww:.25,trn:.45,tnk:.4,hel:.7,lm:.8,uav:.6,ftr:.25,aew:.35};
const SN={B:'청군',R:'홍군'};
const ORD=['jam','dcy','aew','uav','eww','ftrS','ftrH','ftr','bmb','hel','lm','tnk','trn','sof','ssk','ddg','ffg','usv','lst','mlrs','msl','cdm','spg','fpv','atg','arm','ifv','inf','eng','mar','shd','itc','sam','abm','rdr','cp','sup','mnt','dep','site','wing','fG','fA','fS','fM','ref','pwr','npp','sub'];
const NG=ROSTER.filter(r=>U[r[0]].d==='g').length,NA=ROSTER.filter(r=>U[r[0]].d==='a').length,NN=ROSTER.length-NG-NA;
const OOB=(()=>{const c={};for(const[k]of ROSTER)c[k]=(c[k]||0)+1;return Object.entries(c).map(([k,n])=>U[k].n+n).join(' ')})();
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const foe=s=>s==='B'?'R':'B';
const p2=n=>String(n).padStart(2,'0');
const lab=i=>i>=0?p2(i%W+1)+p2((i/W|0)+1):'----';
const parse=l=>{const m=/^\s*(\d{2})(\d{2})\s*$/.exec(String(l??''));if(!m)return -1;const c=+m[1]-1,r=+m[2]-1;return c>=0&&c<W&&r>=0&&r<H?r*W+c:-1};
const DE=[[1,0],[1,-1],[0,-1],[-1,-1],[-1,0],[0,1]],DO=[[1,1],[1,0],[0,-1],[-1,0],[-1,1],[0,1]];
const NB=[];
for(let i=0;i<N;i++){const c=i%W,r=i/W|0,o=[];for(const[a,b]of(c&1?DO:DE)){const x=c+a,y=r+b;if(x>=0&&x<W&&y>=0&&y<H)o.push(y*W+x)}NB.push(o)}
/* 동점 처리 순서를 좌우 대칭으로: 오른쪽 절반은 거울 칸의 순서를 뒤집어 쓴다. 안 하면 같은 상황에서 양측이 다른 쪽으로 쏠린다 */
const mir=i=>i+W-1-2*(i%W),NB0=NB.map(a=>[...a]); // NB0: 지도 생성용 원래 순서
for(let i=0;i<N;i++)if(i%W>MID)NB[i]=NB0[mir(i)].map(mir);
const DT=new Uint8Array(N*N);
{const cc=[],cz=[];for(let i=0;i<N;i++){const c=i%W;cc.push(c);cz.push((i/W|0)-(c-(c&1))/2)}for(let a=0;a<N;a++)for(let b=0;b<N;b++){const dx=cc[a]-cc[b],dz=cz[a]-cz[b];DT[a*N+b]=Math.max(Math.abs(dx),Math.abs(dz),Math.abs(dx+dz))}}
const dist=(a,b)=>DT[a*N+b];
/* 칸별 거리순 목록: within(i,r)로 반경 안 칸만 순회 */
const BYD=[],BYC=[];
for(let i=0;i<N;i++){const fl=i%W>MID,ky=x=>fl?mir(x):x,o=[...Array(N).keys()].sort((a,b)=>DT[i*N+a]-DT[i*N+b]||ky(a)-ky(b));BYD.push(Int16Array.from(o));const c=new Int16Array(32);for(let r=0;r<32;r++){let k=0;while(k<N&&DT[i*N+o[k]]<=r)k++;c[r]=k}BYC.push(c)}
const within=(i,r)=>BYD[i].subarray(0,BYC[i][Math.max(0,Math.min(31,r))]);
const X=i=>S+(i%W)*1.5*S,Y=i=>R3/2*S*(1+((i%W)&1))+(i/W|0)*R3*S;
const pts=(i,r=S)=>{const x=X(i),y=Y(i);let p='';for(let k=0;k<6;k++){const a=Math.PI/3*k;p+=(x+r*Math.cos(a)).toFixed(1)+','+(y+r*Math.sin(a)).toFixed(1)+' '}return p};
const mkRng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let state,ver=0;
const bump=()=>{ver++};
let REC=null;const ord=id=>REC[id]??={};
const memo=f=>{let v=-1,c={};return s=>{if(v!==ver){v=ver;c={}}return s in c?c[s]:(c[s]=f(s))}};

/* ---------- map & state ---------- */
/* 마을 이름: 옆 칸 지형에서 딴다. 물가·산처럼 눈에 띄는 지형이 먼저다. 한 맵에서 겹치지 않는다 */
const TOWNN={
  s:'갯마을 소금골 조개골 등대마을 모래톱 굴밭골 미역골 돛대마을 물목 어살골',
  w:'나루마을 여울목 버들골 물레골 은어골 두물마을 징검골 가람골 배다리 물안골',
  k:'갈대마을 늪골 부들골 연꽃마을 오리골 왜가리골 물풀골 미나리골 개구리골 창포골',
  m:'고개마을 바위골 산마루 재너머 벼랑골 너덜골 매봉골 곰골 범바위 돌문골',
  e:'얼음골 서리골 눈꽃마을 고드름골 썰매골 겨울골 눈재 화롯골 설피골 흰여울',
  d:'모래골 샘터 우물골 낙타마을 흙벽골 대추골 가시골 바람골 별밭골 마른내',
  f:'솔골 잣골 참나무골 숯골 버섯골 사슴골 부엉골 다래골 머루골 옻골',
  h:'언덕마을 밤골 비탈골 양지마을 볕고개 둔덕골 솔고개 돌담골 염소골 감골',
  u:'장터 새터 방앗골 대장골 옹기골 솜틀골 역마을 담모퉁이 빨래터 책골',
  p:'들마을 보리골 콩밭골 목화골 너른골 원두막 참외골 수수골 메밀골 벼골'
};
function townNames(seed,m,at){
  let h=seed|0;for(const t of m)h=Math.imul(h,31)+t.charCodeAt(0)|0;
  const r=mkRng(h),left={}; // 지형을 만드는 난수와 따로 쓴다
  for(const t in TOWNN){const a=left[t]=TOWNN[t].split(' ');for(let k=a.length-1;k>0;k--){const j=Math.floor(r()*(k+1));[a[k],a[j]]=[a[j],a[k]]}}
  return at.map(i=>{const near=new Set(NB0[i].map(j=>m[j]==='b'?'w':m[j]));const t=Object.keys(TOWNN).find(t=>near.has(t)&&left[t].length)||Object.keys(TOWNN).findLast(t=>left[t].length);return left[t].pop()});
}
function genMap(seed,mt){
  if(mt&&mt!=='coast')return genBiome(seed,mt);
  const r=mkRng(seed),m=Array(N).fill('p'),id=(c,y)=>y*W+c,M=W-1,HQ=(LH-1)/2;
  const blob=(t,n,len,c0)=>{for(let k=0;k<n;k++){let i=id(c0+Math.floor(r()*(MID-1-c0)),Math.floor(r()*LH));for(let s=0;s<len;s++){if(i%W<MID&&(i/W|0)<LH-1)m[i]=t;const nb=NB0[i];i=nb[Math.floor(r()*nb.length)]}}};
  blob('f',13,7,0);blob('h',7,3,1);
  const b1=2+Math.floor(r()*3),b2=LH-5-Math.floor(r()*3);
  const n1=[8+Math.floor(r()*2),2+Math.floor(r()*2)],n2=[8+Math.floor(r()*2),LH-6-Math.floor(r()*2)];
  const used=new Set([...ROSTER,...FACR].map(([,c,y])=>id(c,y)));
  for(const[,c,y]of ROSTER)if(m[id(c,y)]==='h'&&r()<.5)m[id(c,y)]='p';
  m[id(AB[0],AB[1])]='a';
  for(let y=LH;y<H;y++)for(let c=0;c<MID;c++)m[id(c,y)]='s';
  for(let c=0;c<MID;c++)if(Math.abs(c-PORT[0])>1&&r()<.35)m[id(c,LH-1)]='s';
  const defs=[[1,HQ,'hq','청군 수도','홍군 수도',10,4],[2,3,'ind','청군 북부 공업도시','홍군 북부 공업도시',6,5],[n1[0],n1[1],'city','북서','북동',4,2],[n2[0],n2[1],'city','남서','남동',4,2],[PORT[0],PORT[1],'port','청군 항구','홍군 항구',4,3]];
  const tw=[];
  for(let k=0,g=0;k<4&&g<400;g++){const c=Math.floor(r()*(MID-2)),y=Math.floor(r()*(LH-2));const i=id(c,y);if(used.has(i)||m[i]==='s'||m[i]==='a')continue;if(defs.some(d=>dist(id(d[0],d[1]),i)<3)||tw.some(t=>dist(t,i)<3))continue;tw.push(i);k++}
  for(const i of tw)m[i]='v';
  for(const[c,y]of defs)m[id(c,y)]='c';
  for(const[,c,y]of FACR)m[id(c,y)]='i';
  for(let y=0;y<H;y++)for(let c=0;c<MID;c++)m[id(M-c,y)]=m[id(c,y)];
  for(let y=0;y<H;y++)m[id(MID,y)]=y<LH?'w':'s';
  m[id(MID,b1)]='b';m[id(MID,b2)]='b';
  const cities=[];
  const TN=townNames(seed,m,tw.flatMap(i=>[i,mir(i)]));
  for(const[c,y,kind,nb,nr,pop,ind]of defs){
    const hq=kind==='hq',own=kind==='city'?null:1;
    cities.push({i:id(c,y),o:own&&'B',hq:hq?'B':null,n:nb,kind,pop,ind,dmg:0,port:kind==='port'?1:0,home:'B'},{i:id(M-c,y),o:own&&'R',hq:hq?'R':null,n:nr,kind,pop,ind,dmg:0,port:kind==='port'?1:0,home:'R'});
  }
  tw.forEach((i,k)=>{const c=i%W,y=i/W|0;cities.push({i,o:'B',hq:null,n:TN[2*k],kind:'town',pop:2,ind:1,dmg:0,port:0,home:'B'},{i:id(M-c,y),o:'R',hq:null,n:TN[2*k+1],kind:'town',pop:2,ind:1,dmg:0,port:0,home:'R'})});
  m[id(MID,HQ)]='c';cities.push({i:id(MID,HQ),o:null,hq:null,n:'중앙',kind:'city',pop:3,ind:1,dmg:0,port:0,home:null});
  return{m,cities,ros:ROSTER,fac:FACR};
}
function newGame(seed,mt0){
  const mt=mapOf(seed,mt0),{m,cities,ros,fac}=genMap(seed,mt),units=[],r=mkRng(seed^0x2c1b3c6d),used=new Set();
  const sg=()=>{let n;do n=10+Math.floor(r()*90);while(used.has(n));used.add(n);return'S'+n};
  ros.forEach(([k,c,y],n)=>{for(const s of['B','R'])units.push(baseU(s+(n+1),s,k,y*W+(s==='B'?c:W-1-c),{sig:EMIT.has(k)?sg():'',pt:k==='wing'?4:0}))});
  fac.forEach(([k,c,y],n)=>{for(const s of['B','R'])units.push(baseU(s+'F'+(n+1),s,k,y*W+(s==='B'?c:W-1-c)))});
  const fn={B:0,R:0};for(const u of units)if(isF(u)){const L=loOf(u);u.lo=[...(fn[u.s]++%2?(L.strike||L.sead):(L.cap||L.sead))];u.st=[...u.lo]}
  for(const u of units)if(isA(u))u.fu=fuelMax(u);
  for(const s of['B','R']){const l=units.find(u=>u.s===s&&u.k==='lst'),m=units.find(u=>u.s===s&&u.k==='mar');if(l&&m){l.car=m.id;m.cr=l.id}const t=units.find(u=>u.s===s&&u.k==='trn'),a=units.find(u=>u.s===s&&u.k==='abn');if(t&&a){t.car=a.id;a.cr=t.id}}
  bump();
  const first=mkRng(seed^0x5bd1e995)()<.5?'B':'R';
  return{seed,map:mt,m,cities,units,mines:[],fort:{},idf:{B:{},R:{}},mapv:0,turn:1,side:first,first,vp:{B:0,R:0},over:null,rs:Math.imul(seed,2654435761)|0,seen:{B:{},R:{}},ev:{B:[],R:[]},plan:{B:'',R:''},log:[],rec:0,eco:{B:{...ECO0,mu:{...MU0}},R:{...ECO0,mu:{...MU0}}},q:{B:[],R:[]},nid:{B:ROSTER.length,R:ROSTER.length},cown:Object.fromEntries(cities.map(c=>[c.i,c.o])),dead:{},pev:[]};
}
function initEco(){for(const s of['B','R'])power(s,1)}
function rnd(){state.rs=state.rs+0x6D2B79F5|0;let a=state.rs,t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const isA=u=>U[u.k].d==='a';
const FTR=new Set(['ftr','ftrH','ftrS','eww']);
const isF=u=>FTR.has(u.k);
const mg=(u,t)=>(u.mz&&u.mz[t])||0;
const useM=(u,t)=>{if(u.mz&&u.mz[t]>0)u.mz[t]--};
const pm=s=>{const x=state.eco[s].intl;return x>=60?1:+(1+(60-x)/60*1.2).toFixed(2)};
const oilOk=u=>state.eco[u.s].oil>=(OIL[u.k]||0)-1e-9;
const useOil=(u,k=1)=>{const c=(OIL[u.k]||0)*k;if(c){const e=state.eco[u.s];e.oil=Math.max(0,Math.round((e.oil-c)*100)/100);e.ou=Math.round(((e.ou||0)+c)*100)/100}};
let MOVING=null;
const HPT={ftr:4,ftrH:6,ftrS:4,eww:2} /* F-35 내부 무장창 4개 */,PERF={ftr:0,ftrH:1,ftrS:2,eww:-1};
const loOf=u=>LOT[u.k]||LO;
const loKey=(u,a)=>{const L=loOf(u);return Object.keys(L).find(k=>L[k].join()===(a||[]).join())};
const air=u=>isA(u)&&!u.ld;
const low=u=>LOW.has(u.k);
const alive=s=>state.units.filter(u=>u.hp>0&&u.s===s&&!u.cr);
const isG=u=>U[u.k].d==='g';
const isN=u=>U[u.k].d==='n';
const isSea=()=>!!MAPS[state.map||'coast'].sea;
const hubOf=s=>{const c=state.cities.find(c=>(c.port||c.rail)&&c.o===s);return c?c.i:-1}; // 원유가 들어오는 곳: 항구 또는 철도 거점
const portOf=s=>{const c=state.cities.find(c=>c.port&&c.o===s);return c?c.i:-1};
const byId=id=>state.units.find(u=>u.id===id);
const cityAt=i=>state.cities.find(c=>c.i===i);
const base=s=>state.cities.find(c=>c.hq===s).i;
const cost=(k,t)=>t==='w'||t==='s'?99:k==='arm'&&t==='f'?3:t==='m'?(VEH.has(k)?99:3):VEH.has(k)&&t==='k'?3:VEH.has(k)&&t==='u'?2:T[t].c; // 차량은 산을 못 넘고 습지·시가지에서 느리다
const str=x=>.4+.6*x.hp/U[x.k].hp;
const wingOf=s=>state.units.find(u=>u.hp>0&&u.s===s&&u.k==='wing');
const wings=s=>state.units.filter(u=>u.hp>0&&u.s===s&&u.k==='wing');
const wingAt=(s,h)=>state.units.find(u=>u.hp>0&&u.s===s&&u.k==='wing'&&u.i===h);
const isAB=(s,h)=>!!wingAt(s,h);
const abase=(s,from)=>{let w=wings(s);if(!w.length)return -1;const op=w.filter(x=>!x.rw);if(op.length)w=op;if(from==null)return w[0].i;let b=w[0];for(const x of w)if(dist(x.i,from)<dist(b.i,from))b=x;return b.i};
const cntSt=(u,t)=>(u.st||[]).filter(x=>x===t).length;
const hasSt=(u,t)=>cntSt(u,t)>0;
const useSt=(u,t)=>{const k=u.st.indexOf(t);if(k>=0)u.st.splice(k,1)};
const fuelMax=u=>(U[u.k].fuel||0)+(isF(u)?(u.lo||[]).filter(x=>x==='tank').length:0);
const mvOf=u=>u.k==='ftr'?((u.st||[]).length>=4?14:16):u.k==='ftrH'?((u.st||[]).length>=5?14:16):U[u.k].mv;
const SLOW=new Set(['lm','uav']); // 느린 무인기: 방공 교전 구역에 오래 머문다
const loTxt=a=>{const c={};for(const x of a||[])c[x]=(c[x]||0)+1;return Object.entries(c).map(([k,n])=>STO[k]+n).join('·')||'무장 없음'};
const friendAir=(u,h)=>!isAB(u.s,h)&&state.units.some(x=>x!==u&&x.hp>0&&x.s===u.s&&air(x)&&x.i===h);
const sideOf=i=>i%W<MID?'B':i%W>MID?'R':null;
const MSK=new Set(['f','h','m','u']),HID=new Set(['f','u']),NOGO=new Set(['w','s','m']),NOBLD=new Set(['m','k','e','u']);
const masked=i=>MSK.has(state.m[i]);
const engR=a=>low(a)?RG.samLow:RG.sam;
const shdR=a=>low(a)&&masked(a.i)?1:2;
const crossings=()=>{const o=[];for(let r=0;r<H;r++){const j=r*W+MID;if(!NOGO.has(state.m[j]))o.push(j)}return o};

/* ---------- sensing & identification ---------- */
const isJ=j=>j.hp>0&&j.em&&(j.k==='jam'||j.k==='eww'&&!j.ld);
const jamSet=memo(s=>{const js=state.units.filter(j=>isJ(j)&&j.s!==s),o=new Set();if(js.length)for(const u of alive(s))if(!u.ld&&js.some(j=>dist(j.i,u.i)<=JAM_R))o.add(u.id);return o});
/* 사람이 명령을 넣는 중인 판인가(orderState). 이때는 턴 시작에 보이던 것만 보인다 */
const setOf=s=>!!state.set&&state.__ps===s,seeS=memo(()=>new Set(state.see));
const jammed=u=>!u.ld&&jamSet(u.s).has(u.id);
const jamCov=memo(s=>{const v=new Set();for(const j of state.units)if(isJ(j)&&j.s!==s)for(const h of within(j.i,JAM_R))v.add(h);return v});
const jamAt=(s,h)=>jamCov(s).has(h);
const ev=u=>jammed(u)?1:Math.max(1,U[u.k].vis+(!isA(u)&&(state.m[u.i]==='h'||state.m[u.i]==='m')?1:0)-wx().v);
const vision=memo(s=>{if(setOf(s))return new Set(state.fog);const v=new Set();for(const u of alive(s)){if(u.ld)continue;for(const j of within(u.i,ev(u)))v.add(j)}for(const c of state.cities)if(c.o===s){v.add(c.i);NB[c.i].forEach(j=>v.add(j))}return v});
function radR(u,lw){
  if(!u.em||u.ld||u.hp<=0)return 0;const jm=jammed(u);
  if(u.k==='rdr')return lw?(jm?1:2):(jm?3:RDR_RAD);
  if(u.k==='sam')return lw?(jm?1:2):(jm?2:SAM_RAD);
  if(u.k==='aew')return lw?(jm?4:10):(jm?8:AEW_RAD); // 하방 탐지가 조기경보기의 강점
  if(u.k==='ddg')return lw?(jm?1:3):(jm?4:15);
  return 0;
}
function airSeen(s,a){
  const lw=low(a),mk=lw&&masked(a.i);
  for(const u of alive(s)){
    if(u.ld)continue;const d=dist(u.i,a.i),e=ev(u);
    if(d<=(mk&&!isA(u)?Math.min(1,e):e))return true;
    let rr=radR(u,lw);if(a.k==='ftrS')rr=Math.floor(rr/2);if(rr&&d<=rr)return true;
  }
  return false;
}
function eyes(s,e){
  if(!vision(s).has(e.i))return false;
  if(!HID.has(state.m[e.i]))return true;
  return alive(s).some(u=>!u.ld&&(u.k==='uav'?dist(u.i,e.i)<=2:!isA(u)&&dist(u.i,e.i)<=1));
}
function surfR(u){if(!u.em||u.ld||u.hp<=0)return 0;const jm=jammed(u);return u.k==='rdr'?(jm?3:RDR_RAD):u.k==='ddg'?(jm?3:6):u.k==='aew'?(jm?4:12):0}
const sonar=(s,e)=>alive(s).some(u=>isN(u)&&dist(u.i,e.i)<=(u.k==='ffg'||u.k==='ssk'?2:1));
function sees(s,e){
  if(e.hp<=0||e.cr)return false;if(e.s===s)return true;if(isFac(e))return true;if(setOf(s))return seeS(s).has(e.id);
  if(e.k==='ssk')return!!e.rv||sonar(s,e);
  if(e.k==='sof'&&!e.rv)return alive(s).some(u=>!isA(u)&&dist(u.i,e.i)<=1);
  if(e.em&&!e.ld)return true;
  if(air(e))return airSeen(s,e);
  if(e.rv)return true;
  if(isN(e))return vision(s).has(e.i)||alive(s).some(u=>{const r=surfR(u);return r&&dist(u.i,e.i)<=(e.k==='usv'?Math.min(r,3):r)});
  return eyes(s,e);
}
const visE=memo(s=>alive(foe(s)).filter(e=>sees(s,e)));
const idd=(s,e)=>e.s===s||!!state.idf[s][e.id];
const pk=(s,e)=>idd(s,e)?e.k:e.k==='dcy'?'sam':e.k;
const tid=(s,e)=>idd(s,e)?e.id:e.sig;
const nm=(s,e)=>e.s===s?e.id:idd(s,e)?`${e.id}(${U[e.k].n})`:`${e.sig}(${SIG[e.k]} 신호)`;
function pv(s,e){if(idd(s,e))return e;const k=pk(s,e);return{...e,k,hp:U[k].hp,id:e.sig,_r:e}}
const RU=x=>x._r||x;
const ptag=e=>e._r?`${e.id}(${SIG[e._r.k]} 신호)`:`${e.id}(${U[e.k].n})`;
const visP=memo(s=>visE(s).map(e=>pv(s,e)));
function updateSeen(){
  if(state.set)return;
  let ch=0;
  for(const c of state.units)if(c.cr&&c.hp>0){const v=byId(c.cr);if(!v||v.hp<=0){c.hp=0;c.cr=null;if(v)v.car=null;for(const x of['B','R'])state.ev[x].push(`턴${state.turn} ${U[v.k].n} ${v.id} 손실, 탑재한 ${c.id}(${U[c.k].n})도 손실`);ch=1}}
  for(const s of(state.__ps?[state.__ps]:['B','R'])){
    const sn=state.seen[s],v=vision(s),idf=state.idf[s];
    for(const e of alive(foe(s))){
      if(sees(s,e)){
        if(!idf[e.id]&&(air(e)||!e.em||eyes(s,e))){idf[e.id]=1;ch=1}
        const k=!!idf[e.id];
        sn[e.id]={i:e.i,hp:k?e.hp:null,k:k?e.k:pk(s,e),sig:k?'':e.sig,t:state.turn,now:1,a:air(e)?1:0};
      }else if(sn[e.id])sn[e.id].now=0;
    }
    for(const id in sn){const e=byId(id),g=sn[id];if(state.__ps&&REC){if(e&&e.hp<=0)delete sn[id];continue}if(!e||e.hp<=0){delete sn[id];continue}if(g.now)continue;if(g.a?state.turn-g.t>=2:(v.has(g.i)&&!HID.has(state.m[g.i])))delete sn[id]}
  }
  for(const mi of state.mines){const o=foe(mi.s);if(!mi.kn[o]&&state.units.some(x=>x.hp>0&&x.s===o&&x.k===(isSM(mi)?'ffg':'eng')&&dist(x.i,mi.i)<=(isSM(mi)?2:1))){mi.kn[o]=1;ch=1;state.ev[o].push(`턴${state.turn} ${isSM(mi)?'호위함이 적 기뢰':'공병이 적 지뢰'} 발견 @${lab(mi.i)}`)}}
  if(ch)bump();
}
const canTrack=(z,a)=>(z.em&&dist(z.i,a.i)<=(a.k==='ftrS'?Math.floor(radR(z,low(a))/2):radR(z,low(a))))||(!jammed(z)&&airSeen(z.s,a));
/* 네트워크 지휘: 거리 제한 없음. 재밍 칸이거나 지휘 마비(지휘소 피격 직후) 중이면 수도 근처만 지휘됨 */
const c2Down=s=>!!(state.c2&&state.c2[s]>0)||!state.units.some(u=>u.s===s&&u.k==='cp'&&u.hp>0);
const cmdAt=(s,h)=>!jamAt(s,h)&&(dist(h,base(s))<=HQ_R||!c2Down(s));
const inCmd=u=>isA(u)||isN(u)||u.k==='sof'||u.k==='cp'||u.k==='wing'||cmdAt(u.s,u.i);
const supAt=(s,h)=>state.cities.some(c=>c.o===s&&dist(c.i,h)<=CITY_SUP)||state.units.some(t=>t.hp>0&&t.s===s&&(t.k==='sup'&&dist(t.i,h)<=SUP_R||t.k==='dep'&&dist(t.i,h)<=3));
const inSup=u=>isA(u)||isN(u)||u.k==='sof'||u.k==='wing'||supAt(u.s,u.i);

/* ---------- movement ---------- */
function reachN(u){
  if(OIL[u.k]&&!oilOk(u))return{M:new Map([[u.i,{c:0,p:-1}]]),D:new Set(),noOil:1};
  const s=u.s,pc=j=>{const c=cityAt(j);return c&&c.port&&c.o===s},ok=j=>state.m[j]==='s'||pc(j);
  const bl=new Set([...visE(s).filter(e=>isN(e)).map(e=>e.i),...state.mines.filter(m=>m.s!==s&&m.kn[s]).map(m=>m.i)]),M=new Map([[u.i,{c:0,p:-1}]]),q=[u.i];
  while(q.length){const i=q.shift(),c=M.get(i).c;if(c>=U[u.k].mv)continue;for(const j of NB[i]){if(M.has(j)||!ok(j)||bl.has(j))continue;M.set(j,{c:c+1,p:i});q.push(j)}}
  const D=new Set();for(const j of M.keys())if(j!==u.i&&(pc(j)||!state.units.some(x=>x.hp>0&&x.s===s&&isN(x)&&x.i===j&&!(MOVING&&MOVING.has(x.id)))))D.add(j);
  return{M,D};
}
function moveN(u,dest,R){
  const p=[];for(let j=dest;j!==-1;j=R.M.get(j).p)p.unshift(j);
  const from=u.i,vis=e=>!REC||e.s===u.s||sees(u.s,e);let note=''; // 계획 중에는 보이는 적함만 안다
  for(let k=1;k<p.length;k++){const nx=p[k];const pc=cityAt(nx)?.port;if(!pc&&state.units.some(e=>e.hp>0&&e.s!==u.s&&isN(e)&&e.i===nx&&vis(e))){note='숨은 적 함정과 조우해 정지';break}u.i=nx}
  let ix=p.indexOf(u.i);
  while(ix>0&&!cityAt(u.i)?.port&&state.units.some(x=>x!==u&&x.hp>0&&isN(x)&&x.i===u.i&&vis(x))){ix--;u.i=p[ix]}
  if(u.car){const c=byId(u.car);if(c)c.i=u.i}
  if(u.i!==from)useOil(u);
  u.mv=1;u.rv=0;bump();updateSeen();
  if(REC)ord(u.id).mv=u.i;
  return{from,to:u.i,note,cap:''};
}
function reach(u){
  if(isN(u))return reachN(u);
  if(OIL[u.k]&&!oilOk(u))return{M:new Map([[u.i,{c:0,p:-1}]]),D:new Set(),noOil:1};
  const fg=visE(u.s).filter(e=>!isA(e)),fa=new Set(fg.map(e=>e.i)),z=new Set();
  fg.forEach(e=>{if(MAN.has(e.k))NB[e.i].forEach(j=>z.add(j))});
  for(const m of state.mines)if(m.s!==u.s&&m.kn[u.s])fa.add(m.i);
  if(REC&&state.__al&&AP&&AP.kb)for(const e of state.units)if(e.hp<=0&&e.s!==u.s&&state.__al.has(e.id)&&!isA(e))fa.add(e.i); // 이동이 공격보다 먼저라 이번 턴에 잡을 적의 칸은 아직 막혀 있다
  const mv=mvG(u),kz=kzSeen(u.s),M=new Map([[u.i,{c:0,p:-1,r:0}]]),q=[[0,u.i]];
  while(q.length){
    let bi=0;for(let k=1;k<q.length;k++)if(q[k][0]<q[bi][0])bi=k;
    const[c,i]=q.splice(bi,1)[0];
    if(c>M.get(i).c)continue;
    if(i!==u.i&&z.has(i)&&u.k!=='sof')continue;
    for(const j of NB[i]){if(fa.has(j))continue;const c0=cost(u.k,state.m[j]),nc=c+c0+(kz[j]>=KZ.slow&&u.k!=='sof'?1:0);if(nc>mv&&(c>0||c0>mv))continue;const o=M.get(j);if(!o||nc<o.c){M.set(j,{c:nc,p:i,r:M.get(i).r+kzP(kz[j],u)});q.push([nc,j])}}
  }
  const D=new Set();
  for(const j of M.keys())if(j!==u.i&&!state.units.some(x=>x.hp>0&&x.s===u.s&&isG(x)&&!x.cr&&x.i===j&&!(MOVING&&MOVING.has(x.id))))D.add(j);
  return{M,D};
}
function moveG(u,dest,R){
  if(isN(u))return moveN(u,dest,R);
  const p=[];for(let j=dest;j!==-1;j=R.M.get(j).p)p.unshift(j);
  const from=u.i;let note='';
  const vis=e=>!REC||sees(u.s,e),eg=i=>state.units.some(e=>e.hp>0&&e.s!==u.s&&isG(e)&&!e.cr&&e.i===i&&vis(e)); // 계획 중에는 보이는 적만 안다
  for(let k=1;k<p.length;k++){
    const nx=p[k];
    if(eg(nx)){note='숨은 적과 조우해 정지';break}
    u.i=nx;
    const mi=REC?-1:state.mines.findIndex(m=>m.i===nx&&m.s!==u.s);
    if(mi>=0){const m=state.mines[mi];state.mines.splice(mi,1);u.hp=Math.max(0,u.hp-3);note=`지뢰 폭발 3 피해${u.hp<=0?' → 손실':''}`;
      state.ev[m.s].push(`턴${state.turn} 아군 지뢰 @${lab(nx)} 폭발: 적 ${nm(m.s,u)}에 3 피해${u.hp<=0?' → 격파':''}`);
      state.ev[u.s].push(`턴${state.turn} 아군 ${u.id} @${lab(nx)} 적 지뢰에 3 피해${u.hp<=0?' → 손실':''}`);break}
    if(k<p.length-1&&state.units.some(e=>e.hp>0&&e.s!==u.s&&MAN.has(e.k)&&dist(e.i,nx)===1&&vis(e))){note='적과 접촉해 정지';break}
  }
  let ix=p.indexOf(u.i);
  while(ix>0&&state.units.some(x=>x!==u&&x.hp>0&&isG(x)&&!x.cr&&x.i===u.i)){ix--;u.i=p[ix]}
  u.mv=1;u.rv=0;if(u.i!==from)useOil(u);
  const cap=capAt(u);
  bump();checkOver();updateSeen();
  if(REC)ord(u.id).mv=u.i;
  return{from,to:u.i,note,cap};
}
function capAt(u){
  if(u.hp<=0||!isG(u))return'';const c=cityAt(u.i),o=[];
  if(state.set){if(c&&c.o!==u.s)o.push(`${c.n} 점령 예정`);if(MAN.has(u.k))for(const f of state.units)if(f.hp>0&&isFac(f)&&f.s!==u.s&&f.i===u.i)o.push(`${U[f.k].n} 장악 예정`);return o.join(', ')}
  if(c&&c.o!==u.s){c.o=u.s;o.push(`${c.n} 점령`);if(c.hq&&c.hq!==u.s)state.over={w:u.s,how:`${SN[c.hq]} 본부 점령`}}
  if(MAN.has(u.k)||u.k==='sof')for(const f of state.units)if(f.hp>0&&isFac(f)&&f.s!==u.s&&f.i===u.i){if(u.k==='sof'){f.hp=Math.max(0,f.hp-4);o.push(`${U[f.k].n} 사보타주 4 피해`)}else{f.s=u.s;f.hp=Math.max(1,Math.ceil(f.hp/2));o.push(`${U[f.k].n} 장악`)}}
  return o.join(', ');
}
function airPath(a,b,lim){const p=[];let c=a;while(c!==b&&p.length<lim){let nb=-1,bd=1e9;for(const n of NB[c]){const d=dist(n,b)+Math.hypot(X(n)-X(b),Y(n)-Y(b))/1e4;if(d<bd){bd=d;nb=n}}c=nb;p.push(c)}return p}
function airBegin(u,dest){
  const from=u.i,bs=abase(u.s);
  if(u.ld&&(u.mt||bs<0))return{u,from,blk:1,note:bs<0?'비행단 상실, 이륙 불가':'정비·재무장 중, 이륙 불가',shots:[]};
  if(u.ld&&!oilOk(u))return{u,from,blk:1,note:'유류 부족, 이륙 불가',shots:[]};
  if(u.ld&&dest!==u.i){if(wx().gnd&&SMALL.has(u.k))return{u,from,blk:1,note:`${wxName()}, 이륙 불가`,shots:[]};if(rwShut(u))return{u,from,blk:1,note:'활주로 파손, 이륙 불가',shots:[]}}
  if(u.ld&&dest!==u.i)useOil(u);
  return{u,from,p:airPath(u.i,dest,mvOf(u)-u.mp),k:0,fired:new Set(),shots:[],note:'',done:0};
}
function airStep(m){
  const u=m.u;if(m.done||u.hp<=0||m.k>=m.p.length){m.done=1;return}
  const nx=m.p[m.k];
  if(m.k===m.p.length-1&&friendAir(u,nx)){m.done=1;return}
  m.k++;u.i=nx;u.mp++;u.ld=0;u.mv=1;bump();
  if(state.set){m.done=m.k>=m.p.length;return}   // 요격은 확정 뒤에 일어난다
  const slow=SLOW.has(u.k);
  for(const z of alive(foe(u.s))){
    if(z.sh<=0||(m.fired.has(z.id)&&!(slow&&!m.fired.has(z.id+'#2'))))continue;
    const ok=(z.k==='sam'||z.k==='ddg')&&mg(z,'sm')>0?dist(z.i,u.i)<=engR(u)&&canTrack(z,u):(z.k==='shd'||z.k==='ffg')&&mg(z,'sr')>0?dist(z.i,u.i)<=shdR(u):itcOk(z,u);
    if(!ok)continue;
    m.fired.add(m.fired.has(z.id)?z.id+'#2':z.id);m.shots.push(adFire(z,u));if(u.hp<=0)break;
  }
  if(u.hp>0&&slow)for(const z of alive(foe(u.s))){
    if(!isF(z)||!air(z)||(z.gn||0)>=2||m.fired.has(z.id)||dist(z.i,u.i)>2||!airSeen(z.s,u))continue;
    m.fired.add(z.id);z.gn=(z.gn||0)+1;m.shots.push(gunFire(z,u));if(u.hp<=0)break;
  }
  if(u.hp>0)for(const z of alive(foe(u.s))){
    if(!isF(z)||!air(z)||z.rx||m.fired.has(z.id)||!hasSt(z,'aam')||dist(z.i,u.i)>RG.a2a||!airSeen(z.s,u))continue;
    m.fired.add(z.id);z.rx=1;m.shots.push(isF(u)?a2aShot(z,u):a2aFire(z,u));if(u.hp<=0)break;
  }
  if(u.hp<=0){m.note='격추됨';m.done=1}
  if(m.k>=m.p.length)m.done=1;
}
function airEnd(m){
  const u=m.u;
  if(u.car){const c=byId(u.car);if(c)c.i=u.i}
  if(u.hp>0&&isAB(u.s,u.i)&&u.i!==m.from){u.ld=1;u.mt=1;m.note='비행장 착륙, 정비 대기'}
  bump();updateSeen();
  if(REC){const o=ord(u.id);if(u.fi)o.after=u.i;else o.mv=u.i}
  return{from:m.from,to:u.i,note:m.note,shots:m.shots};
}
function moveA(u,dest){
  const m=airBegin(u,dest);if(m.blk)return{from:m.from,to:m.from,note:m.note,shots:[],blk:1};
  while(!m.done)airStep(m);
  return airEnd(m);
}

/* ---------- combat ---------- */
function adFire(z,a){
  const isS=z.k==='sam'||z.k==='ddg',isI=z.k==='itc',jm=(isS||isI)&&jammed(z);
  const p=adP(z,a);
  const hit=rnd()<p,d=hit?(isS?5+Math.floor(rnd()*3):3+Math.floor(rnd()*3)):0;
  a.hp=Math.max(0,a.hp-d);z.sh--;useM(z,isS?'sm':isI?'iq':'sr');if(!isI){z.rv=1;state.idf[a.s][z.id]=1}bump();
  const res=hit?(a.hp<=0?'격추':`명중 ${d}`):'회피',w=U[z.k].n,vb=isS?'요격':isI?'드론 요격':'사격';
  state.ev[z.s].push(`턴${state.turn} 아군 ${w} ${z.id}가 ${nm(z.s,a)} ${vb}: ${res}`);
  state.ev[a.s].push(`턴${state.turn} 적 ${w} ${z.id}(@${lab(z.i)})가 아군 ${a.id} ${vb}: ${res}${jm?' (아군 재밍 효과)':''}`);
  checkOver();
  return{z:z.id,a:a.id,hit,d,kill:a.hp<=0,jm,zi:z.i,ai:a.i,ty:isS?'sam':'aaa'};
}
const ca0=u=>cntSt(u,'aam')?(PERF[u.k]||0):0;
const duelWin=(a,b)=>{const ca=cntSt(a,'aam')+(ca0(a)),cb=cntSt(b,'aam')+(ca0(b)),wa=a.st.length,wb=b.st.length;return ca!==cb?(ca>cb?a:b):wa!==wb?(wa<wb?a:b):null};
function duel(a,b){
  const ca=cntSt(a,'aam'),cb=cntSt(b,'aam'),wa=a.st.length,wb=b.st.length;
  const win=duelWin(a,b)||(rnd()<.5?a:b),lose=win===a?b:a;
  const why=`공대공 ${ca}:${cb}${ca===cb?`, 무장 수 ${wa}:${wb}${wa===wb?', 운':''}`:''}`;
  if(!hasSt(win,'aam'))return{win:null,lose:null,d:0,why:why+', 쏠 미사일 없음'};
  useSt(win,'aam');const d=5+Math.floor(rnd()*3);lose.hp=Math.max(0,lose.hp-d);bump();
  for(const x of[win,lose])state.ev[x.s].push(`턴${state.turn} 공중전 ${a.id} vs ${b.id}(${why}): ${win.id} 승리, ${lose.id} ${d} 피해${lose.hp<=0?' → 격추':''}`);
  checkOver();
  return{win,lose,d,why};
}
function a2aShot(z,u){const r=duel(z,u);return{z:z.id,a:u.id,hit:r.lose===u,d:r.lose===u?r.d:0,kill:u.hp<=0,zi:z.i,ai:u.i,ty:'a2a',cd:r.lose===z?r.d:0,ck:z.hp<=0,why:r.why}}
function gunFire(z,u){
  const hit=rnd()<.7,d=hit?3+Math.floor(rnd()*3):0;u.hp=Math.max(0,u.hp-d);bump();
  const res=hit?(u.hp<=0?'격추':`명중 ${d}`):'회피';
  state.ev[z.s].push(`턴${state.turn} 아군 전투기 ${z.id}가 ${nm(z.s,u)} 기관포 요격: ${res}`);
  state.ev[u.s].push(`턴${state.turn} 적 전투기 ${z.id}가 아군 ${u.id} 기관포 요격: ${res}`);
  checkOver();
  return{z:z.id,a:u.id,hit,d,kill:u.hp<=0,zi:z.i,ai:u.i,ty:'a2a'};
}
function a2aFire(z,u){
  useSt(z,'aam');const hit=rnd()<.75,d=hit?5+Math.floor(rnd()*3):0;u.hp=Math.max(0,u.hp-d);bump();
  const res=hit?(u.hp<=0?'격추':`명중 ${d}`):'회피';
  state.ev[z.s].push(`턴${state.turn} 아군 전투기 ${z.id}가 ${nm(z.s,u)} 요격: ${res}`);
  state.ev[u.s].push(`턴${state.turn} 적 전투기 ${z.id}가 아군 ${u.id} 요격: ${res}`);
  checkOver();
  return{z:z.id,a:u.id,hit,d,kill:u.hp<=0,zi:z.i,ai:u.i,ty:'a2a'};
}
function ftrKind(u,e){
  if(air(e))return hasSt(u,'aam')?['air',RG.a2a]:null;
  if(e.k==='ssk')return null;
  if(isN(e)&&hasSt(u,'asm'))return['ssm',RG.asm];
  if(e.em&&EMIT.has(e.k)&&hasSt(u,'arm'))return['sead',RG.sead];
  return hasSt(u,'agm')?['strike',RG.strike]:null;
}
function atkKind(u,e,ai=u.i){
  if(u.fi||u.hp<=0||e.hp<=0||e.s===u.s)return null;
  const d=dist(ai,e.i),ea=air(e);
  if(isA(u)){
    if(u.ld)return null;
    if(isF(u)){const k=ftrKind(u,e);return k&&d<=k[1]?k[0]:null}
    if(ea||e.k==='ssk')return null;
    if(u.k==='hel')return mg(u,'at')>0&&d<=RG.hel?'strike':null;
    if(u.k==='bmb')return mg(u,'cm')>0&&d<=RG.cm?'cm':null;
    if(u.k==='lm')return d<=1?'kami':null;
    return null;
  }
  if(isN(u)){
    if(u.k==='usv')return!ea&&isN(e)&&e.k!=='ssk'&&d<=1?'kami':null;
    if(ea){if(u.k==='ddg')return d<=engR(e)&&u.sh>0&&mg(u,'sm')>0&&canTrack(u,e)?'sam':null;if(u.k==='ffg')return u.sh>0&&mg(u,'sr')>0&&d<=shdR(e)?'aaa':null;return null}
    if(e.k==='ssk'){if((u.k==='ffg'&&d<=RG.asw.ffg||u.k==='ddg'&&d<=RG.asw.ddg)&&mg(u,'tp')>0)return'asw';if(u.k==='ssk'&&d<=RG.torp&&mg(u,'tp')>0)return'torp';return null}
    if(isN(e)){if(u.k==='ssk')return mg(u,'tp')>0&&d<=RG.torp?'torp':null;if(u.k==='lst')return null;if(mg(u,'as')>0&&d>=RG.shipSsm[0]&&d<=RG.shipSsm[1])return'ssm';return(u.k==='ddg'||u.k==='ffg')&&d<=2?'ngf':null}
    return(u.k==='ddg'||u.k==='ffg')&&d<=2?'ngf':null;
  }
  if(e.k==='ssk')return null;
  const moved=u.mv||ai!==u.i;
  if(moved&&u.k!=='cp'&&!cmdAt(u.s,ai))return null;
  if(u.k==='sam')return ea&&d<=engR(e)&&u.sh>0&&mg(u,'sm')>0&&canTrack(u,e)?'sam':null;
  if(u.k==='shd')return ea&&u.sh>0&&mg(u,'sr')>0&&d<=shdR(e)?'aaa':null;
  if(u.k==='itc')return ea&&u.sh>0&&itcOk(u,e)?'aaa':null;
  if(ea||NOATK.has(u.k))return null;
  if(u.k==='spg')return!moved&&mg(u,'sh')>0&&supAt(u.s,ai)&&d>=RG.spg[0]&&d<=RG.spg[1]?'fire':null;
  if(u.k==='msl')return!moved&&mg(u,'bm')>0&&supAt(u.s,ai)&&d>=RG.msl[0]&&d<=RG.msl[1]?'msl':null;
  if(u.k==='mlrs')return!moved&&mg(u,'rk')>0&&supAt(u.s,ai)&&d>=RG.mlrs[0]&&d<=RG.mlrs[1]?'rkt':null;
  if(u.k==='cdm')return isN(e)&&e.k!=='ssk'&&!moved&&mg(u,'as')>0&&d>=RG.cdm[0]&&d<=RG.cdm[1]?'ssm':null;
  if(isN(e))return null;
  if(u.k==='atg')return mg(u,'at')>0&&d>=1&&d<=RG.atg&&!isFac(e)?'atgm':null;
  if(u.k==='fpv')return mg(u,'dr')>0&&d>=RG.fpv[0]&&d<=RG.fpv[1]?'fpv':null;
  if(u.k==='sof')return d===1&&!(isA(e)&&!e.ld)?'raid':null;
  return d===1?'melee':null;
}
const VEH=new Set(['arm','ifv','spg','mlrs','msl','sam','shd','abm','rdr','jam','cp','sup','mnt','cdm','dcy']);
const digL=u=>u.i===u.dI?(u.dg||0):0;
const fortL=h=>(state.fort&&state.fort[h])||0;
const digF=e=>isG(e)&&!isFac(e)&&!e.ld&&U[e.k].mv>0?(1+DIG_B*digL(e))*(1+FORT_B*fortL(e.i)):1;
/* 산업시설은 크고 분산돼 있어 원거리 타격 몇 발로 무너지지 않는다. 지상군 점령·특수부대 기습은 그대로 */
const FACD=.35,FACK=new Set(['msl','cm','rkt','strike','kami','fpv','fire','ngf']);
/* 근접전: 방어 측이 먼저 자리를 잡고 쏜다. 공격 위력 a, 반격 계수 r */
const MEL={a:.85,r:3.2};
function resolve(a,e,kind,ai=a.i,rf=1,rr=1){
  const tm=state.m[e.i],dU=e.ld?2*shelt(e):U[e.k].def,se=str(e);
  let A=(kind==='ngf'?5:kind==='asw'?7:kind==='ssm'?8:kind==='raid'?(MAN.has(e.k)?3:8):U[a.k].atk)*str(a),sup=0;
  if(isG(a)&&!supAt(a.s,ai))A*=.7;
  if(kind==='melee'){A*=MEL.a;if(a.k==='arm'&&(tm==='f'||tm==='c'||tm==='u'))A*=.75;sup=state.units.filter(x=>x.hp>0&&x.s===a.s&&x!==a&&(x.k==='inf'||x.k==='arm')&&dist(x.i,e.i)===1).length;A*=1+Math.min(3,sup)*.15}
  if(a.k==='hel'&&e.k==='arm')A*=1.3;
  if(kind==='strike'&&isF(a)&&(a._sv!=null?a._sv:cntSt(a,'agm')>=2))A*=1.6; // 2발 동시 투하
  if((kind==='msl'||kind==='rkt')&&a._sv)A*=1.6;
  if(FACK.has(kind)&&isFac(e))A*=FACD;
  A*=wpnMod(a,e,kind);
  if(kind==='atgm')A*=VEH.has(e.k)?1.8:.5;
  if((kind==='fire'||kind==='rkt')&&(e.k==='arm'||e.k==='ifv'))A*=e.k==='arm'?.6:.8;
  if(a.k==='ifv'&&kind==='melee'&&e.k==='arm')A*=1.2;
  const D=(kind==='air'||kind==='sead'?dU*se:kind==='fpv'||(kind==='strike'&&isF(a))?dU*se*Math.sqrt(T[tm].d):dU*se*T[tm].d)*digF(e);
  const d=Math.max(1,Math.round(3*A/D*rf));let r=0;
  if(e.hp-d>0){
    const s2=str({k:e.k,hp:e.hp-d});
    if((kind==='melee'||kind==='raid'&&MAN.has(e.k))&&!e.ld){const ra='ret'in U[e.k]?U[e.k].ret:U[e.k].atk;if(ra>0)r=Math.max(0,Math.round((kind==='melee'?MEL.r:2)*ra*s2/(U[a.k].def*str(a)*T[state.m[ai]].d)*rr))}
    if(kind==='air'&&isF(e))r=Math.max(0,Math.round(2*6*s2/(5*str(a))*rr));
  }
  return{d,r,sup};
}
function intercept(e,a){
  const dl=alive(e.s).some(r=>(r.k==='rdr'||r.k==='aew')&&r.em&&!r.ld&&!jammed(r));
  const zs=[];
  const km=a._kind==='rkt'?.7:a._kind==='cm'?.85:1;
  for(const z of alive(e.s)){if(z.sh<=0)continue;const d=dist(z.i,e.i);
    if(z.k==='abm'&&mg(z,'ib')>0&&d<=ICP.ABR&&(z.em||(dl&&!jammed(z))))zs.push([z,ICP.abm*(jammed(z)?.6:1)*km,'ib']);
    else if((z.k==='sam'||z.k==='ddg')&&mg(z,'sm')>0&&d<=3&&(z.em||(dl&&!jammed(z))))zs.push([z,ICP.sam*(jammed(z)?.6:1)*km,'sm']);
    else if(z.k==='ffg'&&mg(z,'sr')>0&&d<=1)zs.push([z,ICP.ffg*km,'sr']);
    else if(z.k==='shd'&&mg(z,'sr')>0&&d<=1)zs.push([z,ICP.shd*km,'sr'])}
  if(!zs.length)return null;
  zs.sort((p,q)=>q[1]-p[1]||dist(p[0].i,e.i)-dist(q[0].i,e.i));
  const tried=[];let ok=false,z=null;
  for(const[zz,pp,mt]of zs.slice(0,ICP.max)){z=zz;ok=rnd()<pp;z.sh--;useM(z,mt);z.rv=1;state.idf[a.s][z.id]=1;tried.push(z.id);
    state.ev[z.s].push(`턴${state.turn} 아군 ${U[z.k].n} ${z.id}가 ${e.id}를 노린 적 미사일 요격: ${ok?'성공':'실패'}`);
    if(ok)break}
  bump();
  state.ev[a.s].push(`턴${state.turn} ${a.id} 미사일 → ${nm(a.s,e)}: 적 요격 ${tried.length}회(${tried.join(',')}) ${ok?'성공, 무력화':'모두 실패'}`);
  return{z,ok,n:tried.length};
}
function duel2(a,e){
  a.st.push('aam');
  const r=duel(a,e);
  return{kind:'air',d:r.lose===e?r.d:0,r:r.lose===a?r.d:0,kill:e.hp<=0,lost:a.hp<=0,ex:r.why+(r.win?` → ${r.win.id} 승리`:'')};
}
/* 명령을 넣는 중의 공격: 탄과 행동만 쓰고 피해는 예상치로만 센다. 주사위를 굴리지 않는다. state.aim에 표적별 예상 피해를 모은다 */
const adP=(z,a)=>{const S=z.k==='sam'||z.k==='ddg',I=z.k==='itc',j=(S||I)&&jammed(z);return S?(SAM_P[a.k]||.6)*(low(a)?.6:1)*(j?.6:1):I?(ICD[a.k]||0)*(j?.6:1)*(.3+.7*wx().dr):(SHD_P[a.k]||.4)};
function aim(a,e,kind){
  const o={kind,set:1,d:0,r:0,kill:false,lost:false};
  if(kind==='sam'||kind==='aaa'){o.p=adP(a,e);o.d=Math.round(o.p*(kind==='sam'?6:4));a.sh--;useM(a,kind==='sam'?'sm':a.k==='itc'?'iq':'sr')}
  else if(kind==='air'&&isF(e))o.duel=1;
  else{
    if((kind==='msl'||kind==='rkt')&&mg(a,KMU[kind])>0&&mdef(a.s,e).ids.length>0){useM(a,KMU[kind]);a._sv=1}
    const x=resolve(a,e,kind);o.d=x.d;o.r=x.r;delete a._sv;
  }
  a.fi=1;if(!isA(a))a.mv=1;else if(kind==='kami')a.mp=mvOf(a);
  const t=(state.aim??={})[e.id]??={n:0,d:0};t.n++;t.d+=o.d;bump();return o;
}
function fight(a,e,kind){
  if(REC)ord(a.id).at={e:e.id,k:kind};
  const wasK=idd(a.s,e);
  if(state.set&&(kind==='sam'||kind==='aaa'))return aim(a,e,kind);
  if(kind==='sam'||kind==='aaa'){const x=adFire(a,e);a.fi=1;a.mv=1;bump();updateSeen();return{kind,d:x.d,r:0,hit:x.hit,kill:x.kill,lost:false}}
  let ex='';
  if(kind==='strike'&&isF(a)){a._sv=cntSt(a,'agm')>=2?1:0;if(a._sv)useSt(a,'agm')}
  if(isF(a))useSt(a,kind==='air'?'aam':kind==='sead'?'arm':kind==='ssm'?'asm':'agm');
  if(isN(a))a.rv=1;
  if(!isF(a)){if(kind==='ssm')useM(a,'as');else if(KMU[kind])useM(a,KMU[kind])}
  if(a.k==='hel')useM(a,'at');
  if(state.set)return aim(a,e,kind);
  if(kind==='air'&&isF(e)){
    const r=duel2(a,e);a.fi=1;bump();updateSeen();return r;
  }
  if(kind==='fpv'&&(jamAt(a.s,e.i)||alive(e.s).some(z=>z.k==='shd'&&mg(z,'sr')>0&&dist(z.i,e.i)<=1))&&rnd()<.5){a.fi=1;a.mv=1;bump();state.ev[a.s].push(`턴${state.turn} 아군 FPV 드론 ${a.id}: 적 전자전·대드론 방어에 무력화`);return{kind,d:0,r:0,kill:false,lost:false,ex:'적 전자전·대드론 방어에 무력화'}}
  if((kind==='fpv'||kind==='kami')&&wx().dr<1&&rnd()>wx().dr){a.fi=1;if(!isA(a))a.mv=1;if(a.k==='lm')a.hp=0;bump();const t=`${wxName()}에 드론 실패`;state.ev[a.s].push(`턴${state.turn} 아군 ${a.id}: ${t}`);return{kind,d:0,r:0,kill:false,lost:false,ex:t}}
  if(kind==='fpv'){const z=itcVsFpv(e);if(z){a.fi=1;a.mv=1;state.ev[a.s].push(`턴${state.turn} 아군 FPV 드론 ${a.id}: 적 요격 드론에 격추`);state.ev[z.s].push(`턴${state.turn} 아군 요격드론팀 ${z.id}: 적 FPV 드론 격추`);return{kind,d:0,r:0,kill:false,lost:false,icp:z.id,ex:'요격 드론에 격추'}}}
  if(kind==='msl'||kind==='ssm'||kind==='rkt'||kind==='cm'){
    if(kind==='msl'||kind==='rkt'){a.rv=1;state.idf[e.s][a.id]=1}
    // 방어된 표적에는 2발 연사(포대 일제 사격). 발마다 따로 요격된다
    const mt=KMU[kind],two=(kind==='msl'||kind==='rkt')&&mg(a,mt)>0&&mdef(a.s,e).ids.length>0;if(two)useM(a,mt);
    let pass=0,ics=[];a._kind=kind;
    for(let q=0;q<(two?2:1);q++){const ic=intercept(e,a);if(ic&&ic.ok)ics.push(ic.z.id);else pass++}
    delete a._kind;
    if(!pass){a.fi=1;a.mv=1;bump();updateSeen();return{kind,d:0,r:0,kill:false,lost:false,icp:ics[0],ex:`${two?'2발 모두 ':''}${ics.join(',')} 요격에 무력화`}}
    if(two&&pass===2)a._sv=1;
    if(ics.length||two)ex=two?`2발 발사 · ${pass}발 통과${ics.length?` (요격 ${ics.join(',')})`:''}`:'요격 모두 실패';
  }
  if(a.k==='usv'){const ds=alive(e.s).filter(z=>(z.k==='ddg'||z.k==='ffg')&&z.sh>0&&dist(z.i,a.i)<=1).slice(0,2);for(const z of ds){z.sh--;z.rv=1;const ok=rnd()<.45;state.ev[z.s].push(`턴${state.turn} 아군 ${U[z.k].n} ${z.id} 근접 방어로 적 무인수상정 사격: ${ok?'격파':'실패'}`);if(ok){a.hp=0;a.fi=1;bump();state.ev[a.s].push(`턴${state.turn} 아군 무인수상정 ${a.id} → ${nm(a.s,e)}: ${z.id} 근접 방어에 격파`);checkOver();updateSeen();return{kind,d:0,r:0,kill:false,lost:true,ex:`${z.id} 근접 방어에 격파`}}}}
  const x=resolve(a,e,kind,a.i,.8+.4*rnd(),.8+.4*rnd());x.d=Math.min(x.d,e.hp);delete a._sv;
  if(GPSK[kind]&&(kind!=='strike'||isF(a))&&!isN(e)&&jamAt(a.s,e.i))ex=(ex?ex+' · ':'')+'GPS 교란으로 위력 감소';
  e.hp=Math.max(0,e.hp-x.d);a.hp=Math.max(0,a.hp-x.r);a.fi=1;if(!isA(a))a.mv=1;
  if(kind==='kami')a.hp=0;
  if(kind==='raid'){a.rv=1;state.idf[e.s][a.id]=1}
  if(kind==='strike'&&a.hp>0&&rnd()<(low(a)?.4:.25)&&state.units.some(y=>y.hp>0&&y.s===e.s&&y.k==='inf'&&dist(y.i,a.i)<=1)){a.hp=Math.max(0,a.hp-2);ex='휴대용 대공에 2 피해'}
  if(kind==='fire'||kind==='rkt'){const rd=state.units.find(r=>r.hp>0&&r.k==='rdr'&&r.em&&r.s!==a.s&&!jammed(r)&&dist(r.i,a.i)<=RDR_CB);if(rd){a.rv=1;ex='적 대포병 레이더에 위치 노출';state.ev[e.s].push(`턴${state.turn} 대포병 레이더 ${rd.id}: 적 자주포 ${a.id} 사격 위치 ${lab(a.i)} 포착`)}}
  if(e.hp<=0)state.idf[a.s][e.id]=1;
  civHit(a,e,kind);
  if(isFac(e)&&x.d>0)infraHit(a,e);
  if(e.k==='wing'&&x.d>0){const t=abHit(a,e,x.d,kind);if(t)ex=(ex?ex+' · ':'')+t}
  if(e.hp<=0&&e.car){const c=byId(e.car);if(c){c.hp=0;c.cr=null;for(const x of[a.s,e.s])state.ev[x].push(`턴${state.turn} ${U[e.k].n} ${e.id} 손실, 탑재한 ${c.id}(${U[c.k].n})도 손실`)}e.car=null}
  bump();
  const seenA=sees(e.s,a),tail=`${x.d} 피해${x.r?`, 반격 ${x.r}`:''}`;
  const reveal=!wasK&&e.hp<=0?` (정체: ${e.id} ${U[e.k].n})`:'';
  const tg=wasK?`${e.id}(${U[e.k].n})`:`${e.sig}(${SIG[e.k]} 신호)`;
  state.ev[a.s].push(`턴${state.turn} 아군 ${a.id}(${U[a.k].n}) ${KIND[kind]} → ${tg}: ${tail}${e.hp<=0?' → 격파'+reveal:''}${kind==='kami'?' · 자폭':a.hp<=0?' → 아군 손실':''}${ex?' · '+ex:''}`);
  const who=seenA&&a.hp>0?nm(e.s,a):kind==='fire'?'보이지 않는 적 포병':kind==='msl'?`적 미사일 ${a.id}`:kind==='torp'?'적 잠수함':isA(a)?(kind==='kami'?'적 자폭드론':'미확인 적 항공기'):'미확인 적';
  state.ev[e.s].push(`턴${state.turn} ${who}의 ${KIND[kind]} → 아군 ${e.id}: ${tail}${e.hp<=0?' → 아군 손실':''}${a.hp<=0&&kind!=='kami'?' → 공격자 격파':''}`);
  if(kind==='torp'||kind==='asw')state.idf[e.s][a.id]=1;
  checkOver();updateSeen();
  return{kind,d:x.d,r:x.r,sup:x.sup,kill:e.hp<=0,lost:a.hp<=0&&kind!=='kami',ex,rev:reveal};
}
/* 승패: 거점 점수(마을 1 · 도시·공업도시·항구 2 · 수도 3). 전체의 hold 이상을 turns턴 연속 지키면 이긴다.
   마지막 턴까지 가면 쌓인 승점으로 판정하고, 차이가 mg보다 작을 때만 비긴다.
   loot: 적 도시를 처음 점령할 때 산업 1당 얻는 자금, lose: 도시를 잃을 때 지지도, cas·kil: 부대 값어치당 지지도 증감 */
const VIC={hold:.65,turns:3,mg:.06,loot:6,lose:{town:3,city:5,big:9},gain:.6,cas:26,kil:36};
const cityPt=c=>c.hq?3:c.kind==='town'?1:2,holdPt=s=>state.cities.reduce((a,c)=>a+(c.o===s?cityPt(c):0),0),share=s=>holdPt(s)/state.cities.reduce((a,c)=>a+cityPt(c),0);
function checkOver(){if(state.over||state.set)return;for(const s of['B','R'])if(!state.units.some(u=>u.hp>0&&u.s===s&&MAN.has(u.k))){state.over={w:foe(s),how:`${SN[s]} 기동 부대 전멸`};return}}
function baseU(id,s,k,i,x={}){
  const mz={};for(const t in MAG[k]||{})mz[t]=MAG[k][t];
  const u={id,s,k,hp:U[k].hp,i,mv:0,fi:0,mp:0,em:['sam','rdr','dcy','aew','ddg','abm'].includes(k)?1:0,rv:0,sh:k==='abm'||k==='itc'?3:['sam','shd','ddg','ffg'].includes(k)?2:0,fu:U[k].fuel||0,ld:U[k].d==='a'?1:0,mz,gs:k==='tnk'?4:0,car:null,cr:null,mn:k==='eng'?3:SMN[k]||0,sig:'',pt:0,cg:k==='mnt'?3:0,mt:0,rx:0,nl:null,lo:null,st:null,...x};
  return u;
}
function mkUnit(s,k,i,x={}){
  const u=baseU(s+(++state.nid[s]),s,k,i,{sig:EMIT.has(k)?newSig():'',pt:k==='wing'?2:0,...x});
  if(isF(u)){const L=loOf(u);u.lo=[...(L.cap||L.sead)];u.st=[...u.lo];u.fu=fuelMax(u)}
  return u;
}
function newSig(){const used=new Set(state.units.map(u=>u.sig));let n;do n='S'+(10+Math.floor(rnd()*90));while(used.has(n)&&used.size<85);return n}
/* 시가지는 붙어 있는 도시의 주거지로 본다(노출 절반) */
const civC=h=>cityAt(h)||(state.m[h]==='u'?state.cities.find(c=>dist(c.i,h)<=2):null);
const civExp=(kind,h)=>{const c=civC(h);return c&&CIVK[kind]&&state.m[h]!=='s'?c.pop*CIVK[kind]*(c.i===h?1:.5):0};
function civPen(a,e,kind,sty){const fb=isFac(e)&&e.k!=='npp'?ap(sty).facW:0;const ip=INFP[e.k]?INFP[e.k]*ap(sty).civI*(state.eco[a.s].intl<45?2:1)+(e.k==='npp'?40:0):0;return ip-fb+civPen0(a,e,kind,sty)}
function civPen0(a,e,kind,sty){const x=civExp(kind,e.i);if(!x)return 0;const ec=state.eco[a.s];return x*ap(sty).civA*(ec.intl<45?2:1)*(civC(e.i).kind==='city'?.7:1.3)}
function infraHit(a,e){
  const p=INFP[e.k];if(!p||!state.eco)return;const ec=state.eco[a.s],ev=state.eco[e.s];
  let dI=p,txt=`민간 기반시설 타격: ${U[e.k].n}`;
  if(e.k==='npp'){ev.sup=Math.max(0,ev.sup-4);ev.intl=Math.min(100,ev.intl+3);if(e.hp<=0){dI+=25;ev.sup=Math.max(0,ev.sup-10);ec.civ+=40;txt+=' 파괴 · 방사능 누출'}}
  ec.intl=Math.max(0,ec.intl-dI);
  state.pev.push({s:a.s,pol:`${txt} · 국제 여론 -${dI}`});
}
function civHit(a,e,kind){
  const c=civC(e.i),x=civExp(kind,e.i);if(!x||!state.eco)return;
  const cas=Math.round(x*(.5+rnd()));if(cas<=0)return;
  const rear=c.kind!=='city',vic=c.home||e.s,ec=state.eco[a.s];
  c.dmg=Math.min(.8,c.dmg+cas*.03);
  const dI=cas*(c.home===a.s?.5:1.2)*(rear?1.5:1);ec.intl=Math.max(0,ec.intl-dI);ec.civ+=cas;
  if(vic){const ev=state.eco[vic];ev.sup=Math.max(0,ev.sup-cas*.4);if(vic!==a.s)ev.intl=Math.min(100,ev.intl+cas*.3)}
  state.pev.push({s:a.s,pol:`민간 피해: ${c.n}(${KIND[kind]}) 사상 ${cas} · 국제 여론 -${dI.toFixed(1)}${vic?` · ${SN[vic]} 지지도 -${(cas*.4).toFixed(1)}`:''} · 도시 기능 ${Math.round((1-c.dmg)*100)}%`});
}
function ecoMod(s){const e=state.eco[s];let k=1;if(e.sup<25)k*=.7;else if(e.sup<40)k*=.85;if(e.intl<20)k*=.5;else if(e.intl<40)k*=.75;return k}
const sanc=s=>state.eco[s].intl<40;
const protest=s=>state.eco[s].sup<25;
const facs=(s,k)=>state.units.filter(u=>u.hp>0&&u.s===s&&u.k===k);
const grid=(s,h)=>facs(s,'sub').some(b=>dist(b.i,h)<=SUB_R);
const priceU=(s,k)=>Math.round(COST[k]*pm(s));
const priceM=(s,t)=>Math.round(MU[t].c*pm(s));
const OILIMP={c:14,n:12},CYB={c:10};
const priceX=(s,k)=>k.startsWith('mob:')?0:k.startsWith('cov:')?COV.c:k==='oil'?Math.round(OILIMP.c*pm(s)):k==='cyb'?Math.round(CYB.c*pm(s)):k.startsWith('mu:')?priceM(s,k.slice(3)):priceU(s,k);
const nameX=k=>k.startsWith('mob:')?MOB[+k.slice(4)].n:k.startsWith('cov:')?`침투 드론: ${COVN[k.slice(4)]}`:k==='oil'?'원유 수입':k==='cyb'?'사이버 작전':k.startsWith('mu:')?`${MU[k.slice(3)].n} ×${MU[k.slice(3)].b}`:U[k].n;
function blockade(s){
  if(!isSea()){const h=hubOf(s);if(h<0)return 1;return cityAt(h).dmg>.6||state.units.some(x=>x.hp>0&&x.s!==s&&MAN.has(x.k)&&!x.cr&&dist(x.i,h)<=2)?1:0} // 내륙: 철도 거점이 부서지거나 적이 2칸 안
  const p=portOf(s);if(p<0)return 1;const en=state.units.some(x=>x.hp>0&&x.s!==s&&(x.k==='ddg'||x.k==='ffg'||x.k==='ssk')&&dist(x.i,p)<=3),own=state.units.some(x=>x.hp>0&&x.s===s&&(x.k==='ddg'||x.k==='ffg')&&dist(x.i,p)<=3);return en&&!own?1:0}
function factoryFor(s,k){
  if(k==='oil'||k==='cyb'||k.startsWith('cov:'))return null;
  const ty=k.startsWith('mu:')?'M':PROD[k];if(!ty||ty==='P')return null;
  const fs=facs(s,PF[ty]);if(!fs.length)return undefined;
  const load=f=>state.q[s].filter(q=>q.f===f.id).length/LINES[f.k]-(grid(s,f.i)?0:5)+(f.hp<U[f.k].hp/2?1:0);
  return fs.sort((a,b)=>load(a)-load(b))[0];
}
function pCity(s){const ehq=base(foe(s));return state.cities.filter(c=>c.o===s&&c.kind!=='town').sort((a,b)=>dist(a.i,ehq)-dist(b.i,ehq))[0]}
function canBuy(s,k){
  const e=state.eco[s],pr=priceX(s,k);
  if(k==='oil'){if(hubOf(s)<0)return isSea()?'항구 없음':'철도 거점 없음';if(e.blk)return isSea()?'해상 봉쇄':'철도 차단';if(e.intl<20)return'전면 제재: 원유 금수';}
  else if(k==='cyb'){if(state.cyU&&state.cyU[s]===state.turn)return'이번 턴 이미 실행';}
  else if(k.startsWith('cov:')){if(!COVN[k.slice(4)])return'없는 작전';const l=covLeft(s);if(l>0)return`준비 중: ${l}턴 뒤 가능`}
  else if(k.startsWith('mob:')){const x=+k.slice(4);if(!MOB[x])return'없는 동원 단계';if(x===(e.mob||0))return'현재 단계';return''}
  else if(k.startsWith('mu:')){const t=k.slice(3);if(!MU[t])return'없는 탄약';if(sanc(s)&&ADVM.has(t))return'국제 제재로 수입 부품 불가';if(!facs(s,'fM').length)return'탄약 공장 없음';}
  else{
    if(!COST[k]||!PROD[k])return'생산 불가';
    if(!isSea()&&(PROD[k]==='S'||k==='cdm'))return'바다 없는 맵';
    if(sanc(s)&&ADV.has(k))return'국제 제재로 첨단 장비 수입 불가';
    if((MPC[k]||0)>(e.mp||0))return`병력 부족(${MPC[k]} 필요, ${Math.floor(e.mp||0)} 보유)`;
    const ty=PROD[k];
    if(ty==='P'){if(!pCity(s))return'징집할 도시 없음'}
    else if(!facs(s,PF[ty]).length)return`${U[PF[ty]].n} 없음`;
    if((ty==='A'||k==='lm')&&!wings(s).length)return'비행장 없음';
    if(ty==='S'&&portOf(s)<0)return'항구 없음';
  }
  if(e.m<pr)return`자금 부족(${pr})`;
  return'';
}
function buy(s,k){
  const err=canBuy(s,k);if(err)return{err};
  const e=state.eco[s],pr=priceX(s,k);e.m-=pr;
  if(REC)(REC.$buy??=[]).push(k);
  if(k.startsWith('mob:')){const x=+k.slice(4),up=x>(e.mob||0);e.mob=x;if(up)e.sup=Math.max(0,e.sup-(x===2?4:2));const txt=`동원 단계: ${MOB[x].n}${up?` · 발표 충격 지지도 -${x===2?4:2}`:''}`;state.pev.push({s,pol:txt});return{txt}}
  if(MPC[k])e.mp=Math.round((e.mp-MPC[k])*10)/10;
  if(k.startsWith('cov:'))(state.covU??={})[s]=state.turn;
  if(k==='cyb'){
    (state.cyU??={})[s]=state.turn;if(state.set)return{txt:`사이버 작전 주문 (${pr})`};const o=state.eco[foe(s)];let txt='사이버 작전: ';
    if(rnd()<.55){o.cy=2;txt+=`${SN[foe(s)]} 전력망 교란 성공(2턴간 발전 -40%)`}else txt+='실패';
    if(rnd()<.3){e.intl=Math.max(0,e.intl-3);txt+=' · 배후 발각, 국제 여론 -3'}
    state.pev.push({s,pol:txt});return{txt:`${txt} (${pr})`};
  }
  const f=factoryFor(s,k),t=k==='oil'?1:k.startsWith('cov:')?COV.t:k.startsWith('mu:')?MUT[k.slice(3)]:BT(k);
  const q={k,f:f?f.id:null,t,t0:t};if(PROD[k]==='P')q.at=pCity(s).i;
  state.q[s].push(q);
  return{txt:`${nameX(k)} 주문 (${pr}${pm(s)>1?` · 제재 할증 ×${pm(s)}`:''} · ${t}턴${f?` · ${U[f.k].n} ${f.id}`:''})`};
}
function spawnAt(s,k,at){
  const ok=h=>!NOGO.has(state.m[h])&&!state.units.some(x=>x.hp>0&&isG(x)&&!x.cr&&x.i===h);
  if(U[k].d==='a'){const w=abase(s,at);return w}
  if(U[k].d==='n'){return portOf(s)}
  if(ok(at))return at;for(const h of NB[at])if(ok(h))return h;for(const a of NB[at])for(const h of NB[a])if(ok(h))return h;return-1;
}
function power(s,dry){
  const e=state.eco[s];let sup=0,dem=0,th=0,on=0,oil=e.oil;
  for(const f of alive(s)){
    if(!isFac(f))continue;const g=grid(s,f.i),r=f.hp/U[f.k].hp;
    if(f.k==='npp'&&g)sup+=14*r;
    if(f.k==='pwr'&&g){th++;if(oil>=1.5){oil-=1.5;if(!dry){e.oil=Math.round((e.oil-1.5)*100)/100;e.ou+=1.5}sup+=8*r;on++}}
    if(PWD[f.k]&&g)dem+=PWD[f.k];
  }
  for(const c of state.cities)if(c.o===s)dem+=c.pop*.4;
  if(e.cy>0){sup*=.6;if(!dry)e.cy--}
  e.pw=Math.round(sup*10)/10;e.pd=Math.round(dem*10)/10;e.pr=dem?Math.min(1,sup/dem):1;
  if(th>on&&!dry)state.pev.push({s,pol:`유류 부족: 화력발전소 ${th-on}곳 가동 중단`});
}
function economy(){
  for(const s of['B','R']){
    const e=state.eco[s];
    e.blk=blockade(s);
    power(s);
    const pt=protest(s)?.75:1;let oi=0;
    // production
    const fx=new Map();
    for(const q of state.q[s]){
      if(q.f){let f=byId(q.f);if(!f||f.hp<=0||f.s!==s){const g=factoryFor(s,q.k);if(g){q.f=g.id;f=g}else{q.dead=1;e.m+=Math.round(priceX(s,q.k)*.5);e.mp+=MPC[q.k]||0;state.pev.push({s,pol:`${nameX(q.k)} 주문 취소: 공장 상실 (50% 환불)`});continue}}
        const n=fx.get(f.id)||0;if(n>=LINES[f.k])continue;fx.set(f.id,n+1);
        const eff=(grid(s,f.i)?e.pr:0)*(f.hp>=U[f.k].hp/2?1:.5)*pt;q.t=Math.round((q.t-eff)*100)/100;
      }else q.t=Math.round((q.t-pt)*100)/100;
      if(q.t>1e-6)continue;
      if(q.k==='oil'){const k=oilCut(s),n=Math.round(OILIMP.n*k);e.oil+=n;oi+=n;q.done=1;state.pev.push({s,pol:`원유 ${n} 도입${k<1?` (항구 주변 기뢰로 ${Math.round((1-k)*100)}% 감소)`:''}`});continue}
      if(q.k.startsWith('cov:')){q.done=1;covRun(s,q.k.slice(4));continue}
      if(q.k.startsWith('mu:')){const t=q.k.slice(3);e.mu[t]+=MU[t].b;q.done=1;state.pev.push({s,pol:`생산 완료: ${MU[t].n} ${MU[t].b}발 (재고 ${e.mu[t]})`});continue}
      const from=q.f?byId(q.f).i:q.at,h=spawnAt(s,q.k,from);if(h<0){q.t=0;continue}
      const u=mkUnit(s,q.k,h);state.units.push(u);q.done=1;state.pev.push({s,pol:`생산 완료: ${u.id} ${U[q.k].n} @${lab(h)}`});
    }
    state.q[s]=state.q[s].filter(q=>!q.done&&!q.dead);
    // oil
    for(const f of facs(s,'ref')){const g=grid(s,f.i),o=8*f.hp/U[f.k].hp*(g?.5+.5*e.pr:.4);e.oil+=o;oi+=o}
    e.oil=Math.round(e.oil*100)/100;e.oi=Math.round(oi*10)/10;e.ouL=Math.round(e.ou*10)/10;e.ou=0;
    // income
    let inc=8;for(const c of state.cities)if(c.o===s)inc+=(c.ind*2*(1-c.dmg)+(c.hq?4:0))*(c.home===s||!c.home?1:.5);
    inc=Math.round(inc*ecoMod(s)*(.6+.4*e.pr)*MOB[e.mob||0].inc);
    const upk=Math.round(alive(s).filter(u=>!isFac(u)).reduce((a,u)=>a+(COST[u.k]||0)*(UPKR[U[u.k].d]||.03),0));
    e.inc=inc;e.upk=upk;e.m+=inc-upk;
    if(e.m<0){e.sup=Math.max(0,e.sup-3);state.pev.push({s,pol:`재정 적자(부채 ${-e.m}) · 지지도 -3`})}
    if(e.pr<.8){const d=Math.round((1-e.pr)*4*10)/10;e.sup=Math.max(0,e.sup-d);state.pev.push({s,pol:`전력 부족(공급 ${Math.round(e.pr*100)}%) · 정전 피해 · 지지도 -${d}`})}
    if(state.turn>10)e.sup=Math.max(0,e.sup-.5);
    // 병력 동원
    e.mpg=mpGen(s);e.mp=Math.round((e.mp+e.mpg)*10)/10;
    if(MOB[e.mob||0].sup)e.sup=Math.max(0,e.sup-MOB[e.mob].sup);
    // 해외 원조
    e.aid=0;
    if(e.intl>=AID.money){const a=Math.round((e.intl-50)*.25*aidFat());if(a>0){e.m+=a;e.aid=a}}
    if(e.intl>=AID.mu&&state.turn%3===0){const need=muNeed(s),ts=Object.keys(MU).filter(t=>need[t]>0&&(!ADVM.has(t)||e.intl>=AID.eq)).sort((a,b)=>e.mu[a]/need[a]-e.mu[b]/need[b]).slice(0,e.intl>=75?3:2);
      if(ts.length){for(const t of ts)e.mu[t]+=MU[t].b;state.pev.push({s,pol:`해외 원조: 탄약 ${ts.map(t=>MU[t].n+' '+MU[t].b).join(', ')}`})}}
    if(e.intl>=AID.eq&&state.turn%5===0){const k=['atg','sam','ifv','spg','shd'][(state.turn/5|0)%5],h=spawnAt(s,k,base(s));if(h>=0){const u=mkUnit(s,k,h);state.units.push(u);state.pev.push({s,pol:`해외 원조: 장비 ${U[k].n} ${u.id} 인도 @${lab(h)}`})}}
    if(e.aid)state.pev.push({s,pol:`해외 원조: 자금 +${e.aid}${aidFat()<1?` (원조 피로 ×${aidFat().toFixed(2)})`:''}`});
    const occ=state.cities.filter(c=>c.o===s&&c.home&&c.home!==s).length;if(occ)e.intl=Math.max(0,e.intl-occ*.4);
    e.intl=Math.min(100,e.intl+(e.intl<70?1:0));
    for(const c of state.cities)if(c.o===s&&c.dmg>0)c.dmg=Math.max(0,c.dmg-.03);
  }
  for(const u of state.units)if(u.hp<=0&&!state.dead[u.id]){state.dead[u.id]=1;const c=COST[u.k]||5,o=state.eco[u.s],f=state.eco[foe(u.s)];o.lost+=c;if(UNM.has(u.k))continue;o.sup=Math.max(0,o.sup-c/VIC.cas);f.sup=Math.min(100,f.sup+c/VIC.kil)}
  for(const c of state.cities){const p=state.cown[c.i];if(p!==c.o){const w=VIC.lose[c.kind]||VIC.lose.big;if(c.o){const e=state.eco[c.o];e.sup=Math.min(100,e.sup+w*VIC.gain);if(c.home&&c.home!==c.o&&!c.lt){c.lt=1;const g=c.ind*VIC.loot;e.m+=g;state.pev.push({s:c.o,pol:`${c.n} 점령 · 물자 노획 자금 +${g}`})}}if(p){const e=state.eco[p];e.sup=Math.max(0,e.sup-w);state.pev.push({s:p,pol:`${c.n} 상실 · ${SN[p]} 지지도 -${w}`})}state.cown[c.i]=c.o}}
  for(const s of['B','R']){const e=state.eco[s];
    if(e.sup<40&&!e.wP){e.wP=1;state.pev.push({s,pol:'반전 여론 확산: 세수 감소'+(e.sup<25?', 생산 지연':'')})}else if(e.sup>=45)e.wP=0;
    if(e.intl<40&&!e.wS){e.wS=1;state.pev.push({s,pol:`국제 제재 발동: 수입 감소, 첨단 장비 구매 금지, 수입 물가 ×${pm(s)}`})}else if(e.intl>=45)e.wS=0;
    if(e.blk&&!e.wB){e.wB=1;state.pev.push({s,pol:isSea()?'해상 봉쇄: 원유 수입 차단':'철도 차단: 원유 수입 차단'})}else if(!e.blk)e.wB=0;
    if(e.sup<=0&&!state.over)state.over={w:foe(s),how:`${SN[s]} 정부 붕괴(지지도 0) · 정전 수용`};
  }
}
const MUSE={sh:['spg'],rk:['mlrs'],bm:['msl'],cm:['bmb'],as:['ddg','ffg','cdm'],sm:['sam','ddg'],sr:['shd','ffg'],ib:['abm'],at:['atg','hel'],tp:['ddg','ffg','ssk'],dr:['fpv'],iq:['itc']};
function muNeed(s){
  const n={};for(const t in MU)n[t]=0;
  for(const u of alive(s)){for(const t in MAG[u.k]||{})n[t]+=MAG[u.k][t];if(isF(u)){n.aa+=3;n.ag+=u.k==='eww'?0:2;n.ar+=1;n.as+=.5}}
  for(const q of state.q[s])if(MAG[q.k])for(const t in MAG[q.k])n[t]+=MAG[q.k][t];
  return n;
}
function aiBuy(s,sty){
  const P=ap(sty),A=sty==='A',e=state.eco[s],me=alive(s),en=visP(s),n=k=>me.filter(u=>u.k===k).length+state.q[s].filter(q=>q.k===k).length,man=me.filter(u=>MAN.has(u.k)).length+state.q[s].filter(q=>MAN.has(q.k)).length;
  const ef=estF(s),mf=me.filter(isF).length+state.q[s].filter(q=>FTR.has(q.k)).length;
  const done=[],res=protest(s)?0:P.reserve;
  const tryB=(k,keep=res)=>{if(e.m-priceX(s,k)<keep)return false;const r=buy(s,k);if(!r.err){done.push(nameX(k));return true}return false};
  // 1. oil
  const oq=state.q[s].filter(q=>q.k==='oil').length;
  if(e.oil<P.oilLo&&!oq)tryB('oil',0);if(e.oil<20&&oq<2)tryB('oil',0);
  // 2. munitions
  const need=muNeed(s),mq=t=>state.q[s].filter(q=>q.k==='mu:'+t).length;
  const lack=Object.keys(MU).map(t=>[t,(e.mu[t]+mq(t)*MU[t].b)/Math.max(1,need[t])]).filter(([t,r])=>need[t]>0&&r<P.muR).sort((a,b)=>a[1]-b[1]);
  for(const[t]of lack.slice(0,3))tryB('mu:'+t,0);
  // 2.5 mobilization: 병력이 모자라면 동원, 지지도가 낮거나 병력이 넉넉하면 해제
  {const cur=e.mob||0;let t=cur;
   if(e.mp<P.mobLo)t=Math.min(2,cur+1);else if(e.mp>P.mobHi||e.sup<P.mobSup-15)t=Math.max(0,cur-1);
   if(t>cur&&e.sup<P.mobSup&&t===2)t=1;
   if(t!==cur)tryB('mob:'+t,-1e9)}
  // 3. units
  const want=[];
  if(state.__gap)want.push('ifv','inf');
  if(P.pwF&&n('eng')<P.pwF&&(darkNpp(s)||e.pr<.8))want.push('eng'); // 정전 복구 인력
  if(n('cp')<P.nCp)want.push('cp');
  if(man<6)want.push(...FILLK[P.fillK]);
  if(mf<Math.min(ef+P.ftrX,P.ftrCap))want.push(e.m>=40&&!sanc(s)?'ftrS':'ftrH','ftr');
  if(n('sam')<P.nSam)want.push('sam');
  if(n('abm')<1&&en.some(x=>x.k==='msl'||x.k==='mlrs'||x.k==='bmb'))want.push('abm');
  if(n('eng')<2&&state.turn%3===1)want.push('eng');
  if(n('spg')<P.nSpg)want.push('spg');
  if(n('mlrs')<P.nMlrs)want.push('mlrs');
  if(n('msl')<P.nMsl)want.push('msl');
  if(n('shd')<P.nShd)want.push('shd');
  if(n('atg')<P.nAtg&&en.some(x=>x.k==='tnk'||x.k==='arm'||x.k==='ifv'||!idd(s,x)))want.push('atg');
  if(n('fpv')<P.nFpv)want.push('fpv');
  if(n('itc')<(P.nItc||0))want.push('itc');
  if(en.some(x=>isN(x)&&x.k!=='usv')&&n('ffg')+n('ddg')+n('cdm')<2)want.push(A?'ffg':'cdm');
  const enS=en.filter(x=>isN(x)&&x.k!=='usv').length;
  if(enS&&n('usv')<Math.min(3,enS))want.push('usv');
  if(n('lm')<P.nLm&&en.length>4)want.push('lm');
  if(n('eww')<P.nEww&&!sanc(s))want.push('eww');
  if(n('bmb')<P.nBmb&&!sanc(s)&&e.m>P.bmbM)want.push('bmb');
  if(n('mnt')<2)want.push('mnt');
  if(n('sof')<1)want.push('sof');
  if(man<P.manCap&&e.m>P.fill)want.push(...FILLK[P.fillK]);
  let cnt=0;const seen=new Set();
  for(const k of want){if(cnt>=P.maxBuy)break;if(seen.has(k))continue;seen.add(k);const f=factoryFor(s,k);if(f&&state.q[s].filter(q=>q.f===f.id).length>=LINES[f.k]+1)continue;if(tryB(k))cnt++}
  {const k=aiCov(s,P);if(k)tryB(k)}
  if(e.m>P.cybM&&state.turn%3===0&&state.eco[foe(s)].cy<=0)tryB('cyb');
  return done;
}
/* 전력망에서 끊긴 아군 원전(살아 있는 변전소·건설 중인 변전소가 근처에 없음) */
const darkNpp=s=>state.units.find(x=>x.hp>0&&x.s===s&&x.k==='npp'&&!grid(s,x.i)&&!state.units.some(b=>b.hp>0&&b.s===s&&b.k==='site'&&b.bt==='sub'&&dist(b.i,x.i)<=SUB_R));
function engBuild(u,sty,out){
  const s=u.s,e=state.eco[s];if(!engCan(u))return false;
  if(e.m>=12){const r=engOpts(u,'rep');if(r.length){const x=engDo(u,'rep',r[0]);if(!x.err){out.act=x.txt;out.why='피해 시설 복구';return true}}}
  if(ap(sty).pwF&&e.m>=BUILD.bsub.c){const np=darkNpp(s);if(np){const hs=engOpts(u,'bsub').filter(h=>dist(h,np.i)<=SUB_R).sort((a,b)=>dist(a,np.i)-dist(b,np.i));if(hs.length){const x=engDo(u,'bsub',hs[0]);if(!x.err){out.act=x.txt;out.why='원전 송전 복구: 변전소 재건';return true}}}}
  const has=k=>state.units.some(x=>x.hp>0&&x.s===s&&(x.k===k||x.k==='site'&&x.bt===k));
  const need=!has('sub')?'bsub':!has('ref')?'bref':!has('fM')?'bfm':e.pr<.6&&!state.units.some(x=>x.hp>0&&x.s===s&&x.k==='site'&&x.bt==='pwr')?'bpw':!has('fG')?'bfg':null;
  if(need&&e.m>=BUILD[need].c+10){const hs=engOpts(u,need);if(hs.length){const x=engDo(u,need,hs[0]);if(!x.err){out.act=x.txt;out.why=`기반시설 재건: ${BUILD[need].n}`;return true}}}
  const lead=alive(s).filter(x=>MAN.has(x.k)).sort((a,b)=>dist(a.i,base(foe(s)))-dist(b.i,base(foe(s))))[0];if(!lead)return false;
  const ab=abase(s,lead.i);
  if(wings(s).length+state.units.filter(x=>x.hp>0&&x.s===s&&x.k==='site'&&x.bt==='wing').length<2&&(ab<0||dist(ab,lead.i)>9)&&e.m>=BUILD.bab.c+20){const hs=engOpts(u,'bab').filter(h=>!visP(s).some(x=>MAN.has(x.k)&&dist(x.i,h)<=3));if(hs.length){const r=engDo(u,'bab',hs[0]);if(!r.err){out.act=r.txt;out.why='전선이 비행장에서 멀다. 전방 비행장 건설';return true}}}
  if(!state.units.some(x=>x.hp>0&&x.s===s&&(x.k==='dep'||x.k==='site'&&x.bt==='dep'))&&e.m>=BUILD.bdp.c+15&&!inSup(lead)||(!state.units.some(x=>x.hp>0&&x.s===s&&(x.k==='dep'||x.k==='site'))&&state.turn>4&&e.m>=60)){const hs=engOpts(u,'bdp').filter(h=>!visP(s).some(x=>MAN.has(x.k)&&dist(x.i,h)<=2));if(hs.length){const r=engDo(u,'bdp',hs[0]);if(!r.err){out.act=r.txt;out.why='전방 보급·생산 거점 건설';return true}}}
  return false;
}
function reload(u,full=true){
  const e=state.eco[u.s],M=MAG[u.k];if(!M)return'';const got=[];
  for(const t in M){const need=M[t]-mg(u,t);if(need<=0)continue;const k=Math.min(need,e.mu[t]);if(k>0){u.mz[t]+=k;e.mu[t]-=k;got.push(`${MU[t].n} ${k}`)}}
  return got.join('·');
}
function arm(u){
  const e=state.eco[u.s],out=[];let miss=0;
  for(const x of u.lo||[]){if(x==='tank'){out.push(x);continue}const t=STM[x];if(e.mu[t]>0){e.mu[t]--;out.push(x)}else miss++}
  return{st:out,miss};
}
function upkeep(s){
  const o=foe(s);
  for(const u of alive(s)){
    if(u.k==='site'){u.bl--;if(u.bl<=0){const k=u.bt;u.k=k;u.hp=U[k].hp;u.hs=0;if(k==='wing'){u.pt=2;state.m[u.i]='a';state.mapv++}else if(isFac(u)){state.m[u.i]='i';state.mapv++}state.pev.push({s,pol:`${U[k].n} 완공 @${lab(u.i)}`})}continue}
    if(u.k==='wing'){u.pt=Math.min(8,(u.pt||0)+(u.hp>=U.wing.hp/2&&!u.dis?2:1))} // 기지 자체 정비 능력
    if(isFac(u)){if(state.turn%2===0&&u.hp<U[u.k].hp)u.hp++;continue}
    if(u.k==='mnt'){const w=wings(s).find(x=>dist(x.i,u.i)<=1)||null;if(w&&u.cg>0){w.pt=Math.min(8,w.pt+u.cg);state.ev[s].push(`턴${state.turn} 정비 트럭 ${u.id}: 부품 ${u.cg}개 하역 → 비행단 ${w.pt}개`);u.cg=0}if(u.cg<3&&(state.cities.some(c=>c.o===s&&dist(c.i,u.i)<=1)||state.units.some(d=>d.hp>0&&d.s===s&&d.k==='dep'&&dist(d.i,u.i)<=1))){u.cg=3;state.ev[s].push(`턴${state.turn} 정비 트럭 ${u.id}: 부품 3개 적재`)}}
    if(isN(u)){const c=cityAt(u.i);if(c&&c.port&&c.o===s){const g=reload(u);if(g)state.ev[s].push(`턴${state.turn} 아군 ${u.id} 항구 재보급 (${g})`);u.hp=Math.min(U[u.k].hp,u.hp+2);if(SMN[u.k])u.mn=SMN[u.k]}}
    else if(!isA(u)){
      const kl=u.k==='sof'?0:kzTrue(s)[u.i],hot=kl>=KZ.slow;
      if(kl>0&&U[u.k].mv>0){kzHit(u,.5/(1+digL(u)*.6+fortL(u.i)*.6));if(u.hp<=0)continue}
      if(hot&&MAG[u.k]&&rnd()<.5){if(Object.keys(MAG[u.k]).some(t=>mg(u,t)<MAG[u.k][t]))state.ev[s].push(`턴${state.turn} 아군 ${u.id} 드론 위협으로 재보급 실패`)}else
      if(MAG[u.k]&&inSup(u)){const g=reload(u);if(g)state.ev[s].push(`턴${state.turn} 아군 ${u.id} 재보급 (${g})`)}
      if(!u.mv&&!u.fi&&!hot&&inSup(u)){const c=cityAt(u.i),adj=state.units.some(e=>e.hp>0&&e.s===o&&isG(e)&&!e.cr&&dist(e.i,u.i)===1),h=c&&c.o===s?2:adj?0:1;u.hp=Math.min(U[u.k].hp,u.hp+h)}
    }
    else if(u.ld||isAB(s,u.i)){
      if(!u.ld){u.ld=1;u.mt=1}
      const w=wingAt(s,u.i);
      if(u.mt&&w&&!(w.rw>0&&!SMALL.has(u.k))&&(u.mt===2||w.pt>0)){
        const full=u.mt===1;if(full)w.pt--;
        u.mt=0;if(u.nl){u.lo=u.nl;u.nl=null}let miss=0;if(u.lo){for(const x of u.st||[])if(STM[x])state.eco[s].mu[STM[x]]++;const r=arm(u);u.st=r.st;miss=r.miss}
        const g=reload(u);u.gs=u.k==='tnk'?4:0;u.fu=fuelMax(u);if(full)u.hp=Math.min(U[u.k].hp,u.hp+3);
        state.ev[s].push(`턴${state.turn} 아군 ${u.id} ${full?'정비':'재무장'} 완료${u.lo?` (${loTxt(u.st)})`:''}${g?` (${g})`:''}${miss?` · 탄약 재고 부족 ${miss}개 미장착`:''}${full?` · 비행단 부품 ${w.pt}`:''}`);
      }
    }
    else{useOil(u,.5);const tk=u.k!=='tnk'&&alive(s).find(t=>t.k==='tnk'&&air(t)&&t.gs>0&&dist(t.i,u.i)<=2);if(tk){tk.gs--;state.ev[s].push(`턴${state.turn} 공중급유기 ${tk.id}가 ${u.id} 급유 (남은 ${tk.gs})`)}else u.fu--;if(u.fu<0){u.hp=0;state.ev[s].push(`턴${state.turn} 아군 ${u.id}(${U[u.k].n}) 연료 고갈로 추락`)}}
    if(isG(u)&&U[u.k].mv>0&&!u.cr){if(u.dI===u.i)u.dg=Math.min(DIG_MAX,(u.dg||0)+1);else u.dg=0;u.dI=u.i}
    u.mv=u.fi=u.mp=0;u.ni=0;u.kzd=0;
  }
  for(const w of wings(s))if(w.rw>0){w.rw--;if(!w.rw)state.ev[s].push(`턴${state.turn} 비행장 ${w.id} 활주로 복구`)}
}
function c2Tick(){
  state.c2??={B:0,R:0};state.cpN??={};
  for(const s of['B','R']){
    if(state.c2[s]>0)state.c2[s]--;
    const n=state.units.filter(u=>u.s===s&&u.k==='cp'&&u.hp>0).length,was=state.cpN[s]??n;
    if(n<was){
      if(state.eco)state.eco[s].sup=Math.max(0,state.eco[s].sup-3);
      if(n>0){state.c2[s]=Math.max(state.c2[s],1);state.ev[s].push(`턴${state.turn} 지휘소 피격 · 예비 지휘소 인계, 지휘 마비 1턴 · 지지도 −3`)}
      else state.ev[s].push(`턴${state.turn} 지휘소 전멸 · 새 지휘소 확보 전까지 지휘 마비 (수도 ${HQ_R}칸 밖 지상군은 이동·공격 동시 불가) · 지지도 −3`);
      state.ev[foe(s)].push(`턴${state.turn} 적 지휘소 파괴 확인${n>0?' · 적 지휘 마비 1턴':' · 적 지휘소 전멸'}`);}
    if(n>0&&was===0)state.ev[s].push(`턴${state.turn} 지휘소 확보 · 지휘 복구`);
    state.cpN[s]=n;
  }
}
function endTurn(){
  c2Tick();
  upkeep('B');upkeep('R');
  economy();
  bump();updateSeen();checkOver();
  if(state.over)return;
  const dom=state.dom??={B:0,R:0};
  for(const s of['B','R']){state.vp[s]+=holdPt(s);dom[s]=share(s)>=VIC.hold?dom[s]+1:0;if(dom[s]>=VIC.turns){state.over={w:s,how:`${SN[s]} 거점 장악(${Math.round(share(s)*100)}%, ${VIC.turns}턴 유지)`};return}}
  if(state.turn>=MAXT){const b=state.vp.B,r=state.vp.R,w=Math.abs(b-r)>=(b+r)*VIC.mg?b>r?'B':'R':'D';state.over={w,how:`${MAXT}턴 종료 · ${w==='D'?'휴전(무승부)':'판정승'} · 승점 ${b} : ${r}`,lead:b>r?'B':r>b?'R':'D'};return}
  state.turn++;
  for(const z of state.units){if(z.hp<=0)continue;if(['sam','shd','ddg','ffg'].includes(z.k))z.sh=2;if(z.k==='abm'||z.k==='itc')z.sh=3;z.rx=0;z.gn=0}
  bump();updateSeen();
}
function sandbox(){const{log,...r}=state;const c=JSON.parse(JSON.stringify(r));c.log=log;return c}
/* AI 계획용 상태: 지금 안 보이는 적은 빼고, 미확인 신호는 겉으로 보이는 종류·만충 체력으로 바꾼다.
   계획 중 아군을 가상으로 움직여도 숨은 적이 드러나지 않는다. 난수도 실제 판정과 분리한다 */
function planState(s){
  const c=sandbox(),vis=new Set(visE(s).map(e=>e.id)),idf=state.idf[s];
  c.units=c.units.filter(u=>u.s===s||u.hp<=0||vis.has(u.id));
  for(const u of c.units)if(u.s!==s&&u.hp>0&&!idf[u.id]){
    if(u.k==='dcy'){const v=baseU(u.id,u.s,'sam',u.i,{sig:u.sig,em:u.em,rv:u.rv});for(const k in u)delete u[k];Object.assign(u,v)}
    u.hp=U[u.k].hp;if(MAG[u.k])u.mz={...MAG[u.k]}}
  c.mines=c.mines.filter(m=>m.s===s||m.kn[s]);c.q[foe(s)]=[];
  c.__ps=s;c.rs=Math.imul((c.seed^0x51ed27)+c.turn*97+(s==='B'?1:2),1597334677)|0;
  return c;
}
/* 사람이 명령을 넣는 판. 숨은 적은 빠져 있고, 시야와 보이는 적은 턴 시작 그대로다. 내 이동·작업·생산은 미리 얹어 보여주지만
   발견·피해·요격·점령은 여기서 일어나지 않는다. 모두 확정한 뒤 resolveGen에서 양쪽이 함께 처리한다. hid는 숨은 적의 수(부대 목록의 "미확인") */
function orderState(s){
  const see=visE(s).map(e=>e.id),fog=[...vision(s)],v=new Set(see),hid={g:0,a:0,n:0};
  for(const e of alive(foe(s)))if(!v.has(e.id)&&!isFac(e))hid[isA(e)?'a':isN(e)?'n':'g']++;
  return Object.assign(planState(s),{set:1,see,fog,hid,aim:{}});
}
/* 규칙 AI 파라미터: 스타일별 기본값 + 에이전트별 덮어쓰기 */
const PDEF={
  A:{adv:1.6,terr:6,thr:1.5,atkM:1.6,city:14,hqDef:8,infDef:2,cmdP:1,supP:1.5,airRisk:4,airThr:2,lmThr:12,mslThr:12,strM:1,teamThr:4,civA:.8,civI:2,spgHold:0,samAgg:1,airIdle:1,
     pres:0,reserve:6,muR:.8,manCap:12,fill:50,maxBuy:3,nSpg:2,nMlrs:2,nMsl:3,nSam:2,nShd:2,nAtg:2,nFpv:2,nLm:2,ftrX:1,nEww:1,nBmb:1,bmbM:70,cybM:45,fillK:0,oilLo:45,facW:0,facCap:0,nCp:2,ftrCap:6,mobLo:8,mobHi:40,mobSup:50,fortThr:9,digStay:1,focus:1.2,focusF:4,dead:8,deadT:10,deadX:0,nav:1,kz:8,night:1,nItc:1,covM:60,shel:1,dis:0,abW:10,gps:0,smn:1,grd:2,itr:1.5,raid:2,raidE:4,prs:1,hqK:10,kb:1,pwF:1,subW:20},
  D:{adv:1.1,terr:12,thr:3,atkM:1,city:14,hqDef:16,infDef:4,cmdP:2,supP:1.5,airRisk:7,airThr:4,lmThr:16,mslThr:16,strM:1.3,teamThr:6,civA:1.6,civI:5,spgHold:1,samAgg:0,airIdle:0,
     pres:45,reserve:6,muR:.8,manCap:14,fill:50,maxBuy:3,nSpg:2,nMlrs:1,nMsl:2,nSam:2,nShd:2,nAtg:3,nFpv:2,nLm:2,ftrX:0,nEww:0,nBmb:0,bmbM:70,cybM:999,fillK:1,oilLo:45,facW:0,facCap:0,nCp:2,ftrCap:5,mobLo:12,mobHi:45,mobSup:45,fortThr:4,digStay:3,focus:0,focusF:0,dead:5,deadT:6,deadX:0,nav:1,kz:12,night:1,nItc:2,covM:90,shel:2,dis:1,abW:6,gps:1,smn:1,grd:2,itr:1.5,raid:0,raidE:4,prs:1,hqK:10,kb:1,pwF:1,subW:20}
};
const FILLK=[['arm','ifv'],['inf','atg'],['ifv','spg'],['arm','mlrs'],['inf','fpv']];
let AP=null;
const ap=(sty)=>AP||PDEF[sty==='A'?'A':'D'];
/* 작전 계획: 북부·중부·남부 축 중 주공 축을 정해 병력·화력을 집중, 나머지 축은 고수 */
const AXN=['북부','중부','남부'];
const landH=()=>isSea()?LH:H; // 땅이 있는 행 수
const axOf=h=>{const y=h/W|0,L=landH();return L===LH?(y<=5?0:y<=10?1:y<LH?2:-1):y<=6?0:y<=13?1:2};
function opScore(s){
  const o=foe(s),sc=[0,0,0],own=[0,0,0],en=[0,0,0];
  for(const c of state.cities){const a=axOf(c.i);if(a<0||c.o===s)continue;sc[a]+=c.o===o?(c.hq?30:c.kind==='town'?3:10):6}
  for(const u of alive(s))if(MAN.has(u.k)||u.k==='spg'||u.k==='mlrs'){const a=axOf(u.i);if(a>=0)own[a]+=u.hp/10}
  for(const e of visP(s))if(!air(e)&&!isFac(e)&&U[e.k].atk>0){const a=axOf(e.i);if(a>=0)en[a]+=(e.hp||5)/10}
  for(const g of ghosts(s))if(!g.a){const a=axOf(g.i);if(a>=0)en[a]+=.4}
  return sc.map((v,a)=>({a,v:v+own[a]*2-en[a]*2.5,own:own[a],en:en[a]}));
}
function opPlan(s,real){
  const xs=opScore(s),best=xs.reduce((p,q)=>q.v>p.v?q:p);
  const op=(real.op??={})[s];let ax=best.a;
  if(op&&op.ax!==best.a&&state.turn-op.t<3)ax=op.ax;
  else if(op&&op.ax!==best.a&&xs[op.ax].v+8>best.v)ax=op.ax;
  const nx={ax,t:op&&op.ax===ax?op.t:state.turn};real.op[s]=nx;(state.op??={})[s]=nx;
  return`주공 ${AXN[ax]}축(${state.turn-nx.t+1}턴째) · 축 평가 ${xs.map(x=>`${AXN[x.a]} ${x.v.toFixed(0)}`).join(' / ')}`;
}
const opAx=s=>state.op&&state.op[s]?state.op[s].ax:-1;
/* 임무 배정: 수도 수비(grd) · 침투 부대 요격(itr) · 적 본부 공략(raid).
   기동 부대마다 최대 한 가지 임무. 보이는 적과 마지막 목격 위치만 쓴다 */
const canCap=k=>U[k].d==='g'&&U[k].mv>0&&k!=='dcy';
const GRDC={inf:0,eng:1.2,mar:.8,abn:.8,ifv:1.2,arm:2.2};
function aiDuty(s){
  const P=AP,D={};state.__duty=D;state.__gap=0;if(!P)return;
  const hc=state.cities.find(c=>c.hq===s),hq=hc.i,eh=base(foe(s)),me=alive(s).filter(u=>MAN.has(u.k)),eta=(u,g)=>gdist(g,u.k)[u.i]/U[u.k].mv,free=()=>me.filter(u=>!D[u.id]);
  const en=[...visP(s).filter(e=>canCap(e.k)&&!e.cr&&!isA(e)).map(e=>({i:e.i,k:e.k,hp:e.hp||8})),...ghosts(s).filter(g=>!g.a&&canCap(g.k)).map(g=>({i:g.i,k:g.k,hp:g.hp||8,g:1}))].filter(e=>U[e.k].atk>0);
  if(P.grd>0&&hc.o===s){
    const nr=en.filter(e=>dist(e.i,hq)<=8),need=Math.min(P.grd,1+(nr.length>0)+(nr.length>2)+nr.some(e=>dist(e.i,hq)<=4));
    const c=free().filter(u=>u.k!=='eng'||!P.pwF).map(u=>({u,v:eta(u,hq)+GRDC[u.k]+(1-u.hp/U[u.k].hp)*2})).sort((a,b)=>a.v-b.v).slice(0,need);
    c.forEach(({u},n)=>D[u.id]={t:'grd',g:hq,r:n?2:0});
    if(!c.length||eta(c[0].u,hq)>3)state.__gap=1;
  }
  if(P.itr>0)for(const e of en.filter(e=>sideOf(e.i)===s&&MAN.has(e.k)).sort((a,b)=>dist(a.i,hq)-dist(b.i,hq)).slice(0,4)){
    let f=e.hp/10*U[e.k].atk;for(const u of free().filter(u=>dist(u.i,e.i)<=9).sort((a,b)=>eta(a,e.i)-eta(b,e.i)).slice(0,2)){if(f<=0)break;D[u.id]={t:'itr',g:e.i};f-=U[u.k].atk*u.hp/10}
  }
  if(P.raid>0){
    const df=en.filter(e=>dist(e.i,eh)<=2).length,c=free().filter(u=>u.hp>=5).map(u=>({u,t:eta(u,eh)})).filter(x=>x.t<=P.raidE).sort((a,b)=>a.t-b.t).slice(0,2+df*2);
    if(c.length>=(df?2:1))for(const{u}of c)D[u.id]={t:'raid',g:eh};
  }
}
/* 이미 정해진 명령(pre)을 계획용 상태에 먼저 적용한다. 남은 부대는 그 결과를 보고 계획한다.
   여기서 나온 전투 결과는 예상일 뿐이고, 기록에는 받은 명령을 그대로 넣는다 */
function applyPre(s,pre){
  const L=Object.entries(pre).filter(([id])=>id!=='$buy').map(([id,o])=>({u:byId(id),o})).filter(x=>x.u&&x.u.s===s&&x.u.hp>0).sort((a,b)=>ORD.indexOf(a.u.k)-ORD.indexOf(b.u.k)),r={};
  for(const{u,o}of L){if(o.ni)setNi(u,1,r);if('dis'in o)setDis(u,o.dis,r);if('em'in o)setEm(u,o.em,r);if(o.lo&&u.ld)setLoadout(u,o.lo);if(o.nl)u.nl=o.nl}
  for(const{u,o}of L)if(o.mv!=null&&u.hp>0&&!u.cr){
    if(isA(u))moveA(u,o.mv);
    else if(o.mv!==u.i){const R=reach(u);if(R.M.has(o.mv))moveG(u,o.mv,R);else{u.i=o.mv;bump()}}
    u.mv=1}
  for(const{u,o}of L)if(o.act&&u.hp>0&&!u.cr)engDo(u,o.act.ty,o.act.h);
  for(const k of pre.$buy||[])buy(s,k);
  for(const{u,o}of L)if(o.at&&u.hp>0&&!u.cr){const e=byId(o.at.e)||state.units.find(x=>x.sig&&x.sig===o.at.e&&x.s!==s),k=e&&e.hp>0?atkKind(u,e):null;if(k)fight(u,e,k)}
  for(const{u,o}of L){if(o.after!=null&&u.hp>0&&isA(u))moveA(u,o.after);u.mv=1;u.fi=1}
  state.over=null;
}
function planAI(s,sty,over,pre,noBuy){
  const sty0=sty;
  const real=state;state=planState(s);bump();REC={};
  const P0=Object.assign({},PDEF[sty==='A'?'A':'D'],over||{});
  const pres=state.eco[s].sup<P0.pres&&sty==='D';if(pres)sty='A';
  AP=pres?Object.assign({},PDEF.A,over||{}):P0;
  if(pre)applyPre(s,pre);
  const rs=ruleSummary(s,sty),items=[];
  state.__al=new Set(state.units.filter(x=>x.hp>0&&x.s!==s).map(x=>x.id));aiDuty(s);
  if(AP.focus>0)rs.plan=opPlan(s,real)+' · '+rs.plan;if(pres)rs.plan='정치적 압박(지지도 하락): 정부가 성과를 요구해 공세로 전환. '+rs.plan;
  state.__salvo=planSalvo(s);state.__pkg=seadPkg(s);
  for(const u of ruleOrder(s)){if(u.hp<=0||u.cr||pre&&pre[u.id])continue;items.push(ruleAct(u,sty))}
  const bought=noBuy?[]:aiBuy(s,sty);if(bought.length)items.push({u:'생산',k:null,act:bought.join(', '),why:`자금 ${state.eco[s].m}`});
  const rec=REC;REC=null;state=real;bump();AP=null;
  if(pre)for(const id in pre){if(id==='$buy')continue;if(pre[id].hold)delete rec[id];else rec[id]=pre[id]}
  return{rec,items,assess:rs.assess,plan:rs.plan};
}
function shuf(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function* airPulse(ms,key){
  while(ms.some(m=>!m.done))for(const m of shuf(ms))if(!m.done)airStep(m);
  for(const m of ms){const u=m.u,r=airEnd(m);if(r.to===r.from&&!r.shots.length)continue;yield{s:u.s,u:u.id,k:u.k,[key]:`${lab(r.from)}→${lab(r.to)}`,shots:r.shots,note:r.note}}
}
function meeting(a,b){
  const can=x=>U[x.k].atk>0&&!NOATK.has(x.k)&&x.hp>0;
  const da=can(a)?Math.max(0,Math.round(resolve(a,b,'melee').d*.7)):0,db=can(b)?Math.max(0,Math.round(resolve(b,a,'melee').d*.7)):0;
  b.hp=Math.max(0,b.hp-da);a.hp=Math.max(0,a.hp-db);bump();
  for(const x of[a,b]){const y=x===a?b:a,dx=x===a?da:db,dy=x===a?db:da;state.ev[x.s].push(`턴${state.turn} 조우전 @${lab(x.i)}-${lab(y.i)}: 아군 ${x.id} ↔ ${nm(x.s,y)} · 준 피해 ${dx}, 받은 피해 ${dy}${y.hp<=0?' · 적 격파':''}${x.hp<=0?' · 아군 손실':''}`)}
  if(a.hp<=0||b.hp<=0){state.idf[a.s][b.id]=1;state.idf[b.s][a.id]=1}
  checkOver();
  return{s:a.s,u:a.id,k:a.k,at:{t:b.id,kind:'melee',d:da,r:db,kill:b.hp<=0,lost:a.hp<=0,ex:'조우전: 양측 동시 교전'},note:`${b.id}(${SN[b.s]})와 조우전`};
}
function* groundPulse(items){
  MOVING=new Set(items.map(x=>x.u.id));
  const ms=[];
  for(const{u,o}of items){
    const R=reach(u);let d=o.mv,note='';
    if(R.noOil){yield{s:u.s,u:u.id,k:u.k,err:'유류 부족, 이동 불가'};continue}
    if(d!==u.i&&!R.D.has(d)){let b=u.i,bd=dist(u.i,d);for(const j of R.D){const dj=dist(j,d);if(dj<bd){bd=dj;b=j}}note=b===u.i?'목표 칸 진입 불가, 정지':'목표 칸 막힘, 가까운 칸으로';d=b}
    if(d===u.i){if(note)yield{s:u.s,u:u.id,k:u.k,note};continue}
    const p=[];for(let j=d;j!==-1;j=R.M.get(j).p)p.unshift(j);
    ms.push({u,p,k:1,from:u.i,notes:note?[note]:[],done:0,wait:0});
  }
  MOVING=null;
  const eng=[],same=(u,x,h)=>isN(u)?isN(x)&&!cityAt(h)?.port:isG(x)&&!x.cr;
  for(let step=0;step<16&&ms.some(m=>!m.done);step++){
    const act=ms.filter(m=>!m.done&&m.u.hp>0&&m.k<m.p.length),prop=new Map(act.map(m=>[m.u.id,m.p[m.k]]));
    for(const m of ms)if(!act.includes(m))m.done=1;
    for(const m of shuf(act)){
      if(m.done)continue;const u=m.u,nx=m.p[m.k],last=m.k===m.p.length-1;
      const en=state.units.find(x=>x.hp>0&&x.s!==u.s&&same(u,x,nx)&&x.i===nx);
      const cl=act.find(x=>x!==m&&!x.done&&x.u.s!==u.s&&prop.get(x.u.id)===nx&&same(u,x.u,nx));
      if(en||cl){
        const f=en||cl.u;m.done=1;m.notes.push(en?'적과 조우해 정지':'적과 같은 칸을 노리다 조우');
        const o=ms.find(x=>x.u===f&&!x.done);if(o&&(cl||prop.get(f.id)===u.i)){o.done=1;o.notes.push('적과 조우해 정지')}
        if(isG(u)&&isG(f))eng.push([u,f]);
        continue;
      }
      if(last&&state.units.some(x=>x!==u&&x.hp>0&&x.s===u.s&&same(u,x,nx)&&x.i===nx)){if(++m.wait>2){m.done=1;m.notes.push('목표 칸에 아군, 정지')}continue}
      u.i=nx;m.k++;
      if(isN(u)&&navMine(u,m.notes)){m.done=1;continue}
      if(isG(u)){
        {const t=kzHit(u);if(t){m.notes.push(t);if(u.hp<=0){m.done=1;continue}}}
        const mi=state.mines.findIndex(q=>q.i===nx&&q.s!==u.s);
        if(mi>=0){const q=state.mines[mi];state.mines.splice(mi,1);u.hp=Math.max(0,u.hp-3);m.notes.push(`지뢰 폭발 3 피해${u.hp<=0?' → 손실':''}`);
          state.ev[q.s].push(`턴${state.turn} 아군 지뢰 @${lab(nx)} 폭발: 적 ${nm(q.s,u)}에 3 피해${u.hp<=0?' → 격파':''}`);
          state.ev[u.s].push(`턴${state.turn} 아군 ${u.id} @${lab(nx)} 적 지뢰에 3 피해${u.hp<=0?' → 손실':''}`);m.done=1;continue}
        if(m.k<m.p.length&&u.k!=='sof'&&state.units.some(e=>e.hp>0&&e.s!==u.s&&MAN.has(e.k)&&dist(e.i,nx)===1)){m.notes.push('적과 접촉해 정지');m.done=1;continue}
      }
      if(m.k>=m.p.length)m.done=1;
    }
  }
  for(const m of ms){
    const u=m.u;let ix=m.p.indexOf(u.i);
    const tk=h=>state.units.some(x=>x!==u&&x.hp>0&&same(u,x,h)&&x.i===h); // 아군뿐 아니라 그사이 들어온 적도 피한다
    while(ix>0&&tk(u.i)){ix--;u.i=m.p[ix]}
    if(ix===0&&isG(u)&&state.units.some(x=>x.hp>0&&x.s!==u.s&&same(u,x,u.i)&&x.i===u.i)){const alt=m.p.flatMap(h=>NB[h]).filter(h=>cost(u.k,state.m[h])<99&&!tk(h)&&!state.units.some(x=>x.hp>0&&x.s!==u.s&&isFac(x)&&x.i===h)).sort((a,b)=>dist(a,m.from)-dist(b,m.from))[0];if(alt!=null)u.i=alt}
    if(u.car){const c=byId(u.car);if(c)c.i=u.i}
    u.mv=1;u.rv=0;if(u.i!==m.from)useOil(u);
    const cap=capAt(u);if(cap)m.notes.push(cap);
  }
  bump();checkOver();updateSeen();
  for(const m of ms){const u=m.u;if(u.i===m.from&&!m.notes.length)continue;yield{s:u.s,u:u.id,k:u.k,mv:u.i!==m.from?`${lab(m.from)}→${lab(u.i)}`:'',note:m.notes.join(', ')}}
  const seen=new Set();
  for(const[a,b]of eng){const key=[a.id,b.id].sort().join();if(seen.has(key))continue;seen.add(key);if(a.hp<=0||b.hp<=0||dist(a.i,b.i)>1)continue;yield meeting(a,b)}
  bump();updateSeen();
}
/* 킬체인: 원거리 정밀타격은 계획 때 좌표로 날아간다. 표적이 움직였고 실시간 감시(무인기·특수부대·인접 아군)가 없으면 빗나간다 */
const DEEP=new Set(['msl','cm','rkt']);
const kcP=(s,e,kind)=>DEEP.has(kind)&&!isFac(e)&&!isN(e)&&!rtISR(s,e.i)&&!(e.dI===e.i&&(e.dg||0)>0)?.5:1;
const rtISR=(s,h)=>alive(s).some(x=>x.k==='uav'&&!x.ld&&dist(x.i,h)<=U.uav.vis||x.k==='sof'&&dist(x.i,h)<=3||isG(x)&&!isFac(x)&&MAN.has(x.k)&&dist(x.i,h)<=1);
function* resolveGen(P){
  const ini=rnd()<.5?['B','R']:['R','B'];state.ini=ini[0];
  const pos0=new Map(state.units.map(x=>[x.id,x.i]));
  const moved0=x=>pos0.has(x.id)&&pos0.get(x.id)!==x.i;
  const L=s=>Object.entries(P[s]||{}).filter(([id])=>id!=='$buy').map(([id,o])=>({u:byId(id),o})).filter(x=>x.u&&x.u.s===s).sort((a,b)=>ORD.indexOf(a.u.k)-ORD.indexOf(b.u.k));
  const lists={B:L('B'),R:L('R')};
  const inter=f=>{const a=lists[ini[0]].filter(f),b=lists[ini[1]].filter(f),o=[];for(let k=0;k<Math.max(a.length,b.length);k++){if(a[k])o.push(a[k]);if(b[k])o.push(b[k])}return o};
  const ok=u=>u.hp>0&&!u.cr&&!state.over;
  for(const{u,o}of inter(x=>x.o.ni||'dis'in x.o)){if(!ok(u))continue;const r={s:u.s,u:u.id,k:u.k};if(o.ni)setNi(u,1,r);if('dis'in o)setDis(u,o.dis,r);if('dis'in o&&r.act||r.err)yield r}
  for(const{u,o}of inter(x=>'em'in x.o||x.o.lo||x.o.nl)){if(!ok(u))continue;const r={s:u.s,u:u.id,k:u.k};if('em'in o)setEm(u,o.em,r);if(o.lo&&u.ld){const x=setLoadout(u,o.lo);r.act=x.txt;r.err=x.err}if(o.nl&&u.ld&&u.mt)u.nl=o.nl;if(r.em||r.act||r.err)yield r}
  {const ms=[];for(const{u,o}of inter(x=>isA(x.u)&&x.o.mv!=null)){if(!ok(u))continue;const m=airBegin(u,o.mv);if(m.blk){yield{s:u.s,u:u.id,k:u.k,err:m.note};continue}ms.push(m)}yield*airPulse(ms,'mv')}
  yield*groundPulse(inter(x=>!isA(x.u)&&x.o.mv!=null).filter(x=>ok(x.u)&&!x.u.mv));
  for(const{u,o}of inter(x=>x.o.act)){if(!ok(u))continue;const r=engDo(u,o.act.ty,o.act.h);yield{s:u.s,u:u.id,k:u.k,act:r.txt,err:r.err}}
  for(const s of ini)for(const k of(P[s]&&P[s].$buy)||[]){const r=buy(s,k);yield{s,u:'생산',k:null,act:r.txt,err:r.err}}
  const hp0=new Map(state.units.filter(x=>x.hp>0&&!x.cr).map(x=>[x.id,x.hp]));
  for(const{u,o}of inter(x=>x.o.at)){
    if(state.over)break;
    if(u.cr||!hp0.has(u.id))continue;
    const now=u.hp,h0=hp0.get(u.id),dead=now<=0;if(dead&&(u.k==='lm'||u.k==='usv'))continue;u.hp=h0;bump();
    let e=byId(o.at.e)||state.units.find(x=>x.sig&&x.sig===o.at.e&&x.s!==u.s),note='';
    const kk=e&&e.hp>0?atkKind(u,e):null;
    if(e&&e.hp>0&&DEEP.has(kk)&&!isN(e)&&moved0(e)&&!rtISR(u.s,e.i)){
      const mt=KMU[kk];if(mt){useM(u,mt);u.fi=1;if(!isA(u)){u.mv=1;u.rv=1}}
      u.hp=now;bump();yield{s:u.s,u:u.id,k:u.k,note:`표적 ${tid(u.s,e)} 이동 · 실시간 감시 없음 → 이전 좌표 타격, ${mt?MU[mt].n+' 1발 낭비':'공격 실패'}`};continue}
    if(!e||e.hp<=0||!sees(u.s,e)||!atkKind(u,e)){const alt=visE(u.s).filter(x=>{const k=atkKind(u,x);return k&&!(DEEP.has(k)&&!isN(x)&&moved0(x)&&!rtISR(u.s,x.i))}).sort((p,q)=>PRIO[q.k]-PRIO[p.k]);note=alt.length?'원래 표적 이탈·격파 → 표적 변경':'표적 상실';e=alt[0]||null}
    if(!e){u.hp=now;bump();yield{s:u.s,u:u.id,k:u.k,note};continue}
    const at={t:tid(u.s,e),...fight(u,e,atkKind(u,e))};
    const taken=h0-u.hp;u.hp=Math.max(0,now-taken);if(at.kind==='kami')u.hp=0;
    if(dead){u.hp=0;note=(note?note+', ':'')+'격파 직전 동시 발사'}bump();updateSeen();
    yield{s:u.s,u:u.id,k:u.k,at,note};
  }
  {const ms=[];for(const{u,o}of inter(x=>isA(x.u)&&x.o.after!=null)){if(!ok(u))continue;const m=airBegin(u,o.after);if(!m.blk)ms.push(m)}yield*airPulse(ms,'after')}
}

/* ---------- engineers ---------- */
function airSup(s,h){
  const why=[];
  if(!alive(s).some(f=>isF(f)&&air(f)&&hasSt(f,'aam')&&dist(f.i,h)<=RG.a2a))why.push(RG.a2a+'칸 안 공대공 무장 아군 전투기 엄호 없음');
  const ef=visE(s).filter(e=>isF(e)&&air(e)&&dist(e.i,h)<=RG.a2a+2);if(ef.length)why.push(`${RG.a2a+2}칸 안 적 전투기 ${ef.map(e=>tid(s,e)).join(',')}`);
  const ad=threats(s,false).filter(z=>dist(z.i,h)<=(z.k==='sam'?3:2));if(ad.length)why.push(`알려진 적 방공 ${ad.map(z=>z.id).join(',')}`);
  return{ok:!why.length,why};
}
function dropHexes(u,at=u.i){const s=u.s,eh=base(foe(s));return[at,...NB[at]].filter(h=>!['w','s'].includes(state.m[h])&&h!==eh&&!isAB(foe(s),h)&&!state.units.some(x=>x.hp>0&&isG(x)&&!x.cr&&x.i===h))}
function engOpts(u,ty){
  if(u.hp<=0)return[];
  const s=u.s,hs=[u.i,...NB[u.i]],gu=i=>state.units.some(x=>x.hp>0&&isG(x)&&!x.cr&&x.i===i),land=h=>!['w','s'].includes(state.m[h]);
  if(u.k==='trn'){if(ty==='load')return u.ld&&!u.car?[u.i,...NB[u.i]].filter(h=>state.units.some(x=>x.hp>0&&x.s===s&&!x.cr&&(x.k==='abn'||x.k==='sof')&&!x.mv&&x.i===h)):[];if(ty==='drop')return!u.ld&&u.car?dropHexes(u).filter(h=>airSup(s,h).ok):[];return[]}
  if(u.k==='lst'){if(ty==='load')return u.car?[]:hs.filter(h=>land(h)&&state.units.some(x=>x.hp>0&&x.s===s&&!x.cr&&MAN.has(x.k)&&!x.mv&&x.i===h));if(ty==='unload')return u.car?NB[u.i].filter(h=>land(h)&&!gu(h)):[];return[]}
  if(SMN[u.k])return smineOpts(u,ty);
  if(u.k==='wing')return ty==='has'&&(u.hs||0)<HAS_MAX&&state.eco[s].m>=HAS_C?[u.i]:[];
  if(u.k!=='eng'||ty==='load'||ty==='unload'||ty==='has'||ty==='smine'||ty==='sclr')return[];
  if(ty==='bab'||ty==='bdp'){const b=BUILD[ty];if(state.eco[s].m<b.c)return[];return hs.filter(h=>!['w','s','c','v'].includes(state.m[h])&&!NOBLD.has(state.m[h])&&(state.m[h]!=='a'||!state.units.some(x=>x.hp>0&&x.k==='wing'&&x.i===h))&&!gu(h)&&h!==u.i&&!state.units.some(x=>x.hp>0&&isFac(x)&&x.i===h)&&sideOf(h)!==foe(s))}
  if(BUILD[ty]&&ty!=='bab'&&ty!=='bdp'){const b=BUILD[ty];if(state.eco[s].m<b.c)return[];const st=h=>state.units.some(x=>x.hp>0&&(isFac(x)||['site','wing','dep'].includes(x.k))&&x.i===h);return hs.filter(h=>h!==u.i&&!['w','s','c','v','a','b'].includes(state.m[h])&&!NOBLD.has(state.m[h])&&!st(h)&&!gu(h)&&sideOf(h)===s&&!visP(s).some(x=>MAN.has(x.k)&&dist(x.i,h)<=3))}
  if(ty==='fort'){state.fort??={};return state.eco[s].m<FORT_C?[]:hs.filter(h=>land(h)&&state.m[h]!=='b'&&state.m[h]!=='e'&&fortL(h)<FORT_MAX&&!state.units.some(x=>x.hp>0&&x.s!==s&&isG(x)&&x.i===h))}
  if(ty==='rep')return state.eco[s].m<4?[]:hs.filter(h=>state.units.some(x=>x.hp>0&&x.s===s&&(isFac(x)||x.k==='wing'||x.k==='dep')&&x.i===h&&(x.hp<U[x.k].hp||x.rw>0)));
  if(ty==='mine')return u.mn>0?hs.filter(h=>land(h)&&!state.mines.some(m=>m.i===h&&(m.s===s||m.kn[s]))&&!state.units.some(x=>x.hp>0&&x.s!==s&&!isA(x)&&x.i===h&&sees(s,x))):[];
  if(ty==='clear')return hs.filter(h=>land(h)&&state.mines.some(m=>m.i===h&&(m.s===s||m.kn[s])));
  return[];
}
const engCan=u=>(u.k==='eng'||SMN[u.k]||u.k==='wing'||u.k==='lst'||u.k==='trn')&&u.hp>0&&!u.fi&&(!u.mv||inCmd(u));
function engDo(u,ty,h){
  if(!ENGA[ty])return{err:`작업 종류 오류 ${ty}`};
  if(h<0)return{err:'작업 위치 오류'};
  if(u.fi)return{err:'이미 공격·작업함'};
  if(u.mv&&!inCmd(u))return{err:'지휘 이탈: 이동한 턴엔 작업 불가'};
  if(!engOpts(u,ty).includes(h)){if(ty==='drop'&&u.k==='trn'&&!u.ld&&u.car&&dropHexes(u).includes(h))return{err:`${lab(h)} 공수 강하 불가 — 공중 장악 안 됨: ${airSup(u.s,h).why.join(', ')}`};return{err:`${lab(h)} ${ENGA[ty]} 불가`}}
  const s=u.s,o=foe(s);let txt=`${ENGA[ty]} @${lab(h)}`;
  if(ty==='fort'){state.fort[h]=fortL(h)+1;state.eco[s].m-=FORT_C;state.mapv++;txt+=` (진지 ${state.fort[h]}단계, ${FORT_C} 지출)`}
  else if(ty==='has'){u.hs=(u.hs||0)+1;state.eco[s].m-=HAS_C;txt+=` (${u.hs}단계, ${HAS_C} 지출)`}
  else if(ty==='smine'){state.mines.push({i:h,s,kn:{[s]:1}});u.mn--;txt+=` (남은 기뢰 ${u.mn})`}
  else if(ty==='sclr'){const n=state.mines.length;state.mines=state.mines.filter(m=>!(m.i===h&&(m.s===s||m.kn[s])));txt+=` (${n-state.mines.length}개)`}
  else if(ty==='mine'){state.mines.push({i:h,s,kn:{[s]:1}});u.mn--;txt+=` (남은 지뢰 ${u.mn})`}
  else if(ty==='clear'){const n=state.mines.length;state.mines=state.mines.filter(m=>!(m.i===h&&(m.s===s||m.kn[s])));txt+=` (${n-state.mines.length}개)`}
  else if(ty==='rep'){const f=state.units.find(x=>x.hp>0&&x.s===s&&(isFac(x)||x.k==='wing'||x.k==='dep')&&x.i===h&&(x.hp<U[x.k].hp||x.rw>0));const d=Math.min(4,U[f.k].hp-f.hp);f.hp+=d;if(f.rw){f.rw=0;txt+=' 활주로 복구'}state.eco[s].m-=4;txt+=` ${U[f.k].n} +${d} (4 지출)`}
  else if(BUILD[ty]){const b=BUILD[ty];state.eco[s].m-=b.c;const t=state.m[h]==='a'?2:b.t;state.units.push(mkUnit(s,'site',h,{bt:b.k,bl:t}));txt+=` (${b.c} 지출, ${t}턴 뒤 완공)`;state.ev[s].push(`턴${state.turn} ${b.n} 착공 @${lab(h)}`)}
  else if(ty==='load'){const x=state.units.find(y=>y.hp>0&&y.s===s&&!y.cr&&(u.k==='trn'?(y.k==='abn'||y.k==='sof'):MAN.has(y.k))&&!y.mv&&y.i===h);x.cr=u.id;x.i=u.i;u.car=x.id;txt+=` ${x.id}(${U[x.k].n})`}
  else if(ty==='unload'||ty==='drop'){const x=byId(u.car);x.cr=null;u.car=null;x.i=h;x.mv=1;x.fi=1;txt+=` ${x.id}(${U[x.k].n})`;const c=cityAt(h);if(c&&c.o!==s&&state.set)txt+=` · ${c.n} 점령 예정`;else if(c&&c.o!==s){c.o=s;txt+=` · ${c.n} 점령`;if(c.hq&&c.hq!==s)state.over={w:s,how:`${SN[c.hq]} 본부 점령`}}for(const y of[s,o])state.ev[y].push(`턴${state.turn} ${y===s?'아군':'적'} ${ty==='drop'?'공수 강하':'상륙'}: ${y===s?x.id:'적 부대'} @${lab(h)}`)}
  u.fi=1;if(!isA(u))u.mv=1;bump();updateSeen();
  if(REC)ord(u.id).act={ty,h};
  return{txt};
}

/* ---------- rule AI ---------- */
const ghosts=s=>Object.entries(state.seen[s]).filter(([,g])=>!g.now).map(([id,g])=>({id,...g}));
const gtag=g=>g.sig?`${g.sig}(${SIG[g.k]} 신호)`:`${g.id}(${U[g.k].n})`;
const ownJam=(s,i)=>alive(s).some(j=>j.k==='jam'&&j.em&&dist(j.i,i)<=JAM_R);
function mdef(s,e){const ps=[];for(const z of visP(s)){const d=dist(z.i,e.i);if(z.k==='abm'&&d<=ICP.ABR)ps.push([z.id,ICP.abm]);else if(z.k==='sam'&&d<=3)ps.push([z.id,ICP.sam]);else if(z.k==='ddg'&&d<=3)ps.push([z.id,ICP.sam]);else if((z.k==='shd'||z.k==='ffg')&&d<=1)ps.push([z.id,ICP[z.k]])}for(const g of ghosts(s))if(!g.a&&g.k==='sam'&&dist(g.i,e.i)<=3)ps.push([g.sig||g.id,ICP.sam]);ps.sort((a,b)=>b[1]-a[1]);const t=ps.slice(0,ICP.max);return{ids:ps.map(x=>x[0]),pass:t.reduce((a,x)=>a*(1-x[1]),1)}}
function threats(s,lw){
  const o=[];
  for(const e of visP(s))if(['sam','shd','ddg','ffg'].includes(e.k)||lw&&e.k==='itc')o.push({id:e.id,i:e.i,k:e.k==='ddg'?'sam':e.k==='ffg'||e.k==='itc'?'shd':e.k,w:1,g:0});
  for(const g of ghosts(s))if(!g.a&&['sam','shd','ddg','ffg'].includes(g.k))o.push({id:g.sig||g.id,i:g.i,k:g.k==='ddg'?'sam':g.k==='ffg'?'shd':g.k,w:.8,g:1,t:g.t});
  for(const z of o){if(z.k==='sam'){z.r=lw?RG.samLow:RG.sam;if(lw)z.w*=.6;if(ownJam(s,z.i))z.w*=.6}else{z.r=2;z.w*=lw?1.2:.5}}
  return o;
}
function pathRisk(from,to,lim,ts){const p=airPath(from,to,lim),end=p.length?p[p.length-1]:from,hit=[];let r=0;for(const z of ts){const on=p.some(h=>dist(h,z.i)<=z.r),st=dist(end,z.i)<=z.r;if(on||st){r+=z.w*((on?1:0)+(st?.5:0));hit.push(z.id)}}return{r,hit}}
const riskMap=(from,lim,ts)=>{const c=new Map();return h=>{let v=c.get(h);if(!v){v=pathRisk(from,h,lim,ts);c.set(h,v)}return v}};
function gThreat(u,h,fg){let t=0;for(const e of fg){if(!U[e.k].atk)continue;const d=dist(e.i,h);if(d<=Math.ceil(U[e.k].mv*.6)+(e.k==='spg'?4:e.k==='msl'?8:1))t+=U[e.k].atk*str(e)/(U[u.k].def*T[state.m[h]].d)*(e.k==='msl'?.5:1)}return t}
function decideG(u,sty){
  const P=ap(sty),s=u.s,A=sty==='A',R=reach(u),fg=visP(s).filter(e=>!air(e)),gh=ghosts(s).filter(g=>!g.a);
  const tg=state.cities.filter(c=>c.o!==s),hq=state.cities.find(c=>c.hq===s);
  const hqT=fg.some(e=>MAN.has(e.k)&&dist(e.i,hq.i)<=4)||gh.some(g=>MAN.has(g.k)&&dist(g.i,hq.i)<=3);
  let best=null;const fgN=fg.filter(e=>dist(e.i,u.i)<=U[u.k].mv+2);
  const ax=P.focus>0?opAx(s):-1,uy=u.i/W|0,band=(isSea()?[[0,5],[6,10],[11,LH-1]]:[[0,6],[7,13],[14,H-1]])[ax]||null,far=band&&u.k!=='abn'&&(uy<band[0]-3||uy>band[1]+3),J=(state.__duty||{})[u.id],hurt=1-u.hp/U[u.k].hp,wnd=(P.prs||0)*(J&&J.t==='grd'?0:hurt),adv=P.adv*(far?.5:1)*Math.max(.2,1-wnd*.7),dstay=P.digStay*(far?2:1);
  for(const h of[u.i,...R.D]){
    const t=state.m[h],c=cityAt(h),inC=h===u.i||cmdAt(s,h);let sc=0,why='';
    if(c&&c.o!==s){sc+=c.hq?60:P.city;why=`${c.n} 점령`}
    if(P.facCap){const f=state.units.find(x=>x.i===h&&x.hp>0&&x.s!==s&&isFac(x));if(f){sc+=P.facCap;why=`${U[f.k].n} 점령`}}
    if(J){const d=gdist(J.g,u.k)[h];
      if(J.t==='grd')sc-=Math.max(0,d-J.r)*(J.r?8:30);
      else sc-=(J.t==='itr'?Math.max(0,d-1)*P.itr:d*P.raid)}
    if(tg.length&&(!J||J.t==='itr'&&P.itr<adv))sc-=Math.min(...tg.map(c=>(P.nav?gdist(c.i,u.k)[h]:dist(h,c.i))*(c.hq?1.3:1)*(ax<0||axOf(c.i)===ax?1:1+P.focus)))*adv;
    if(c&&c.o===s&&u.k==='inf'){sc+=fg.filter(e=>dist(e.i,h)<=4).length*P.infDef+(c.hq&&hqT?P.hqDef:0);if(c.hq&&hqT)why='본부 방어'}
    sc+=(T[t].d-1)*P.terr+fortL(h)*FORT_B*P.terr*2.5;
    if(h===u.i)sc+=(u.dg||0)*dstay;
    const thr=gThreat(u,h,fg);sc-=thr*P.thr*(1+wnd);if(wnd>.3&&h===u.i&&thr<.4&&supAt(s,h))sc+=wnd*6;
    if(!cmdAt(s,h))sc-=P.cmdP;
    if(!supAt(s,h))sc-=P.supP;
    sc-=kzCost(P,u,R,h);
    let at=null;
    if(inC)for(const e of fgN){if(dist(e.i,h)>1||atkKind(u,e,h)!=='melee')continue;const x=resolve(u,e,'melee',h);const val=x.d*2-x.r*1.6*(1+wnd)+PRIO[e.k]+(x.d>=e.hp?12+PRIO[e.k]*2:0)+hqK(s,e);if(!at||val>at.val)at={e,val}}
    if(at&&at.val>0)sc+=at.val*P.atkM;else at=null;
    if(h===u.i)sc+=.5;
    if(!best||sc>best.sc)best={h,sc,at,why,thr};
  }
  if(J&&!best.why)best.why={grd:'수도 수비',itr:'침투한 적 요격',raid:'적 본부 공략'}[J.t];
  return{...best,R};
}
function meleeBest(u){let tg=null,bv=0;for(const e of visP(u.s)){if(atkKind(u,e)!=='melee')continue;const x=resolve(u,e,'melee'),val=x.d*2-x.r*1.6+PRIO[e.k]+(x.d>=e.hp?12:0);if(val>bv){bv=val;tg=e}}return tg}
function actG(u,sty,out,notes){
  const d=decideG(u,sty),from=u.i;
  aiNight(u,d.R,d.h,d.at);if(u.ni)notes.push('야간 이동');
  if(d.h!==u.i){const m=moveG(u,d.h,d.R);out.mv=`${lab(m.from)}→${lab(m.to)}`;if(m.note)notes.push(m.note);if(m.cap)notes.push(m.cap)}
  if(state.over||u.hp<=0)return;
  let tg=d.at&&atkKind(u,RU(d.at.e))==='melee'?d.at.e:null;
  if(!tg)tg=meleeBest(u);
  if(tg){const x0=resolve(u,tg,'melee'),e=RU(tg);out.at={t:tid(u.s,e),...fight(u,e,'melee')};out.why=`${ptag(tg)} 타격 (예상 ${x0.d}${x0.r?`, 반격 ${x0.r}`:''}${x0.sup?`, 지원 ${x0.sup}`:''})`}
  if(!out.why)out.why=d.why||(d.h===from?(d.thr>2?'위협 커서 현 위치 고수':'현 위치 유지·회복'):T[state.m[d.h]].d>1.2?`${T[state.m[d.h]].n} 거점 확보`:'목표 도시로 전진');
}
const WANT={itc:2,mlrs:4,cdm:6,abm:6,spg:3,msl:5,sam:5,shd:3,rdr:5,jam:3,dcy:3,cp:5,sup:4,eng:3,mnt:4};
function decideSup(u){
  const s=u.s,R=reach(u),fg=visP(s).filter(e=>!air(e)),pos=[...fg.filter(e=>MAN.has(e.k)||e.k==='spg').map(e=>e.i),...ghosts(s).filter(g=>!g.a&&MAN.has(g.k)).map(g=>g.i)];
  const own=alive(s).filter(x=>MAN.has(x.k)),ehq=base(foe(s)),hq=base(s),gr=alive(s).filter(x=>!isA(x)&&x!==u);
  const want=WANT[u.k]||3,fr=own.length?Math.min(...own.map(x=>dist(x.i,ehq))):dist(hq,ehq);
  const sams=alive(s).filter(x=>x.k==='sam'),sp=alive(s).find(x=>x.k==='sup');
  let best=null;
  for(const h of[u.i,...R.D]){
    let sc=0;
    if(pos.length){const nd=Math.min(...pos.map(p=>dist(p,h)));sc-=Math.abs(nd-want)*2;if(nd<=1)sc-=15}
    sc-=Math.abs(dist(h,ehq)-(fr+want-1))*(pos.length?.6:1.5);
    if(u.k==='sam')sc+=gr.filter(x=>dist(x.i,h)<=3).length*.6;
    if(u.k==='shd')sc+=gr.filter(x=>dist(x.i,h)<=2&&x.k!=='sam').length*.8;
    if(u.k==='itc')sc+=gr.filter(x=>dist(x.i,h)<=2&&x.k!=='itc').length*.8;
    if(u.k==='rdr'&&sams.some(x=>dist(x.i,h)<=2))sc+=2;
    if(u.k==='dcy'&&sams.length){const d=Math.min(...sams.map(x=>dist(x.i,h)));sc+=d>=2&&d<=4?2:d<2?-2:0}
    if(u.k==='abm')sc+=gr.filter(x=>dist(x.i,h)<=ICP.ABR).reduce((a,x)=>a+PRIO[x.k]*.12,0)-(gr.some(x=>x.k==='abm'&&dist(x.i,h)<3)?3:0);
    if(u.k==='cp')sc-=gThreat(u,h,fg)*4;
    if(u.k==='cdm'){const sea=NB[h].filter(j=>state.m[j]==='s').length;sc+=sea?3:-4;const pt=portOf(s);if(pt>=0)sc-=dist(h,pt)*.4}
    if(u.k==='sam'||u.k==='abm')sc+=gr.filter(x=>isFac(x)&&dist(x.i,h)<=3).length*.8;
    if(u.k==='sup')sc+=gr.filter(x=>dist(x.i,h)<=SUP_R).reduce((a,x)=>a+(x.k==='msl'||x.k==='spg'?1.6:.8),0)+(gr.some(x=>MAG[x.k]&&Object.keys(MAG[x.k]).some(t=>mg(x,t)<MAG[x.k][t])&&dist(x.i,h)<=1)?4:0);
    if(MAG[u.k]&&Object.keys(MAG[u.k]).every(t=>mg(u,t)<=0)&&sp)sc-=dist(h,sp.i)*3;
    if(!cmdAt(s,h))sc-=1;
    if((u.k==='spg'||u.k==='msl')&&!supAt(s,h))sc-=6;
    sc+=(T[state.m[h]].d-1)*4;
    sc-=gThreat(u,h,fg)*2+kzCost(AP||PDEF.A,u,R,h);
    if(AP&&AP.grd>0&&h===hq)sc-=20; // 수비대 자리
    if(h===u.i)sc+=.6;
    if(!best||sc>best.sc)best={h,sc};
  }
  return{h:best.h,R};
}
function supMove(u,out,notes){if(u.mv||u.hp<=0)return false;const d=decideSup(u);if(d.h===u.i)return false;aiNight(u,d.R,d.h,0);const m=moveG(u,d.h,d.R);out.mv=`${lab(m.from)}→${lab(m.to)}`;if(m.note)notes.push(m.note);if(m.cap)notes.push(m.cap);return true}
function setEm(u,w,out){w=w?1:0;if(u.em===w)return;u.em=w;if(REC)ord(u.id).em=w;bump();updateSeen();out.em=u.k==='jam'?(w?'재밍 켬':'재밍 끔'):(w?'방사 켬':'방사 끔')}
function actSpg(u,sty,out,notes){
  let best=null;
  for(const e of visP(u.s)){if(atkKind(u,e)!=='fire')continue;const x=resolve(u,e,'fire');const val=x.d*2+PRIO[e.k]*1.5+(x.d>=e.hp?10+PRIO[e.k]*2:0)+deadV(u.s,e)-civPen(u,e,'fire',sty);if(!best||val>best.val)best={e,val,x}}
  if(best&&!(ap(sty).spgHold&&u.rv&&best.x.d<best.e.hp)){const e=RU(best.e);out.at={t:tid(u.s,e),...fight(u,e,'fire')};out.why=`${ptag(best.e)} 포격 (예상 ${best.x.d})`;return}
  const moved=supMove(u,out,notes);
  out.why=!inSup(u)?'보급 끊김, 보급선 쪽으로':u.rv&&moved?'위치 노출, 진지 변환':moved?'사격 진지로 이동':'사격 대기';
}
function actMsl(u,sty,out,notes){
  if(salvoFire(u,out))return;
  const s=u.s,adz=threats(s,false),ph=AP.deadX&&seadOn(s);let best=null;
  for(const e of visP(s)){if(ph&&!ADK.has(e.k)||atkKind(u,e)!=='msl')continue;const x=resolve(u,e,'msl'),md=mdef(s,e),ir=md.ids.length,pass=md.pass;const val=(x.d*2+PRIO[e.k]*2+(x.d>=e.hp?10+PRIO[e.k]*2:0)+deadV(s,e))*pass*kcP(s,e,'msl')-civPen(u,e,'msl',sty);if(!best||val>best.val)best={e,val,x,ir}}
  if(best&&best.val>=ap(sty).mslThr){const e=RU(best.e);out.at={t:tid(s,e),...fight(u,e,'msl')};out.why=`${ptag(best.e)} 미사일 타격 (예상 ${best.x.d}${best.ir?', 요격 위험 감수':''})`;return}
  const moved=supMove(u,out,notes);
  out.why=mg(u,'bm')<=0?(state.eco[u.s].mu.bm<=0?'탄도미사일 재고 없음':'탄 소진, 보급 쪽으로'):!inSup(u)?'보급 끊김':u.rv&&moved?'발사 위치 노출, 진지 변환':moved?'발사 진지로 이동':ph?'제압 단계: 일제 사격 대기':'발사 대기';
}
function actSam(u,sty,out,notes){
  const A=sty==='A',s=u.s,rOn=alive(s).some(r=>(r.k==='rdr'||r.k==='aew')&&r.em&&!r.ld&&!jammed(r));
  setEm(u,A||!rOn||jammed(u),out);
  const tg=visE(s).filter(e=>atkKind(u,e)==='sam').sort((a,b)=>PRIO[b.k]-PRIO[a.k]||a.hp-b.hp);
  if(tg.length&&(ap(sty).samAgg||u.sh>=2)){const e=tg[0];out.at={t:e.id,...fight(u,e,'sam')};out.why=`${nm(s,e)} 요격`;return}
  supMove(u,out,notes);
  out.why=(u.em?'방사하며 방공 대기':'무방사 매복(데이터링크)')+(out.mv?' · 엄호 위치로 이동':'');
}
function actShd(u,sty,out,notes){
  const s=u.s,tg=visE(s).filter(e=>atkKind(u,e)==='aaa').sort((a,b)=>low(b)-low(a)||a.hp-b.hp);
  if(tg.length&&(sty==='A'||u.sh>=2||low(tg[0]))){const e=tg[0];out.at={t:e.id,...fight(u,e,'aaa')};out.why=`${nm(s,e)} 대공 사격`;return}
  supMove(u,out,notes);out.why='기동 부대 대공 엄호'+(out.mv?' 위치로 이동':'');
}
function actItc(u,sty,out,notes){
  const s=u.s,tg=visE(s).filter(e=>atkKind(u,e)==='aaa').sort((a,b)=>ICD[b.k]-ICD[a.k]||a.hp-b.hp)[0];
  if(tg){out.at={t:tg.id,...fight(u,tg,'aaa')};out.why=`${nm(s,tg)} 드론 요격`;return}
  supMove(u,out,notes);out.why='자폭·정찰 드론 요격 대기';
}
function actRdr(u,sty,out,notes){setEm(u,sty==='A'||u.hp>3,out);supMove(u,out,notes);out.why=u.em?'공중·대포병 감시 유지':'손상 커서 방사 중지, 은폐'}
function actJam(u,sty,out,notes){
  supMove(u,out,notes);
  const s=u.s,es=[...visP(s).map(e=>({i:e.i,k:e.k,em:e.em})),...ghosts(s).map(g=>({i:g.i,k:g.k,em:0}))].filter(e=>dist(e.i,u.i)<=JAM_R);
  setEm(u,es.some(e=>e.em||e.k==='sam')||es.length>=(sty==='A'?1:2)||!!(AP&&AP.gps&&alive(s).filter(x=>x!==u&&!air(x)&&PRIO[x.k]>=6&&dist(x.i,u.i)<=JAM_R).length>=2),out);
  out.why=u.em?es.length?`재밍: 반경 3 안 적 ${es.length}개 영향`:'GPS 교란으로 아군 보호':'주변 적 없음, 은폐';
}
function actDcy(u,sty,out,notes){setEm(u,1,out);supMove(u,out,notes);out.why='방공포 신호 위장'+(out.mv?', 그럴듯한 위치로 이동':'')}
function actAbm(u,sty,out,notes){const s=u.s,rOn=alive(s).some(r=>(r.k==='rdr'||r.k==='aew')&&r.em&&!r.ld&&!jammed(r));setEm(u,sty==='A'||!rOn||jammed(u),out);supMove(u,out,notes);const n=alive(s).filter(x=>!isA(x)&&x!==u&&dist(x.i,u.i)<=ICP.ABR).length;out.why=`${u.em?'요격 레이더 방사':'무방사(데이터링크)'} · 반경 ${ICP.ABR} 아군 ${n}개 미사일 방어 · 요격탄 ${u.sh}/3`}
function actCp(u,sty,out,notes){supMove(u,out,notes);out.why=c2Down(u.s)?`지휘 체계 복구 중 (${state.c2[u.s]}턴)`:'후방 은폐, 네트워크 지휘 유지'}
function actSup(u,sty,out,notes){supMove(u,out,notes);const n=alive(u.s).filter(x=>!isA(x)&&x!==u&&dist(x.i,u.i)<=SUP_R).length;out.why=`보급 반경 안 아군 ${n}개`}
function engTry(u,sty,out){
  if(!engCan(u))return false;
  const s=u.s,o=foe(s),A=sty==='A',fg=visP(s).filter(e=>!isA(e));
  const doIt=(ty,h,why)=>{const r=engDo(u,ty,h);if(r.err)return false;out.act=r.txt;out.why=why;return true};
  const cl=engOpts(u,'clear').filter(h=>state.mines.some(m=>m.i===h&&m.s!==s));
  if(cl.length)return doIt('clear',cl[0],'적 지뢰 제거, 통로 개척');
  const across=alive(s).some(x=>MAN.has(x.k)&&sideOf(x.i)===o);
  {const P=ap(sty);let bh=-1,bv=0;
   for(const h of engOpts(u,'fort')){const near=fg.filter(e=>MAN.has(e.k)&&dist(e.i,h)<=6).length;if(!near)continue;
     const c=cityAt(h);let v=near+(state.units.some(x=>x.hp>0&&x.s===s&&MAN.has(x.k)&&x.i===h)?3:0)+(c&&c.o===s?4+(c.hq?4:0):0)+(T[state.m[h]].d-1)*4-fortL(h)*2.5;
     if(v>bv){bv=v;bh=h}}
   if(bh>=0&&bv>=P.fortThr&&state.eco[s].m>=FORT_C+8)return doIt('fort',bh,'전선 진지 구축')}
  if(u.mn>0){
    let bh=-1,bv=0;
    for(const h of engOpts(u,'mine')){
      if(sideOf(h)===o)continue;
      let v=0;
      if(h%W===MID)v+=4;else if(NB[h].some(j=>j%W===MID&&!NOGO.has(state.m[j])))v+=3;
      const c=cityAt(h);if(c&&c.o===s)v+=1.5;
      if(fg.some(e=>MAN.has(e.k)&&dist(e.i,h)<=4))v+=2;
      if(v>bv){bv=v;bh=h}
    }
    if(bh>=0&&bv>=(A?5:3))return doIt('mine',bh,'적 접근로에 지뢰 매설');
  }
  return false;
}
function actEng(u,sty,out,notes){
  if(engBuild(u,sty,out))return;
  if(engTry(u,sty,out))return;
  const s=u.s,A=sty==='A',km=state.mines.filter(m=>m.s!==s&&m.kn[s]).sort((a,b)=>dist(a.i,u.i)-dist(b.i,u.i));
  let goal=-1,gwhy='';
  const dmgF=alive(s).filter(x=>isFac(x)&&x.hp<=U[x.k].hp*.6).sort((a,b)=>dist(a.i,u.i)-dist(b.i,u.i))[0];
  const eng2=alive(s).filter(x=>x.k==='eng').sort((a,b)=>dmgF?dist(a.i,dmgF.i)-dist(b.i,dmgF.i):0)[0];
  const np=ap(sty).pwF?darkNpp(s):null;
  if(np&&alive(s).filter(x=>x.k==='eng').sort((a,b)=>dist(a.i,np.i)-dist(b.i,np.i))[0]===u){goal=np.i;gwhy='원전 송전 복구하러 이동'}
  else if(dmgF&&eng2===u&&state.eco[s].m>=12){goal=dmgF.i;gwhy=`${U[dmgF.k].n} 복구하러 이동`}
  else if(km.length&&dist(km[0].i,u.i)<=8){goal=km[0].i;gwhy='적 지뢰 제거하러 이동'}
  else if(!A&&u.mn>0){
    const fg=visP(s).filter(e=>MAN.has(e.k)),ref=fg.length?fg.map(e=>e.i):[base(foe(s))];
    const cr=crossings().sort((a,b)=>Math.min(...ref.map(r=>dist(r,a)))-Math.min(...ref.map(r=>dist(r,b))));
    if(cr.length){goal=cr[0];gwhy='도하점 차단 준비'}
  }
  if(goal<0){actG(u,sty,out,notes);if(u.hp>0&&!state.over&&!out.at){const keep=out.why;if(engTry(u,sty,out)){out.why=keep?keep+' · '+out.why:out.why}}return}
  const R=reach(u),fg=visP(s).filter(e=>!air(e));let best=null;
  for(const h of[u.i,...R.D]){const sc=-Math.abs(dist(h,goal)-1)*3-gThreat(u,h,fg)*2+(sideOf(h)===s?1:0)+(h===u.i?.3:0);if(!best||sc>best.sc)best={h,sc}}
  if(best.h!==u.i){const m=moveG(u,best.h,R);out.mv=`${lab(m.from)}→${lab(m.to)}`;if(m.note)notes.push(m.note);if(m.cap)notes.push(m.cap)}
  if(u.hp>0&&!state.over&&engTry(u,sty,out))return;
  out.why=gwhy;
}
/* 적 전투기 수 추정: 개전 편제 − 격추 수, 최소한 지금 보이는 수. 안개 너머 실제 수는 쓰지 않는다 */
const FTR0=ROSTER.filter(r=>isF({k:r[0]})).length;
const estF=s=>Math.max(visP(s).filter(isF).length,FTR0-state.units.filter(u=>u.s!==s&&u.hp<=0&&isF(u)).length);
function aiLoadout(u,sty){
  const L=loOf(u),g=k=>L[k]||(k==='sead'?L.strike:null)||L.cap||L.sead;
  if(u.k==='eww')return g('sead');
  const s=u.s,fs=alive(s).filter(x=>isF(x)&&x.k!=='eww'),ix=fs.indexOf(u),ef=estF(s);
  const sig=threats(s,false).filter(z=>z.k==='sam').length;
  if(u.k==='ftrS'&&sig&&AP&&AP.dead>0)return g('sead'); // 개전 방공망 제압은 스텔스기가 맡는다
  if(seadOn(s)&&(u.k==='ftrH'||ix>0||!ef))return g('sead'); // 제압 단계: 첫 경전투기만 엄호로 남긴다
  if(u.k==='ftrH')return ef?g('cap'):g('strike');
  if(ix===0)return ef?g('cap'):g('strike');
  if(visP(s).some(e=>isN(e)&&e.k!=='ssk'&&e.k!=='usv')&&ix===fs.length-1)return g('ship');
  if(sty==='D')return ef>=2?g('cap'):sig&&ix%2&&AP&&AP.dead>0?g('sead'):g('strike');
  return sig?g('sead'):g('strike');
}
function actMnt(u,sty,out,notes){
  const s=u.s,ws=wings(s);
  if(!ws.length){out.why='비행단 상실, 대기';return}
  const w=ws.reduce((a,b)=>a.pt-dist(a.i,u.i)*.2<=b.pt-dist(b.i,u.i)*.2?a:b);
  const goals=u.cg>0?[w.i]:state.cities.filter(c=>c.o===s).map(c=>c.i);
  if(!goals.length){out.why='적재할 도시 없음';return}
  const R=reach(u),fg=visP(s).filter(e=>!air(e));let best=null;
  for(const h of[u.i,...R.D]){const d=Math.min(...goals.map(g=>dist(g,h)));const sc=-Math.max(0,d-1)*3-gThreat(u,h,fg)*2+(h===u.i?.2:0);if(!best||sc>best.sc)best={h,sc}}
  if(best.h!==u.i){const m=moveG(u,best.h,R);out.mv=`${lab(m.from)}→${lab(m.to)}`;if(m.note)notes.push(m.note)}
  out.why=u.cg>0?`부품 ${u.cg}개 싣고 비행단으로 (비행단 ${w.pt}개)`:'부품 적재하러 도시로';
}
function actWing(u,sty,out){aiWing(u,out);const n=alive(u.s).filter(x=>isA(x)&&x.ld&&x.mt).length;out.why=`정비 부품 ${u.pt}개 · 정비 대기 ${n}대`}
function actAir(u,sty,out,notes){
  if(u.k==='eww'&&!u.em)setEm(u,1,out);
  const s=u.s,bs=abase(s,u.i),A=sty==='A',lw=low(u),ts=threats(s,lw),ehq=base(foe(s));
  const mv0=mvOf(u),fuel=u.fu;
  const fly=(h,key='mv')=>{if(h===u.i||u.hp<=0)return;const m=moveA(u,h);if(m.blk){notes.push(m.note);return}out[key]=`${lab(m.from)}→${lab(m.to)}`;(out.shots??=[]).push(...m.shots);if(m.note)notes.push(m.note)};
  const okFuel=(h,rem)=>bs>=0&&Math.max(0,dist(h,bs)-rem)<=mvOf(u)*fuel;
  const pick=(f,rem)=>{let bh=u.i,bv=-1e9;const rk=riskMap(u.i,rem,ts);for(const h of within(u.i,rem)){const dh=dist(u.i,h);if(friendAir(u,h))continue;const v=f(h,dh,rk(h));if(v>bv){bv=v;bh=h}}return bh};
  const lead=alive(s).filter(x=>MAN.has(x.k)).sort((a,b)=>dist(a.i,ehq)-dist(b.i,ehq))[0];
  if(u.ld){
    if(bs<0){out.why='비행단 상실, 이륙 불가';return}
    if(!u.mt&&rwShut(u)){out.why='활주로 복구 대기';return}
    if(!u.mt&&wx().gnd&&SMALL.has(u.k)){out.why=`${wxName()}, 비행장 대기`;return}
    if(u.mt){if(isF(u)){u.nl=[...aiLoadout(u,sty)];if(REC)ord(u.id).nl=u.nl;out.why=`정비 중 · 다음 무장 ${LON[loKey(u,u.nl)]||loTxt(u.nl)}`}else out.why='정비 중';return}
  }
  if(isF(u)&&u.ld&&!u.mt&&u.k!=='eww'){ // 비행장 대기 중 임무가 바뀌면 무장 교체(한 턴)
    const want=aiLoadout(u,sty),wk=loKey(u,want),ck=loKey(u,u.lo);
    const need={sead:'arm',cap:'aam',ship:'asm',strike:'agm'}[wk];
    if(wk&&ck!==wk&&need&&!hasSt(u,need)&&state.eco[u.s].mu[STM[need]]>0){const r=setLoadout(u,want);if(!r.err){out.act=r.txt;out.why=`무장 교체 → ${LON[wk]||wk}`;return}}
  }
  if(!u.ld&&u.fu<=0){if(bs>=0)fly(bs);out.why=bs<0?'비행단 상실, 귀환 불가':'연료 바닥, 귀환';return}
  if(u.k==='uav'){
    if(u.ld&&u.hp<=2){out.why='비행장 대기(손상)';return}
    if(!u.ld&&(u.hp<=1||u.fu<=1)){fly(bs);out.why=u.hp<=1?'손상, 귀환':'연료 관리, 귀환';return}
    const v=vision(s);
    const h=pick((h,dh,pr)=>{if(!okFuel(h,0))return-1e9;let un=0;for(const j of within(h,4))if(!v.has(j))un++;return un-pr.r*14},mv0-u.mp);
    if(h!==u.i){fly(h);out.why='미확인 지역 정찰'}else out.why='대기';
    return;
  }
  if(u.k==='aew'){
    if(u.ld&&u.hp<=3){out.why='비행장 대기(손상)';return}
    if(!u.ld&&(u.hp<=2||u.fu<=1)){fly(bs);out.why=u.hp<=2?'손상, 귀환':'연료 관리, 귀환';return}
    if(!u.em)setEm(u,1,out);
    const ef=visE(s).filter(e=>air(e)&&isF(e)),want=lead?dist(lead.i,ehq)+3:dist(bs,ehq)-2;
    const h=pick((h,dh,pr)=>okFuel(h,0)?-Math.abs(dist(h,ehq)-want)*1.5-(lead?Math.max(0,dist(h,lead.i)-4):0)-pr.r*25-ef.filter(e=>dist(e.i,h)<=8).length*5-(dist(h,ehq)<10?3:0):-1e9,mv0-u.mp);
    fly(h);out.why='후방에서 공중 조기경보';return;
  }
  if(u.k==='tnk'){
    if(u.ld&&u.hp<=3){out.why='비행장 대기(손상)';return}
    const fr=alive(s).filter(x=>isA(x)&&!x.ld&&x!==u&&x.k!=='tnk'&&x.k!=='lm');
    if(!u.ld&&(u.hp<=2||u.fu<=1||u.gs<=0)){fly(bs);out.why=u.gs<=0?'급유량 소진, 귀환':u.hp<=2?'손상, 귀환':'연료 관리, 귀환';return}
    if(u.ld&&!alive(s).some(x=>isF(x)&&(!x.ld||!x.mt))){out.why='급유 대상 없음, 대기';return}
    const ct=fr.length?fr:alive(s).filter(x=>isF(x));
    const h=pick((h,dh,pr)=>okFuel(h,0)?ct.filter(x=>dist(x.i,h)<=2).length*4-ct.reduce((a,x)=>a+Math.max(0,dist(x.i,h)-2),0)*.3-pr.r*25-(dist(h,ehq)<dist(bs,ehq)-8?4:0):-1e9,mv0-u.mp);
    fly(h);out.why=`급유 궤도 (반경 2 · 남은 급유 ${u.gs})`;return;
  }
  if(u.k!=='lm'){
    if(u.ld&&u.hp<=(u.k==='hel'?2:3)){out.why='비행장 대기(손상)';return}
    if(!u.ld&&u.hp<=2){fly(bs);out.why='손상, 귀환';return}
    if(isF(u)&&!u.ld&&!hasSt(u,'aam')&&!hasSt(u,'agm')&&!hasSt(u,'arm')&&!hasSt(u,'asm')){fly(bs);out.why='무장 소진, 귀환';return}
    if(u.k==='hel'&&!u.ld&&mg(u,'at')<=0){fly(bs);out.why='탄 소진, 귀환';return}
    if(u.k==='bmb'&&!u.ld&&mg(u,'cm')<=0){fly(bs);out.why='순항미사일 소진, 귀환';return}
    if(u.k==='bmb'&&u.ld&&mg(u,'cm')<=0){out.why='순항미사일 재고 없음, 대기';return}
  }
  const rem0=mv0-u.mp,rk=riskMap(u.i,rem0,ts);let best=null;
  const ph=(isF(u)||u.k==='bmb'&&AP.deadX)&&seadOn(s),sv=u.k==='bmb'&&state.__salvo&&state.__salvo[u.id],pkg=ph&&isF(u)?state.__pkg||1:1;
  const rF=isF(u)?(SAM_P[u.k]/.6)*Math.min(1,2/pkg):1; // 격추 확률과 편대 규모를 반영한 위험 배수
  for(const e of visP(s)){
    if(e.ld)continue;
    let kind,rg;
    if(sv?RU(e).id!==sv:ph&&!air(e)&&!ADK.has(e.k))continue;
    if(isF(u)){const k=ftrKind(u,e);if(!k)continue;[kind,rg]=k}
    else{if(air(e))continue;if(u.k==='hel'&&mg(u,'at')<=0)continue;if(u.k==='bmb'&&(mg(u,'cm')<=0||e.k==='ssk'))continue;kind=u.k==='lm'?'kami':u.k==='bmb'?'cm':'strike';rg=u.k==='hel'?RG.hel:u.k==='bmb'?RG.cm:1}
    const cand=rg>=10?[...within(u.i,1)].filter(h=>dist(h,e.i)<=rg&&!(u.ld&&h===u.i)):within(e.i,rg); // 장거리 무장은 현 위치 근처에서 발사
    for(const h of cand){
      const dh=dist(u.i,h);if(dh>rem0||friendAir(u,h))continue;
      if(u.k!=='lm'&&!okFuel(h,rem0-dh))continue;
      const pr=rk(h);let val;
      if(kind==='air'&&isF(e)){const seen=vision(s).has(e.i);const w=seen?duelWin(u,e):null;val=(w===u?22:w===e?-20:cntSt(u,'aam')>=2?6:-6)+PRIO[e.k]-pr.r*rF*ap(sty).airRisk-dh*.05}
      else{const x=resolve(u,e,kind,h),kill=x.d>=e.hp;
        val=u.k==='lm'?PRIO[e.k]*3+x.d*1.5+(kill?8+PRIO[e.k]*2:0)-pr.r*6:x.d*2-x.r*1.5+PRIO[e.k]*1.5+(kill?10+PRIO[e.k]*2:0)-pr.r*rF*ap(sty).airRisk*(u.hp<=U[u.k].hp/2?1.5:1)-dh*.05;val+=deadV(s,e)*(kind==='sead'?1.3:1);if(kind==='cm'&&!sv)val=val*mdef(s,e).pass*kcP(s,e,'cm')-pr.r*4;val-=civPen(u,e,kind,sty)}
      if(!best||val>best.val)best={e,h,kind,val,pr};
    }
  }
  if(best&&best.val>(u.k==='lm'?ap(sty).lmThr:ap(sty).airThr)){
    fly(best.h);
    const e=RU(best.e),k=u.hp>0?atkKind(u,e):null;
    if(k)out.at={t:tid(s,e),...fight(u,e,k)};
    if(u.hp>0&&!state.over){const rem=mvOf(u)-u.mp;if(rem>0){const fl=u.fu;const h=pick((h,dh,pr)=>okFuel(h,rem-dh)?-pr.r*10-dist(h,bs)*(fl<=1?3:.4)+(lw&&masked(h)?1.5:0):-1e9,rem);fly(h,'after')}}
    out.why=`${ptag(best.e)} ${KIND[best.kind]}${best.pr.r?` · 위협 ${best.pr.hit.join(',')} 감수`:''}`;
    return;
  }
  if(u.ld&&!ap(sty).airIdle&&!(isF(u)&&cntSt(u,'aam')>=3)){out.why=ph?'제압 단계: 방공 표적 공격 기회 대기':'표적 없음, 비행장 대기';return}
  if(!u.ld&&u.fu<=1){fly(bs);out.why='연료 관리, 귀환';return}
  if(!lead){out.why='대기';return}
  const off=isF(u)?2:2;
  const h=pick((h,dh,pr)=>okFuel(h,0)?-pr.r*10-Math.abs(dist(h,lead.i)-off)-(dist(h,ehq)<dist(lead.i,ehq)?2:0)+(lw&&masked(h)?1.5:0):-1e9,mv0-u.mp);
  fly(h);out.why=isF(u)?`전선 상공 초계 (${loTxt(u.st)})`:u.k==='hel'?'전선 후방 저공 대기':'전방 대기, 표적 탐색';
}
function shipThreat(u,h){let t=0;for(const e of visP(u.s)){if(e.hp<=0)continue;const d=dist(e.i,h);if(isN(e)){if(e.k==='ssk'&&d<=3)t+=4;else if(e.k==='usv'&&d<=7)t+=3;else if(e.k!=='lst'&&e.k!=='ssk'&&d<=6)t+=3}else if(e.k==='msl'&&d<=8)t+=1.5;else if(e.k==='spg'&&d<=4)t+=1}return t}
function actShip(u,sty,out,notes){
  const s=u.s,A=sty==='A',pt=portOf(s),R=reach(u),dry=u.k!=='lst'&&u.k!=='usv'&&Object.keys(MAG[u.k]||{}).every(t=>mg(u,t)<=0);
  if(u.k==='ddg'){const rOn=alive(s).some(r=>(r.k==='rdr'||r.k==='aew')&&r.em&&!r.ld&&!jammed(r));if(!u.em&&(A||!rOn))setEm(u,1,out);else if(u.em&&!A&&rOn&&u.hp<=4)setEm(u,0,out)}
  const doMove=h=>{if(h===u.i)return;const m=moveN(u,h,R);out.mv=`${lab(m.from)}→${lab(m.to)}`;if(m.note)notes.push(m.note)};
  if(dry||u.hp<=U[u.k].hp*.35){
    if(pt>=0){let bh=u.i,bv=-1e9;for(const h of[u.i,...R.D]){const v=-dist(h,pt)*3-shipThreat(u,h);if(v>bv){bv=v;bh=h}}doMove(bh)}
    out.why=dry?'탄 소진, 모항으로 재보급':'손상, 모항으로 수리';return;
  }
  if(SMN[u.k]&&aiMine(u,out,sty))return;
  let best=null;
  if(u.k!=='lst')for(const h of[u.i,...R.D]){
    for(const e of visP(s)){
      const k=atkKind(u,RU(e),h);if(!k||k==='sam'||k==='aaa')continue;
      const x=resolve(u,e,k,h),kill=x.d>=e.hp,v=x.d*2+PRIO[e.k]*1.5+(kill?10+PRIO[e.k]*2:0)-shipThreat(u,h)*(A?1:1.8)+(k==='ngf'?-1:0)-civPen(u,e,k,sty);
      if(!best||v>best.v)best={h,e,k,v,x};
    }
  }
  if(u.k==='ddg'||u.k==='ffg'){const tg=visE(s).filter(e=>atkKind(u,e)===(u.k==='ddg'?'sam':'aaa')).sort((a,b)=>PRIO[b.k]-PRIO[a.k]);if(tg.length&&(!best||best.v<14)&&(A||u.sh>=2)){const e=tg[0];out.at={t:e.id,...fight(u,e,u.k==='ddg'?'sam':'aaa')};out.why=`${nm(s,e)} 함대공 사격`;return}}
  if(best&&best.v>(A?3:6)){doMove(best.h);const e=RU(best.e);if(u.hp>0&&!state.over){const k=atkKind(u,e);if(k){out.at={t:tid(s,e),...fight(u,e,k)};out.why=`${ptag(best.e)} ${KIND[k]} (예상 ${best.x.d})`;return}}}
  const ep=portOf(foe(s)),ehq=base(foe(s)),es=visP(s).filter(e=>isN(e)),own=alive(s).filter(x=>isN(x)&&x!==u);
  let goal=ep>=0?ep:ehq,gw='적 항구 방향 진출';
  if(u.k==='ddg'){const l=own.find(x=>x.k==='lst');goal=l?l.i:own.length?own[0].i:goal;gw='함대 방공 엄호'}
  else if(u.k==='ffg'){const ss=es.filter(e=>e.k==='ssk');if(ss.length){goal=ss[0].i;gw='적 잠수함 추적'}else{const l=own.find(x=>x.k==='lst'||x.k==='ddg');if(l){goal=l.i;gw='호위·대잠 초계'}}}
  else if(es.length&&u.k!=='lst'){const t=es.filter(e=>e.k!=='ssk').sort((a,b)=>dist(a.i,u.i)-dist(b.i,u.i))[0];if(t){goal=t.i;gw='적 함정 접근'}}
  let bh=u.i,bv=-1e9;
  for(const h of[u.i,...R.D]){const want=u.k==='ddg'||u.k==='ffg'?1:u.k==='ssk'?1:3;const v=-Math.abs(dist(h,goal)-want)*1.5-shipThreat(u,h)*(u.k==='ssk'?.3:A?.8:1.4)+(h===u.i?.3:0);if(v>bv){bv=v;bh=h}}
  doMove(bh);out.why=gw;if(SMN[u.k]&&u.hp>0)aiMine(u,out,sty);
}
function actLst(u,sty,out,notes){
  const s=u.s,o=foe(s),R=reach(u),pt=portOf(s);
  const land=h=>!['w','s'].includes(state.m[h]),gu=h=>state.units.some(x=>x.hp>0&&isG(x)&&!x.cr&&x.i===h);
  const tryUn=()=>{if(!u.car||u.fi)return false;const op=engOpts(u,'unload').filter(h=>sideOf(h)===o||cityAt(h)?.o===o);if(!op.length)return false;const sc=h=>{const c=cityAt(h);return(c&&c.o!==s?20+(c.port?5:0):0)-dist(h,base(o))*.5-visP(s).filter(e=>MAN.has(e.k)&&dist(e.i,h)<=1).length*4};const h=op.sort((a,b)=>sc(b)-sc(a))[0];if(sc(h)<-12)return false;const r=engDo(u,'unload',h);if(r.err)return false;out.act=r.txt;out.why='상륙 작전';return true};
  if(u.car){
    if(tryUn())return;
    const tgt=[...state.cities.filter(c=>c.o!==s&&NB[c.i].some(j=>state.m[j]==='s')).map(c=>c.i)];
    if(!tgt.length){for(let h=0;h<N;h++)if(land(h)&&sideOf(h)===o&&NB[h].some(j=>state.m[j]==='s'))tgt.push(h)}
    let bh=u.i,bv=-1e9;
    for(const h of[u.i,...R.D]){const d=tgt.length?Math.min(...tgt.map(t=>dist(t,h))):0;const v=-Math.max(0,d-1)*3-shipThreat(u,h)*1.2+(h===u.i?.2:0);if(v>bv){bv=v;bh=h}}
    if(bh!==u.i){const m=moveN(u,bh,R);out.mv=`${lab(m.from)}→${lab(m.to)}`;if(m.note)notes.push(m.note)}
    if(tryUn())return;
    out.why='해병 싣고 상륙 지점으로';return;
  }
  if(engCan(u)&&engOpts(u,'load').length&&cityAt(u.i)?.port){const h=engOpts(u,'load')[0];const r=engDo(u,'load',h);if(!r.err){out.act=r.txt;out.why='기동 부대 탑재';return}}
  if(pt>=0&&u.i!==pt){let bh=u.i,bv=-1e9;for(const h of[u.i,...R.D]){const v=-dist(h,pt)*3-shipThreat(u,h);if(v>bv){bv=v;bh=h}}if(bh!==u.i){const m=moveN(u,bh,R);out.mv=`${lab(m.from)}→${lab(m.to)}`}}
  out.why='빈 상륙함, 모항 귀환';
}
function actSof(u,sty,out,notes){
  const s=u.s,o=foe(s),A=sty==='A',fg=visP(s).filter(e=>!air(e)&&!isN(e));
  const near=h=>visP(s).filter(e=>!isA(e)&&!isN(e)&&NOATK.has(e.k)===false&&MAN.has(e.k)&&dist(e.i,h)<=1).length;
  const bestRaid=hs=>{let b=null;for(const h of hs)for(const e of fg){if(dist(h,e.i)!==1||atkKind(u,RU(e),h)!=='raid')continue;const x=resolve(u,e,'raid',h),kill=x.d>=e.hp,v=x.d*2+PRIO[e.k]*2+(kill?8+PRIO[e.k]*2:0)-x.r*2-near(h)*3-(MAN.has(e.k)?8:0);if(!b||v>b.v)b={h,e,v,x}}return b};
  const doRaid=b=>{const e=RU(b.e);out.at={t:tid(s,e),...fight(u,e,'raid')};out.why=`침투 기습: ${ptag(b.e)} (예상 ${b.x.d}${b.x.r?`, 반격 ${b.x.r}`:''})`};
  const R=reach(u);
  let b=bestRaid([u.i,...R.D]);
  if(b&&b.v>(A?6:9)){if(b.h!==u.i){const m=moveG(u,b.h,R);out.mv=`${lab(m.from)}→${lab(m.to)}`;if(m.note)notes.push(m.note)}if(u.hp>0&&!state.over&&atkKind(u,RU(b.e))==='raid')doRaid(b);else out.why='기습 위치 이동 중 저지';return}
  const tg=fg.filter(e=>!MAN.has(e.k)).sort((p,q)=>(PRIO[q.k]-dist(q.i,u.i)*.3)-(PRIO[p.k]-dist(p.i,u.i)*.3))[0];
  const goal=u.hp<=2?base(s):tg?tg.i:abase(o)>=0?abase(o):base(o);
  let bh=u.i,bv=-1e9;
  for(const h of[u.i,...R.D]){const v=-Math.max(0,dist(h,goal)-1)*2-near(h)*6-visP(s).filter(e=>MAN.has(e.k)&&dist(e.i,h)<=2).length*1.5+(state.m[h]==='f'?1:0)+(h===u.i?.2:0);if(v>bv){bv=v;bh=h}}
  if(bh!==u.i){const m=moveG(u,bh,R);out.mv=`${lab(m.from)}→${lab(m.to)}`;if(m.note)notes.push(m.note)}
  if(u.hp>0&&!state.over){b=bestRaid([u.i]);if(b&&b.v>(A?6:9)){doRaid(b);return}}
  out.why=u.hp<=2?'손상, 아군 지역으로 철수':tg?`${ptag(tg)} 쪽으로 은밀 침투`:'적 후방(비행장)으로 은밀 침투';
}
function actTrn(u,sty,out,notes){
  const s=u.s,o=foe(s),A=sty==='A',bs=abase(s,u.i);
  const fly=(h,key='mv')=>{if(h===u.i||u.hp<=0)return;const m=moveA(u,h);if(m.blk){notes.push(m.note);return}out[key]=`${lab(m.from)}→${lab(m.to)}`;(out.shots??=[]).push(...m.shots);if(m.note)notes.push(m.note)};
  if(u.ld){
    if(!u.car&&engCan(u)){const op=engOpts(u,'load');if(op.length){const r=engDo(u,'load',op[0]);if(!r.err)out.act=r.txt}}
    if(!u.car){out.why='탑재할 공수·특수부대 없음, 대기';return}
    if(u.mt||bs<0){out.why=bs<0?'비행단 상실':'정비 중';return}
  }else if(!u.car||u.fu<=1){fly(bs);out.why=u.car?'연료 부족, 귀환':'강하 완료, 귀환';return}
  const mv=mvOf(u)-u.mp;
  if(!alive(s).some(f=>isF(f)&&air(f)&&hasSt(f,'aam'))){if(!u.ld){fly(bs);out.why='엄호 전투기 없음, 귀환'}else out.why='공중 장악 대기(아군 전투기 엄호·적 방공 제거 필요)';return}
  const ts=threats(s,false),rk=riskMap(u.i,mv,ts),asc=new Map(),asOk=h=>{let v=asc.get(h);if(v===undefined){v=airSup(s,h).ok;asc.set(h,v)}return v};let best=null;
  for(const p of within(u.i,mv)){
    const dp=dist(u.i,p);if(friendAir(u,p))continue;
    if(bs<0||Math.max(0,dist(p,bs)-(mv-dp))>mvOf(u)*(u.fu-(u.ld?0:0)))continue;
    const pr=rk(p);
    for(const h of dropHexes(u,p)){
      if(!asOk(h))continue;
      const c=cityAt(h);let v=(c&&c.o===o?20+(c.port?3:0):c&&!c.o?12:0)-dist(h,base(o))*.4-visP(s).filter(e=>MAN.has(e.k)&&dist(e.i,h)<=1).length*6+alive(s).filter(x=>MAN.has(x.k)&&dist(x.i,h)<=3).length*1.5-pr.r*10;
      if(!best||v>best.v)best={p,h,v,pr};
    }
  }
  if(best&&best.v>(A?6:10)){
    fly(best.p);
    if(u.hp>0&&!state.over){const r=engDo(u,'drop',best.h);if(r.err)notes.push(r.err);else{out.act=r.txt;const rem=mvOf(u)-u.mp;if(rem>0)fly(bs,'after')}}
    out.why=`공중 장악 지역 공수 강하 @${lab(best.h)}`;return;
  }
  if(!u.ld){fly(bs);out.why='강하 조건 미충족, 귀환'}else out.why='공중 장악 대기(아군 전투기 엄호·적 방공 제거 필요)';
}
/* 개전 제압 단계: deadT턴까지, 알려진 적 지대공·요격 포대가 남아 있는 동안 전투기·폭격기·미사일을 방공 표적에만 쓴다 */
const ADK=new Set(['sam','abm','rdr','shd']);
const seadOn=s=>!!(AP&&AP.deadT&&state.turn<=AP.deadT&&visP(s).some(e=>e.k==='sam'||e.k==='abm'));
/* 편대: 이번 턴 방공을 칠 수 있는 전투기 수. 지대공은 턴당 2발뿐이라 함께 가면 1기당 위험이 준다 */
const seadPkg=s=>alive(s).filter(u=>isF(u)&&!u.mt&&!u.fi&&u.hp>U[u.k].hp/2&&(hasSt(u,'arm')||hasSt(u,'agm'))).length;
/* 방공망 제압(DEAD): 적 방공이 살아 있는 동안 지대공·요격·레이더를 먼저 친다 */
const DEADK={sam:1,abm:1,rdr:.8,shd:.5,ddg:.6};
const hqK=(s,e)=>AP&&AP.hqK&&!isA(e)&&dist(e.i,base(foe(s)))<=1&&alive(s).some(x=>MAN.has(x.k)&&dist(x.i,e.i)<=5)?AP.hqK*(e.i===base(foe(s))?1:.4):0;
const deadV=(s,e)=>hqK(s,e)+deadV0(s,e)+(AP&&AP.subW&&e.k==='sub'?AP.subW:0);
const deadV0=(s,e)=>{if(e.k==='wing'&&AP&&AP.abW)return RU(e).rw?0:AP.abW;const w=DEADK[e.k];if(!w||!AP||!AP.dead)return 0;return AP.dead*w*(threats(s,false).some(z=>z.k==='sam')?1:.4)};
/* 방공망 포화 일제 사격: 표적을 지키는 적 요격 가능 횟수보다 많은 미사일·로켓을 한 턴에 몰아 쏜다.
   싼 로켓이 먼저 요격탄을 소진시키고 탄도미사일이 통과한다. */
function icpShots(s,e){let n=0;const v=visP(s); // 적 잔탄은 모르므로 만재로 가정
  for(const z of v){const d=dist(z.i,e.i);
    if(z.k==='abm'){if(d<=ICP.ABR)n+=3}else if(z.k==='sam'||z.k==='ddg'){if(d<=3)n+=2}else if((z.k==='shd'||z.k==='ffg')&&d<=1)n+=2}
  return n}
const SVO={bmb:0,mlrs:1,msl:2};
function planSalvo(s){
  const out={};if(!AP||!AP.dead)return out;
  const tg=visP(s).filter(e=>['abm','sam','rdr'].includes(pk(s,e))).map(e=>({e,w:{abm:3,sam:2.5,rdr:1.5}[pk(s,e)]}));
  if(!tg.length)return out;
  const used=new Set();
  for(const{e}of tg.sort((a,b)=>b.w-a.w)){
    const sh=alive(s).filter(u=>!used.has(u.id)&&(u.k==='bmb'?mg(u,'cm')>0&&!u.mt&&u.hp>3&&dist(u.i,e.i)<RG.cm:(u.k==='mlrs'||u.k==='msl')&&atkKind(u,e))).sort((a,b)=>SVO[a.k]-SVO[b.k]);
    const S=icpShots(s,e),need=Math.ceil(S/1.4)+1; // 요격 1회당 평균 1.4발 소모
    let n=0;const pick=[];for(const u of sh){if(n>=need)break;pick.push(u);n+=u.k==='bmb'?1:Math.min(2,mg(u,u.k==='mlrs'?'rk':'bm'))}
    if(n>=need){for(const u of pick){out[u.id]=RU(e).id;used.add(u.id)}}
  }
  return out;
}
function salvoFire(u,out){
  const t=state.__salvo&&state.__salvo[u.id];if(!t)return false;
  const e=state.units.find(x=>x.id===t);if(!e||e.hp<=0)return false;const k=atkKind(u,e);if(!k)return false;
  out.at={t:tid(u.s,e),...fight(u,e,k)};out.why=`${tid(u.s,e)} 방공망 포화 일제 사격`;return true;
}
function bestShot(u,kind,h,sty){
  let b=null;
  for(const e of visP(u.s)){if(atkKind(u,RU(e),h)!==kind)continue;const x=resolve(u,e,kind,h),kill=x.d>=e.hp;let v=x.d*2+PRIO[e.k]*1.5+(kill?10+PRIO[e.k]*2:0)+deadV(u.s,e)+(ap(sty).focus>0&&axOf(e.i)===opAx(u.s)?ap(sty).focusF:0);if(['rkt','cm','ssm','msl'].includes(kind))v*=mdef(u.s,e).pass*kcP(u.s,e,kind);v-=civPen(u,e,kind,sty);if(!b||v>b.v)b={e,v,x,h}}
  return b;
}
function actStrike(u,sty,out,notes,kind,thr){
  if(kind==='rkt'&&salvoFire(u,out))return;
  const A=sty==='A',b=bestShot(u,kind,u.i,sty);
  if(b&&b.v>=thr*ap(sty).strM){const e=RU(b.e);out.at={t:tid(u.s,e),...fight(u,e,kind)};out.why=`${ptag(b.e)} ${KIND[kind]} (예상 ${b.x.d})`;return}
  const moved=supMove(u,out,notes),empty=Object.keys(MAG[u.k]).every(t=>mg(u,t)<=0);
  out.why=empty?'탄 소진, 재보급 대기':!inSup(u)?'보급 끊김':u.rv&&moved?'위치 노출, 진지 변환':moved?'사격 진지로 이동':'사격 대기';
}
function actTeam(u,sty,out,notes,kind){
  const A=sty==='A';let b=bestShot(u,kind,u.i,sty);
  if(b&&b.v>ap(sty).teamThr){const e=RU(b.e);out.at={t:tid(u.s,e),...fight(u,e,kind)};out.why=`${ptag(b.e)} ${KIND[kind]} (예상 ${b.x.d})`;return}
  if(Object.keys(MAG[u.k]).every(t=>mg(u,t)<=0)){supMove(u,out,notes);out.why='탄 소진, 재보급';return}
  const R=reach(u),fg=visP(u.s).filter(e=>!air(e));let best=null;
  for(const h of[u.i,...R.D]){const sb=cmdAt(u.s,h)||h===u.i?bestShot(u,kind,h,sty):null;const sc=(sb?sb.v:0)-gThreat(u,h,fg)*(A?1.5:2.5)+(T[state.m[h]].d-1)*6+(h===u.i?.5:0)-(fg.length?Math.max(0,Math.min(...fg.map(e=>dist(e.i,h)))-3):Math.abs(dist(h,base(foe(u.s)))-dist(u.i,base(foe(u.s)))+1)*.8);if(!best||sc>best.sc)best={h,sc,sb}}
  if(best.h!==u.i){const m=moveG(u,best.h,R);out.mv=`${lab(m.from)}→${lab(m.to)}`;if(m.note)notes.push(m.note)}
  if(u.hp>0&&!state.over){b=bestShot(u,kind,u.i,sty);if(b&&b.v>ap(sty).teamThr){const e=RU(b.e);out.at={t:tid(u.s,e),...fight(u,e,kind)};out.why=`${ptag(b.e)} ${KIND[kind]} (예상 ${b.x.d})`;return}}
  out.why=kind==='fpv'?'드론 발진 위치 확보':'대전차 매복 진지';
}
function ruleAct(u,sty){
  const out={u:u.id,k:u.k,why:''},notes=[];
  const f={inf:actG,arm:actG,eng:actEng,spg:actSpg,msl:actMsl,sam:actSam,shd:actShd,itc:actItc,rdr:actRdr,jam:actJam,dcy:actDcy,cp:actCp,sup:actSup,mnt:actMnt,wing:actWing,dep:(u,s,o)=>{o.why='보급·생산 거점'},site:(u,s,o)=>{o.why=`${U[u.bt].n} 건설 중 · ${u.bl}턴 남음`},abm:actAbm,sof:actSof,abn:actG,ifv:actG,mlrs:(u,s,o,n)=>actStrike(u,s,o,n,'rkt',12),cdm:(u,s,o,n)=>actStrike(u,s,o,n,'ssm',8),atg:(u,s,o,n)=>actTeam(u,s,o,n,'atgm'),fpv:(u,s,o,n)=>actTeam(u,s,o,n,'fpv'),trn:actTrn,usv:actShip,mar:actG,ddg:actShip,ffg:actShip,ssk:actShip,lst:actLst}[u.k]||actAir;
  f(u,sty,out,notes);
  out.note=notes.join(', ');
  return out;
}
const ruleOrder=s=>alive(s).filter(u=>!isFac(u)).sort((a,b)=>ORD.indexOf(a.k)-ORD.indexOf(b.k));
function ruleSummary(s,sty){
  const fs=visP(s);
  return{assess:`보이는 적 지상 ${fs.filter(e=>!air(e)).length} · 항공 ${fs.filter(air).length} · 방공 표적 ${threats(s,false).length} · 보유 도시 ${state.cities.filter(c=>c.o===s).length}/${state.cities.length}`,
    plan:sty==='A'?'공세형 가중치: 재밍으로 엄호하고 항공·미사일·포병이 방공과 레이더부터 친다. 공병은 도하를 연다. 지상군은 도시로 밀어붙인다.':'방어형 가중치: 방공은 무방사 매복, 공병은 도하점에 지뢰와 폭파. 지형 방어와 위협 회피 우선. 기대 이득이 클 때만 공격한다.'};
}

function whyNot(u,e){
  if(u.fi)return'이미 공격·작업함';
  if(NOATK.has(u.k))return'공격 능력 없음';
  if(u.ld)return'착륙 상태';
  if(e.k==='ssk'&&!(u.k==='ffg'||u.k==='ddg'||u.k==='ssk'))return'잠수함은 호위함·구축함·잠수함만 공격';
  if(isN(u)){if(u.k==='lst')return'공격 능력 없음';if(air(e))return u.k==='ddg'||u.k==='ffg'?(u.sh<=0||mg(u,u.k==='ddg'?'sm':'sr')<=0?'대공탄 없음':'사거리 밖 또는 추적 불가'):'항공기 공격 불가';if(u.k==='usv')return isN(e)?'무인수상정은 1칸 안 수상 함정에만 자폭':'함정만 공격';if(u.k==='ssk'&&mg(u,'tp')<=0)return'어뢰 소진';if(isN(e)&&mg(u,'as')<=0&&dist(u.i,e.i)>2)return'대함 미사일 소진(함포는 거리 2)';return'사거리 밖'}
  if(u.k==='cdm'&&!isN(e))return'해안 대함미사일은 함정만';
  if(isN(e)&&isG(u)&&!['cdm','spg','msl','mlrs'].includes(u.k))return'이 지상 부대는 함정 공격 불가';
  if(isFac(e)&&u.k==='atg')return'대전차팀은 시설 공격 불가';
  if(!isA(u)&&u.mv&&!inCmd(u))return'지휘 이탈: 이동한 턴엔 공격 불가';
  if(['spg','msl','mlrs','cdm'].includes(u.k)&&u.mv)return'이동 후 사격 불가';
  if(['spg','msl','mlrs'].includes(u.k)&&!inSup(u))return'보급 끊김';
  if(MAG[u.k]&&!isA(u)&&!isN(u)&&Object.keys(MAG[u.k]).every(t=>mg(u,t)<=0))return`탄 소진 (재고: ${Object.keys(MAG[u.k]).map(t=>MU[t].n+' '+state.eco[u.s].mu[t]).join(', ')})`;
  if(u.k==='sam'||u.k==='shd')return air(e)?(u.sh<=0?'이번 턴 사격 한도':'사거리 밖 또는 추적 불가'):'지상 공격 불가';
  if(isF(u)&&!ftrKind(u,e))return`맞는 무장 없음(남은 무장 ${loTxt(u.st)})`;
  if(u.k==='hel'&&mg(u,'at')<=0)return'대전차 미사일 소진';
  if(air(e)&&!isF(u))return'항공기 공격 불가';
  if(!air(e)&&e.ld&&isA(u))return'착륙한 항공기는 공중에서 공격 불가';
  return'사거리 밖';
}
function findT(s,raw){
  const t=String(raw).trim().toUpperCase();
  const e=state.units.find(x=>x.s!==s&&x.hp>0&&((x.id===t&&idd(s,x))||(x.sig&&x.sig===t)));
  if(e)return{e};
  if(state.units.some(x=>x.s!==s&&x.hp<=0&&(x.id===t||x.sig===t)))return{err:`${t} 이미 격파됨`};
  return{err:`${t} 공격 불가(안 보임)`};
}
function setLoadout(u,raw){
  let a=raw;if(typeof a==='string')a=loOf(u)[a]||a.split(/[,\s]+/);
  if(!Array.isArray(a))return{err:'loadout 형식 오류'};
  a=a.map(x=>String(x).trim().toLowerCase()).filter(x=>x&&x!=='none');
  if(!isF(u))return{err:'무장 변경은 전투기만'};
  if(!u.ld)return{err:'비행장에 있어야 무장 변경'};
  if(a.length>(HPT[u.k]||4)||a.some(x=>!STO[x]))return{err:`loadout은 무장 ${HPT[u.k]||4}개 이하`};
  if(u.k==='ftrS'&&a.includes('tank'))return{err:'스텔스기는 내부 무장만(연료탱크 불가)'};
  if(u.k==='eww'&&a.some(x=>x!=='aam'&&x!=='arm'))return{err:'전자전기는 aam·arm만'};
  if(!u.mt&&u.mv)return{err:'이미 비행한 턴'};
  u.nl=a;if(!u.mt)u.mt=2;bump();if(REC)ord(u.id).lo=a;
  return{txt:`무장 변경 → ${loTxt(a)}${u.mt===2?' (이번 턴 재무장)':' (정비 때 적용)'}`};
}
