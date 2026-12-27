'use strict';
const sources=[
 [
  "Sleep-EDF",
  "EEG and sleep stages · 脑电与睡眠分期",
  "0",
  0,
  "0",
  0,
  0,
  "1",
  "https://physionet.org/content/sleep-edfx/1.0.0/"
 ],
 [
  "NHANES",
  "Health surveys, examinations and laboratory tests · 健康问卷、体检与化验",
  "125",
  1,
  "0",
  0,
  0,
  "0",
  "https://wwwn.cdc.gov/nchs/nhanes/"
 ],
 [
  "GWAS Catalog",
  "Genome-wide association results · 全基因组关联结果",
  "012345",
  2,
  "1",
  1,
  2,
  "2",
  "https://www.ebi.ac.uk/gwas/downloads/summary-statistics"
 ],
 [
  "GEO DataSets",
  "Gene expression studies · 基因表达研究",
  "012345",
  3,
  "2",
  1,
  2,
  "2",
  "https://www.ncbi.nlm.nih.gov/gds"
 ],
 [
  "MetaboLights",
  "Metabolomics studies · 代谢组研究",
  "012345",
  3,
  "2",
  1,
  2,
  "2",
  "https://www.ebi.ac.uk/metabolights/"
 ],
 [
  "ClinicalTrials.gov",
  "Trial records and posted results · 试验登记与已公布结果",
  "012345",
  4,
  "3",
  2,
  0,
  "2",
  "https://clinicaltrials.gov/"
 ],
 [
  "IBDMDB",
  "IBD multi-omics project overview · 炎症性肠病多组学项目介绍",
  "13",
  5,
  "3",
  3,
  2,
  "1",
  "https://ibdmdb.org/"
 ],
 [
  "SHHS",
  "Sleep recordings and follow-up · 睡眠监测与随访",
  "05",
  0,
  "0",
  4,
  2,
  "1",
  "https://sleepdata.org/datasets/shhs"
 ],
 [
  "UK Biobank",
  "Population cohort · 人群队列",
  "012345",
  1,
  "0",
  5,
  2,
  "1",
  "https://www.ukbiobank.ac.uk/use-our-data/"
 ]
];
function render(){
 const filters=[
 tags('领域|睡眠|代谢|精神健康|IBD|遗传|心血管','Topic|Sleep|Metabolism|Mental health|IBD|Genetics|Cardiovascular'),
 tags('数据类型|生理信号|人群数据|遗传关联|组学|试验登记|项目说明','Data type|Physiology|Population|Genetic associations|Omics|Trial registry|Project'),
 tags('数据层级|个体或样本|汇总统计|因项目而异|记录或介绍','Level|Individual or sample|Summary|Varies by study|Record or overview'),
 tags('获取方式|免费直接下载|公开检索，下载条件各异|免费查阅记录|下载条件待核实|需申请，费用待核实|需申请，涉及费用','Access|Free download|Public search, terms vary|Free records|Download unverified|Application, check fees|Application with fees'),
 tags('独立研究者|可直接访问|按项目核对|资格待核实','Independent access|Direct access|Check each study|Eligibility unverified'),
 tags('设计|横断面|纵向或重复测量|因项目而异','Design|Cross-sectional|Longitudinal or repeated|Varies by study')];
 document.title=T('数据来源','Data sources')+' · Yawen Chi';
 $('main').innerHTML='<h1>'+T('数据来源','Data sources')+'</h1><p>'+T('免费直接下载的资源排在最前。领域用于初筛，具体变量、注册要求和使用许可请核对原始项目。','Free downloads appear first. Topics guide discovery. Check each study for variables, registration and reuse terms.')+'</p><div class="filters" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))">'+filters.map(([label,...opts],i)=>'<label>'+label+'<select id="ds'+i+'"><option value="">'+T('全部','All')+'</option>'+opts.map((x,j)=>'<option value="'+j+'">'+x+'</option>').join('')+'</select></label>').join('')+'</div><p class="row"><input type="search" id="query" aria-label="'+T('搜索','Search')+'" placeholder="'+T('名称或关键词','Name or keyword')+'"><span id="count" role="status"></span><button id="clear">'+T('重置','Reset')+'</button></p><div id="results"></div>';
 const controls=filters.map((_,i)=>$('#ds'+i));
 function refresh(){
 let items=sources.filter(r=>controls.every((el,i)=>String(r[i+2]).includes(el.value))&&r.slice(0,2).join(' ').toLowerCase().includes($('#query').value.trim().toLowerCase()));
 $('#count').textContent=items.length+' / '+sources.length;
 $('#results').innerHTML=items.map(r=>'<article style="border-top:1px solid var(--line);padding:16px 0"><strong><a target="_blank" rel="noopener noreferrer" href="'+r[8]+'">'+r[0]+' ↗</a></strong>　'+r[1].split(' · ')[zh?1:0]+'<p style="margin:5px 0;color:var(--sub)">'+[3,2,5,4].map(i=>filters[i][+r[i+2]+1]).join(' · ')+'</p></article>').join('')||T('没有匹配项，请放宽筛选条件。','No matches. Try fewer filters.');
 }
 controls.forEach(el=>el.onchange=refresh);$('#query').oninput=refresh;
 $('#clear').onclick=()=>{controls.forEach(el=>el.value='');$('#query').value='';refresh()};refresh();
}
start();