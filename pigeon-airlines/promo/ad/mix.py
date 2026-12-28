# python3 mix.py <voice.mp3> <music.mp3> <out.wav>: voice, ducked game music and a few synthesised effects
import sys,subprocess,wave,numpy as np
R=44100;N=int(24.6*R);rng=np.random.default_rng(1)
def rd(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(R),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
v,m=rd(sys.argv[1]),rd(sys.argv[2]);V=np.zeros((N,2))
# the pauses are cut to fit the pictures: from second, to second, new place
for a,b,c in[(0,3.76,.1),(4.14,5.52,3.95),(6.66,9.36,6.05),(10.4,13.33,9.85),(14.7,17.42,13.5),(18.88,20.06,18.05),(21.46,24.45,19.95)]:
    x=v[int(a*R):int(b*R)].copy();q=int(.02*R);x[:q]*=np.linspace(0,1,q)[:,None];x[-q:]*=np.linspace(1,0,q)[:,None];i=int(c*R);x=x[:N-i];V[i:i+len(x)]+=x
V*=.85/np.abs(V).max()
t=np.arange(N)/R;M=m[int(.05*R):int(.05*R)+N].copy();M*=.8/np.abs(M).max()
e=np.convolve(np.abs(V).max(1),np.ones(4410)/4410,'same');duck=1-.68*np.clip(np.convolve(e,np.ones(8820)/8820,'same')/.06,0,1)
# the lift music plays on until the mountain, and comes back for the name
g=np.interp(t,[0,.4,17.5,17.58,19.7,19.8,23.7,24.5],[0,1,1,0,0,1,1,0]);M*=(duck*g*.62)[:,None]
F=np.zeros(N)
def add(at,x,a):
    i=int(at*R);x=x[:N-i];F[i:i+len(x)]+=x*a
def sw(d,f0,f1,k=4,sh=0):
    s=np.arange(int(d*R))/R;f=f0*(f1/f0)**(s/d);p=2*np.pi*np.cumsum(f)/R;w=np.sin(p)+(.5*np.sin(2*p)+.33*np.sin(3*p)+.25*np.sin(4*p) if sh else 0);return w*np.exp(-k*s/d)*np.minimum(1,s/.01)*np.minimum(1,(d-s)/.01)
def noise(d,w,k):
    s=np.arange(int(d*R))/R;x=np.convolve(rng.normal(size=len(s)),np.ones(w)/w**.5,'same');return x*np.exp(-k*s/d)*np.minimum(1,(d-s)/.01)
def thud(at,a=1):add(at,sw(.3,125,36),.55*a);add(at,noise(.16,24,8),.3*a)
def bag(at,n):f=560*1.0595**[0,2,4,7,9][n];add(at,sw(.1,f,f,3,1),.05);add(at+.07,sw(.2,f*1.5,f*1.5,4),.08)
add(5.52,sw(.5,880,880,3),.09);add(5.72,sw(.5,698,698,3),.09)              # ding, dong
for a in(6.3,10.1):add(a,sw(.16,240,520,3),.1)
thud(7.3,.75);thud(11.1,1)
for n,a in enumerate((7.42,7.73,8.05,8.62,9.15)):bag(a,n)
for n,a in enumerate((11.43,11.77,12.05,12.32,12.67)):bag(a,n)
for a in(13.6,14.4,15.2):add(a,sw(.28,240,640,2,1),.055)                    # boing
for i in range(5):add(17.57+i*.045,noise(.07,4+i*4,3),.3)                   # cardboard
thud(17.57,1.4);add(17.6,sw(.4,90,34,3),.5)
add(19.35,sw(.4,480,160,2),.09)                                             # somebody got off
thud(19.75,.4)
for i,f in enumerate((392,523,659,784)):add(19.8+i*.05,sw(.24,f,f,5),.06)
thud(20.95,.35)
X=np.tanh((V+M+F[:,None])*1.05)
w=wave.open(sys.argv[3],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((np.clip(X,-1,1)*32000).astype('<i2').tobytes());w.close()
