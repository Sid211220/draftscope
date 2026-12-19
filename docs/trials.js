/* Historical observations are separate from current user and API readings. */
(function(g){
'use strict';
const data=g.TrialData;
function csv(){
 const columns=['checker','case','phase','version','reading_percent','drop_points','within_10_to_15','reported_words','input_sha256','logged_utc'];
 const values=data.rows.map(r=>[r.checker,r.id,r.phase,r.v,r.score,r.drop,r.drop===null?'':hit(r.drop),r.words,r.hash,r.logged]);
 return [columns,...values].map(row=>row.join(',')).join('\r\n')+'\r\n';
}
const hit=x=>x>=10&&x<=15;
const fmt=(checker,x)=>checker==='TMR'?x.toFixed(3):String(x);
function lookup(checker,id,v){return data.rows.find(r=>r.checker===checker&&r.id===id&&r.v===v)}
function pair(checker,c){return [lookup(checker,c.id,'base'),lookup(checker,c.id,c.selected)]}
function render(){
 const checker=$('studyChecker').value;
 const fresh=data.cases.filter(c=>!c.pilot);
 const count=fresh.filter(c=>hit(pair(checker,c)[1].drop)).length;
 $('firstCount').textContent=count+' of '+fresh.length+' in range';
 $('readingType').textContent=checker==='TMR'?'Local TMR model · weighted mean over the full text':'ZeroGPT · public web readings';
 const draw=c=>{
   const [a,b]=pair(checker,c);
   const d=b.drop,score=x=>fmt(checker,x)+'%',label=hit(d)?'In range':d<0?'Increase':d===0?'No change':d<10?'Below range':'Above range';
   const change=d<0?'+'+fmt(checker,-d):d>0?'−'+fmt(checker,d):'0';
   return '<div class="studyRow"><div><b>'+esc(c.title)+'</b><small>'+nfmt(c.words)+' words · '+esc(c.editor)+'</small></div>'+
     '<div class="numPair">'+score(a.score)+' → '+score(b.score)+'</div>'+
     '<div class="track" aria-hidden="true"><i></i><b class="'+(hit(d)?'within':'')+'" style="left:'+((Math.max(-1,Math.min(55,d))+1)*100/56)+'%"></b></div>'+
     '<div class="studyDelta '+(hit(d)?'success':'')+'">'+change+' pts<small>'+label+'</small></div></div>';
 };
 $('firstRows').innerHTML=fresh.map(draw).join('');
 $('pilotRow').innerHTML=draw(data.cases.find(x=>x.pilot));
 const show=data.rows.filter(r=>r.checker===checker&&(!$('caseFilter').value||r.id===$('caseFilter').value));
 $('trialCount').textContent=show.length+' readings';
 $('allTrials').innerHTML=asTable(['Case','Stage','Version','Reading','Drop (pts)','Target'],show.map(r=>[esc(r.id),esc(r.phase),esc(r.v),fmt(checker,r.score)+'%',r.drop===null?'—':fmt(checker,r.drop),r.drop===null?'—':hit(r.drop)?'<strong class="success">In range</strong>':'Outside']));
}
function historical(a,b){
 const c=data.cases.find(c=>c.source===a);
 if(!c)return '';
 const replay=c.selected==='old'?Editor.apply(a):CostReview.apply(a);
 if(replay.value!==b)return '';
 return '<div class="panelhead"><h2>'+esc(c.title)+'</h2><span class="tag">Recorded pair</span></div>'+
 asTable(['Detector','Original','Revision'],['ZeroGPT','TMR'].map(k=>[k,...pair(k,c).map(r=>fmt(k,r.score)+'%')]).concat([['Turnitin','Untested','Untested']]))+
 '<p>These are saved readings for the exact fictional drafts. TMR uses a local model with custom aggregation. No new check was submitted.</p>';
}
function init(){
 for(const c of data.cases){
  $('caseFilter').add(new Option(c.title,c.id));
  $('caseReplay').add(new Option(c.title,c.id));
 }
 $('caseReplay').value='ember';
 $('studyChecker').onchange=$('caseFilter').onchange=render;
 $('exportLog').onclick=()=>files.download(new Blob([csv()],{type:'text/csv;charset=utf-8'}),'Draftscope-readings.csv');
 $('openCase').onclick=async()=>{
   const c=data.cases.find(c=>c.id===$('caseReplay').value);
   if(busy||!await replaceOK())return;
   initSource(c.source,c.title);
   $('known').value='AI-generated';$('mode').value=c.selected==='old'?'decision':'cost';
   page('write');sync();
 };
 render();
}
g.Trials={init,csv,historical};
})(globalThis);
