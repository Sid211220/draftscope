// Artificial sentence pairs for development. None are held-out report scores.
const assert=require('node:assert/strict');
const bad=[
 ['The lease payment is offset by the energy rebate.','The lease payment offsets the energy rebate.'],
 ['The freight rebate offsets the storage charge.','The storage charge offsets the freight rebate.'],
 ['The fee is calculated to be offset by savings.','The fee is offset by savings.'],
 ['The spring refund is offset by the winter charge.','The winter charge is offset by the spring refund.'],
 ['The wholesaler pays the distributor for each shipment.','The distributor pays the wholesaler for each shipment.'],
 ['The florist paid the courier for delivery.','The florist was paid by the courier for delivery.'],
 ['The broker charged the seller for storage.','The seller charged the broker for storage.'],
 ['The vendor reimbursed the retailer for shipping.','The retailer reimbursed the vendor for shipping.'],
 ['The promotion could trigger a price cut by rivals.','The rivals could trigger a price cut with the promotion.'],
 ['The rebate could trigger protests by suppliers.','The suppliers could trigger protests over the rebate.'],
 ['The staffing plan allows the office to operate overnight.','The office operates overnight under the staffing plan.'],
 ['The warehouse needs to inspect damaged packages.','The warehouse inspects damaged packages.'],
 ['The branch no longer needs to process invoices.','The branch no longer processes invoices.'],
 ['The contract permits the supplier to replace damaged items.','The supplier replaces damaged items under the contract.'],
 ['The schedule should be tested on weekdays.','We should test the schedule on weekdays.'],
 ['The company recommends a trial at the pier.','We recommend a company trial at the pier.'],
 ['The branch needs two additional accountants.','The branch needs two accountants.'],
 ['The order includes an extra six cartons.','The order includes six cartons.']
];
const good=[
 ['The lease payment is offset by the energy rebate.','The energy rebate offsets the lease payment.'],
 ['The freight rebate offsets the storage charge.','The storage charge is offset by the freight rebate.'],
 ['The refund offsets the fee in March.','In March, the refund offsets the fee.'],
 ['The retailer paid the courier for delivery.','The courier was paid by the retailer for delivery.'],
 ['The broker charged the seller for storage.','For storage, the broker charged the seller.'],
 ['The vendor reimbursed the retailer on Friday.','On Friday, the vendor reimbursed the retailer.'],
 ['The schedule enables the office to operate overnight.','The schedule allows the office to operate overnight.'],
 ['The agency may need four more drivers.','The agency may require four more drivers.'],
 ['The branch needs to inspect all packages.','The branch has to inspect all packages.'],
 ['The branch needs two additional accountants.','The branch needs two extra accountants.'],
 ['We will test the schedule on weekdays.','On weekdays, we will test the schedule.'],
 ['The fee is calculated to be low in July.','In July, the fee is calculated to be low.']
];
function compare(R){
 const missed=bad.flatMap(([a,b],i)=>R.review(a,b).length?[]:[i]);
 const falseAlerts=good.flatMap(([a,b],i)=>R.review(a,b).length?[[i,R.review(a,b)]]:[]);
 return {flagged:bad.length-missed.length,bad:bad.length,accepted:good.length-falseAlerts.length,good:good.length,missed,falseAlerts};
}
module.exports={compare};
if(require.main===module){
 for(const f of ['engine','editor','revision'])require('../docs/'+f);
 const result=compare(Revision);
 console.log('Relationship controls',JSON.stringify(result));
 assert.deepEqual(result.missed,[]);assert.deepEqual(result.falseAlerts,[]);
 const examples=[
  ['The studio spends $600 a month on rent.','Rent costs the studio $600 a month.'],
  ['A pilot would cost $320 each week in wages and insurance.','Wages and insurance for a pilot would cost $320 each week.'],
  ['Installing the press would require $750 at the outset.','At the outset, installing the press would require $750.']
 ];
 for(const [source,expected] of examples){
  assert.equal(Revision.local(source).value,expected);
  assert(Draft.intact(source,expected));
 }
 for(const s of ['The studio no longer pays $60 a week for rent.','The office spends $50 a week on fuel only if orders rise.','The office pays $400 a month for rent [5].']){
  assert.equal(Revision.local(s).value,s);
 }
 (async()=>{
  const source=bad[0][0],error=bad[0][1],valid=good[0][1];
  const r=await Revision.aligned(source,async()=>[error],()=>{},new AbortController().signal,()=>true,async()=>[valid]);
  assert.equal(r.recovered,1);assert.equal(r.value,valid);assert.match(r.checks[0].reasons[0],/offsets/);
  const rejected=await Revision.aligned(source,async()=>[error],()=>{},new AbortController().signal,()=>true);
  assert.equal(rejected.accepted,0);assert.equal(rejected.value,source);
 })().catch(error=>{console.error(error);process.exitCode=1});
}
