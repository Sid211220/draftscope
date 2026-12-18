const assert=require('node:assert/strict');
require('../docs/engine');require('../docs/sample');require('../docs/model');
global.JSZip=require('../docs/lib/jszip.min.js');
require('../docs/io');
const revised=Draft.revise(exampleText);
assert.notEqual(revised,exampleText);assert.equal(Draft.count(revised)>300,true);
assert(Draft.intact(exampleText,revised));
assert(!Draft.intact('There are $40.','There are $50.'));
assert(!Draft.intact('Evidence [3]','Evidence [4]'));
assert(!Draft.consistent('The Northline store will open.','The North Line store will open.'));
assert(!Draft.consistent('Sales might fall.','Sales will fall.'));
assert(!Draft.consistent('They do not charge interest.','They do charge interest.'));
assert(Draft.consistent('A Northline store may open.','The Northline shop may open.'));
assert.equal(Draft.revise('In order to plan, we must utilize data.'),'To plan, we must use data.');
assert.equal(Draft.revise('The group would have the ability to sell.'),'The group would be able to sell.');
assert.equal(Draft.revise('A significant number of the customers left.'),'Many of the customers left.');
assert.equal(Draft.revise('The board cited “a significant number of markets” (Zhang, 2024).'),'The board cited “a significant number of markets” (Zhang, 2024).');
assert.equal(Draft.revise('References\nA large number of items.'),'References\nA large number of items.');
for(const m of Trained.models){
 assert.equal(Draft.assess('A short line',m).index,null);
 for(const s of [exampleText,revised]){
 const a=Draft.assess(s,m);assert(a.index>=0&&a.index<=100);assert.equal(a.n,Draft.count(s));
 console.log('Words, index, share:',a.n,a.index,a.share);
 }
 for(const r of m.eval.slice(0,2))assert.equal(r.tp+r.fp+r.fn+r.tn,Trained.test);
}
(async()=>{
 const file=await files.docx(revised);
 const z=await JSZip.loadAsync(await file.arrayBuffer());
 assert((await z.file('word/document.xml').async('string')).includes('4,200'));
 console.log('Rewrite, score and DOCX checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});
