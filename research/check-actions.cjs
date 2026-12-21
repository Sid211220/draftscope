// Artificial business sentences. No document uploads, inference or detector calls.
const assert=require('node:assert/strict');
const examples=[
 ['The service team will conduct an inspection of each unit.','The service team will inspect each unit.'],
 ['The firm could carry out an audit of the inventory.','The firm could audit the inventory.'],
 ['The analysts must undertake a calculation of the cost.','The analysts must calculate the cost.'],
 ['The store may perform a reassessment of its lease.','The store may reassess its lease.'],
 ['The manager should not make an adjustment to the estimate.','The manager should not adjust the estimate.'],
 ['The managers intend to provide a summary of their findings.','The managers intend to summarize their findings.'],
 ['The staff will provide an explanation of the difference.','The staff will explain the difference.'],
 ['The results of the customer survey suggest that only 60% of customers agree.','The customer survey results suggest that only 60% of customers agree.'],
 ['The monthly cost of the new lease is estimated at $3,240.','The estimated monthly cost of the new lease is $3,240.'],
 ['The cost for each machine is estimated at £90 per week.','The estimated cost for each machine is £90 per week.'],
 ['The firm incurred additional maintenance costs of $2,180 last month.','The firm incurred $2,180 in additional maintenance costs last month.'],
 ['Our branch incurred costs of ₹50,000.','Our branch incurred ₹50,000 in costs.']
];
const negatives=[
 'The clerk conducted an inspection of a single stall.',
 'Managers who conduct an inspection of the premises sign the form.',
 'The agency might provide a description of the options to the tenants.',
 'The service team will provide a summary of the report for the tenant.',
 'The annual cost of the plan is estimated at $300 only if demand falls.',
 'The annual cost of the plan is estimated at $300 before tax.',
 'The customer survey results show that hire costs increased.',
 'The company incurred costs of $400 and received a rebate of $70.',
 'The store may make an adjustment to the fee for staff.',
 'The firm will undertake an independent examination of the records.',
 'The driver said “We will conduct an inspection of each unit.”',
 'The staff will carry out an audit of the stock [6].'
];
const bad=[
 ['The new supplier promises 12 shipments per week.','The new supplier delivers 12 shipments per week.','promise'],
 ['The proposal to the board includes free storage.','The board proposal includes free storage.','advice'],
 ['The advice from the committee was clear.','The advice to the committee was clear.','advice'],
 ['The results remain inconclusive after the trial.','The results are clear after the trial.','inconclusive'],
 ['The estimates are unverified and could change.','The estimates could change.','verified'],
 ['The trial recorded cost savings of 12%.','The trial recorded savings of 12%.','savings'],
 ['The report contains insufficient evidence.','The report contains evidence.','shortage'],
 ['The service logs list twelve bookings.','The service logs list twelve refunds.','Unit tied'],
 ['The business processes 25 shipments each week.','The business processes 25 requests each week.','Unit tied'],
 ['The schedule is intended to reduce delays.','The schedule reduces delays.','promise']
];
function measure(R){
 const action=examples.map(([a,b])=>R.local(a).value===b);
 const hold=negatives.map(a=>R.local(a).value===a);
 const flags=bad.map(([a,b,k])=>R.review(a,b).some(x=>x.includes(k)));
 return {action,hold,flags};
}
module.exports={measure,examples,negatives,bad};
if(require.main===module){
 for(const n of ['engine','editor','quality','revision'])require('../docs/'+n+'.js');
 const result=measure(Revision);
 for(const [k,fixtures] of [['action',examples],['hold',negatives],['flags',bad]])result[k].forEach((ok,i)=>assert(ok,JSON.stringify([k,fixtures[i]])));
 for(const [a,b] of examples)assert(Draft.intact(a,b));
 console.log('12 direct edits, 12 protected cases and 10 meaning checks passed.');
}
