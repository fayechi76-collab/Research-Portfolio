'use strict';
// Each picker has a current branch selection plus any pinned selections. All selections are real criteria,
// not silently ignored. Parents match descendants only when a validated index is available.
let taxPick={}, extraPick={};
const modeText=(a,b)=>T(a,b);
function taxStatusText(id){
 const v=taxStatus(id);
 return v==='unindexed'?T('尚未索引','Not indexed'):v==='legacy'?T('现有标签','Existing tag'):v==='partial'?T('部分索引','Partial index'):T('已索引','Indexed');
}
function taxOpt(n){return '<option value="'+esc(n.id)+'">'+esc(name(n))+' · '+taxStatusText(n.id)+'</option>'}
function updateStudyFacetCounts(s){
 for(let axis of ['design','model']){
  let el=$('#tax-'+axis);if(!el)continue;
  const unified=useOpen(s)||s.scope!=='history';
  const base={...s,scope:unified?'':'history',taxa:{...(s.taxa||{}),[axis]:[]}};
  // When inspecting novel facets, use unified collection. Legacy options are unavailable there.
  const blocked=unavailable(base).length;
  const rs=blocked?[]:matches(base);
  const c={};
  if(unified&&!blocked)for(const r of rs){const seen=new Set((r[10]?.[axis]||[]).flatMap(taxPath));for(const id of seen)c[id]=(c[id]||0)+1}
  for(const opt of el.querySelectorAll('option[value]')){
   const id=opt.value,n=studyNodes[id];if(!n||n.axis!==axis)continue;
   if(!unified&&!n.legacy){opt.textContent=name(n)+' · '+T('统一库候选','Unified index only');continue}
   if(unified&&n.legacy){opt.textContent=name(n)+' · '+T('历史库','Historical only');continue}
   if(!blocked&&unified&&taxStatus(id)==='partial')opt.textContent=name(n)+' · '+fmt(c[id]||0)+T('（候选，部分）',' (partial candidates)');
   else if(!blocked&&!unified&&n.legacy)opt.textContent=name(n)+' · '+fmt(rs.filter(r=>taxRecordHas(r,id)).length);
   else opt.textContent=name(n)+' · '+taxStatusText(id)
  }
 }
}
const unselected=(s)=>'<option value="">'+esc(s)+'</option>';
function taxonomyMarkup(axis){return '<div class="tax-picker" id="tax-'+axis+'"></div>'}
function readTax(){
 let taxa={},taxModes={};
 for(let a of Object.keys(taxAxes)){
  let p=taxPick[a]||{chips:[],path:[],mode:'any'};
  taxa[a]=[...new Set(p.chips.concat(p.path.length?p.path[p.path.length-1]:[]))];
  taxModes[a]=p.mode;
 }
 return {taxa,taxModes};
}
function syncTax(axis){
 let el=$('#tax-'+axis);if(!el)return;
 let p=taxPick[axis], label=taxAxes[axis],roots=taxChildren(axis), fresh=roots.filter(n=>!n.legacy),old=roots.filter(n=>n.legacy);
 let choices=unselected(T('全部','All'))+(fresh.length?'<optgroup label="'+T('扩展分类','Expanded classification')+'">'+fresh.map(taxOpt).join('')+'</optgroup>':'')+(old.length?'<optgroup label="'+T('现有索引标签（可统计）','Existing indexed labels')+'">'+old.map(taxOpt).join('')+'</optgroup>':'');
 let html='<label>'+T(label[1],label[0])+'<select data-tax-depth="0" aria-label="'+esc(T(label[1],label[0]))+'">'+choices+'</select></label>';
 for(let depth=1;depth<=p.path.length;depth++){
  let children=taxChildren(axis,p.path[depth-1]);if(!children.length)break;
  let desc=depth===1?T('具体分类','Specific category'):T('进一步细分','Further detail');
  html+='<label class="tax-child">'+desc+'<select data-tax-depth="'+depth+'" aria-label="'+esc(T(label[1],label[0])+' · '+desc)+'">'+unselected(T('全部下级','All subcategories'))+children.map(taxOpt).join('')+'</select></label>';
 }
 if(p.path.length){
  let n=p.path[p.path.length-1],s=taxStatus(n);
  html+='<div class="tax-status '+s+'">'+taxStatusText(n)+(s==='unindexed'?T(' · 需完成重标后才能统计',' · requires reindexing before counts are available'):'')+'</div><button type="button" class="tax-add compact">'+T('添加另一项','Add another')+'</button>';
 }
 if(p.chips.length)html+='<div class="tax-chips">'+p.chips.map((id,i)=>'<button type="button" class="tax-chip" data-remove-tax="'+i+'" title="'+T('移除','Remove')+'">'+esc(taxName(id))+' ×</button>').join('')+'</div>';
 if(p.chips.length+(p.path.length?1:0)>1)html+='<label class="tax-match">'+T('多项匹配','Match selections')+' <select data-tax-mode><option value="any">'+T('任一（并集）','Any (OR)')+'</option><option value="all">'+T('全部（交集）','All (AND)')+'</option></select></label>';
 el.innerHTML=html;
 el.querySelectorAll('[data-tax-depth]').forEach(x=>{let i=+x.dataset.taxDepth;x.value=p.path[i]||'';x.onchange=()=>{p.path=p.path.slice(0,i);if(x.value)p.path.push(x.value);syncTax(axis);taxRefacet()}});
 let add=el.querySelector('.tax-add');if(add)add.onclick=()=>{let id=p.path[p.path.length-1];if(!p.chips.includes(id))p.chips.push(id);p.path=[];syncTax(axis);taxRefacet()};
 el.querySelectorAll('[data-remove-tax]').forEach(b=>b.onclick=()=>{p.chips.splice(+b.dataset.removeTax,1);syncTax(axis);taxRefacet()});
 let mode=el.querySelector('[data-tax-mode]');if(mode){mode.value=p.mode;mode.onchange=()=>{p.mode=mode.value;taxRefacet()}}
}
function taxRefacet(){facets();$('#msg').textContent=T('条件已修改，请搜索以更新结果。','Search to apply changes.')}
function initTax(){
 taxPick={};
 for(let axis of Object.keys(taxAxes)){
  let a=((state.taxa||{})[axis]||[]).filter(id=>studyNodes[id]&&studyNodes[id].axis===axis);
  taxPick[axis]={chips:a.slice(0,-1),path:a.length?taxPath(a[a.length-1]):[],mode:(state.taxModes||{})[axis]||'any'};
  syncTax(axis);
 }
}
function extraMarkup(){return '<details id="more-combinations"><summary>'+T('添加更多疾病或机制','Combine conditions or mechanisms')+'</summary><div class="filters"><div id="extra-dis"></div><div id="extra-topic"></div></div></details>'}
function extraChoices(axis){
 return axis==='dis'?C.dis.map((n,i)=>[String(i),disease(i)]):domains.concat(fine).map(n=>[n.code,title(n)+(n.key||n.rows?'':' · '+T('尚未索引','Not indexed'))]);
}
function syncExtra(axis){
 let el=$('#extra-'+axis),p=extraPick[axis], label=axis==='dis'?T('其他疾病标签','Additional conditions'):T('其他机制','Additional mechanisms');
 let html='<label>'+label+'<select data-extra-choice>'+options(extraChoices(axis),T('选择一项','Select one'))+'</select></label><button class="compact tax-add" type="button" data-extra-add>'+T('添加','Add')+'</button>';
 html+='<div class="tax-chips">'+p.ids.map((id,i)=>'<button type="button" class="tax-chip" data-extra-remove="'+i+'">'+esc(axis==='dis'?disease(+id):title(by(id)))+' ×</button>').join('')+'</div>';
 if(p.ids.length)html+='<label class="tax-match">'+T('与主选择的关系','Combine with primary selection')+'<select data-extra-mode><option value="any">'+T('任一（并集）','Any (OR)')+'</option><option value="all">'+T('全部（交集）','All (AND)')+'</option></select></label>';
 el.innerHTML=html;el.querySelector('[data-extra-add]').onclick=()=>{let v=el.querySelector('[data-extra-choice]').value;if(v!==''&&!p.ids.includes(v)){p.ids.push(v);syncExtra(axis);taxRefacet()}};
 el.querySelectorAll('[data-extra-remove]').forEach(b=>b.onclick=()=>{p.ids.splice(+b.dataset.extraRemove,1);syncExtra(axis);taxRefacet()});
 let mode=el.querySelector('[data-extra-mode]');if(mode){mode.value=p.mode;mode.onchange=()=>{p.mode=mode.value;taxRefacet()}}
}
function initExtra(){
 extraPick={dis:{ids:(state.extraDis||[]).slice(),mode:state.disMode||'any'},topic:{ids:(state.extraTopics||[]).slice(),mode:state.topicMode||'all'}};
 syncExtra('dis');syncExtra('topic');$('#more-combinations').open=!!(extraPick.dis.ids.length||extraPick.topic.ids.length);
}
function getExtra(){return {extraDis:extraPick.dis.ids.slice(),extraTopics:extraPick.topic.ids.slice(),disMode:extraPick.dis.mode,topicMode:extraPick.topic.mode}}
function conditionChoices(s){
 return [...new Set([...(s.dis!==''&&s.dis!==undefined?[+s.dis]:s.family!==''&&s.family!==undefined?sets[+s.family]:[]),...(s.extraDis||[]).map(Number)])]
}
function conditionMatch(r,s){
 let group=s.dis!==''&&s.dis!==undefined?[+s.dis]:s.family!==''&&s.family!==undefined?sets[+s.family]:[];
 let tests=(group.length?[r[1].some(i=>group.includes(i))]:[]).concat((s.extraDis||[]).map(i=>r[1].includes(+i)));
 return !tests.length||(s.disMode==='all'?tests.every(Boolean):tests.some(Boolean))
}
function selectedTopics(s){return [...new Set([s.topic||s.domain||'',...(s.extraTopics||[])].filter(Boolean))]}
function topicMatch(r,s){
 let test=selectedTopics(s);let yes=k=>k.includes('.')?r[6].includes(k):r[5].includes(+k.slice(1));
 return !test.length||(s.topicMode==='any'?test.some(yes):test.every(yes))
}
function unavailable(s){return taxPending(s).map(id=>taxName(id)).concat(selectedTopics(s).filter(id=>id.includes('.')&&!by(id).key).map(id=>title(by(id))))}
