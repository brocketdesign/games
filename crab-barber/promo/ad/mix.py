# python3 mix.py <voice.mp3> <music.mp3> <out.wav>: voice, ducked game music and a few synthesised effects
import sys,subprocess,wave,numpy as np
R=44100;D=24.2;N=int(D*R);rng=np.random.default_rng(1)
def rd(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(R),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
v,m=rd(sys.argv[1]),rd(sys.argv[2]);V=np.zeros((N,2))
# the pauses are cut to fit the pictures: from second, to second, new place
for a,b,c in[(.18,2.85,.2),(4.05,5.3,2.8),(5.38,8.35,4.3),(8.85,10.2,7.6),(10.92,12.2,10.15),(13.05,15.35,12.4),(16.6,18.1,15.55),(19.05,23.5,17.45)]:
    x=v[int(a*R):int(b*R)].copy();q=int(.02*R);x[:q]*=np.linspace(0,1,q)[:,None];x[-q:]*=np.linspace(1,0,q)[:,None];i=int(c*R);x=x[:N-i];V[i:i+len(x)]+=x
V*=.85/np.abs(V).max();w=int(1.5*R);a=int(15.5*R);V[a:a+w]*=min(2.4,.6/max(1e-6,np.abs(V[a:a+w]).max())) # the whisper has to be heard on a phone
t=np.arange(N)/R;M=m[int(.05*R):int(.05*R)+N].copy();M*=.8/np.abs(M).max()
e=np.convolve(np.abs(V).max(1),np.ones(4410)/4410,'same');duck=1-.66*np.clip(np.convolve(e,np.ones(8820)/8820,'same')/.06,0,1)
# the music stops for the sneeze and when the inspector sees the claws, and comes back for the name
g=np.interp(t,[0,.3,8.98,9.03,9.75,9.9,14.7,14.76,17.2,17.28,23.4,24.1],[0,1,1,.05,.05,1,1,0,0,1,1,0]);M*=(duck*g*.6)[:,None]
F=np.zeros(N)
def add(at,x,a):
    i=int(at*R);x=x[:N-i];F[i:i+len(x)]+=x*a
def sw(d,f0,f1,k=4,sh=0):
    s=np.arange(int(d*R))/R;f=f0*(f1/f0)**(s/d);p=2*np.pi*np.cumsum(f)/R;w=np.sin(p)+(.5*np.sin(2*p)+.33*np.sin(3*p)+.25*np.sin(4*p) if sh else 0);return w*np.exp(-k*s/d)*np.minimum(1,s/.01)*np.minimum(1,(d-s)/.01)
def noise(d,w,k):
    s=np.arange(int(d*R))/R;x=np.convolve(rng.normal(size=len(s)),np.ones(w)/w**.5,'same');return x*np.exp(-k*s/d)*np.minimum(1,(d-s)/.01)
def snip(at,a=1):
    hp=np.diff(noise(.04,2,4),prepend=0);add(at,hp,.13*a);add(at,sw(.03,2300,3200,3),.05*a);add(at+.055,hp[::-1].copy(),.10*a)
def thud(at,a=1):add(at,sw(.3,125,36),.55*a);add(at,noise(.16,24,8),.3*a)
for a in(1.0,1.2,2.62):snip(a,1.2)
add(3.05,sw(.45,430,300,3,1),.0);thud(4.2,.3)
for i in range(17):snip(4.45+i*.125,.55)
for i,f in enumerate((784,988,1319)):add(7.0+i*.1,sw(.3,f,f,4),.09)
for i in range(6):snip(7.55+i*.13,.4)
add(9.03,noise(.5,5,4),.42);add(9.03,sw(.35,420,170,3,1),.12);thud(9.05,.9)
s=np.arange(int(1.9*R))/R;add(10.35,np.sin(2*np.pi*(170*s+75*s*s))*np.minimum(1,s/.2)*np.minimum(1,(1.9-s)/.2)*(1+.5*np.sin(2*np.pi*9*s)),.045)
for i in range(6):snip(13.2+i*.16,.35)
thud(14.76,1.1);add(14.78,sw(.13,1900,2050,1,1),.07);add(14.95,sw(.13,1900,2050,1,1),.07)
for i,f in enumerate((523,659,784,1047)):add(17.25+i*.05,sw(.24,f,f,5),.05)
thud(17.5,.3);thud(17.75,.3);add(18.85,sw(.9,1568,1568,5),.08)
X=np.tanh((V+M+F[:,None])*1.05)
w=wave.open(sys.argv[3],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((np.clip(X,-1,1)*32000).astype('<i2').tobytes());w.close()
