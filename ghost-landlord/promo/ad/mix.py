# python3 mix.py <voice.mp3> <music.mp3> <out.wav>: voice, ducked game music and a few synthesised effects
import sys,subprocess,wave,numpy as np
R=44100;D=23.6;N=int(D*R);rng=np.random.default_rng(1)
def rd(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(R),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
v,m=rd(sys.argv[1]),rd(sys.argv[2]);V=np.zeros((N,2))
# the pauses are cut to fit the pictures: from second, to second, new place, loudness (the whisper has to be heard on a phone)
for a,b,c,l in[(.05,2.42,.15,1),(3.2,4.78,2.62,1),(5.88,6.66,4.5,0),(7.22,7.9,5.55,0),(8.34,9.0,6.5,0),(10.06,11.12,7.44,1),(12.14,13.02,9.2,1),(13.96,15.74,10.3,1),(16.44,17.26,12.4,1),(17.68,18.5,13.6,1),(19.48,21.6,14.85,1),(22.54,23.72,18.15,1),(24.22,27.15,19.6,1)]:
    x=v[int(a*R):int(b*R)].copy();q=int(.02*R);x[:q]*=np.linspace(0,1,q)[:,None];x[-q:]*=np.linspace(1,0,q)[:,None];x*=min(5,(.12 if l else .10)/np.sqrt((x**2).mean()));i=int(c*R);x=x[:N-i];V[i:i+len(x)]+=x
V=np.tanh(V*1.5)*.8
o=int((31*240/117-4.3)*R) # the full band comes in on the first haunting
t=np.arange(N)/R;M=m[o:o+N].copy();M*=.8/np.abs(M).max()
e=np.convolve(np.abs(V).max(1),np.ones(4410)/4410,'same');duck=1-.64*np.clip(np.convolve(e,np.ones(8820)/8820,'same')/.06,0,1)
# the music stops while the ghost is caught and comes back for the name
g=np.interp(t,[0,.3,4.2,4.35,7.95,8.05,8.5,8.6,16.96,17.02,18.05,18.12,22.7,23.5],[0,1.5,1.5,1,1,.15,.15,1,1,0,0,1,1,0]);M*=(duck*g*.62)[:,None]
F=np.zeros(N)
def add(at,x,a):
    i=int(at*R);x=x[:N-i];F[i:i+len(x)]+=x*a
def sw(d,f0,f1,k=4,sh=0,wob=0):
    s=np.arange(int(d*R))/R;f=f0*(f1/f0)**(s/d)*(1+wob*np.sin(2*np.pi*9*s));p=2*np.pi*np.cumsum(f)/R;w=np.sin(p)+(.5*np.sin(2*p)+.33*np.sin(3*p)+.25*np.sin(4*p) if sh else 0);return w*np.exp(-k*s/d)*np.minimum(1,s/.01)*np.minimum(1,(d-s)/.01)
def noise(d,w,k):
    s=np.arange(int(d*R))/R;x=np.convolve(rng.normal(size=len(s)),np.ones(w)/w**.5,'same');return x*np.exp(-k*s/d)*np.minimum(1,(d-s)/.01)
def thud(at,a=1):add(at,sw(.35,115,34),.55*a);add(at,noise(.18,30,8),.28*a)
def rattle(a,b,l=1):
    x=a
    while x<b:
        u=(x-a)/(b-a);add(x,noise(.05,14,5),(.07+.11*u)*l);add(x,sw(.05,90+130*u,70+90*u,3,1),(.05+.06*u)*l);x+=.16-.09*u
def boo(at,a=1):thud(at,a);add(at,sw(.55,150,95,3,1,.05),.13*a);add(at,sw(.5,226,140,3,1,.05),.08*a);add(at,noise(.3,9,5),.12*a)
def scream(at,f,a=1):add(at,sw(.45,f*1.5,f,2,1,.05),.10*a)
def coin(at,p=1):add(at,sw(.1,1319*p,1319*p,3),.09);add(at+.05,sw(.2,1976*p,1976*p,4),.08)
add(2.35,noise(.5,40,2)[::-1].copy(),.16);thud(4.28,.35)
rattle(5.45,8.05);boo(8.1,1.0);scream(8.52,360,.9)
for i in range(6):coin(8.72+i*.08,1+i*.12)
for i in range(4):coin(9.15+i*.07,1.5+i*.12)
rattle(10.32,10.68,.7);boo(10.7,.45);rattle(12.32,13.18,1.1);boo(13.24,1.1);scream(13.26,470)
for i,f in enumerate((330,294,247,196)):add(14.38+i*.09,sw(.16,f,f*.95,2,1),.05)
rattle(15.1,16.9,.6);add(16.98,sw(.9,300,900,1,1,.06),.05);add(17.0,noise(1.0,7,1.2),.17)
for i,f in enumerate((392,494,587,784)):add(18.12+i*.05,sw(.3,f,f,5),.06)
thud(18.2,.35);thud(18.45,.35);coin(19.45);coin(19.8,1.25)
X=np.tanh((V+M+F[:,None])*1.05)
w=wave.open(sys.argv[3],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((np.clip(X,-1,1)*32000).astype('<i2').tobytes());w.close()
