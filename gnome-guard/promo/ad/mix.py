# python3 mix.py <voice.mp3> <music.mp3> <out.wav>: voice, ducked game music and a few synthesised effects
import sys,subprocess,wave,numpy as np
R=44100;N=int(23.4*R);rng=np.random.default_rng(1)
def rd(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(R),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
v,m=rd(sys.argv[1]),rd(sys.argv[2]);V=np.zeros((N,2))
# the pauses are cut tighter than they were read: from second, to second, new place
for a,b,c in[(0,3.5,.05),(4.36,6.6,3.65),(7.36,8.6,6),(8.82,10.35,7.15),(10.88,12.8,8.75),(12.96,14.1,11),(14.6,16.15,12.1),(16.7,18.25,14.75),(18.6,20.4,16.5),(20.92,22.15,18.9),(22.34,24.95,20.2)]:
    x=v[int(a*R):int(b*R)].copy()*(1.9 if a==18.6 else 1);q=int(.02*R);x[:q]*=np.linspace(0,1,q)[:,None];x[-q:]*=np.linspace(1,0,q)[:,None];i=int(c*R);x=x[:N-i];V[i:i+len(x)]+=x
V*=.85/np.abs(V).max() # the whisper is made louder above
t=np.arange(N)/R;M=np.zeros((N,2));off=int(float(sys.argv[4] if len(sys.argv)>4 else 0)*R);M[:]=m[off:off+N]
M*=.8/np.abs(M).max()
e=np.convolve(np.abs(V).max(1),np.ones(4410)/4410,'same');duck=1-.74*np.clip(np.convolve(e,np.ones(8820)/8820,'same')/.06,0,1)
# silence for ninety years of nothing, the tune starts with the plan, and it stops for the General
g=np.interp(t,[0,3.5,3.62,14.6,14.7,18.62,18.7,22.6,23.35],[0,0,1,1,0,0,1,1,0]);M*=(duck*g*.6)[:,None]
F=np.zeros(N)
def add(at,x,a):
    i=int(at*R);x=x[:N-i];F[i:i+len(x)]+=x*a
def sw(d,f0,f1,k=4,sh=0):
    s=np.arange(int(d*R))/R;f=f0*(f1/f0)**(s/d);p=2*np.pi*np.cumsum(f)/R;w=np.sin(p)+(.5*np.sin(2*p)+.33*np.sin(3*p)+.25*np.sin(4*p) if sh else 0);return w*np.exp(-k*s/d)*np.minimum(1,s/.01)*np.minimum(1,(d-s)/.01)
def noise(d,w,k):
    s=np.arange(int(d*R))/R;x=np.convolve(rng.normal(size=len(s)),np.ones(w)/w**.5,'same');return x*np.exp(-k*s/d)*np.minimum(1,(d-s)/.01)
def thud(at,a=1):add(at,sw(.3,125,36),.55*a);add(at,noise(.16,24,8),.3*a)
def chirp(at,f,a=.06):
    for i in range(3):add(at+i*.11,sw(.07,f,f*1.25,2),a)
chirp(.0,3100,.03);chirp(1.45,3400,.035);chirp(2.9,3000,.03)      # birds, and nothing else
add(3.6,noise(.4,6,5),.12)
for i in range(3):add(4.12+i*.18,sw(.12,330+i*60,800+i*90,3),.14);add(4.12+i*.18,noise(.12,20,8),.16)   # moles pop up
add(7.3,sw(.16,230,520,3,1),.05);thud(7.77,.7);add(7.84,sw(.2,900,480,4,1),.05)
add(10.55,sw(.25,240,560,3,1),.06);thud(10.95,.8)
for i,f in enumerate((523,659,784,1047)):add(11.78+i*.05,sw(.24,f,f,5),.1)
thud(13.5,.4)
s=np.arange(int(1.1*R))/R;add(13.5,(np.sign(np.sin(2*np.pi*88*s))*.5+np.sin(2*np.pi*66*s))*np.minimum(1,s/.05)*np.minimum(1,(1.1-s)/.3),.16)
for i in range(6):add(13.62+i*.12,sw(.16,900-i*50,460,4,1),.045);add(13.62+i*.12,noise(.1,14,9),.16)
for f,at,d in((392,16.14,.1),(523,16.25,.22)):add(at,sw(d,f,f,1.5,1),.07)      # a small trumpet
add(16.3,sw(.22,80,40,2),.35)
thud(18.62,.5)
for i,f in enumerate((392,523,659,784)):add(19.86+i*.06,sw(.3,f,f,5),.09)
thud(22.75,.35)
X=V+M+F[:,None];X=np.tanh(X*1.05)
w=wave.open(sys.argv[3],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((np.clip(X,-1,1)*32000).astype('<i2').tobytes());w.close()
