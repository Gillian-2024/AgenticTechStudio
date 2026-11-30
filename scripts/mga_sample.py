import os, sys, json, time, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from filter_mga_stories import STORY_GENRE, BEGINNER_AUDIENCE, topics_of
from mga_hfrange import open_shard
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
N=int(sys.argv[1]); shards=[round(k*1000/N) for k in range(N)]
def work(k):
    i=shards[k]; rgi=k%30; t=time.time()
    f,p=open_shard(i); tb=p.read_row_group(rgi,columns=['content_split','meta'])
    st=Counter(); picks=[]
    for row in tb.to_pylist():
        st['rows']+=1; m=row['meta'] or {}; g=m.get('genre') or ''; a=m.get('audience') or ''
        if not STORY_GENRE.search(g): continue
        st['story']+=1
        if not BEGINNER_AUDIENCE.search(a): continue
        st['story_beginner']+=1
        text=row['content_split'] or ''; tp=topics_of(g,text)
        if not tp: continue
        st['picked']+=1
        try: url=json.loads(m.get('meta_extra') or '{}').get('url')
        except Exception: url=None
        picks.append(dict(shard=i,row_group=rgi,docid=m.get('docid'),topics=tp,genre=g,audience=a,url=url,text=text[:1500],raw_text=(m.get('raw_text') or '')[:500]))
    st['bytes']=f.nbytes; print(i,rgi,dict(st),round(time.time()-t),flush=True); return st,picks
tot=Counter(); tc=Counter(); t0=time.time()
with ThreadPoolExecutor(8) as ex, open('/tmp/mga-picks-all.jsonl','w') as out:
    for st,pk in ex.map(work,range(N)):
        tot+=st
        for p in pk: tc.update(p['topics']); out.write(json.dumps(p,ensure_ascii=False)+'\n')
print(json.dumps({'shards':shards,'stats':tot,'topics':tc,'sec':round(time.time()-t0)},ensure_ascii=False))
