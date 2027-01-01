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
let tab='constrained',domain='metromap',sort='accuracy',asc=false;
function selectTable(){
 for(const btn of document.querySelectorAll('.switch button'))btn.setAttribute('aria-pressed',btn.dataset.tab===tab||btn.dataset.domain===domain);
 draw();
}
function draw(){
 const rows=Object.entries(window.board[domain][tab]);
 const isQA=tab==='qa';
 const headings=isQA?{
  VP:L('Visual perception','视觉感知'),SL:L('Spatial localization','空间定位'),
  TU:L('Table understanding','表格理解'),CA:L('Cross-modal alignment','跨模态对齐'),
  GT:L('Graph topology','图拓扑推理'),NR:L('Numerical reasoning','数值推理'),
  PP:L('Path planning','路径规划'),GR:L('Global reasoning','全局推理')
 }:{accuracy:L('Route accuracy','路线准确率')};
 const columns=Object.keys(headings);
 if(!columns.includes(sort))sort=columns[0];
 const descriptions={
  constrained:L('Map + Tabular · Find the fastest route that meets all constraints, or report that none exists.','地图 + 点表 · 找出满足全部约束的最快路线，或判定无解。'),
  skyline:L('Map + Tabular · Find the route with the lowest weighted cost.','地图 + 点表 · 找出加权代价最低的路线。'),
  qa:L('Accuracy on each of the eight diagnostic skills.','分别统计八项能力的问答准确率。')
 };
 $('explain').textContent=descriptions[tab];
 const table=$('board'),header=el('thead'),tr=el('tr'),body=el('tbody');
 table.className=isQA?'skills':'routes';
 tr.append(el('th',L('Model or harness','模型或框架')));
 const best={};
 for(const c of columns){
  const th=el('th'),btn=el('button',headings[c]);
  th.scope='col';
  if(c===sort)th.setAttribute('aria-sort',asc?'ascending':'descending');
  btn.onclick=()=>{asc=sort===c?!asc:false;sort=c;draw()};
  th.append(btn);tr.append(th);
  best[c]=Math.max(...rows.map(([,row])=>row[c]));
 }
 header.append(tr);
 rows.sort(([,a],[,b])=>(a[sort]-b[sort])*(asc?1:-1));
 for(const [id,row] of rows){
  const line=el('tr');line.append(el('td',labels[id]||id));
  for(const c of columns){
   const td=el('td'),value=row[c];
   const score=el('span',value.toFixed(2)+'%',value===best[c]?'best':'');
   score.style.setProperty('--pct',value+'%');
   td.append(score);line.append(td);
  }
  body.append(line);
 }
 table.replaceChildren(header,body);
}
$('which').onclick=e=>{if(e.target.dataset.tab){tab=e.target.dataset.tab;sort='';asc=false;selectTable()}};
$('domain').onclick=e=>{if(e.target.dataset.domain){domain=e.target.dataset.domain;selectTable()}};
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
