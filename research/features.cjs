const fs=require('fs'),path=require('path'),crypto=require('crypto');
require('../docs/engine.js');
const {features,words,revise}=global.Draft;
const groups=new Set(),answers=new Set();
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const stream=fs.createWriteStream(path.resolve('training.ndjson'));
for(let domain of ['finance','qa']){
 let n=0;
 for(let l of fs.readFileSync('hc_'+domain+'.jsonl','utf8').trim().split('\n')){
  const row=JSON.parse(l),id=hash(row.question.toLowerCase().trim());
  if(groups.has(id))continue;
  const p=[row.human_answers[0],row.chatgpt_answers[0]].map(x=>(x||'').replace(/\s+/g,' ').trim().replace(/([a-z])([.!?])(?=[A-Z])/g,'$1$2 '));
  const k=Math.min(155,...p.map(s=>words(s).length));
  if(k<55||p.some(s=>s.match(/as an ai language model/i)||answers.has(hash(s))))continue;
  const test=parseInt(id.slice(0,6),16)%5===0;
  groups.add(id);
  p.forEach((s,label)=>{
   answers.add(hash(s));
   const a=s.slice(0,[...s.matchAll(/[A-Za-z]+(?:[’'-][A-Za-z]+)*|\d+(?:[.,]\d+)*/g)][k-1].index+words(s)[k-1].length);
   const b=revise(a);
   stream.write(JSON.stringify([domain,test,label,a!==b,features(a),features(b)])+'\n')
  });
  n++;
 }
 console.log(domain,n);
}
stream.end();
