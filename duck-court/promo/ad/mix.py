# python3 mix.py <voice.mp3> <music.mp3> <out.wav>: voice, ducked game music and a few synthesised effects
import sys,subprocess,wave,numpy as np
R=44100;N=int(23.4*R);rng=np.random.default_rng(1)
def rd(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(R),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
v,m=rd(sys.argv[1]),rd(sys.argv[2]);V=np.zeros((N,2));nz=np.nonzero(np.abs(m).max(1)>.01)[0][0];m=m[nz:]
# the pauses are cut tighter than they were read: from second, to second, new place
for a,b,c in[(0,3.0,.02),(4.45,5.2,3.5),(5.44,6.4,4.46),(6.62,7.85,5.69),(8.08,9.0,7.08),(9.2,9.95,8.35),(10.14,11.85,9.16),(12.62,15.35,11.06),(16.45,18.15,14.25),(18.95,20.85,16.65),(21.9,22.95,18.95),(23.35,24.22,20.1),(24.28,26.12,20.95)]:
    x=v[int(a*R):int(b*R)].copy();q=int(.02*R);x[:q]*=np.linspace(0,1,q)[:,None];x[-q:]*=np.linspace(1,0,q)[:,None];i=int(c*R);x=x[:N-i];V[i:i+len(x)]+=x
V*=.85/np.abs(V).max()
t=np.arange(N)/R;M=np.zeros((N,2));cut=int(14.1*R);res=int(16.62*R)
M[:cut]=m[:cut];M[res:]=m[res:N]   # music stops for the joke
M*=.8/np.abs(M).max()
e=np.convolve(np.abs(V).max(1),np.ones(4410)/4410,'same');duck=1-.74*np.clip(np.convolve(e,np.ones(8820)/8820,'same')/.06,0,1)
g=np.interp(t,[0,.05,14.0,14.08,16.6,16.7,22.6,23.35],[0,1,1,0,0,1,1,0]);M*=(duck*g*.6)[:,None]
F=np.zeros(N)
def add(at,x,a):
    i=int(at*R);x=x[:N-i];F[i:i+len(x)]+=x*a
def sw(d,f0,f1,k=4,sh=0):
    s=np.arange(int(d*R))/R;f=f0*(f1/f0)**(s/d);p=2*np.pi*np.cumsum(f)/R;w=np.sin(p)+(.5*np.sin(2*p)+.33*np.sin(3*p)+.25*np.sin(4*p) if sh else 0);return w*np.exp(-k*s/d)*np.minimum(1,s/.004)*np.minimum(1,(d-s)/.01)
def noise(d,w,k):
    s=np.arange(int(d*R))/R;x=np.convolve(rng.normal(size=len(s)),np.ones(w)/w**.5,'same');return x*np.exp(-k*s/d)*np.minimum(1,(d-s)/.01)
def quack(at,a,d=.2,f=300):
    s=np.arange(int(d*R))/R;p=2*np.pi*f*(s-.4*s*s);x=sum(np.sin(k*p)/k*np.exp(-((k*f-1300)/800)**2) for k in range(1,12));add(at,x*np.minimum(1,s/.015)*np.minimum(1,(d-s)/.06),a)
def gavel(at,a,n=2):
    for i in range(n):add(at+i*.13,sw(.09,210,95,3),.5*a);add(at+i*.13,sw(.035,640,300,3,1),.2*a);add(at+i*.13,noise(.05,6,5),.35*a)
def fall(at):add(at,sw(.42,900,190,2),.1);add(at+.4,sw(.16,85,45),.3)
gavel(2.98,1.1)                                  # after "is a duck"
gavel(5.1,.9);fall(5.15)                         # after "Guilty"
for i,f in enumerate((660,880,1175)):add(7.72+i*.055,sw(.16,f,f,5),.12)
for i,f in enumerate((784,988,1175,1568)):add(10.68+i*.05,sw(.25,f,f,5),.09)
gavel(13.74,.9);fall(13.76)
gavel(15.93,1.2);fall(15.98);quack(16.22,.5,.32,250)
for i in range(3):add(18.3+i*.1,noise(.07,10,14),.25)   # munch
add(18.7,noise(.3,30,6),.2);gavel(19.78,1)
for i,f in enumerate((392,523,659,784)):add(22.75+i*.06,sw(.3,f,f,5),.08)
quack(22.98,.4,.22)
def db(x):return 20*np.log10(np.sqrt((x**2).mean())+1e-9)
on=e>.05;print('under the words: voice',round(db(V.mean(1)[on]),1),'dB, music and effects',round(db((M.mean(1)+F)[on]),1),'dB')
X=V+M+F[:,None];X=np.tanh(X*1.05)
w=wave.open(sys.argv[3],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((np.clip(X,-1,1)*32000).astype('<i2').tobytes());w.close()
