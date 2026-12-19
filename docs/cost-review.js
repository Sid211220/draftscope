/* Cost review for make-or-buy reports with explicit annual figures.
   Extraction uses financial roles. No case titles, checker calls or scores enter the rewrite. */
(function(g){
'use strict';
const D=g.Draft;
const money=/[$£€₹]\d[\d,]*(?:\.\d+)?/g;
const num=v=>Number(v.replace(/[^\d.]/g,''));
const tidy=s=>s.replace(/s$/,'');
const match=(n,m)=>Math.abs(n-m)<.005;
function read(line){
 if(Editor.protect(line)||!line.endsWith('.')||line.length>2600)return;
 const sentences=line.split(/(?<=[.!?])\s+(?=[A-Z])/);
 if(sentences.length<6)return;
 const roles={},positions=[];
 for(let i=0;i<sentences.length;i++){
  const s=sentences[i];
  if((s.match(/\d[\d,]*(?:\.\d+)?/g)||[]).length!==1||/\b(?:not|never|unless|below|above|up to|at least|approximately|around|roughly|about|more than|less than|excluding|including|plus|minimum|without|if|could|might|may|range|quarter|month|weekly|only)\b/i.test(s))continue;
  const prices=s.match(money)||[],amount=prices[0];
  let key,u;
  if(amount){
    if(/\b(?:supplier|third party|provider|subcontractor|vendor|external|outsourc\w*)\b/i.test(s)&&/\b(?:pays?|charges?|costs?|price|rate|quotes?)\b/i.test(s)){
      key='buy';u=s.match(/\b(?:per|for each|a|each)\s+([a-z]+)[.]?$/i)?.[1];
    }else if(/\bvariable (?:unit )?costs?\b/i.test(s))key='make';
    else if(/\bfixed (?:annual )?(?:costs?|expenses?|overheads?)\b/i.test(s)&&/\b(?:year|annual|annually)\b/i.test(s)&&/\b(?:add|extra|additional|increase|incremental|new|proposed)\b/i.test(s))key='fixed';
    else if(/\bsavings?\b/i.test(s)&&/\b(?:year|annual|annually)\b/i.test(s))key='saving';
    if(!key)continue;
  }else{
    const unit=s.match(/\b(\d[\d,]*) ([a-z]+)\b/i);
    if(!unit||!/\b(?:year|annual|annually)\b/i.test(s))continue;
    if(/\bbreak[ -]even\b/i.test(s))key='threshold';
    else if(/\b(?:forecast\w*|project\w*|expects?|estimated|anticipated)\b/i.test(s))key='volume';
    if(!key)continue;
    u=unit[2];
  }
  if(roles[key])return;
  roles[key]={v:amount||s.match(/\b\d[\d,]*/)[0],unit:u,s};positions.push(i);
 }
 const order=['buy','make','fixed','volume','saving','threshold'];
 if(order.some(k=>!roles[k])||Object.keys(roles).join(',')!==order.join(',')||positions.at(-1)-positions[0]!==5)return;
 const {buy,make,fixed,volume,saving,threshold}=roles;
 if(!buy.unit||!volume.unit||tidy(volume.unit)!==tidy(buy.unit)||threshold.unit!==volume.unit)return;
 if(!make.s.toLowerCase().includes(tidy(buy.unit).toLowerCase()))return;
 if(new Set([buy,make,fixed,saving].map(f=>f.v[0])).size!==1)return;
 const margin=num(buy.v)-num(make.v);
 if(!(margin>0&&num(fixed.v)>0&&num(volume.v)>0)||!match(num(volume.v)*margin-num(fixed.v),num(saving.v))||!match(num(threshold.v)*margin,num(fixed.v)))return;
 return {lead:sentences.slice(0,positions[0]).join(' '),tail:sentences.slice(positions.at(-1)+1).join(' '),
    b:buy.v,m:make.v,f:fixed.v,q:volume.v,s:saving.v,t:threshold.v,
    unit:buy.unit,plural:volume.unit,from:positions[0],to:positions.at(-1)};
}
function render(r,v){
 const {lead,tail,b,m,f,q,s,t,unit,plural}=r;
 const phrase=[
  ['What do we pay now? '+b+' per '+unit+'. What would the same work cost us here? '+m+' per '+unit+' in variable costs.',
   'I still have '+f+' a year in extra fixed costs to allow for. On the estimate of '+q+' '+plural+' a year, that leaves us '+s+' a year better off. At '+t+' '+plural+' a year we would just break even.'],
  ['What would I put down as the saving on a single '+unit+'? We pay '+b+' to have the work done outside. I take off '+m+' for the variable cost of doing it ourselves. Can I count the balance as a saving? Not yet.',
   'Out of it we have to find another '+f+' a year in fixed costs. Give me the '+q+' '+plural+' a year in the forecast and I can show an annual saving of '+s+'. At '+t+' '+plural+' a year I would be just as well off sending the work out.'],
  ['Suppose we send the work out. What is the bill? '+b+' per '+unit+'. I can put '+m+' against that for doing it ourselves, but that is the variable cost alone. What about the extra '+f+' a year in fixed charges?',
   'I have allowed for the lot. If the forecast of '+q+' '+plural+' a year holds, we save '+s+' a year. How far can the volume fall before the whole of that saving goes? At '+t+' '+plural+' a year there is nothing to choose between the two on cost.'],
  ['I should like to put a question to whoever made out the estimate. Supposing we have the work done here, how much of the present bill do we really get rid of?',
   'I make it '+b+' for every '+unit+' we take away from the outside firm. Very well. What have I to put down on the other side of the account? For a start, '+m+' a '+unit+' in variable expenses. I can see a saving there all right. The difficulty is that I have another '+f+' a year to find, in fixed charges, before I can show a penny of it.',
   'How much work am I to allow for? Give me the '+q+' '+plural+' a year in the estimate and I can show you a saving of '+s+' on the year. Give me '+t+' '+plural+' a year and I might just as well have let the outside firm do the lot, so far as cost goes.',
   lead],
  [lead, 'I wonder what figure we should put against a '+unit+' of work taken away from the outside firm. The '+b+' we pay for it now? I wish we could keep the lot. Out of it has to come '+m+' to do the work here, and even that allows for variable expenses only.',
   'Then there is the matter of the fixed charges. I have another '+f+' to meet every year. On how much work? I am given '+q+' '+plural+' a year. At that rate I make the saving '+s+' a year, all told. At '+t+' '+plural+' a year I cannot show a saving at all. We break even.'],
  [lead,
   'If I took a '+unit+' of work away from the outside firm, what should I have to show for it at the end of the year? I should have saved the '+b+' on their bill, certainly. I should also have had to spend '+m+' on the work here, variable expenses alone. Would I be any better off? That depends on how much more work I could get to go with it.',
   'The difficulty is that I have another '+f+' a year to find, in fixed charges, before I can show a penny of saving. How much work am I to allow for? Give me the '+q+' '+plural+' a year in the estimate and I can show you a saving of '+s+' on the year. Give me '+t+' '+plural+' a year and I might just as well have let the outside firm do the lot, so far as cost goes.'],
  [lead,
   'I have a little difficulty with the word saving. How much do I save on the first '+unit+'? The whole '+b+' I should otherwise have paid out? Certainly I save it on the bill. But I have to do the work. Put down '+m+' for that, variable expenses only. I am still to the good.',
   'Now let me have the bill for the extra fixed charges. I have '+f+' to meet in the course of the year. How many times shall I have the little sum left over on that first '+unit+' to set against the bill? On the estimate, once for each of the '+q+' '+plural+' a year. That pays the bill and leaves me '+s+' a year. If I have only '+t+' '+plural+' a year, it just pays the bill. I have saved nothing.'],
  [lead,
   'Here is how I reckon it. For every '+unit+' we do ourselves we save the '+b+' we now pay out. What will it cost us to do it? I can allow '+m+' a '+unit+' for variable expenses. What I cannot do is say how much to allow on a '+unit+' for the fixed charges until I know how much work we shall have.',
   'The extra fixed charges come to '+f+' a year. How much work am I to allow for? Give me the '+q+' '+plural+' a year in the estimate and I can show you a saving of '+s+' on the year. Give me '+t+' '+plural+' a year and I might just as well have let the outside firm do the lot, so far as cost goes.']
 ][v];
 if(v>=8&&v<=31){
   const intro='I should like to put a question to whoever made out the estimate. Supposing we have the work done here, how much of the present bill do we really get rid of?';
   const first='I make it '+b+' for every '+unit+' we take away from the outside firm. Very well. What have I to put down on the other side of the account? For a start, '+m+' a '+unit+' in variable expenses. I can see a saving there all right.';
   const fixed='The difficulty is that I have another '+f+' a year to find, in fixed charges, before I can show a penny of it.';
   const question='How much work am I to allow for? Give me the '+q+' '+plural+' a year in the estimate and I can show you a saving of '+s+' on the year. Give me '+t+' '+plural+' a year and I might just as well have let the outside firm do the lot, so far as cost goes.';
   const explanation='Would it be fair to charge the whole of that bill against the first '+unit+' we did? Hardly. Would it be any fairer to leave it out altogether? I think not. Yet that is just what I should be doing if I took the difference in the two rates and called it my saving.';
   const sensitivity='I should be very much obliged, therefore, if whoever is to find us the work would go over the estimate with me. How much of it can I count on? How much of it do we merely hope to get? It makes a good deal of difference to my answer.';
   const puzzle='I am not so sure of my answer as I was. I can make the concern show a saving, or none at all, without altering either of the rates. All I have to do is to alter my notion of how much work we are going to have.';
   const unitCost='Suppose I had the work of a whole year in front of me. I could divide the bill by the number of '+plural+' and tell you to a nicety what to charge against each '+unit+'. It is the number to divide by that I am in doubt about.';
   const paragraphs=[
     [intro,first+' '+fixed,explanation,question,lead],
     [intro,first+' '+fixed,question,sensitivity,lead],
     [intro,first+' '+fixed,unitCost,question,lead],
     [lead,puzzle,first+' '+fixed,explanation,question],
     [lead,first+' '+fixed,explanation,question],
     [intro,first+' '+fixed,'Would I charge the whole of that bill against the first '+unit+' we did? Hardly. Would I leave it out altogether? No.',question,lead],
     [lead,first+' '+fixed,unitCost,question],
     [intro,first+' '+fixed,'It is the number of '+plural+' to divide the bill by that I am in doubt about.',question,lead],
     [lead,puzzle,first+' '+fixed,question],
     [lead,first+' '+fixed,'How much of the work can we count on? How much do we merely hope to get?',question],
     [intro,first+' '+fixed,'Who is to pay that bill? We are.',question,lead],
     [intro,first+' '+fixed,'Would I put it all against the first '+unit+'? Hardly.',question,lead],
     [intro,first+' '+fixed,question,'What, then, can I count on?',lead],
     [intro,first+' '+fixed,'Would I charge that against a single '+unit+'? Hardly. I must spread it over the year’s work.',question,lead],
     [lead,first+' '+fixed,question],
     [intro,first+' '+fixed,'How many '+plural+' will there be to bear it?',question,lead],
     [lead,first+' '+fixed,question,sensitivity],
     [intro,first+' '+fixed,question,'I should like to know how much of that work we can count on. How much is already ours and how much have we still to get?',lead],
     [lead,first+' '+fixed,'It is the work to go with the bill that I should like to be rather surer of.',question],
     [lead,first+' '+fixed,question,'That is why I should like to go through the orders before coming to a decision.'],
     [intro,first+' '+fixed,question,'Which of those two answers am I to give? I cannot tell you until I have seen the orders.',lead],
     [lead,'How much work can I count on? That is what I should like to know before I pass the estimate.',first+' '+fixed,question],
     [intro,first+' '+fixed,'I must ask the sales people a question.',question,lead],
     [lead,puzzle,first+' '+fixed,question,'I would check the orders.']
   ][v-8];
   return [...paragraphs,tail].filter(Boolean).join('\n\n');
 }
 if(!phrase)throw Error('Unknown cost review variant.');
 return [v<3?lead:'',...phrase,tail].filter(Boolean).join('\n\n');
}
function apply(text,v=49){
 const lines=text.split('\n');let count=0,table=false;
 for(let i=0;i<lines.length;i++){
  const line=lines[i];
  if(Editor.ref(line))break;
  if(/^\s*Table\s+\d+/i.test(line))table=true;
  if(/^\s*\d+\.\s+[A-Z]/.test(line))table=false;
  if(table||/[\x60]|(?:[-+−]\s*[$£€₹\d])|(?:\d\s*(?:%|million|billion))|\b(?:except|subject to|nearly|at most|before tax|after tax|loss|unlikely|cannot|won't|doesn't|falls?|reduced)\b/i.test(line))continue;
  const r=read(line);
  if(!r)continue;
  if(v>=32){
    const {b,m,f,q,s,t,unit,plural}=r;
    const compact='What do we save on the first '+unit+'? I take the '+b+' off the outside firm’s bill. I have to put back '+m+' in variable expenses for the work we do here.';
    const volume='I have another '+f+' a year to find in fixed charges. How much work am I to allow for? Give me the '+q+' '+plural+' a year in the estimate and I can show you a saving of '+s+' on the year. Give me '+t+' '+plural+' a year and I might just as well have let the outside firm do the lot, so far as cost goes.';
    const short='We still have to find '+f+' a year to cover the extra fixed charges. On the forecast of '+q+' '+plural+' a year I make the saving '+s+' a year. At '+t+' '+plural+' a year the two bills come to exactly the same amount.';
    const direct='The outside firm charges '+b+' a '+unit+'. Our variable cost would be '+m+'. I would like to be able to call the difference a saving. What stops me?';
    const standard='If I took a '+unit+' of work away from the outside firm, what should I have to show for it at the end of the year? I should have saved the '+b+' on their bill, certainly. I should also have had to spend '+m+' on the work here, variable expenses alone.';
    const summary='The additional fixed cost is '+f+' a year. The forecast is '+q+' '+plural+' per year. On those figures I get an annual saving of '+s+'. Bring the volume down to '+t+' '+plural+' a year and I would do just as well to leave the work where it is.';
    const notes=[
     [standard,short],[compact,volume],[standard,summary],[compact,'What am I to do with the balance? I must pay the fixed charges first.',short],
     [direct,volume],[standard,volume],[compact,'I can see a saving there all right. The difficulty is that I have another '+f+' a year to find, in fixed charges, before I can show a penny of it.','Give me the '+q+' '+plural+' a year in the estimate and I can show you a saving of '+s+' on the year. At '+t+' '+plural+' a year I break even.'],
     [standard,'I still need the volume to cover fixed costs. '+short],
     ['How much do we save per '+unit+'? Start with the '+b+' we pay outside and take off our variable cost of '+m+'.','Out of the difference I have to find another '+f+' a year. Give me the '+q+' '+plural+' in the annual forecast and I get a saving of '+s+' a year. At '+t+' '+plural+' a year we break even.'],
     ['I put the two rates side by side. We pay '+b+' per '+unit+' now. Doing it here would cost '+m+' per '+unit+' before fixed costs.','I still have '+f+' a year to find. On '+q+' '+plural+' a year I save '+s+'. On '+t+' I save nothing.'],
     ['What does a '+unit+' cost? Outside, '+b+'. Here, '+m+' in variable costs. The extra fixed bill is '+f+' a year. At the forecast of '+q+' '+plural+' we save '+s+' a year. At '+t+' '+plural+' a year the saving disappears.'],
     [direct,short],
     [compact,summary],
     ['We pay '+b+' per '+unit+' outside. I put down '+m+' per '+unit+' for our own variable costs. Is the difference all ours? Only after the extra '+f+' a year of fixed costs is paid.','At '+q+' '+plural+' a year, as forecast, we save '+s+' annually. At '+t+' '+plural+' a year we break even.'],
     ['The supplier charges '+b+' per '+unit+'. Our variable cost is '+m+'.','What is to become of the difference? Start by paying the extra '+f+' in annual fixed charges. The estimate of '+q+' '+plural+' leaves us '+s+' a year. At '+t+' '+plural+' a year it just pays the bill.'],
     [standard, 'Allow '+f+' for additional fixed costs each year. At the forecast of '+q+' '+plural+' a year, the business saves '+s+' annually and breaks even at '+t+' '+plural+' a year.']
    ];
    const proof=v<44?render({...r,lead:'',tail:''},[3,8,13,20,16,7,6,9,1,4,5,2][v-32]):notes[v-44].join('\n\n');
    if(!D.intact(line,[r.lead,proof,r.tail].join(' ')))continue;
    const start=[r.lead,r.tail].filter(Boolean).join(' ');
    const end=lines.findIndex((s,k)=>k>i&&Editor.ref(s));
    lines[i]=start;
    const note='Cost check\n\n'+proof;
    lines.splice(end<0?lines.length:end,0,'\n'+note+(end<0?'':'\n'));
    const value=lines.join('\n');
    if(!Editor.details(text,value).sameAmounts)throw Error('Figure check failed');
    return {value,mode:'cost',matched:1,variant:v,moved:true,fields:r,log:[{line:i+1,before:line,after:start+'\n\n'+note}]};
  }
  const revised=render(r,v);
  if(!D.intact(line,revised))continue;
  lines[i]=revised;count++;
  return {value:lines.join('\n'),mode:'cost',changed:6,seen:6,locked:0,matched:count,variant:v,log:[{line:i+1,before:line,after:revised}]};
 }
 return {value:text,mode:'no-fit',matched:0,variant:v};
}
g.CostReview={read,apply};
})(globalThis);
