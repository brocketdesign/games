# python3 mix.py <voice.mp3> <music.mp3> <out.wav>: voice, ducked game music and a few synthesised effects
import sys,subprocess,wave,numpy as np
R=44100;N=int(22.2*R);rng=np.random.default_rng(1)
def rd(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(R),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
v,m=rd(sys.argv[1]),rd(sys.argv[2]);V=np.zeros((N,2));
# the pauses are cut tighter than they were read: from second, to second, new place
for a,b,c in[(0,2.42,.1),(3.36,5.5,2.55),(6.46,8.86,4.6),(9.82,11.16,7.25),(11.19,12.38,8.5),(12.47,13.62,9.7),(14.43,15.7,11.25),(16.69,17.8,13.3),(18.74,19.8,16.9),(20.62,23.4,18.4)]:
    x=v[int(a*R):int(b*R)].copy();q=int(.02*R);x[:q]*=np.linspace(0,1,q)[:,None];x[-q:]*=np.linspace(1,0,q)[:,None];i=int(c*R);x=x[:N-i];V[i:i+len(x)]+=x
V*=.85/np.abs(V).max()
t=np.arange(N)/R;M=np.zeros((N,2));cut=int(10.98*R);res=int(14.45*R)
M[:cut]=m[:cut];M[res:]=m[res:N]   # music cuts out for the joke
M*=.8/np.abs(M).max()
e=np.convolve(np.abs(V).max(1),np.ones(4410)/4410,'same');duck=1-.74*np.clip(np.convolve(e,np.ones(8820)/8820,'same')/.06,0,1)
g=np.interp(t,[0,.05,10.86,10.95,14.42,14.5,21.4,22.15],[0,1,1,0,0,1,1,0]);M*=(duck*g*.6)[:,None]
F=np.zeros(N)
def add(at,x,a):
    i=int(at*R);x=x[:N-i];F[i:i+len(x)]+=x*a
def sw(d,f0,f1,k=4,sh=0):
    s=np.arange(int(d*R))/R;f=f0*(f1/f0)**(s/d);p=2*np.pi*np.cumsum(f)/R;w=np.sin(p)+(.5*np.sin(2*p)+.33*np.sin(3*p)+.25*np.sin(4*p) if sh else 0);return w*np.exp(-k*s/d)*np.minimum(1,s/.01)*np.minimum(1,(d-s)/.01)
def noise(d,w,k):
    s=np.arange(int(d*R))/R;x=np.convolve(rng.normal(size=len(s)),np.ones(w)/w**.5,'same');return x*np.exp(-k*s/d)*np.minimum(1,(d-s)/.01)
def honk(at,a,d=.5,f=230):
    for m,q in((1,.7),(1.51,.4)):
        s=np.arange(int(d*R))/R;p=2*np.pi*f*m*(s-.12*s*s)+.5*np.sin(2*np.pi*9*s);x=sum(np.sin(k*p)/k*np.exp(-((k*f*m-900)/900)**2) for k in range(1,14));add(at,x*np.minimum(1,s/.02)*np.minimum(1,(d-s)/.12),a*q)
add(2.72,noise(1.2,60,2.2),.3);add(2.72,sw(1.2,36,70,1.2),.4)      # something rises
honk(4.12,.34,.36)
add(6.1,noise(.3,8,6),.2);add(6.12,sw(.2,120,420,4),.2)            # launch
add(6.19,sw(.35,130,38),.6);add(6.19,noise(.25,14,9),.3)
for i,f in enumerate((523,659,784,1047)):add(6.92+i*.05,sw(.24,f,f,5),.11)   # strike, after the word
add(8.23,sw(.16,520,240,5,1),.16)                                  # broom lands
add(9.6,noise(.25,30,7),.2)
for i in range(3):add(12.42+i*.1,noise(.07,10,14),.3)              # munch
honk(14.38,.5,.55,170);add(14.38,sw(.9,60,30,2),.4)               # phase two
add(15.38,sw(.35,130,38),.5);honk(15.55,.42,.4)
for i,f in enumerate((392,523,659,784)):add(17.9+i*.07,sw(.3,f,f,5),.1)
honk(21.45,.42,.5)
X=V+M+F[:,None];X=np.tanh(X*1.05)
w=wave.open(sys.argv[3],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((np.clip(X,-1,1)*32000).astype('<i2').tobytes());w.close()
