/* Live editing, kept separate from the fixed 2.1 study and training rules. */
(function(g){
'use strict';
const D=Draft,E=Editor;
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const down=s=>s.replace(/^(The|A|An|We|They|It|Our|This|These|Those|Management|Staff)\b/,w=>w.toLowerCase());
const words=s=>s.toLowerCase().match(/[\p{L}\p{N}]+/gu)?.join(' ')||'';
const changed=(a,b)=>words(a)!==words(b);
const qualifiers=s=>(s.toLowerCase().replace(/’/g,"'").match(/\b(?:cannot|no|not|never|without|unless|may|might|can|could|must|will|would|should|shall|if|[a-z]+n't|at least|at most|up to|less than|more than|under|above|below|only|about|approximately)\b/g)||[]).sort().join('|');
const measures=s=>(s.match(/[-+−]?[£$€₹]?\d+(?:[.,]\d+)*(?:%|[- ](?:million|billion|thousand|kg|kilograms?|acres?|loaves|units?|hours?|days?|months?|weeks?|years?|minutes?|customers?|orders?|employees?|per (?:month|year|day|hour)))?/gi)||[]).join('|').toLowerCase();
const names=s=>(s.replace(/(^|[.!?]\s+)[A-Z][a-z]+\b/g,' ').match(/\b[A-Z][a-zA-Z]{1,}\b/g)||[]).sort().join('|');
function difference(a,b){
 const missing=[],added=b.split('|').filter(Boolean);
 for(const term of a.split('|').filter(Boolean)){
  const i=added.indexOf(term);
  if(i>=0)added.splice(i,1);else missing.push(term);
 }
 const display=x=>x.slice(0,5).join(', ')+(x.length>5?'…':'');
 const pieces=[missing.length?'missing “'+display(missing)+'”':'',added.length?'added “'+display(added)+'”':''].filter(Boolean);
 return ' ('+(pieces.join(', ')||'order changed')+')';
}
function review(src,value){
 if(!value?.trim())return ['Empty model output'];
 if(E.norm(src)===E.norm(value))return ['Model repeated the input'];
 const reasons=[];
 if(!changed(src,value))reasons.push('Only formatting, case or punctuation changed');
 const before=D.numbers(src).join('|'),after=D.numbers(value).join('|');
 if(before!==after)reasons.push('Number, sign, currency or order changed'+difference(before,after));
 else if(!D.intact(src,value))reasons.push('Quote, source or citation changed');
 else if(measures(src)!==measures(value))reasons.push('Unit or time scale changed'+difference(measures(src),measures(value)));
 if(qualifiers(src)!==qualifiers(value))reasons.push('Negation, condition or certainty check'+difference(qualifiers(src),qualifiers(value)));
 if(!D.consistent(src,value)&&names(src)!==names(value))reasons.push('Name or capitalized term changed'+difference(names(src),names(value)));
 const keys=t=>new Set(t.toLowerCase().match(/[\p{L}]{5,}/gu)||[]);
 const a=keys(src),b=keys(value),shared=[...a].filter(x=>b.has(x)).length;
 if(shared<.52*a.size)reasons.push('Key terms retained '+shared+'/'+a.size+' (minimum 52%)');
 if(/(?:<\|.*?\|>|\x60\x60\x60|^\s*(?:Here is|Answer:|Note:|Sure,|Paragraph:))/i.test(value))reasons.push('Extra model commentary or markup');
 if(!reasons.length&&!E.accept(src,value))reasons.push('Protected wording changed');
 const n=D.count(src),m=D.count(value);
 if(m<n*.6||m>n*1.5)reasons.push('Length changed from '+n+' to '+m+' words (allowed 60–150%)');
 if(/[.!?]$/.test(src)&&!/[.!?”"]$/.test(value))reasons.push('Incomplete ending');
 return reasons;
}
function protect(){
 let table=false,ref=false;
 return line=>{
  if(E.ref(line))ref=true;
  if(ref)return 'Reference section';
  if(/^\s*Table\s+\d+/i.test(line))table=true;
  if(/^\s*(?:\d+\.\s+[A-Z]|#{1,6}\s)/.test(line))table=false;
  if(table||/[\t|]/.test(line))return 'Table or tabbed row';
  if(E.protect(line)||/www\.|\x60/.test(line))return 'Heading, list, quote, citation or link';
  if(D.count(line)<4)return 'Short line or heading';
  return '';
 };
}
const substitutions=[
 [/\bis considering whether to\b/g,'is weighing whether to'],
 [/\bare considering whether to\b/g,'are weighing whether to'],
 [/\bhas been growing steadily\b/g,'has grown steadily'],
 [/\bhas seen a (steady|sharp|gradual) increase in\b/g,'has recorded a $1 rise in'],
 [/\bhas experienced (?:a |an )?increase in\b/g,'has seen an increase in'],
 [/\bduring busy periods\b/gi,'at busy times'],
 [/\bbefore making a purchase\b/g,'before buying'],
 [/\bmake a final decision\b/g,'decide'],
 [/\bmake a comparison between\b/g,'compare'],
 [/\bis looking (?:at|into) the possibility of\b/g,'is considering'],
 [/\bis considering the possibility of\b/g,'is considering'],
 [/\bhas made the decision to\b/g,'has decided to'],
 [/\bhas experienced steady growth in\b/g,'has seen steady growth in'],
 [/\bhas seen an increase in\b/g,'has seen a rise in'],
 [/\bhas been able to\b/g,'has managed to'],
 [/\bhas continued to grow\b/g,'has kept growing'],
 [/\b(decrease|reduce) the amount of time (spent|required)\b/g,'$1 the time $2'],
 [/\bconsidering the purchase of (a|an|the) (new|second|larger|additional)\b/g,'considering buying $1 $2'],
 [/\bduring peak hours\b/gi,'at peak times'],
 [/\bbefore making a commitment\b/g,'before committing'],
 [/\bat the moment\b/g,'currently'],
 [/\bcurrently operates\b/g,'now operates'],
 [/\badditional (costs?|labour|labor|staff|space|equipment|capacity|time|hours|revenue|sales|income|orders|employees)\b/g,'extra $1'],
 [/\bwould need to\b/g,'would have to'],
 [/\bis planning to\b/g,'plans to'],[/\bare planning to\b/g,'plan to'],
 [/\bplans to conduct a trial\b/g,'plans to run a trial'],
 [/\bis located in\b/g,'is in'],
 [/\b(?:on a daily basis|every single day)\b/g,'each day'],
 [/\bwill keep a record of\b/g,'will record'],
 [/\bwill record how many\b/g,'will count how many'],
 [/\bthe cost of purchasing\b/g,'the cost of buying'],
 [/\bprior to making a decision\b/g,'before deciding'],
];
function sentence(src,mode){
 if(!/[.!?]$/.test(src)||D.count(src)<4||src.length>2200)return src;
 const light=mode==='light';
 const old=mode==='decision'?E.apply(src).value:D.revise(src,mode);
 let s=old;
 for(const [rx,rep] of substitutions)s=s.replace(rx,rep);
 if(!light){
  s=s.replace(/^(.{2,68}?) (expects?|expected) (demand|sales|revenue|orders|costs|expenses|prices|production|output)( for [a-z ]{1,48})? to (rise|increase|grow|fall|drop|decline)( (?:in|by|during|over|next|this|after) .{1,65})?\.$/,
    (_,who,verb,thing,detail,direction,when)=>who+' '+verb+' '+({rise:'a rise',increase:'an increase',grow:'growth',fall:'a fall',drop:'a drop',decline:'a decline'}[direction])+' in '+thing+(detail||'')+(when||'')+'.');
  s=s.replace(/^((?:The |A |An |Our |This )[a-z][a-z -]{1,32}) (would|could|will) (cost|require|need) ([^,!?]+?) and \2 (need|require|add|cost|take|allow|increase|reduce) (.+)\.$/,
     (all,sub,verb,v,x,y,z)=>/s$/.test(sub)?all:sub+' '+verb+' '+v+' '+x+'. It '+verb+' '+y+' '+z+'.');
  s=s.replace(/^((?:The |Our |This )[a-z][a-z -]{1,42}) (spends|pays) ([$₹£€][\d,.]+) (?:a|per|each) (day|week|month|year) (on|for) ([a-z][a-z -]{1,35})\.$/,
    (_,sub,v,amount,period,prep,on)=>'Each '+period+', '+down(sub)+' '+v+' '+amount+' '+prep+' '+on+'.');
  s=s.replace(/^((?:The |Our |This |We |They |Management |Staff |It )[a-z][^,?!]{8,140}?) ((?:after|before) (?:six|two|three|four|five|eight|ten|\d+) (?:weeks|months|years|days)|on (?:Saturdays|Sundays|weekdays|weekends)|during the (?:summer|winter|holiday season)|at (?:closing time|weekends|busy times|the end of the week|the end of the month))\.$/,
    (all,clause,when)=>/\b(if|until|when|who|that|which|unless|while|because|not|only|before|after|and|or|expect[s]?|to|plan[s]?|want[s]?|intend[s]?)\b/.test(clause)||D.numbers(clause).length?all:cap(when)+', '+down(clause)+'.');
  s=s.replace(/^(If|When|Unless|Because|While) (the |a |an |we |it |they )([^,!?]{3,80}), (the |we |it |they |our |this )([^,!?]+)\.$/,
    (all,link,p,x,q,y)=>/\b(?:not|never|only|no|cannot|except|otherwise|but|unless|if|before|after|when)\b/.test(y)||link==='While'||link==='Because'?all:cap(q)+y+' '+link.toLowerCase()+' '+p+x+'.');
 }
 s=cap(s);
 const safe=x=>D.intact(src,x)&&measures(src)===measures(x)&&qualifiers(src)===qualifiers(x)&&changed(src,x);
 return safe(s)?s:safe(old)?old:src;
}
function local(text,mode='decision'){
 const lock=protect(),log=[],checks=[];let changedCount=0,seen=0,locked=0;
 let out=text.split('\n').map((p,i)=>{
   if(!p.trim())return p;
   const reason=lock(p);
   if(reason){locked++;checks.push({line:i+1,outcome:'Protected',reasons:[reason]});return p}
   let touched=0,eligible=0;
   const v=p.split(/(?<=[.!?])(\s+)(?=[A-Z0-9])/).map((src,j)=>{
     if(j%2||D.count(src)<4||!/[.!?]$/.test(src))return src;
     seen++;eligible++;const dst=sentence(src,mode);
     if(src!==dst){touched++;changedCount++;log.push({line:i+1,before:src,after:dst})}return dst;
   }).join('');
   checks.push({line:i+1,outcome:touched?'Local edit':'Unchanged',reasons:[touched?touched+' of '+eligible+' sentences changed':eligible?'No safe rule matched the wording':'No eligible complete sentence']});return v;
 }).join('\n');
 if(!D.intact(text,out))return {mode:'review',value:text,checks:[{line:1,outcome:'Unchanged',reasons:['Final check of numbers and citations failed']}],log:[]};
 return {value:out,mode,seen,locked,changed:changedCount,checks,log};
}
async function model(text,generate,notify,signal){
 const checkAbort=()=>{if(signal.aborted)throw Error('Stopped')};
 const lines=text.split('\n'),log=[],checks=[],lock=protect();
 let skipped=0,accepted=0,localEdits=0,kept=0;
 for(const [i,p] of lines.entries()){
  checkAbort();if(!p.trim())continue;
  const reason=lock(p)||(D.count(p)<8?'Fewer than eight words':'');
  if(reason){checks.push({line:i+1,reasons:[reason],outcome:'Protected'});continue}
  const groups=[];let search=0;
  for(const s of D.split(p)){
    const index=p.indexOf(s,search);
    if(index<0)throw Error('Passage boundaries could not be verified.');
    if(groups.length&&D.count(groups.at(-1)+' '+s)<115)groups[groups.length-1]+=p.slice(search,index)+s;else groups.push(s);
    search=index+s.length;
  }
  let offset=0,line='';
  for(const [j,s] of groups.entries()){
   checkAbort();notify('Reviewing line '+(i+1)+' of '+lines.length);
   let value='',reasons=[];
   if(D.count(s)>250)reasons=['Passage exceeds the 250-word limit'];
   else{
    value=String((await generate(s))??'').trim().replace(/^((here is )?the )?(edited|revised|rewritten|new) (version|text|paragraph):\s*/i,'');
    checkAbort();reasons=review(s,value);
   }
   let outcome='Neural edit';
   if(reasons.length){
    skipped++;value=local(s).value;
    if(changed(s,value)){outcome='Local edit';localEdits++}else{outcome='Unchanged';kept++;value=s}
   }else accepted++;
   checks.push({line:i+1,part:j+1,outcome,reasons:reasons.length?reasons:['Passed all review checks']});
   if(s!==value)log.push({line:i+1,before:s,after:value});
   const k=p.indexOf(s,offset);if(k<0)throw Error('Passage boundaries could not be verified.');
   line+=p.slice(offset,k)+value;offset=k+s.length;
  }
  lines[i]=line+p.slice(offset);
 }
 checkAbort();
 const value=lines.join('\n');
 if(!D.intact(text,value))return {value:text,mode:'review',checks:[...checks,{line:1,outcome:'Unchanged',reasons:['Final check of numbers and citations failed']}],log:[]};
 return {value,checks,log,mode:'model',skipped,accepted,localEdits,kept};
}
g.Revision={local,review,model,changed};
})(globalThis);
