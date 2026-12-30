# Inlines the art and the fonts into src/game.html -> index.html (one file that runs anywhere)
import base64,os
d=os.path.dirname(os.path.abspath(__file__));r=lambda f:open(f'{d}/{f}').read();b=lambda f:base64.b64encode(open(f'{d}/{f}','rb').read()).decode()
open(f'{d}/../index.html','w').write(r('game.html').replace('/*FIGTREE*/',b('figtree.woff2')).replace('/*BAGEL*/',b('bagel.woff2')).replace('/*ASSETS*/',r('assets.js')))
