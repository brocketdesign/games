# python3 mix.py <voice.mp3> <music.mp3> <out.wav>: voice, ducked game music and a few synthesised effects
import sys,subprocess,wave,numpy as np
R=44100;N=int(23.6*R);rng=np.random.default_rng(1)
def rd(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(R),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
v,m=rd(sys.argv[1]),rd(sys.argv[2]);V=np.zeros((N,2));V[:min(N,len(v))]=v[:N];V*=.85/np.abs(V).max()
t=np.arange(N)/R;M=np.zeros((N,2));cut=int(15.5*R);res=int(18.5*R)
M[:cut]=m[:cut];M[res:]=m[:N-res]   # music cuts out for the joke, then restarts on the title
M*=.8/np.abs(M).max()
e=np.convolve(np.abs(V).max(1),np.ones(4410)/4410,'same');duck=1-.74*np.clip(np.convolve(e,np.ones(8820)/8820,'same')/.06,0,1)
g=np.interp(t,[0,.05,15.3,15.5,18.5,18.51,22.6,23.55],[0,1,1,0,0,1,1,0]);M*=(duck*g*.6)[:,None]
F=np.zeros(N)
def add(at,x,a):
    i=int(at*R);x=x[:N-i];F[i:i+len(x)]+=x*a
def sw(d,f0,f1,k=4,sh=0):
    s=np.arange(int(d*R))/R;f=f0*(f1/f0)**(s/d);p=2*np.pi*np.cumsum(f)/R;w=np.sin(p)+(.5*np.sin(2*p)+.33*np.sin(3*p)+.25*np.sin(4*p) if sh else 0);return w*np.exp(-k*s/d)*np.minimum(1,s/.01)*np.minimum(1,(d-s)/.01)
def noise(d,w,k):
    s=np.arange(int(d*R))/R;x=np.convolve(rng.normal(size=len(s)),np.ones(w)/w**.5,'same');return x*np.exp(-k*s/d)*np.minimum(1,(d-s)/.01)
add(1.8,sw(.14,520,1040),.14)
add(3.1,sw(.45,150,125,1.2,1),.13)                                # moo, in the pause before "The cow is not"
add(5.02,sw(1.2,110,240,.6,1),.05)                                # beam strain
add(6.3,sw(.2,420,170),.1);add(7.36,sw(.36,120,430,3),.4)       # let go, boing
for i,f in enumerate((660,880,1100)):add(8.55+i*.07,sw(.2,f,f,5),.13)   # on board, after "bounce"
add(9.95,noise(.2,12,5),.22);add(9.95,sw(.2,430,400,5,1),.1)     # boot hits
for i,f in enumerate((784,988,1319)):add(12.12+i*.08,sw(.22,f,f,5),.12) # six more seconds
add(15.5,sw(.62,90,330,.3,1),.12)                                # beam overload
add(16.13,noise(.7,4,5),.16);add(16.13,sw(.6,240,40,3,1),.22)     # fuse
add(17.9,noise(.6,60,5),.32);add(17.9,sw(.4,130,38),.5)        # crash
add(18.5,sw(.6,130,42,4),.5);
X=V+M+F[:,None];X=np.tanh(X*1.05)
w=wave.open(sys.argv[3],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((np.clip(X,-1,1)*32000).astype('<i2').tobytes());w.close()
