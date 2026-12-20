// Artificial paragraphs. The model callback records exactly which sentences reach it.
const assert=require('node:assert/strict');
const left='The manager will review the figures after six weeks.';
const right='The designer should conduct a review of the contract.';
const direct='After six weeks, the manager will examine the figures.';
const protecteds=[
 'The memo calls the reserve “unavailable until spring”.',
 'The chair said, “Keep the lease. Recheck the terms first.”',
 'The chair said, "Wait until May. Check the quote again."',
 'The team paid $580 last year [7].',
 'The team paid $580 last year (Reed et al. 2021, p. 5).',
 'The original fee was $21.50 (Lake, 2020).',
 'The policy refers to the "Winter. Early Access" trial.',
 'The vendor said “we expect a rise” in the revised estimate [8].'
];
const hold=[
 'Table 1\n'+left+'  '+protecteds[0]+' '+right,
 'References\n'+left+' '+protecteds[0]+' '+right,
 '1. '+left+' '+protecteds[0]+' '+right,
 'Figure 8. '+left+' '+protecteds[1]+' '+right,
 left+'\t'+protecteds[2]+'\t'+right,
 left+' | '+protecteds[1]+' | '+right,
 left+' Visit https://example.org/test. '+right,
 left+' '+String.fromCharCode(96)+'Item A'+String.fromCharCode(96)+'. '+right,
 left+' “A long statement begins.\n'+right+'\nThe statement ends here.”',
 left+' "This statement never ends. '+right,
 left+' (Taylor, 2020. '+right,
 left+' [Advisory board, 2020.\n'+right+'\nPage 8.]',
 left+' [An unclosed citation.\n'+right
];
async function compare(R){
 let neural=0,local=0,hidden=0;
 const invoke=(text,fn,alt)=>R.aligned(text,fn,()=>{},new AbortController().signal,Quality.substantial,alt);
 for(const mid of protecteds){
  const text=left+'  '+mid+'   '+right;
  const passes=[];
  const fn=async lines=>{
   assert(lines.every(s=>s===left||s===right),'Protected material reached generation');
   passes.push([...lines]);return lines.map(s=>s===left?direct:s);
  };
  const r=await invoke(text,fn,fn);
  assert(r.value.includes('  '+mid+'   '));assert(Draft.intact(text,r.value));
  assert(!r.log.some(l=>l.before===mid));
  assert(r.checks.some(t=>t.outcome==='Protected'));
  if(passes.length)assert.deepEqual(passes.flat().slice(0,2),[left,right]);
  hidden+=1;neural+=r.log.length;
  const l=R.local(text);assert(l.value.includes('  '+mid+'   '));assert(Draft.intact(text,l.value));local+=l.log.length;
 }
 for(const s of hold){
  let requested=false;
  const r=await invoke(s,async lines=>{requested=true;return lines});
  assert.equal(requested,false);
  assert.equal(r.value,s);assert.equal(R.local(s).value,s);
 }
 const claims='The board cautions that rent may rise in the coming quarter, and that the agency could require additional staff to manage the queue.';
 assert(R.review(claims,claims.replace(', and that','. That')).some(s=>s.includes('attributed')));
 assert.equal(R.local(claims).value,claims);
 assert(R.review('The margin was negative four percent.','The margin was four percent.').some(s=>s.includes('negative')));
 assert(R.review('The agency needs immediate access.','The agency needs access.').some(s=>s.includes('urgency')));
 const terms=[
  ['The retailer offers a discounted rate of $65 per order.','The retailer offers a rate of $65 per order.'],
  ['The tenant pays a refundable deposit of $70.','The tenant pays a deposit of $70.'],
  ['The retailer billed a nonrefundable setup fee.','The retailer billed a setup fee.'],
  ['The subscription requires an upfront payment of $90.','The subscription requires a payment of $90.']
 ];
 const alerts=terms.filter(([a,b])=>R.review(a,b).length).length;
 assert.deepEqual(R.review('The theatre charged a discounted rate of $35 in May.','In May, the theatre charged a discounted rate of $35.'),[]);
 return {neural,local,hidden,alerts};
}
module.exports={compare,protecteds,left,right};
if(require.main===module){
 for(const key of ['engine','editor','quality','revision'])require('../docs/'+key);
 compare(Revision).then(r=>{
  assert.equal(r.neural,16);assert.equal(r.local,16);assert.equal(r.alerts,4);
  console.log('Mixed paragraphs passed. Protected quotations, citations, incomplete spans, structural lines and financial terms.');
 }).catch(e=>{console.error(e);process.exitCode=1});
}
