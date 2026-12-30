/* Approved Atlas filter framework, 2026-12-27. Codes are stable and independent of legacy labels.
   Future export: r[10] = {design:[...],model:[...],analysis:[...],purpose:[...],source:[...],analysisRole:[...],time:[...],evidence:[...]}.
   Coverage manifest window.atlasStudyCoverage = {axis:{code:"complete"|"partial"}} supplied only after validated reindex.
   Do not attach this payload to old anonymous rows by row number. Generate new rows from stable source keys. */
'use strict';
const studyNodes = {};
function addTax(axis, tree, parent='', level=1) {
 for (const [id,en,zh,children] of tree) {
  if(studyNodes[id])throw Error('Duplicate taxonomy code '+id)
  studyNodes[id]={id,axis,en,zh,parent,level};
  if(children)addTax(axis,children,id,level+1);
 }
}
addTax('design',[
 ['S01','Randomized intervention studies','随机干预研究',[
  ['S01.1','Parallel-group trial','平行组试验',[['S01.1.1','Two-arm','双组'],['S01.1.2','Multi-arm','多组']]],
  ['S01.2','Randomized crossover trial','随机交叉试验',[['S01.2.1','Two-period','双周期'],['S01.2.2','Multi-period','多周期']]],
  ['S01.3','Cluster randomized trial','整群随机试验',[['S01.3.1','Parallel cluster','平行整群'],['S01.3.2','Stepped-wedge cluster','阶梯式整群']]],
  ['S01.4','Factorial trial','析因试验',[['S01.4.1','Full factorial','全析因'],['S01.4.2','Fractional factorial','部分析因']]],
  ['S01.5','Randomized N-of-1 trial','单人随机试验',[['S01.5.1','Multiple-period within-person','多周期自身对照']]],
  ['S01.6','Adaptive trial','适应性试验',[['S01.6.1','Platform trial','平台试验'],['S01.6.2','Adaptive allocation','自适应分配']]]
 ]],
 ['S02','Non-randomized intervention studies','非随机干预研究',[
  ['S02.1','Non-randomized controlled trial','非随机对照试验',[['S02.1.1','Concurrent control','同期对照'],['S02.1.2','Historical control','历史对照']]],
  ['S02.2','Single-arm trial','单臂试验',[['S02.2.1','Baseline comparison','有基线比较'],['S02.2.2','No baseline comparison','无基线比较']]],
  ['S02.3','Before–after study','前后对照研究',[['S02.3.1','Controlled','有对照'],['S02.3.2','Uncontrolled','无对照']]],
  ['S02.4','Non-randomized crossover','非随机交叉研究'],['S02.5','Other intervention design','其他干预设计']
 ]],
 ['S03','Observational studies','观察性研究',[
  ['S03.1','Cohort study','队列研究',[['S03.1.1','Prospective cohort','前瞻性队列'],['S03.1.2','Retrospective cohort','回顾性队列'],['S03.1.3','Ambidirectional cohort','双向队列']]],
  ['S03.2','Case-control study','病例对照研究',[['S03.2.1','Conventional case-control','传统病例对照'],['S03.2.2','Nested case-control','巢式病例对照']]],
  ['S03.3','Case-cohort study','病例队列研究'],
  ['S03.4','Cross-sectional study','横断面研究',[['S03.4.1','Descriptive','描述性'],['S03.4.2','Analytical','分析性'],['S03.4.3','Repeated cross-sectional','重复横断面']]],
  ['S03.5','Longitudinal observational study','纵向观察研究',[['S03.5.1','Repeated measurements','重复测量'],['S03.5.2','Individual trajectories','个体轨迹']]],
  ['S03.6','Ecological study','生态学研究',[['S03.6.1','Geographic comparison','地区比较'],['S03.6.2','Population or time comparison','人群或时间比较']]],
  ['S03.7','Self-controlled observational study','自身对照观察研究',[['S03.7.1','Case-crossover','病例交叉'],['S03.7.2','Self-controlled case series','自身对照病例系列']]]
 ]],
 ['S04','Case reports and case series','病例研究',[['S04.1','Case report','单病例报告'],['S04.2','Case series','病例系列']]],
 ['S05','Laboratory and mechanistic studies','实验室与机制研究',[
  ['S05.1','Experimental perturbation','实验操控',[['S05.1.1','Pharmacological','药理操控'],['S05.1.2','Genetic','基因操控'],['S05.1.3','Physiological conditions','生理条件操控']]],
  ['S05.2','Laboratory characterization','实验室特征研究',[['S05.2.1','Molecular','分子分析'],['S05.2.2','Cell function','细胞功能'],['S05.2.3','Tissue features','组织特征']]],
  ['S05.3','Human experimental physiology','人体实验生理学'],['S05.4','Translational experiments','转化实验']
 ]],
 ['S06','Evidence synthesis and reviews','证据综合与综述',[['S06.1','Narrative review','叙述性综述'],['S06.2','Systematic review','系统综述'],['S06.3','Scoping review','范围综述'],['S06.4','Umbrella review','伞状综述'],['S06.5','Qualitative evidence synthesis','定性证据综合']]],
 ['S07','Qualitative and mixed methods','定性与混合方法',[['S07.1','Interview study','访谈研究'],['S07.2','Focus group study','焦点小组'],['S07.3','Ethnographic study','民族志研究'],['S07.4','Mixed-methods study','混合方法研究']]],
 ['S08','Computational and methodological studies','计算与方法学研究',[['S08.1','Computational modelling','计算模型'],['S08.2','Mechanistic simulation','机制模拟'],['S08.3','Prediction model development','预测模型开发'],['S08.4','Model validation','模型验证'],['S08.5','Measurement method development','测量方法开发'],['S08.6','Measurement method validation','测量方法验证'],['S08.7','Algorithm benchmarking','算法性能比较']]],
 ['S00','Unclear or not applicable','未确定或不适用',[['S00.1','Not reported','未报告'],['S00.2','Insufficient text','文本不足'],['S00.3','Not applicable','不适用'],['S00.4','Not yet annotated','未标注']]]
]);
addTax('model',[
 ['SM01','Human participants','人体研究',[['SM01.1','Patients','患者'],['SM01.2','Healthy participants','健康人群'],['SM01.3','Mixed populations','混合人群']]],
 ['SM02','Human-derived specimens','人源样本',[['SM02.1','Blood','血液'],['SM02.2','CSF','脑脊液'],['SM02.3','Biopsy','活检'],['SM02.4','Surgical tissue','手术组织'],['SM02.5','Postmortem','尸检组织']]],
 ['SM03','Animal models','动物模型',[['SM03.1','Rodent','啮齿动物'],['SM03.2','Other species','其他物种']]],
 ['SM04','Cell models','细胞模型',[['SM04.1','Primary cells','原代细胞'],['SM04.2','Cell lines','细胞系'],['SM04.3','iPSC','诱导多能干细胞']]],
 ['SM05','Organoids','类器官',[['SM05.1','Brain organoids','脑类器官'],['SM05.2','Other organoids','其他类器官']]],
 ['SM06','Tissue models','组织模型',[['SM06.1','Ex vivo tissue','离体组织'],['SM06.2','Tissue culture','组织培养']]],
 ['SM07','In silico models','计算模型'],['SM00','Unknown model','模型未知']
]);
addTax('environment',[['SE01','In vivo','活体'],['SE02','In vitro','体外'],['SE03','Ex vivo','离体'],['SE04','In silico','计算模拟']]);
addTax('analysis',[
 ['A01','Statistical association','统计关联',[['A01.1','Correlation','相关分析'],['A01.2','Regression','回归分析'],['A01.3','Stratified analysis','分层分析']]],
 ['A02','Genetic analysis','遗传分析',[['A02.1','GWAS','全基因组关联'],['A02.2','Candidate gene association','候选基因关联'],['A02.3','Polygenic risk score','遗传风险评分'],['A02.4','Genetic variants','遗传变异分析']]],
 ['A03','Mendelian randomization','孟德尔随机化',[['A03.1','One-sample MR','单样本MR'],['A03.2','Two-sample MR','双样本MR'],['A03.3','Multivariable MR','多变量MR'],['A03.4','Bidirectional MR','双向MR']]],
 ['A04','Causal inference','因果推断',[['A04.1','Instrumental variables','工具变量'],['A04.2','Propensity score matching','倾向评分匹配'],['A04.3','Weighting','加权分析'],['A04.4','Mediation','中介分析'],['A04.5','Target trial emulation','目标试验模拟']]],
 ['A05','Quasi-experimental analysis','准实验分析',[['A05.1','Natural experiment','自然实验'],['A05.2','Difference-in-differences','双重差分'],['A05.3','Interrupted time series','中断时间序列'],['A05.4','Regression discontinuity','断点回归']]],
 ['A06','Longitudinal analysis','纵向分析',[['A06.1','Repeated measures','重复测量'],['A06.2','Trajectory analysis','轨迹分析'],['A06.3','Survival analysis','生存分析']]],
 ['A07','Machine learning','机器学习',[['A07.1','Prediction','预测'],['A07.2','Classification','分类'],['A07.3','Clustering','聚类']]],
 ['A08','Quantitative evidence synthesis','定量证据综合',[['A08.1','Pairwise meta-analysis','两两荟萃分析'],['A08.2','Network meta-analysis','网络荟萃分析'],['A08.3','IPD meta-analysis','个体数据荟萃分析'],['A08.4','Meta-regression','荟萃回归']]]
]);
addTax('purpose',[['Q01','Etiology and pathophysiology','病因与病理生理'],['Q02','Mechanistic investigation','机制探索'],['Q03','Diagnostic accuracy','诊断准确性'],['Q04','Prognosis and progression','预后与进展'],['Q05','Therapeutic efficacy','干预疗效'],['Q06','Safety and adverse effects','安全性与不良反应'],['Q07','Prevention','疾病预防'],['Q08','Prediction','风险和结局预测'],['Q09','Measurement validation','测量方法验证'],['Q10','Prevalence and distribution','患病率及分布'],['Q11','Experiences and context','体验与情境']]);
addTax('source',[['V01','Newly collected data','新采集数据'],['V02','Existing cohort data','已有队列'],['V03','Registry data','登记数据库'],['V04','Electronic health records','电子病历'],['V05','Biobank data','生物样本库'],['V06','Published studies','已发表研究']]);
addTax('analysisRole',[['AR01','Prespecified primary analysis','预设主要分析'],['AR02','Secondary outcome analysis','次要结局分析'],['AR03','Secondary data analysis','二次数据分析'],['AR04','Post hoc analysis','事后分析'],['AR05','Subgroup analysis','亚组分析'],['AR06','Reanalysis or replication','重新分析或验证']]);
addTax('time',[['TM01','Prospective','前瞻性'],['TM02','Retrospective','回顾性'],['TM03','Ambidirectional','双向'],['TM04','Cross-sectional','横断面'],['TM05','Longitudinal / repeated measurement','纵向或重复测量']]);
addTax('evidence',[['ER01','Mentioned only','仅提及'],['ER02','Measured','测量'],['ER03','Associated','关联分析'],['ER04','Experimentally tested','实验检验']]);
const taxAxes={
 design:['Study design','研究设计'],model:['Population or model','研究对象或模型'],environment:['Experimental setting','实验环境'],
 analysis:['Analytical approach','分析方法'],purpose:['Research objective','研究目的'],source:['Data source','数据来源'],
 analysisRole:['Analysis type','分析类型'],time:['Time structure','时间结构'],evidence:['Evidence role','证据角色']
};
// Legacy tags remain explicitly named, *not* relabelled to precise new study types.
C.methods.forEach((m,i)=>studyNodes['LD'+(i+1)]={id:'LD'+(i+1),axis:'design',en:m.en,zh:m.zh,parent:'',level:1,legacy:true,oldDesign:i+1});
[['LM1','Animal experiment','动物实验',0],['LM2','In vitro','体外实验',19],['LM3','Ex vivo','离体研究',10],['LM4','Human postmortem','人体尸检',17]].forEach(([id,en,zh,v])=>studyNodes[id]={id,axis:'model',en,zh,parent:'',level:1,legacy:true,oldModel:v});
studyNodes.LA3={id:'LA3',axis:'analysis',en:'Mendelian randomization (existing tag)',zh:'孟德尔随机化（现有标签）',parent:'',level:1,legacy:true,oldDesign:5};
const taxName=id=>studyNodes[id]?name(studyNodes[id]):id;
const taxChildren=(axis,parent='')=>Object.values(studyNodes).filter(n=>n.axis===axis&&n.parent===parent);
const taxPath=id=>{let a=[];while(studyNodes[id]){a.unshift(id);id=studyNodes[id].parent}return a};
const taxStatus=id=>{
 let n=studyNodes[id]; if(!n)return 'unindexed';
 if(n.legacy)return 'legacy';
 let s=window.atlasStudyCoverage&&window.atlasStudyCoverage[n.axis]&&window.atlasStudyCoverage[n.axis][id];
 return s==='complete'||s==='partial'?s:'unindexed';
};
function taxRecordHas(r,id,topics=[],mode='all'){
 const n=studyNodes[id], status=taxStatus(id);if(!n||status==='unindexed')return false;
 if(n.legacy){if(n.oldDesign!==undefined)return r[2].includes(n.oldDesign);return r[8].includes(n.oldModel)}
 // Future records are regenerated from stable source keys; all tags are independently sourced.
 const has=tags=>(tags||[]).some(k=>k===id||taxPath(k).includes(id));
 // Evidence roles are topic-specific, never inferred from document-wide mentions.
 if(n.axis==='evidence'){
  const map=(r[10]||{}).evidenceByTopic||{}, keys=Object.keys(map);
  const check=k=>keys.some(t=>(t===k||(!k.includes('.')&&t.startsWith(k+'.')))&&has(map[t]));
  return topics.length?(mode==='any'?topics.some(check):topics.every(check)):keys.some(t=>has(map[t]));
 }
 return has((r[10]||{})[n.axis]);
}
function taxPending(s){return Object.values(s.taxa||{}).flat().filter(id=>taxStatus(id)==='unindexed'||(useOpen(s)&&studyNodes[id]?.legacy))}
function taxPredicate(s){
 const axes=Object.entries(s.taxa||{}).filter(([,ids])=>ids.length),topics=selectedTopics(s);
 return r=>axes.every(([axis,ids])=>{const test=id=>taxRecordHas(r,id,topics,s.topicMode);return (s.taxModes||{})[axis]==='all'?ids.every(test):ids.some(test)});
}
function taxMatches(r,s){return taxPredicate(s)(r)}
