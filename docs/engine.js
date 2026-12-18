/* Draftscope. No detector scores are used in choosing rewrites. */
(function(g){
'use strict';
const words=s=>s.match(/[A-Za-z]+(?:[’'-][A-Za-z]+)*|\d+(?:[.,]\d+)*/g)||[];
const count=s=>words(s).length;
const sentences=s=>s.match(/[^.!?\n]+(?:[.!?]+["’”)]*(?=\s|$)|(?=$))|[^\n]+/g)||[];
const split=s=>s.trim().split(/(?<=[.!?])\s+(?=[A-Z0-9"“(])|\n+/).filter(Boolean);
const caps=s=>s.replace(/^([a-z])/,(v)=>v.toUpperCase());
const lex=[
['a significant number of','many'],['a considerable number of','many'],['a substantial number of','many'],['a large number of','many'],['a multitude of','many'],['a wide variety of','various'],['a wide range of','a range of'],['a diverse range of','a range of'],['a small number of','a few'],['in a timely manner','promptly'],['in a consistent manner','consistently'],['in an effective manner','effectively'],['in an efficient manner','efficiently'],['over the course of','during'],['for the purpose of','for'],['as a means of','as a way of'],['in order to','to'],['so as to','to'],['on a regular basis','regularly'],['on a monthly basis','monthly'],['on a daily basis','daily'],['on an annual basis','annually'],['at the present time','now'],['at this point in time','now'],['in the near future','soon'],['at a later date','later'],['prior to','before'],['subsequent to','after'],['in the event that','if'],['in the absence of','without'],['in light of the fact that','because'],['given the fact that','since'],['due to the fact that','because'],['despite the fact that','although'],['in spite of the fact that','although'],['in spite of','despite'],['with the exception of','except for'],['in close proximity to','near'],['with regard to','about'],['with respect to','regarding'],['in relation to','regarding'],['in conjunction with','along with'],['in comparison with','compared with'],['as well as','and'],['in accordance with','under'],['in an effort to','to'],['the majority of','most of'],['has the potential to','could'],['have the potential to','could'],['has the ability to','can'],['have the ability to','can'],['is able to','can'],['are able to','can'],['was able to','managed to'],['were able to','managed to'],['is required to','must'],['are required to','must'],['is expected to','is likely to'],['is indicative of','suggests'],['is dependent on','depends on'],['are dependent on','depend on'],['plays a pivotal role in','is central to'],['plays a crucial role in','is key to'],['plays a significant role in','matters for'],['play a crucial role in','are key to'],['play a vital role in','are central to'],['of paramount importance','critical'],['of great importance','important'],['is essential for','is vital for'],['pose a challenge to','challenge'],['take into consideration','consider'],['takes into consideration','considers'],['taken into consideration','considered'],['take into account','consider'],['make use of','use'],['makes use of','uses'],['made use of','used'],['make a decision','decide'],['reach a decision','decide'],['conduct an analysis of','analyse'],['conduct a review of','review'],['conduct an evaluation of','evaluate'],['carry out an assessment of','assess'],['undertake an assessment of','assess'],['perform an analysis of','analyse'],['provide an overview of','outline'],['provides an overview of','outlines'],['provides a comprehensive analysis of','examines'],['offers a comprehensive overview of','outlines'],['gain a deeper understanding of','better understand'],['gain a better understanding of','better understand'],['a key factor in determining','a major influence on'],['potential risks','risks'],['future plans','plans'],['past history','history'],['end result','result'],['final outcome','outcome'],['each and every','each'],['first and foremost','first'],['in the context of','in'],['during the course of','during'],['at the end of the day','ultimately'],['the implementation of a','introducing a'],['the implementation of the proposed','introducing the proposed'],['facilitate the development of','help develop'],['the utilisation of','the use of'],['the utilization of','the use of'],['utilises','uses'],['utilizes','uses'],['utilised','used'],['utilized','used'],['utilise','use'],['utilize','use'],['utilising','using'],['utilizing','using'],['commence','begin'],['commenced','began'],['endeavour to','try to'],['endeavor to','try to'],['necessitates','requires'],['approximately','about'],['numerous','many'],['subsequently','later'],['additionally','also'],['consequently','as a result'],['nevertheless','even so'],['optimal','best'],['methodologies','methods'],['methodology','method'],['purchasing decisions','buying decisions'],['financial resources','funds'],['operational expenditures','operating expenses'],['cost savings','savings'],['commence operations','open'],['ascertain','find out'],['sufficient','enough'],['demonstrates that','shows that'],['indicates that','suggests that'],['underscores the importance of','shows why we need'],['endeavours','efforts'],['facilitates','helps with'],['pertaining to','about'],['increasingly important','more and more important'],['for instance','for example'],['in addition to','besides']
];
const dictionary=new Map(lex);
for(const k of ['the implementation of a','the implementation of the proposed','increasingly important','is expected to','underscores the importance of','sufficient','most of','in accordance with','in addition to','potential risks','plays a significant role in','of paramount importance','as well as','in the context of'])dictionary.delete(k);
for(const [k,v] of lex)if(k.endsWith('number of'))dictionary.set(k+' the',v+' of the');
for(const modal of ['may','might','can','could','will','would','should','must','shall','to']){
 dictionary.set(modal+' have the ability to',modal+' be able to');
 dictionary.set(modal+' have the potential to',modal+' have the potential to');
}
const pattern=new RegExp('\\b(?:'+[...dictionary.keys()].sort((a,b)=>b.length-a.length).join('|')+')\\b','gi');
const guard=/https?:\/\/[^\s]+|www\.[^\s]+|“[^”\n]+”|"[^"\n]+"|\[[^\]\n]*\]|\([^()\n]*(?:19|20)\d\d[^()\n]*\)|\x60[^\x60\n]+\x60/g;
const numbers=s=>s.match(/[-+−]?[₹$€£]?\d+(?:[,.]\d+)*(?:%|[kKmM]\b)?/g)||[];
function same(a,b){return JSON.stringify(a)===JSON.stringify(b)}
function intact(a,b){
 const sources=s=>(s.match(guard)||[]).sort();
 return same(numbers(a),numbers(b))&&same(sources(a),sources(b));
}
function consistent(a,b){
 if(!intact(a,b))return false;
 const names=s=>s.replace(/(^|[.!?]\s+)[A-Z][a-z]+\b/g,' ').match(/\b[A-Z][a-zA-Z]{1,}\b/g)||[];
 const terms=s=>(s.toLowerCase().replace(/[’']/g,"'").match(/\b(?:would|can|could|may|might|should|will|must|no|not|never|unless|without|cannot|if|[a-z]+n't)\b/g)||[]).sort();
 const namesMatch=(x,y)=>names(x).every(k=>y.includes(k));
 return namesMatch(a,b)&&namesMatch(b,a)&&same(terms(a),terms(b));
}
function editSentence(s,level){
 const saved=[];
 let q=s.replace(guard,x=>{saved.push(x);return '\uE000'+(saved.length-1)+'\uE001'});
 const head=/^(?:(?:it (?:is|should be) (?:also )?(?:important to (?:note|recognize|remember|understand|emphasize|highlight)|worth (?:noting|mentioning|pointing out)|essential to (?:recognize|understand|note)|noted|clear|evident|apparent|interesting to note)|the fact (?:of the matter )?is|it can be (?:observed|seen|noted)|one can (?:observe|see)) that |(?:furthermore|moreover|in conclusion|to conclude|in summary|to sum up|to summarize|all things considered|generally speaking|broadly speaking|in other words|in addition|additionally|last but not least),\s+)/i;
 q=q.replace(head,'').replace(head,'');
 q=q.replace(pattern,(x,idx,all)=>{let p=dictionary.get(x.toLowerCase());if(/number of$/i.test(x)&&/^ (?:these|those|my|their|his|her|our|your|its)\b/i.test(all.slice(idx+x.length)))p+=' of';return x[0]===x[0].toUpperCase()?caps(p):p});
 if(level!=='light'){
 q=q.replace(/^it is (essential|important|critical|crucial|vital|necessary) for (the )?([a-z][\w-]*(?: [a-z][\w-]*){0,3}) to /i,(_,a,b,c)=>(b||'')+c+(/important/i.test(a)?' should ':' must '))
 .replace(/^there (?:are|is) ((?:a|an|many|several|multiple|some|two|three|four|five|few) [\w-]+(?: [\w-]+){0,2}) (?:that|which|who) /i,'$1 ')
 .replace(/^(?:this|the present) (?:report|analysis|study|paper) (?:aims|seeks) to (\w+)\b/i,(_,v)=>'This report '+({assess:'assesses',examine:'examines',analyse:'analyses',analyze:'analyzes',explore:'explores',evaluate:'evaluates',investigate:'investigates',identify:'identifies',review:'reviews',provide:'provides',compare:'compares'}[v]||('aims to '+v)))
 .replace(/^it is recommended that (the [\w-]+|[\w-]+) (?:should )?([a-z]+) /i,'$1 should $2 ')
 .replace(/^((?:the |a |an )?[\w-]+(?: [\w-]+){0,3}) (?:was|were) (approved|rejected|reviewed|tested|proposed|identified|introduced|recommended|planned|reported|prepared|selected|estimated|completed|conducted|developed) by (the [\w-]+(?: [\w-]+){0,2})([.!?])$/i,(_,obj,verb,actor,end)=>caps(actor)+' '+verb+' '+obj.replace(/^(The|A|An) /,t=>t.toLowerCase())+end)
 .replace(/^(?:in today['’]s (?:rapidly (?:evolving|changing) |dynamic |highly competitive )?(?:business (?:landscape|environment)|world|marketplace|digital age)|in the ever-evolving landscape of business),\s*/i,'');
 if(count(q)>22)q=q.replace(/[,;]\s+(and|but|yet|so)\s+((?:the|a|an|we|it|they|this|these|those|he|she|our|its|their)\s+)/i,(_,j,n)=>'. '+(/^and$/i.test(j)?caps(n):caps(j)+' '+n));
 if(count(q)>19)q=q.replace(/;\s+(however|therefore|as a result|instead|consequently),\s+/i,(_,j)=>'. '+caps(j)+', ');
 q=q.replace(/, which (means|allows|suggests|makes|reduces|increases|enables|limits|leaves|helps) /i,(x,v,idx)=>idx>70?'. This '+v+' ':x);
 }
 q=q.replace(/\uE000(\d+)\uE001/g,(_,i)=>saved[+i]);
 if(q!==s)q=caps(q.trim());
 return q&&intact(s,q)?q:s;
}
function revise(text,level='plain'){
 let end=false;
 return text.split('\n').map(line=>{
  if(/^\s*(?:bibliography|works cited|references|reference list)\s*:?\s*$/i.test(line))end=true;
  if(end||!line.trim()||line.includes('\t')||/^(\s*#|https?:|[>|])/.test(line)||count(line)<4||/[\uE000\uE001]/.test(line))return line;
  const prefix=line.match(/^\s*(?:(?:[•*-]|\d+[.)])\s+)?/)[0];
  const body=line.slice(prefix.length);
  let out=prefix+body.split(/(?<=[.!?])(\s+)(?=[A-Z“"0-9(])/).map((p,i)=>i%2?p:editSentence(p,level)).join('');
  return intact(line,out)?out:line;
 }).join('\n');
}
const vocab=('i me my we our us you your he she him her their they them it its this that these those the a an of from on into for to with in by about at other if but or and so more as because when then such also there is was are were been would might must should could may can do did does while all any both some many each who which most likely different between however important overall including help through make one another often typically generally usually example use like really just much will need not only possible whether based such given using way various understanding consider before several depending well during than out up down what where how why actually get still here rather say very no don’t think find around take thing because know back want always pretty sure less sometimes how want people things first second fact example best money number time also now good great mean cost know itself include means being generally common help specific particular due result change since further high other therefore additionally provide variety such process type key total risk even').split(' ');
const fun=[...new Set(vocab)];
function features(raw){
 let s=raw.replace(/\s+/g,' ').replace(/’/g,"'").replace(/([a-z])([.!?])(?=[A-Z])/g,'$1$2 ').trim();
 let w=words(s.toLowerCase()),n=w.length||1;let freq={};
 for(const a of w)freq[a]=(freq[a]||0)+1;
 const u=Object.values(freq),m=u.length||1,phrases=split(s).map(count).filter(x=>x>0);
 const mid=n/Math.max(1,phrases.length),sd=Math.sqrt(phrases.reduce((a,x)=>a+(x-mid)**2,0)/Math.max(1,phrases.length));
 const prop=r=>w.filter(t=>r.test(t)).length/n;
 const mark=r=>(s.match(r)||[]).length/n;
 const big=new Set(w.slice(1).map((a,i)=>w[i]+' '+a));
 return [mid,sd,sd/mid,m/n,big.size/n,u.filter(x=>x===1).length/m,Math.max(0,...u)/n,w.join('').length/n,prop(/^[a-z]{8,}$/),prop(/^[a-z]{4,6}$/),prop(/^[a-z]{1,3}$/),prop(/^[0-9]/),prop(/['’]/),prop(/ly$/),prop(/ed$/),prop(/ing$/),prop(/(?:tion|ment|ness|ity|ance|ence|ship)$/),prop(/(?:ous|ive|able|al|ful|ic)$/),prop(/s$/),mark(/,/g),mark(/\?/g),mark(/!/g),mark(/:/g),mark(/[(]/g),mark(/[-–—]/g),mark(/["“]/g),mark(/\b[A-Z]{2,}\b/g),mark(/\b[A-Z][a-z]+\b/g),mark(/\b(?:is|are|was|were|be|been) [a-z]+ed\b/ig),mark(/\b(?:such as|as well as|in order|in general|of the|to the|can be|on the|it is|for example|to be|in the)\b/ig),...fun.map(t=>(freq[t]||0)/n)];
}
function score(s,model){
 const x=features(s);
 const z=x.map((v,i)=>Math.min(4,Math.max(-4,(v-model.mean[i])/model.scale[i])));
 const values=model.hidden?model.hidden.map((w,k)=>Math.tanh(w.reduce((a,p,i)=>a+p*z[i],model.bias[k]))):z;
 const logit=model.b+values.reduce((sum,v,i)=>sum+model.w[i]*v,0);
 return 1/(1+Math.exp(-logit));
}
function chunks(src){
 const list=[];let text='';
 for(let p of split(src)){
  const parts=p.split(/\s+/);
  for(let i=0;i<parts.length;i+=155){
    const bit=parts.slice(i,i+155).join(' ');
    if(count(text)>=75&&count(text)+count(bit)>155){list.push(text);text=''}
    text=(text+' '+bit).trim();
  }
 }
 if(count(text)<50&&list.length)list[list.length-1]+=' '+text;else if(text)list.push(text);
 return list.filter(x=>count(x)>=50);
}
function assess(src,model){
 const seg=chunks(src).map(s=>({text:s,n:count(s),score:score(s,model)}));
 const n=seg.reduce((sum,a)=>sum+a.n,0);
 return {segments:seg,n,index:n?Math.round(100*seg.reduce((sum,a)=>sum+a.n*a.score,0)/n):null,share:n?Math.round(100*seg.filter(a=>a.score>=.5).reduce((sum,a)=>sum+a.n,0)/n):null};
}
g.Draft={words,count,split,revise,features,score,assess,numbers,intact,chunks,consistent};
})(globalThis);
