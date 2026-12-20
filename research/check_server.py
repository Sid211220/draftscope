"""Provider fixtures and loopback checks. No keys or external traffic required."""
import sys,os,json,unittest,threading,http.client
from pathlib import Path
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import server
class Test(unittest.TestCase):
    def test_local_options(self):
        self.assertEqual(set(server.EXTRAS),{'qwen3:14b','qwen3.5:27b','qwen3.5:35b'})
        with self.assertRaises(ValueError):server.pull_extra('unknown:model')
        with patch.dict(os.environ,{'DRAFTSCOPE_PORT':'5555'}):
            with self.assertRaises(ValueError):server.endpoint()
        def fake(req):
            self.assertFalse(req['think'])
            self.assertEqual(req['format']['minItems'],2)
            self.assertEqual(req['format']['maxItems'],2)
            return {'message':{'content':'["First.","Second."]'}}
        self.assertEqual(server.aligned(fake,'local',['First.','Second.']),['First.','Second.'])
        with self.assertRaises(ValueError):server.aligned(fake,'local',['X'*5000])
        with self.assertRaises(ValueError):server.aligned(lambda req:{'message':{'content':'[]'}},'local',['Sentence.'])
    def test_anchors(self):
        def reply(req,reason='stop'):
            row=json.loads(req['messages'][-1]['content'])[0]
            self.assertEqual(row['anchors'],['may','six weeks'])
            self.assertEqual(row['text'],'We may need six weeks.')
            return {'message':{'content':'["We may need six weeks."]'},'done_reason':reason}
        lines=['We may need six weeks.']
        self.assertEqual(server.anchored(reply,'local',lines),lines)
        with self.assertRaises(ValueError):
            server.anchored(lambda req:reply(req,'length'),'local',lines)
    def test_scores(self):
        with patch.dict(os.environ,{k:'fake' for k in server.KEYS.values()},clear=True):
            for name,obj,expected in [
                ('GPTZero',{'documents':[{'class_probabilities':{'ai':0,'human':.25,'mixed':.75}}]},0),
                ('Pangram',{'fraction_ai':.3,'fraction_human':.5,'fraction_ai_assisted':.2},30),
                ('Sapling',{'score':.74},74)]:
                with patch.object(server,'post',return_value=obj):
                    self.assertEqual(server.detect(name,'Test text')['AI'],expected)
            with patch.object(server,'post',return_value={'score':.9,'truncated':True}):
                with self.assertRaises(ValueError):server.detect('Sapling','abc')
        for n in [-.01,2,True,None,float('nan')]:
            with self.assertRaises(ValueError):server.pct(n)
    def test_http(self):
        with patch.dict(os.environ,{},clear=True),server.ThreadingHTTPServer(('127.0.0.1',0),server.App) as srv:
            threading.Thread(target=srv.serve_forever,daemon=True).start()
            def run(path,method='GET',origin=server.ORIGIN,host=server.HOST):
                conn=http.client.HTTPConnection(*srv.server_address,timeout=4)
                conn.request(method,path,json.dumps({'provider':'GPTZero','text':'example'}),headers={'Origin':origin,'Host':host,'Content-Type':'application/json','X-Draftscope':'1'})
                r=conn.getresponse()
                b=r.read()
                conn.close()
                return r.status,b
            try:
                self.assertEqual(run('/')[0],200)
                self.assertEqual(json.loads(run('/api/status')[1]),{'services':[],'model':False,'twoPass':False})
                self.assertEqual(run('/api/run','POST','https://example.org')[0],403)
                self.assertEqual(run('/api/run','POST',host='example.org')[0],403)
                self.assertEqual(run('/api/run','POST')[0],400)
                self.assertEqual(run('/../server.py')[0],404)
            finally:srv.shutdown()
if __name__=='__main__':unittest.main()
