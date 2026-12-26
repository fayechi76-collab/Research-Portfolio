'use strict';
let params=new URLSearchParams(location.search), heat=params.get('view')==='heat',level=false,selected='',state={},res,rows=[],scale=1,tx=0,ty=0,filterKeys=['dis','topic','method','from','to','type','q','model','journal'],v=by(params.get('node'));
if(v){state.topic=v.rows||v.key?v.code:v.code.split('.')[0];level=!!v.key}
const data=window.atlasRows,options=(a,first)=>'<option value="">'+first+'</option>'+a.map(([k,n])=>'<option value="'+k+'">'+esc(n)+'</option>').join('')
function render(){
 let any=T('全部','All'), list=domains.flatMap(g=>[g,...g.rows.filter(r=>r.key)])
 let sel=(k,l,a)=>'<label>'+l+'<select id="'+k+'">'+options(a,any)+'</select></label>'
 let years=Array.from({length:21},(_,i)=>[2006+i,String(2006+i)])
 $('main').innerHTML='<h1>'+T('机制文献共现图谱','Mechanism co-occurrence atlas')+'</h1><form id="filters"><div class="filters">'+sel('dis',T('疾病','Disorder'),C.dis.map((n,i)=>[i,name(n)]))+sel('topic',T('领域或子项','Domain or topic'),list.map(n=>[n.code,title(n)]))+sel('method',T('研究设计','Study design'),C.methods.map((n,i)=>[i+1,name(n)]))+sel('from',T('起始年份','From'),years)+sel('to',T('结束年份','Through'),years)+sel('type',T('文献类型','Publication type'),tags('综述或综合|原始研究候选或二次分析|其他或不明确','Review or synthesis|Original candidate or secondary analysis|Other or unclear').map((x,i)=>[i+1,x]))+'</div><details id="more"><summary>'+T('更多条件','More filters')+'</summary><div class="filters"><label>'+T('主题名称、编号或同义词','Topic, code or synonym')+'<input id="q" type="search" placeholder="M3, GABA, sleep"></label>'+sel('journal',T('来源期刊','Journal'),C.journals.map((x,i)=>[i,x]))+sel('model',T('研究对象标签（可识别部分）','Model tag, where identified'),tags('动物实验|体外实验|离体研究|人体尸检','Animal experiment|In vitro|Ex vivo|Human postmortem').map((s,i)=>[i+1,s]))+'</div><label><input id="cross" type="checkbox"> '+T('仅显示有交叉证据的子项','Show cross-domain nodes only')+'</label> <label><input id="alert" type="checkbox" checked> '+T('排除出版警示','Exclude publication alerts')+'</label></details><div class="actions"><button class="primary" type="submit">'+T('搜索','Search')+'</button><button type="button" id="reset">'+T('重置','Reset')+'</button><span role="status" id="msg" class="muted"></span></div></form><div id="results"></div>'
 for(let k of filterKeys)$('#'+k).value=state[k]||''
 $('#cross').checked=!!state.cross;$('#alert').checked=state.alert!==false;$('#more').open=!!(state.journal||state.cross||state.model||state.q||v&&!v.rows&&!v.key||!$('#alert').checked)
 $('#filters').oninput=()=>$('#msg').textContent=T('条件已修改，请搜索以更新结果。','Search to apply changes.')
 $('#filters').onsubmit=e=>{e.preventDefault();let next={};for(let k of filterKeys)next[k]=$('#'+k).value.trim()
 if(next.from&&next.to&&next.from>next.to){$('#msg').textContent=T('年份顺序有误，保留上次结果。','Invalid year range. Previous results retained.');return}
 state=next;state.cross=$("#cross").checked;state.alert=$('#alert').checked;v=null;selected='';if(state.topic)level=state.topic.includes('.');if(state.cross)level=true;update()}
 $('#reset').onclick=()=>{state={};level=heat=false;selected='';v=null;history.replaceState(null,'',location.pathname+location.hash);render()}
 update()
}
function matches(s){
 let q=(s.q||'').toLowerCase(),keys=new Set(),orig=new Set()
 if(q){
 for(let n of domains.concat(exact))if(/^m\d+(\.\d+)?$/.test(q)?n.code.toLowerCase()===q:(n.zh+' '+n.en).toLowerCase().includes(q))keys.add(n.code)
 C.names.forEach((n,i)=>{if(!/^m\d/.test(q)&&[n.zh,n.en,...n.alias].some(w=>w.toLowerCase().includes(q)))orig.add(i)})
 }
 let code=s.topic,has=(r,k)=>k.includes('.')?r[6].includes(k):r[5].includes(+k.slice(1))
 return data.filter(r=>(!s.cross||r[6].some(k=>by(k).cross))&&(s.alert===false||!r[4])&&(!s.journal||r[7]===+s.journal)&&(!s.dis||r[1].includes(+s.dis))&&(!s.method||r[2].includes(+s.method))&&(!s.from||r[0]>=+s.from)&&(!s.to||r[0]<=+s.to)&&(!s.type||+s.type===r[3])&&(!code||has(r,code))&&(!s.model||r[8].includes([0,0,19,10,17][+s.model]))&&(!q||r[9].some(i=>orig.has(i))||r[6].some(k=>keys.has(k))||r[5].some(k=>keys.has('M'+k))))
}
function update(){
 rows=matches(state);$('#msg').textContent=v&&!v.key&&!v.rows?T('该子项没有独立计数，当前显示所属领域。','No separate count. Showing parent domain.'):'';show()
}
function show(){
 res=calc(rows,level,state.cross);let r=res
 let metrics=tags('匹配记录|命中领域|独立子项|当前层级配对','Records|Domains|Indexed topics|Pairs at this level')
 $('#results').innerHTML='<div class="metrics">'+[rows.length,r.d,r.f,r.edges.length].map((x,i)=>'<div><b>'+fmt(x)+'</b>'+metrics[i]+'</div>').join('')+'</div>'
 if(!rows.length){$('#results').innerHTML+='<p class="note">'+T('没有匹配记录。请放宽条件。','No matches. Broaden the filters.')+'</p>';return}
 let yr=Object.entries(r.years),mx=Math.max(...Object.values(r.years))
 $('#results').innerHTML+='<div class="row"><div class="actions"><button id="net" aria-pressed="'+!heat+'">'+T('共现网络','Network')+'</button><button id="heat" aria-pressed="'+heat+'">'+T('热图','Heatmap')+'</button></div><div class="actions"><button id="domains" aria-pressed="'+!level+'">'+T('领域','Domains')+'</button><button id="fine" aria-pressed="'+level+'">'+T('独立子项','Indexed topics')+'</button></div></div><div id="view"></div><div id="detail" tabindex="-1"></div><p class="hint">'+T('本层级没有对应标签的记录：','Records without a tag at this level: ')+fmt(r.unassigned)+' · '+T('已有标签但缺研究设计：','Tagged but lacking a design group: ')+fmt(r.none)+' · <a href="'+link(5)+'">'+T('统计口径','Counting rules')+'</a></p><h2>'+T('匹配记录的发表年份','Publication year of matched records')+'</h2><div class="scroll"><div class="year" style="min-width:'+Math.max(yr.length*44,120)+'px">'+yr.map(([y,n])=>'<div>'+fmt(n)+'<i style="height:'+Math.max(2,100*n/mx)+'px"></i>'+y+'</div>').join('')+'</div>'
 let js=Array(C.journals.length).fill(0);for(let r of rows)js[r[7]]++
 $('#results').insertAdjacentHTML('beforeend','<details><summary>'+T('来源期刊','Journal sources')+' · '+js.filter(Boolean).length+'</summary>'+js.map((v,i)=>[v,i]).filter(([v])=>v).sort((a,b)=>b[0]-a[0]).map(([v,i])=>'<p>'+esc(C.journals[i])+' · '+fmt(v)+'</p>').join('')+'</details>')
 $('#domains').disabled=!!state.cross;for(let k of ['net','heat','domains','fine'])$('#'+k).onclick=()=>{if(k==='net'||k==='heat')heat=k==='heat';else level=k==='fine';selected='';show()}
 if(!r.nodes.length){$('#view').textContent=T('本层级无可独立统计的标签，请切换层级。','No indexed tags at this level. Switch level.');return}
 if(heat)matrix();else graph()
 if(selected)inspect(selected,false)
}
function matrix(){
 let mx=Math.max(1,...res.nodes.flatMap(n=>res.grid[n.code].m))
 $('#view').innerHTML='<p class="hint">'+T('每格为同时具有该主题和研究设计标签的记录数，允许重复归属。按当前最大值等距分六档，白色为零。','Each cell counts records with both tags. Cells overlap. Six equal intervals up to the current maximum, white for zero.')+' '+fmt(mx)+'</p><div class="scroll"><table><thead><tr><th>'+T('主题 / 记录','Topic / records')+'</th>'+C.methods.map(m=>'<th>'+name(m)+'</th>').join('')+'</tr></thead><tbody>'+res.nodes.map(n=>'<tr><th><button class="compact" data-key="'+n.code+'">'+title(n)+' · '+fmt(res.grid[n.code].count)+'</button></th>'+res.grid[n.code].m.map((x,i)=>{let l=Math.ceil(6*x/mx);return '<td style="background:'+(palette[l-1]||'#fff')+';color:'+(l===6?'white':'#081630')+'"><button style="font-weight:700;font-size:19px" data-key="'+n.code+':'+i+'">'+fmt(x)+'</button></td>'}).join('')+'</tr>').join('')+'</tbody></table></div>'
 bind($('#view'))
}
function bind(el){el.querySelectorAll('[data-key]').forEach(x=>{x.onclick=()=>inspect(x.dataset.key,true);x.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();inspect(x.dataset.key,true)}}})}
function inspect(key,move){
 selected=key
 let [k,m]=key.split(':'),a=k.split('|'),target=$('#detail'),links=res.edges.filter(([pair])=>pair.split('|').includes(k)),cols=C.methods.map(()=>0)
 let list=rows.filter(r=>a.every(id=>level?r[6].includes(id):r[5].includes(+id.slice(1)))&&(m===undefined||r[2].includes(+m+1)))
 for(let r of list)for(let g of r[2])cols[g-1]++
 target.innerHTML='<div class="note"><b>'+a.map(x=>title(by(x))).join(' × ')+(m===undefined?'':' × '+name(C.methods[m]))+'</b><p>'+fmt(list.length)+T(' 条共同命中记录。仅代表标签共现。',' matching records. Tag overlap alone does not establish an effect.')+'</p><details><summary>'+T('研究设计分布（可重叠）','Study designs (overlap possible)')+'</summary>'+cols.map((x,i)=>name(C.methods[i])+' · '+fmt(x)).join('<br>')+'</details>'+(a.length===1&&m===undefined?'<h3>'+T('全部共现配对','All shared pairs')+' · '+links.length+'</h3>'+links.map(([p,n])=>'<button class="compact" data-key="'+p+'">'+title(by(p.split('|').find(o=>o!==k)))+' · '+fmt(n)+'</button>').join(' '):'')+'<p><a href="'+link(4,'?node='+a.join(','))+'">'+T('核对匿名记录','Inspect anonymous records')+'</a></p><div id="subset"></div></div>'
 let at=0;function cards(){let end=Math.min(at+8,list.length);$('#subset').innerHTML=list.slice(at,end).map(r=>'<p class="muted">'+r[0]+' · '+(r[2].map(g=>name(C.methods[g-1])).join(' / ')||T('设计未分类','Design not assigned'))+' · '+r[5].map(x=>'M'+x).join(', ')+'</p>').join('')+(list.length?'<button id="prev" '+(!at?'disabled':'')+'>←</button> '+(at+1)+'–'+end+' / '+list.length+' <button id="next" '+(end>=list.length?'disabled':'')+'>→</button>':'')
 if(list.length){$('#prev').onclick=()=>{at-=8;cards()};$('#next').onclick=()=>{at+=8;cards()}}}
 $('#detail a').onclick=e=>{e.preventDefault();cards()};$('#detail a').href='#subset'
 bind(target);if(!heat)paint()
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
start()
