'use strict';
function scoreLabel(r){
 if(!r)return '—';
 const points=(r.drop>0?'−':r.drop<0?'+':'')+Math.abs(r.drop)+' pts';
 if(r.relative===null)return points+' · no baseline';
 return points+(r.strong?' · ≥95%':r.inRange?' · ≥90%':'');
}
function updateTargets(){
 const rows=extData();
 for(const [i,[n,a,b]] of rows.entries()){
  const mark=$('change'+i);
  const r=Pairs.change(a,b,n==='Turnitin');
  mark.textContent=scoreLabel(r);
  mark.classList.toggle('hit',!!r?.inRange);
 }
 const t=rows.find(r=>r[0]==='Turnitin');
 const status=[1,2].map(j=>t[j]==null?'Untested':/^\*%?$/.test(t[j])?'*% (1–19%)':Pairs.official(t[j])!=null?Pairs.official(t[j])+'%':t[j].toUpperCase()==='N/A'?'Unavailable':'Verify the AI Writing page');
 $('official').textContent='Original · '+status[0]+'     /     Revision · '+status[1];
 const known=Pairs.official(t[1]);
 $('band').textContent=known==null?'A suppressed or missing score cannot give an exact reduction.':known===0?'The starting reading is zero. Relative reduction is undefined.':'For a 90% reduction from '+known+'%, the reading must be at most '+known/10+'%. For 95%, it must be at most '+known/20+'%. A suppressed score cannot confirm either threshold.';
 const seen=rows.filter(([s,a,b])=>s!=='Turnitin'&&Pairs.value(a)!=null&&Pairs.value(b)!=null);
 $('targetSummary').textContent='The minimum is a 90% relative reduction on the same service. A drop from 100% to 5% qualifies for both 90% and 95%. '+seen.length+' other service pairs recorded.';
}
function showProse(){
 updateTargets();
 $('qualifying').textContent='Rough prose count · '+Pairs.prose(orig.value)+' original / '+Pairs.prose(rev.value)+' revision. This estimate skips obvious tables and lists. Turnitin determines actual eligibility.';
}
function setupComparisons(){
 Reports.setupReader();
 $('external').addEventListener('input',updateTargets);
 $('readPairs').onclick=async()=>{
  const reports=Array.from($('pairFiles').files);
  const place=$('pairOutput');
  const rows=new Map(),bad=new Set();let skipped=0;
  if(!reports.length||reports.length>100){place.textContent='Select 1–100 exported studies.';return}
  for(const file of reports)try{
    if(file.size>16e6)throw Error();
    let txt;
    if(/\.zip$/i.test(file.name)){
     const z=await JSZip.loadAsync(file),e=z.file('Evidence.json');
     if(!e||e._data.uncompressedSize>6000000)throw Error();
     txt=await e.async('string');
    }else txt=await file.text();
    const obj=JSON.parse(txt);
    if(!Array.isArray(obj.independent)||!Array.isArray(obj.textSHA256))throw Error();
    for(const [j,h] of obj.textSHA256.slice(0,2).entries()){
      if(!/^[\da-f]{64}$/i.test(h))continue;
      const row=rows.get(h)||{};
      for(const rec of obj.independent){
       const n=rec[0],x=rec[j+1];
       if(!services.includes(n)||!x)continue;
       const v=n==='Turnitin'?Pairs.official(x):Pairs.value(x);
       if(v==null)continue;
       if(row[n]!=null&&row[n]!==v)bad.add(h);
       row[n]=v;
      }
      rows.set(h,row);
    }
  }catch{skipped++}
  const res=Pairs.compare([...rows].filter(([h])=>!bad.has(h)).map(([,r])=>r),services);
  place.textContent=res.eligible+' distinct texts with numerical Turnitin readings. '+res.count+' shared by all represented services. '+skipped+' unreadable files and '+bad.size+' conflicting texts skipped.';
  if(res.count)place.insertAdjacentHTML('beforeend',asTable(['Service','Mean absolute gap vs Turnitin'],res.rows.map(([name,d])=>[esc(name),d.toFixed(2)+' pts']))+'<p>These are descriptive differences on the common set only. Matching numbers do not establish equivalent scales or predict a new report. Suppressed values are excluded, which can bias the result.</p>');
  else place.insertAdjacentHTML('beforeend','<p>No common numerical pairs. No comparison is available.</p>');
 };
}
