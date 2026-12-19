const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
for(const n of ['engine','editor','revision','cost-review','discussion'])require('../docs/'+n);
const source=fs.readFileSync(path.join(__dirname,'bakery-example.txt'),'utf8').trim();
require('../docs/bakery');
assert.equal(bakeryExample,source.replace(/\r\n/g,'\n'));
assert.equal(Draft.count(source),191);
assert.equal(Editor.apply(source).value,source);
for(const m of ['light','plain'])assert.equal(Draft.revise(source,m),source);
assert.equal(CostReview.apply(source).mode,'no-fit');
assert(Discussion.apply(source).value.startsWith(source));
for(const s of ['A clinic is considering the purchase of a new scanner for $800.','The warehouse is planning to reduce the amount of time spent unloading freight.','The library expects demand to grow during the summer.']){
 const result=Revision.local(s);
 assert(Revision.changed(s,result.value));assert(Draft.intact(s,result.value));
}
assert.equal(Revision.local('The entire team arrives at noon.').changed,0);
for(const m of ['decision','plain','light']){
 const x=Revision.local(source,m);assert(Draft.intact(source,x.value));assert(x.changed>=4);assert(x.checks.length===4);
 console.log(m,x.changed,'of',x.seen,'changed, all numerical entries in order.');
}
const r=Revision.review;
assert.match(r('The bakery may hire more staff.','The bakery will hire more staff.').join(),/certainty/);
assert.match(r('The bakery may hire more staff.','The bakery will hire more staff.').join(),/missing “may”, added “will”/);
assert.match(r('The company pays $24 per order.','The company pays $29 per order.').join(),/missing “\$24”, added “\$29”/);
assert.match(r('The company buys 10 and sells 20.','The company buys 20 and sells 10.').join(),/\(order changed\)/);
assert.match(r('The income rose by 25%.','The income rose by 24%.').join(),/Number/);
assert.match(r('They may sell 50 kg.','They may sell 50 units.').join(),/Unit/);
assert.match(r('The manager interviewed Kelly yesterday.','The manager interviewed Gary yesterday.').join(),/Name/);
assert.match(r('The manager interviewed Kelly yesterday.','The manager interviewed Kelly yesterday').join(),/Incomplete/);
assert.match(r('The manager approved the distribution contract.','We sent him back.').join(),/terms/);
assert.match(r('Test text','').join(),/Empty/);
assert.match(r('Test text','Test text').join(),/repeated/);
assert.match(r('The manager recorded sales.','The manager recorded all sales during the extended summer season.').join(),/Length/);
assert.match(r('The manager recorded sales.','The manager recorded sales!').join(),/formatting/);
assert.deepEqual(r('The manager recorded sales during the holiday.','During the holiday, the manager recorded sales.'),[]);
for(const m of ['light','plain','decision']){
 const raw='Table 2\nA small shop is considering whether to expand.\nRevenue\t$450\n2. Review\n“A small shop is considering whether to expand.”\nReferences\nA shop is considering whether to expand.';
 assert.equal(Revision.local(raw,m).value,raw);
}
(async()=>{
 const run=(s,fn)=>Revision.model(s,fn,()=>{},new AbortController().signal);
 const rr=await run(source,s=>s);
 assert.equal(rr.checks.length,4);assert.equal(rr.localEdits,4);assert.equal(rr.kept,0);assert.equal(rr.skipped,4);assert.equal(rr.accepted,0);
 assert.equal(rr.value,Revision.local(source).value);
 assert(rr.checks.every(r=>r.reasons.includes('Model repeated the input')));
 const mix=await run(source,s=>s.replace('$90','$91').replace('could','will'));
 assert(Draft.intact(source,mix.value));assert.match(mix.checks[1].reasons.join(),/Number/);assert.match(mix.checks[3].reasons.join(),/certainty/);
 const t='The staff arrive at noon.    They leave early every day.  ';
 const x=await run(t,s=>s);assert.equal(x.value,t);assert.equal(x.kept,1);
 assert.equal((await run('The manager recorded sales during the holiday.',s=>'During the holiday, the manager recorded sales.')).checks[0].outcome,'Protected');
 const y=await run('The manager recorded every sale during the busy holiday.',s=>'During the busy holiday, the manager recorded every sale.');
 assert.equal(y.accepted,1);
 console.log('Four identical neural replies produced four explained local edits. Negative controls passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
