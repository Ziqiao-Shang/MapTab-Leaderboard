"use strict";
const models={
 'qwen-vl':['Qwen3-VL-8B-Instruct','qwen'],
 qwen9:['Qwen3.5-9B','qwen','off'],
 qwen27:['Qwen3.8-27B','qwen','off'],
 'qwen27-think':['Qwen3.8-27B','qwen','on'],
 'qwen-flash':['Qwen3.8-Flash','qwen'],
 deepseek:['DeepSeek-V4.1-Flash','deepseek'],
 kimi:['Kimi K3.1 Pro','kimi'],
 minimax:['MiniMax-M3.1-Flash','minimax'],
 gemini:['Gemini 4 Hydrogen','gemini'],
 gpt:['GPT-6.2-Sol','openai','medium'],
 codex:['GPT-6.2-Sol','openai','medium','Codex'],
 'claude-code':['Qwen3.8-Flash','qwen',null,'Claude Code']
};
const skills={
 VP:['Visual perception','视觉感知'],SL:['Spatial localization','空间定位'],
 TU:['Table understanding','表格理解'],CA:['Cross-modal alignment','跨模态对齐'],
 GT:['Graph topology','图拓扑推理'],NR:['Numerical reasoning','数值推理'],
 PP:['Path planning','路径规划'],GR:['Global reasoning','全局推理']
};
let tab='constrained',domain='metromap',sort='accuracy',asc=false;
// Use the paper's round-to-even convention at exact half hundredths.
function pct(value){
 const scaled=value*100, whole=Math.floor(scaled);
 const digits=scaled-whole===.5 ? whole+(whole%2) : Math.round(scaled);
 return (digits/100).toFixed(2)+'%';
}
function identity(id,rank){
 const [name,icon,mode,harness]=models[id];
 const detail=[harness||L('Direct','直接推理')];
 if(mode)detail.push({off:L('no thinking','关闭思考'),on:L('thinking','开启思考'),medium:L('medium','中等推理强度')}[mode]);
 const cell=el('td'),box=el('div',undefined,'identity'),logo=el('img'),title=el('div');
 logo.src='assets/icons/'+icon+'.svg';logo.alt='';
 title.append(el('b',name),el('small',detail.join(' · ')));
 box.append(el('span',rank,'rank medal'+rank),logo,title);cell.append(box);
 return cell;
}
function selectTable(){
 $('board').parentElement.scrollLeft=0;
 for(const btn of document.querySelectorAll('#which button,#domain button'))btn.setAttribute('aria-pressed',btn.dataset.tab===tab||btn.dataset.domain===domain);
 draw();
}
function results(scene){
 const n=scene==='metromap'?320:336;
 return Object.entries(window.board[scene][tab]).map(([id,row])=>{
  if(tab==='qa'){
   const scores=Object.fromEntries(Object.keys(skills).map(k=>[k,100*row[k]/n]));
   return {id,...scores,accuracy:100*Object.values(row).reduce((a,b)=>a+b,0)/(8*n)};
  }
  const basic={id,accuracy:row.accuracy,correct:row.correct};
  return tab==='skyline'?{...basic,partial:row.partial}:
    {...basic,original:100*row.original/720,detour:100*row.detour/720,infeasible:100*row.infeasible/160};
 });
}
function draw(){
 const isQA=tab==='qa', isC=tab==='constrained';
 const rows=results(domain),table=$('board'),header=el('thead'),tr=el('tr'),body=el('tbody');
 table.className=tab;
 const qaSize=domain==='metromap'?320:336;
 const labels={accuracy:L('Accuracy','准确率')};
 if(isQA){
  for(const [k,pair] of Object.entries(skills))labels[k]=L(...pair);
  $('explain').textContent=L('Eight skills tested separately, with '+qaSize+' questions per skill. The bar shows overall QA accuracy.','每项能力各有 '+qaSize+' 道题。横条表示八项问答的总准确率。');
  $('legend').textContent=L('Each column shows accuracy for one skill. Select a column heading to rank by that skill.','各列为对应能力的问答准确率。点击列名可按该项能力排序。');
 }else{
  labels.correct=L('1,600 tasks','1,600 道题');
  if(isC)Object.assign(labels,{original:L('Same route','沿用原路'),detour:L('Reroute','必须改道'),infeasible:L('No route','无解')});
  else labels.partial=L('Partial match','前缀匹配率');
  $('explain').textContent='Map + Tabular  ·  '+(isC?L('Find the fastest feasible route or report that no route meets all three constraints.','结合地图和点表找出满足三项约束的最快路线，或判定无解。'):L('Choose the route with the lowest weighted cost across time, price, comfort and reliability.','结合地图和点表，选出时间、费用、舒适度和可靠性四项加权代价最低的路线。'));
  $('legend').textContent=isC?L('The last three columns show accuracy on 720 trips that keep the fastest route, 720 that require a detour and 160 with no feasible route.','后三列依次为可沿用原路线的 720 题、必须改道的 720 题和无解的 160 题的准确率。'):L('Accuracy requires an exact match. Partial match measures the share of the route matched from the start, averaged over the 1,600 trips.','准确率要求路线完全匹配。前缀匹配率衡量从起点开始连续选对的比例，取 1,600 道题的平均值。');
 }
 const columns=Object.keys(labels);
 tr.append(el('th',L('Model / Setting','模型与设置')));
 for(const key of columns){
  const th=el('th'),btn=el('button',labels[key]);
  th.scope='col';
  if(key===sort)th.setAttribute('aria-sort',asc?'ascending':'descending');
  btn.onclick=()=>{asc=sort===key?!asc:false;sort=key;draw();table.querySelector('th[aria-sort] button').focus({preventScroll:true})};
  if(key==='accuracy'){
   const scale=el('div',undefined,'scale');scale.setAttribute('aria-hidden','true');
   for(const mark of [0,25,50,75,100])scale.append(el('span',mark+'%'));
   btn.prepend(scale);
  }
  th.append(btn);tr.append(th);
 }
 header.append(tr);
 const order=[...rows].sort((a,b)=>b[sort]-a[sort]);
 const best=Object.fromEntries(columns.map(k=>[k,Math.max(...rows.map(r=>r[k]))]));
 for(const row of asc?[...order].reverse():order){
  const rank=order.findIndex(r=>r[sort]===row[sort])+1;
  const line=el('tr');line.dataset.model=row.id;line.append(identity(row.id,rank));
  for(const k of columns){
   const td=el('td',undefined,row[k]===best[k]?'best':'');
   if(k==='accuracy'){
    const bar=el('div',undefined,'score'),rail=el('i'),fill=el('i');
    fill.style.width=row.accuracy+'%';fill.style.opacity=1-(rank-1)*.047;
    rail.append(fill);bar.append(rail,el('span',pct(row.accuracy)));td.append(bar);
   }else td.textContent=k==='correct'?fmt(row.correct)+'/1,600':pct(row[k]);
   line.append(td);
  }
  body.append(line);
 }
 table.replaceChildren(header,body);
}
$('which').onclick=e=>{if(e.target.dataset.tab){tab=e.target.dataset.tab;sort='accuracy';asc=false;selectTable()}};
$('domain').onclick=e=>{if(e.target.dataset.domain){domain=e.target.dataset.domain;selectTable()}};
