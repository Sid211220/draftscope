'use strict';
(function(g){
 const value=x=>x==null||!/^(?:\d+(?:\.\d*)?|\.\d+)%?$/.test(String(x).trim())?null:Number.parseFloat(x)<=100?Number.parseFloat(x):null;
 const official=x=>{let n=value(x);return n===0||Number.isInteger(n)&&n>=20?n:null};
 function change(a,b,turnitin=false){
  const parse=turnitin?official:value;
  const x=parse(a),y=parse(b);
  if(x===null||y===null)return null;
  const drop=Number((x-y).toFixed(4));
  return {drop,relative:x>0?100*(x-y)/x:null,inRange:x>0&&y<=x/10,strong:x>0&&y<=x/20};
 }
 function prose(raw){
  let table=false,refs=false,total=0;
  for(let line of raw.split('\n')){
   const p=line.trim();
   if(Editor.ref(p))refs=true;
   if(/^Table\s+\d/i.test(p))table=true;
   if(/^\d+\.\s+[A-Z]/.test(p))table=false;
   if(table||refs||/[\t|]/.test(line)||/^(?:[#•*>-]|\d+[.)]\s|Figure \d)/i.test(p)||!/[.!?]["”']?$/.test(p))continue;
   if(Draft.count(p)>=6)total+=Draft.count(p);
  }
  return total;
 }
 function compare(records,names){
  const ref=records.filter(r=>official(r.Turnitin)!=null);
  const used=names.filter(n=>n!=='Turnitin'&&ref.some(r=>value(r[n])!=null));
  const all=ref.filter(r=>used.length&&used.every(n=>value(r[n])!=null));
  return {count:all.length,eligible:ref.length,rows:all.length?used.map(n=>[n,all.reduce((sum,r)=>sum+Math.abs(value(r[n])-official(r.Turnitin)),0)/all.length]).sort((a,b)=>a[1]-b[1]):[]};
 }
 g.Pairs={change,compare,prose,official,value};
})(globalThis);
