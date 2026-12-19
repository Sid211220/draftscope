"""Evaluate complete input texts locally with the pinned TMR ONNX classifier.
Run with paths to .txt files. Use --model /path/to/folder containing tmr.onnx and tokenizer.json.
Each long text is scored in contiguous windows, weighted by non-special token count.
"""
from pathlib import Path
import sys,os,argparse,json,hashlib,math
import numpy as np
import onnxruntime as ort
from tokenizers import Tokenizer
MODEL_SHA='a1ff8a917090467375ceaf47667459e431217d5691df463c57b7194624f3ff79'
TOKENIZER_SHA='1f33749d010b4d63908e5c174c341622cb45039dd73a139dcd95bd74cc7e304b'
def sha(b):return hashlib.sha256(b).hexdigest()
class TMR:
    def __init__(self,folder):
        path=Path(folder)
        if sha((path/'tmr.onnx').read_bytes())!=MODEL_SHA:raise ValueError('Unexpected ONNX checksum')
        if sha((path/'tokenizer.json').read_bytes())!=TOKENIZER_SHA:raise ValueError('Unexpected tokenizer checksum')
        t=Tokenizer.from_file(str(path/'tokenizer.json'))
        if hasattr(t,'compile'):
            t.truncation=None
            self.tokenize=t.compile()
        else:
            t.no_truncation()
            self.tokenize=t
        opt=ort.SessionOptions()
        opt.intra_op_num_threads=3
        opt.inter_op_num_threads=1
        self.m=ort.InferenceSession(str(path/'tmr.onnx'),opt,providers=['CPUExecutionProvider'])
        self.cache={}
    def score(self,text):
        key=sha(text.encode())
        if key in self.cache:return self.cache[key]
        enc=self.tokenize.encode(text).ids
        if enc[0]!=0 or enc[-1]!=2:raise ValueError('Unknown special tokens')
        tokens=enc[1:-1]
        if not tokens:raise ValueError('Empty input')
        scores=[];weights=[]
        for start in range(0,len(tokens),510):
            group=tokens[start:start+510]
            x=np.array([[0]+group+[2]],dtype=np.int64)
            logits=self.m.run(None,{'input_ids':x,'attention_mask':np.ones_like(x)})[0][0]
            scores.append(100/(1+math.exp(float(logits[0]-logits[1]))))
            weights.append(len(group))
        self.cache[key]=dict(sha256=key,score=float(np.average(scores,weights=weights)),tokens=len(tokens),windows=scores)
        return self.cache[key]
if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--model',default='tmr')
    parser.add_argument('files',nargs='+')
    args=parser.parse_args()
    model=TMR(args.model)
    for filename in args.files:
        print(filename, json.dumps(model.score(Path(filename).read_text('utf8').strip())),flush=True)
