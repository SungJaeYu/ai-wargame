/* 벤치마크 페이지: Web Worker 풀로 라운드로빈 리그 실행 */
const $=id=>document.getElementById(id);
let BUILTIN=[
  {k:'ruleA',n:'규칙 AI · 공세'},{k:'ruleD',n:'규칙 AI · 방어'},
  {k:'greedy',n:'탐욕 AI'},{k:'random',n:'무작위'}
];
const EXAMPLE=`// obs: 관측(안개 적용), legal: 가능한 행동, api: {N,W,H,dist,lab,MU,U}
// 반환: { 유닛id: {mv}|{at:{e,k}}|{act:{ty,h}}, $buy:[...] }
const o = {};
const enemyHexes = obs.enemy.map(e => e.hex);
const target = obs.cities.filter(c => c.owner !== obs.side).map(c => c.hex);
for (const u of legal.units) {
  if (u.attacks.length) {                       // 사격 가능하면 첫 표적
    const a = u.attacks[0];
    o[u.id] = { at: { e: a.t, k: a.kind } };
    continue;
  }
  if (!u.moves.length) continue;
  const goal = target.length ? target : enemyHexes;
  if (!goal.length) continue;
  let best = u.moves[0], bd = 1e9;              // 가장 가까운 목표 쪽으로 이동
  for (const m of u.moves) {
    const d = Math.min(...goal.map(g => api.dist(m, g)));
    if (d < bd) { bd = d; best = m; }
  }
  o[u.id] = { mv: best };
}
// 탄약 부족분 보충, 남는 돈은 전차
const need = ['mu:sh', 'mu:at'].filter(k => legal.buy.includes(k));
o.$buy = need.concat(obs.eco.money > 80 && legal.buy.includes('tnk') ? ['tnk'] : []);
return o;`;

let custom=JSON.parse(localStorage.getItem('wg5-pol')||'[]');
let results=[],jobs=[],workers=[],running=false,done=0,total=0,t0=0,sel=null;

function agList(){return[...BUILTIN,...custom.map(c=>({k:c.name,n:c.name,c:1}))]}
function nm(k){const a=agList().find(x=>x.k===k);return a?a.n:k}
function renderAgents(){
  const prev=sel||new Set(BUILTIN.map(a=>a.k));
  $('agList').innerHTML=agList().map(a=>`<label class="ag" title="${esc(a.d||'')}"><input type="checkbox" value="${esc(a.k)}" ${prev.has(a.k)?'checked':''}> ${esc(a.n)} ${a.c?'<small>사용자</small><button class="rm" data-rm="'+esc(a.k)+'" aria-label="삭제">✕</button>':''}</label>`).join('');
  $('agList').querySelectorAll('input').forEach(i=>i.onchange=()=>{sel=chosen()});
  $('agList').querySelectorAll('[data-rm]').forEach(b=>b.onclick=e=>{e.preventDefault();custom=custom.filter(c=>c.name!==b.dataset.rm);save();renderAgents()});
}
function chosen(){return new Set([...$('agList').querySelectorAll('input:checked')].map(i=>i.value))}
function save(){localStorage.setItem('wg5-pol',JSON.stringify(custom))}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}

$('nW').value=Math.max(1,Math.min(8,(navigator.hardwareConcurrency||4)-1));
$('polCode').value=localStorage.getItem('wg5-polcode')||EXAMPLE;
$('polEx').onclick=()=>{$('polCode').value=EXAMPLE};
$('polAdd').onclick=()=>{
  const name=$('polName').value.trim().replace(/[^\w\-가-힣]/g,'');
  if(!name){$('polMsg').textContent='이름을 입력한다.';return}
  if(BUILTIN.some(b=>b.k===name)){$('polMsg').textContent='내장 에이전트 이름과 겹친다.';return}
  const code=$('polCode').value;
  try{new Function('obs','legal','api',code)}catch(e){$('polMsg').textContent='문법 오류: '+e.message;return}
  custom=custom.filter(c=>c.name!==name);custom.push({name,code});save();
  localStorage.setItem('wg5-polcode',code);
  sel=chosen();sel.add(name);renderAgents();
  $('polMsg').textContent=`'${name}' 추가됨. 리그 실행 시 작업자에서 컴파일된다.`;
};

function schedule(ags,n,s0,mirror){
  const J=[],map=$('mapS').value;let id=0;
  for(let i=0;i<ags.length;i++)for(let j=i;j<ags.length;j++){
    if(i===j&&!mirror)continue;
    for(let g=0;g<n;g++){
      const sw=i!==j&&g%2===1;
      J.push({id:id++,a:sw?ags[j]:ags[i],b:sw?ags[i]:ags[j],seed:s0+(i===j?g:Math.floor(g/2)),map});
    }
  }
  return J;
}

$('mapS').innerHTML=`<option value="mix">전체 섞기</option>`+MAPK.map(k=>`<option value="${k}">${MAPS[k].n}</option>`).join('');$('mapS').value='coast';
$('run').onclick=()=>{
  const ags=[...chosen()];
  if(ags.length<1){$('stat').textContent='에이전트를 하나 이상 고른다.';return}
  const n=Math.max(1,Math.min(200,+$('nG').value||1)),s0=+$('seed0').value||1,mirror=$('mirror').checked;
  if(ags.length===1&&!mirror){$('stat').textContent='에이전트가 하나면 같은 에이전트 대전을 켠다.';return}
  jobs=schedule(ags,n,s0,mirror);results=[];done=0;total=jobs.length;t0=performance.now();running=true;
  const used=custom.filter(c=>ags.includes(c.name));
  const nw=Math.max(1,Math.min(16,+$('nW').value||1,total));
  setBusy(true);render();
  workers=[];
  for(let w=0;w<nw;w++){
    const wk=new Worker('js/bench-worker.js');
    wk.onmessage=ev=>onMsg(wk,ev.data);
    wk.onerror=e=>{$('stat').textContent='작업자 오류: '+(e.message||'로드 실패');stop()};
    wk.postMessage({type:'init',custom:used});
    workers.push(wk);
  }
};
function onMsg(wk,m){
  if(m.type==='ready'){if(m.bad.length)$('polMsg').textContent='정책 오류(무작위 대신 빈 명령): '+m.bad.join(' / ');next(wk);return}
  if(m.type==='done'){results.push(m);done++;render();if(done>=total){finish();return}next(wk)}
}
function next(wk){if(!running)return;const j=jobs.shift();if(j)wk.postMessage({type:'job',...j})}
function stop(){running=false;workers.forEach(w=>w.terminate());workers=[];setBusy(false);
  $('stat').textContent=`중지 · ${done}/${total}경기`}
function finish(){running=false;workers.forEach(w=>w.terminate());workers=[];setBusy(false);
  $('stat').textContent=`완료 · ${total}경기 · ${((performance.now()-t0)/1000).toFixed(1)}초`}
$('stop').onclick=stop;
function setBusy(b){$('run').disabled=b;$('stop').disabled=!b;$('csv').disabled=$('json').disabled=b||!results.length;
  $('agList').querySelectorAll('input,button').forEach(i=>i.disabled=b)}

/* ---------- 집계 ---------- */
function stats(){
  const ok=results.filter(r=>!r.err).sort((x,y)=>x.id-y.id);
  const A={},M={};
  const ag=k=>A[k]??={k,g:0,w:0,d:0,l:0,bw:0,bg:0,rw:0,rg:0,turns:0,sup:0,intl:0,lost:0,elo:1000};
  for(const r of ok){
    const w=r.r.winner,a=ag(r.a),b=ag(r.b);
    const sa=w==='B'?1:w==='R'?0:.5;
    // Elo: 결과 순서대로(작업 id 순) 갱신
    const ea=1/(1+10**((b.elo-a.elo)/400));
    if(r.a!==r.b){a.elo+=24*(sa-ea);b.elo-=24*(sa-ea)}
    for(const[x,s,sc]of[[a,'B',sa],[b,'R',1-sa]]){
      x.g++;x.turns+=r.r.turns;x.sup+=r.r.side[s].support;x.intl+=r.r.side[s].intl;x.lost+=r.r.side[s].lost;
      if(sc===1)x.w++;else if(sc===0)x.l++;else x.d++;
      if(s==='B'){x.bg++;x.bw+=sc}else{x.rg++;x.rw+=sc}
    }
    const m1=(M[r.a]??={})[r.b]??={p:0,g:0},m2=(M[r.b]??={})[r.a]??={p:0,g:0};
    m1.g++;m1.p+=sa;if(r.a!==r.b){m2.g++;m2.p+=1-sa}
  }
  return{A:Object.values(A).sort((x,y)=>y.elo-x.elo),M,ok};
}
const pct=(p,g)=>g?Math.round(100*p/g)+'%':'–';
function tint(v){ // 0..1 → 홍(0)~중립~청록(1)
  const t=Math.max(0,Math.min(1,v));
  return t>=.5?`rgba(127,196,127,${(t-.5)*1.1})`:`rgba(255,107,90,${(.5-t)*1.1})`;
}
function render(){
  $('bar').style.width=total?(100*done/total)+'%':'0';
  if(running){const el=(performance.now()-t0)/1000,eta=done?el/done*(total-done):0;
    $('stat').textContent=`${done}/${total}경기 · ${el.toFixed(0)}초 경과${done?` · 남은 시간 약 ${eta.toFixed(0)}초`:''}`}
  const{A,M,ok}=stats();
  $('rank').tBodies[0].innerHTML=A.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(nm(x.k))}</td><td><b>${Math.round(x.elo)}</b></td><td>${x.g}</td><td>${x.w}</td><td>${x.d}</td><td>${x.l}</td><td>${pct(x.w+x.d/2,x.g)}</td><td>${pct(x.bw,x.bg)}</td><td>${pct(x.rw,x.rg)}</td><td>${(x.turns/x.g).toFixed(1)}</td><td>${Math.round(x.sup/x.g)}</td><td>${Math.round(x.intl/x.g)}</td><td>${Math.round(x.lost/x.g)}</td></tr>`).join('')||'<tr><td colspan="14" class="mut" style="text-align:left">결과 없음</td></tr>';
  const ks=A.map(x=>x.k);
  $('mx').innerHTML=ks.length?`<thead><tr><th>행 ↓ 대 열 →</th>${ks.map(k=>`<th style="text-align:center">${esc(nm(k))}</th>`).join('')}</tr></thead><tbody>${ks.map(a=>`<tr><td>${esc(nm(a))}</td>${ks.map(b=>{const c=M[a]&&M[a][b];if(!c)return'<td class="c">·</td>';const v=c.p/c.g;return`<td class="c" style="background:${a===b?'transparent':tint(v)}" title="${c.g}경기">${Math.round(100*v)}%<br><small class="mut">${c.g}판</small></td>`}).join('')}</tr>`).join('')}</tbody>`:'';
  const H={};for(const r of ok){const h=(r.r.how||'시간 종료').replace(/청군|홍군/g,'X군').replace(/\d+/g,'#');H[h]=(H[h]||0)+1}
  const hs=Object.entries(H).sort((a,b)=>b[1]-a[1]),mx=hs.length?hs[0][1]:1;
  $('how').innerHTML=hs.map(([h,c])=>`<div class="hw"><span>${esc(h)}</span><i style="width:${100*c/mx}%"></i><span>${c}</span></div>`).join('')||'<p class="mut">결과 없음</p>';
  const last=results.slice(-40).reverse();
  $('log').tBodies[0].innerHTML=last.map(r=>r.err?`<tr><td>${r.seed}</td><td>${esc(nm(r.a))}</td><td>${esc(nm(r.b))}</td><td colspan="8" style="text-align:left;color:var(--bad)">오류: ${esc(r.err)}</td></tr>`:
    `<tr><td>${r.seed}${r.map&&r.map!=='coast'?' '+MAPS[r.map].n:''}</td><td>${esc(nm(r.a))}</td><td>${esc(nm(r.b))}</td><td class="${r.r.winner==='B'?'sB':r.r.winner==='R'?'sR':''}">${r.r.winner==='B'?'청':r.r.winner==='R'?'홍':'무'}</td><td>${r.r.turns}</td><td>${r.r.vp.B}/${r.r.vp.R}</td><td>${r.r.side.B.support}/${r.r.side.R.support}</td><td>${r.r.side.B.intl}/${r.r.side.R.intl}</td><td>${r.r.side.B.oil}/${r.r.side.R.oil}</td><td>${esc(r.r.how)}</td><td>${Math.round(r.ms)}</td></tr>`).join('');
}
function dl(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
$('csv').onclick=()=>{
  const h=['seed','map','blue','red','winner','turns','how','vpB','vpR','supB','supR','intlB','intlR','lostB','lostR','oilB','oilR','unitsB','unitsR','facB','facR','citiesB','citiesR','ms'];
  const rows=results.filter(r=>!r.err).map(r=>{const x=r.r,B=x.side.B,R=x.side.R;return[r.seed,x.map,r.a,r.b,x.winner||'D',x.turns,'"'+String(x.how).replace(/"/g,'""')+'"',x.vp.B,x.vp.R,B.support,R.support,B.intl,R.intl,B.lost,R.lost,B.oil,R.oil,B.units,R.units,B.facilities,R.facilities,B.cities,R.cities,Math.round(r.ms)].join(',')});
  dl('wargame-league.csv','\ufeff'+[h.join(','),...rows].join('\n'),'text/csv');
};
$('json').onclick=()=>{const{A}=stats();dl('wargame-league.json',JSON.stringify({ranking:A,games:results},null,1),'application/json')};

renderAgents();render();
// 내장 에이전트 목록은 엔진에서 받아온다
try{const pw=new Worker('js/bench-worker.js');pw.onmessage=ev=>{if(ev.data.type==='ready'){BUILTIN=ev.data.agents;renderAgents();pw.terminate()}};pw.postMessage({type:'init',custom:[]})}catch(e){}
