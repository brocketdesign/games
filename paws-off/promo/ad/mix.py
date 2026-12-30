# python3 mix.py <voice.mp3> <folder with music.f32 and fx.f32> <out.wav>: voice, with the game's music and effects lowered under it
import sys,json,subprocess,wave,numpy as np
R=44100;C=json.loads(subprocess.check_output(['node','-p',"JSON.stringify(require('./cuts.js'))"],cwd=__file__.rsplit('/',1)[0] if '/' in __file__ else '.'));N=int(C['LAST']*R)
v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-f','f32le','-ac','2','-ar',str(R),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
def rd(n):x=np.fromfile(f'{sys.argv[2]}/{n}.f32',np.float32).reshape(-1,2).astype(float)[:N];return np.pad(x,((0,N-len(x)),(0,0)))
V=np.zeros((N,2))
for a,b,c in C['VOICE']:
    x=v[int(a*R):int(b*R)].copy();q=int(.02*R);x[:q]*=np.linspace(0,1,q)[:,None];x[-q:]*=np.linspace(1,0,q)[:,None]
    if 18<a<21:x*=1.5  # the whisper
    i=int(c*R);x=x[:N-i];V[i:i+len(x)]+=x
V*=.85/np.abs(V).max();M,F=rd('music'),rd('fx');M*=.6/np.abs(M).max();F*=.6/np.abs(F).max();t=np.arange(N)/R
e=np.convolve(np.abs(V).max(1),np.ones(4410)/4410,'same');d=np.clip(np.convolve(e,np.ones(8820)/8820,'same')/.06,0,1)
# the music stops while the coffee goes over the edge
g=np.interp(t,[0,.2,20.9,21.05,23.7,23.75,35.3,36.1],[0,1,1,0,0,1,1,0])
X=np.tanh((V+M*((1-.62*d)*g*.7)[:,None]+F*(1-.5*d)[:,None]*np.interp(t,[35.7,36.15],[1,0])[:,None])*1.05)
w=wave.open(sys.argv[3],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((np.clip(X,-1,1)*32000).astype('<i2').tobytes());w.close()
