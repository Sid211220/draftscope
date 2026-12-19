// Verify the exact inputs behind each reported measurement, without a network request.
// Use --build to regenerate the public dataset. Use --export EXISTING_EMPTY_DIR for TMR inputs.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const sha=s=>require('node:crypto').createHash('sha256').update(s).digest('hex');
const lib=path.resolve(__dirname,'../docs/');
for(const n of ['engine','editor','cost-review','discussion'])require(path.join(lib,n));
const ledger=require('./measurements.json'),bench=require('./benchmark.json');
const titles={harbour:'Harbour · Laundry',ember:'Ember · Printing',meridian:'Meridian · Packaging',cedar:'Cedar · Fleet',larch:'Larch · Calibration',willow:'Willow · Credit'};
const names=['brief','review','risk','walk','question','unit','balance','calculation','charge','uncertainty','allocation','rates','charge-short','split','division','volume','difference','demand','bill','one','count','spread','simple','estimate','sales','orders','certainty','decision','answer','forecast','ask','check'];
function version(a,v){
 if(v==='base')return a;
 if(v==='old')return Editor.apply(a).value;
 if(v==='discussion'){
   const p=Discussion.apply(a);
   assert.equal(p.value.slice(0,p.insertAt)+p.value.slice(p.insertAt+p.length),a);
   return p.value;
 }
 const i=/^appendix\d+$/.test(v)?32+Number(v.slice(8)):names.indexOf(v);
 assert(i>=0&&i<=59);
 return CostReview.apply(a,i).value;
}
const inRange=x=>x>=10&&x<=15;
const inputs=new Map(),cases=[],rows=[],seen=new Set();
const get=(id,k)=>ledger.trials.find(x=>x.caseID===id&&x.variant===k);
for(const [id,title] of Object.entries(titles)){
 const a=fs.readFileSync(path.join(__dirname,'cases',id+'.txt'),'utf8').trim();
 const original=get(id,'base'),pilot=id==='harbour',cost=CostReview.apply(a);
 const selected=cost.matched?'appendix17':'old',b=get(id,selected);
 if(!pilot)assert.equal(ledger.trials.find(x=>x.caseID===id&&x.variant!=='base'),b);
 assert.equal(sha(cost.matched?cost.value:Editor.apply(a).value),b.sha256);
 assert.equal(b.aiPercent,({harbour:85.7,ember:88.5,meridian:62.8,cedar:49.8,larch:83.7,willow:100})[id]);
 assert.equal(original.aiPercent,100);
 cases.push({id,title,pilot,source:a,selected,editor:cost.matched?'Cost check':'Decision memo',words:original.reportedWords});
}
for(const r of ledger.trials){
 const {caseID:id,variant:v,aiPercent:score,sha256:hash}=r;
 const c=cases.find(o=>o.id===id),a=c.source,b=version(a,v),base=get(id,'base');
 assert.equal(sha(b),hash,id+' '+v);
 assert(!seen.has(hash));seen.add(hash);inputs.set(hash,b);
 assert.equal(b.length,r.inputChars);
 assert(r.reportedWords>0&&score>=0&&score<=100);
 assert(Editor.details(a,b).sameAmounts);
 const drop=v==='base'?null:+(base.aiPercent-score).toFixed(3);
 assert.equal(drop,r.drop);assert.equal(drop===null?null:inRange(drop),r.inRange);
 const phase=v==='base'?'Original':c.pilot?'Development':c.selected===v?'First attempt':'Follow-up';
 rows.push({id,v,phase,checker:'ZeroGPT',score,drop,hash,words:r.reportedWords,logged:r.logTimeUTC});
}
const target=process.argv.indexOf('--export');
if(target!==-1)assert.equal(fs.readdirSync(process.argv[target+1]).length,0,'Choose an empty folder');
for(const r of ledger.tmr){
 const {caseID:id,variant:v,sha256:hash,score,tokens,windows}=r;
 const found=rows.find(x=>x.checker==='ZeroGPT'&&x.id===id&&x.v===v);
 assert.equal(hash,found.hash);
 assert(!rows.some(x=>x.checker==='TMR'&&x.hash===hash));
 assert.equal(windows.length,Math.ceil(tokens/510));
 const calculated=windows.reduce((t,x,i)=>t+x*Math.min(510,tokens-510*i),0)/tokens;
 assert(Math.abs(calculated-score)<1e-8);
 const first=ledger.tmr.find(x=>x.caseID===id&&x.variant==='base');
 rows.push({id,v,phase:found.phase,checker:'TMR',score,drop:v==='base'?null:first.score-score,hash,words:null,logged:null});
 if(target!==-1)fs.writeFileSync(path.join(process.argv[target+1],id+'-'+v+'.txt'),inputs.get(hash),{flag:'wx'});
}
assert.equal(ledger.excluded.length,2);
assert.equal(ledger.trials.length,69);
for(const checker of ['ZeroGPT','TMR']){
 const group=rows.filter(r=>r.checker===checker&&r.phase==='First attempt');
 assert.equal(group.length,5);
 assert.equal(group.filter(r=>inRange(r.drop)).length,checker==='TMR'?0:1);
}
const extra={size:bench.length,changed:bench.filter(x=>x.changed).length,eligible:bench.filter(x=>x.mode==='cost').length,hits:bench.filter(x=>inRange(x.drop)).length};
assert.deepEqual(extra,{size:100,changed:29,eligible:0,hits:0});
assert.equal(new Set(bench.map(x=>x.original.sha256)).size,100);
for(const r of bench){
 assert.equal(r.original.score-r.revision.score,r.drop);assert.equal(inRange(r.drop),r.inRange);
 assert(r.numbers);
}
const p=cases[0].source;
for(const bad of [p.replace('$20,000','$20,001'),p.replace('$0.90','£0.90'),p.replace('400,000 kilograms','400,000 pounds'),p.replace('pays','never pays'),p.replace('$180,000','−$180,000'),'References\n'+p,'Table 1\n'+p,p.replace('additional fixed','approximately fixed')]){
 assert.notEqual(p,bad);assert.equal(CostReview.apply(bad).value,bad);
}
for(const c of cases){
 const a=c.source+'\n\nReferences\nBook (2020)';
 const q=Discussion.apply(a);
 assert(q.value.endsWith('References\nBook (2020)'));
 assert.equal(Discussion.apply(q.value).value,q.value);
 if(c.selected==='appendix17')assert(CostReview.apply(a).value.endsWith('References\nBook (2020)'));
}
const dataset={cases,rows,extra,excluded:ledger.excluded};
const output='globalThis.TrialData='+JSON.stringify(dataset).replaceAll('<','\\u003c')+';\n';
const filepath=path.join(lib,'trial-data.js');
if(process.argv.includes('--build'))fs.writeFileSync(filepath,output);
assert.equal(fs.readFileSync(filepath,'utf8'),output);
console.log('Verified '+seen.size+' unique ZeroGPT inputs, '+ledger.tmr.length+' matched TMR measurements, '+bench.length+' public-answer pairs, first-attempt results and safeguards.');
