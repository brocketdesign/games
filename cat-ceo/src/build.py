# Inlines src/assets.js into src/game.html -> index.html (one file that runs anywhere)
import base64,os
d=os.path.dirname(os.path.abspath(__file__));r=lambda f:open(f'{d}/{f}').read()
open(f'{d}/../index.html','w').write(r('game.html').replace('/*ASSETS*/',r('assets.js')+'ASSETS.music="'+base64.b64encode(open(f'{d}/../music/which-brand-of-mustard.mp3','rb').read()).decode()+'";'))
