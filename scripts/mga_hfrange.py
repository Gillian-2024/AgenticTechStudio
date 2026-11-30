import io, requests, pyarrow.parquet as pq
BASE="https://huggingface.co/datasets/ByteDance-Seed/mga-fineweb-edu/resolve/main/"
S=requests.Session()
class RF(io.RawIOBase):
    def __init__(s,url):
        s.url=S.head(url,allow_redirects=True).url; s.pos=0
        s.size=int(S.head(s.url).headers['Content-Length']); s.nbytes=0
    def seekable(s): return True
    def readable(s): return True
    def tell(s): return s.pos
    def seek(s,o,w=0):
        s.pos={0:o,1:s.pos+o,2:s.size+o}[w]; return s.pos
    def read(s,n=-1):
        if n<0: n=s.size-s.pos
        if n==0 or s.pos>=s.size: return b""
        e=min(s.pos+n,s.size)-1
        for _ in range(5):
            try:
                r=S.get(s.url,headers={"Range":f"bytes={s.pos}-{e}"},timeout=120); r.raise_for_status(); d=r.content; break
            except Exception as ex: err=ex
        else: raise err
        s.pos+=len(d); s.nbytes+=len(d); return d
def open_shard(i):
    import json
    # shard list: save https://huggingface.co/api/datasets/ByteDance-Seed/mga-fineweb-edu/tree/main/data
    # to $MGA_TREE (default /tmp/tree.json)
    import os
    names=[x['path'] for x in json.load(open(os.environ.get('MGA_TREE','/tmp/tree.json')))]
    f=RF(BASE+names[i]); return f, pq.ParquetFile(f)
