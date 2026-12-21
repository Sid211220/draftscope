const assert=require('node:assert/strict');
for(const k of ['engine','editor','quality','revision'])require('../docs/'+k);
const controls=[
 ['Although a cabin promises higher theoretical sales, it would cost $120 more.','A cabin would cost $120 more.','theoretical status'],
 ['The estimate covers deliveries alone.','The estimate covers deliveries.','only to this group'],
 ['The new fee effectively excludes visitors.','The new fee excludes visitors.','practical effect'],
 ['There is a significant risk of cancellation.','There is a risk of cancellation.','strength of the risk'],
 ['The trial had lower costs but fewer orders.','The trial had lower costs.','both sides'],
 ['A minority of shops asked for weekly updates.','A majority of shops asked for weekly updates.','same group'],
 ['The rate is $15 per pallet per week.','The rate is $15 per shipment per week.','compound rate'],
 ['The agency has received 20 orders since June.','The agency logged 20 orders since June.','receipt'],
 ['The firm currently needs two trucks.','The firm needs two trucks.','present'],
 ['The operator has decided to renew.','The operator decided to renew.','timing'],
 ['The coordinator says that costs increased.','The coordinator says costs increased.','Only the word'],
 ['The drivers return their keys at noon.','At noon, the drivers return keys.','ownership'],
 ['The chair states that wages fell, and that rent increased.','The chair states wages fell and rent increased.','two attributed'],
 ['Members of the public asked for assistance.','Public members asked for assistance.','members of the public'],
 ['Staff need immediate access to the site.','Immediate access to the site is required by staff.','direct statement']
];
for(const [a,b,needle] of controls)assert(Revision.review(a,b).some(r=>r.includes(needle)),needle);
const safe=[
 ['The desk has received 19 calls since February.','Since February, the desk has received 19 calls.'],
 ['Although costs are higher, the van has lower fuel consumption.','The van has lower fuel consumption despite higher costs.'],
 ['The group of drivers needs a car.','A car is necessary for the group of drivers.'],
 ['The cost is $25 per pallet per week.','The price is $25 per pallet per week.']
];
for(const [a,b] of safe)assert.deepEqual(Revision.review(a,b),[]);
assert.equal(Revision.local(safe[0][0]).value,safe[0][1]);
assert.equal(Revision.local('Staff currently carry out a review of each file.').value,'Staff currently review each file.');
assert.equal(Revision.local('We have made a decision to stay.').value,'We have decided to stay.');
console.log('Scope, receipt, timing, attribution, compound rates and direct language passed.');
