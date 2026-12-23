# python3 mix.py <voice.mp3> <music.mp3> <out.wav>: voice, ducked game music and a few synthesised effects
import sys,subprocess,wave,numpy as np
R=44100;N=int(23.6*R);rng=np.random.default_rng(1)
def rd(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(R),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
v,m=rd(sys.argv[1]),rd(sys.argv[2]);V=np.zeros((N,2));
# the pauses are cut tighter than they were read: from second, to second, new place
for a,b,c in[(0,5.2,0),(5.9,9.75,5.05),(10.7,11.95,8.85),(11.98,13.15,10),(13.2,14.62,11.2),(14.9,15.8,12.9),(16.42,17.5,13.92),(17.58,19.35,14.62),(20.55,21.75,19.02),(21.86,24.43,20.3)]:
    x=v[int(a*R):int(b*R)].copy();q=int(.02*R);x[:q]*=np.linspace(0,1,q)[:,None];x[-q:]*=np.linspace(1,0,q)[:,None];i=int(c*R);x=x[:N-i]*(2.6 if c==14.62 else 1);V[i:i+len(x)]+=x
V*=.85/np.abs(V).max()
t=np.arange(N)/R;M=np.zeros((N,2));cut=int(12.1*R);res=int(13.9*R)
M[:cut]=m[:cut];M[res:]=m[res:N]   # music cuts out for the joke
M*=.8/np.abs(M).max()
e=np.convolve(np.abs(V).max(1),np.ones(4410)/4410,'same');duck=1-.74*np.clip(np.convolve(e,np.ones(8820)/8820,'same')/.06,0,1)
g=np.interp(t,[0,.05,11.95,12.06,13.85,13.9,22.8,23.55],[0,1,1,0,0,1,1,0]);M*=(duck*g*.6)[:,None]
F=np.zeros(N)
def add(at,x,a):
    i=int(at*R);x=x[:N-i];F[i:i+len(x)]+=x*a
def sw(d,f0,f1,k=4,sh=0):
    s=np.arange(int(d*R))/R;f=f0*(f1/f0)**(s/d);p=2*np.pi*np.cumsum(f)/R;w=np.sin(p)+(.5*np.sin(2*p)+.33*np.sin(3*p)+.25*np.sin(4*p) if sh else 0);return w*np.exp(-k*s/d)*np.minimum(1,s/.01)*np.minimum(1,(d-s)/.01)
def noise(d,w,k):
    s=np.arange(int(d*R))/R;x=np.convolve(rng.normal(size=len(s)),np.ones(w)/w**.5,'same');return x*np.exp(-k*s/d)*np.minimum(1,(d-s)/.01)
add(0,noise(1.1,30,2.2),.2);add(0,sw(1,60,150,2,1),.1)            # rocket
for i,f in enumerate((523,659,784,1047,1319)):add(7.62+i*.07,sw(.3,f,f,5),.13)   # bingo, after the word
add(7.65,noise(1,18,2.5),.12)
for i in range(3):add(9.88+i*.1,sw(.1,360,300,3,1),.09)            # pigeon
add(10.98,noise(.35,4,7),.2)                                     # storm
add(12.42,sw(.42,900,220,1.5),.16)                                 # pants land
add(16.02,sw(.36,120,430,3),.35)                                 # boing, off Doris
add(17.62,noise(.7,60,5),.34);add(17.62,sw(.5,130,36),.5)        # through the roof
for i,f in enumerate((523,659,784,1047)):add(18.12+i*.08,sw(.3,f,f,5),.12)
add(18.9,sw(.5,130,42,4),.4)
X=V+M+F[:,None];X=np.tanh(X*1.05)
w=wave.open(sys.argv[3],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((np.clip(X,-1,1)*32000).astype('<i2').tobytes());w.close()
