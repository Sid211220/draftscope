'use strict';
const $=id=>document.getElementById(id),D=Draft,orig=$('source'),rev=$('target');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const nfmt=n=>n.toLocaleString('en-US');
const services=Object.keys(urls);
let preferred='quality';
let busy=false,controller,showing=false,sample=false,method='',timer,shortname='Report',snapshot='',manual=false;
function icons(){
 document.querySelectorAll('[data-i]').forEach(i=>{
 const markup=art[i.dataset.i].map(([t,a])=>'<'+t+' '+Object.entries(a).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('');
 i.outerHTML='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+markup+'</svg>';
 });
}
function toast(msg){clearTimeout(timer);$('toast').textContent=msg;$('toast').hidden=false;timer=setTimeout(()=>$('toast').hidden=true,6000)}
function ask(title,text,choices){
 $('dtitle').textContent=title;$('dtext').textContent=text;$('dactions').replaceChildren();
 const diag=$('dialog');diag.returnValue='cancel';
 for(const [id,name] of choices){
  const b=document.createElement('button');b.value=id;b.textContent=name;b.className=id===choices.at(-1)[0]?'primary':'outline';$('dactions').append(b);
 }
 diag.showModal();return new Promise(done=>diag.onclose=()=>done(diag.returnValue));
}
function page(id){
 if(busy)return;
 for(let val of ['write','scores','trials','method'])$(val==='trials'?'trialContent':val).hidden=val!==id;
 document.querySelectorAll('nav button').forEach(b=>{const active=b.dataset.page===id;b.classList.toggle('active',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 if(location.hash!=='#'+id&&(/^(?:https?|file):$/.test(location.protocol)))try{history.replaceState(null,'','#'+id)}catch{} if(id==='scores')renderScores();window.scrollTo(0,0);
}
const hints={quality:'Qwen 3 · 4B runs in this browser. First load is about 2.9–4 GB. Each sentence is checked separately.',cost:'Moves a six-part make-or-buy calculation to a note. Both annual savings and break-even volume must reconcile.',discussion:'Keeps the source text intact and adds questions for faculty review. Requires 150 words.',decision:'Revises decisions and comparisons. Protects table rows and reports unchanged wording.',ollama:'Uses the model configured on your local Ollama server.',board:'Replays the documented Northline revision. New reports use Decision memo.',plain:'Shortens common phrases and restructures some sentences using local rules.',light:'Shortens familiar phrases while keeping the sentence structure.',neural:'Optional Qwen model. Requires WebGPU and a one-time download of several hundred MB.'};
function markChanges(){
 const x=orig.value.split(/(\s+)/),y=rev.value.split(/(\s+)/);let html='';
 const part=(a,b)=>{if(a===b)return esc(a);return (a?'<del>'+esc(a)+'</del> ':'')+(b?'<ins>'+esc(b)+'</ins>':'')};
 for(let i=0,j=0;i<x.length||j<y.length;){
  if(i<x.length&&x[i]===y[j]){html+=esc(x[i++]);j++;continue}
  let ai=Math.min(i+48,x.length),bj=Math.min(j+48,y.length),cost=100;
  for(let a=i;a<Math.min(i+48,x.length);a++){
   if(!x[a].trim())continue;
   for(let b=j;b<Math.min(j+48,y.length);b++){
    if(a-i+b-j>=cost)break;
    if(x[a]===y[b]){ai=a;bj=b;cost=a-i+b-j;break}
   }
  }
  html+=part(x.slice(i,ai).join(''),y.slice(j,bj).join(''));i=ai;j=bj;
 }
 $('diff').innerHTML=html;
}
function diff(on){showing=on;$('diff').hidden=!on;rev.hidden=on;$('changes').querySelector('span').textContent=on?'Edit revision':'Show edits';if(on)markChanges()}
const chip=(v,t)=>'<div><b>'+esc(v)+'</b><span>'+esc(t)+'</span></div>';
function stats(){
 const a=D.count(orig.value),b=D.count(rev.value);
 return chip(nfmt(a)+' words','Original')+chip(b?nfmt(b)+' words':'No revision','Revision')+chip(!b?'—':(b-a>0?'+':'')+(b-a),'Word change')+chip(!b?'—':D.intact(orig.value,rev.value)?'Match':'Review','Numbers & citations');
}
const referenceBoard=Board.apply(exampleText).value;
const trialHistory=[['Original report','100%','100%'],['Plain English','100%','100%'],['Neural rewrite','100%','100%'],['First board memo','0%','55%'],['Final board memo','0%','0%']];
function testedPair(){
 if(orig.value!==exampleText)return false;
 return rev.value===referenceBoard?'Final board memo':rev.value===D.revise(exampleText)?'Plain English':false;
}
function trialDetails(kind){
 const record=trialHistory.find(r=>r[0]===kind);
 return '<div class="panelhead"><h2>Northline · '+kind+'</h2><span class="tag">Recorded 18 Dec 2026</span></div>'+
 asTable(['Detector','Original','Revision'],[['ZeroGPT','100%',record[1]],['Pangram 4.1','100%',record[2]],['Turnitin','Untested','Untested']])+
 '<p>These are historical AI readings for this exact text pair. The revised text still has an AI origin. The checkers may return different results on a later run.</p><p><a download="Northline-trials.zip" href="'+studyURL+'">Download trial evidence</a></p>';
}
const studyURL=document.querySelector('#method a[download]').getAttribute('href');
function auditView(){
 const panel=$('account');
 panel.hidden=true;
 if(!rev.value||method!=='Northline replay'||snapshot!==rev.value||auditPlan?.source!==orig.value)return;
 const report=Board.apply(orig.value);
 if(report.value!==rev.value)return;
 panel.hidden=false;
 if(report.mode==='general'){
  panel.innerHTML='<h2>Conservative edits</h2><p>This report differs from the retail example. The editor changed '+report.count+' sentence(s) without importing any case details. Review the meaning before using the text.</p>';return;
 }
 if(report.mode==='mismatch'){
  panel.innerHTML='<h2>Review the source figures</h2><p>The amounts or units do not reconcile. We kept the original text.</p>';
 }else{
  panel.innerHTML='<h2>Board memo checks</h2><p>Five calculations agree with the original. The editor kept the nine figures and the '+esc(report.fields.duration)+' trial. Review assumptions and qualifications separately.</p>';
 }
 panel.innerHTML+='<details><summary>Check the arithmetic</summary>'+asTable(['Measure','Calculation','Reported'],report.math.checks.map(r=>[r.label,esc(r.formula),esc(r.display)+(r.pass?'':' · review')]))+'</details>';
 if(report.groups)panel.innerHTML+='<details><summary>Trace each paragraph to the source</summary>'+report.groups.map(t=>'<p><b>'+esc(t.name)+'</b><br>'+esc(t.source)+'</p>').join('')+'</details>';
}
function sync(){
 let a=D.count(orig.value),b=D.count(rev.value);
 $('leftcount').textContent=nfmt(a)+' words';$('rightcount').textContent=nfmt(b)+' words';
 $('empty').hidden=!!rev.value||showing;
 $('modehint').textContent=hints[$('mode').value];
 $('stylePanel').hidden=!['quality','neural','ollama'].includes($('mode').value);
 $('secondPassSettings').hidden=$('mode').value!=='ollama'||$('secondPassSettings').dataset.supported!=='yes';
 $('twoPass').disabled=busy;
 $('styleSample').disabled=$('forgetStyle').disabled=busy;
 $('styleCount').textContent=$('styleSample').value.length+' / 650';
 $('origin').hidden=!$('origin').textContent;
 $('copy').disabled=$('export').disabled=!b||busy;
 $('rewrite').disabled=busy||!a;
 $('clear').disabled=busy||(!a&&!b);$('mode').disabled=$('bakery').disabled=$('example').disabled=$('import').disabled=busy;
 orig.readOnly=rev.readOnly=busy;
 $('cancel').hidden=!busy||!controller||!['quality','neural','ollama'].includes($('mode').value);$('changes').hidden=busy||!b||!a;$('compare').hidden=busy||!a||!b;
 $('rewrite').className=b?'outline':'primary';$('rewrite').lastChild.nodeValue=b?'Rewrite again':'Rewrite text';
 $('review').hidden=busy||!b;
 if(b)$('review').innerHTML=stats()+'<button class="quiet" id="savePair">Download both</button>';
 $('savePair')?.addEventListener('click',()=>exportStudy());auditView();compareInfo();
}
function initSource(value,name,isExample=false){
 $('status').textContent='';auditPlan=null;$('mode').value=isExample?'board':preferred;
 diff(false);orig.value=value;orig.scrollTop=0;rev.value='';sample=isExample;shortname=isExample?'Northline':(name||'Report').replace(/\.\w+$/,'').replace(/[^\w -]/g,'').slice(0,60)||'Report';
 $('origin').textContent=isExample?'AI sample':name||'';$('known').value=isExample?'AI-generated':'Unknown';resetReadings();snapshot='';method='';sync();
}
function resetReadings(){
 clearAPI();
 document.querySelectorAll('#external input').forEach(i=>{i.value='';i.setCustomValidity('')});$('notes').value='';if(manual)toast('Manual readings cleared because the drafts changed.');manual=false;
}
async function replaceOK(){
 if(!rev.value&&(!orig.value||sample||orig.value===bakeryExample)&&!manual)return true;
 return await ask('Replace this study?','Any drafts and readings in this tab will be replaced. Export the study first if you want to keep them.',[['cancel','Cancel'],['ok','Replace']])==='ok';
}
async function loadFile(file){
 if(!file||busy)return;
 busy=true;sync();$('status').textContent='Reading document…';
 try{
  let value=await files.read(file);if(!await replaceOK())return;
  initSource(value,file.name);toast('Text imported. Check paragraph breaks, tables and citations.');
 }catch(e){toast(e.message||'Could not open the file. Please use a text-based document.')}
 finally{busy=false;$('status').textContent='';sync()}
}
function reportError(e){toast(e?.message||'The operation failed. Try again with a smaller file.')}
async function rewrite(){
 if(busy||!orig.value.trim())return;
 const fallbackBoard=$('mode').value==='board'&&!Board.extract(orig.value);
 if(fallbackBoard)$('mode').value='decision';
 const mode=$('mode').value;
 if(orig.value.length>180000)return toast('Use a section up to 180,000 characters.');
 if(rev.value&&(rev.value!==snapshot||manual)&&await ask('Replace this revision?','This replaces the edited text and any manual readings.',[['cancel','Keep draft'],['ok','Replace']])!=='ok')return;
 if(['quality','neural'].includes(mode)&&!window['accepted_'+mode]){
  const size=mode==='quality'?'Qwen 3 (4B) downloads about 2.9–4 GB':'Qwen 2.5 (0.5B) downloads several hundred MB';
  if(await ask('Run Qwen in this browser?',size+' from Hugging Face the first time. It requires WebGPU. Text stays in your browser. The weights are already trained. Check the revised meaning.',[['cancel','Cancel'],['ok','Load model']])!=='ok')return;
  window['accepted_'+mode]=true;
 }
 busy=true;controller=new AbortController();diff(false);sync();
 const notice=t=>$('status').textContent=t;
 try{
  delete $('status').dataset.failed;notice('Revising…');
  const result=mode==='cost'?CostReview.apply(orig.value):mode==='discussion'?Discussion.apply(orig.value):mode==='board'?Board.apply(orig.value):['quality','neural','ollama'].includes(mode)?await files.neural(orig.value,notice,controller.signal,mode):Revision.local(orig.value,mode);
  const {value,skipped,mode:plan}=result;
  if(controller.signal.aborted)return;
  if(rev.value!==value)resetReadings();
  auditPlan={...result,fallbackBoard,source:orig.value};rev.value=snapshot=value;rev.scrollTop=0;method=$('mode').selectedOptions[0].textContent;
  if(plan==='no-fit')toast('No matching six-sentence calculation. The original is unchanged.');
  else if(plan==='no-questions')toast('This draft is too short or already includes discussion questions.');
  else if(plan==='cost')toast('Cost note created. Review the original details and assumptions below.');
  else if(plan==='mismatch')toast('The source numbers do not reconcile. No changes were made.');
  else if(!Revision.changed(orig.value,value))toast('No wording changed. See the edit review for details.');
  else if(skipped)toast('Used local edits or kept the original in '+skipped+(result.unit==='sentence'?' sentence(s).':' passage(s).')+' See Passage review for details.');
  else toast('Revision ready. Review the meaning and figures before exporting.');
  if(innerWidth<781)$(value===orig.value?'editStatus':'target').scrollIntoView({block:'center'});
 }catch(e){if(!controller.signal.aborted){
   notice('Model did not complete. '+String(e.message).slice(0,145)+' Previous draft unchanged. Try Decision memo for local rules.');
   $('status').dataset.failed='1';
  }}
 finally{busy=false;controller=null;if(!$('status').dataset.failed)notice('');sync()}
}
function initManual(){
 $('external').innerHTML='<table><thead><tr><th>Service</th><th>Original (%)</th><th>Revision (%)</th><th>Change</th></tr></thead><tbody>'+services.map((s,i)=>'<tr><td>'+serviceLink(s)+'</td>'+[0,1].map(j=>'<td><input type="text" maxlength="12" id="r'+i+j+'" aria-label="'+s+(j?' revision':' original')+'" placeholder="Untested" autocomplete="off"></td>').join('')+'<td id="change'+i+'">—</td></tr>').join('')+'</tbody></table>';
 for(const el of document.querySelectorAll('#external input')){
  el.oninput=()=>{manual=true;el.setCustomValidity(valid(el.value)?'':'Enter a number from 0 to 100, *, N/A or leave blank.')};el.onchange=()=>el.reportValidity();
 }
 $('notes').oninput=()=>manual=true;
}
function valid(s){s=s.trim();return !s||/^(?:\*%?|N\/A)$/i.test(s)||(/^(?:\d+(?:\.\d*)?|\.\d+)%?$/.test(s)&&Number(s.replace(/%$/,''))<=100)}
function getScores(){
 return Trained.models.map(m=>[orig.value,rev.value].map(t=>D.assess(t,m)));
}
const modelnames=['Baseline','Revision-aware','Neural'];
function asTable(headers,rows){return '<div class="hscroll"><table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(cell=>'<td>'+cell+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
function renderScores(){
 caution();showProse();
 const tested=testedPair(),recorded=tested?trialDetails(tested):Trials.historical(orig.value,rev.value);$('trial').hidden=!recorded;$('trial').innerHTML=recorded;
 $('summary').innerHTML=stats();
 const scores=getScores();$('save').disabled=!orig.value.trim()||!rev.value.trim();
 const render=(o,j)=>o.index===null?'—':'<b>'+o.index+'</b> / 100<div class="meter '+(j?'alt':'')+'"><div style="width:'+o.index+'%"></div></div><div class="minor">'+o.share+'% of words in flagged passages</div>';
 $('local').innerHTML=asTable(['Model','Original','Revision','Change'],scores.map(([a,b],i)=>[modelnames[i],render(a,0),render(b,1),a.index===null||b.index===null?'—':(b.index>a.index?'+':'')+(b.index-a.index)+' pts']))+'<div class="minor">Each draft needs at least 50 English words. The flagged share uses a threshold of 50 per passage. Index points and percentages measure different things.</div>';
 $('parts').innerHTML=scores[0].map((result,j)=>'<div><h3>'+(j?'Revision':'Original')+'</h3>'+result.segments.map((a,i)=>'<p><strong>Baseline '+Math.round(a.score*100)+' · Revision-aware '+Math.round(scores[1][j].segments[i].score*100)+' · Neural '+Math.round(scores[2][j].segments[i].score*100)+'</strong>'+esc(a.text)+'</p>').join('')+'</div>').join('');
 $('check').textContent=sample?'The original is an AI-written example, regardless of either score. Ask the student to derive the 4,000-unit break-even point from contribution and fixed costs, then explain why a 10% reduction changes the recommendation.':'Pick one claim and follow it to the source. Ask how a draft changed and how the conclusion would shift under a different assumption. Allow equivalent ways to demonstrate understanding.';
}
function bench(){
 $('runTable').innerHTML=asTable(['Northline version','ZeroGPT','Pangram 4.1'],trialHistory);
 const rows=[];
 for(const [i,m] of Trained.models.entries()){
  for(const [j,r] of m.eval.entries()){
   const pct=(a,b)=>(100*a/b).toFixed(1)+'%';
   rows.push([modelnames[i],['All · original','All · revised','Changed only · original','Changed only · revised'][j],r.fn+' / '+(r.tp+r.fn)+' ('+pct(r.fn,r.tp+r.fn)+')',r.fp+' / '+(r.fp+r.tn)+' ('+pct(r.fp,r.fp+r.tn)+')']);
  }
 }
 $('bench').innerHTML=asTable(['Local model','Test answers','AI missed','Human flagged'],rows);
 $('design').textContent='We trained on '+nfmt(Trained.train)+' answers and held out '+nfmt(Trained.test)+' answers by question. The first human and AI answers were trimmed to the same length, 55 to 155 words. Plain English changed '+Trained.changed+' test answers. The final two rows for each model isolate those examples, using the same subset before and after editing. These are our own tests, independent of commercial services.';
}
function extData(){
 return services.map((s,i)=>[s,...[0,1].map(j=>$('r'+i+j).value.trim()||null)]);
}
async function exportStudy(){
 try{
  if(!orig.value.trim()||!rev.value.trim())return toast('Add both drafts before exporting a comparison.');
  for(const input of document.querySelectorAll('#external input'))if(!valid(input.value)){page('scores');input.reportValidity();return}
  const zip=new JSZip(),scores=getScores(),a=orig.value,b=rev.value;
  const digest=async t=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t))),x=>x.toString(16).padStart(2,'0')).join('');
  const report={changes:Editor.details(a,b),api:apiRecords,version:'2.2',time:new Date().toISOString(),origin:$('known').value,editor:method||'Manual',manualEdits:snapshot!==b,notes:$('notes').value,independent:extData(),local:scores.map((r,i)=>({name:modelnames[i],original:r[0],revision:r[1]})),numericAndCitationCheck:D.intact(a,b)};
  report.scoreChanges=report.independent.map(([name,x,y])=>[name,Pairs.change(x,y,name==='Turnitin')]);
  report.textSHA256=await Promise.all([digest(a),digest(b)]);
  const tested=orig.value===a&&rev.value===b&&testedPair();
  if(tested&&report.textSHA256[0]===BoardMemory.original&&(tested!=='Final board memo'||report.textSHA256[1]===BoardMemory.revised)){
    report.historicalTrial={observed:'2026-12-18',version:tested,readings:trialHistory.filter(x=>x[0]==='Original report'||x[0]===tested),columns:['Version','ZeroGPT','Pangram 4.1'],Turnitin:null};
  }
  if(auditPlan?.source===a&&snapshot===b){report.editReview={engine:auditPlan.engine,styleExample:auditPlan.styleExample,mode:auditPlan.mode,twoPass:Boolean(auditPlan.twoPass),secondPassAccepted:auditPlan.recovered||0,fallbackBoard:auditPlan.fallbackBoard,checks:auditPlan.checks||[],changed:Revision.changed(a,b),accepted:auditPlan.accepted,localEdits:auditPlan.localEdits,unchanged:auditPlan.kept};}
  if(method==='Northline replay'&&snapshot===b){const res=Board.apply(a);if(res.value===b)report.rewrite={kind:res.mode,checks:res.math?.checks};}
  const summary=['DRAFTSCOPE    /    FACULTY STUDY',report.time,'','Original source (declared) — '+report.origin,'Editor — '+report.editor+(report.manualEdits?' + manual edits':''),'Word counts — '+D.count(a)+' original, '+D.count(b)+' revision','Selected numbers and citations — '+(report.numericAndCitationCheck?'matched':'review required'),'','LOCAL STYLE INDICES     Original / Revision',...report.local.map(m=>m.name+'     '+(m.original.index??'Unscored')+' / '+(m.revision.index??'Unscored')),'','INDEPENDENT READINGS     Original / Revision (manually entered, percent where numeric)',...report.independent.map(([s,x,y])=>s+'     '+(x??'Untested')+' / '+(y??'Untested')+'     '+scoreLabel(Pairs.change(x,y,s==='Turnitin'))),'',report.notes,'','The three experimental classifiers use HC3 English Q&A. An index of 0–100 measures style resemblance. It cannot establish authorship or misconduct. Independent readings were entered by the user. An asterisk is a suppressed score. No external result is independently verified.','Draftscope 2.3 · https://huggingface.co/datasets/Hello-SimpleAI/HC3'].join('\n');
  const recorded=report.historicalTrial?'\n\nRecorded separately on 18 December 2026 · Original / Revision\nZeroGPT    100% / '+report.historicalTrial.readings[1][1]+'\nPangram 4.1    100% / '+report.historicalTrial.readings[1][2]+'\nTurnitin    Untested / Untested\nThese historical readings apply only to these texts.':'';
  zip.file('Study.txt',summary+recorded+'\n\nConnected API readings\n'+(report.api.length?JSON.stringify(report.api,null,2):'None')+'\n\nComparison\n'+JSON.stringify(report.changes,null,2));zip.file('Evidence.json',JSON.stringify(report,null,2));zip.file('Original.txt',a);zip.file('Revision.txt',b);
  zip.file('Original.docx',await files.docx(a));zip.file('Revision.docx',await files.docx(b));
  files.download(await zip.generateAsync({type:'blob'}),shortname+'-study.zip');
 }catch(e){reportError(e)}
}
function events(){
 for(const b of document.querySelectorAll('nav button'))b.onclick=()=>page(b.dataset.page);
 $('compare').onclick=()=>page('scores');$('back').onclick=$('return').onclick=()=>page('write');$('learn').onclick=()=>page('trials');$('read').onclick=()=>page('method');
 $('bakery').onclick=async()=>{if(await replaceOK()){initSource(bakeryExample,'Bakery · AI sample');$('known').value='AI-generated';sync()}};
 $('example').onclick=async()=>{if(await replaceOK()){$('mode').value='board';initSource(exampleText,'',true)}};
 $('clear').onclick=async()=>{if(await replaceOK()){initSource('','');orig.focus()}};
 orig.oninput=()=>{if($('mode').value==='board'&&orig.value!==exampleText)$('mode').value=preferred;if(sample||$('origin').textContent==='Bakery · AI sample'){sample=false;$('origin').textContent='';$('known').value='Unknown';shortname='Report'}resetReadings();if(showing)diff(false);sync()};
 rev.oninput=()=>{resetReadings();sync()};$('mode').onchange=()=>{if(['quality','neural','ollama','light','plain','decision'].includes($('mode').value))preferred=$('mode').value;sync()};
 $('forgetStyle').onclick=()=>{$('styleSample').value='';sync()};
 $('styleSample').oninput=()=>{$('styleCount').textContent=$('styleSample').value.length+' / 650'};$('rewrite').onclick=rewrite;
 $('cancel').onclick=()=>{controller?.abort();$('status').textContent='Stopping after the current operation…'};
 $('changes').onclick=()=>diff(!showing);
 $('import').onclick=()=>$('file').click();
 $('file').onchange=e=>{loadFile(e.target.files[0]);e.target.value=''};
 window.ondragover=e=>{if(e.dataTransfer.types.includes('Files')){e.preventDefault();$('workspace').classList.add('drag')}};
 window.ondragleave=()=>{$('workspace').classList.remove('drag')};
 window.ondrop=e=>{if(e.dataTransfer.files.length){e.preventDefault();$('workspace').classList.remove('drag');if(!$('write').hidden)loadFile(e.dataTransfer.files[0]);else toast('Open Rewrite first to import a document.')}};
 $('copy').onclick=async()=>{try{await navigator.clipboard.writeText(rev.value);toast('Revision copied.')}catch{diff(false);rev.select();toast('Text selected. Press Ctrl+C or Command+C to copy.')}};
 $('export').onclick=async()=>{const q=await ask('Download revision','Export as a new text document. Check any claims, numbers and citations before sharing.',[['cancel','Cancel'],['txt','TXT'],['docx','Word (.docx)']]);if(q==='txt'||q==='docx')try{files.download(q==='txt'?new Blob([rev.value],{type:'text/plain;charset=utf-8'}):await files.docx(rev.value),shortname+'-revision.'+q)}catch(e){reportError(e)}};
 $('save').onclick=exportStudy;
}
icons();initManual();setupComparisons();$('logOfficial').onclick=()=>{$('r00').scrollIntoView({block:'center'});$('r00').focus({preventScroll:true})};initSource(bakeryExample,'Bakery · AI sample');$('known').value='AI-generated';bench();events();labInit();Trials.init();Frequency.init();
function openSection(){const id=location.hash.slice(1);if(['write','scores','trials','method'].includes(id))page(id)}
window.addEventListener('hashchange',openSection);openSection();
