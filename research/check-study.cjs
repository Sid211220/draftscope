const assert=require('node:assert/strict');
for(const s of ['engine','editor','compare','sample','model'])require('../docs/'+s);
assert.equal(Pairs.change('*%','0',true),null);
assert.equal(Pairs.change('10','0',true),null);
assert.equal(Pairs.change('100','85%',true).inRange,false);
assert.equal(Pairs.change('100','90',true).inRange,false);
assert.equal(Pairs.change('100','10').inRange,true);
assert.equal(Pairs.change('100','5').strong,true);
assert.equal(Pairs.change('100','0').strong,true);
assert.equal(Pairs.change('100','10.01').inRange,false);
assert.equal(Pairs.change('80','8').inRange,true);
assert.equal(Pairs.change('80','4').strong,true);
assert.equal(Pairs.change('80','4.01').strong,false);
assert.equal(Pairs.change('80','8.01').inRange,false);
assert.equal(Pairs.change('0','0').relative,null);
assert.equal(Pairs.change('0','0').inRange,false);
assert.equal(Pairs.change('100','84.99').inRange,false);
assert.equal(Pairs.change('0','90').drop,-90);
assert.equal(Pairs.change(null,'0'),null);
assert.equal(Pairs.change('N/A',0),null);
assert.equal(Pairs.change('20','0',true).drop,20);
assert.equal(Pairs.change('19','0',true),null);
const tools=['Turnitin','A','B'];
assert.deepEqual(Pairs.compare([{Turnitin:'*%',A:2,B:9},{Turnitin:40,A:42,B:50},{Turnitin:60,A:58,B:64},{Turnitin:20,A:99}],tools),{eligible:3,count:2,rows:[['A',2],['B',7]]});
assert.equal(Pairs.compare([{A:20}],tools).count,0);
assert(Editor.details('A\tB\nC','A B    C').same);
assert(!Editor.details('A 1','A 11').sameAmounts);
assert(!Editor.accept('The value may rise by $20 million.','The value may rise by $20 billion.'));
assert(!Editor.accept('The value may rise by $20.','The value will rise by $20.'));
assert(!Editor.accept('The value was −4.6%.','The value was 4.6%.'));
const memos=[
 'The question becomes which plan delivers more capacity at the same cost.',
 'We recommend Plan B, with a reserve of $400 for freight. We may need to wait until June.',
 'The team must choose between Option A, a lease for $12,000, and Option B, a purchase for $90,000.',
 'Each unit provides a contribution of $41 after variable costs.',
 'Either team could win the next round. We had no forecast to offer.',
 'The temperature remained at 17°C.\nTable 1. Recorded data\nWe recommend that samples be checked.\n3. Method\nThe board should not change the policy.',
 'We recommend that the service remain open.\nFee\t$5.20\t−3.1%\nReferences\nWe recommend that all branches close.'
];
let total=0;
for(const text of memos){
 const r=Editor.apply(text);
 assert(Draft.intact(text,r.value));assert(!/Northline|Lakeview|,\./.test(r.value));
 total+=r.changed;
}
assert(Editor.apply(memos[6]).value.endsWith(memos[6].slice(memos[6].indexOf('\n'))));
assert.equal(Editor.apply(memos[5]).value,memos[5]);
assert.equal(Editor.apply(memos[4]).changed,0);
assert(total>=5);
assert.equal(Trained.models.length,3);
assert.equal(Trained.models[2].hidden.length,20);
console.log('Study checks passed, including suppression, same-text comparisons, units, signs and protected tables.');
