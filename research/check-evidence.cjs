// Hand-authored development examples. No report excerpts or detector calls.
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const dir=path.join(__dirname,fs.existsSync(path.join(__dirname,'../dist'))?'../dist':'../docs');
for(const file of ['engine','editor','revision'])require(path.join(dir,file+'.js'));
const unsafe=[
 ['The new pump promises a reduction in downtime.','The new pump reduces downtime.'],
 ['The workshop promised to complete the work by Friday.','The workshop completed the work by Friday.'],
 ['The new burner has a theoretical advantage in cold weather.','The new burner has an advantage in cold weather.'],
 ['The permit offered higher theoretical output at the same cost.','The permit offered the same cost.'],
 ['The recommendation to the committee was to postpone the vote.','The committee recommendation was to postpone the vote.'],
 ['The advice to the director was to close the annex.','The director’s advice was to close the annex.'],
 ['The losses are well-documented in the ledger.','The ledger well-documented the losses.'],
 ['The incident was well-documented by the caretaker.','The caretaker well-documented the incident.'],
 ['The company has permission to rent a van.','The company rents a van.'],
 ['The council authorised the team to order the parts.','The team ordered the parts.']
];
const valid=[
 ['The new pump promises a reduction in downtime.','The new pump promises to reduce downtime.'],
 ['The new burner has a theoretical advantage in cold weather.','In cold weather, the new burner has a theoretical advantage.'],
 ['The recommendation to the committee was to postpone the vote.','The recommendation to the committee was to delay the vote.'],
 ['The advice to the director was to close the annex.','The advice to the director was to shut the annex.'],
 ['The incident was well-documented by the caretaker.','The caretaker documented the incident well.'],
 ['The company has permission to rent a van.','The company has permission to hire a van.'],
 ['The council authorised the team to order the parts.','The council authorised the team to purchase the parts.']
];
const edits=[
 ['We have yet to receive the invoice.','We have not yet received the invoice.'],
 ['We have yet to confirm the final price.','We have not yet confirmed the final price.'],
 ['The supplier has yet to send the revised terms.','The supplier has not yet sent the revised terms.'],
 ['I have yet to check the order.','I have not yet checked the order.'],
 ['The board has yet to approve the repair expenditure.','The board has not yet approved the repair expenditure.'],
 ['We have yet to run the pump at capacity.','We have not yet run the pump at capacity.']
];
const summarize=()=>{
 const flag=unsafe.map(([a,b])=>Revision.review(a,b).length>0);
 const keep=valid.map(([a,b])=>Revision.review(a,b).length===0);
 const edit=edits.map(([a,b])=>Revision.local(a).value===b);
 return {flag,keep,edit};
};
if(require.main===module){
 const r=summarize();
 for(const [k,v] of Object.entries(r)){
  console.log(k,v.filter(Boolean).length,'of',v.length,'missed indexes',v.flatMap((p,i)=>p?[]:[i]));
 }
 assert.ok(Object.values(r).flat().every(Boolean));
 for(const t of ['They have yet to agree to the offer.','We have yet to receive the invoice, and the buyer promised to call.','We have yet to confirm or deny the report.']){
   assert.equal(Revision.local(t).value,t);
 }
}
module.exports={unsafe,valid,edits,summarize};
