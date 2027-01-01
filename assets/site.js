"use strict";
const $=s=>document.getElementById(s), el=(name,txt,cls)=>{
 const v=document.createElement(name);
 if(txt!==undefined)v.textContent=txt;
 if(cls)v.className=cls;
 return v;
};
const bool=(name)=>{try{return localStorage.getItem(name)==='1'}catch{return false}};
const save=(name,v)=>{try{localStorage.setItem(name,v?'1':'0')}catch{}};
let zh=new URLSearchParams(location.search).has('lang')?new URLSearchParams(location.search).get('lang')==='zh':bool('maptab-zh'), dark=bool('maptab-dark');
const L=(a,b)=>zh?b:a, fmt=n=>n.toLocaleString("en-US");
const mapUrl=(n,small=true)=>'assets/maps/'+n+(small?'s':'')+'.webp';
const localStudio=location.pathname.startsWith('/benchmark/')&&['localhost','127.0.0.1','[::1]'].includes(location.hostname);
const ports=[localStudio?location.port||'7860':'7860','7861','8080','8888'];let ix=0;
function updateCommand(){
 const port=ports[ix];
 $('cmd').textContent='python run_ui.py --port '+port;
 $('studio').href=localStudio&&ix===0?'/':'http://127.0.0.1:'+port+'/';
 if(localStudio)document.querySelector('.engine').href='/';
}
updateCommand();
$('port').onclick=()=>{ix=(ix+1)%ports.length;updateCommand()};
async function copy(id,btn){
 const text=$(id).textContent;
 try{await navigator.clipboard.writeText(text)}
 catch{const v=el('textarea');v.value=text;document.body.append(v);v.select();let ok=false;try{ok=document.execCommand('copy')}catch{}v.remove();if(!ok){window.prompt(L('Copy','复制'),text);return}}
 const old=$(btn).innerHTML;$(btn).disabled=true;$(btn).textContent='✓';setTimeout(()=>{$(btn).innerHTML=old;$(btn).disabled=false},1300)
}
$('copy').onclick=()=>copy('cmd','copy');$('copyRef').onclick=()=>copy('cite','copyRef');
$('menu').onclick=()=>$('menu').setAttribute('aria-expanded',$('links').classList.toggle('show'));
$('links').onclick=()=>{$('links').classList.remove('show');$('menu').setAttribute('aria-expanded',false)};
const labels={'qwen-vl':'Qwen3-VL-8B-Instruct',qwen9:'Qwen3.5-9B',qwen27:'Qwen3.8-27B (no thinking)','qwen27-think':'Qwen3.8-27B (thinking)','qwen-flash':'Qwen3.8-Flash',deepseek:'DeepSeek-V4.1-Flash',kimi:'Kimi K3.1 Pro',minimax:'MiniMax-M3.1-Flash',gemini:'Gemini 4 Hydrogen',gpt:'GPT-6.2-Sol (medium)',codex:'Codex','claude-code':'Claude Code'};
let tab='T1',domain='metromap',sort='',asc=false;
function selectTable(){
 for(const btn of document.querySelectorAll('.switch button'))btn.setAttribute('aria-pressed',btn.dataset.tab===tab||btn.dataset.domain===domain);
 const metrics=[...new Set(window.board[tab].map(a=>a[2]))];
 const sel=$('metric');const selected=sel.value;
 sel.replaceChildren(...metrics.map(key=>new Option(key.replaceAll('_',' '),key)));
 if(metrics.includes(selected))sel.value=selected;
 sel.hidden=metrics.length<=1||tab==='T4';
 draw();
}
function draw(){
 const metric=$('metric').value, values=new Map(), heads=new Set();
 const txt={
 T1:L('Every setting includes a vertex table. Compare the map, edge table and combined inputs.','三组都提供点表，分别补充地图、边表，或两者一起提供。'),
 T3:L('Each column covers 720 trips. SP minimizes steps and C minimizes time under constraints. M is the map and V is the vertex table.','每列 720 道题。SP 求最少步数，C 求约束下的最短用时。M 表示地图，V 表示点表。'),
 T2:L('Accuracy by skill. Hover over a heading for the full skill name.','分能力统计正确率。将鼠标悬停在表头可查看全称。'),
 T4:L('Full is the share passing every check. First shows the average step of the first recorded error.','Full 是整份核验通过率。First 是首次出错的平均步数，单位为步。'),
 A3:L('SP uses the fewest segments. Skyline minimizes weighted cost.','SP 比较路段数量，Skyline 比较四项指标的加权代价。'),
 A4:L('200 matched tasks per domain at five square image sizes.','每个场景的同一批 200 道题分别使用五种正方形图像。')};
 $('explain').textContent=txt[tab];
 for(let [model,col,m,num,n,total] of window.board[tab]){
  if(tab==='A3'){if(!model.startsWith(domain+'/'))continue;model=model.split('/')[1]}
  else{if(col.split('/')[0]!==domain)continue;col=col.split('/')[1]}
  if(tab==='T4')col=m;else if(metric!==m)continue;
  if(!values.has(model))values.set(model,new Map());
  values.get(model).set(col,{num,n,total});heads.add(col);
 }
 const names={...Object.fromEntries(['SP-M','SP-MV','C-MV'].flatMap(k=>[['Same '+k,L('Same · ','原路 · ')+k],['Change '+k,L('Detour · ','改道 · ')+k]])),image:L('Map','地图'),table:L('Edges','边表'),both:L('Both','两者'),Verified_Success:'Full',Mean_First_Error_Step:'First'};
 const long={VP:L('Visual perception','视觉感知'),SL:L('Spatial localization','空间定位'),TU:L('Table understanding','表格理解'),CA:L('Cross-modal alignment','图文对齐'),GT:L('Graph topology','图拓扑推理'),NR:L('Numerical reasoning','数值推理'),PP:L('Path planning','路径规划'),GR:L('Global reasoning','全局推理')};
 const head=c=>tab==='A4'?c+' px':tab==='A3'?(c.startsWith('sp/')?'SP':'Skyline')+' · '+names[c.split('/')[1]]:names[c]||c;
 const table=$('board'),tr=el('tr'),list=[...heads];
 if(tab==='A4')list.sort((a,b)=>Number(a)-Number(b));
 if(!heads.has(sort))sort=tab==='T3'?'Change C-MV':heads.has('image')?'image':list[0];
 tr.append(el('th',L('Model or harness','模型或框架')));
 const best={};
 for(const c of list){const th=el('th'),btn=el('button',head(c)+(sort===c?(asc?' ↑':' ↓'):''));
  if(long[c])btn.title=long[c];
  if(c===sort)th.setAttribute('aria-sort',asc?'ascending':'descending');
  btn.onclick=()=>{asc=sort===c?!asc:false;sort=c;draw()};th.append(btn);tr.append(th);
  best[c]=Math.max(...[...values.values()].map(v=>v.get(c)?.num??-1));
 }
 const body=el('tbody'),header=el('thead');header.append(tr);table.replaceChildren(header,body);
 for(const [id,r] of [...values].sort((a,b)=>{let x=a[1].get(sort)?.num,y=b[1].get(sort)?.num;return x==null?(y==null?0:1):y==null?-1:(x-y)*(asc?1:-1)})){
  const line=el('tr');line.append(el('td',labels[id]||id));
  for(const c of list){const td=el('td'),z=r.get(c);
   if(!z)td.textContent='—';
   else if(z.num===null)td.append(el('small',z.n===z.total?'—':fmt(z.n)+' / '+fmt(z.total)));
   else{const step=c==='Mean_First_Error_Step',s=el('span',z.num.toFixed(2)+(step||metric==='Rubric_Score'?'':'%'),!step&&z.num===best[c]?'best':'');
    s.style.setProperty('--pct',(step?0:Math.max(0,Math.min(100,z.num)))+'%');td.append(s)}
   line.append(td)
  }body.append(line)
 }
}
$('which').onclick=e=>{if(e.target.dataset.tab){tab=e.target.dataset.tab;sort='';asc=false;selectTable()}};
$('domain').onclick=e=>{if(e.target.dataset.domain){domain=e.target.dataset.domain;selectTable()}};
$('metric').onchange=draw;
let index=[],page=0;const pageSize=6;
const kind=k=>({C:L('Constrained','约束规划'),Q:L('QA','问答'),S:L('Skyline','多目标规划')})[k];
const area=i=>window.catalog.maps[i][0]==='metromap'?'MetroMap':'TravelMap';
function load(){
 const tag=el('script');tag.src='assets/tasks.js';tag.onload=()=>filter();
 tag.onerror=()=>{$('found').textContent=L('Task index unavailable. Reload to try again.','题库加载失败，请刷新重试。')};
 document.head.append(tag)
}
function filter(){
 if(!window.catalog)return;
 let s=$('text').value.trim().toLowerCase(),region=$('region').value,task=$('task').value;
 if(s==='新疆')s='xinjiang';
 let groups=new Map();
 for(let row of window.catalog.rows){let [i,k,q,name]=row,[r,key]=window.catalog.maps[i];
  if((task&&task!==k)||(region&&r!==region)||(s&&!(key+' '+key.replaceAll('_',' ')+' '+q+' '+name).toLowerCase().includes(s)))continue;
  const group=k+r;if(!groups.has(group))groups.set(group,[]);groups.get(group).push(row)
 }
 index=[];const sets=[...groups.values()];const max=Math.max(...sets.map(a=>a.length));
 for(let n=0;n<max;n++)for(let a of sets)if(a[n])index.push(a[n]);
 page=0;cards();
}
function cards(){
 const total=Math.ceil(index.length/pageSize);
 $('cards').replaceChildren();$('prev').disabled=page===0;$('next').disabled=page>=total-1;
 $('found').textContent=fmt(index.length)+L(' tasks',' 道题');$('page').textContent=(total?page+1:0)+' / '+fmt(total);
 for(let row of index.slice(page*pageSize,(page+1)*pageSize)){let [i,k,,name]=row;
  const tile=el('button'),img=el('img');img.loading='lazy';img.src=mapUrl(i);img.alt='';
  tile.append(img,el('small',area(i)+'　/　'+kind(k)),el('b',name),el('span',window.catalog.maps[i][1].replaceAll('_',' ')+'　↗'));
  tile.onclick=()=>detail(row);$('cards').append(tile)
 }
}
function detail(row){
 const [i,k,q,name,value,point,edge]=row,box=$('inside'),map=el('img'),a=el('a');
 box.replaceChildren(el('small',area(i)+'　/　'+kind(k)),el('h3',name));
 map.src=mapUrl(i,false);map.alt=window.catalog.maps[i][1];a.href=map.src;a.target='_blank';a.rel='noopener';a.append(map);box.append(a);
 if(k==='C')box.append(el('p',L('Budget ≤ ','预算上限为 ')+value+L('. Every location must be open and have comfort above 0.40.','。沿途各点必须开放，舒适度严格大于 0.40。')));
 if(k==='S')box.append(el('p',L('Weights for time, price, comfort and reliability · ','时间、价格、舒适度、可靠性权重 · ')+value.join(' / ')));
 box.append(el('small',L('Question ID and local preview command','题号及本地预览命令')),el('code',q));
 const split={C:'planning',S:'weighted',Q:'qa'}[k];
 const example='python -m maptab_c preview --split '+split+' --domain '+window.catalog.maps[i][0]+' --id '+q;
 box.append(el('code',example));
 const download=el('a',L('Open Parquet data ↗','打开 Parquet 数据 ↗'),'pill');download.href='https://huggingface.co/datasets/szq-nju/MapTab-C/tree/main/data/'+split;box.append(download);
 $('detail').showModal();$('detail').scrollTop=0;
}
$('close').onclick=()=>$('detail').close();
$('text').oninput=filter;$('task').onchange=$('region').onchange=filter;
function search(s='',kind=''){$('text').value=s;$('task').value=kind;$('region').value='';filter()}
$('clear').onclick=()=>search();
for(const a of document.querySelectorAll('[data-mode]'))a.onclick=()=>search('',a.dataset.mode);
for(const [id,delta] of [['next',1],['prev',-1]])$(id).onclick=()=>{page+=delta;cards();$('tasks').scrollIntoView()};
function language(){
 document.documentElement.lang=zh?'zh':'en';$('lang').textContent=zh?'EN':'中';
 for(let a of document.querySelectorAll('[data-z]')){if(!a.dataset.en)a.dataset.en=a.textContent;a.textContent=zh?a.dataset.z:a.dataset.en}
 for(let a of document.querySelectorAll('[data-aria]')){if(!a.dataset.eng)a.dataset.eng=a.ariaLabel;a.setAttribute('aria-label',zh?a.dataset.aria:a.dataset.eng)}
 $('text').placeholder=L('Map, place or question','地图名、地点或题目');
 for(const id of ['text'])$(id).setAttribute('aria-label',$(id).placeholder);
 choose($("demo").dataset.route);selectTable();if(window.catalog)cards()
}
function theme(){document.documentElement.classList.toggle('dark',dark);$('theme').setAttribute('aria-pressed',dark)}
$('theme').onclick=()=>{dark=!dark;save('maptab-dark',dark);theme()};
$('lang').onclick=()=>{zh=!zh;save('maptab-zh',zh);language()};
function choose(key){
 $('demo').dataset.route=key;
 for (const b of document.querySelectorAll('[data-path]')) b.setAttribute('aria-pressed',String(b.dataset.path===key));
 const data={A:[254,401,L("Exceeds the budget by 1.","超出预算 1。")],B:[285,400,L("All stops meet the constraints.","沿途各点均满足约束。")],C:[261,223,L("A stop is closed. Comfort falls to 0.22.","途经关闭地点，最低舒适度为 0.22。")]};
 const [time,cost,why]=data[key];
 $('outcome').replaceChildren(el('b',L('Time ','用时 ')+time),el('b',L('Cost ','费用 ')+cost),el('span',why));
}
for(const b of document.querySelectorAll('[data-path]')) b.onclick=()=>choose(b.dataset.path);
theme();language();load();
