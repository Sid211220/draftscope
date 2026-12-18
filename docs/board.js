/* Example-based rewriting. Only a complete match may use the retail case's assumptions.
   The fallback edits within statements and does not transfer content to another case. */
(function(g){
'use strict';
const D=g.Draft, M=g.BoardMemory;
const quantity=String.raw`\d+(?:,\d{3})*(?:\.\d+)?`;
const format={
 company:"[A-Z][A-Za-z&.'’-]*(?: [A-Z][A-Za-z&.'’-]*){0,4}",
 district:"[A-Z][A-Za-z.'’-]*(?: [A-Z][A-Za-z.'’-]*){0,4}",
 duration:String.raw`(?:[a-z]+(?:-[a-z]+)?|\d+)-(?:day|week|month|year)`,
 shock:quantity+'%'
};
for(const k of M.inputs)if(!format[k])format[k]=['reduced','volume','breakeven'].includes(k)?quantity:'[₹€$£]'+quantity;
const literal=t=>t.replace(/[.*+?^$()|[\]\\]/g,'\\$&').replace(/ +/g,'\\s+');
function build(t){
 const keys=[];const reg=t.split(/(\{[a-z]+\})/g).map(p=>{
   if(!p.startsWith('{'))return literal(p);
   const k=p.slice(1,-1);keys.push(k);return '('+format[k]+')';
 }).join('');
 return {keys,re:new RegExp('^'+reg+'(?=\\s|$)')};
}
const lookup=M.source.map(opts=>opts.map(build));
function extract(text){
 let rest=text.replace(/\s+/g,' ').trim();
 const fields={},used=new Set(),matched=[];
 if(rest.length>5200)return null;
 while(rest){
  let found=false;
  for(let i=0;i<lookup.length&&!found;i++){
   if(used.has(i))continue;
   for(const {keys,re} of lookup[i]){
    const match=rest.match(re);if(!match)continue;
    for(let j=0;j<keys.length;j++){
     const k=keys[j],v=match[j+1];
     if(fields[k]&&fields[k]!==v)return null;
     fields[k]=v;
    }
    used.add(i);matched[i]=match[0];rest=rest.slice(match[0].length).trimStart();found=true;break;
   }
  }
  if(!found)return null;
 }
 return used.size===lookup.length?{fields,matched}:null;
}
function audit(fields){
 const [q,m,f,b,p,d,r,c,l]=M.inputs.map(k=>Number(fields[k].replace(/[₹$€£,%]/g,'')));
 const equal=(a,b)=>Math.abs(a-b)<.005;
 const checks=[
  {label:'Break-even units',calc:f/m,value:b,formula:fields.fixed+' ÷ '+fields.margin},
  {label:'Operating profit',calc:q*m-f,value:p,formula:fields.volume+' × '+fields.margin+' − '+fields.fixed},
  {label:'Lower sales',calc:q*(1-d/100),value:r,formula:fields.volume+' × (1 − '+fields.shock+')'},
  {label:'Contribution',calc:r*m,value:c,formula:fields.reduced+' × '+fields.margin},
  {label:'Operating loss',calc:f-c,value:l,formula:fields.fixed+' − '+fields.contribution}
 ];
 const money=[fields.margin,fields.fixed,fields.profit,fields.contribution,fields.loss].map(x=>x[0]);
 const values=[fields.breakeven,fields.profit,fields.reduced,fields.contribution,fields.loss];
 return {checks:checks.map((a,i)=>({...a,display:values[i],pass:equal(a.calc,a.value)})),ok:new Set(money).size===1&&m>0&&f>0&&l>0&&p>0&&d>0&&d<100&&checks.every(a=>equal(a.calc,a.value))};
}
function render(fields){return M.units.map(x=>x.to.replace(/\{([a-z]+)\}/g,(_,key)=>fields[key])).join('\n\n')}
function generic(src){
 const sentences=[
  [/^The purpose of this (?:report|memorandum|memo) is to (?:determine|assess|evaluate) whether (.+)\.$/i,(_,q)=>'The question for the board is whether '+q+'.'],
  [/^It is (?:our recommendation|recommended) that the board (?:should )?(.+)\.$/i,(_,q)=>'I recommend that the board '+q+'.'],
  [/^(?:We|I) (?:would like to )?recommend that (.+)\.$/i,(_,q)=>'I recommend that '+q+'.'],
  [/^The board is requested to (.+)\.$/i,(_,q)=>'I ask the board to '+q+'.'],
  [/^The company expects to sell (.+) per month\.$/i,(_,q)=>'The company expects monthly sales of '+q+'.'],
  [/^Each unit generates a contribution of (.+) after variable costs\.$/i,(_,q)=>'After variable costs, each unit contributes '+q+'.'],
  [/^The (?:analysis|calculation) (?:demonstrates|shows|indicates) that (.+)\.$/i,(_,q)=>'The figures suggest that '+q+'.'],
  [/^The (.+) is expected to increase by (.+)\.$/i,(_,a,b)=>'The expected increase in the '+a+' is '+b+'.']
 ];
 let count=0;
 const lines=src.split('\n');let refs=false;
 const result=lines.map(line=>{
  if(/^\s*(?:references|bibliography|works cited)\s*:?$/i.test(line))refs=true;
  if(refs||/[\t|]|https?:|[“”"]|\[[^\]]+\]|\([^)]*\d{4}/i.test(line))return line;
  return line.split(/(?<=[.!?])(\s+)(?=[A-Z])/).map((s,i)=>{
   if(i%2||!s.trim())return s;
   let v=s;
   for(const [pat,fn] of sentences){if(pat.test(s)){v=s.replace(pat,fn);break}}
   if(v===s)v=D.revise(s,'light');
   if(!D.consistent(s,v))return s;
   if(s!==v)count++;
   return v;
  }).join('');
 }).join('\n');
 return {value:D.intact(src,result)?result:src,mode:'general',count};
}
function apply(text){
 const mapped=extract(text);
 if(!mapped)return generic(text);
 const {fields,matched}=mapped,math=audit(fields);
 if(!math.ok)return {mode:'mismatch',value:text,math};
 const value=render(fields);
 if(!D.intact(text,value))return generic(text);
 return {value,mode:'aligned',math,fields,groups:M.units.map(u=>({name:u.name,source:u.from.map(i=>matched[i]).join(' ')}))};
}
g.Board={apply,extract,audit,render};
})(globalThis);
