/* Build a frozen public cross-domain test. Usage: node research/blind.cjs PATH_TO_HC_FINANCE_JSONL > heldout.ndjson */
const fs=require('node:fs'),hash=s=>require('node:crypto').createHash('sha256').update(s).digest('hex');
for(const n of ['engine','editor','cost-review'])require('../docs/'+n);
const seen=new Set(),rows=[];
for(const line of fs.readFileSync(process.argv[2],'utf8').trim().split('\n')){
 const r=JSON.parse(line),key=hash(r.question.toLowerCase().trim());
 const source=r.chatgpt_answers[0]?.trim();
 if(!source||seen.has(key)||seen.has(hash(source))||parseInt(key.slice(0,6),16)%5!==0||Draft.count(source)<150)continue;
 seen.add(key);seen.add(hash(source));rows.push({key,source});
}
rows.sort((a,b)=>a.key.localeCompare(b.key));
for(const {key,source} of rows.slice(0,100)){
 const cost=CostReview.apply(source,49),general=Editor.apply(source);
 const revision=cost.matched?cost.value:general.value;
 console.log(JSON.stringify({key,mode:cost.matched?'cost':'general',source,revision,changed:Editor.norm(revision)!==Editor.norm(source),numbers:Editor.details(source,revision).sameAmounts}));
}
