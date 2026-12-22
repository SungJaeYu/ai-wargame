#!/usr/bin/env node
// Headless tournament: node tools/bench.js [games=10] [agents=ruleA,ruleD] [seed=1] [map=coast|mix|...]
const {load}=require('./load.js');
const {run}=load();
const n=+(process.argv[2]||10),ags=(process.argv[3]||'ruleA,ruleD').split(','),s0=+(process.argv[4]||1),mp=process.argv[5]||'coast';
const tab={};const t0=Date.now();
for(const a of ags)for(const b of ags){
  const k=a+' vs '+b;tab[k]={B:0,R:0,D:0,turns:0,how:{},errs:0};
  for(let g=0;g<n;g++){
    let r;try{r=JSON.parse(run(`JSON.stringify(WG.play(${JSON.stringify(a)},${JSON.stringify(b)},${s0+g},undefined,'${mp}'))`))}catch(e){tab[k].errs++;console.error(k,s0+g,e.message);continue}
    tab[k][r.winner||'D']++;tab[k].turns+=r.turns;const h=r.how.replace(/[\d]+/g,'#');tab[k].how[h]=(tab[k].how[h]||0)+1;
    (tab[k].side??=[]).push([r.side.B.intl,r.side.R.intl,r.side.B.support,r.side.R.support,r.side.B.oil,r.side.R.oil]);
  }
  const x=tab[k],m=i=>Math.round(x.side.reduce((a,v)=>a+v[i],0)/x.side.length);
  console.log(`${k.padEnd(18)} B ${x.B} R ${x.R} D ${x.D} · 평균 ${(x.turns/n).toFixed(1)}턴 · intl ${m(0)}/${m(1)} sup ${m(2)}/${m(3)} oil ${m(4)}/${m(5)} · ${JSON.stringify(x.how)}${x.errs?' · ERR '+x.errs:''}`);
}
console.log(`${((Date.now()-t0)/1000).toFixed(1)}s`);
