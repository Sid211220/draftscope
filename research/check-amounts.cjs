// Standalone synthetic examples. These checks never submit documents or call a model.
const assert=require('node:assert/strict');
for(const key of ['engine','editor'])require('../docs/'+key);
require('../docs/revision');
const R=Revision;
const price=['$13,500','$13500','£3,240.60','€910','₹1,020,350'];
for(const value of price){
 const a='The new press would cost '+value+' and would require extra space.';
 const b='The new press would cost '+value+'. It would require extra space.';
 assert.equal(R.local(a).value,b);
 assert(Draft.intact(a,b));
 for(const limit of [' if the lease expires',' only during winter',' after the move',' until June',' when demand rises',' unless space becomes available',' each year']){
  const s=a.slice(0,-1)+limit+'.';
  assert.equal(R.local(s).value,s);
 }
}
const complex=[
 'The new press would cost $4,200 per month and would require extra space.',
 'The new press would cost $4,200 and could require extra space.',
 'The new presses would cost $4,200 and would require extra space.',
 'The new analyst would cost $4,200 and would require extra space.',
 'The new press would cost $4,200 and would require extra space [3].',
 'The new press would cost $4,200 and would require extra space (Hale, 2022).',
 'If prices fall, the team may review the contract only when orders drop.',
 'If prices fall, the team may review the contract and cancel the delivery.',
 'If prices fall, the team may review the contract if the board agrees.'
];
for(const s of complex)assert.equal(R.local(s).value,s,s);
assert.equal(R.local('If prices fall, the team may review the contract.').value,'The team may review the contract if prices fall.');
assert.equal(R.local('The branch should conduct a review of the contract.').value,'The branch should review the contract.');
const changed=[
 ['The sample suggests a decline in ticket demand.','The sample shows a decline in ticket demand.','tentative'],
 ['The decision depends heavily on historical sales.','The decision reflects historical sales.','dependency'],
 ['The committee proposed a trial at the pier.','The committee started a trial at the pier.','proposal'],
 ['It is crucial to note the limited sample size.','Note the limited sample size.','emphasis']
];
for(const [a,b,k] of changed)assert(R.review(a,b).some(v=>v.includes(k)),k);
console.log('Five price formats, 35 shared conditions, nine protected cases, two wording changes and four evidence checks passed.');
