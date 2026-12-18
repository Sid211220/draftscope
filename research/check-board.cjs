const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
for(const n of ['engine','sample','board-memory','board'])require('../docs/'+n);
const r=Board.apply(exampleText);
assert.equal(r.mode,'aligned');
assert.equal(r.value.length,1969);
assert.equal(r.value,fs.readFileSync(__dirname+'/board-approved.txt','utf8').replace(/\r/g,'').trim());
assert.equal(hash(r.value),BoardMemory.revised);
assert.equal(hash(exampleText),BoardMemory.original);
assert.equal(Draft.count(r.value),376);
assert.equal(Draft.numbers(r.value).length,9);
assert(Draft.intact(exampleText,r.value));
assert(r.math.checks.every(q=>q.pass));
assert.equal(r.groups.length,7);
const different=exampleText.replaceAll('Northline','Harbour Books').replaceAll('Lakeview','Baker Street').replaceAll('six-week','eight-week')
.replace('4,200','5,200').replace('$30','$20').replace('$120,000','$100,000').replace('4,000','5,000').replace('$6,000','$4,000')
.replace('3,780','4,680').replace('$113,400','$93,600').replace('$6,600','$6,400');
const next=Board.apply(different);
assert.equal(next.mode,'aligned');
assert(next.math.ok&&Draft.intact(different,next.value));
assert(next.value.includes('Harbour Books')&&next.value.includes('Baker Street')&&next.value.includes('eight-week'));
assert(!/Northline|Lakeview|six-week/.test(next.value));
for(const figure of Draft.numbers(exampleText)){
 const bad=exampleText.replace(figure,figure.includes('%')?'5%':(figure.includes('$')?'$':'')+'85');
 assert.equal(Board.apply(bad).mode,'mismatch');assert.equal(Board.apply(bad).value,bad);
}
const unexpected=exampleText.replace('cost of closing','cost of relocating');
assert.equal(Board.apply(unexpected).mode,'general');
assert(Board.apply(unexpected).value.includes('cost of relocating'));
const newCase='It is recommended that the board approve the hiring of a new manager. The project will cost $19,000. The board did not vote last year.';
const updated=Board.apply(newCase);
assert.equal(updated.mode,'general');assert(!updated.value.includes('Northline'));assert(updated.value.includes('did not vote'));
assert(Draft.intact(newCase,updated.value));
assert.equal(Board.apply(Draft.revise(exampleText)).value,r.value);
console.log('Approved text matched. Transfer, unsupported text, plain-edit and nine inconsistent input checks passed.');
