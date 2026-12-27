'use strict';
const $=s=>document.querySelector(s), C=window.catalogue, domains=C.groups, fine=domains.flatMap(g=>g.rows), exact=fine.filter(n=>n.key), all=domains.concat(fine), page=+document.body.dataset.page, root=page===1?'../':'',paths=['index.html','atlas/index.html','classification.html','findings.html','evidence.html','methods.html','data-sources.html'];
let zh=location.hash==='#zh',lang=zh?'zh':'en';
const T=(a,b)=>zh?a:b,fmt=n=>n.toLocaleString('en-US'),name=n=>n[lang],esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'),link=(i,q='')=>root+paths[i]+q+'#'+lang, tags=(a,b)=>T(a.split('|'),b.split('|')),title=n=>n.code+' · '+name(n), by=k=>all.find(n=>n.code===k);
function shell(){
 let nav=tags('研究总览|机制图谱|机制分类|分歧与断点|证据库|研究方法|数据来源','Overview|Atlas|Classification|Research gaps|Evidence|Methods|Data sources')
 $('header').innerHTML='<div class="brand"><div><small>INDEPENDENT RESEARCH　 /　 NEUROSCIENCE</small><a class="author" href="'+link(0)+'">Dr. med. univ. Yawen Chi</a></div><button id="language">'+T('English','中文')+'</button></div><nav>'+nav.map((v,i)=>i===4?'':'<a '+(i===page?'aria-current="page"':'')+' href="'+link(i)+'">'+v+'</a>').join('')+'</nav>'
 $('#language').onclick=()=>location.hash=zh?'en':'zh'
 $('footer').innerHTML='<span>'+T('公开版仅展示匿名统计和文献概要。','Public edition · Anonymous counts and research summaries.')+' · '+T('© 2026 Yawen Chi. 版权所有，保留所有权利。','© 2026 Yawen Chi. All rights reserved.')+'</span> <a href="mailto:fayechi76@gmail.com">'+T('联系作者索取来源','Request sources from the author')+' ↗</a>'
 document.documentElement.lang=lang
}
function start(){if(location.hash==='#atlas'){location.replace(link(1));return}
 shell();render();window.onhashchange=()=>{zh=location.hash==='#zh';lang=zh?'zh':'en';shell();render()}}
const palette=['#F0F3FC','#DCE5F8','#BECFF0','#98B2E3','#7797D3','#5579BB']
function calc(rows,level,cross=false){
 let nodes=cross?exact.filter(n=>n.cross):level?exact:domains, codes=nodes.map(n=>n.code), grid={},pairs={},years={},d=new Set(),f=new Set(),none=0,unassigned=0
 for(let k of codes)grid[k]={count:0,m:Array(7).fill(0)}
 for(let r of rows){
  years[r[0]]=(years[r[0]]||0)+1;r[5].forEach(k=>d.add(k));r[6].forEach(k=>{if(!cross||grid[k])f.add(k)})
  let a=cross?r[6].filter(k=>grid[k]):level?r[6]:r[5].map(x=>'M'+x)
  if(!a.length)unassigned++;else if(!r[2].length)none++
  a.forEach((k,i)=>{grid[k].count++;for(let m of r[2])grid[k].m[m-1]++
   for(let j=0;j<i;j++){let id=[k,a[j]].sort().join('|');pairs[id]=(pairs[id]||0)+1}})
 }
 return {nodes:nodes.filter(n=>grid[n.code].count),grid,years,d:d.size,f:f.size,none,unassigned,edges:Object.entries(pairs).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))}
}
