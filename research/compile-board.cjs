/* Compile a sentence-aligned, slot-based translation memory. No scores enter the model. */
const fs=require('fs'),path=require('path'),crypto=require('crypto');
require('../docs/sample');require('../docs/engine');
const target=fs.readFileSync(path.join(__dirname,'board-approved.txt'),'utf8').replace(/\r/g,'').trim();
const canonical=s=>s.trim().replace(/\s+/g,' ');
const source=Draft.split(exampleText).map(canonical);
const edited=target.split('\n\n');
const alignment=[
 ['Title',[0,1]],
 ['Existing customer',[2,11,18]],
 ['Survey and forecast timing',[3,8,9,10]],
 ['Lost orders at the current store',[4,17]],
 ['Operating profit',[5,6,7]],
 ['Downside and lease terms',[12,13,14,15,16]],
 ['Proposed trial and decision',[19,20,21,22]]
];
const numNames=['volume','margin','fixed','breakeven','profit','shock','reduced','contribution','loss'];
const numberRx=/[-+−]?[₹$€£]?\d+(?:[,.]\d+)*(?:%|[kKmM]\b)?/g;
const slots={'Northline':'company','Lakeview':'district','six-week':'duration'};
function abstract(s){
 let i=0;
 s=s.replace(numberRx,()=>'{'+numNames[i++]+'}');
 if(i!==numNames.length)throw Error('Number alignment changed.');
 for(const [value,name] of Object.entries(slots))s=s.replaceAll(value,'{'+name+'}');
 return s;
}
const left=abstract(source.join('\n')).split('\n'),right=abstract(edited.join('\n')).split('\n');
const used=alignment.flatMap(x=>x[1]);
if(new Set(used).size!==left.length || used.length!==left.length||alignment.length!==right.length||!Draft.intact(exampleText,target))throw Error('Incomplete alignment');
const units=alignment.map(([name,from],i)=>({name,from,to:right[i]}));
const ctrl=source.map((s,i)=>{const v=Draft.revise(s);return [...new Set([left[i],abstract(source.map((t,j)=>j===i?v:t).join('\n')).split('\n')[i]])]});
const digest=s=>crypto.createHash('sha256').update(s).digest('hex');
const memory={format:1,source:ctrl,units,inputs:numNames,original:digest(exampleText),revised:digest(target)};
fs.writeFileSync(path.join(__dirname,'../docs/board-memory.js'),'globalThis.BoardMemory='+JSON.stringify(memory,null,1)+';\n');
console.log({groups:units.length,statements:left.length,subjectFields:Object.keys(slots).length,quantities:numNames.length,original:memory.original,edited:memory.revised});
