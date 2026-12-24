# python3 mix.py <voice.mp3> <music.mp3> <out.wav>: voice, ducked game music and a few synthesised effects
import sys,subprocess,wave,numpy as np
R=44100;N=21*R;rng=np.random.default_rng(1)
def rd(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(R),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
v,m=rd(sys.argv[1]),rd(sys.argv[2]);V=np.zeros((N,2))
for a,b,c in[(0,11.95,0),(12.2,18.6,13.8)]:   # the fall gets its own silence: from second, to second, new place
    x=v[int(a*R):int(b*R)].copy();q=int(.02*R);x[:q]*=np.linspace(0,1,q)[:,None];x[-q:]*=np.linspace(1,0,q)[:,None];i=int(c*R);x=x[:N-i];V[i:i+len(x)]+=x
V*=.85/np.abs(V).max()
t=np.arange(N)/R;M=m[:N].copy();M*=.8/np.abs(M).max()
e=np.convolve(np.abs(V).max(1),np.ones(4410)/4410,'same');duck=1-.74*np.clip(np.convolve(e,np.ones(8820)/8820,'same')/.06,0,1)
g=np.interp(t,[0,.05,10.6,10.75,13.7,13.76,20.2,20.95],[0,1,1,0,0,1,1,0]);M*=(duck*g*.6)[:,None]   # music stops for the joke
F=np.zeros(N)
def add(at,x,a):
    i=int(at*R);x=x[:N-i];F[i:i+len(x)]+=x*a
def sw(d,f0,f1,k=4,sh=0):
    s=np.arange(int(d*R))/R;f=f0*(f1/f0)**(s/d);p=2*np.pi*np.cumsum(f)/R;w=np.sin(p)+(.5*np.sin(2*p)+.33*np.sin(3*p) if sh else 0);return w*np.exp(-k*s/d)*np.minimum(1,s/.01)*np.minimum(1,(d-s)/.01)
def noise(d,w,k):
    s=np.arange(int(d*R))/R;x=np.convolve(rng.normal(size=len(s)),np.ones(w)/w**.5,'same');return x*np.exp(-k*s/d)*np.minimum(1,(d-s)/.01)
for i in range(3):add(1.36+i*.07,sw(.18,110,45),.3)      # landing on the table
add(4.85,noise(.45,6,3),.14)                              # drift, after the word
add(6.35,sw(.4,240,800,3,1),.1)                           # butter
add(7.95,sw(.4,260,720,3),.16)                            # jump
add(11.75,sw(1.25,900,110,1.6),.2)                        # the fall
add(13.02,noise(.4,40,6),.35);add(13.02,sw(.3,110,38),.4) # and the floor
add(13.2,noise(.4,18,3),.12)
for i,f in enumerate((523,659,784,1047)):add(16.55+i*.07,sw(.3,f,f,5),.08)
X=np.tanh((V+M+F[:,None])*1.05)
w=wave.open(sys.argv[3],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((np.clip(X,-1,1)*32000).astype('<i2').tobytes());w.close()
