# python3 mix.py <voice.mp3> <music.mp3> <out.wav>: voice, ducked game music and a few synthesised effects
import sys,subprocess,wave,numpy as np
R=44100;N=int(24.5*R);rng=np.random.default_rng(1)
def rd(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(R),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
v,m=rd(sys.argv[1]),rd(sys.argv[2]);V=np.zeros((N,2));V[:min(N,len(v))]=v[:N];V*=.85/np.abs(V).max()
t=np.arange(N)/R;M=np.zeros((N,2));cut=int(13.2*R);res=int(16.2*R)
M[:cut]=m[:cut];M[res:]=m[:N-res]   # music cuts out for the joke, then restarts on the title
M*=.8/np.abs(M).max()
e=np.convolve(np.abs(V).max(1),np.ones(4410)/4410,'same');duck=1-.72*np.clip(np.convolve(e,np.ones(8820)/8820,'same')/.06,0,1)
g=np.interp(t,[0,.05,13.05,13.2,16.2,16.21,23.2,24.45],[0,1,1,0,0,1,1,0]);M*=(duck*g*.62)[:,None]
F=np.zeros(N)
def add(at,x,a):
    i=int(at*R);x=x[:N-i];F[i:i+len(x)]+=x*a
def sw(d,f0,f1,k=4):
    s=np.arange(int(d*R))/R;f=f0*(f1/f0)**(s/d);return np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-k*s/d)*np.minimum(1,s/.004)*np.minimum(1,(d-s)/.01)
def noise(d,w,k):
    s=np.arange(int(d*R))/R;x=np.convolve(rng.normal(size=len(s)),np.ones(w)/w**.5,'same');return x*np.exp(-k*s/d)*np.minimum(1,(d-s)/.01)
for i in range(4):add(1.1+i*.13,sw(.09,520,900),.14)              # aliens pop in
add(3.96,sw(.1,420,840),.2)
for a in(5.0,5.2,5.4):add(a,sw(.13,1500,260,3),.12)               # blaster
add(5.74,noise(.6,3,3),.07)                                      # sizzle
for i,f in enumerate((1320,1760,2093)):add(6.55+i*.08,sw(.22,f,f,5),.13)   # coins
for i in range(4):add(7.55+i*.09,sw(.08,300+i*90,600+i*120),.15)
add(8.7,sw(.14,700,1150),.15);add(8.85,sw(.22,1150,640),.07)     # meow
for a,k in((11.05,.55),(12.4,1)):add(a,noise(.7,60,5),.3*k);add(a,sw(.4,150,38),.5*k)       # explosions
add(13.1,sw(.5,700,60,2.5),.35)                                  # music winds down
for i in range(3):add(15.25+i*.13,sw(.12,900-i*170,700-i*170),.12)         # sad little coins
add(16.2,sw(.6,130,42,4),.6)
s=np.arange(int(1.5*R))/R;add(18.8,np.sin(2*np.pi*(60*s+22*s*s))*np.sin(np.pi*s/1.5)**2,.22)  # mothership
add(20.95,sw(.12,520,1040),.2)
X=V+M+F[:,None];X=np.tanh(X*1.05)
w=wave.open(sys.argv[3],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((np.clip(X,-1,1)*32000).astype('<i2').tobytes());w.close()
