"""Run from the parent of draftscope after features.cjs. Requires NumPy."""
import os
os.environ["OPENBLAS_NUM_THREADS"]="1"
os.environ["OMP_NUM_THREADS"]="1"
import numpy as np, json, pathlib
R=[json.loads(s) for s in open("training.ndjson")]
A,B=(np.asarray([r[j] for r in R]) for j in [4,5])
held=np.asarray([r[1] for r in R])
changed=np.asarray([r[3] for r in R])
y=np.asarray([r[2] for r in R],float)
def fit(X,Y):
    mean=X.mean(0)
    std=X.std(0).clip(.002)
    X=np.clip((X-mean)/std,-4,4)
    w=np.zeros(X.shape[1]);b=0.
    for n in range(350):
        e=1/(1+np.exp(-X@w-b))-Y
        w-=.24*(X.T@e/len(e)+.012*w)
        b-=.24*e.mean()
    return dict(mean=mean.tolist(),scale=std.tolist(),w=w.tolist(),b=b)
def neural(X,Y):
    """Small nonlinear baseline. The test split is never used to fit a weight."""
    mean=X.mean(0)
    std=X.std(0).clip(.002)
    X=np.clip((X-mean)/std,-4,4)
    rng=np.random.default_rng(312)
    W=rng.normal(0,.055,(X.shape[1],20))
    a=np.zeros(20)
    v=rng.normal(0,.1,20)
    b=0.
    for epoch in range(18):
        for ix in np.array_split(rng.permutation(len(X)),48):
            h=np.tanh(X[ix]@W+a)
            d=(1/(1+np.exp(-(h@v+b)))-Y[ix])/len(ix)
            delta=d[:,None]*v*(1-h*h)
            W-=.11*(X[ix].T@delta+.004*W)
            a-=.11*delta.sum(0)
            v-=.11*(h.T@d+.004*v)
            b-=.11*d.sum()
    return dict(mean=mean.tolist(),scale=std.tolist(),hidden=W.T.tolist(),bias=a.tolist(),w=v.tolist(),b=b)
def test(M,X,subset):
    z=np.clip((X[subset]-M['mean'])/M['scale'],-4,4)
    if 'hidden' in M:
        z=np.tanh(z@np.array(M['hidden']).T+M['bias'])
    score=z@M['w']+M['b']
    pred=score>=0
    isAI=y[subset]==1
    return {k:int(x.sum()) for k,x in {'tp':pred&isAI,'fp':pred&~isAI,'tn':~pred&~isAI,'fn':~pred&isAI}.items()}
base=fit(A[~held],y[~held])
rob=fit(np.vstack([A[~held],B[~held],B[~held&changed]]),np.concatenate([y[~held],y[~held],y[~held&changed]]))
nn=neural(np.vstack([A[~held],B[~held&changed]]),np.concatenate([y[~held],y[~held&changed]]))
res={'train':int((~held).sum()),'test':int(held.sum()),'changed':int((held&changed).sum()),'models':[base,rob,nn]}
for model in res['models']:
    model['eval']=[test(model,X,ss) for ss in (held,held&changed) for X in (A,B)]
    print(model['eval'])
print(res['train'],res['test'],res['changed'])
pathlib.Path(__file__).resolve().parent.parent.joinpath('docs/model.js').write_text('globalThis.Trained='+json.dumps(res,separators=(',',':'))+';\n')
