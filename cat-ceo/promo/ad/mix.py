# python3 mix.py <music.mp3> <out.wav>: the game's music and a few synthesised effects. There is no voice in this ad: the words are on the screen.
import sys,subprocess,wave,numpy as np
R=44100;N=int(22.4*R);rng=np.random.default_rng(1)
m=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-f','f32le','-ac','2','-ar',str(R),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
a=np.abs(m).max(1);i0=int(np.argmax(a>.02));M=m[i0:i0+N].copy();M*=.8/np.abs(M).max();t=np.arange(N)/R
# quiet while the price falls, silent for the idea, back with the crash, and it stops for the safe
g=np.interp(t,[0,3.4,3.5,5.6,5.66,15.0,15.1,17.95,18.05,21.7,22.35],[.55,.55,0,0,1,1,0,0,1,1,0]);M*=(g*.55)[:,None]
F=np.zeros(N)
def add(at,x,a):
    i=int(at*R);x=x[:N-i];F[i:i+len(x)]+=x*a
def sw(d,f0,f1,k=4,sh=0):
    s=np.arange(int(d*R))/R;f=f0*(f1/f0)**(s/d);p=2*np.pi*np.cumsum(f)/R;w=np.sin(p)+(.5*np.sin(2*p)+.33*np.sin(3*p)+.25*np.sin(4*p) if sh else 0);return w*np.exp(-k*s/d)*np.minimum(1,s/.01)*np.minimum(1,(d-s)/.01)
def noise(d,w,k):
    s=np.arange(int(d*R))/R;x=np.convolve(rng.normal(size=len(s)),np.ones(w)/w**.5,'same');return x*np.exp(-k*s/d)*np.minimum(1,(d-s)/.01)
def thud(at,a=1):add(at,sw(.3,125,36),.55*a);add(at,noise(.16,24,8),.3*a)
def crash(at,a=1):
    thud(at,.6*a);add(at,noise(.35,3,7),.22*a)
    for _ in range(9):f=rng.uniform(1500,3900);add(at+rng.uniform(.01,.32),sw(.14,f,f*.88,5),.08*a)
def cash(at,n=0):add(at,sw(.09,620*1.12**n,620*1.12**n,3,1),.06);add(at+.08,sw(.2,930*1.12**n,930*1.12**n,4,1),.07)
for i,h in enumerate((.35,.75,1.15,1.55)):add(h,sw(.22,420-i*55,330-i*50,2,1),.05)      # the price goes down
add(1.85,noise(.12,10,6),.08)
for i in range(9):add(3.95+i*.14,noise(.13,40,3),.10+.012*i)                              # china on wood, slowly
add(5.22,sw(.4,900,260,1.2),.10);crash(5.62,1.15);cash(5.85);cash(6.1,2);cash(6.35,4)
for i,(h,q) in enumerate(((8.28,.6),(8.40,.5),(8.47,.7),(8.62,.8))):crash(h,q);cash(h+.05,i*2)
for i,f in enumerate((523,659,784,1047,1319)):add(8.72+i*.06,sw(.32,f,f,4),.11)
for i,f in enumerate((880,880,1175)):add(9.72+i*.14,sw(.12,f,f,3),.08)
crash(11.27,.7);crash(11.48,.9);cash(11.55,3);add(11.3,noise(.3,5,3),.07)
for h in(13.0,14.33):
    add(h,sw(.18,170,90,3),.4);add(h,noise(.16,40,5),.2)
    for j in(.06,.2):add(h+j,sw(.12,360,210,3,1),.10)                                      # two small barks
for i in range(8):add(15.5+i*.15,noise(.15,60,2),.12+.015*i)                             # something heavy
add(16.45,sw(.3,560,190,1,1),.05);thud(16.73,1.3);add(16.73,sw(.5,80,34,3),.6)
for q in(1,1.5,2.76):add(16.88,sw(.8,190*q,186*q,4),.13/q)
add(17.1,sw(.3,820,420,2,1),.08);cash(17.3,1)
thud(18.05,.5)
for i,f in enumerate((392,523,659,784,1047)):add(18.2+i*.07,sw(.3,f,f,5),.09)
thud(19.3,.35);cash(19.75,3)
X=np.tanh((M+F[:,None])*1.05)
w=wave.open(sys.argv[2],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((np.clip(X,-1,1)*32000).astype('<i2').tobytes());w.close()
