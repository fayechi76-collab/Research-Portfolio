'use strict';
let params=new URLSearchParams(location.search), heat=params.get('view')==='heat',level=false,selected='',state={},res,rows=[],scale=1,tx=0,ty=0,filterKeys=['dis','topic','method','from','to','type','q','model','journal'],v=by(params.get('node'));
if(v){state.domain=v.code.split('.')[0];state.topic=v.key?v.code:'';level=!!v.key}
const data=window.atlasRows,options=(a,first)=>'<option value="">'+first+'</option>'+a.map(([k,n])=>'<option value="'+k+'">'+esc(n)+'</option>').join('')
let compare=false,percent=false,matrixAxis='legacy',matrixParent=''
const sets=[[0,17],[16],[11],[1,19],[2,3],[4,5,6,7,8],[13,14],[9,10,12,15,18],[20]]
const family=()=>tags('神经发育与抽动|神经认知|睡眠与觉醒|精神病性障碍与紧张症|心境障碍|焦虑、强迫、创伤及相关主题|物质使用与行为成瘾|其他特定临床主题|跨诊断与未特指记录','Neurodevelopment and tics|Neurocognition|Sleep and wakefulness|Psychotic disorders and catatonia|Mood disorders|Anxiety, compulsivity, trauma and related topics|Substance use and behavioral addictions|Other clinical topics|Cross-diagnostic and unspecified records')
function disease(i){
 const labels={2:'Bipolar and related disorders',3:'Depressive disorders',5:'Obsessive-compulsive and related disorders',6:'Trauma- and stressor-related disorders',8:'Somatic symptom and related disorders',11:'Sleep–wake disorders',14:'Behavioral addictions',17:'Tic and other developmental motor disorders',18:'Sexual dysfunctions and paraphilic disorders',20:'Cross-diagnostic or unspecified mental health records'}
 return zh?C.dis[i].zh:(labels[i]||C.dis[i].en)
}
const selectIds=['family','dis','domain','topic','from','to','type','journal','q']
function formState(){let s={};for(let k of selectIds)s[k]=$('#'+k).value.trim();s.cross=$('#cross').checked;s.alert=$('#alert').checked;return {...s,...readTax(),...getExtra()}}
function facets(){
 let s=formState(),d=s.dis,k=s.topic
 let ids=s.family?sets[+s.family]:sets.flat()
 $('#dis').innerHTML=options(ids.map(i=>[i,disease(i)]),T('全部标签','All labels'))
 $('#dis').value=ids.includes(+d)&&d?d:''
 s.dis=$('#dis').value
 let blocked=unavailable({...s,domain:'',topic:'',extraTopics:[]}).length,base=blocked?[]:matches({...s,domain:'',topic:'',extraTopics:[]}),counts={}
 for(let r of base){for(let i of r[5])counts['M'+i]=(counts['M'+i]||0)+1;for(let i of r[6])counts[i]=(counts[i]||0)+1}
 let text=n=>title(n)+(n.rows||n.key?(blocked?'':' · '+fmt(counts[n.code]||0)):' · '+T('尚未索引','Not indexed'))
 $('#domain').innerHTML=options(domains.map(n=>[n.code,text(n)]),T('全部领域','All domains'))
 $('#domain').value=s.domain
 let a=fine.filter(n=>(!s.domain||n.code.split('.')[0]===s.domain)&&(!s.cross||n.cross))
 $('#topic').innerHTML=options(a.map(n=>[n.code,text(n)]),a.length?T('全部子项','All topics'):T('仅有领域统计','Domain counts only'))
 $('#topic').disabled=!a.length
 $('#topic').value=a.some(n=>n.code===k)?k:''
}
function render(){
 let years=Array.from({length:22},(_,i)=>[2006+i,String(2006+i)])
 let sel=(k,l,a,any=T('全部','All'))=>'<label>'+l+'<select id="'+k+'">'+options(a,any)+'</select></label>'
 let pair=(k,l,a)=>sel(k,l,a.map((x,i)=>[i+1,x]))
 $('main').innerHTML='<h1>'+T('机制文献共现图谱','Mechanism co-occurrence atlas')+'</h1><p class="hint">'+T('留空搜索框查看历史匿名图谱。展开更多筛选条件，输入原文即可在独立的开放论文库中搜索，也可叠加下拉条件。','Leave article text blank for the historical anonymous atlas. Use More filters to search the separate open collection alone or with filters.')+'</p><form id="filters"><div class="filters base">'+
 sel('family',T('疾病组与研究领域','Disease Groups & Research Domains'),family().map((x,i)=>[i,x]))+
 sel('dis',T('疾病或临床标签','Condition or clinical label'),C.dis.map((n,i)=>[i,disease(i)]))+
 sel('domain',T('机制领域','Mechanism domain'),domains.map(n=>[n.code,title(n)]))+
 sel('topic',T('细分主题','Specific topic'),exact.map(n=>[n.code,title(n)]))+
 taxonomyMarkup('design')+taxonomyMarkup('model')+
 '<div class="period">'+sel('from',T('发表年份 · 起始','Publication year · From'),years,T('最早年份','Earliest'))+sel('to',T('结束（含当年）','To (inclusive)'),years,T('最近年份','Latest'))+'</div></div>'+
 '<p class="hint index-notice">'+T('现有索引标签仍可筛选。扩展分类可逐级浏览；标记为尚未索引的子项须重读原文后才能统计。','Existing indexed labels remain searchable. Browse the expanded hierarchy; categories marked Not indexed require reannotation before counts are available.')+'</p>'+extraMarkup()+
 '<details id="more"><summary>'+T('更多筛选条件 · 搜文献','More filters · Article text')+'</summary><div class="filters">'+pair('type',T('出版类型（自动标注）','Publication type (automated)'),tags('综述或证据综合|可能的原始研究或二次分析|类型未确定','Review or evidence synthesis|Possible original study or secondary analysis|Unclassified'))+
 sel('journal',T('来源期刊','Journal'),C.journals.map((x,i)=>[i,x]))+
 '<label>'+T('文献内容','Search article text')+'<input id="q" autocomplete="off" maxlength="160" type="search" placeholder="Skyra"></label></div><details id="research-more"><summary>'+T('研究细则','Research details')+'</summary><div class="filters advanced-tax">'+['analysis','purpose','source','analysisRole','time','environment','evidence'].map(taxonomyMarkup).join('')+'</div></details><div class="actions"><label><input id="cross" type="checkbox"> '+T('仅显示跨领域子项','Show cross-domain nodes only')+'</label><label><input id="alert" type="checkbox" checked> '+T('排除出版警示','Exclude publication alerts')+'</label></div><p class="hint">'+T('疾病组按现有的 21 个标签归并。帕金森病和额颞叶痴呆等尚无独立计数。20 个领域下 94 个子项中只有 19 个已有独立索引。新研究设计分类尚未重标，不能从旧混合标签推断精确研究设计。','Groups organize 21 existing clinical labels. Parkinson’s disease and frontotemporal dementia do not yet have separate counts. Only 19 of 94 topics have separate index tags. The expanded design framework has not yet been reannotated; mixed legacy labels cannot establish precise study types.')+'</p></details><div class="actions"><button class="primary" type="submit">'+T('搜索','Search')+'</button><button type="button" id="reset">'+T('重置','Reset')+'</button><span role="status" id="msg" class="muted"></span></div></form><div id="results"></div>'
 for(let k of selectIds)$('#'+k).value=state[k]||'';initTax();initExtra()
 $('#cross').checked=!!state.cross;$('#alert').checked=state.alert!==false;$('#more').open=!!(state.journal||state.cross||state.type||state.q||!$('#alert').checked||Object.keys(taxAxes).some(a=>!['design','model'].includes(a)&&((state.taxa||{})[a]||[]).length));$('#research-more').open=Object.keys(taxAxes).some(a=>!['design','model'].includes(a)&&((state.taxa||{})[a]||[]).length)
 facets()
 $('#filters').oninput=e=>{
  if(e.target.closest('.tax-picker')||e.target.closest('#more-combinations'))return
  if(e.target.id==='dis'&&$('#dis').value&&!$('#family').value)$('#family').value=String(sets.findIndex(a=>a.includes(+$('#dis').value)))
  if(e.target.id==='family')$('#dis').value=''
  if(e.target.id==='domain')$('#topic').value=''
  if(e.target.id==='topic'&&$('#topic').value)$('#domain').value=$('#topic').value.split('.')[0]
  if(e.target.id!=='q')facets()
  $('#msg').textContent=T('条件已修改，请搜索以更新结果。','Search to apply changes.')
 }
 $('#q').onchange=facets
 $('#q').insertAdjacentHTML('afterend','<small>'+ (ready?T('开放库 · 标题 323，摘要 301，关键词 307，正文 323。按原文连续匹配。','Open collection · 323 titles, 301 abstracts, 307 keyword sets, 323 body texts. Literal match.'):T('开放索引未加载，暂不可查原文。','Open index unavailable.'))+'</small>')
 $('#q').disabled=!ready
 $('#filters').onsubmit=e=>{e.preventDefault();let next=formState()
 if(next.from&&next.to&&next.from>next.to){$('#msg').textContent=T('年份顺序有误，保留上次结果。','Invalid year range. Previous results retained.');return}
 state=next;v=null;selected='';level=!!(state.cross||selectedTopics(state).some(k=>k.includes('.')));facets();update()}
 $('#reset').onclick=()=>{state={};matrixAxis='legacy';matrixParent='';level=heat=compare=percent=false;selected='';v=null;history.replaceState(null,'',location.pathname+location.hash);render()}
 update()
}
function gridCompare(){
 const chosen=conditionChoices(state),ids=chosen.length?chosen:sets.flat()
 const selectedCodes=selectedTopics(state),nodes=(level?exact:domains).filter(n=>(!state.cross||n.cross)&&(!selectedCodes.length||selectedCodes.some(k=>level?(k.includes('.')?k===n.code:k===n.code.split('.')[0]):k.split('.')[0]===n.code)))
 const groups=ids.map(i=>({i,n:0,counts:{}})),lookup=Object.fromEntries(groups.map(x=>[x.i,x]))
 for(let r of matches({...state,topic:'',domain:'',extraTopics:[]})){
  for(let i of r[1]){let g=lookup[i];if(!g)continue;g.n++
   for(let id of level?r[6]:r[5]){let k=level?id:'M'+id;g.counts[k]=(g.counts[k]||0)+1}
  }
 }
 const mx=Math.max(1,...groups.flatMap(g=>nodes.map(n=>g.counts[n.code]||0)))
 $('#view').innerHTML='<div class="actions"><button id="number" aria-pressed="'+!percent+'">'+T('记录数','Counts')+'</button><button id="ratio" aria-pressed="'+percent+'">'+T('组内占比','Row %')+'</button></div><p class="hint">'+T('每行分母为该标签在应用领域及子项限制前的记录数，其余条件不变。标签可以重叠。0 表示未检出共同标注，— 表示无分母。点击格子核对记录。','Row totals precede domain and topic selection. Other filters still apply. Labels overlap. Zero means no shared tags. A dash means no denominator. Select a cell to inspect records.')+'</p><div class="scroll diseaseGrid" tabindex="0"><table><thead><tr><th>'+T('疾病标签 / 总记录','Condition / total')+'</th>'+nodes.map(n=>'<th title="'+esc(title(n))+'">'+n.code+'<br>'+short(n)+'</th>').join('')+'</tr></thead><tbody>'+groups.map(g=>'<tr><th>'+disease(g.i)+'<br>'+fmt(g.n)+'</th>'+nodes.map(n=>{
  let x=g.counts[n.code]||0,val=g.n?100*x/g.n:0,l=Math.ceil(6*(percent?val/100:x/mx)),v=percent?(x&&val<.1?'&lt;0.1%':val.toFixed(1)+'%'):fmt(x)
  return '<td style="background:'+(palette[l-1]||'#fff')+';color:'+(l===6?'white':'#081630')+'">'+(g.n?'<button title="'+esc(disease(g.i)+' × '+title(n))+' · '+x+' / '+g.n+'" data-key="'+n.code+'@'+g.i+'">'+v+'</button>':'—')+'</td>'
 }).join('')+'</tr>').join('')+'</tbody></table></div><p class="hint">'+T('色阶由浅至深','Color scale')+' · 0 '+palette.map(c=>'<i style="display:inline-block;width:25px;height:10px;background:'+c+'"></i>').join('')+' '+(percent?'100%':fmt(mx))+'</p>'
 for(let k of ['ratio','number'])$('#'+k).onclick=()=>{percent=k==='ratio';gridCompare()}
 bind($('#view'))
}
function matches(s){
 let q=(s.q||'').trim().toLowerCase();contentMatches(q)
 const group=s.dis!==''&&s.dis!==undefined?[+s.dis]:s.family!==''&&s.family!==undefined?sets[+s.family]:[], extra=(s.extraDis||[]).map(Number),topics=selectedTopics(s),tax=taxPredicate(s);
 const cond=r=>!group.length&&!extra.length|| (s.disMode==='all'?(!group.length||r[1].some(i=>group.includes(i)))&&extra.every(i=>r[1].includes(i)):r[1].some(i=>group.includes(i)||extra.includes(i)));
 const top=r=>{if(!topics.length)return true;let yes=k=>k.includes('.')?r[6].includes(k):r[5].includes(+k.slice(1));return s.topicMode==='any'?topics.some(yes):topics.every(yes)};
 return (q?openRows:data).filter(r=>(!s.cross||r[6].some(k=>by(k).cross))&&(s.alert===false||!r[4])&&(!s.journal||r[7]===+s.journal)&&cond(r)&&top(r)&&tax(r)&&(!s.method||r[2].includes(+s.method))&&(!s.from||r[0]>=+s.from)&&(!s.to||r[0]<=+s.to)&&(!s.type||+s.type===r[3])&&(!s.model||r[8].includes([0,0,19,10,17][+s.model]))&&(!q||textHits.has(r[11])))
}
function update(){
 if(state.q && Object.values(state.taxa||{}).some(ids=>ids.length)){ $('#results').textContent=T('开放论文尚无研究细则索引，请清除研究设计、模型与研究细则后再查。','Study taxonomies are not indexed for open text. Clear study filters to search.');return }
 let pending=unavailable(state);if(pending.length){rows=[];selected='';$('#msg').textContent=T('所选分类尚未索引，未计算结果。','Selected categories are not indexed; no results calculated.');$('#results').innerHTML='<div class="note pending-results"><b>'+T('尚未索引，不能计算','Not indexed — no counts available')+'</b><p>'+pending.map(esc).join(' · ')+'</p><p>'+T('待真实文献重标后可进行交叉查询。这不是零篇文献。可选择现有索引标签继续浏览。','These selections will be searchable after reannotation. This does not mean zero studies. Choose existing indexed labels to continue.')+'</p></div>';return}
 rows=matches(state);$('#msg').textContent=v&&!v.key&&!v.rows?T('该子项没有独立计数，当前显示所属领域。','No separate count. Showing parent domain.'):'';show()
}
function show(){
 res=calc(rows,level,state.cross);let r=res
 let metrics=tags('匹配记录|命中领域|独立子项|当前层级配对','Records|Domains|Indexed topics|Pairs at this level')
 $('#results').innerHTML='<div class="metrics">'+[rows.length,r.d,r.f,r.edges.length].map((x,i)=>'<div><b>'+fmt(x)+'</b>'+metrics[i]+'</div>').join('')+'</div>'
 excerpts();if(!rows.length){$('#results').innerHTML+='<p class="note">'+T('没有匹配记录。请放宽条件。','No matches. Broaden the filters.')+'</p>';return}
 let yr=Object.entries(r.years),mx=Math.max(...Object.values(r.years))
 $('#results').innerHTML+='<div class="row"><div class="actions"><button id="net" aria-pressed="'+(!heat&&!compare)+'">'+T('共现网络','Network')+'</button><button id="heat" aria-pressed="'+heat+'">'+T('主题交叉热图','Topic comparison')+'</button><button id="compare" aria-pressed="'+compare+'">'+T('疾病 × 机制','Condition × mechanism')+'</button></div><div class="actions"><button id="domains" aria-pressed="'+!level+'">'+T('领域','Domains')+'</button><button id="fine" aria-pressed="'+level+'">'+T('独立子项','Indexed topics')+'</button></div></div><div id="view"></div><div id="detail" tabindex="-1"></div><p class="hint">'+T('本层级没有对应标签的记录：','Records without a tag at this level: ')+fmt(r.unassigned)+' · '+T('已有标签但缺研究设计：','Tagged but lacking a design group: ')+fmt(r.none)+' · <a href="'+link(5)+'">'+T('统计口径','Counting rules')+'</a></p><h2>'+T('匹配记录的发表年份','Publication year of matched records')+'</h2><div class="scroll"><div class="year" style="min-width:'+Math.max(yr.length*44,120)+'px">'+yr.map(([y,n])=>'<div>'+fmt(n)+'<i style="height:'+Math.max(2,100*n/mx)+'px"></i>'+y+'</div>').join('')+'</div>'
 let js=Array(C.journals.length).fill(0);for(let r of rows)js[r[7]]++
 $('#results').insertAdjacentHTML('beforeend','<details><summary>'+T('来源期刊','Journal sources')+' · '+js.filter(Boolean).length+'</summary>'+js.map((v,i)=>[v,i]).filter(([v])=>v).sort((a,b)=>b[0]-a[0]).map(([v,i])=>'<p>'+esc(C.journals[i])+' · '+fmt(v)+'</p>').join('')+'</details>')
 $('#domains').disabled=!!state.cross;for(let k of ['net','heat','compare','domains','fine'])$('#'+k).onclick=()=>{if(['net','heat','compare'].includes(k)){heat=k==='heat';compare=k==='compare';if(compare&&state.topic)level=true}else level=k==='fine';selected='';show()}
 if(compare&&level&&state.domain&&!(state.extraTopics||[]).length&&!exact.some(n=>n.code.split('.')[0]===state.domain&&(!state.cross||n.cross))){$('#view').textContent=T('本领域仅有领域统计。','Only domain counts are available here.');return}
 if(!r.nodes.length){$('#view').textContent=T('本层级无可独立统计的标签，请切换层级。','No indexed tags at this level. Switch level.');return}
 if(compare)gridCompare();else if(heat)matrix();else graph()
 if(selected)inspect(selected,false)
}
function matrix(){
 const axOptions=[['legacy',T('现有研究设计标签','Existing design labels')],...Object.entries(taxAxes).map(([id,a])=>[id,T(a[1],a[0])])];
 const roots=matrixAxis==='legacy'?[]:taxChildren(matrixAxis), parents=matrixAxis==='legacy'?[]:Object.values(studyNodes).filter(n=>n.axis===matrixAxis&&taxChildren(matrixAxis,n.id).length);
 if(matrixParent&&!parents.some(n=>n.id===matrixParent))matrixParent='';
 const columns=matrixAxis==='legacy'?C.methods.map((m,i)=>({key:String(i),label:name(m),indexed:true,has:r=>r[2].includes(i+1)})):
  (matrixParent?taxChildren(matrixAxis,matrixParent):roots).map(n=>({key:'x'+n.id,label:taxName(n.id),indexed:taxStatus(n.id)!=='unindexed',status:taxStatusText(n.id),has:(r,k)=>taxRecordHas(r,n.id,[k])}));
 const counts=Object.fromEntries(res.nodes.map(n=>[n.code,columns.map(()=>0)]));
 for(let r of rows)for(let k of level?r[6]:r[5].map(i=>'M'+i))if(counts[k])columns.forEach((c,j)=>{if(c.indexed&&c.has(r,k))counts[k][j]++});
 let mx=Math.max(1,...Object.values(counts).flat());
 $('#view').innerHTML='<div class="matrix-controls"><label>'+T('交叉比较维度','Compare topics by')+'<select id="matrix-axis">'+axOptions.map(([k,a])=>'<option value="'+k+'">'+esc(a)+'</option>').join('')+'</select></label>'+(parents.length?'<label>'+T('展开具体分类','Expand a category')+'<select id="matrix-parent">'+options(parents.map(n=>[n.id,taxPath(n.id).map(taxName).join(' › ')]),T('一级分类','First level'))+'</select></label>':'')+'</div><p class="hint">'+T('每格为同时匹配两项标签的记录数；同一记录可多归属。— 表示尚未索引，不是零篇。现有标签共现不证明效应或因果。','Each cell counts records matching both tags; categories may overlap. A dash means not indexed, not zero studies. Tag overlap is not evidence of an effect or causation.')+'</p><div class="scroll"><table><thead><tr><th>'+T('主题 / 记录','Topic / records')+'</th>'+columns.map(c=>'<th>'+esc(c.label)+(c.status?'<br><small>'+esc(c.status)+'</small>':'')+'</th>').join('')+'</tr></thead><tbody>'+res.nodes.map(n=>'<tr><th><button class="compact" data-key="'+n.code+'">'+title(n)+' · '+fmt(res.grid[n.code].count)+'</button></th>'+columns.map((c,j)=>{let x=counts[n.code][j],l=Math.ceil(6*x/mx);return c.indexed?'<td style="background:'+(palette[l-1]||'#fff')+';color:'+(l===6?'white':'#081630')+'"><button style="font-weight:700;font-size:19px" data-key="'+n.code+':'+c.key+'">'+fmt(x)+'</button></td>':'<td class="not-indexed-cell" aria-label="'+T('尚未索引','Not indexed')+'">—</td>'}).join('')+'</tr>').join('')+'</tbody></table></div>';
 $('#matrix-axis').value=matrixAxis;$('#matrix-axis').onchange=()=>{matrixAxis=$('#matrix-axis').value;matrixParent='';selected='';$('#detail').innerHTML='';matrix()};
 if($('#matrix-parent')){$('#matrix-parent').value=matrixParent;$('#matrix-parent').onchange=()=>{matrixParent=$('#matrix-parent').value;selected='';$('#detail').innerHTML='';matrix()}}
 bind($('#view'))
}
function bind(el){el.querySelectorAll('[data-key]').forEach(x=>{x.onclick=()=>inspect(x.dataset.key,true);x.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();inspect(x.dataset.key,true)}}})}
function inspect(key,move){
 selected=key
 let [baseKey,di]=key.split('@'),[k,m]=baseKey.split(':'),a=k.split('|'),target=$('#detail'),links=res.edges.filter(([pair])=>pair.split('|').includes(k)),cols=C.methods.map(()=>0)
 let sourceRows=di===undefined?rows:matches({...state,topic:'',domain:'',extraTopics:[]});let list=sourceRows.filter(r=>(di===undefined||r[1].includes(+di))&&a.every(id=>level?r[6].includes(id):r[5].includes(+id.slice(1)))&&(m===undefined||(m[0]==='x'?taxRecordHas(r,m.slice(1),a):r[2].includes(+m+1))))
 for(let r of list)for(let g of r[2])cols[g-1]++
 target.innerHTML='<div class="note"><b>'+(di===undefined?'':disease(+di)+' × ')+a.map(x=>title(by(x))).join(' × ')+(m===undefined?'':' × '+(m[0]==='x'?taxName(m.slice(1)):name(C.methods[m])))+'</b><p>'+fmt(list.length)+T(' 条共同命中记录。仅代表标签共现。',' matching records. Tag overlap alone does not establish an effect.')+'</p><details><summary>'+T('研究设计分布（可重叠）','Study designs (overlap possible)')+'</summary>'+cols.map((x,i)=>name(C.methods[i])+' · '+fmt(x)).join('<br>')+'</details>'+(a.length===1&&m===undefined&&di===undefined?'<h3>'+T('全部共现配对','All shared pairs')+' · '+links.length+'</h3>'+links.map(([p,n])=>'<button class="compact" data-key="'+p+'">'+title(by(p.split('|').find(o=>o!==k)))+' · '+fmt(n)+'</button>').join(' '):'')+'<p><a href="'+'#subset'+'">'+T('核对匿名记录','Inspect anonymous records')+'</a></p><div id="subset"></div></div>'
 let at=0;function cards(){let end=Math.min(at+8,list.length);$('#subset').innerHTML=list.slice(at,end).map(r=>'<p class="muted">'+r[0]+' · '+(r[2].map(g=>name(C.methods[g-1])).join(' / ')||T('设计未分类','Design not assigned'))+' · '+r[5].map(x=>'M'+x).join(', ')+'</p>').join('')+(list.length?'<button id="prev" '+(!at?'disabled':'')+'>←</button> '+(at+1)+'–'+end+' / '+list.length+' <button id="next" '+(end>=list.length?'disabled':'')+'>→</button>':'')
 if(list.length){$('#prev').onclick=()=>{at-=8;cards()};$('#next').onclick=()=>{at+=8;cards()}}}
 $('#detail a').onclick=e=>{e.preventDefault();cards()};$('#detail a').href='#subset'
 bind(target);if(!heat&&!compare)paint()
 if(move)target.scrollIntoView({block:'nearest'})
}
const shortCN='遗传|神经发育|突触网络|神经信号|睡眠节律|应激轴|免疫与胶质|自身抗体|神经感染|能量代谢|蛋白稳态|微环境|脑血管|脑脊液|肠脑轴|药理毒性|环境暴露|临床表型|干预|测量与模型'.split('|')
const shortEN='Genetics|Development|Synapses|Signalling|Sleep|HPA axis|Neuroimmunity|Autoantibodies|Neuroinfection|Bioenergetics|Proteostasis|Microenvironment|Brain vessels|CSF flow|Gut–brain axis|Drug toxicity|Exposures|Phenotypes|Interventions|Measurements'.split('|')
const fineCN='突触可塑性|脑电振荡|网络连接|灰质结构|多巴胺|谷氨酸|GABA|皮质醇|细胞因子|犬尿氨酸|自身抗体|线粒体|氧化还原|脑能量|血脑屏障|类淋巴|肠道菌群|应激|行为干预'.split('|')
const fineEN='Plasticity|Oscillations|Connectivity|Grey matter|Dopamine|Glutamate|GABA|Cortisol|Cytokines|Kynurenine|Autoantibodies|Mitochondria|Redox|Brain energy|BBB|Glymphatic|Microbiome|Stress|Behaviour'.split('|')
function short(n){return level?(zh?fineCN:fineEN)[exact.indexOf(n)]:(zh?shortCN:shortEN)[domains.indexOf(n)]}
function paint(){
 let svg=$('#chart');if(!svg)return
 let w=svg.clientWidth-48,h=svg.clientHeight-30,N=res.nodes.length,col=Math.min(N,w<510?3:Math.min(6,Math.ceil(Math.sqrt(N*w/h*.65)))),nr=Math.ceil(N/col),dx=w/col,dy=h/nr,rad=Math.min(34,dx*.32,Math.max(9,Math.min(dy*.32,(dy-21)/2))),p={}
 res.nodes.forEach((n,i)=>p[n.code]=[dx*(i%col+.5+(Math.floor(i/col)===nr-1?(col*nr-N)/2:0)),dy*(Math.floor(i/col)+.45)])
 let a=selected.split('|'),edges=res.edges.slice(0,30)
 if(selected)edges=res.edges.filter(([k])=>k===selected||k.split('|').includes(selected))
 let max=res.edges.length?res.edges[0][1]:1
 let markup=edges.map(([k,count],i)=>{let [x,y]=k.split('|'),[u,v]=p[x],[X,Y]=p[y];let len=Math.hypot(X-u,Y-v),bend=(i%2?1:-1)*Math.min(43,len*.16)
 let d='M'+u+' '+v+' Q'+((u+X)/2+(Y-v)*bend/len)+' '+((v+Y)/2-(X-u)*bend/len)+' '+X+' '+Y
 return '<path tabindex="0" role="button" class="wire" data-key="'+k+'" fill="none" d="'+d+'"><title>'+x+' × '+y+' · '+count+'</title></path><path class="edge '+(selected?'hot':'')+'" fill="none" stroke-width="'+(1+4*Math.sqrt(count/max))+'" d="'+d+'"/>'}).join('')
 for(let n of res.nodes){
 let k=n.code,[x,y]=p[k],label=short(n),size=Math.min(14,(dx-5)/(label.length*(zh?1:.59))),fs=Math.min(13,rad*.53)
 markup+='<g tabindex="0" role="button" data-key="'+k+'" class="node '+(a.includes(k)?'hot ':'')+(n.cross?'cross':'')+'" transform="translate('+x+' '+y+')"><title>'+title(n)+'</title><circle r="'+rad+'"/><text y="-2" style="font-size:'+fs+'px">'+k+'</text><text y="'+(fs+.5)+'" style="font-size:'+fs+'px">'+fmt(res.grid[k].count)+'</text><rect x="'+(-(dx-2)/2)+'" y="'+(rad+2)+'" width="'+(dx-2)+'" height="17" rx="4" fill="#fbfcff"/><text class="label" style="font-size:'+size+'px" y="'+(rad+15)+'">'+label+'</text></g>'
 }
 svg.innerHTML='<g id="scene">'+markup+'</g>';transform();bind(svg)
}
function transform(){if(!$('#scene'))return;$('#scene').setAttribute('transform','translate('+tx+' '+ty+') scale('+scale+')');$('#percent').textContent=Math.round(scale*100)+'%'}
function fit(){scale=1;tx=ty=0;paint()}
function zoom(f,x,y){let s=Math.min(4,Math.max(.5,scale*f));tx=x-(x-tx)*s/scale;ty=y-(y-ty)*s/scale;scale=s;transform()}
function graph(){
 let n=res.edges.length,l=Math.min(n,30)
 $('#view').innerHTML='<p class="hint">'+T('当前有 '+n+' 对主题共享至少一条记录。总览按共同记录数从高到低显示 '+l+' 对。未画线不代表没有共现。点击节点查看其全部配对。','Under these filters '+n+' pairs share records. The overview draws the top '+l+' by shared count. Select any node for all pairs, including omitted links.')+'</p><div id="viewport"><svg id="chart" aria-label="'+T('文献共现网络','Record co-occurrence network')+'"></svg><div class="tools">'+tags('放大|缩小|适应窗口|全屏或退出|返回总览','Zoom in|Zoom out|Fit|Toggle full screen|Overview').map((x,i)=>'<button aria-label="'+x+'" title="'+x+'" id="tool'+i+'">'+['+','−','⊡','⛶','↺'][i]+'</button>').join('')+'</div><output id="percent"></output></div><p class="hint">'+T('圆内为记录数。实线越粗，共同记录越多。紫圈表示有跨域证据的子项。共现不能证明因果。拖动平移，Ctrl + 滚轮或双指缩放。','Nodes count records. Thicker solid lines mean more shared records. Purple rings mark documented cross-domain topics. Co-occurrence does not imply causation. Drag to pan, Ctrl + wheel or pinch to zoom.')+'</p><details><summary>'+T('所有节点与连线','All nodes and links')+'</summary><div id="keys"></div></details>'
 let b=$('#viewport'),s=$('#chart');$('#keys').innerHTML=res.nodes.map(n=>'<button class="compact" data-key="'+n.code+'">'+title(n)+' · '+fmt(res.grid[n.code].count)+'</button>').join(' ')+'<hr>'+res.edges.map(([k,v])=>'<button class="compact" data-key="'+k+'">'+k.replace('|',' × ')+' · '+fmt(v)+'</button>').join(' ');bind($('#keys'))
 fit();for(let i of [0,1])$('#tool'+i).onclick=()=>zoom(i?.8:1.25,b.clientWidth/2,b.clientHeight/2)
 $('#tool2').onclick=fit;$('#tool4').onclick=()=>{selected='';$('#detail').innerHTML='';fit()}
 $('#tool3').onclick=async()=>{if(document.fullscreenElement){await document.exitFullscreen();return}if(!b.classList.contains('full')&&b.requestFullscreen)try{await b.requestFullscreen();return}catch(e){}b.classList.toggle('full');fit()}
 s.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();let r=s.getBoundingClientRect();zoom(Math.exp(Math.max(-.14,Math.min(.14,-e.deltaY*.001))),e.clientX-r.left,e.clientY-r.top)},{passive:false})
 let last=null,moved=false,down=null
 function pos(e){let r=s.getBoundingClientRect(),a=e.touches||[e],x=a[0],y=a[1]||x;return [(x.clientX+y.clientX)/2-r.left,(x.clientY+y.clientY)/2-r.top,Math.hypot(x.clientX-y.clientX,x.clientY-y.clientY)]}
 function begin(e){down=last=pos(e);moved=!!last[2]}
 function drag(e){if(!last)return;let a=pos(e);if(!moved&&Math.hypot(a[0]-down[0],a[1]-down[1])<4)return;moved=true;tx+=a[0]-last[0];ty+=a[1]-last[1];if(a[2]&&last[2])zoom(a[2]/last[2],a[0],a[1]);last=a;transform()}
 s.onmousedown=e=>{if(!e.button){begin(e);e.preventDefault()}};window.onmousemove=drag;window.onmouseup=()=>last=null
 s.style.touchAction='none';s.ontouchstart=begin;s.ontouchmove=drag;s.ontouchend=s.ontouchcancel=()=>last=null
 s.addEventListener('click',e=>{if(moved){e.stopPropagation();moved=false}},true)
}
window.onresize=fit;document.onfullscreenchange=fit;document.onkeydown=e=>{if(e.key==='Escape'&&$('#viewport')){$('#viewport').classList.remove('full');fit()}}
let textIndex=[]
let lastText=null, textHits=new Map(), latestPos=0
function contentMatches(q){
 if(lastText===q)return
 const found=new Map()
 if(q){
 const re=new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\s+/g,'\\s+'),'iu')
 textIndex.forEach((fields,i)=>{const a=[];fields.forEach((s,j)=>{const m=re.exec(s);if(m)a.push([j,m.index,m[0].length])});if(a.length)found.set(i,a)})
 }
 textHits=found;lastText=q
}
function excerpts(){
 const q=(state.q||'').trim().toLowerCase()
 if(!q)return
 contentMatches(q)
 const names=tags('标题|摘要|关键词|MeSH|正文','Title|Abstract|Keywords|MeSH|Body')
 let root=document.createElement('section');root.className='hitbox'
 $('#results').querySelector('.metrics').after(root)
 let list=rows.slice().sort((a,b)=>textHits.get(a[11])[0][0]-textHits.get(b[11])[0][0])
 let pos=0
 function paintHits(){
 root.innerHTML='<p>'+T('开放论文 323 篇 · 独立于历史图谱。疾病与机制为词表候选，未核验出版警示。','323 open papers · Separate from historical atlas. Provisional term tags. Publication alerts not verified.')+'</p><b>'+T('文献内容包含','Contains')+' “'+esc(q)+'” · '+fmt(list.length)+'</b><p>'+T('全库文字命中 ','Text hits before filters ')+fmt(textHits.size)+' · '+T('筛选后 ','After filters ')+fmt(list.length)+'</p>'
 if(!list.length){root.insertAdjacentHTML('beforeend',T('未命中可检索文本，不能据此判断没有相关研究。','No indexed text matched. Coverage is incomplete.'));return}
 for(let r of list.slice(pos,pos+10)){
 let [f,id,doi,design,lic,credit,pmc]=docs[r[11]],parts=textHits.get(r[11])
 let p=parts.map(([j,i,n])=>'<p><b>'+names[j]+(j===4?' ¶'+f[j].slice(0,i).split('\n').length:'')+'</b> '+(i>90?'…':'')+esc(f[j].slice(Math.max(0,i-90),i))+'<mark>'+esc(f[j].slice(i,i+n))+'</mark>'+esc(f[j].slice(i+n,i+n+125))+(i+n+125<f[j].length?'…':'')+'</p>').join('')
 root.insertAdjacentHTML('beforeend','<article><strong>'+esc(f[0])+'</strong><p>'+esc(C.journals[r[7]])+' · '+r[0]+' · '+(/^\d+$/.test(id)?'<a target="_blank" rel="noreferrer" href="https://pubmed.ncbi.nlm.nih.gov/'+id+'/">PMID '+id+'</a>':'')+' '+esc(doi)+'</p>'+p+'<small>'+esc(credit)+' · <a href="https://pmc.ncbi.nlm.nih.gov/articles/'+pmc+'/" target="_blank" rel="noreferrer">'+pmc+'</a> · <a href="'+esc(lic)+'" rel="noreferrer" target="_blank">CC BY</a> · '+T('提取及重排文本','Extracted and reformatted text')+'</small><details><summary>'+T('阅读已有文本','Read available text')+'</summary><p>'+esc(design)+'</p>'+f.slice(1).map((s,k)=>s?'<h4>'+names[k+1]+'</h4><p style="white-space:pre-line">'+esc(s)+'</p>':'').join('')+'<small>'+esc(credit)+' '+esc(lic)+'</small></details></article>')
 }
 root.insertAdjacentHTML('beforeend','<button id="hitPrev">'+T('上一页','Previous')+'</button> '+(pos+1)+'–'+Math.min(pos+10,list.length)+' <button id="hitNext">'+T('下一页','Next')+'</button>')
 for(let [k,n] of [['hitPrev',-10],['hitNext',10]]){let b=$('#'+k);b.disabled=pos+n<0||pos+n>=list.length;b.onclick=()=>{pos+=n;paintHits();root.scrollIntoView()}}
 }
 paintHits()
}

let ready=false,docs=[],openRows=[]
;(async()=>{
 try {
 const raw=Uint8Array.from(atob(window.oaChunks.join('')),x=>x.charCodeAt(0))
 const [journals,r,d]=await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).json()
 if(d.length!==323||r.length!==323)throw Error('Incomplete')
 C.journals=journals;openRows=r;docs=d;textIndex=d.map(x=>x[0]);ready=true
 }catch(e){console.warn('Open text unavailable')}
 start()
})()
