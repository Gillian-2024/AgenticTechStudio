import glob
import json
import os

B = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(B, '../../../../..'))
E = os.path.dirname(B)
os.chdir(ROOT)
read = lambda p: open(p, encoding='utf-8').read()
css = read(B + '/css.txt').replace('<style>', '').replace('</style>', '')
body = read(B + '/body.txt')
vb = read('assets/voice-beats.js')
rig = read('assets/characters/mouse-rig.js')
kit = read('assets/s01/kit.js')
tl = json.dumps(json.load(open(E + '/timeline.json', encoding='utf-8')), ensure_ascii=False, separators=(',', ':'))
js = '\n'.join(read(p) for p in sorted(glob.glob(B + '/js/*.js')))
html = f'''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>S01E01 网中之网 竖屏 bench</title>
<style>{css}</style></head><body>{body}
<script>{vb}</script><script>{rig}</script><script>{kit}</script>
<script>const TIMELINE={tl};</script><script>{js}</script></body></html>'''
open(E + '/index.html', 'w', encoding='utf-8').write(html)
print('wrote', E + '/index.html', 'modules', len(glob.glob(B + '/js/*.js')))
