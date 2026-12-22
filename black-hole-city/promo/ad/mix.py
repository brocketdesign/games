# python3 mix.py <voice.mp3> <music.mp3> <out.wav>: voice, ducked game music and a few synthesised effects
import sys,subprocess,wave,numpy as np
R=44100;N=22*R;rng=np.random.default_rng(1)
def rd(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(R),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
v,m=rd(sys.argv[1]),rd(sys.argv[2]);V=np.zeros((N,2));V[:min(N,len(v))]=v[:N];V*=.85/np.abs(V).max()
t=np.arange(N)/R;M=np.zeros((N,2));cut=int(11.72*R);res=int(15.55*R)
M[:cut]=m[:cut];M[res:]=m[:N-res]   # music cuts out for the joke, then restarts on the title
M*=.8/np.abs(M).max()
e=np.convolve(np.abs(V).max(1),np.ones(4410)/4410,'same');duck=1-.62*np.clip(np.convolve(e,np.ones(8820)/8820,'same')/.06,0,1)
g=np.interp(t,[0,.05,11.6,11.72,15.55,15.56,20.9,21.95],[0,1,1,0,0,1,1,0]);M*=(duck*g*.62)[:,None]
F=np.zeros(N)
def add(at,x,a):
    i=int(at*R);x=x[:N-i];F[i:i+len(x)]+=x*a
def sw(d,f0,f1,k=4):
    s=np.arange(int(d*R))/R;f=f0*(f1/f0)**(s/d);return np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-k*s/d)*np.minimum(1,s/.004)*np.minimum(1,(d-s)/.01)
def wh(d):
    x=np.convolve(rng.normal(size=int(d*R)),np.ones(24)/24,'same');return x*np.sin(np.pi*np.linspace(0,1,len(x)))**2*2.5
for a in(.85,.98,1.11,1.24,1.37):add(a,sw(.09,520,900),.16)          # snacks pop in
for a in(5.0,6.2,7.45):add(a,sw(.1,420,840),.2)
for a in(5.7,6.7,8.13):add(a,sw(.24,520,90,3),.45);add(a+.1,sw(.12,190,420),.2)  # gulps
add(11.66,sw(.5,700,60,2.5),.35)                                       # music winds down
s=np.arange(int(3.3*R))/R;add(11.95,np.sin(2*np.pi*46*s)*(1+.5*np.sin(2*np.pi*5*s))*np.minimum(1,s/2.6)*np.minimum(1,(3.3-s)/.05),.3)
add(14.85,sw(.8,260,38,2.4),.75);add(15.02,wh(.5),.4);add(15.55,sw(.6,130,42,4),.6)
add(18.55,sw(.12,520,1040),.2)
X=V+M+F[:,None];X=np.tanh(X*1.05)
w=wave.open(sys.argv[3],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((np.clip(X,-1,1)*32000).astype('<i2').tobytes());w.close()
