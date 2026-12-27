// 규칙 AI 매개변수 탐색 범위: [최소, 최대, 정수 여부]. tune.js와 surface.js가 같이 쓴다. 뜻은 js/engine.js의 PDEF 사용처 참고
module.exports={
  adv:[.2,2.8],terr:[1,16],thr:[.1,4],atkM:[.6,3.4],city:[6,30],hqDef:[4,24],infDef:[1,6],cmdP:[0,3],supP:[0,3],
  airRisk:[1,10],airThr:[0,12],lmThr:[4,22],mslThr:[4,24],strM:[.4,1.8],teamThr:[2,12],civA:[.2,2.5],civI:[0,8],
  spgHold:[0,1,1],samAgg:[0,1,1],airIdle:[0,1,1],pres:[0,60],
  reserve:[0,20],muR:[.1,1.4],manCap:[5,28,1],fill:[10,90],maxBuy:[1,7,1],nSpg:[0,4,1],nMlrs:[0,4,1],nMsl:[0,8,1],
  nSam:[0,4,1],nShd:[0,4,1],nAtg:[0,6,1],nFpv:[0,9,1],nLm:[0,6,1],ftrX:[-1,3,1],nEww:[0,2,1],nBmb:[0,2,1],bmbM:[40,150],cybM:[30,200],fillK:[0,4,1],oilLo:[20,90],facW:[0,25],facCap:[0,30],nCp:[1,3,1],ftrCap:[0,10,1],mobLo:[0,30],mobHi:[20,80],mobSup:[20,70],fortThr:[2,14],digStay:[0,6],focus:[0,3],focusF:[0,10],dead:[0,20],deadT:[0,14,1],kz:[0,25],night:[0,1,1],nItc:[0,3,1],covM:[0,140],shel:[0,3,1],dis:[0,1,1],abW:[0,20],gps:[0,1,1],smn:[0,1,1],
  // 임무 배정: 수도 수비 인원 · 침투 요격 · 본부 공략 · 부상 부대 보존 · 본부 앞 적 우선 · 송전 복구 · 변전소 타격
  grd:[0,4,1],itr:[0,3],raid:[0,4],raidE:[2,8],prs:[0,2.5],hqK:[0,25],pwF:[0,2,1],subW:[0,80],
  // 거점 장악이 가까울 때: 도시 점령 가중 · 전진 가중 · 우리 도시 지키기
  domK:[0,3],domA:[0,2],domG:[0,15]
};
