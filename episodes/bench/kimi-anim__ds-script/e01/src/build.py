import json
import os

B = os.path.dirname(os.path.abspath(__file__))
E = os.path.dirname(B)
R = os.path.abspath(os.path.join(B, '../../../../..'))
css = open(os.path.join(B, 'css.txt'), encoding='utf-8').read().replace('<style>', '').replace('</style>', '')
body = open(os.path.join(B, 'body.txt'), encoding='utf-8').read()
vb = open(os.path.join(R, 'assets/voice-beats.js'), encoding='utf-8').read()
rig = open(os.path.join(R, 'assets/characters/mouse-rig.js'), encoding='utf-8').read()
kit = open(os.path.join(R, 'assets/s01/kit.js'), encoding='utf-8').read()
tl = json.dumps(json.load(open(os.path.join(E, 'timeline.json'), encoding='utf-8')), ensure_ascii=False, separators=(',', ':'))
js_dir = os.path.join(B, 'js')
js = '\n'.join(open(os.path.join(js_dir, f), encoding='utf-8').read() for f in sorted(os.listdir(js_dir)) if f.endswith('.js'))
html = f'''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>S01E01 网中之网 · 群岛版</title><style>{css}</style></head><body>{body}
<script>{vb}</script><script>{rig}</script><script>{kit}</script>
<script>const TIMELINE={tl};</script><script>{js}</script></body></html>'''
out = os.path.join(E, 'index.html')
open(out, 'w', encoding='utf-8').write(html)
print('wrote', out)
