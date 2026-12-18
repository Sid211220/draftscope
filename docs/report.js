/* Inspect the label on an existing export. No network calls and no identity inference. */
(function(g){
 function readIndicator(raw){
  const text=String(raw).replace(/\s+/g,' ').trim();
  const match=text.match(/(?:^|\s)(\*|\d{1,3})\s*%\s*detected as AI\b/i);
  const similarity=text.match(/(?:^|\s)(\d{1,3})\s*%\s*Overall Similarity\b/i);
  if(match&&similarity)return {kind:'unknown'};
  if(match&&/AI Writing (?:Overview|Submission)|AI.generated only/i.test(text)){
   if(match[1]==='*')return {kind:'suppressed',value:'*%',min:1,max:19};
   const n=Number(match[1]);
   if(n<=100)return {kind:'ai',value:n+'%',legacy:n>0&&n<20};
  }
  if(similarity&&Number(similarity[1])<=100)return {kind:'similarity',value:similarity[1]+'%'};
  return {kind:'unknown'};
 }
 function setupReader(){
  const input=$('reportPDF'),output=$('reading');
  $('inspectPDF').onclick=()=>input.click();
  input.onchange=async()=>{
   const f=input.files[0];input.value='';if(!f)return;
   try{
    $('inspectPDF').disabled=true;
    output.textContent='Reading the overview on this device…';
    if(!/\.pdf$/i.test(f.name))throw Error('Choose an AI Writing or Similarity report PDF.');
    const result=readIndicator(await files.read(f,3));
    const msg={
     suppressed:'AI Writing · *% means 1–19%. An exact score or exact change cannot be determined.',
     ai:'AI Writing · '+result.value+(result.legacy?' · Check this older or atypical numeric result in the institution’s viewer.':''),
     similarity:'Overall Similarity · '+result.value+'. This measures text matches. It cannot supply an AI Writing score.',
     unknown:'No unambiguous result in the first three pages. Check the AI Writing tab in the original report.'
    };
    output.textContent=msg[result.kind]+' This preview does not authenticate the PDF or link it to a draft. Confirm the submission and text before entering a reading.';
   }catch(e){output.textContent=e.message||'Check the report manually.'}
   finally{$('inspectPDF').disabled=false}
  };
 }
 g.Reports={readIndicator,setupReader};
})(globalThis);
