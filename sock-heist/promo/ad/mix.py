# python3 mix.py <voice.mp3> <music.mp3> <out.wav>: voice, ducked game music and a few synthesised effects
import sys,subprocess,wave,numpy as np
R=44100;N=int(24.8*R);rng=np.random.default_rng(1)
def rd(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(R),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
v,m=rd(sys.argv[1]),rd(sys.argv[2]);V=np.zeros((N,2))
# the pauses are cut to fit the pictures: from second, to second, new place
for a,b,c in[(.13,1.85,.35),(2.36,4.6,2.2),(5.5,8.15,4.75),(8.98,10.33,7.75),(10.37,11.55,9.7),(12.55,13.6,11.6),(13.87,14.85,13.1),(15.87,17.3,14.75),(17.95,19.6,16.5),(20.45,21.46,19.35),(21.47,24.9,20.45)]:
    x=v[int(a*R):int(b*R)].copy();q=int(.02*R);x[:q]*=np.linspace(0,1,q)[:,None];x[-q:]*=np.linspace(1,0,q)[:,None];i=int(c*R);x=x[:N-i];V[i:i+len(x)]+=x
V*=.85/np.abs(V).max()
t=np.arange(N)/R;M=m[int(.05*R):int(.05*R)+N].copy();M*=.8/np.abs(M).max()
e=np.convolve(np.abs(V).max(1),np.ones(4410)/4410,'same');duck=1-.68*np.clip(np.convolve(e,np.ones(8820)/8820,'same')/.06,0,1)
# the music goes under a blanket when the socks lie down, stops when the man counts them, and comes back for the name
lo=np.zeros_like(M);K=np.exp(-2*np.pi*600/R)
from numpy.fft import rfft,irfft
f=np.fft.rfftfreq(N,1/R);H=1/(1+(f/500)**4)
for c in(0,1):lo[:,c]=irfft(rfft(M[:,c])*H,N)*1.5
w=np.interp(t,[8.5,8.62,11.25,11.35,12.7,12.8,13.9,13.98],[0,1,1,0,0,1,1,0])[:,None];M=M*(1-w)+lo*w
g=np.interp(t,[0,.4,3.5,3.55,4.55,4.62,18.33,18.43,19.2,19.3,24,24.7],[0,1,1,.12,.12,1,1,0,0,1,1,0]);M*=(duck*g*.62)[:,None]
F=np.zeros(N)
def add(at,x,a):
    i=int(at*R);x=x[:N-i];F[i:i+len(x)]+=x*a
def sw(d,f0,f1,k=4,sh=0):
    s=np.arange(int(d*R))/R;f=f0*(f1/f0)**(s/d);p=2*np.pi*np.cumsum(f)/R;w=np.sin(p)+(.5*np.sin(2*p)+.33*np.sin(3*p)+.25*np.sin(4*p) if sh else 0);return w*np.exp(-k*s/d)*np.minimum(1,s/.01)*np.minimum(1,(d-s)/.01)
def noise(d,w,k):
    s=np.arange(int(d*R))/R;x=np.convolve(rng.normal(size=len(s)),np.ones(w)/w**.5,'same');return x*np.exp(-k*s/d)*np.minimum(1,(d-s)/.01)
def thud(at,a=1):add(at,sw(.3,125,36),.55*a);add(at,noise(.16,24,8),.3*a)
def join(at,n):
    f=392*1.0595**[0,2,4,7][n];add(at,sw(.12,f,f,3,1),.05);add(at+.08,sw(.12,f*1.5,f*1.5,3),.08);add(at+.16,sw(.24,f*2,f*2,4),.09)
def flop(at):add(at,noise(.13,14,5),.22);add(at,sw(.12,130,60),.25)
s=np.arange(int(.75*R))/R;add(3.35,np.sin(2*np.pi*(700*s+260*s*s))*(1+.6*np.sin(2*np.pi*11*s))*np.minimum(1,s/.08)*np.minimum(1,(.75-s)/.2),.07) # the green light
add(3.95,sw(.25,500,1500,3),.1)
for n,a in enumerate((5.23,6.12,7.02)):join(a,n)
flop(8.48);add(10.55,sw(.3,150,215,2,1),.0)
add(11.62,sw(.18,300,380,3,1),.05);add(12.5,sw(.3,520,330,3,1),.06);flop(12.42)
add(13.98,noise(.5,2,3),.2);add(13.98,sw(.45,560,900,2,1),.09);thud(14.0,.7)
flop(15.15)
thud(18.43,1.1);add(18.43,sw(.5,230,150,2,1),.12)
add(18.85,sw(.14,330,294,3,1),.08);add(19.0,sw(.3,247,165,3,1),.08)
for i,f_ in enumerate((523,659,784,1047)):add(19.3+i*.05,sw(.24,f_,f_,5),.06)
thud(20.45,.35)
X=np.tanh((V+M+F[:,None])*1.05)
w=wave.open(sys.argv[3],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((np.clip(X,-1,1)*32000).astype('<i2').tobytes());w.close()
