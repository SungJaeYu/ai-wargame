#!/usr/bin/env node
// JSON-lines environment server. One request per line on stdin, one response per line on stdout.
// {"cmd":"reset","seed":1,"map":"coast"} -> {"obs":{B,R}}
// {"cmd":"legal","side":"B"}          -> legal actions
// {"cmd":"plan","agent":"ruleA","side":"R"} -> built-in agent orders
// {"cmd":"planp","base":"A","over":{"adv":2},"side":"B"} -> rule AI orders with parameter overrides
// {"cmd":"params"}                    -> default rule AI parameters {A,D}
// {"cmd":"step","orders":{"B":{},"R":{}}}  -> {obs,reward,done,info}
// {"cmd":"summary"} / {"cmd":"agents"}
const {load}=require('./load.js');const {ctx,run}=load();
const rl=require('readline').createInterface({input:process.stdin});
const out=o=>process.stdout.write(JSON.stringify(o)+'\n');
rl.on('line',line=>{
  if(!line.trim())return;
  let m;try{m=JSON.parse(line)}catch(e){return out({error:'bad json'})}
  try{
    ctx.__m=m;
    switch(m.cmd){
      case'reset':out({obs:run('WG.reset(__m.seed||1,__m.map)')});break;
      case'obs':out(run('WG.obs(__m.side)'));break;
      case'legal':out(run('WG.legal(__m.side)'));break;
      case'plan':out(run('WG.plan(__m.agent,__m.side).rec'));break;
      case'planp':out(run('WG.planParams(__m.base,__m.over,__m.side).rec'));break;
      case'params':out(run('WG.params()'));break;
      case'step':{const r=run('WG.step(__m.orders||{})');if(!m.events)delete r.info.events;out(r);break}
      case'summary':out(run('WG.summary()'));break;
      case'agents':out(run('Object.keys(WG.agents)'));break;
      default:out({error:'unknown cmd'});
    }
  }catch(e){out({error:String(e.message||e)})}
});
