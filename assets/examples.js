"use strict";
let exampleKind='C',budget=400,route='B',answer=null;
// TravelMap 0015, paper Figure 1. Time, cost, minimum comfort and weighted cost.
const choices={
 A:[254,401,.47,1.733],B:[285,400,.52,1.7816666666666667],C:[261,223,.22,1.3825]
};
function buttonChoice(container,label,selected,onClick){
 const b=el('button',label);
 b.setAttribute('aria-pressed',selected);
 b.onclick=()=>{const position=[...container.children].indexOf(b);onClick();example();container.children[position]?.focus({preventScroll:true})};
 container.append(b);return b;
}
function example(){
 const isC=exampleKind==='C',isQ=exampleKind==='Q';
 const limits=$('limits'),options=$('options'),result=$('outcome');
 limits.replaceChildren();options.replaceChildren();result.replaceChildren();
 for(const b of $('labTabs').children)b.setAttribute('aria-pressed',b.dataset.kind===exampleKind);
 const svg=$('network');
 svg.dataset.route=isQ?'Q':route;
 svg.dataset.task=exampleKind;
 $('mapHint').textContent=isQ?L('Count the highlighted links','数一数高亮的连接'):L('Select a route to trace it','点击路线查看走法');
 $('network').setAttribute('aria-label',isQ?L('Connections at Yuantong Hill','圆通山的相邻地点'):L('Three routes from Daguan Park to Guandu Old Town','大观公园与官渡古镇之间的三条候选路线'));
 if(isQ){
  $('prompt').textContent=L('Is Yuantong Hill a junction?','圆通山是不是岔路口？');
  $('clue').textContent=L('Count its direct neighbors. A junction connects to at least three other locations.','请数出圆通山直接相连的地点。至少连接三个不同地点就算岔路口。');
  limits.append(el('span',L('Direct neighbors','直接相连的地点数')));
  for(const n of [2,3,4])buttonChoice(limits,n,answer===n,()=>{answer=n});
  if(answer!==null){
   result.append(el('b',answer===3?L('Correct. It is a junction.','答对了，这里是岔路口。'):L('There are three direct neighbors.','这里有三个直接相连的地点。')),
     el('p',L('Xishan, Panjiawan and Nanqiang Market all connect to Yuantong Hill. A route through it adds 30 time units.','西山、潘家湾和南强集市都与圆通山相连。途经圆通山要额外计入 30 个时间单位。')));
  }else result.append(el('p',L('Select a number to check your answer.','选一个数字，核对你的答案。')));
  return;
 }
 $('prompt').textContent=isC?L('Which route is fastest within budget?','预算内哪条路线最快？'):L('Which route has the lowest weighted cost?','哪条路线的加权代价最低？');
 $('clue').textContent=isC?L('Travel from Daguan Park to Guandu Old Town via open stops with comfort above 0.40. The original budget is 400. Try changing it below.','从大观公园到官渡古镇，沿途各点须开放且舒适度高于 0.40。原题预算为 400，试试调整预算会怎样。'):L('In this example, time, cost, comfort and reliability each have 25% weight. A closed stop adds a penalty. It does not rule out the route.','本例中，用时、费用、舒适度和可靠性的权重各为 25%。经过关闭地点会增加代价，这条路线依然可以参与比较。');
 if(isC){
  limits.append(el('span',L('Budget','预算')));
  for(const n of [401,400,317])buttonChoice(limits,n+' · '+(n===401?L('Keep A','沿用 A'):n===400?L('Take B','改走 B'):L('No route','无解')),budget===n,()=>{budget=n;route=n===401?'A':n===400?'B':'none'});
 }
 const titles=[L('Route','路线'),L('Time','用时'),L('Cost','费用'),...(isC?[L('Min comfort','最低舒适度'),L('Result','判断')]:[L('Weighted cost','加权代价')])];
 const row=el('div');titles.forEach(x=>row.append(el('span',x)));options.append(row);
 for(const [key,[time,cost,comfort,weighted]] of Object.entries(choices)){
  const b=buttonChoice(options,undefined,route===key,()=>{route=key});b.className=key;
  b.append(el('i',key),el('span',time),el('span',cost));
  if(isC){
   const why=key==='C'?L('Closed','地点关闭'):cost>budget?L('Over budget','超出预算'):key===(budget===401?'A':'B')?L('Fastest','最快可行'):L('Feasible','可行');
   b.append(el('span',comfort.toFixed(2)),el('b',why));
  }else b.append(el('b',weighted.toFixed(4)));
 }
 let title,msg;
 if(!isC){
  title=route==='C'?L('C has the lowest weighted cost.','路线 C 的加权代价最低。'):L('C beats '+route+' on weighted cost.','C 的加权代价低于 '+route+'。');
  msg=L('C costs 223. Those savings outweigh the penalty at Shuangqiao. The same stop disqualifies C in the constrained task.','C 的费用只有 223，节省的费用足以抵消双桥夜市带来的额外代价。在约束规划中，双桥夜市关闭会直接排除 C。');
 }else if(budget===317){
  title=L('No feasible route.','无可行路线。');
  msg=L('Across the full map, even the cheapest trip that meets both stop requirements costs 318. The budget falls short by one.','在完整地图上，满足开放和舒适度要求的行程最低也要花费 318，预算还差 1。');
 }else if(route==='C'){
  title=L('C visits a closed stop.','C 经过关闭的地点。');
  msg=L('Shuangqiao is closed and its comfort is only 0.22. A lower price cannot offset either violation.','双桥夜市已关闭，舒适度也只有 0.22。即使费用低，仍不满足这两项要求。');
 }else if(budget===401){
  title=L('Keep the original route A.','可以沿用原最快路线 A。');
  msg=L('Both A and B fit. A reaches the destination in 254 time units, 31 sooner than B.','A 和 B 都在预算内。走 A 用时 254，比 B 少 31 个时间单位。');
 }else{
  title=route==='A'?L('A goes over budget by one.','A 超支了 1。'):L('Take route B via Xishan.','选择 B，从起点改走西山。');
  msg=L('Route A leaves 345 at Zhuantang. The rest of the trip costs at least 346, so the very first turn matters. B costs exactly 400.','沿 A 到达篆塘后只剩 345，走到终点至少还要 346。B 的费用恰好为 400。');
 }
 result.append(el('b',title),el('p',msg));
}
$('labTabs').onclick=e=>{
 if(!e.target.dataset.kind)return;
 exampleKind=e.target.dataset.kind;
 route=exampleKind==='S'?'C':budget===400?'B':budget===401?'A':'none';
 answer=null;example();
};
$('network').addEventListener('click',e=>{
 const path=e.target.closest('.route:not(.shared),.badge');
 if(path&&exampleKind!=='Q'){
  route=['A','B','C'].find(c=>path.classList.contains(c));
  example();
 }
});
const movie=$('movie');
// Some Chromium builds decode H.264 video without decoding the AAC audio.
const sources=movie.querySelectorAll('source');
if(!movie.canPlayType('audio/mp4; codecs="mp4a.40.2"') && movie.canPlayType('video/webm; codecs="vp9, opus"')){
 movie.insertBefore(sources[1],sources[0]);
 movie.load();
}
function soundLabel(){
 const silent=movie.muted||movie.volume===0;
 $('soundLabel').textContent=movie.paused?L('Play with sound','有声播放'):
  silent?L('Unmute','开启声音'):L('Mute','静音');
}
function playNarration(){
 ++requestedChapter;
 movie.removeAttribute('aria-busy');
 movie.muted=false;
 if(movie.volume===0)movie.volume=1;
 if(movie.paused)movie.play().catch(soundLabel);
}
$('watch').addEventListener('click',playNarration);
$('sound').onclick=()=>{
 if(!movie.paused&&!movie.muted&&movie.volume>0)movie.muted=true;
 else playNarration();
};
for(const id of ['listen','alternate'])$(id).onclick=()=>movie.pause();
for(const event of ['volumechange','play','pause','ended'])movie.addEventListener(event,soundLabel);
let tracksReady=false;
function captions(){
 for(const track of movie.textTracks)track.mode=track.language===(zh?'zh':'en')?'showing':'disabled';
}
movie.addEventListener('loadedmetadata',()=>{tracksReady=true;captions()});
// Range-capable hosts can seek directly. A simple local HTTP server sends
// the entire MP4 for a range request, so keep that response as a seekable blob.
let requestedChapter=0,seekSource;
async function chapterSource(){
 const url=movie.currentSrc||movie.querySelector('source').src;
 const response=await fetch(url,{headers:{Range:'bytes=0-0'}});
 if(response.status===200)return URL.createObjectURL(await response.blob());
 return url;
}
async function jumpTo(seconds){
 const request=++requestedChapter;
 if(seconds>0 && location.protocol.startsWith('http') && (!movie.seekable.length||movie.seekable.end(0)<seconds)){
  movie.setAttribute('aria-busy','true');
  try{
   seekSource??=chapterSource();
   const src=await seekSource;
   if(request!==requestedChapter)return;
   if(movie.currentSrc!==src)movie.src=src;
  }catch{seekSource=null}
  finally{movie.removeAttribute('aria-busy')}
 }
 if(request!==requestedChapter)return;
 movie.currentTime=seconds;
 movie.play().catch(()=>{movie.controls=true});
}
for(const b of $('chapters').children)b.onclick=()=>jumpTo(Number(b.dataset.sec));
movie.ontimeupdate=()=>{
 const active=[...$('chapters').children].filter(b=>Number(b.dataset.sec)<=movie.currentTime).pop();
 for(const b of $('chapters').children)b.classList.toggle('playing',b===active);
};
$('quick').onsubmit=e=>{e.preventDefault();search($('q').value);location.hash='tasks'};
const motionPref=window.matchMedia('(prefers-reduced-motion: reduce)');
let paused=motionPref.matches;
function setMotion(){
 $('home').classList.toggle('paused',paused);
 $('motion').textContent=paused?'▶':'Ⅱ';
 $('motion').title=paused?L('Play map background','播放地图背景'):L('Pause map background','暂停地图背景');
 $('motion').setAttribute('aria-label',$('motion').title);
}
$('motion').onclick=()=>{paused=!paused;setMotion()};
const wallMaps=[3,218,11,192,145,291,242,84,304,30,317,119,121,232,38,165,116,313,297,59,193,8,275,90,115,185,66,260,230,306,147,203,207,198,271,95,184,55,202,273,110,303,74,212,263,33,314,95,46,187,153,308,48,186,25,257,87,227,26,301,88,322,95,203];
for(let j=0;j<8;j++){
 const strip=el('div'),tiles=el('div');
 for(const i of wallMaps.slice(8*j,8*j+8)){
  const img=el('img');img.src=mapUrl(i);img.alt='';img.decoding='async';tiles.append(img);
 }
 strip.append(tiles,tiles.cloneNode(true));$('wall').append(strip);
}
new IntersectionObserver(([e])=>$('wall').classList.toggle('idle',!e.isIntersecting)).observe($('home'));
