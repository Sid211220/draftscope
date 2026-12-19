/* Exact values in the study log. Keep independent checks separate from reused results. */
(function(g){
'use strict';
const unique=a=>Array.from(new Set(a));
const testers=['ZeroGPT','Pangram 4.1','GPTZero','QuillBot','Sapling','TMR','Local Baseline','Local Revision-aware','Local Neural'];
function counts(rows){
 const n=k=>rows.filter(r=>r.kind===k).length;
 return {checks:rows.length-n('reuse'),docs:unique(rows.map(r=>r.document)).length,inputs:unique(rows.map(r=>r.document+'#'+r.version)).length,first:n('first'),repeat:n('repeat'),reuse:n('reuse')};
}
function pairs(rows){
 const hits=[];
 for(const doc of unique(rows.map(r=>r.document))){
  const a=rows.filter(r=>r.document===doc&&r.scope==='full'&&r.kind!=='repeat');
  const x=a.find(r=>r.variant==='base'),y=a.find(r=>!['base','spacing'].includes(r.variant));
  if(x?.score>0&&y)hits.push({doc,base:x.score,edit:y.score,variant:y.variant,hit:y.score<=x.score/10,strong:y.score<=x.score/20});
 }
 return hits;
}
function groups(rows){
 return testers.filter(t=>rows.some(r=>r.tester===t)).map(t=>{
  const data=rows.filter(r=>r.tester===t),p=pairs(data),c=counts(data);
  const scores=unique(data.map(r=>r.score)).sort((a,b)=>b-a).map(score=>({score,...counts(data.filter(x=>x.score===score))}));
  return {name:t,c,p,scores,hits:p.filter(r=>r.hit).length,strong:p.filter(r=>r.strong).length};
 });
}
function download(name,rows){
 const csv=rows.map(a=>a.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n');
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));
 link.download=name+'.csv';document.body.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(link.href),15000);
}
function init(){
 const root=document.getElementById('frequency'),rows=g.FrequencyRows;
 const full=rows.some(r=>r.source==='User report');
 const el=id=>root.querySelector('#f'+id);
 root.innerHTML='<div class="panel"><div class="panelhead"><h2>Score frequency</h2><select id="fCorpus" aria-label="Document collection"><option value="all">Full log</option><option value="reports">Reports only</option><option value="answers">HC3 answers only</option></select></div>'+
 '<p class="minor" id="fTotals"></p><div class="fchoices" id="fTabs" role="group" aria-label="Tester"></div><div id="fPlot"></div>'+
 '<p class="minor">Each bar counts readings at one exact score. One report can have several versions and appear at several scores. Repeats are additional checks of the same input. Reused scores are listed separately and excluded from bar lengths. Each tester has its own scale.</p>'+
 '<div class="row copyrow"><button class="outline" id="fCsv">Score counts CSV</button><button class="quiet" id="fLog">Full log CSV</button></div></div>'+
 '<div class="panel"><h2>First revision by tester</h2><p>The benchmark requires a 90% relative reduction on 99 of 100 distinct reports per tester. The stricter target requires all 100. These historical pairs are exploratory. The 95% column counts the subset with a reduction of 95% or more.</p><div id="fSummary"></div>'+
 '<details><summary>How the results are counted</summary><p>For each tester and report, we compare the first positive original with the first full revision in the log. We skip formatting controls, partial scans and unpaired or suppressed results. An unchanged HC3 revision counts as a miss. Later edits and rechecks cannot improve the first result. Relative reduction equals the score decrease divided by the original.</p>'+
 '<p>These historical records include development examples. They cannot establish the reliability of the current editor. Service percentages, the TMR model index and three local style indices measure different things. No numerical Turnitin AI Writing pair was available. We excluded two stale results, duplicate exports and model-training metrics.</p>'+
 '<p>Reused values include cached HC3 revisions and two Northline baseline copies whose exports do not establish separate checks.'+(full?' Two bakery readings were reported by the user without text fingerprints. A partial Sapling scan appears in the frequency chart only.':' Personal report data and user-reported tests are excluded from this public dataset.')+'</p></details></div>';
 let choice='ZeroGPT';
 const table=(header,body)=>'<div class="fscroll"><table><thead><tr>'+header.map(t=>'<th scope="col">'+t+'</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table></div>';
 function render(){
  const corpus=el('Corpus').value,selected=rows.filter(r=>corpus==='all'||(corpus==='answers')===(r.source==='HC3'));
  const sets=groups(selected),s=sets.find(t=>t.name===choice)||sets[0];
  choice=s.name;
  const c=counts(selected);
  el('Totals').textContent=c.checks+' readings across '+sets.length+' testers · '+c.docs+' distinct documents · '+c.repeat+' repeat checks included · '+c.reuse+' reused values shown separately';
  el('Tabs').innerHTML=sets.map(t=>'<button class="outline" aria-pressed="'+(t===s)+'">'+t.name+' <span>'+t.c.checks+'</span></button>').join('');
  Array.from(el('Tabs').children).forEach((b,i)=>b.onclick=()=>{choice=sets[i].name;render();el('Tabs').children[i].focus({preventScroll:true})});
  const max=Math.max(...s.scores.map(r=>r.checks)),index=s.name.startsWith('Local')||s.name==='TMR';
  el('Plot').innerHTML='<div class="fkey"><b>'+s.name+'</b> · '+s.c.docs+' document'+(s.c.docs===1?'':'s')+' · '+s.c.inputs+' distinct inputs <span><i></i>First check</span><span><i></i>Repeat</span></div>'+
  table([index?'Index':'AI score','Frequency','Readings','Documents','Inputs','Repeats','Reused'],s.scores.map(r=>'<tr><th scope="row">'+r.score+(index?'':'%')+'</th><td><div class="ftrack" aria-hidden="true"><i style="width:'+100*r.first/max+'%"></i><i style="width:'+100*r.repeat/max+'%"></i></div></td><td><strong>'+r.checks+'</strong></td><td>'+r.docs+'</td><td>'+r.inputs+'</td><td>'+r.repeat+'</td><td>'+r.reuse+'</td></tr>').join(''));
  const goal=(n,k)=>k?n+' / '+k:'—';
  el('Summary').innerHTML=table(['Tester','Documents','Eligible pairs','≥90%','≥95%','Success rate','99% goal','100/100'],sets.map(t=>{
    const n=t.p.length;
    return '<tr><th scope="row">'+t.name+'</th><td>'+t.c.docs+'</td><td>'+n+'</td><td>'+goal(t.hits,n)+'</td><td>'+goal(t.strong,n)+'</td><td>'+(n?Number((100*t.hits/n).toFixed(2))+'%':'—')+'</td><td>'+(n<100?'Insufficient':t.hits/n>=.99?'Met':'Missed')+'</td><td>'+(n<100?'Insufficient':t.hits===n?'Met':'Missed')+'</td></tr>';
  }).join(''));
  el('Csv').onclick=()=>download('Score-frequencies',[['tester','score','readings','documents','inputs','initial_checks','repeat_checks','reused_values','total_logged'],...sets.flatMap(t=>t.scores.map(r=>[t.name,r.score,r.checks,r.docs,r.inputs,r.first,r.repeat,r.reuse,r.checks+r.reuse]))]);
  el('Log').onclick=()=>download('Test-log',[Object.keys(rows[0]),...rows.map(r=>Object.values(r))]);
 }
 el('Corpus').onchange=render;render();
}
g.Frequency={init,groups,counts};
})(globalThis);
