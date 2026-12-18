(function(g){
'use strict';
const D=g.Draft,norm=s=>s.trim().replace(/\s+/g,' '),cap=s=>s.replace(/^\p{Ll}/u,c=>c.toUpperCase());
const protect=s=>/^\s*(?:[-*#•|>]|Table\s+\d|Figure\s+\d|\d+[.)]\s)|[\t|]|https?:|“|”|"|\[[^\]]+\]|\([^)]*(?:19|20)\d{2}/i.test(s);
const ref=s=>/^\s*(?:references|bibliography|works cited|reference list)\s*:?$/i.test(s);
const rules=[
 [/^(?:The purpose of this (?:report|analysis|memo) is to (?:assess|determine|evaluate)|This (?:report|memo|paper) (?:examines|assesses|evaluates)) whether (.+)\.$/i,(_,x)=>'The question is whether '+x+'.'],
 [/^(?:This (?:report|paper|study) (?:aims to |seeks to )?|The purpose of this (?:report|paper) is to )(?:analyse|analyze|evaluate|examine|assess) (.+)\.$/i,(_,x)=>'We examine '+x+'.'],
 [/^We recommend (?!that )(.{2,90}?), (?:along )?with (.+)\.$/,(_,a,b)=>'We recommend '+a+'. We also recommend '+b+'.'],
 [/^We recommend that (.+)\.$/,(_,x)=>'Our recommendation is that '+x+'.'],
 [/^We recommend (a |an |the |[A-Z])(.+)\.$/,(_,x,y)=>'Our choice is '+x+y+'.'],
 [/^It is (?:therefore )?recommended that (.+)\.$/i,(_,x)=>'The recommendation is that '+x+'.'],
 [/^(.{3,65}?) (must|has to|will have to) choose between (.{8,}?) and ((?:Option|Plan|Scenario|Alternative) .+)\.$/,(_,who,verb,a,b)=>who+' '+verb+' choose between two alternatives. The first is '+a.replace(/,$/,'')+'. The second is '+b+'.'],
 [/^The (?:main |central |key )?question (?:therefore )?(?:becomes|is) (which|what) (.+)\.$/i,(_,q,x)=>cap(q)+' '+x+'?'],
 [/^(.+?) (is|are) (cheaper|more expensive|less expensive) by ([₹$€£\d][\d,.]*%?)(, .+)?\.$/i,(_,a,b,c,x,e)=>a+' '+b+' '+x+' '+c+(e||'')+'.'],
 [/^(?:Our|The) (?:analysis|results|figures) (?:show|shows|demonstrate|demonstrates) that (.+)\.$/i,(_,x)=>'The figures show that '+x+'.'],
 [/^Each unit (?:generates|provides) a contribution of (.+) after variable costs\.$/,(_,x)=>'After variable costs, each unit contributes '+x+'.'],
 [/^(.{3,75}?) (is|are) (?:dependent upon|dependent on) (.+)\.$/,(_,x,v,y)=>x+(v==='is'?' depends':' depend')+' on '+y+'.'],
 [/^(.+?) (?:carries|includes) (?:a|its) (.+?) reference in (.+)\.$/,(_,x,y,z)=>x+' has a '+y+' reference in '+z+'.']
];
const qualifiers=s=>(s.toLowerCase().replace(/’/g,"'").match(/\b(?:cannot|no|not|never|without|unless|may|might|can|could|must|will|would|should|shall|if|[a-z]+n't|at least|at most|up to|less than|more than|under|above|below|only|about|approximately)\b/g)||[]).sort().join('|');
function edit(s){
 let v=s.replace(/^(?:Furthermore|Moreover|Additionally|In conclusion|In summary|Overall),\s+([a-z])/i,(_,l)=>cap(l))
 .replace(/^It is (?:important|worthwhile|necessary) to (?:point out|note|mention|highlight) that ([a-z])/i,(_,l)=>cap(l));
 for(const [r,fn] of rules)if(r.test(v)){v=v.replace(r,fn);break}
 v=v.replace(/\bevery one of the (\d+) /gi,'all $1 ');
 const simpler=D.revise(v,'light');
 if(D.consistent(v,simpler))v=simpler;
 if(D.count(v)>15&&!/^(If|While|Unless|Although|When|Because|Since|Provided|Assuming|Where|Even if|Despite)\b/i.test(v)&&!/\b(?:if|unless|either|between|neither|whether)\b/i.test(v)){
  v=v.replace(/, (but|yet|and|so) ((?:the|we|they|this|these|it|its|our|that|he|she|there|their|both|each|no|all) [^.!?]{8,}[.])$/i,(_,j,x)=>j==='and'?'. '+cap(x):'. '+cap(j)+' '+x);
 }
 return D.intact(s,v)&&qualifiers(s)===qualifiers(v)?v:s;
}
const tokens=s=>norm(s).split(' ').filter(Boolean);
const bag=s=>JSON.stringify(D.numbers(s).sort());
function details(a,b){
 const before=tokens(a),after=tokens(b),counts=new Map();
 const spans=w=>w.length<4?w:w.slice(3).map((_,i)=>w.slice(i,i+4).join(' '));
 const original=spans(before);
 for(const k of original)counts.set(k,(counts.get(k)||0)+1);
 let shared=0;
 for(const k of spans(after))if(counts.get(k)){shared++;counts.set(k,counts.get(k)-1)}
 return {same:norm(a)===norm(b),identical:a===b,retained:original.length?Math.round(shared*100/original.length):0,amounts:D.numbers(a).length,sameAmounts:bag(a)===bag(b),ordered:D.intact(a,b),tokens:before.length};
}
function apply(text){
 let refs=false,table=false,changed=0,seen=0,locked=0;
 const log=[];
 const lines=text.split('\n').map((line,i)=>{
  if(ref(line))refs=true;
  if(/^\s*Table\s+\d+/i.test(line))table=true;
  if(/^\s*\d+\.\s+[A-Z]/.test(line))table=false;
  if(!line.trim())return line;
  if(refs||table||protect(line)||D.count(line)<5){locked++;return line}
  return line.split(/(?<=[.!?])(\s+)(?=[A-Z])/).map((s,j)=>{
   if(j%2||!s.trim()||D.count(s)<5||!/[.!?]$/.test(s))return s;
   seen++;let x=edit(s);
   if(s!==x){changed++;log.push({line:i+1,before:s,after:x})}
   return x;
  }).join('');
 });
 const value=lines.join('\n');
 if(!D.intact(text,value))return {value:text,mode:'review',changed:0,locked,seen,log:[]};
 return {value,changed,seen,locked,log,mode:'decision'};
}
function accept(a,b){
 if(!b||!D.intact(a,b)||qualifiers(a)!==qualifiers(b)||!D.consistent(a,b))return false;
 const unique=x=>new Set(x.toLowerCase().match(/[\p{L}]{5,}/gu)||[]);
 const x=unique(a),y=unique(b);
 if([...x].filter(w=>y.has(w)).length<.52*x.size)return false;
 const units=s=>(s.match(/\d+(?:[,.]\d+)*(?:[%-]|\s+(?:million|billion|kg|acres|units|days|months|years))?/giu)||[]).join('|').toLowerCase();
 return units(a)===units(b)&&!/(?:<\|.*?\|>|\x60\x60\x60|^\s*(?:Here is|Answer:|Note:|Sure,|Paragraph:))/i.test(b);
}
g.Editor={apply,details,accept,norm,protect,ref};
})(globalThis);
