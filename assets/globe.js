"use strict";
// Keys follow the dataset folders. Coordinates are representative country
// positions for display, not the locations of individual maps or users.
const regions={
 algeria:['DZ',28,2],america:['US',38,-98],argentina:['AR',-35,-64],australia:['AU',-26,134],
 austria:['AT',47.6,14],belarus:['BY',53,28],belgium:['BE',50.5,4.5],brazil:['BR',-10,-52],
 britain:['GB',54,-2],bulgaria:['BG',43,25],canada:['CA',55,-107],chile:['CL',-31,-71],
 china:['CN',35,105],columbia:['CO',5,-73],czech:['CZ',49.8,15],denmark:['DK',56,10],
 dominica:['DO',19,-70.5],france:['FR',46.6,2],germany:['DE',51,10],greece:['GR',39,22],
 hungary:['HU',47,19.5],india:['IN',22,79],indonesia:['ID',-3,117],iran:['IR',32,54],
 italy:['IT',42.5,12.5],japan:['JP',37,139],katar:['QA',25,51],kazakhstan:['KZ',48,68],
 malaysia:['MY',4,102],mexico:['MX',23,-102],netherlands:['NL',52,5.6],new_zealand:['NZ',-41,174],
 north_korea:['KP',40,127],norway:['NO',61,9],panama:['PA',9,-80],philippines:['PH',13,122],
 poland:['PL',52,20],portugal:['PT',39.6,-8],romania:['RO',46,25],russia:['RU',57,59],
 saudi_arabia:['SA',24,45],singapore:['SG',1.35,103.8],south_korea:['KR',36,128],spain:['ES',40,-4],
 sweden:['SE',61,16],switzerland:['CH',46.8,8.2],thailand:['TH',15,101],turkey:['TR',39,35],
 ukraine:['UA',49,32],united_arab_emirates:['AE',24,54],uzbekistan:['UZ',41,64],
 venezuela:['VE',7,-66],cambodia:['KH',12.5,105],egypt:['EG',27,30],iceland:['IS',65,-19],
 nepal:['NP',28,84]
};
const countryOf=key=>regions[key.split('/')[0]==='korea'?'south_korea':key.split('/')[0]];
const byCountry=new Map(), byMap=[],topCodes=new Set();
const namesFor=locale=>new Intl.DisplayNames([locale],{type:'region'});
const countryNames=[namesFor('en'),namesFor('zh')];
const countryName=code=>code==='other'?L('Others','其他'):countryNames[+zh].of(code);
const canvas=$('globe'),context=canvas.getContext('2d');
const rad=Math.PI/180,project=(lat,lon)=>{
 const phi=lat*rad,lambda=lon*rad;
 return [Math.cos(phi)*Math.sin(lambda),Math.sin(phi),Math.cos(phi)*Math.cos(lambda)];
};
const terrain=[];
for(const [lat,spacing,...spans] of window.land){
 for(let k=0;k<spans.length;k+=2)for(let j=spans[k];j<=spans[k+1];j++)terrain.push(project(lat,j*spacing));
}
let sortedCountries=[],focused='',filterCountry='',globeActive=false,drag=null,spinning=!motionPref.matches;
let longitude=94,latitude=25,goal=null,frame=0,last=0,markers=[];
function setupMap(){
 window.catalog.maps.forEach(([scene,key],i)=>{
  const [code,lat,lon]=countryOf(key);byMap[i]=code;
  if(!byCountry.has(code))byCountry.set(code,{code,lat,lon,p:project(lat,lon),metromap:0,travelmap:0,total:0});
  const item=byCountry.get(code);
  item[scene]++;item.total++;
 });
 sortedCountries=[...byCountry.values()].sort((a,b)=>b.total-a.total||a.code.localeCompare(b.code));
 sortedCountries.slice(0,5).forEach(r=>topCodes.add(r.code));
 showCoverage();renderGlobe();
}
let geoOrder='total';
function showCoverage(){
 if(!sortedCountries.length)return;
 const rows=sortedCountries.slice(0,5),rest=sortedCountries.slice(5);
 const count=key=>rest.reduce((n,r)=>n+r[key],0);
 rows.push({code:'other',metromap:count('metromap'),travelmap:count('travelmap'),total:count('total')});
 rows.sort((a,b)=>b[geoOrder]-a[geoOrder]||b.total-a.total||a.code.localeCompare(b.code));
 const n=byCountry.size;
 $('geoIntro').replaceChildren(el('h3',L('328 maps across '+n+' countries',n+' 个国家，328 张地图')),
  el('p',L('160 metro networks and 168 tourist maps. Each map counts once, regardless of how many questions it supports.','包括 160 张地铁图和 168 张景区图。每张地图只统计一次，与题目数量无关。')));
 const list=$('locations');list.replaceChildren();
 const head=el('div',undefined,'country headerRow');
 head.append(el('span',L('Country','国家')));
 for(const [key,name] of [['metromap','MetroMap'],['travelmap','TravelMap'],['total',L('Total','合计')]]){
  const btn=el('button',name+(geoOrder===key?' ↓':''));
  btn.dataset.order=key;btn.setAttribute('aria-pressed',geoOrder===key);
  btn.onclick=()=>{geoOrder=key;showCoverage();document.querySelector('[data-order="'+key+'"]').focus({preventScroll:true})};
  head.append(btn);
 }
 list.append(head);
 for(const r of rows){
  const line=el('div',undefined,'country'),name=countryName(r.code),btn=el('button',name);
  btn.dataset.iso=r.code;btn.onclick=()=>focusCountry(r.code);
  line.append(btn);
  for(const key of ['metromap','travelmap','total']){
   const num=el('button',r[key],key);
   num.setAttribute('aria-label',name+' · '+(key==='total'?L('All maps','全部地图'):key)+' · '+r[key]);
   num.onclick=()=>{
    filterCountry=r.code;$('text').value='';$('task').value='';$('region').value=key==='total'?'':key;
    filter();location.hash='tasks';
   };
   line.append(num);
  }
  list.append(line);
 }
 pinLabel();
}
function pinLabel(){
 const pin=$('pin');pin.replaceChildren();
 const r=byCountry.get(focused);
 if(r)pin.append(el('b',countryName(focused)),el('span','MetroMap '+r.metromap+'  ·  TravelMap '+r.travelmap));
 else pin.textContent=focused==='other'?L('Other '+(byCountry.size-5)+' countries','其他 '+(byCountry.size-5)+' 个国家'):L('Drag to rotate','拖动旋转');
 for(const b of document.querySelectorAll('[data-iso]'))b.setAttribute('aria-pressed',b.dataset.iso===focused);
 $('spin').textContent=spinning?'Ⅱ':'▶';
 $('spin').title=spinning?L('Pause rotation','暂停旋转'):L('Rotate globe','旋转地球');
 $('spin').setAttribute('aria-label',$('spin').title);
}
function focusCountry(code){
 const r=byCountry.get(code);
 focused=code;spinning=false;goal=null;
 if(r){
  const delta=((r.lon-longitude+540)%360+360)%360-180;
  if(motionPref.matches){longitude+=delta;latitude=r.lat}
  else goal=[longitude+delta,r.lat];
 }
 pinLabel();renderGlobe();
}
function paint(){
 const ctx=context,d=canvas.width,r=d*.456,center=d*.5;
 const x=longitude*rad,y=latitude*rad,S=Math.sin(x),C=Math.cos(x),P=Math.sin(y),Q=Math.cos(y);
 const point=([a,b,c])=>{
  const z=S*a+C*c;
  return [center+r*(C*a-S*c),center+r*(P*z-Q*b),P*b+Q*z];
 };
 ctx.clearRect(0,0,d,d);
 function circle(x,y,size,fill){
  ctx.beginPath();ctx.arc(x,y,size,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
 }
 const gradient=ctx.createRadialGradient(d*.37,d*.30,r*.06,center,center,r);
 gradient.addColorStop(0,dark?'#23394a':'#ffffff');
 gradient.addColorStop(.78,dark?'#162532':'#f0f5f9');
 gradient.addColorStop(1,dark?'#233b51':'#d6e2eb');
 circle(center,center,r,gradient);
 ctx.lineWidth=d/1300;ctx.strokeStyle=dark?'#adcfe62b':'#8097a52b';ctx.beginPath();
 for(let j=-90;j<270;j+=20){
  let pen=false;
  for(let k=-90;k<=90;k+=3){
   const [a,b,z]=point(project(k,j));
   if(z>=0){if(pen)ctx.lineTo(a,b);else ctx.moveTo(a,b)}
   pen=z>=0;
  }
 }
 for(let j=-80;j<=80;j+=20){
  let pen=false;
  for(let k=-180;k<=180;k+=3){
   const [a,b,z]=point(project(j,k));
   if(z>=0){if(pen)ctx.lineTo(a,b);else ctx.moveTo(a,b)}
   pen=z>=0;
  }
 }
 ctx.stroke();
 ctx.fillStyle=dark?'#7090a8':'#8da5b9';
 for(const p of terrain){
  const [a,b,z]=point(p);
  if(z<=0)continue;
  const size=(.0045+.004*z)*r;
  ctx.fillRect(a-size*.5,b-size*.5,size,size);
 }
 markers=[];
 for(const o of sortedCountries.slice().reverse()){
  const [a,b,z]=point(o.p);
  if(z<.015)continue;
  const chosen=focused===o.code||(focused==='other'&&!topCodes.has(o.code));
  const selected=focused?chosen:topCodes.has(o.code);
  const size=r*(.011+.0035*Math.sqrt(o.total));
  const color=selected?'#ee652e':(dark?'#c1dfef':'#243d54');
  if(selected)circle(a,b,size*1.75,'#f0753d3d');
  circle(a,b,size+r*.004,dark?'#21313f':'#fff');circle(a,b,size,color);
  markers.push({a,b,code:o.code,size});
 }
}
function renderGlobe(){
 if(!frame&&globeActive)frame=requestAnimationFrame(tick);
}
function tick(now){
 frame=0;
 if(!globeActive)return;
 if(now-last>=33||drag||!spinning){
  if(goal){
   longitude+=(goal[0]-longitude)*.14;latitude+=(goal[1]-latitude)*.14;
   if(Math.abs(goal[0]-longitude)+Math.abs(goal[1]-latitude)<.1)goal=null;
  }else if(spinning&&!drag)longitude=(longitude+Math.min(80,now-last)*.004)%360;
  last=now;paint();
 }
 if(spinning||goal)renderGlobe();
}
new ResizeObserver(()=>{
 canvas.width=canvas.height=Math.min(1280,Math.round(canvas.clientWidth*(devicePixelRatio||1)));
 renderGlobe();
}).observe(canvas);
new IntersectionObserver(([e])=>{globeActive=e.isIntersecting;renderGlobe()}).observe(canvas);
$('spin').onclick=()=>{spinning=!spinning;goal=null;focused='';pinLabel();renderGlobe()};
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);
 drag={x:e.clientX,y:e.clientY,longitude,latitude};spinning=false;goal=null;
};
canvas.onpointermove=e=>{
 if(!drag)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(Math.abs(dx)+Math.abs(dy)<4)return;
 longitude=drag.longitude-dx*180/canvas.clientWidth;
 latitude=Math.max(-75,Math.min(75,drag.latitude+dy*145/canvas.clientHeight));focused='';renderGlobe();
};
canvas.onpointerup=e=>{
 if(!drag)return;
 if(Math.abs(drag.x-e.clientX)+Math.abs(drag.y-e.clientY)<5){
  const rect=canvas.getBoundingClientRect(),scale=canvas.width/rect.width;
  const d=m=>Math.hypot(m.a-(e.clientX-rect.left)*scale,m.b-(e.clientY-rect.top)*scale);
  const nearest=markers.sort((a,b)=>d(a)-d(b))[0];
  if(nearest&&d(nearest)<nearest.size+10*scale)focusCountry(nearest.code);
 }
 drag=null;pinLabel();renderGlobe();
};
canvas.onpointercancel=()=>{drag=null;pinLabel()};
canvas.onkeydown=e=>{
 if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();goal=null;spinning=false;focused='';
 longitude+=e.key==='ArrowLeft'?-12:e.key==='ArrowRight'?12:0;
 latitude=Math.max(-75,Math.min(75,latitude+(e.key==='ArrowUp'?10:e.key==='ArrowDown'?-10:0)));
 pinLabel();renderGlobe();
};
