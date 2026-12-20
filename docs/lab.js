'use strict';
const urls={
 Turnitin:'https://www.turnitin.com/',ZeroGPT:'https://www.zerogpt.com/',GPTZero:'https://gptzero.me/',QuillBot:'https://quillbot.com/ai-content-detector',
 Sapling:'https://sapling.ai/ai-content-detector',Pangram:'https://www.pangram.com/',
 Copyleaks:'https://copyleaks.com/ai-content-detector',Scribbr:'https://www.scribbr.com/ai-detector/',
 Grammarly:'https://www.grammarly.com/ai-detector',Originality:'https://originality.ai/ai-checker',Winston:'https://gowinston.ai/'};
const localBridge=location.origin==='http://127.0.0.1:8074';
let apiRecords=[],generation=0,auditPlan=null;
function serviceLink(s){
 return '<a href="'+urls[s]+'" target="_blank" rel="noopener noreferrer">'+s+' ↗</a>';
}
function compareInfo(){
 const a=orig.value,b=rev.value,p=$('delta');
 const status=$('editStatus');
 status.hidden=true;
 p.hidden=busy||!a||!b;
 if(p.hidden)return;
 const info=Editor.details(a,b);
 const same=info.same?'No wording change':info.retained+'% of original four-word sequences retained';
 let msg=info.same?(info.identical?'The two texts are identical.':'Only the spacing, tabs or line breaks changed.'):'Each matching sequence counts once per occurrence. This compares wording, not authorship.';
 if(info.amounts||!info.sameAmounts)msg+=' '+(info.sameAmounts?'All '+info.amounts+' numerical entries match, including repeats. '+(!info.ordered?'Check their new positions and any references.':'Check units and what each figure describes.'):'The numerical entries differ. Check for missing, extra or altered values.');
 const plan=auditPlan;
 const current=plan&&plan.source===a&&snapshot===b;
 if(current&&plan.moved)msg+=' The note moves six figures and changes the point of view. Check who supplied the forecast, what fixed costs cover and whether any conditions were lost.';
 if(current&&plan.mode==='discussion')msg+=' All original text remains intact. Questions for discussion are an editorial addition.';
 if(current&&plan.mode==='no-fit')msg+=' Cost check needs six consecutive sentences in one paragraph covering the outside price, internal variable cost, extra annual fixed cost, annual volume, annual saving and break-even volume. Use Decision memo for other structures.';
 if(plan&&plan.source===a&&snapshot===b&&plan.seen!=null)msg+=' Changed '+plan.changed+' of '+plan.seen+' eligible sentences. Protected or skipped '+plan.locked+' passages.';
 let summary='';
 if(current){
  const label=(n,t)=>n+' '+t+(n===1?'':'s');
  if(plan.mode==='model')summary=[label(plan.accepted,'neural edit')+(plan.twoPass?' ('+plan.recovered+' from pass 2)':''),label(plan.localEdits,'local edit'),label(plan.kept,plan.unit==='sentence'?'unchanged sentence':'unchanged passage'),label(plan.checks.filter(r=>r.outcome==='Protected').length,'protected passage')].join(' · ');
  else if(plan.mode==='discussion')summary='Questions appended. Original wording preserved.';
  else if(plan.mode==='no-fit')summary='No cost comparison matched. Use Decision memo for ordinary prose.';
  else if(plan.mode==='no-questions')summary='Questions skipped. At least 150 words and no existing discussion section are required.';
  else if(plan.mode==='mismatch')summary='Unchanged. The example calculations do not reconcile.';
  else if(plan.mode==='review')summary='Unchanged. A final consistency check failed.';
  else if(plan.seen!=null)summary=plan.changed+' of '+plan.seen+' eligible sentences changed · '+plan.locked+' protected passages';
  if(plan.fallbackBoard)summary='Northline only works on its example. Used Decision memo. '+summary;
  if(info.same)summary='No wording change. '+summary;
  status.hidden=!summary;status.classList.toggle('warn',info.same);status.textContent=summary;
  if(plan.checks?.length){
   const link=document.createElement('button');link.className='quiet';link.textContent='Review passages';
   link.onclick=()=>{const d=$('editChecks');if(d){d.open=true;d.scrollIntoView({block:'center'})}};status.append(link);
  }
 }
 p.classList.toggle('warn',info.same||!info.sameAmounts||!!(current&&plan.moved));
 p.innerHTML='<h2>'+esc(same)+'</h2><p>'+esc(msg)+'</p>';
 if(current&&plan.checks?.length){
  const table=asTable(['Line / part','Result',plan.mode==='model'?'Model review':'Reason'],plan.checks.map(r=>[r.line+(r.part?' / '+r.part:''),esc(r.outcome),esc(r.reasons.join(' · '))]));
  p.innerHTML+='<details id="editChecks" '+(info.same||plan.skipped?'open':'')+'><summary>Passage review ('+plan.checks.length+')</summary>'+table+'</details>';
 }
 if(current&&plan.moved){
   const {b:buy,m,f,q,s,t,plural}=plan.fields;
   p.innerHTML+=asTable(['Check','Calculation','Reported'],[['Annual saving',esc('('+buy+' − '+m+') × '+q+' − '+f),esc(s)],['Break-even volume',esc(f+' ÷ ('+buy+' − '+m+')'),esc(t+' '+plural)]]);
 }
 if(plan?.log?.length&&plan.source===a&&snapshot===b)p.innerHTML+='<details><summary>Inspect automatic edits</summary>'+plan.log.map(e=>'<p><b>Line '+e.line+'</b><br><del>'+esc(e.before)+'</del><br>'+esc(e.after)+'</p>').join('')+'</details>';
}
function caution(){
 const info=Editor.details(orig.value,rev.value);
 const dense=s=>/\t|^Table\s+\d/im.test(s)||Draft.numbers(s).length>Draft.count(s)*.08;
 $('domain').hidden=!(dense(orig.value)||dense(rev.value)||info.same&&rev.value);
 $('domain').textContent=(info.same&&rev.value?'The drafts have identical wording. ':'')+(dense(orig.value)||dense(rev.value)?'This looks like a table or a figure-heavy report. The local models learned from short answers and can give near-zero readings even for generated financial reports. Use the source evidence.':'');
}
async function bridge(provider,text,signal,extra={}){
 if(!localBridge)throw Error('Use the optional local server.');
 const response=await fetch('/api/run',{method:'POST',headers:{'Content-Type':'application/json','X-Draftscope':'1'},body:JSON.stringify({provider,text,...extra}),signal});
 const out=await response.json();
 if(!response.ok||out.error)throw Error(out.error||'Service unavailable.');
 return out;
}
function showReadings(){
 $('apiResults').innerHTML=apiRecords.length?asTable(['Service','Text','Measure','Response'],apiRecords.map(r=>[esc(r.provider),r.side,esc(r.result.metric),Object.entries(r.result).filter(([k])=>k!=='metric').map(([k,v])=>esc(k)+' '+esc(v)+'%').join(' · ')])):'';
}
function clearAPI(){apiRecords=[];generation++;showReadings()}
let runningModel='',defaultLaptop='',installedExtras=[],fetchingModel=false;
function initLarger(status){
 const choice=$('largerChoice'),install=$('installModel'),use=$('useModel'),note=$('largerNote');
 if(status){defaultLaptop=status.modelName;installedExtras=status.installed||[];choice.options[0].textContent=defaultLaptop+' · default'}
 const refresh=()=>{
  const name=choice.value,here=Boolean(defaultLaptop),installed=!name||installedExtras.includes(name);
  install.hidden=!here||installed;use.hidden=!here||!installed;
  note.textContent=!here?'Downloads require the laptop edition. This page will not install anything.':installed?'Available on this laptop. Selecting a model makes no changes until you choose Use model.':'Download only if you have enough disk space and memory. This is optional. No text or writing sample is uploaded.';
 };
 const select=()=>{
  if(busy||fetchingModel||!defaultLaptop||choice.value&&!installedExtras.includes(choice.value))return;
  runningModel=choice.value;
  const label=runningModel||defaultLaptop;
  $('mode').querySelector('option[value="ollama"]').textContent=label+' · laptop';
  preferred='ollama';$('mode').value='ollama';hints.ollama='Running '+label+' on this laptop. Review all claims and figures.';sync();
  note.textContent=label+' selected. The model will load on the next rewrite.';
 };
 choice.onchange=refresh;use.onclick=select;
 install.onclick=async()=>{
   const tag=choice.value;
   if(!tag||!defaultLaptop||busy||fetchingModel)return;
   const display=choice.selectedOptions[0].textContent;
   if(await ask('Download '+display+'?','Ollama will download this optional model to this computer. It may use most of your memory and CPU or GPU when running. The 27B and 35B options can be impractical on a 32 GB laptop. Your other apps may slow down. The default stays available.',[['cancel','Cancel'],['ok','Download']])!=='ok')return;
   fetchingModel=choice.disabled=install.disabled=true;
   note.textContent='Downloading '+display+' through Ollama. Leave the laptop edition running.';
   try{
    const res=await fetch('/api/run',{method:'POST',headers:{'Content-Type':'application/json','X-Draftscope':'1'},body:JSON.stringify({provider:'LocalDownload',model:tag,confirmed:true})});
    const obj=await res.json();if(!res.ok||!obj.installed?.includes(tag))throw Error();
    installedExtras=obj.installed;refresh();note.textContent='Download verified. Choose Use model when ready.';
   }catch{note.textContent='Could not verify the download. Check Ollama, free space and your connection. Your previous choice is unchanged.'}
   finally{fetchingModel=choice.disabled=install.disabled=false}
 };
 refresh();
}
async function labInit(){
 initLarger(null);
 for(const [id,box] of [['copyA',orig],['copyB',rev]])$(id).onclick=async()=>{
  if(!box.value.trim())return toast('That draft is empty.');
  try{await navigator.clipboard.writeText(box.value);toast('Copied. Paste only into a service approved for this document.')}
  catch{page('write');diff(false);box.select();toast('Press Ctrl+C or Command+C to copy.')}
 };
 if(!localBridge)return;
 try{
  const res=await fetch('/api/status');if(!res.ok)return;
  const status=await res.json();
  if(status.model){
   const model=status.modelName||'Ollama';
   $('secondPassSettings').dataset.supported=status.twoPass===true?'yes':'no';
   $('mode').add(new Option(model+' · laptop','ollama'),0);if(Array.isArray(status.installed))initLarger(status);
   hints.ollama='Runs '+model+' on this laptop. Your drafts and example go only to the local editor.';
   if(!busy&&!rev.value&&$('mode').value==='quality'){preferred='ollama';$('mode').value=preferred;sync()}
  }
  if(!status.services?.length)return;
  for(let service of status.services)if(Object.hasOwn(urls,service))$('provider').add(new Option(service,service));
  $('apiPanel').hidden=false;
  $('apiRun').onclick=async()=>{
    const provider=$('provider').value,side=$('which').value,version=generation;
    const text=(side==='Original'?orig:rev).value;
    if(!text.trim())return toast('Add the selected text first.');
    if(await ask('Send the '+side.toLowerCase()+' to '+provider+'?', 'This sends the entire selected draft, '+text.length.toLocaleString()+' characters, to '+provider+' using your server key. A scan can use paid credits. Only send approved material.',[['cancel','Cancel'],['ok','Run one scan']])!=='ok')return;
    if(generation!==version)return;
    $('apiRun').disabled=true;$('apiRun').textContent='Checking…';
    try{
      const result=await bridge(provider,text);
      if(generation!==version)return toast('Draft changed. Result discarded.');
      apiRecords.push({time:new Date().toISOString(),provider,side,result});manual=true;showReadings();
    }catch(e){toast(e.message)}
    finally{$('apiRun').disabled=false;$('apiRun').textContent='Run one scan'}
  };
 }catch{}
}
