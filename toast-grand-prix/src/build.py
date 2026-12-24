# Joins engine.js, models.js, the font and the music into src/game.html -> index.html (one file that runs anywhere)
import base64,glob,os
d=os.path.dirname(os.path.abspath(__file__));r=lambda f:open(f'{d}/{f}').read();b=lambda f:base64.b64encode(open(f,'rb').read()).decode()
track=glob.glob(f'{d}/../music/*.mp3')
s=r('game.html').replace('/*FONT*/',b(f'{d}/LilitaOne.ttf')).replace('/*ENGINE*/',r('engine.js')).replace('/*MODELS*/',r('models.js')).replace('/*MUSIC*/',b(track[0]) if track else '')
open(f'{d}/../index.html','w').write(s)
