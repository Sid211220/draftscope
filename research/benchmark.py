"""Run a complete paired test on locally stored public answers. Persist metrics after every pair. Do not publish answer text."""
from tmr import TMR,sha
from pathlib import Path
import json,sys
src,out=map(Path,sys.argv[1:3])
records=[json.loads(line) for line in src.read_text('utf-8-sig').splitlines()]
previous=json.loads(out.read_text()) if out.exists() else []
index={(x['original']['sha256'],x['revision']['sha256']):x for x in previous}
model=TMR(sys.argv[3] if len(sys.argv)>3 else 'tmr')
rows=[]
for rec in records:
 k=tuple(sha(rec[name].encode()) for name in ['source','revision'])
 if k in index:row=index[k]
 else:
  a=model.score(rec['source']);b=model.score(rec['revision'])
  drop=a['score']-b['score']
  row=dict(question=rec['key'],mode=rec['mode'],changed=rec['changed'],numbers=rec['numbers'],original=a,revision=b,drop=drop,inRange=10<=drop<=15)
 rows.append(row)
 if len(rows)%10==0:print(len(rows),sum(x['inRange'] for x in rows),flush=True)
 tmp=out.with_suffix('.tmp')
 tmp.write_text(json.dumps(rows,indent=1)+'\n',encoding='utf8')
 tmp.replace(out)
print(dict(records=len(rows),edited=sum(r['changed'] for r in rows),cost=sum(r['mode']=='cost' for r in rows),hits=sum(r['inRange'] for r in rows),preserved=sum(r['numbers'] for r in rows),maximumDrop=max(x['drop'] for x in rows)))
