// Loads the browser engine (js/engine.js + js/agents.js) into a Node vm context.
const fs=require('fs'),path=require('path'),vm=require('vm');
function load(){
  const ctx=vm.createContext({console,Math,JSON,Date,performance:{now:()=>Number(process.hrtime.bigint())/1e6}});
  for(const f of['engine.js','maps.js','modern.js','agents.js','range.js']){const p=path.join(__dirname,'..','js',f);if(fs.existsSync(p))vm.runInContext(fs.readFileSync(p,'utf8'),ctx,{filename:f})}
  return{ctx,run:code=>vm.runInContext(code,ctx)};
}
module.exports={load};
