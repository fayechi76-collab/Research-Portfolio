/* Public display layer. Original label vectors, parent ids and counts remain intact. */
window.AtlasTopics=(()=>{
 const data=window.MN_DATA;
 const names={
 M2:['神经发育与成熟','Neurodevelopment and maturation'],
 M3:['环境、营养与心理社会暴露','Environmental, nutritional and psychosocial exposures'],
 M9:['神经信号传递与神经元兴奋性','Neurotransmission and neuronal excitability'],
 M10:['神经可塑性与网络动力学','Neural plasticity and network dynamics'],
 M11:['细胞生物能量学与氧化还原稳态','Cellular bioenergetics and redox homeostasis'],
 M13:['微环境与理化稳态','Microenvironment and physicochemical homeostasis'],
 M14:['神经血管功能与血脑屏障','Neurovascular function and blood–brain barrier'],
 M17:['药理与毒理作用机制','Pharmacological and toxicological mechanisms'],
 M18:['旧 M18 · 表型、病程、缓解与干预','Legacy M18 · Phenotypes, course, remission and interventions'],
 M19:['旧 M19 · 测量、标志物与因果模型','Legacy M19 · Measurement, biomarkers and causal models']
 };
 const evidence=[
 [
  "plasticity",
  "M2 M10",
  "R01",
  "小鼠实验",
  "Mouse experiment",
  "提高 BDNF 表达使视觉皮层抑制性回路成熟和可塑性关键期结束提前。",
  "Earlier BDNF expression accelerated inhibitory maturation and closure of the visual cortical critical period."
 ],
 [
  "development",
  "M2 M10",
  "R01",
  "小鼠实验",
  "Mouse experiment",
  "同一实验观察到发育时序和突触可塑性变化。与上一节点共享研究，不能重复计为独立证据。",
  "Developmental timing and plasticity changed in the same experiment. Shared evidence, not an independent replication."
 ],
 [
  "microglia",
  "M6 M2",
  "R02",
  "小鼠实验",
  "Mouse experiment",
  "出生后发育期观察到小胶质细胞吞噬突触成分，支持其参与修剪。不能据此把 TSPO 信号等同于修剪。",
  "Microglia engulfed synaptic material during postnatal development. TSPO signal alone does not establish pruning."
 ],
 [
  "autoantibody",
  "M7 M6 M9",
  "R03",
  "患者抗体与神经元实验",
  "Patient antibodies in neuronal models",
  "抗 NMDAR 抗体促使受体内化，降低突触表面受体密度。仅适用于所检验的抗体。",
  "Anti-NMDAR antibodies caused receptor internalization and reduced surface receptor density in the model. This finding is antibody-specific."
 ],
 [
  "infection",
  "M8 M6 M7",
  "R04",
  "前瞻性队列",
  "Prospective cohort",
  "单纯疱疹脑炎后早期神经元抗体与后续自身免疫性脑炎相关。不能外推至所有感染。",
  "Early neuronal antibodies after herpes simplex encephalitis predicted subsequent autoimmune encephalitis in this cohort. Other infections were not tested."
 ],
 [
  "kynurenine",
  "M6 M9 M11",
  "R05",
  "机制综述",
  "Mechanistic review",
  "胶质细胞中的犬尿氨酸代谢产物可作用于递质受体及氧化还原过程。属于综述证据，未证明人类疾病因果。",
  "Glial kynurenine metabolites affect neurotransmitter receptors and redox processes. Review evidence does not establish human disease causality."
 ],
 [
  "hypoxia",
  "M13 M11",
  "R06",
  "大鼠感觉神经元实验",
  "Rat sensory neurons",
  "无氧条件下 MgATP 部分耗竭，由游离镁变化间接估计。不能直接外推至人脑。",
  "Anoxia partially depleted MgATP, inferred from free magnesium changes. Translation to the human brain is uncertain."
 ],
 [
  "glymphatic",
  "M15 M4",
  "R07 · R08",
  "小鼠实验 · 方向不一致",
  "Mouse experiments · conflicting results",
  "一项研究发现睡眠期 Aβ 清除加快，另一项发现荧光示踪剂清除减慢。测量对象和方法不同，只支持研究两者关系。",
  "Sleep increased amyloid-β clearance in one study and reduced fluorescent tracer clearance in another. Methods and endpoints differ. Direction remains unresolved."
 ]
];
 const byId=new Map(data.nodes.map(n=>[n.id,n]));
 const linksFor=new Map(evidence.filter(([id,ds,ref,z,e,claim,eng])=>byId.has(id)&&ds.split(' ').every(k=>byId.has(k))&&ref&&claim&&eng&&z&&e).map(row=>[row[0],row]));
 const order=['M1','M2','M10','M9','M4','M5','M6','M7','M8','M11','M12','M13','M14','M15','M16','M17','M3','M18','M19'];
 data.nodes.sort((a,b)=>(order.indexOf(a.parent||a.id)-order.indexOf(b.parent||b.id))||Number(!!a.parent)-Number(!!b.parent));
 names.therapy=['I1 干预 · 行为与运动','I1 Intervention · behaviour and exercise'];
 names.symptoms=['P1 临床症状与认知病程','P1 Symptoms and cognitive course'];
 names.M7=['神经自身免疫与自身免疫性脑炎','Neuronal autoimmunity and autoimmune encephalitis'];
 const links=new Map();
 for(const n of data.nodes){
 if(names[n.id])n.synonyms=[...(n.synonyms||[]),...names[n.id]];
 n.code=n.id;
 if(n.parent)n.code=n.parent+'.'+(1+data.nodes.filter(x=>x.parent===n.parent).indexOf(n));
 n.synonyms=[...(n.synonyms||[]),n.code,n.id];
 if(n.id==='glymphatic')n.synonyms.push('清除','脑清除','clearance','glymphatic');
 if(n.id==='sleep')n.synonyms.push('睡眠','NREM');
 if(n.id==='cytokine')n.synonyms.push('tnf','炎症','infliximab','英夫利西单抗');
 if(n.id==='autoantibody')n.synonyms.push('抗体','抗NMDAR','NMDAR');
 if(linksFor.has(n.id))links.set(n.id,linksFor.get(n.id)[1].split(' '));
 }
 const layer=id=>({M18:'legacy',M19:'legacy',M3:'exposure',stress:'exposure',symptoms:'clinical',therapy:'intervention'}[id]||'core');
 const fields=[['measurement','测量方法','Measurement method'],['biomarker','测量方法 › 生物标志物用途','Measurement methods › Biomarker role'],['model','竞争性因果模型','Competing causal model']];
 function card(id,zh){
 const [,ds,ref,z,e,claim,eng]=linksFor.get(id),l=zh?'zh':'en';
 return '<article style="border-left:3px solid #7655b6;padding:10px 15px;background:#faf9ff;color:#232948;border-radius:6px;overflow-wrap:anywhere"><b>'+byId.get(id)[l]+'</b><div style="font-size:14px;color:#60429b;margin:5px 0">'+ref+' · '+(zh?z:e)+'</div><div>'+(zh?claim:eng)+'</div><div style="font-size:13px;margin-top:8px">'+ds.split(' ').map(k=>byId.get(k)[l]).join(' / ')+'</div></article>'
 }
 function review(el,zh,mode='all'){
 const t=(z,e)=>zh?z:e;
 const sections={
 bio:[t('测量方法 › 生物标志物','Measurement methods › Biomarkers'),t('R04 · 神经元自身抗体检测。单纯疱疹脑炎后 3 周内检出抗体与后续自身免疫性脑炎相关（OR 11.5，95% CI 2.7–48.8）。用途为风险预测，估计不精确。另见 R03，抗 NMDAR 抗体在实验中参与受体内化。两项证据不能合并推断临床中介作用。','R04 · Neuronal antibody testing within three weeks of herpes simplex encephalitis was associated with later autoimmune encephalitis (OR 11.5, 95% CI 2.7–48.8). Risk marker with substantial uncertainty. R03 supports a mechanistic role for anti-NMDAR antibodies in a model. Clinical mediation remains unproven.')],
 intervention:[t('干预领域','Intervention domain'),t('R09 · 早期帕金森病，445 人随机延迟启动试验。','R09 · Early Parkinson’s disease, 445 participants in a randomized delayed-start trial.')+'<p><b>'+t('干预手段','Intervention')+'</b> · '+t('早期或延迟开始左旋多巴／卡比多巴治疗。','Earlier versus delayed levodopa/carbidopa.')+'</p><p><b>'+t('干预结果','Outcome')+'</b> · '+t('第 80 周 UPDRS 变化组间差 1.0 分（95% CI −1.5 至 3.5），未显示疾病修饰作用。','Week 80 UPDRS change differed by 1.0 point (95% CI −1.5 to 3.5). No disease-modifying effect demonstrated.')+'</p><p><b>'+t('不良反应与安全性','Adverse effects and safety')+'</b> · '+t('异动症及运动波动发生率组间无显著差异，不能解释为未发生。','Dyskinesia and motor fluctuations did not differ significantly between groups. This does not imply zero events.')+'</p>'],
 disease:[t('神经自身免疫 › 自身免疫性脑炎','Neuronal autoimmunity › Autoimmune encephalitis'),t('R10 · 诊断框架。疾病可从免疫机制和临床诊断两个角度检索。记忆受损、癫痫发作等属于表型。抗体阴性不能单独排除该病。','R10 · Diagnostic framework. The same condition can be indexed by immune mechanism and clinical diagnosis. Memory deficits and seizures are phenotypes. Negative antibody results alone do not rule it out.')]
 };
 el.innerHTML='<div style="background:#f4f6fb;padding:18px;border-radius:12px;margin:12px 0;color:#233654;line-height:1.55"><b>'+t('独立证据索引 · 与匿名库分开','Separate evidence index')+'</b><p>'+t('只收录有明确研究结果或诊断依据的条目。编号用于索取来源。下方匿名库筛选不会改变这里的证据。','Entries require explicit findings or diagnostic guidance. Request sources by ID. Corpus filters do not apply here.')+'</p><label>'+t('证据类别 ','Evidence category ')+'<select style="max-width:100%;padding:7px">'+Object.entries({all:t('全部','All'),bio:sections.bio[0],intervention:sections.intervention[0],disease:sections.disease[0],cross:t('有文献支持的跨领域节点','Supported cross-domain nodes')}).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select></label><div class="refs"></div></div>';
 const sel=el.querySelector('select');sel.value=mode;
 sel.onchange=()=>{el.querySelector('.refs').innerHTML=sel.value==='cross'?Array.from(links.keys(),id=>card(id,zh)).join(''):Object.entries(sections).filter(([k])=>sel.value==='all'||sel.value===k).map(([,v])=>'<h3>'+v[0]+'</h3>'+v[1]).join('')};sel.onchange()
 }
 function matches(n,q){q=q.trim().toLowerCase();if(/^m\d+(?:\.\d+)?$/.test(q))return n.code.toLowerCase()===q;return [n.zh,n.en,...n.synonyms].join(' ').toLowerCase().includes(q)}
return {layer,links,fields,card,review,matches};
})();