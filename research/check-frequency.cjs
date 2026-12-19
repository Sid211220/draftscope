const assert=require('node:assert/strict');
require('../docs/freq-data.js');
require('../docs/frequency.js');
const rows=FrequencyRows;
const summary=Frequency.groups(rows);
assert.equal(rows.length,339);
assert.equal(summary.length,5);
assert.equal(rows.filter(x=>x.source==='HC3').length,200);
assert.equal(rows.filter(x=>x.source==='HC3'&&x.kind==='reuse').length,71);
assert(rows.every(x=>x.sha256.length===64&&x.scope==='full'&&x.score>=0&&x.score<=100));
const c=Frequency.counts(rows);
assert.deepEqual([c.checks,c.docs,c.first,c.repeat,c.reuse],[266,110,256,10,73]);
for(const s of summary){
 const sum=field=>s.scores.reduce((a,x)=>a+x[field],0);
 for(const k of ['first','repeat','reuse','checks'])assert.equal(sum(k),s.c[k]);
 assert.equal(s.hits,0);
}
const z=summary.find(t=>t.name==='ZeroGPT');
assert.deepEqual([z.c.checks,z.c.repeat,z.c.inputs,z.p.length],[104,7,97,10]);
const tmr=summary.find(t=>t.name==='TMR');
assert.deepEqual([tmr.c.checks,tmr.c.repeat,tmr.c.reuse,tmr.p.length],[151,3,71,106]);
const sample=(document,variant,score,kind='first',scope='full')=>({tester:'ZeroGPT',document,version:variant,variant,score,kind,scope});
const test=Frequency.groups([
 sample('A','base',80),sample('A','first',8),sample('A','second',0),
 sample('B','base',50),sample('B','first',2.5),sample('B','first',2.5,'repeat'),
 sample('C','base',0),sample('C','first',0),sample('D','base',100),sample('D','first',0,'first','partial'),
 sample('E','base',100),sample('E','spacing',1),sample('E','first',99)
])[0];
assert.deepEqual([test.p.length,test.hits,test.strong,test.c.repeat],[3,2,1,1]);
console.log('Public counts, exact scores, reuse, repeats and relative thresholds verified.');
