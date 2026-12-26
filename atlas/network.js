'use strict';
const DATA=window.MN_DATA,$=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg';
const nm=new Map(DATA.nodes.map(n=>[n.id,n])),papers=new Map(DATA.records.map(r=>[r.id,r]));
let lang=location.hash==='#zh'?'zh':'en',active='network',filtered=[],allowed=new Set(),selectedNode=null,selectedEdge=null,page=0,listIDs=[],listTarget='inspector',scale=1,positions={},viewPan=[0,0],drag=null,lastRender=0;
const txt=(zh,en)=>lang==='zh'?zh:en,esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),fmt=n=>n.toLocaleString(lang==='zh'?'zh-CN':'en-US'),name=id=>nm.get(id)?.[lang]||id;
const statusZH={support:'支持',oppose:'不支持／相反',mixed:'混合结果',hypothesis:'仅提出假说',not_tested:'未检验命题',insufficient:'摘要信息不足',unverified:'尚未核验',null_inconclusive:'未显著／精度不足，不能判为反对'};
const statusEN={support:'Support',oppose:'Non-support / opposite',mixed:'Mixed',hypothesis:'Hypothesis only',not_tested:'Not tested',insufficient:'Insufficient abstract',unverified:'Unverified',null_inconclusive:'Null / inconclusive, not opposition'};
const status=s=>(lang==='zh'?statusZH:statusEN)[s]||s;
function element(tag,attrs={},text=''){const e=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));if(text)e.textContent=text;return e;}
function options(el,rows,zero){const value=el.value;el.innerHTML='<option value="">'+esc(zero)+'</option>'+rows.map(([v,t])=>'<option value="'+esc(v)+'">'+esc(t)+'</option>').join('');if([...el.options].some(o=>o.value===value))el.value=value;}
const {layer,links}=window.AtlasTopics;
const isCross=id=>links.get(id)?.length>1;
function shown(n,top){
 if($('legacy').checked)return top?!n.parent:!!n.parent;
 if(!top&&$('cross').checked)return isCross(n.id);
 const k=layer(n.id);
 if(k==='legacy'||(k!=='core'&&!$(k).checked))return false;
 if(k==='clinical'||k==='intervention')return true;
 return top?!n.parent:!!n.parent
}
function refreshScope(){
 const zh=lang==='zh';
 $('strict').hidden=!$('cross').checked;
 if($('cross').checked)$('strict').innerHTML='<h2>'+txt('有文献支持的跨领域节点','Source-supported cross-domain nodes')+'</h2><p>'+txt('仅显示逐项核对过的研究关系。共现线和关键词计数已隐藏。本索引独立于疾病与年份筛选。R 编号可向作者索取来源。','Only individually checked relationships appear here. Co-occurrence lines and keyword counts are hidden. Disease and year filters do not apply. Request sources by R code.')+'</p><div class="proofs">'+Array.from(links.keys(),id=>window.AtlasTopics.card(id,zh)).join('')+'</div>';
 window.AtlasTopics.review($('reviewPanel'),zh,$('intervention').checked?'intervention':'bio');
 const legacy=$('legacy').checked,cross=$('cross').checked,top=$('granularity').value==='top';
 for(const key of ['exposure','clinical','intervention'])$(key).disabled=legacy||cross;
 $('cross').disabled=legacy;$('granularity').disabled=cross;
 options($('focus'),DATA.nodes.filter(n=>shown(n,top)).map(n=>[n.id,n.code+' · '+n[lang]]),txt('总览','Overview'));
 $('scope').textContent=legacy?txt('原始对照 · 19 个主题与 29 个细分节点，保留原始成员关系。','Reference · 19 topics and 29 detail nodes with original membership.'):txt('默认显示 16 个核心领域。叠加层只改变节点与连线排名，不改变检索范围。紫色双环见细分视图。','16 core domains by default. Layers affect visible topics and link rankings, not the record filter. Violet rings appear in detail view.');
}
function audit(){
 const counts=[0,0,0,0,0,0];
 for(const r of filtered){const has=id=>r.nodes.includes(id),s=has('symptoms'),i=has('therapy');
 if(has('M18')){counts[0]++;if(!s&&!i)counts[1]++}
 if(s)counts[2]++;if(i)counts[3]++;if(s&&i)counts[4]++;if(has('M19'))counts[5]++}
 const [old,unknown,c,t,both,m]=counts.map(fmt);
 $('audit').innerHTML='<p>'+txt('临床表型与病程仅用「临床症状与认知病程」标签（'+c+'），干预仅用「行为／运动干预」标签（'+t+'），两者重叠 '+both+' 条。旧 M18 共 '+old+' 条，其中 '+unknown+' 条没有这两个细分标签，保留待核。','Clinical trajectories use only symptom and cognitive-course tags ('+c+'). Interventions use only behavioural/exercise tags ('+t+'). Overlap: '+both+'. Of '+old+' legacy M18 records, '+unknown+' lack both tags and remain unresolved.')+'</p><p>'+txt('旧 M19 共 '+m+' 条。测量方法、生物标志物用途、竞争性因果模型需分别复核，不能由旧标签推定。研究设计另见热图。','Legacy M19: '+m+'. Measurement methods, biomarker roles and competing causal models require separate review. Study design is shown in the heatmap.')+'</p><p>'+txt('领域名称按功能归组，沿用旧检索标签。跨领域标注不增加记录或推定因果。突触修剪和形成尚无独立计数。','Functional headings retain the original search tags. Cross-domain annotations add no records or causal claims. Synapse formation and pruning have no separate counts.')+'</p>';
}
function changeLayer(){
 positions={};selectedNode=selectedEdge=null;scale=1;$('focus').value='';refreshScope();renderMetrics();if(active==='network')renderNetwork();else renderCoverage()
}
$('layers').onchange=e=>{
 if(e.target.id==='intervention'&&e.target.checked)$('reviewBox').open=true; if(e.target.id==='legacy'&&e.target.checked)$('cross').checked=false;
 if(e.target.id==='cross'&&e.target.checked){$('granularity').value='fine';document.querySelector('[data-tab="network"]').click()}
 changeLayer()
};
function overlayPairs(){
 const rows=DATA.nodes.filter(n=>shown(n,true)),extra=[];
 for(const a of rows.filter(n=>n.parent)){
 const set=new Set(a.papers);
 for(const b of rows){if(b.parent&&b.id<=a.id)continue;
 const ids=b.papers.filter(i=>set.has(i));if(ids.length)extra.push({a:a.id,b:b.id,papers:ids,overlay:true})}}
 return extra;
}
function translate(){document.documentElement.lang=lang==='zh'?'zh-CN':'en';document.querySelectorAll('[data-zh]').forEach(e=>e.textContent=e.dataset[lang]);$('language').textContent=lang==='zh'?'English':'中文';options($('disease'),DATA.dictionary.diseases.map((d,i)=>[i+1,d[lang]]),txt('全部疾病分面','All disease facets'));options($('method'),DATA.dictionary.groups.map((d,i)=>[i+1,d[lang]]),txt('全部方法主类','All method groups'));refreshScope();update();}
function reviewedFiltered(){return DATA.evidence.filter(e=>allowed.has(e.paper));}
function filterRecords(){const q=$('search').value.trim().toLowerCase(),d=+$('disease').value,m=+$('method').value,from=+$('from').value,to=+$('to').value,level=$('level').value,type=$('paperType').value,exclude=$('alerts').checked,reviewed=new Set(DATA.evidence.map(e=>e.paper));const matchingNodes=new Set(DATA.nodes.filter(n=>window.AtlasTopics.matches(n,q)).map(n=>n.id));return DATA.records.filter(r=>(!exclude||!(r.flags&1))&&(!q||false||r.nodes.some(n=>matchingNodes.has(n)))&&(!d||r.diseases.includes(d-1))&&(!m||r.groups.includes(m))&&(!from||+r.year>=from)&&(!to||+r.year<=to)&&(level==='all'||level==='abstract_review'&&reviewed.has(r.id)||level==='topic'&&r.direct.length>0)&&true&&(type==='all'||type==='review'&&r.review||type==='original'&&!r.review&&['original_candidate','secondary_analysis'].includes(r.article_type)));}
function validYears(){
 const bad=['from','to'].some(k=>!$(k).validity.valid)||($('from').value&&$('to').value&&+$('from').value>+$('to').value);
 if(bad)$('feedback').textContent=txt('年份须为 2006–2026，起始年不能晚于结束年。当前结果保持不变。','Use 2006–2026 with start ≤ end. Previous results retained.');
 return !bad
}
let queryState={};
function signals(pick=''){
 const {q,from,to,method,type}=queryState;
 let keys=pick?[].concat(pick):q?DATA.nodes.filter(n=>window.AtlasTopics.matches(n,q)).map(n=>n.id):[];
 if(pick&&nm.get(pick)?.parent)keys.push(nm.get(pick).parent);
 $('signals').innerHTML=Debates.related(lang==='zh',filtered,keys,from,to,method,type);;{const out=$('signals').querySelector('.gapout');if(out)out.parentElement.ontoggle=()=>{if(out.parentElement.open&&!out.innerHTML)out.innerHTML=Debates.inspect(lang==='zh',filtered,keys).replace('<details class="case">','<details class="case" open>')}}
 if($('allBriefs'))$('allBriefs').href='../findings.html#'+lang;
}
function update(){if(!validYears())return;queryState={q:$('search').value.trim(),from:+$('from').value,to:+$('to').value,method:+$('method').value,type:$('paperType').value};lastRender++;filtered=filterRecords();allowed=new Set(filtered.map(r=>r.id));page=0;renderMetrics();report();signals();if(active==='network')renderNetwork();if(active==='bars')renderBars();if(active==='chains')renderChains();if(active==='coverage')renderCoverage();}
function renderMetrics(){audit();const s=DATA.summary;const metrics=[[fmt(filtered.length),txt('当前筛选 · 题录','Records in current filter')],[fmt(s.records),txt('全库题录','Records in corpus')],[DATA.nodes.filter(n=>shown(n,true)).length+' / '+DATA.nodes.filter(n=>shown(n,false)).length,txt('可选主题 / 细分节点','Available topics / detail nodes')],[fmt(aggregateEdges($('granularity').value==='top',true).length),txt('当前共现对','Current co-occurring pairs')]];$('metrics').innerHTML=metrics.map(([n,l])=>'<div class="metric"><b>'+n+'</b><small>'+l+'</small></div>').join('');$('notice').textContent=txt('圆圈大小 = 当前筛选下的题录数。连线 = 同时涉及两个主题的论文（共现，非因果）。','Circle size = records under the current filters. Edge = papers mentioning both topics (co-occurrence, not causation).');}
function nodePapers(id){return(nm.get(id)?.papers||[]).filter(i=>allowed.has(i));}
function pairKey(a,b){return[a,b].sort().join('|');}
function aggregateEdges(top,candidate){const map=new Map();const cv=id=>top?(nm.get(id)?.parent||id):id;if(candidate){for(const x of (top?DATA.candidatePairs.concat(overlayPairs()):DATA.candidatePairs)){if(!shown(nm.get(x.a),top)||!shown(nm.get(x.b),top))continue;if(top&&!x.overlay&&(nm.get(x.a)?.parent||nm.get(x.b)?.parent))continue;if(!top&&(!nm.get(x.a)?.parent||!nm.get(x.b)?.parent))continue;let a=x.a,b=x.b;if(a===b||hiddenPair(x.a,x.b))continue;const ids=x.papers.filter(i=>allowed.has(i));if(!ids.length)continue;const key=pairKey(a,b);if(!map.has(key))map.set(key,{a,b,ids:new Set(),ev:[],candidate:true});ids.forEach(i=>map.get(key).ids.add(i));map.get(key).examples=(map.get(key).examples||[]).concat((x.examples||[]).filter(z=>allowed.has(z.paper))).slice(0,3);}}else{for(const e of reviewedFiltered()){const a=cv(e.a),b=cv(e.b);if(a===b||hiddenPair(e.a,e.b))continue;const key=pairKey(a,b);if(!map.has(key))map.set(key,{a,b,ids:new Set(),ev:[],candidate:false});map.get(key).ids.add(e.paper);map.get(key).ev.push(e);}}const totals=new Map();
 const count=id=>{if(!totals.has(id))totals.set(id,nodePapers(id).length);return totals.get(id);};
 for(const edge of map.values()){
   const expected=allowed.size ? count(edge.a)*count(edge.b)/allowed.size : 0;
   edge.lift=candidate&&expected>0 ? edge.ids.size/expected : null;
   edge.weight=candidate&&$('edgeWeight').value==='lift' ? (edge.lift??0) : edge.ids.size;
 }
 return [...map.values()].sort((a,b)=>b.weight-a.weight||b.ids.size-a.ids.size||pairKey(a.a,a.b).localeCompare(pairKey(b.a,b.b)));
}
function hiddenPair(a,b){return $('hideSymptoms').checked&&(a==='symptoms'||b==='symptoms');}
function visibleEdges(){
 const top=$('granularity').value==='top',candidate=$('edgeMode').value==='candidate',focus=$('focus').value;
 const edges=aggregateEdges(top,candidate);
 if(focus){
   const entity=focus;
   return edges.filter(e=>e.a===entity||e.b===entity);
 }
 return candidate?edges.slice(0,30):edges;
}
function renderNetwork(){signals($('focus').value);const top=$('granularity').value==='top',candidate=$('edgeMode').value==='candidate',focus=$('focus').value;const edges=visibleEdges();$('edgeWeight').disabled=!candidate;
 let nodes=DATA.nodes.filter(n=>shown(n,top)&&!hiddenPair(n.id,n.id));if(focus){const ids=new Set(edges.flatMap(e=>[e.a,e.b]));ids.add(focus);nodes=nodes.filter(n=>ids.has(n.id));}else if(!top&&!candidate){const ids=new Set(edges.flatMap(e=>[e.a,e.b]));nodes=nodes.filter(n=>ids.has(n.id));}
 const svg=$('graph');svg.setAttribute('viewBox','0 0 1000 '+Math.max(720,Math.ceil(nodes.length/5)*220+80));svg.innerHTML='';const g=element('g',{transform:'translate('+viewPan.join(' ')+') scale('+scale+')'});svg.appendChild(g);const defs=element('defs');svg.appendChild(defs);const mk=element('marker',{id:'timeArrow',viewBox:'0 0 10 10',refX:10,refY:5,markerWidth:5,markerHeight:5,orient:'auto-start-reverse'});mk.appendChild(element('path',{d:'M 0 0 L 10 5 L 0 10 z',fill:'#7b8c80'}));defs.appendChild(mk);
 const countMap=new Map(nodes.map(n=>[n.id,nodePapers(n.id).length]));const max=Math.max(1,...countMap.values());const rad=id=>32+18*Math.sqrt((countMap.get(id)||0)/max);
 const fixed={cortisol:[135,125],cytokine:[450,105],vascular:[785,130],microglia:[125,355],structure:[450,350],symptoms:[790,420],kynurenine:[450,600],therapy:[130,590]};
 nodes.forEach((n,i)=>{if(!positions[n.id])positions[n.id]=(!top&&!candidate&&fixed[n.id])?fixed[n.id].slice():[105+(i%5)*195,100+Math.floor(i/5)*220];});
 if(focus){
 const center=focus;
 const rest=nodes.filter(n=>n.id!==center),rows=Math.ceil(rest.length/2),height=Math.max(620,rows*220+65);
 svg.setAttribute('viewBox','0 0 1000 '+height);positions[center]=[500,height/2];
 rest.forEach((n,i)=>positions[n.id]=[i%2?880:120,78+220*Math.floor(i/2)+(height-rows*220-65)/2]);
}

 const draw=()=>{g.innerHTML='';for(const e of edges){const p=positions[e.a],q=positions[e.b];if(!p||!q)continue;let a=p,b=q;const directed=!candidate&&e.ev.length&&e.ev.every(x=>x.direction===e.ev[0].direction)&&e.ev[0].direction;const da=typeof directed==='string'?directed.split('->'):null;if(da&&(!top?da[0]===e.b:nm.get(da[0]).parent===e.b)){a=q;b=p;}const dx=b[0]-a[0],dy=b[1]-a[1],dist=Math.hypot(dx,dy)||1;const r1=rad(a===p?e.a:e.b)+2,r2=rad(a===p?e.b:e.a)+4;let lx=(p[0]+q[0])/2,ly=(p[1]+q[1])/2-7;
   if(focus){const outer=p[0]===500?q:p;lx=outer[0]*.7+150;ly=outer[1]*.7+svg.viewBox.baseVal.height*.15-7}
   const line=element('line',{x1:a[0]+dx/dist*r1,y1:a[1]+dy/dist*r1,x2:b[0]-dx/dist*r2,y2:b[1]-dy/dist*r2,stroke:candidate?'#a7b2b9':'#8fa798','stroke-width':2+Math.min(5,Math.log2(e.weight+1)),'stroke-dasharray':candidate?'7 6':'','class':'edge','data-source':e.a,'data-target':e.b,tabindex:0,'aria-label':name(e.a)+' — '+name(e.b)+' '+e.ids.size});if(directed&&!candidate)line.setAttribute('marker-end','url(#timeArrow)');const title=element('title',{},name(e.a)+' — '+name(e.b)+' · '+e.ids.size+' DOI · '+txt(candidate?'同时涉及两个主题的论文数（共现，非因果）':'摘要核读关系，箭头仅表示时间或干预顺序',candidate?'papers mentioning both topics (co-occurrence, not causation)':'abstract-reviewed; arrows indicate temporal/intervention order only'));line.appendChild(title);line.onmouseenter=()=>{line.style.stroke='#a94912';g.querySelectorAll('.node').forEach(x=>x.classList.toggle('endpoint',[e.a,e.b].includes(x.dataset.key)))};
   line.onmouseleave=()=>{line.style.stroke='';g.querySelectorAll('.endpoint').forEach(x=>x.classList.remove('endpoint'))};line.dataset.a=e.a;line.dataset.b=e.b;const click=()=>{showEdge(e);mark(null,e);};line.onclick=click;line.onkeydown=k=>{if(k.key==='Enter')click();};g.appendChild(line);g.appendChild(element('text',{x:lx,y:ly,'text-anchor':'middle','class':'edgeLabel'},candidate&&$('edgeWeight').value==='lift'?'×'+e.weight.toFixed(2):fmt(e.ids.size)));}
 for(const n of nodes){const p=positions[n.id],count=countMap.get(n.id);const group=element('g',{class:'node',transform:'translate('+p.join(' ')+')',tabindex:0,'aria-label':n[lang]+': '+count});const circle=element('circle',{r:rad(n.id),fill:count?'#d6e1d5':'#f0efea',stroke:selectedNode===n.id?'#5f7c6b':'#aab9aa','stroke-width':selectedNode===n.id?3:1});group.appendChild(circle);if(isCross(n.id)){group.classList.add('cross');group.appendChild(element('circle',{class:'ring',r:rad(n.id)+5}))}group.appendChild(element('text',{'text-anchor':'middle',y:-8,class:'nodeCode'},n.code));group.appendChild(element('text',{'text-anchor':'middle',y:15,class:'nodeCount',style:'font-size:'+(count>9999?17:19)+'px'},fmt(count)));const label=element('text',{'text-anchor':'middle',y:rad(n.id)+20,class:'nodeName'});const ctx=document.createElement('canvas').getContext('2d');ctx.font='650 16px system-ui';
const lines=[];let row='';
for(const token of (lang==='zh'?Array.from(n.zh):n.en.split(/\s+/))){
 const next=row+(row&&lang!=='zh'?' ':'')+token;
 if(ctx.measureText(next).width<=180){row=next;continue}
 if(row)lines.push(row);row='';
 for(const ch of token){if(ctx.measureText(row+ch).width>180){lines.push(row);row=''}row+=ch}
}
if(row)lines.push(row);
lines.forEach((w,i)=>label.appendChild(element('tspan',{x:0,dy:i?19:0},w)));
group.appendChild(label);group.appendChild(element('title',{},n[lang]+' · '+count+' DOI · '+txt('候选词项为低可信度；直接主题归属也不等于因果证明','Keyword retrieval has low semantic confidence; topic basis is not causal proof')));group.dataset.key=n.id; group.setAttribute('role','button');group.onclick=()=>{showNode(n.id);mark(n.id);};group.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();group.onclick();}};g.appendChild(group);
const box=label.getBBox();group.insertBefore(element('rect',{x:box.x-4,y:box.y-1,width:box.width+8,height:box.height+3,rx:5,fill:'#fffefb'}),label);}}
 draw();svg.onclick=e=>{if(e.target===svg)unpick()};zoomGraph();if(selectedNode)mark(selectedNode,null,false);
 $('networkCaption').textContent=txt('节点：当前筛选的不同DOI数（候选归属）。连线数字：'+(candidate?'同时涉及两个主题的论文数（共现，非因果）':'本轮核读中直接检验该关系的DOI数')+'。仅用 ＋ / − 缩放，点空白处取消选中。箭头仅表示核读记录中的时间／干预顺序，不代表因果。当前显示 '+nodes.length+' 节点、'+edges.length+' 关系。', 'Nodes: distinct DOI counts (candidate membership). Edge labels: '+(candidate?'papers mentioning both topics (co-occurrence, not causation)':'DOIs with a targeted abstract-reviewed direct relation')+'. Zoom with +/− only. Click the background to clear selection. Arrows indicate temporal/intervention order, not causation. Showing '+nodes.length+' nodes, '+edges.length+' pairs.');
 describeGraph(nodes,edges,top,candidate,focus);
 if(candidate&&$('edgeWeight').value==='lift')$('networkCaption').lastChild.textContent=txt('线上 × 数字表示 Lift，即实际共现数除以独立时的预期共现数。点击线查看文献数。','× labels show lift (observed / expected). Select a line for record counts.');
 if(!nodes.length)$('inspector').innerHTML='<p class="empty">'+txt('当前筛选没有可显示的核读关系。可切换正式19领域或候选关系。','No reviewed relations under these filters. Select formal domains or candidate edges.')+'</p>';else if(selectedNode&&nm.has(selectedNode))showNode(selectedNode);else {
 const pane=$('inspector');pane.innerHTML='<h3>'+txt('从一个圆圈开始','Start with a circle')+'</h3><p>'+txt('点圆圈看研究方法。点连线看两个主题的共同文献数。','Select a circle for study methods or a line for records shared by two topics.')+'</p>';
 if(candidate&&edges.length){const e=edges.find(x=>[x.a,x.b].sort().join()==='M18,M5')||edges[0],demo=document.createElement('button');demo.id='liftDemo';demo.textContent=txt('查看 Lift 计算示例','See a worked Lift example');demo.onclick=()=>{showEdge(e);mark(null,e);const back=document.createElement('button');back.textContent=txt('← 返回','← Back');back.onclick=unpick;pane.prepend(back)};pane.append(demo)}
 if(typeof contactLine==='function')pane.insertAdjacentHTML('beforeend',contactLine());
}
}
function methodName(code){const m=DATA.dictionary.methods.find(m=>m.code===code);return m?.[lang]||code.replaceAll('_',' ');}
function typeName(n){const types={measurement_proxy:['测量指标／代理','Measurement / proxy'],clinical_phenotype:['临床表型','Clinical phenotype'],intervention_exposure:['干预暴露','Intervention exposure'],formal_domain:['V5正式领域','Formal V5 domain'],biological_entity_or_process:['生物实体／过程','Biological entity / process']};const t=types[n.entity_type]||['待审实体','Entity pending review'];return txt(t[0],t[1]);}
function liftBox(e){
if(!e.candidate)return '';
const a=nodePapers(e.a).length,b=nodePapers(e.b).length,n=allowed.size,k=e.ids.size,x=a*b/n,l=k/x;
if(!x||!Number.isFinite(l))return '';
return '<div class="readme liftCalc"><b>Lift ≈ '+l.toFixed(3)+'</b><br>'+txt('当前筛选共 ','Filtered total ')+fmt(n)+' DOI<br>'+txt('预计共同篇数（假设独立）','Expected overlap under independence')+'<br>'+fmt(a)+' × '+fmt(b)+' ÷ '+fmt(n)+' ≈ '+x.toFixed(2)+'<br>'+txt('实际共同篇数 ÷ 预计篇数','Observed ÷ expected')+'<br>'+fmt(k)+' ÷ '+x.toFixed(2)+' ≈ '+l.toFixed(3)+'<br>'+txt('共同出现的次数','Co-occurrence is ')+(l===1?txt('符合预期','as expected'):txt('比预期'+(l>1?'多':'少'),l>1?'above expectation by ':'below expectation by ')+Math.abs((l-1)*100).toFixed(1)+'%')+txt('。不能据此推断因果。','. This does not imply causation.')+'</div>'}
function nodeLinks(id){
 const top=$('granularity').value==='top',candidate=$('edgeMode').value==='candidate';
 const all=aggregateEdges(top,candidate).filter(e=>e.a===id||e.b===id);
 const panel=document.createElement('section');panel.className='relations';
 const header=document.createElement('strong');header.textContent=txt('当前筛选下的全部关系：','All links under current filters: ')+all.length;
 panel.append(header);
 if(all.length){
 const pick=document.createElement('button');pick.textContent=txt('只看这个节点的全部连线','Show all links for this node');
 pick.onclick=()=>{const f=nm.get(id);if(!f)return;$('focus').value=f.id;positions={};selectedNode=id;selectedEdge=null;scale=1;renderNetwork();$('networkCaption').scrollIntoView({block:'start'})};panel.append(pick);
 const box=document.createElement('div');box.className='pairs';
 for(const e of all){const other=e.a===id?e.b:e.a;let btn=document.createElement('button');btn.textContent=nm.get(other)[lang]+' · '+fmt(e.ids.size)+' DOI';btn.onclick=()=>{showEdge(e);mark(null,e);const back=document.createElement('button');back.textContent='← '+nm.get(id)[lang];back.onclick=()=>{showNode(id);mark(id)};$('inspector').prepend(back)};box.append(btn)}
 panel.append(box)}
 $('inspector').querySelector('h2').after(panel)
}
function describeGraph(nodes,edges,top,candidate,focus){
 const total=aggregateEdges(top,candidate).length, cap=$('networkCaption');
 const info=document.createElement('div');info.className='readme';
 info.textContent=focus?txt('聚焦视图：只显示与所选节点直接相连的关系，共 '+edges.length+' 条。','Focused view: '+edges.length+' direct links to the selected node.'):txt('总览显示 '+edges.length+' / '+total+' 条关系。','Overview shows '+edges.length+' of '+total+' links. ')+(candidate&&total>edges.length?txt('仅画排名前 30 的机制对，不限制右侧文献数量。没有画线的圆圈也可能有共现记录，点击圆圈查看全部关系。','Only the top 30 by weight are drawn. A circle without a line can still have matches. Select it to see every link.'):'');
 if(focus){let b=document.createElement('button');b.textContent=txt('返回全部节点','Back to all nodes');b.onclick=()=>{$('focus').value='';selectedNode=selectedEdge=null;positions={};renderNetwork()};info.append(b)}
 cap.prepend(info)
}

function contactLine(){return '<p style="font-size:14px;line-height:1.55;border-top:1px solid #c8d8d1;padding-top:12px">'+txt('本页不公开文献链接。如需相关文献，欢迎','Individual article links are not listed publicly. Please feel free to ')+'<a style="color:#075e55;text-decoration:underline" href="mailto:fayechi76@gmail.com?subject=Research%20portfolio%20references">'+txt('来信索取','request references by email')+'</a>'+txt('。','.')+'</p>'}
function showNode(id){signals(id);
 selectedNode=id;selectedEdge=null;
 const n=nm.get(id),ids=[...new Set(nodePapers(id))],groups=new Map(),panel=$('inspector');
 for(const i of ids)for(const m of new Set(papers.get(i).methods)){
 if(!groups.has(m))groups.set(m,[]);groups.get(m).push(i)}
 panel.innerHTML='<h2>'+esc(n[lang])+'</h2><b>'+fmt(ids.length)+txt(' 条 DOI 记录',' DOI records')+'</b><p class="tiny">'+txt(n.parent?'题名或摘要命中预设关键词，因此暂归入此机制。提到某个机制不代表研究结果支持它。':'该领域有 '+ids.filter(i=>papers.get(i).direct.includes(id)).length+' 条直接主题记录，其余为候选。',n.parent?'Provisional match based on title or abstract terms. A mention does not imply support.':'Includes '+ids.filter(i=>papers.get(i).direct.includes(id)).length+' direct topic records. Other matches are provisional.')+'</p><section class="mf"><strong>'+txt('按研究方法筛选','Filter by study method')+'</strong><p>'+txt('点击方法标签筛选下方年份统计，左图不变。一条文献可有多个标签。','Select a tag to filter the annual counts below. The network stays unchanged. Methods can overlap.')+'</p><div id="methodChips"></div><div id="methodResult" aria-live="polite"></div><div id="paperList"></div></section>';
 if(isCross(id)){const p=document.createElement('p');p.className='relations';p.textContent=txt('跨领域 · ','Cross-domain · ')+links.get(id).map(name).join(' / ');panel.querySelector('h2').after(p);p.insertAdjacentHTML('afterend',window.AtlasTopics.card(id,lang==='zh'))}
 nodeLinks(id);panel.querySelector('h2').insertAdjacentHTML('afterend',contactLine());
 const chips=$('methodChips'),result=$('methodResult');
 const options=[[null,ids],...[...groups].sort((a,b)=>b[1].length-a[1].length)];
 function choose(m,move){
 const subset=m===null?ids:groups.get(m);
 Array.from(chips.children).forEach((el,k)=>el.setAttribute('aria-pressed',String(options[k][0]===m)));
 result.textContent=(m===null?txt('全部方法','All methods'):methodName(m))+' · '+fmt(subset.length)+' / '+fmt(ids.length)+' DOI';
 if(m!==null){const clear=document.createElement('button');clear.textContent=txt('恢复全部','Show all');clear.onclick=()=>choose(null,true);result.append(clear)}
 $('paperList').innerHTML=yearSpark(subset);
 if(move)result.scrollIntoView({block:'nearest'});
 }
 for(const [m,arr] of options){const btn=document.createElement('button');btn.type='button';btn.textContent=(m===null?txt('全部','All'):methodName(m))+' '+fmt(arr.length);btn.onclick=()=>choose(btn.getAttribute('aria-pressed')==='true'?null:m,true);chips.append(btn)}
 choose(null,false)
}
function liftText(e){
 const x=nodePapers(e.a).length,y=nodePapers(e.b).length,N=allowed.size;
 if(!N||!x||!y)return '';
 const expected=x*y/N;
 return '<p>'+txt('若两个主题独立出现，预期同现 ','Expected if independent: ')+expected.toFixed(2)+txt(' 条，实际同现 ',' records. Observed: ')+fmt(e.ids.size)+txt(' 条。','.')+'</p><p>Lift = '+fmt(e.ids.size)+' ÷ '+expected.toFixed(2)+' ≈ '+(e.ids.size/expected).toFixed(3)+'</p><p>'+txt('大于 1 表示比预期更常一起出现，小于 1 表示更少。不能据此判断因果或统计显著性。','Above 1 means more frequent than expected, below 1 less frequent. This does not establish significance or causation.')+'</p>'
}
function showEdge(edge){signals([edge.a,edge.b]);selectedEdge=edge;selectedNode=null;const ev=edge.ev;const label=name(edge.a)+' — '+name(edge.b);$('inspector').innerHTML='<h3>'+esc(label)+'</h3>'+liftBox(edge)+'<p>'+edge.ids.size+' DOI · '+txt(edge.candidate?'同时涉及两个主题的论文数（共现，非因果）':'直接检验关系的摘要核读',edge.candidate?'Papers mentioning both topics (co-occurrence, not causation)':'Abstract-reviewed relation tests')+'</p><p class="tiny">'+txt('独立样本数未知。共现或关系词不足以确认机制；方向、混杂和研究设计应逐篇核验。同一DOI有多个命题时，关系层按DOI合并，方向混合归入不确定。','Independent samples unknown. Co-occurrence or relation words cannot establish a mechanism; direction, confounding and design require review. At pair level, multiple claims from one DOI are merged; mixed directions aggregate as uncertain.')+'</p>'+yearSpark([...edge.ids])+contactLine();}
function evidenceCard(e){return '<article class="paper"><h4>'+esc(lang==='zh'?e.proposition:e.proposition_en)+'</h4><span class="tag">'+esc(status(e.status))+'</span><span class="tag">'+esc(e.relation.replaceAll('_',' '))+'</span><p>'+esc(lang==='en'?(e.finding_en||e.finding):e.finding)+'</p><p>'+esc(txt('方法：','Methods: ')+e.methods.map(methodName).join(' / '))+'</p><p>'+esc(txt('样本／对象：','Sample: ')+e.sample+(lang==='zh'?' · '+e.exposure+' → '+e.outcome:' · see original abstract for exposure and outcome details'))+'</p><p>'+esc(txt('局限：','Limits: ')+(lang==='en'?(e.limitations_en||e.limitations):e.limitations))+'</p><p class="tiny">'+esc(txt('AI摘要核读，待人工确认；全文未核验；母研究独立性未确认。','AI abstract review, human confirmation pending. Full text and study independence unverified.'))+'</p><p><a href="'+esc(e.source_url)+'" target="_blank" rel="noopener noreferrer">PubMed · '+esc(papers.get(e.paper).doi)+'</a></p></article>';}
function setList(ids,target){listIDs=ids;listTarget=target;page=0;renderList();}
function renderList(){const el=$(listTarget);if(!el)return;const size=20,total=Math.ceil(listIDs.length/size);el.innerHTML='<div class="pager"><button id="prevP">‹</button><span>'+fmt(listIDs.length)+' DOI · '+(page+1)+' / '+Math.max(1,total)+'</span><button id="nextP">›</button></div>'+listIDs.slice(page*size,(page+1)*size).map(id=>paperCard(papers.get(id))).join('');el.querySelector('#prevP').disabled=page===0;el.querySelector('#nextP').disabled=page+1>=total;el.querySelector('#prevP').onclick=()=>{page--;renderList();};el.querySelector('#nextP').onclick=()=>{page++;renderList();};el.querySelectorAll('[data-paper]').forEach(b=>b.onclick=()=>loadDetail(+b.dataset.paper));}
function paperCard(r){const ev=DATA.evidence.filter(e=>e.paper===r.id),warning=r.flags&63;return '<article class="paper"><h4>'+esc(r.title)+'</h4><p>'+r.year+' · <span class="tag">'+txt(r.article_type==='review'?'综述（非新增独立实验）':r.article_type==='secondary_analysis'?'二次分析（母研究待关联）':r.article_type==='data_synthesis'?'数据荟萃（独立性待核）':'原始／其他类型，待核验',r.article_type==='review'?'Review (not new independent experiments)':r.article_type==='secondary_analysis'?'Secondary analysis (parent studies unresolved)':r.article_type==='data_synthesis'?'Data synthesis (independence unresolved)':'Original / other, needs verification')+'</span>'+(warning?'<span class="tag warning">'+txt('出版／版本／同题风险待核','Publication / version / title risk')+'</span>':'')+'</p><a target="_blank" rel="noopener noreferrer" href="https://doi.org/'+r.doi.split('/').map(encodeURIComponent).join('/')+'">'+esc(r.doi)+'</a><p class="tiny">'+r.methods.map(methodName).map(esc).join(' / ')+'</p><p class="tiny">'+txt('独立性未确认 · ','Independence unknown · ')+(ev.length?txt('本轮有摘要命题核读','Targeted abstract adjudication'):txt('本轮未做命题核读','No proposition adjudication this run'))+'</p><button data-paper="'+r.id+'">'+txt('摘要与分类依据','Abstract & classification basis')+'</button><div id="detail-'+r.id+'"></div></article>';}
window.EL={details:(_shard,rows)=>{for(const [id,d]of rows)detailCache.set(id,d);for(const [id]of rows)if($('detail-'+id))displayDetail(id);}};const detailCache=new Map();
function loadDetail(id){if(detailCache.has(id))return displayDetail(id);const el=$('detail-'+id);el.textContent=txt('正在从既有EXTENDED LIB读取…','Loading from existing EXTENDED LIB…');const s=document.createElement('script');s.src='../EXTENDED%20LIB/CATALOG/details/detail_'+String(Math.floor(id/250)).padStart(4,'0')+'.js';s.onerror=()=>el.textContent=txt('无法读取本地摘要分片。请保持本页面与EXTENDED LIB的相对位置。','Cannot read local abstract shard. Keep the relative location to EXTENDED LIB.');document.head.appendChild(s);}
function displayDetail(id){const d=detailCache.get(id),el=$('detail-'+id);if(!d||!el)return;const me=d[1].map(e=>'<li>'+esc(name('M'+e[0]))+' · '+esc(e[1].replaceAll('_',' '))+' · '+esc(e[2])+'</li>').join('');el.innerHTML='<details open><summary>'+txt('来源摘要（英文原文）','Source abstract (original English)')+'</summary><p>'+esc(d[0]||txt('无摘要；不能自动判定支持或反对。','No abstract; support or opposition cannot be assigned.'))+'</p><p class="tiny">'+txt('原库分类依据（可待核验）：','Inherited classification basis (may be unverified):')+'</p><ul>'+me+'</ul><p class="tiny">'+txt('原始来源行：','Raw source lines: ')+papers.get(id).rawLines.join(', ')+' · PMID '+d[6].join(', ')+'</p></details>';}
function bin(s){return s==='support'?0:s==='oppose'?1:2;}
function directionSets(items){const by=new Map(),sets=[new Set(),new Set(),new Set()];for(const e of items){if(!by.has(e.paper))by.set(e.paper,new Set());by.get(e.paper).add(bin(e.status));}for(const [id,bins]of by){const b=bins.size===1?[...bins][0]:2;sets[b].add(id);}return sets;}
function renderBars(){const ev=reviewedFiltered();$('barCaption').textContent=txt('分母仅为对该明确命题完成核读的不同DOI；全库候选不自动进入命题分母。未显著、混合、未核验保留细项后归入不确定。当前没有核读为反对的记录，不制造相反结果；不能据此推断文献共识。','Denominators are distinct DOIs adjudicated for each explicit proposition; catalog candidates are not presumed to test it. Null, mixed and unverified states remain distinct internally and aggregate as uncertain. No reviewed record currently qualifies as opposition; this is not evidence of consensus.');const props=new Map();ev.forEach(e=>{if(!props.has(e.proposition))props.set(e.proposition,[]);props.get(e.proposition).push(e);});$('barList').innerHTML='';if(!props.size)$('barList').innerHTML='<p class="empty">'+txt('当前筛选没有已核读命题。','No adjudicated propositions under these filters.')+'</p>';let i=0;for(const [prop,items]of props){const sets=directionSets(items);const den=new Set(items.map(e=>e.paper)).size;const row=document.createElement('div');row.className='barrow';row.innerHTML='<h3>'+esc(lang==='zh'?prop:items[0].proposition_en)+'</h3><div class="stack">'+sets.map((ids,b)=>ids.size?'<button class="'+['support','oppose','unknown'][b]+'" data-bin="'+b+'" style="width:'+(ids.size/den*100)+'%" title="'+ids.size+' / '+den+'">'+ids.size+' ('+(ids.size/den*100).toFixed(1)+'%)</button>':'').join('')+'</div><div class="zero">'+txt('支持 / 反对 / 不确定：','Support / opposition / uncertain: ')+sets.map(s=>s.size+' ('+(s.size/den*100).toFixed(1)+'%)').join(' / ')+' · '+den+' DOI</div><small>'+esc([...new Set(items.map(e=>status(e.status)))].join(' · '))+'</small>';row.querySelectorAll('[data-bin]').forEach(b=>b.onclick=()=>{$('barInspector').innerHTML=items.filter(e=>sets[+b.dataset.bin].has(e.paper)).map(e=>evidenceCard(e)).join('')+'<div id="barPapers"></div>';setList([...sets[+b.dataset.bin]],'barPapers');$('barInspector').scrollIntoView?.({behavior:'smooth',block:'nearest'});});$('barList').appendChild(row);i++;}$('barInspector').innerHTML='';}
const CHAINS_UNUSED=[{zh:'HPA／皮质醇 — 炎症 — 血管过程',en:'HPA / cortisol — inflammation — vascular processes',ids:['cortisol','cytokine','vascular']},{zh:'行为／运动干预 — 犬尿氨酸 — 脑结构 — 症状',en:'Behavior / exercise — kynurenine — brain structure — symptoms',ids:['therapy','kynurenine','structure','symptoms']},{zh:'应激 — 皮质醇 — 炎症 — 线粒体 — 脑网络 — 症状（待检验路径）',en:'Stress — cortisol — inflammation — mitochondria — networks — symptoms (hypothetical path)',ids:['stress','cortisol','cytokine','mitochondria','network','symptoms']},{zh:'小胶质细胞指标 — 脑结构 — 临床病程',en:'Microglial markers — brain structure — clinical course',ids:['microglia','structure','symptoms']}];
const CHAINS=[];function chainSegment(a,b){const e=reviewedFiltered().filter(e=>pairKey(e.a,e.b)===pairKey(a,b)),ids=new Set(e.map(x=>x.paper)),states=[0,0,0],methods=new Set();e.forEach(x=>methods.add(x.methods.join(' / ')));const ds=directionSets(e);for(let j=0;j<3;j++)states[j]=ds[j].size;const cp=DATA.candidatePairs.find(x=>pairKey(x.a,x.b)===pairKey(a,b));const cand=cp?cp.papers.filter(i=>allowed.has(i)).length:0;return{e,ids,states,methods,cand};}
function renderChains(){const chain=CHAINS[+$('chainSelect').value||0];$('chainWarning').textContent=txt('路径是探索工具，不是已证实因果链。相邻证据可能来自不同疾病、样本、干预和组织；不能据此声称整条链经同一研究验证。核读为0只表示本轮尚无核读记录，不表示全球无人研究，也不自动构成Research Gap。','Paths are exploration tools, not established causal chains. Adjacent studies may differ in disease, sample, intervention and tissue; a path is not assumed to have been tested end-to-end. Zero adjudicated studies means none reviewed in this run, not a global absence or an automatic research gap.');const out=$('chainList');out.innerHTML='<div class="chainnodes">'+chain.ids.map((id,i)=>'<div class="chainnode"><b>'+fmt(nodePapers(id).length)+'</b>'+esc(name(id))+'</div>'+(i<chain.ids.length-1?' — ': '')).join('')+'</div>';for(let i=0;i<chain.ids.length-1;i++){const a=chain.ids[i],b=chain.ids[i+1],s=chainSegment(a,b);let classification=s.ids.size===0?txt('尚无本轮核读证据；候选关系待核','No adjudicated evidence in this run; candidates await review'):txt('少量摘要核读；证据与独立性不足以判定强度','Limited abstract review; strength and independence not established');if(s.states[0]&&s.states[1])classification=txt('存在命题方向差异，需比较命题与研究设计','Direction differences require proposition and design comparison');const box=document.createElement('div');box.className='segment';box.innerHTML='<h3>'+esc(name(a)+' — '+name(b))+'</h3><p><b>'+s.ids.size+' DOI</b> '+txt('直接关系核读','direct-relation reviews')+' · '+s.cand+' '+txt('同时涉及两个主题的论文','papers mentioning both topics')+'</p><p>'+txt('支持 / 反对 / 不确定：','Support / opposition / uncertain: ')+s.states.join(' / ')+' · '+txt('核读方法组合','reviewed method combinations')+': '+s.methods.size+'</p><p>'+classification+'</p><p class="tiny">'+txt('多个方法标签不等于多种独立方法验证。尚无独立样本数量及偏倚评估，不能标为“少而强”。','Multiple method labels are not independent methodological validation. Study independence and bias are unresolved; evidence cannot be labeled “sparse but strong”.')+'</p><button>'+txt('查看关系与证据断点','Inspect relation & discontinuities')+'</button><div class="chainDetail"></div>';box.querySelector('button').onclick=()=>{box.querySelector('.chainDetail').innerHTML=s.e.length?s.e.map(e=>evidenceCard(e)).join(''):'<p>'+txt('仅为共现：未判定方向、时间顺序或因果。','Co-occurrence only: direction, temporal order and causation are not assessed.')+'</p>';};out.appendChild(box);}}
function renderCoverage(){const doms=DATA.nodes.filter(n=>shown(n,!$('cross').checked)),G=DATA.dictionary.groups,grid=doms.map(()=>G.map(()=>0)),di=new Map(doms.map((n,k)=>[n.id,k]));filtered.forEach(r=>{r.nodes.forEach(id=>{const k=di.get(id);if(k===undefined)return;r.groups.forEach(g=>{if(g>=1&&g<=G.length)grid[k][g-1]++;});});});const assigned=filtered.filter(r=>r.nodes.some(k=>di.has(k)));
 const noRow=filtered.length-assigned.length,noMethod=assigned.filter(r=>!r.groups.some(g=>g>=1&&g<=G.length)).length;
 const mx=Math.max(1,...grid.flat());let h='<div class="readme">'+txt('每格是同时有该行主题和该列研究设计标签的记录数，不评价研究结果。测量方法另见证据索引。当前 '+fmt(filtered.length)+' 条中，未匹配显示行 '+fmt(noRow)+' 条，已匹配行但没有方法主类 '+fmt(noMethod)+' 条，进入矩阵 '+fmt(assigned.length-noMethod)+' 条。多标签不能累加。','Cells count records tagged with both a row topic and a study-design group. They do not measure results. Measurement methods are in the evidence index. Of '+fmt(filtered.length)+' records, '+fmt(noRow)+' lack a visible row, '+fmt(noMethod)+' have a row but no method group, and '+fmt(assigned.length-noMethod)+' enter the matrix. Cells overlap.')+'</div>'+'<div class="hm"><table><thead><tr><th></th>'+G.map((g,k)=>'<th title="'+esc(g[lang])+'"><span>'+esc(lang==='zh'?g.short:(['Reviews / synthesis','RCT / crossover','Other human interventions','Observational / genetic','Mendelian randomization','Animal / cell / tissue','Methods / models'][k]||g.en))+'</span></th>').join('')+'</tr></thead><tbody>';doms.forEach((n,k)=>{h+='<tr><td class="rl">'+esc(n[lang])+'</td>'+grid[k].map((c,g)=>{const a=c?0.08+0.92*Math.sqrt(c/mx):0;return '<td class="cell" data-g="'+(g+1)+'" title="'+esc(n[lang])+' × '+esc(G[g][lang])+': '+c+'" style="background:rgba(34,63,97,'+a.toFixed(3)+');color:'+(a>0.55?'#fff':'#14213d')+'">'+(c?fmt(c):'')+'</td>';}).join('')+'</tr>';});h+='</tbody></table></div><p class="tiny">'+txt('每格为当前筛选下同时带有该机制领域与研究方法主类标签的题录数（多标签）。点击某格即按该方法主类筛选。','Each cell counts records in the current filter that carry both the mechanism-domain and the method-group label (multi-label). Click a cell to filter by that method group.')+'</p>';$('coverageText').innerHTML=h;$('coverageText').querySelectorAll('.cell').forEach(c=>c.onclick=()=>{$('method').value=c.dataset.g;update();});const years={};filtered.forEach(r=>{if(+r.year>=2006)years[r.year]=(years[r.year]||0)+1;});const max=Math.max(1,...Object.values(years));$('yearChart').innerHTML='<div class="ybars">'+Object.entries(years).sort((a,b)=>a[0].localeCompare(b[0])).map(([y,c])=>'<div title="'+y+': '+fmt(c)+'"><i style="height:'+(c/max*100).toFixed(1)+'%"></i><span>'+y.slice(2)+'</span></div>').join('')+'</div>';}
function unpick(){selectedNode=null;selectedEdge=null;renderNetwork()}
 function mark(id,edge,move=true){
 const keep=new Set(id?[id]:[edge.a,edge.b]);
 for(const l of $('graph').querySelectorAll('[data-a]')){
 let a=l.dataset.a,b=l.dataset.b,on=id?(a===id||b===id):(edge.a===a&&edge.b===b);
 if(on){keep.add(a);keep.add(b)}
 l.classList.toggle('muted',!on);l.classList.toggle('chosen',on);if(l.nextElementSibling?.classList.contains('edgeLabel'))l.nextElementSibling.classList.toggle('muted',!on)}
 $('graph').querySelectorAll('[data-key]').forEach(n=>{n.classList.toggle('muted',!keep.has(n.dataset.key));n.classList.toggle('chosen',id?n.dataset.key===id:keep.has(n.dataset.key))});
 $('inspector').scrollTop=0;if(move&&innerWidth<=1000)$('inspector').scrollIntoView({block:'start'})
 }
 function zoomGraph(){let svg=$('graph'),box=svg.parentNode;svg.firstElementChild.setAttribute('transform','');svg.style.minWidth=(940*scale)+'px';svg.style.width=(100*scale)+'%';svg.style.margin='auto';svg.style.height='auto';$('fit').textContent=txt('适应窗口','Fit graph')+' · '+Math.round(100*scale)+'%'}
 $('clearPick').onclick=unpick;
 $('wide').onclick=async()=>{let n=$('network');if(document.fullscreenElement)return document.exitFullscreen();if(n.classList.contains('wide'))return n.classList.remove('wide');try{await n.requestFullscreen()}catch{n.classList.add('wide')}};
 document.addEventListener('keydown',e=>{if(e.key==='Escape')$('network').classList.remove('wide')});
 let pending=false;
 function report(){pending=false;$('feedback').textContent=filtered.length?fmt(filtered.length)+txt(' 条匹配记录',' matching records'):txt('没有匹配记录，请放宽条件。','No matches. Try a broader term or restore defaults.')}
 const filters=document.querySelector('.filters');
 filters.oninput=filters.onchange=()=>{pending=true;$('feedback').textContent=txt('条件已修改，按搜索或回车应用。','Filters changed. Press Search or Enter to apply.')};
 filters.onkeydown=e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();$('apply').click()}};
 $('apply').onclick=()=>{if(!validYears())return;selectedNode=selectedEdge=null;positions={};scale=1;$('focus').value='';update();$('feedback').scrollIntoView({block:'nearest'})};
 ['granularity','edgeMode','focus'].forEach(id=>$(id).onchange=()=>{positions={};selectedNode=null;renderNetwork();});$('granularity').onchange=changeLayer;$('edgeWeight').onchange=()=>{selectedEdge=null;renderNetwork()};
$('hideSymptoms').onchange=()=>{if($('hideSymptoms').checked&&$('focus').value==='symptoms')$('focus').value='';selectedNode=null;selectedEdge=null;renderNetwork();};
$('language').onclick=()=>{lang=lang==='zh'?'en':'zh';translate();};$('reset').onclick=()=>{document.querySelectorAll('#layers input').forEach(x=>x.checked=false);$('granularity').value='top';refreshScope();scale=1;positions={};selectedEdge=null;$('granularity').selectedIndex=0;['search','from','to','disease','method'].forEach(id=>$(id).value='');$('paperType').value='original';$('edgeWeight').value='raw';$('edgeMode').value='candidate';$('hideSymptoms').checked=false;$('focus').value='';$('alerts').checked=true;selectedNode=null;update();};$('zoomIn').onclick=()=>{scale=Math.min(2,scale+.15);zoomGraph()};$('zoomOut').onclick=()=>{scale=Math.max(.65,scale-.15);zoomGraph()};$('fit').onclick=()=>{scale=1;zoomGraph();$('graph').parentNode.scrollTo(0,0)};
 document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{active=b.dataset.tab;document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.view').forEach(x=>x.classList.toggle('active',x.id===active));update();});
window.MN_TEST={filterRecords,aggregateEdges,visibleEdges,chainSegment,bin,nodePapers,getFiltered:()=>filtered,getAllowed:()=>allowed,renderBars,showNode,renderNetwork,showEdge,setList,renderList,renderChains,renderCoverage,loadDetail,displayDetail,translate,setLang:l=>{lang=l;translate();},setActive:t=>{active=t;update();},getLastRender:()=>lastRender};
translate();

function yearSpark(ids){
const h=new Map();let missing=0;for(const id of ids){const y=Number(papers.get(id).year);if(!Number.isInteger(y)||y<2006||y>2026){missing++;continue}h.set(y,(h.get(y)||0)+1)}
if(!h.size)return '<p>'+txt('没有可用的年份数据','No publication years available')+'</p>';
const mx=Math.max(...h.values()),lo=Math.min(...h.keys()),hi=Math.max(...h.keys());
let t='<h4>'+txt('按发表年份统计文献数','Records by publication year')+'</h4>';
for(let y=lo;y<=hi;y++){let k=h.get(y)||0;t+='<div style="display:grid;grid-template-columns:45px 1fr 54px;gap:6px;align-items:center;font:13px/1.7 system-ui;font-variant-numeric:tabular-nums"><span>'+y+'</span><span style="background:#edf3ef"><span style="display:block;height:9px;background:#18776d;width:'+100*k/mx+'%"></span></span><span style="text-align:right">'+fmt(k)+'</span></div>'}
if(missing)t+='<p>'+txt('年份缺失或超出范围：','Unknown or out-of-range years: ')+missing+'</p>';
return t+'<p class="tiny">'+txt('0 表示当前筛选下该年没有匹配记录。数量变化本身不能证明研究趋势。','Zero means no matches in this selection. Counts alone do not establish a trend.')+'</p>'}
