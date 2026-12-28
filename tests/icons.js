// 부대 아이콘 검사: node tests/icons.js — 모든 부대·시설에 병과·그림·짧은 이름이 있고, 그림이 서로 다른지 본다
const fs=require('fs'),path=require('path'),vm=require('vm');
const {ctx,run}=require('../tools/load.js').load();
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','js','icons.js'),'utf8'),ctx,{filename:'icons.js'});
const r=run(`(()=>{const bad=[],seen={},names={};
for(const k of Object.keys(U)){
  const air=U[k].d==='a',art=air?AIRS[k]:ICON[k];
  if(!ROLEK[k])bad.push(k+': 병과 없음');
  if(!art){bad.push(k+': 그림 없음');continue}
  if(!air&&ROLEK[k]!=='I'&&!FRAME[ROLEK[k]])bad.push(k+': 테두리 없음');
  if(!SHORT[k])bad.push(k+': 짧은 이름 없음');
  else{if([...SHORT[k]].length>5||tagW(SHORT[k])>50)bad.push(k+': 이름표가 너무 김');if(names[SHORT[k]])bad.push(k+' = '+names[SHORT[k]]+': 같은 이름');names[SHORT[k]]=k}
  if(seen[art])bad.push(k+' = '+seen[art]+': 같은 그림');seen[art]=k;
  const h=[symbol({k,s:'B',id:'B1'}),iconSvg(k),tagSvg(SHORT[k],.5,'예상 -3'),tagSvg(SHORT[k])].join('');
  if(/undefined|NaN/.test(h))bad.push(k+': 잘못된 SVG');
}
return{n:Object.keys(U).length,bad}})()`);
if(r.bad.length){console.error('FAIL',r.bad.join('\n     '));process.exit(1)}
console.log(`ok  부대·시설 ${r.n}종 아이콘`);
