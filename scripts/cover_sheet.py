"""Contact sheets of a season's landscape covers (16:9 and 4:3), 4 per row, for the final/ folder.

Usage: python cover_sheet.py   (edit F / L below for another season)
"""
import subprocess
F='/private/tmp/ats-render/out/final'
L='guide e01 e02 e03 e04 e05 e06 e07 e08 sp recap'.split()
for r,W,name in (('169',640,'封面总览-横版16x9.png'),('43',480,'封面总览-横版4x3.png')):
    H=W*1080//(1920 if r=='169' else 1440);G=20;cols=4
    inputs=[];[inputs.extend(['-i',f'{F}/s01-{e}-cover-{r}.png']) for e in L]
    fc=''.join(f'[{k}]scale={W}:{H},drawbox=0:0:iw:ih:color=0xd9cbb3:t=3,pad={W+G}:{H+G}:{G//2}:{G//2}:color=0xf1e6d2[v{k}];' for k in range(11))
    fc+=f'color=s={W+G}x{H+G}:c=0xf1e6d2:d=1,format=rgb24[e];'
    fc+='[v0][v1][v2][v3]hstack=4[r0];[v4][v5][v6][v7]hstack=4[r1];[v8][v9][v10][e]hstack=4[r2];[r0][r1][r2]vstack=3,pad=iw+20:ih+20:10:10:color=0xf1e6d2[o]'
    subprocess.run(['ffmpeg','-v','error','-y',*inputs,'-filter_complex',fc,'-map','[o]','-frames:v','1',f'{F}/{name}'],check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'{F}/{name}','-vf','scale=1600:-1',f'/tmp/chk{r}.png'],check=True)
