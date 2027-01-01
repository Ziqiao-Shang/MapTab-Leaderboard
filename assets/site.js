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
 $('cmd2').textContent=$('cmd').textContent='python run_ui.py --port '+port;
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
$('copy').onclick=()=>copy('cmd','copy');
$('menu').onclick=()=>$('menu').setAttribute('aria-expanded',$('links').classList.toggle('show'));
$('links').onclick=()=>{$('links').classList.remove('show');$('menu').setAttribute('aria-expanded',false)};

let index=[],page=0;const pageSize=12;
const kind=k=>({C:L('Constrained','约束规划'),Q:L('QA','问答'),S:L('Skyline','加权规划'),
 P:L('Shortest · Skyline control','最短路径 · 加权规划对照'),
 M:L('Shortest · Map only','最短路径 · 仅地图'),
 V:L('Shortest · Map + table','最短路径 · 地图和点表'),
 T:L('Fastest · No constraints','无约束最快路线')})[k];
const area=i=>window.catalog.maps[i][0]==='metromap'?'MetroMap':'TravelMap';
function load(){
 const tag=el('script');tag.src='assets/tasks.js?v=3';tag.onload=()=>{setupMap();filter()};
 tag.onerror=()=>{$('found').textContent=L('Task index unavailable. Reload to try again.','题库加载失败，请刷新重试。')};
 document.head.append(tag)
}
function filter(){
 if(!window.catalog)return;
 let s=$('text').value.trim().toLowerCase(),region=$('region').value,task=$('task').value;
 if(s==='新疆')s='xinjiang';
 let groups=new Map();
 for(let row of window.catalog.rows){let [i,k,q,name]=row,[r,key]=window.catalog.maps[i];
  if(filterCountry&&(filterCountry==='other'?!outsideTopFive(r,byMap[i]):byMap[i]!==filterCountry))continue;
  if((task&&task!==k)||(region&&r!==region)||(s&&!(key+' '+key.replaceAll('_',' ')+' '+q+' '+name).toLowerCase().includes(s)))continue;
  const group=k+r;if(!groups.has(group))groups.set(group,[]);groups.get(group).push(row)
 }
 // Alternate scenes and spread each task type over different maps.
 const order='CSQPMVT';
 const sets=[...groups.values()].sort((a,b)=>order.indexOf(a[0][1])-order.indexOf(b[0][1]));
 const seen=new Set();
 for(const a of sets){
  const start=a.findIndex(r=>!seen.has(r[0]));
  if(start>0)a.push(...a.splice(0,start));
  seen.add(a[0][0]);
 }
 index=[];const max=Math.max(0,...sets.map(a=>a.length));
 for(let n=0;n<max;n++)for(let a of sets)if(a[n])index.push(a[n]);
 page=0;cards();
}
function cards(){
 const total=Math.ceil(index.length/pageSize);
 $('cards').replaceChildren();$('prev').disabled=page===0;$('next').disabled=page>=total-1;
 $('found').textContent=(filterCountry?countryName(filterCountry)+' · ':'')+fmt(index.length)+L(' tasks',' 道题');$('page').textContent='/ '+fmt(total);
 $('jump').max=Math.max(1,total);$('jump').value=page+1;$('jump').disabled=!total;
 document.querySelector('.pages').hidden=!total;
 for(let row of index.slice(page*pageSize,(page+1)*pageSize)){let [i,k,,name]=row;
  const tile=el('button'),img=el('img');img.loading='lazy';img.src=mapUrl(i);img.alt='';
  tile.append(img,el('small',area(i)+'　/　'+kind(k)+(k==='Q'?' '+row[2].slice(-3).toUpperCase():'')),el('b',name),el('span',window.catalog.maps[i][1].replaceAll('_',' ')+'　↗'));
  tile.onclick=()=>detail(row);$('cards').append(tile)
 }
}
$('jump').onchange=()=>{
 page=Math.min(Number($('jump').max),Math.max(1,Math.floor(Number($('jump').value)||1)))-1;
 cards();$('tasks').scrollIntoView();
};
$('jump').onkeydown=e=>{if(e.key==='Enter')e.currentTarget.blur()};
window.sampleTables={};
const pendingTables=new Map();
function readTables(i){
 if(window.sampleTables[i])return Promise.resolve(window.sampleTables[i]);
 if(!pendingTables.has(i))pendingTables.set(i,new Promise((resolve,reject)=>{
  const tag=el('script');tag.src='assets/samples/'+i+'.js?v=3';
  tag.onload=()=>{tag.remove();pendingTables.delete(i);resolve(window.sampleTables[i])};
  tag.onerror=()=>{tag.remove();pendingTables.delete(i);reject(new Error('unavailable'))};
  document.head.append(tag);
 }));
 return pendingTables.get(i);
}
function inputTable(label,rows){
 const group=el('details'),scroll=el('div',undefined,'gridTable'),table=el('table');
 group.open=true;
 group.append(el('summary',label+' · '+fmt(rows.length-1)+L(' rows',' 行')));
 scroll.tabIndex=0;
 for(const [n,row] of rows.entries()){
  const tr=el('tr');
  for(const col of row)tr.append(el(n?'td':'th',col));
  table.append(tr);
 }
 scroll.append(table);group.append(scroll);return group;
}
function detail(row){
 const [i,k,q,name,value,point,edge,showMap]=row,box=$('inside');
 const [domain,key]=window.catalog.maps[i];
 const split=({C:'planning',S:'weighted',Q:'qa',P:'weighted'})[k]||'paired';
 const meta=[area(i),kind(k),...(k==='Q'?[q.slice(-3).toUpperCase()]:[]),key.replaceAll('_',' ')];
 box.replaceChildren(el('small',meta.join('　/　')),el('h3',name));
 if(k==='C')box.append(el('p',L('Budget ≤ ','预算上限为 ')+value+L('. Every location must be open and have comfort above 0.40.','。沿途各点必须开放，舒适度严格大于 0.40。')));
 if(k==='S')box.append(el('p',L('Weights for time, price, comfort and reliability · ','时间、价格、舒适度、可靠性权重 · ')+value.join(' / ')));
 if(k==='V')box.append(el('p',L('This control includes the location table. Only the number of steps counts.','这道对照题同时给出点表，选路只看步数。')));
 if(k==='T')box.append(el('p',L('Minimize time, including delays. Ignore cost, comfort and opening status.','计入沿途延时，求用时最短的路线。费用、舒适度与开放状态均不限制选路。')));
 if(showMap){
  const map=el('img'),a=el('a');
  map.src=mapUrl(i,false);map.alt=key;a.href=map.src;a.target='_blank';a.rel='noopener';a.append(map);box.append(a);
 }
 if(point>=0||edge>=0){
  const slot=el('div',L('Loading tables…','正在加载表格…'));box.append(slot);
  readTables(i).then(tables=>{
   if(!slot.isConnected)return;
   slot.replaceChildren();
   if(point>=0)slot.append(inputTable(L('Location attributes','地点属性表'),tables[point]));
   if(edge>=0)slot.append(inputTable(L('Direct connections','直接连接关系表'),tables[edge]));
  }).catch(()=>{slot.textContent=L('Could not load these tables. Reopen the question to retry.','表格加载失败，请重新打开题目。')});
 }
 box.append(el('small',L('Question ID and preview command','题号及本地预览命令')),el('code',q));
 const example='python -m maptab_c preview --split '+split+' --domain '+domain+' --id '+q;
 box.append(el('code',example));
 const download=el('a',L('Open Parquet data ↗','打开 Parquet 数据 ↗'),'pill');download.href='https://huggingface.co/datasets/szq-nju/MapTab-C/tree/main/data/'+split;box.append(download);
 $('detail').showModal();$('detail').scrollTop=0;
}
$('close').onclick=()=>$('detail').close();
$('text').oninput=filter;$('task').onchange=$('region').onchange=filter;
function search(s='',kind=''){filterCountry='';$('text').value=s;$('task').value=kind;$('region').value='';filter()}
$('clear').onclick=()=>search();
for(const a of document.querySelectorAll('[data-mode]'))a.onclick=()=>search('',a.dataset.mode);
for(const [id,delta] of [['next',1],['prev',-1]])$(id).onclick=()=>{page+=delta;cards();$('tasks').scrollIntoView()};
function language(){
 document.documentElement.lang=zh?'zh':'en';$('lang').textContent=zh?'EN':'中';
 for(let a of document.querySelectorAll('[data-z]')){if(!a.dataset.en)a.dataset.en=a.textContent;a.textContent=zh?a.dataset.z:a.dataset.en}
 for(let a of document.querySelectorAll('[data-aria]')){if(!a.dataset.eng)a.dataset.eng=a.ariaLabel;a.setAttribute('aria-label',zh?a.dataset.aria:a.dataset.eng)}
 for(const group of document.querySelectorAll('#task optgroup')){
  group.dataset.english??=group.label;
  group.label=L(group.dataset.english,group.dataset.group);
 }
 $('text').placeholder=L('Map, place or question','地图名、地点或题目');
 for(const id of ['text'])$(id).setAttribute('aria-label',$(id).placeholder);
 $('q').placeholder=L('Search 24,448 tasks','搜索 24,448 道题');
 setMotion();soundLabel();selectTable();example();showCoverage();
 if(window.catalog)cards();
 if(tracksReady)captions();
}
function theme(){document.documentElement.classList.toggle('dark',dark);$('theme').setAttribute('aria-pressed',dark);renderGlobe()}
$('theme').onclick=()=>{dark=!dark;save('maptab-dark',dark);theme()};
$('lang').onclick=()=>{zh=!zh;save('maptab-zh',zh);language()};

document.addEventListener('DOMContentLoaded',()=>{theme();language();load()});
