/* Keep the submitted evidence intact. Discussion questions are explicitly editorial. */
(function(g){
'use strict';
function apply(text){
 const lines=text.split('\n'),ref=lines.findIndex(Editor.ref);
 const body=(ref<0?lines:lines.slice(0,ref)).join('\n');
 if(Draft.count(body)<150||/^Questions for discussion\s*$/mi.test(text))
   return {value:text,mode:'no-questions'};
 let role;
 for(const line of body.split('\n')){
    if(/^Table\s+\d/i.test(line))break;
    role=CostReview.read(line);
    if(role)break;
 }
 const size=Draft.count(body),long=size>=950,mid=size>=625;
 const q=role?[
    'If we send the work out, what do we pay for each '+role.unit+'? If we do it here, how much of that bill do we really save?',
    'Who has to find the money for the fixed costs if the work falls short? How many '+role.plural+' can we count on, and how many do we simply hope to get?',
    'Suppose I am wrong about the volume. How far out can I be before we would have done just as well to leave the work with the supplier? What would you look at to settle that question?'
 ]:[
   'Which claim would you check first? Where did it come from, and how did you use it to reach your conclusion?',
   'What did you have to assume? If you had to defend that assumption to someone who disagrees with you, which piece of evidence would you take along?',
   'Look back at an early draft. What changed your mind as you worked on it? If you kept the same conclusion, which objection to it gave you the most trouble?'
 ];
 const note=['Questions for discussion',...q.slice(0,long?3:mid?2:1)].join('\n\n');
 const insert=(body.endsWith('\n\n')?'':'\n\n')+note+(ref<0?'':'\n\n');
 const value=body+insert+text.slice(body.length);
 if(!Draft.intact(text,value)||value.slice(0,body.length)+value.slice(body.length+insert.length)!==text)throw Error('Source check failed.');
 return {value,mode:'discussion',insertAt:body.length,length:insert.length,topic:role?'cost':'general',log:[{line:body.split('\n').length,before:'',after:note}]};
}
g.Discussion={apply};
})(globalThis);
