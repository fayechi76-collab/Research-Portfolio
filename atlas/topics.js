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
 const secondary={kynurenine:['M9','M11'],plasticity:['M2'],development:['M10'],microglia:['M2'],autoantibody:['M6'],infection:['M6'],hypoxia:['M11'],glymphatic:['M4']};
 const links=new Map();
 for(const n of data.nodes){
 if(names[n.id]){n.synonyms=[...(n.synonyms||[]),n.en,n.zh];[n.zh,n.en]=names[n.id]}
 if(secondary[n.id])links.set(n.id,[...new Set([n.parent,...secondary[n.id]])].filter(Boolean));
 }
 const layer=id=>({M18:'legacy',M19:'legacy',M3:'exposure',stress:'exposure',symptoms:'clinical',therapy:'intervention'}[id]||'core');
 const fields=[['measurement','测量方法','Measurement method'],['biomarker','生物标志物用途','Biomarker role'],['model','竞争性因果模型','Competing causal model']];
 return {layer,links,fields};
})();