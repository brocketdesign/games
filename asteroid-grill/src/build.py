# Inlines src/assets.js (and the music, once there is a track) into src/game.html -> index.html
import base64,glob,os
d=os.path.dirname(os.path.abspath(__file__));r=lambda f:open(f'{d}/{f}').read()
m=glob.glob(f'{d}/../music/*.mp3');song='ASSETS.music="'+base64.b64encode(open(m[0],'rb').read()).decode()+'";' if m else ''
open(f'{d}/../index.html','w').write(r('game.html').replace('/*ASSETS*/',r('assets.js')+song))
