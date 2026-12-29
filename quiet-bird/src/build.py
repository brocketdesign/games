# Joins the scripts and fonts into src/game.html -> index.html (one file that runs anywhere)
import base64,os
d=os.path.dirname(os.path.abspath(__file__));r=lambda f:open(f'{d}/{f}').read();b=lambda f:base64.b64encode(open(f'{d}/{f}','rb').read()).decode()
s=r('game.html').replace('/*FIGTREE*/',b('figtree.woff2')).replace('/*SHRIKHAND*/',b('shrikhand.woff2'))
for k in('engine','world','sound'):s=s.replace(f'/*{k.upper()}*/',r(k+'.js'))
open(f'{d}/../index.html','w').write(s)
