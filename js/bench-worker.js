/* 벤치마크 워커: 엔진을 독립 실행. 메시지 {type:'init',custom:[{name,code}]} / {type:'job',id,a,b,seed} */
importScripts('engine.js','maps.js','modern.js','agents.js');
self.onmessage=ev=>{
  const m=ev.data;
  if(m.type==='init'){
    const bad=[];
    for(const c of m.custom||[]){
      try{const fn=new Function('obs','legal','api',c.code);policyAgent(c.name,fn)}catch(e){bad.push(c.name+': '+e.message)}
    }
    postMessage({type:'ready',bad,agents:Object.entries(AGENTS).map(([k,a])=>({k,n:a.n,d:a.d}))});return;
  }
  if(m.type==='job'){
    const t0=performance.now();
    try{
      if(!AGENTS[m.a]||!AGENTS[m.b])throw new Error('알 수 없는 에이전트');
      const r=WG.play(m.a,m.b,m.seed,undefined,m.map);
      postMessage({type:'done',id:m.id,a:m.a,b:m.b,seed:m.seed,map:r.map,r,ms:performance.now()-t0});
    }catch(e){postMessage({type:'done',id:m.id,a:m.a,b:m.b,seed:m.seed,err:String(e&&e.message||e),ms:performance.now()-t0})}
  }
};
