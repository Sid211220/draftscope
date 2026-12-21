/* Live editing, kept separate from the fixed 2.1 study and training rules. */
(function(g){
'use strict';
const D=Draft,E=Editor;
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const down=s=>s.replace(/^(The|A|An|We|They|It|Our|This|These|Those|Management|Staff)\b/,w=>w.toLowerCase());
const words=s=>s.toLowerCase().match(/[\p{L}\p{N}]+/gu)?.join(' ')||'';
const changed=(a,b)=>words(a)!==words(b);
const qualifiers=s=>(s.toLowerCase().replace(/’/g,"'").match(/\b(?:cannot|no|not|never|without|unless|may|might|can|could|must|will|would|should|shall|if|[a-z]+n't|at least|at most|up to|less than|more than|under|above|below|only|about|approximately|roughly|nearly|almost|estimated|potential(?:ly)?|theoretically|primarily|likely|appears?|seems?)\b/g)||[]).sort().join('|');
const measures=s=>(s.replace(/(\d) (?:a|an|each|every|per) (hour|day|week|month|year|acre|unit|order)\b/gi,'$1 per $2').match(/[-+−]?[£$€₹]?\d+(?:[.,]\d+)*(?:%|[- ](?:million|billion|thousand|kg|kilograms?|acres?|loaves|units?|hours?|days?|months?|weeks?|years?|minutes?|customers?|orders?|employees?|per (?:month|week|year|day|hour|acre|unit|order))\b)?/gi)||[]).join('|').toLowerCase();
function constraints(s){
 const q=qualifiers(s).split('|').filter(Boolean);
 const m=measures(s).split('|').filter(Boolean);
 return 'Use exactly the following condition and certainty words, with duplicates. '+(q.length?q.join(', '):'None.')+
 '. Do not introduce or omit modal verbs, negatives, or conditions.'+(m.length?' Preserve these values in order. '+m.join(', ')+'.':'');
}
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
// Compare a quantity together with its units. A bare sequence of numbers cannot
// distinguish "six months" from "six days" or "five percent" from "five points".
const countWord='(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|billion|half|double|triple|twice)';
const writtenRE=new RegExp('\\b(?:'+countWord+'|percent|percentage)\\b','g');
const written=x=>(x.toLowerCase().match(writtenRE)||[]).join('|');
const units='(?:percentage points?|basis points?|percent|points?|dollars?|cents?|euros?|pounds?|rupees?|square (?:feet|meters?|metres?)|kilowatt[- ]hours?|kwh|kw|kilos?|kg|kilograms?|tons?|tonnes?|liters?|litres?|km|miles?|kilometres?|kilometers?|acres?|hectares?|seconds?|minutes?|hours?|days?|nights?|weeks?|months?|quarters?|years?|seasons?|units?|orders?|employees?|customers?|groups?|visitors?|vehicles?|repairs?|rooms?|tickets?|passes?|shifts?|shipments?|requests?|refunds?|packages?|trips?|pallets?|crates?|kits?|deliveries|containers?|accounts?|contracts?|bookings?|batches|visits?|routes?|projects?|machines?|sites?|loans?|displays?|replacements?|sessions?|calls?|drivers?|technicians?)';
const boundRE=new RegExp('\\b(?:\\d+(?:[.,]\\d+)*|'+countWord+')(?:[ -](?:a |an |each |every |per )?'+units+')\\b','gi');
const bound=x=>(x.match(boundRE)||[]).map(s=>s.toLowerCase().replace(/ (?:a|an|each|every|per) /,' per ')).join('|');
const scope=x=>(x.toLowerCase().replace(/\bfrequently\b/g,'often').match(/\b(?:at most|at least|no more than|no less than|fewer than|more than|less than|up to|out of|nearly|around|usually|occasionally|sometimes|often|consistently|most|several|some|every|all|none|either|both|exactly|solely|exclusively|expected|projected|possibly|estimated|earlier than|later than|until|before|after|within|first|last|per cent)\b/g)||[]).sort().join('|');
const causal=x=>/\b(?:caus(?:e[sd]?|ing)|due to|because|results? (?:in|from)|resulted (?:in|from)|led to|leads? to|driven by|responsible for|the reason for)\b/i.test(x);
const statistic=x=>(x.toLowerCase().match(/\b(?:averag(?:e[sd]?|ing)|medians?|maximum|minimum|peak|typical(?:ly)?|approximately|estimated|preliminary|projected|predicted|observed|range|ranges)\b/g)||[]).map(w=>w.replace(/^averag(?:e[sd]?|ing)$/,'average').replace(/^(median|range)s$/,'$1')).sort().join('|');
const direction=x=>(x.toLowerCase().match(/\b(?:increas(?:e[sd]?|ing)|ris(?:e[sn]?|ing)|rose|grow(?:s|n|ing|th)?|grew|gain(?:s|ed|ing)?|decreas(?:e[sd]?|ing)|declin(?:e[sd]?|ing)|fell|fall(?:s|en|ing)?|drop(?:s|ped|ping)?|reduc(?:e[sd]?|ing|tions?))\b/g)||[]).map(t=>/^(increas|ris|rose|gr[eo]w|gain)/.test(t)?'up':'down');
const critical=x=>(x.toLowerCase().match(/\b(?:algorithms?|models?|simulations?|forecasts?|projections?|estimates?|surveys?|interviews?|according to|correlat(?:ion|es?|ed)|associat(?:ion|ed)|budgeted|assum(?:es?|ed|ption|ptions))\b/g)||[]).sort().join('|');
// A quantity can survive a rewrite while its financial role changes.
// Compare the two sides of a single identified relation, normalizing passive voice.
function transaction(s){
 const text=s.toLowerCase();
 const matches=[...text.matchAll(/\b(offsets?|pays?|paid|charges?|charged|reimburses?|reimbursed|triggers?|triggered)\b/g)];
 const verbs=matches.filter(m=>{
  if(!/^charges?$/.test(m[0]))return true;
  // Exclude nominal charges such as "the charge is offset by a rebate".
  const before=text.slice(0,m.index),after=text.slice(m.index+m[0].length);
  return !/\b(?:the|a|an|any|storage|service|delivery|rental|monthly|extra|fixed|annual|bank|late|lower|higher)\s+$/.test(before)
   && !/^\s*(?:[.,;:]|$|(?:is|are|was|were|will|may|would|might|could|can|for|on|of|offsets?)\b)/.test(after);
 });
 if(verbs.length!==1)return null;
 const match=verbs[0],verb=match[0],start=match.index;
 const left=text.slice(0,start),right=text.slice(start+verb.length);
 const kind=/^pa/.test(verb)?'pay':verb.replace(/(?:ed|s)$/,'').replace(/^charg$/,'charge').replace(/^reimburs$/,'reimburse');
 const passive=/^\s+by\b/.test(right)&&/\b(?:is|are|was|were|be|been|being)(?:\s+\w+ly)?\s*$/.test(left);
 const tokens=s=>new Set((s.match(/[\p{L}\d]+/gu)||[]).filter(w=>w.length>2&&!/^(the|and|that|for|off|with|was|were|are|been|being|this|from|our|can|could|will|would|shall|should|must|may|might|has|have|had)$/.test(w)));
 const sides=[tokens(left),tokens(right)];
 if(passive)sides.reverse();
 return {kind,sides};
}
// Keep the same subject, tense and object. Never change half of a coordinated verb.
function pendingForm(s){
 const participle={receive:'received',confirm:'confirmed',send:'sent',approve:'approved',run:'run',check:'checked',sign:'signed',complete:'completed',issue:'issued',verify:'verified',choose:'chosen',review:'reviewed',decide:'decided'};
 return s.replace(/^((?:We|I|They) have|(?:He|She|It) has|(?:The|Our) [a-z-]+(?: [a-z-]+)? has) yet to ([a-z]+) ((?:the|a|an|its|our|their) [a-z-]+(?: [a-z-]+){0,14})\.$/,(all,actor,verb,item)=>{
  if(!Object.hasOwn(participle,verb)||/\b(?:and|or|but|to|if|unless|only|after|before|while|when|not|except|until)\b/.test(item))return all;
  return actor+' not yet '+participle[verb]+' '+item+'.';
 });
}
function relationChecks(a,b){
 const reasons=[];
 if(/\b(?:needs?|requires?)\b/i.test(a)&&/\b(?:is|are) (?:needed|required) by\b/i.test(b))
  reasons.push('Keep the direct statement of who needs the item');
 if(/\b(?:their|our|its|his|her) [a-z]+\b/i.test(a)&&!/\b(?:their|our|its|his|her) [a-z]+\b/i.test(b))
  reasons.push('Check whether ownership is still clear');
 if(/,\s*(?:and|but|or|yet)\s+that\b/i.test(a)&&/\bthat\b.*,\s*(?:and|but|or|yet)\s+that\b/i.test(a)&&(b.match(/\bthat\b/gi)||[]).length<2)
  reasons.push('Keep the two attributed claims explicit');
 if(/,\s*(?:and|but|or|yet)\s+that\b/i.test(a)&&/[.!?]\s+(?:(?:But|Or|Yet) )?That\b/i.test(b))
  reasons.push('Check whether both claims are still attributed to the speaker');
 if(/\bmembers of the public\b/i.test(a)&&/\bpublic members\b/i.test(b))
  reasons.push('Keep the meaning of members of the public');
 if(/\b(?:has|have|had) received\b/i.test(a)&&!/\b(?:has|have|had) received\b/i.test(b))
  reasons.push('Check receipt of the item and timing');
 if(/\b(?:has|have|had) (?:made a decision|decided)\b/i.test(a)&&!/\b(?:has|have|had) (?:made a decision|decided)\b/i.test(b))
  reasons.push('Keep the timing of the decision');
 const group=s=>(s.toLowerCase().match(/\b(?:group|subset|selection|sample|handful|minority|majority) of\b/g)||[]).sort().join('|');
 if(group(a)!==group(b))reasons.push('Check whether the claim still applies to the same group');
 const basis=s=>[...s.toLowerCase().matchAll(/\b(?:per|each|every) (tonne|liter|litre|kilogram|vehicle|shipment|kilometre|kilometer|mile|pallet|passenger|route|visit|box|trip|delivery|unit|week|month|year|hour|day)\b/g)].map(m=>m[1]).join('|');
 if(basis(a)!==basis(b)&&/\bper\s+\w+\s+per\b/i.test(a+' '+b))reasons.push('Check each part of the compound rate');
 const recipient=s=>(s.toLowerCase().match(/\b(?:recommendations?|advice|proposals?) (?:to|from|for|by) (?:the |our )?(?:board|managers?|staff|committee|owners?|team|clients?|council|directors?|management|trustees?|chair|auditors?|investors?)\b/g)||[]).sort().join('|');
 if(recipient(a)!==recipient(b))reasons.push('Check who gave the advice and who received it');
 const consent=s=>(s.toLowerCase().match(/\b(?:permission to|authori[sz](?:ed|ation)|approved|approval|pending approval|consent)\b/g)||[]).sort().join('|');
 const samePending=pendingForm(a)===b;
 if(!samePending&&consent(a)!==consent(b))reasons.push('Keep permission and approval separate from taking the action');
 if(!samePending&&/\b(?:has|have|had) yet to\b/i.test(a)!==/\b(?:has|have|had) yet to\b/i.test(b))
  reasons.push('Check whether a pending action became a completed one');
 if(/\bwell-documented (?:the|our|their|its|a|an)\b/i.test(b)&&!/\bwell-documented (?:the|our|their|its|a|an)\b/i.test(a))
  reasons.push('Use a verb to say who documented the evidence');
 const commitment=s=>(s.toLowerCase().match(/\b(?:promises?|promised|pledges?|pledged|guarantees?|guaranteed|aims? to|intends? to|intended to|designed to)\b/g)||[]).sort().join('|');
 if(commitment(a)!==commitment(b))reasons.push('Check whether a promise or intention became a result');
 const tests=[
  [/\b(?:inconclusive|inconclusively)\b/i,'Check whether the evidence is still inconclusive'],
  [/\b(?:unconfirmed|unverified|unproven)\b/i,'Check whether the evidence has been verified'],
  [/\b(?:lack of|insufficient|not enough|inadequate)\b/i,'Check whether a shortage of evidence or resources was lost'],
  [/\b(?:cost savings?|savings? in costs?)\b/i,'Check whether the savings still refer to costs'],
  [/\b(?:theoretical(?:ly)?|in theory)\b/i,'Check the theoretical status of the claim'],
  [/\b(?:alone|solely|exclusively)\b/i,'Check whether the amount applies only to this group'],
  [/\beffectively\b/i,'Check whether a practical effect became an absolute claim'],
  [/\b(?:significant|substantial|serious|major) (?:risk|danger|threat|chance|uncertainty)\b/i,'Check the strength of the risk assessment'],
  [/\b(?:though|although|despite|even though|in spite of|albeit|nevertheless|even so|yet|but|however)\b/i,'Check whether both sides of the comparison survived'],
  [/\b(?:higher|greater|larger|more favourable|more favorable)\b/i,'Check the upper side of the comparison'],
  [/\b(?:lower|smaller|less favourable|less favorable)\b/i,'Check the lower side of the comparison'],
  [/\b(?:currently|at present|at this point in time|at the moment|now)\b/i,'Check whether the statement still describes the present'],
  [/\b(?:since|starting from)\b/i,'Check the start of the time period'],
  [/\b(?:immediate(?:ly)?|urgent(?:ly)?|without delay|right away)\b/i,'Check whether the urgency changed'],
  [/\b(?:negative|minus)\b/i,'Check whether the amount is negative'],
  [/\b(?:positive|plus)\b/i,'Check whether the amount is positive'],
  [/\b(?:discount(?:ed|s)?|reduced (?:rate|price)|below (?:the )?(?:regular|list|standard) (?:rate|price))\b/i,'Check whether the quoted price includes a discount'],
  [/\b(?:refundable|reimbursable)\b/i,'Check the right to a refund'],
  [/\b(?:non[- ]?refundable|non[- ]?reimbursable)\b/i,'Check whether the payment can be returned'],
  [/\b(?:upfront|up-front|in advance|at the outset)\b/i,'Check when the amount is due'],
  [/\b(?:suggest(?:s|ed|ing)?|tentative(?:ly)?|seem(?:s|ed)?)\b/i,'Check whether a tentative finding became a conclusion'],
  [/\b(?:rel(?:y|ies|ied|ying)|depend(?:s|ed|ing)?)\s+(?:(?:heavily|primarily|largely|strongly|mainly|directly|entirely|solely|in part)\s+)?on\b/i,'Check a dependency or reliance on evidence'],
  [/\b(?:recommend(?:s|ed|ing|ations?)?|propos(?:e[sd]?|al[s]?|ing))\b/i,'Check whether a proposal became a decision'],
  [/\b(?:crucial|critical|imperative|essential|important) to (?:note|consider|recognize|acknowledge)\b/i,'Check whether the emphasis of a qualification changed'],
  [/\b(?:calculated|predicted|forecast|anticipated) to\b/i,'Check whether a forecast became a fact'],
  [/\b(?:allows?|allowed|enables?|enabled|permits?|permitted)\b[^,.;]{1,70}\bto\b|\b(?:able|possible) to\b/i,'Check whether an ability became an action'],
  [/\b(?:needs?|needed|requires?|required|has|have|had) to\b/i,'Check whether a requirement became an action'],
  [/\b(?:[Ww]e|[Oo]ur|us|[Oo]urs)\b/,'Check who is responsible for the action'],
  [/\b(?:extra|additional|incremental)\b/i,'Check whether an additional amount became the total']
 ];
 for(const [re,message] of tests)if(re.test(a)!==re.test(b))reasons.push(message);
 const x=transaction(a),y=transaction(b);
 if(x&&y&&x.kind===y.kind){
  const [actor,item]=x.sides,[newActor,newItem]=y.sides;
  const moved=(from,to,stay)=>[...from].some(w=>to.has(w)&&!stay.has(w));
  if(moved(actor,newItem,newActor)&&moved(item,newActor,newItem))
   reasons.push(x.kind==='offset'?'Check which item offsets the other':x.kind==='trigger'?'Check what triggers the change':'Check who pays or charges whom');
 }
 return reasons;
}
function review(src,value){
 if(!value?.trim())return ['Empty model output'];
 if(E.norm(src)===E.norm(value))return ['Model repeated the input'];
 const reasons=relationChecks(src,value);
 if(written(src)!==written(value))reasons.push('Written number or proportion changed'+difference(written(src),written(value)));
 if(bound(src)!==bound(value))reasons.push('Unit tied to a quantity changed'+difference(bound(src),bound(value)));
 if(scope(src)!==scope(value))reasons.push('Scope or timing changed'+difference(scope(src),scope(value)));
 if(critical(src)!==critical(value))reasons.push('Check the attribution or evidence'+difference(critical(src),critical(value)));
 if(statistic(src)!==statistic(value))reasons.push('Statistical qualification changed'+difference(statistic(src),statistic(value)));
 if(!causal(src)&&causal(value)&&/\b(?:involv(?:e[sd]?|ing)|linked|relat(?:ed|ionship)|coincid(?:e[sd]?|ing)|associat(?:ed|ion)|correlat(?:es?|ed|ion))\b/i.test(src))reasons.push('A link may have been changed to a cause');
 const trend=direction(src),replacement=direction(value);
 if(trend.length&&trend.length===replacement.length&&trend.join()!==replacement.join())reasons.push('Direction of a change may have reversed');
 const agency=x=>(x.toLowerCase().match(/\b(?:forc(?:ed|es?|ing)|compel(?:s|led|ling)?|oblig(?:es?|ed|ing)|prompt(?:s|ed|ing)?)\s+.{1,48}?\bto\b/g)||[]).length;
 if(agency(src)!==agency(value))reasons.push('Check who prompted the action and who performed it');
 const sides=x=>x.toLowerCase().split(/\b(?:allows?|enables?|permits?|causes?|prevents?|requires?|leads? to|depends? on|results? in|because|before|after)\b/);
 const [left,right]=sides(src), [proposedLeft,proposedRight]=sides(value);
 if(left&&right&&proposedLeft&&proposedRight){
  const terms=x=>new Set((x.match(/[\p{L}]{5,}/gu)||[]).map(w=>w.replace(/(?:ing|ed|s)$/,'')));
  const common=(x,y)=>[...terms(x)].filter(t=>terms(y).has(t)).length;
  const crossed=common(left,proposedRight)+common(right,proposedLeft);
  if(crossed>=2&&crossed>common(left,proposedLeft)+common(right,proposedRight))reasons.push('Possible reversal of cause, condition or timing');
 }
 if(words(src)!==words(value)&&words(src).split(' ').filter(w=>w!=='that').join(' ')===words(value).split(' ').filter(w=>w!=='that').join(' '))reasons.push('Only the word “that” changed');
 if(!changed(src,value))reasons.push('Only formatting, case or punctuation changed');
 const before=D.numbers(src).join('|'),after=D.numbers(value).join('|');
 const periods=x=>(x.toLowerCase().match(/\b(?:daily|weekly|monthly|quarterly|annually|hourly|yearly|morning|afternoon|evening|noon|midnight|saturdays?|sundays?|mondays?|tuesdays?|wednesdays?|thursdays?|fridays?|january|february|march|april|june|july|august|september|october|november|december)\b/g)||[]).sort().join('|');
 if(periods(src)!==periods(value))reasons.push('Calendar or frequency changed'+difference(periods(src),periods(value)));
 const initial=x=>x.match(/^[A-Z][\p{L}’'-]+(?=\s)/u)?.[0];
 for(const [x,y] of [[src,value],[value,src]]){
  const w=initial(x);
  if(w&&!w.endsWith('ing')&&!/^(?:The|A|An|I|We|He|She|They|His|Her|Our|Their|Its|It|Most|This|That|These|Those|Each|If|After|At|As|Before|In|For|From|To|No|By|On|During|While|With|Without|Because|When|Unless|Since|Now|However|Both|All|Any|Some|Only|There|Another|Although|But|Instead|Under|Over|Of|One|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten)$/.test(w)&&!y.toLowerCase().includes(w.toLowerCase())){
    reasons.push('Check sentence-initial term “'+w+'”');break;
  }
 }
 if(before!==after)reasons.push('Number, sign, currency or order changed'+difference(before,after));
 else if(!D.intact(src,value))reasons.push('Quote, source or citation changed');
 else if(measures(src)!==measures(value))reasons.push('Unit or time scale changed'+difference(measures(src),measures(value)));
 const pending=pendingForm(src),equivalent=pending!==src&&value===pending;
 if(!equivalent&&qualifiers(src)!==qualifiers(value))reasons.push('Negation, condition or certainty check'+difference(qualifiers(src),qualifiers(value)));
 if(!D.consistent(src,value)&&names(src)!==names(value))reasons.push('Name or capitalized term changed'+difference(names(src),names(value)));
 const keys=t=>new Set(t.toLowerCase().match(/[\p{L}]{5,}/gu)||[]);
 const a=keys(equivalent?pending:src),b=keys(value),shared=[...a].filter(x=>b.has(x)).length;
 if(shared<.52*a.size)reasons.push('Key terms retained '+shared+'/'+a.size+' (minimum 52%)');
 if(/(?:<\|.*?\|>|\x60\x60\x60|^\s*(?:Here is|Answer:|Note:|Sure,|Paragraph:))/i.test(value))reasons.push('Extra model commentary or markup');
 if(!reasons.length&&!E.accept(equivalent?pending:src,value))reasons.push('Protected wording changed');
 const n=D.count(src),m=D.count(value);
 if(m<n*.6||m>n*1.5)reasons.push('Length changed from '+n+' to '+m+' words (allowed 60–150%)');
 if(/[.!?]$/.test(src)&&!/[.!?”"]$/.test(value))reasons.push('Incomplete ending');
 return reasons;
}
// Keep a quotation, its attribution and its citation in the same untouched sentence.
// Structural content and uncertain boundaries stay protected as complete lines.
const wholeLine='Heading, list, quote, citation or link';
const inlineReason='Sentence containing a quotation or citation';
function sentenceParts(line,reason){
 if(!reason)return line.split(/(?<=[.!?])(\s+)(?=[A-Z0-9])/);
 if(reason!==wholeLine||/^\s*(?:[-*#•|>]|Table\s+\d|Figure\s+\d|\d+[.)]\s)|[\t|\x60]|https?:|www\.|\.{3}|…/i.test(line))return null;
 const stack=[],parts=[];
 let start=0;
 for(let j=0;j<line.length;j++){
  const ch=line[j],close=stack.at(-1);
  if(ch===close){stack.pop();continue}
  if(close==='"'||close==='”')continue;
  if(ch==='"'||ch==='“'||ch==='['||ch==='('){
   stack.push(ch==='['?']':ch==='('?')':ch==='“'?'”':'"');continue;
  }
  if('])”'.includes(ch))return null;
  if(stack.length||!/\s/.test(ch))continue;
  let k=j+1;while(k<line.length&&/\s/.test(line[k]))k++;
  const end=line.slice(Math.max(start,j-16),j);
  if(/[.!?]["”]?$/.test(end)&&/[A-Z0-9“"]/.test(line[k]||'')&&!/\b(?:[A-Z]|Mr|Mrs|Dr|Ms|Jr|Sr|Prof|Fig|Eq|Inc|Co|Ltd|No|vs|et al)\.$/.test(end)){
   parts.push(line.slice(start,j),line.slice(j,k));start=k;
  }
  j=k-1;
 }
 if(stack.length||!parts.length)return null;
 parts.push(line.slice(start));
 // Require an explicitly protected sentence. Never infer that markup can be removed.
 return parts.some((s,i)=>!(i%2)&&E.protect(s))?parts:null;
}
function protectedPart(s){return E.protect(s)||/[“”"[\]]/.test(s)}
function protect(){
 let table=false,ref=false,quote='',bracket=0;
 return line=>{
  const continuing=Boolean(quote||bracket);
  for(const q of line.match(/[“”"\[\]]/g)||[]){
   if(q==='['||q===']'){
    if(!quote)bracket=Math.max(0,bracket+(q==='['?1:-1));
    continue;
   }
   if(q===quote)quote='';
   else if(!quote&&q!=='”')quote=q==='“'?'”':q;
  }
  if(E.ref(line))ref=true;
  if(ref)return 'Reference section';
  if(/^\s*Table\s+\d+/i.test(line))table=true;
  if(/^\s*(?:\d+\.\s+[A-Z]|#{1,6}\s)/.test(line))table=false;
  if(table||/[\t|]/.test(line))return 'Table or tabbed row';
  if(continuing||quote||bracket)return 'Multi-line or unclosed quotation or citation';
  if(E.protect(line)||/www\.|\x60/.test(line))return wholeLine;
  if(D.count(line)<4)return 'Short line or heading';
  return '';
 };
}
const directVerbs=[
 [/\b(?:carry out|conduct|undertake|perform) (?:an inspection|a comparison|a calculation|a verification|an audit|an examination|a reassessment) of\b/g,phrase=>({
  inspection:'inspect',comparison:'compare',calculation:'calculate',verification:'verify',audit:'audit',examination:'examine',reassessment:'reassess'
 })[phrase.split(' ').at(-2)]],
 [/\bmake (?:an adjustment|a modification) to\b/g,m=>m.includes('adjustment')?'adjust':'modify'],
 [/\bprovide (?:an explanation|a description|a summary) of\b/g,m=>m.includes('explanation')?'explain':m.includes('description')?'describe':'summarize']
];
// Limit inflection changes to bare verbs following a modal or infinitive.
// A split or compound subject can otherwise turn a plural verb into the wrong form.
function simplifyActions(text){
 for(const [pattern,replace] of directVerbs){
  text=text.replace(pattern,(phrase,offset,whole)=>{
   if(!/\b(?:will|might|may|could|must|can|would|shall|should|to) (?:not )?$/i.test(whole.slice(0,offset)))return phrase;
   const rest=whole.slice(offset+phrase.length);
   if(!/^ (?:the|a|an|its|their|our|each|all|both|every|this|these|those) /i.test(rest))return phrase;
   if(/^(?:make |provide )/.test(phrase)&&/\b(?:to|for|by|on behalf of)\b/i.test(rest))return phrase;
   if(/^ (?:the|a|an) (?:ability|need|right|means|opportunity|permission|request) to\b/i.test(rest))return phrase;
   return replace(phrase);
  });
 }
 return text;
}
const substitutions=[
 [/\b(currently|usually|often|sometimes|regularly) (carry out|conduct|undertake) (?:a review|an assessment|an evaluation|an analysis) of\b/g,(m,when)=>when+' '+(m.includes('review')?'review':m.includes('assessment')?'assess':m.includes('evaluation')?'evaluate':'analyse')],
 [/\b(is|are) (?:in the process of (?:evaluating|considering)|currently deciding) whether to\b/g,(m,v)=>v+(m.includes('currently')?' currently weighing':' considering')+' whether to'],
 [/\b(has|have|had) made (?:a|the) decision to\b/g,(_,v)=>v+' decided to'],
 [/\bcurrently operates (a|an) ([a-z-]+(?: [a-z-]+)?) service on (weekdays|weekends)\./g,(m,article,which,when)=>article==='a'?'currently operates a '+when.slice(0,-1)+' '+which+' service.':m],
 [/\b(will|should|can|could|would|may|must|might) (?:carry out|conduct|undertake) (?:a review|an assessment|an evaluation|an analysis) of\b/g,(m,modal)=>modal+' '+(m.includes('review')?'review':m.includes('assessment')?'assess':m.includes('evaluation')?'evaluate':'analyse')],
 [/\bdue to the fact that\b/g,'because'],
 [/\b(?:in order|so as) to\b/g,'to'],
 [/\b(?:on account of|as a consequence of) the fact that\b/g,'because'],
 [/\b(?:has|have) reached the conclusion that\b/g,m=>m.split(' ')[0]+' concluded that'],
 [/\bfor the duration of\b/g,'throughout'],
 [/\bAt this point in time\b/g,'Currently'],
 [/\bat this point in time\b/g,'currently'],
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
 const pending=pendingForm(src);
 if(!light&&pending!==src&&!review(src,pending).length)return pending;
 const old=mode==='decision'?E.apply(src).value:D.revise(src,mode);
 // A recommendation is not a decision. Keep that distinction in the fallback too.
 const base=/^We recommend (?:a |an |the )/.test(src)?src.replace(/^We recommend /,'Our recommendation is '):old;
 let s=simplifyActions(base);
 for(const [rx,rep] of substitutions)s=s.replace(rx,rep);
 if(!light){
  // Keep the amount, billing interval and status together.
  s=s.replace(/^The ((?:(?:total|annual|monthly|weekly|daily|initial|operating|capital|replacement|maintenance|installation|rental|labour|labor) ){0,2}cost) (of|for) ((?:the|a|an|each) [a-z-]+(?: [a-z-]+){0,4}) is estimated at ([$£€₹]\d[\d,.]*(?: (?:per|a|each) (?:day|week|month|year|unit))?)\.$/,
   (all,kind,prep,item,value)=>/\b(?:if|or|and|only|unless|before|after|by|from|for|over|through|excluding|including|during)\b/.test(item)?all:'The estimated '+kind+' '+prep+' '+item+' is '+value+'.');
  s=s.replace(/^(The|Our) results of (the|our) ((?:customer |staff |employee |annual |quarterly |pilot |field )?(?:survey|trial|test|audit|inspection|review)) (show|showed|indicate|indicated|suggest|suggested|confirm|confirmed|reveal|revealed) that ([^.!?]+)\.$/,
   (all,a,b,study,verb,rest)=>a==='Our'&&b==='the'?all:cap(b)+' '+study+' results '+verb+' that '+rest+'.');
  s=s.replace(/^((?:The|Our) (?:firm|business|company|division|team|office|department|store|branch|shop|warehouse|hotel|supplier|plant)) incurred ((?:(?:additional|total|operating|maintenance|labour|labor|repair|transport|storage|rental) ){0,2}costs) of ([$£€₹]\d[\d,.]*)( last (?:week|month|quarter|year))?\.$/,
   (_,who,costs,amount,when)=>who+' incurred '+amount+' in '+costs+(when||'')+'.');
  // A separator within a price belongs to the price. Never detach a shared condition or timing phrase.
  s=s.replace(/^((?:The|A|An|Our|This) (?:[a-z-]+ ){0,3}(?:oven|machine|system|unit|vehicle|press|equipment|printer|freezer|building|facility|option|proposal|project|plan|model|installation)) (would|could|will) cost ([$£€₹](?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?) and \2 (need|require|add|take|allow|increase|reduce) ([a-z][a-z -]{2,68})\.$/,
    (all,sub,modal,amount,verb,item)=>/\b(?:if|as|and|or|until|after|before|during|because|unless|when|whenever|only|while|once|except|provided|subject|under|since|but|in|on|at|from|by|with|without|throughout|each|every|per|next|last|this|initially|annually|later|monthly|weekly|daily|whether|depending)\b/.test(item+' '+sub)?all:sub+' '+modal+' cost '+amount+'. It '+modal+' '+verb+' '+item+'.');
  // Move only simple conditions for an explicitly contingent extension or change.
  s=s.replace(/^If (sales|costs|orders|prices|expenses|bookings|deliveries) (increase|rise|fall|decline|grow|drop), ((?:the [a-z-]+|we|they) (?:could|would|may|might|will) (?:extend|reduce|expand|cancel|continue|pause|end|increase|review|repeat) the [a-z][a-z -]{1,68})\.$/,
    (all,noun,verb,clause)=>/\b(?:if|also|before|after|or|and|until|when|unless|not|except|only|while|because|that|which|subject|but)\b/.test(clause)?all:cap(clause)+' if '+noun+' '+verb+'.');
  // Preserve the billing interval next to its amount. Moving it alone fails the unit check.
  s=s.replace(/^((?:The|Our|This) [a-z][a-z -]{1,34}) (spends|pays) ([$₹£€][\d,.]+ (?:a|per|each) (?:day|week|month|year)) (on|for) ([a-z][a-z -]{1,40})\.$/,
    (all,sub,v,amount,prep,what)=>{
     if(/\b(?:[a-z]+ly|now|also|always|often|sometimes|never|rarely|still|longer|not|alone|then|instead|usually|just|that|which|who|if|when|after|before|since|while|only)\b/.test(sub))return all;
     if(/^(?:electricity|rent|fuel|insurance|heating|cooling|maintenance|storage|water|shipping|transport|parking)$/.test(what))
      return cap(what)+' costs '+down(sub)+' '+amount+'.';
     return /\b(?:if|when|after|before|since|until|not|only|to|under|above|per|each|during|or|except|plus|in|at|on|for|by|from|with|without)\b/.test(what)?all:cap(prep)+' '+what+', '+down(sub)+' '+v+' '+amount+'.';
    });
  s=s.replace(/^((?:A|An|The|Our|This) [a-z][a-z -]{1,34}) (would|will|could|may) cost ([$₹£€][\d,.]+ (?:a|per|each) (?:day|week|month|year)) in ((?:wages|utilities|rent|materials|supplies|labour|labor|repairs|fees|insurance|maintenance)(?: and (?:wages|utilities|rent|materials|supplies|labour|labor|repairs|fees|insurance|maintenance))?)\.$/,
    (_,sub,modal,amount,items)=>cap(items)+' for '+down(sub)+' '+modal+' cost '+amount+'.');
  s=s.replace(/^((?:Buying|Purchasing|Installing|Replacing|Renting|Leasing|Upgrading) (?:the|a|an) [a-z][a-z -]{1,34} (?:would|will|could|may) (?:cost|require) [$₹£€][\d,.]+) at the outset\.$/,
    (all,clause)=>/\b(?:and|or|before|after|not|except|only|when|until|from|since|while|to|for|by)\b/.test(clause)?all:'At the outset, '+clause[0].toLowerCase()+clause.slice(1)+'.');
  // The present perfect matters for a count accumulated since a given month.
  s=s.replace(/^((?:The|Our) [a-z][a-z -]{1,32} (?:has|have) received \d+ [a-z-]+(?: [a-z-]+){0,6}) since (January|February|March|April|May|June|July|August|September|October|November|December)\.$/,
   (all,clause,month)=>/\b(if|after|before|only|until|and|or|during|when|that|which|because|from)\b/i.test(clause)?all:'Since '+month+', '+down(clause)+'.');
  // Move a date only on a simple completed transaction with a single time frame.
  s=s.replace(/^((?:The|Our) [a-z][a-z -]{1,36} (?:received|issued|processed|logged|sold|shipped|recorded|completed|approved|declined|rejected|ordered|reported|spent|paid) (?:[$£€₹]?\d[\d,.]*|[a-z]+)(?: [a-z-]+){0,7}) ((?:in (?:January|February|March|April|May|June|July|August|September|October|November|December)|last (?:week|month|quarter|year)))([.])$/,
    (all,clause,time)=>/\b(?:and|or|only|until|before|after|during|not|when|if|for|from|since|because|while|that|to|by)\b/.test(clause)?all:cap(time)+', '+down(clause)+'.');
  s=s.replace(/\bis deciding whether to\b/,'is weighing whether to');
  s=s.replace(/^((?:The|Our) [a-z][a-z -]{1,30}) (quoted|paid|charged|budgeted|spent) ([$£€₹][\d,.]+) (for|on) ([a-z][a-z -]{1,50})\.$/,
    (all,actor,verb,amount,prep,item)=>/\b(?:if|when|unless|or|not|until|to|but|for|at|on|by|as|per|before|after|plus|excluding|including|each|every)\b/.test(item)?all:cap(prep)+' '+item+', '+down(actor)+' '+verb+' '+amount+'.');
  s=s.replace(/^((?:The|Our) [a-z][a-z -]{1,36}) (issued|made|received|recorded|processed) (\d+ [a-z-]+) (last (?:week|month|quarter|year)) (for [a-z][^,;.!?]{2,76})\.$/,
    (all,actor,verb,quantity,time,reason)=>/\b(?:if|unless|not|only|when|and|but|or|until|since)\b/.test(actor)?all:cap(time)+', '+down(actor)+' '+verb+' '+quantity+' '+reason+'.');
  s=s.replace(/^(.{2,68}?) (expects?|expected) (demand|sales|revenue|orders|costs|expenses|prices|production|output)( for [a-z ]{1,48})? to (rise|increase|grow|fall|drop|decline)( (?:in|by|during|over|next|this|after) .{1,65})?\.$/,
    (_,who,verb,thing,detail,direction,when)=>who+' '+verb+' '+({rise:'a rise',increase:'an increase',grow:'growth',fall:'a fall',drop:'a drop',decline:'a decline'}[direction])+' in '+thing+(detail||'')+(when||'')+'.');
  s=s.replace(/^((?:The |Our |This )[a-z][a-z -]{1,42}) (spends|pays) ([$₹£€][\d,.]+) (?:a|per|each) (day|week|month|year) (on|for) ([a-z][a-z -]{1,35})\.$/,
    (_,sub,v,amount,period,prep,on)=>'Each '+period+', '+down(sub)+' '+v+' '+amount+' '+prep+' '+on+'.');
  s=s.replace(/^((?:The |Our |This |We |They |Management |Staff |It )[a-z][^,?!]{8,140}?) ((?:after|before) (?:six|two|three|four|five|eight|ten|\d+) (?:weeks|months|years|days)|on (?:Saturdays|Sundays|weekdays|weekends)|during the (?:summer|winter|holiday season)|at (?:closing time|weekends|busy times|the end of the week|the end of the month))\.$/,
    (all,clause,when)=>/\b(if|until|when|who|that|which|unless|while|because|not|only|before|after|and|or|expect[s]?|to|plan[s]?|want[s]?|intend[s]?)\b/.test(clause)||D.numbers(clause).length?all:cap(when)+', '+down(clause)+'.');
  s=s.replace(/^(If|When|Unless|Because|While) (the |a |an |we |it |they )([^,!?]{3,80}), (the |we |it |they |our |this )([^,!?]+)\.$/,
    (all,link,p,x,q,y)=>/\b(?:not|never|only|no|cannot|except|otherwise|but|unless|if|before|after|when)\b/.test(y)||link==='While'||link==='Because'?all:cap(q)+y+' '+link.toLowerCase()+' '+p+x+'.');
 }
 s=cap(s);
 const safe=x=>!relationChecks(src,x).length&&D.intact(src,x)&&[measures,qualifiers,bound,written,scope,critical,statistic].every(key=>key(src)===key(x))&&changed(src,x);
 if(safe(s))return s;
 // An earlier rule may have changed a condition. Try just the direct verb on the original.
 const direct=simplifyActions(src);
 return safe(direct)?direct:safe(base)?base:src;
}
function local(text,mode='decision'){
 const lock=protect(),log=[],checks=[];let changedCount=0,seen=0,locked=0;
 let out=text.split('\n').map((p,i)=>{
   if(!p.trim())return p;
   const reason=lock(p),parts=sentenceParts(p,reason);
   if(!parts){locked++;checks.push({line:i+1,outcome:'Protected',reasons:[reason]});return p}
   let touched=0,eligible=0;
   const v=parts.map((src,j)=>{
     if(j%2===0&&protectedPart(src)){
      locked++;checks.push({line:i+1,part:1+j/2,outcome:'Protected',reasons:[inlineReason]});return src;
     }
     if(j%2||D.count(src)<4||!/[.!?]$/.test(src))return src;
     seen++;eligible++;const dst=sentence(src,mode);
     if(src!==dst){touched++;changedCount++;log.push({line:i+1,before:src,after:dst})}return dst;
   }).join('');
   checks.push({line:i+1,outcome:touched?'Local edit':'Unchanged',reasons:[touched?touched+' of '+eligible+' sentences changed':eligible?'No safe rule matched the wording':'No eligible complete sentence']});return v;
 }).join('\n');
 if(!D.intact(text,out))return {mode:'review',value:text,checks:[{line:1,outcome:'Unchanged',reasons:['Final check of numbers and citations failed']}],log:[]};
 return {value:out,mode,seen,locked,changed:changedCount,checks,log};
}
async function model(text,generate,notify,signal,options={}){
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
   let value='',reasons=[],first=[];
   if(D.count(s)>250)reasons=['Passage exceeds the 250-word limit'];
   else{
    for(let attempt=0;attempt<(options.retry?2:1);attempt++){
     if(attempt){first=reasons;notify('Second attempt · line '+(i+1)+' of '+lines.length)}
     value=String((await generate(s,first.join('. ')))??'').trim().replace(/^((here is )?the )?(edited|revised|rewritten|new) (version|text|paragraph):\s*/i,'');
     checkAbort();reasons=review(s,value);
     if(!reasons.length&&options.substantial&&!options.substantial(s,value))reasons=['Too little wording changed'];
     if(!reasons.length)break;
    }
   }
   let outcome='Neural edit';
   if(reasons.length){
    skipped++;value=local(s).value;
    if(changed(s,value)){outcome='Local edit';localEdits++}else{outcome='Unchanged';kept++;value=s}
   }else accepted++;
   const final=reasons.length?reasons:['Passed all review checks'];
   checks.push({line:i+1,part:j+1,outcome,reasons:first.length?['First attempt — '+first.join(' · '),'Second attempt — '+final.join(' · ')]:final});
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
/* Keep a rejected proposal from discarding unrelated, well-formed sentence edits. */
async function aligned(text,generate,notify,signal,substantial,second=null){
 const abort=()=>{if(signal.aborted)throw Error('Stopped')};
 const lines=text.split('\n'),lock=protect(),checks=[],log=[];
 let accepted=0,kept=0,localEdits=0,skipped=0,recovered=0;
 for(const [i,line] of lines.entries()){
  abort();if(!line.trim())continue;
  const held=lock(line),sections=sentenceParts(line,held);
  if(!sections){checks.push({line:i+1,outcome:'Protected',reasons:[held]});continue}
  const batches=[];
  let part=0;
  for(const [j,src] of sections.entries()){
   if(j%2||!src.trim())continue;
   const item={part:++part,src,j},n=D.count(src);
   if(protectedPart(src)){checks.push({line:i+1,part,outcome:'Protected',reasons:[inlineReason]});continue}
   if(n<4||n>250||src.length>3700||!/[.!?]$/.test(src)){
    checks.push({line:i+1,part,outcome:'Protected',reasons:[n>250||src.length>3700?'Over sentence limit':'Short or incomplete sentence']});continue;
   }
   const prev=batches.at(-1);
   if(!prev||prev.items.length>=10||prev.size+n>115||prev.chars+src.length>4000)batches.push({items:[item],size:n,chars:src.length});
   else{prev.items.push(item);prev.size+=n;prev.chars+=src.length}
  }
  for(const batch of batches){
   const input=batch.items.map(t=>t.src);
   notify('Reviewing line '+(i+1)+' of '+lines.length+' · '+input.length+' sentence'+(input.length===1?'':'s'));
   let reply=await generate(input);
   abort();
   const valid=r=>Array.isArray(r)&&r.length===input.length&&r.every(x=>typeof x==='string');
   if(!valid(reply)){notify('Retrying sentence alignment · line '+(i+1));reply=await generate(input,true);abort()}
   function assess(src,lines,k){
    const dst=valid(lines)?lines[k].trim():'';
    const reasons=valid(lines)?review(src,dst):['Model returned a different sentence count or invalid structure'];
    if(!reasons.length&&!substantial(src,dst))reasons.push('Too little wording changed');
    if(!reasons.length&&D.split(dst).length!==1)reasons.push('Unexpected sentence boundary');
    if(!reasons.length&&/\b(?:staff|owner|manager|driver|supplier|instructor|team|customer|customers)\b/i.test(src)){
     const roles=src.match(/\b(?:staff|owner|manager|driver|supplier|instructor|team|customer|customers)\b/gi)||[];
     if(roles.some(role=>!dst.toLowerCase().includes(role.toLowerCase())))reasons.push('An identified participant was omitted');
    }
    const terms=x=>(x.toLowerCase().match(/\b(?:profit|proof|guarantee|guaranteed|definitely|always|exactly|all|none|every|first|second|third|fourth|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|am|pm)\b/g)||[]).sort().join('|');
    if(terms(src)!==terms(dst)&&valid(lines))reasons.push('Change in quantity, time or strength of claim'+difference(terms(src),terms(dst)));
    if(/\b(?:the driver|the supplier|the manager|the team|the staff|the owner) [^,.;]{1,65}\band (?:returns|collects|ships|checks|supplies|issues|reviews)\b/i.test(src)&&/\b(?:by the|is|was|gets) [^,.;]{1,65}\band (?:returns|collects|ships|checks|supplies|issues|reviews)\b/i.test(dst))reasons.push('Check the subject of the second action');
    if(/\b(?:compar(?:e|es|ed|ing)|versus|relative to|compared with)\b/i.test(src)!==/\b(?:compar(?:e|es|ed|ing)|versus|relative to|compared with)\b/i.test(dst))reasons.push('A comparison may have been lost or added');
    if(/\b(?:for example|such as|including|for instance)\b/i.test(src)!==/\b(?:for example|such as|including|for instance)\b/i.test(dst))reasons.push('An example may have become the entire claim');
    const standing=x=>/\b(?:has|have) (?:already |recently )?(?:offered|agreed|committed|promised|provided|approved|pledged|requested)\b/i.test(x);
    if(standing(src)!==standing(dst))reasons.push('The timing of a commitment changed');
    if(/\b(?:putting|put|returning|restore|restoring)\b.*\b(?:back|original|order|layout|position)\b/i.test(src)&&/\b(?:tidy|tidying|cleaning|clean)\b/i.test(dst))reasons.push('Restoring the original arrangement and cleaning are different tasks');
    return {dst,reasons};
   }
   const first=batch.items.map(({src},k)=>assess(src,reply,k));
   let alternative=null;
   if(second&&first.some(t=>t.reasons.length)){
    notify('Checking rejected edits · line '+(i+1));
    alternative=await second(input);abort();
   }
   for(const [k,{part,src,j}] of batch.items.entries()){
    let {dst,reasons}=first[k];
    let notes=[],pass=1;
    if(alternative&&reasons.length){
     notes=['First proposal — '+reasons.join(' · ')];
     ({dst,reasons}=assess(src,alternative,k));
     pass=2;
     if(!reasons.length)recovered++;
    }
    let outcome='Neural edit';
    if(reasons.length){
     skipped++;dst=local(src).value;
     if(changed(src,dst)){outcome='Local edit';localEdits++}
     else{outcome='Unchanged';dst=src;kept++}
    }else accepted++;
    sections[j]=dst;checks.push({line:i+1,part,outcome,pass,reasons:notes.concat(reasons.length?reasons:['Passed sentence checks'])});
    if(dst!==src)log.push({line:i+1,before:src,after:dst});
   }
  }
  lines[i]=sections.join('');
 }
 abort();const value=lines.join('\n');
 checks.sort((a,b)=>a.line-b.line||(a.part||0)-(b.part||0));
 if(!D.intact(text,value))return {value:text,mode:'review',checks:[{line:1,outcome:'Unchanged',reasons:['Final check of numbers and citations failed']}],log:[]};
 return {value,checks,log,mode:'model',skipped,accepted,localEdits,kept,recovered,unit:'sentence'};
}

g.Revision={local,review,model,changed,constraints,aligned};
})(globalThis);
