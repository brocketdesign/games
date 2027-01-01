# python3 mix.py <voice.mp3> <music.mp3> <out.wav>: voice, ducked game music and a few synthesised effects
import sys,subprocess,wave,numpy as np
R=44100;D=22.6;N=int(D*R);rng=np.random.default_rng(1)
def rd(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(R),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
v,m=rd(sys.argv[1]),rd(sys.argv[2]);V=np.zeros((N,2))
# the pauses are cut to fit the pictures: from second, to second, new place, loudness (the whisper has to be heard on a phone)
for a,b,c,l in [(.1,2.25,.3,1),(3.25,4.6,2.55,1),(5.4,7.35,4.15,1),(8.1,10.3,6.3,1),(11.22,12.62,9.0,1),(13.12,14.62,10.85,1),(15.3,17.6,13.25,1),(18.36,19.05,15.75,0),(19.94,20.85,17.9,1),(21.3,24.0,19.0,1)]:
    x=v[int(a*R):int(b*R)].copy();q=int(.02*R);x[:q]*=np.linspace(0,1,q)[:,None];x[-q:]*=np.linspace(1,0,q)[:,None];x*=min(5,(.12 if l else .11)/np.sqrt((x**2).mean()));i=int(c*R);x=x[:N-i];V[i:i+len(x)]+=x
V=np.tanh(V*1.5)*.8
bar=240/140;o=int((32*bar-7.72)*R) # a full bar of the loud part starts when the slime makes her fast
t=np.arange(N)/R;M=m[o:o+N].copy();M*=.8/np.abs(M).max()
e=np.convolve(np.abs(V).max(1),np.ones(4410)/4410,'same');duck=1-.64*np.clip(np.convolve(e,np.ones(8820)/8820,'same')/.06,0,1)
# quiet while she crawls, full on the slime, silent while she hides, back for the name
g=np.interp(t,[0,.3,7.6,7.72,12.3,12.36,13.0,13.1,15.5,15.7,17.6,17.7,21.7,22.5],[0,.55,.55,1.15,1.15,.3,.3,.8,.5,0,0,1.1,1.1,0]);M*=(duck*g*.62)[:,None]
F=np.zeros(N)
def add(at,x,a):
    i=int(at*R);x=x[:N-i];F[i:i+len(x)]+=x*a
def sw(d,f0,f1,k=4,sh=0,wob=0):
    s=np.arange(int(d*R))/R;f=f0*(f1/f0)**(s/d)*(1+wob*np.sin(2*np.pi*9*s));p=2*np.pi*np.cumsum(f)/R;w=np.sin(p)+(.5*np.sin(2*p)+.33*np.sin(3*p)+.25*np.sin(4*p) if sh else 0);return w*np.exp(-k*s/d)*np.minimum(1,s/.01)*np.minimum(1,(d-s)/.01)
def noise(d,w,k):
    s=np.arange(int(d*R))/R;x=np.convolve(rng.normal(size=len(s)),np.ones(w)/w**.5,'same');return x*np.exp(-k*s/d)*np.minimum(1,(d-s)/.01)
def thud(at,a=1):add(at,sw(.35,115,34),.55*a);add(at,noise(.18,30,8),.28*a)
def squish(at,a=1,p=1):add(at,sw(.1,150*p,240*p,2),.10*a);add(at,noise(.11,16,3),.07*a)
def horn(at):
    for q,d in((0,.1),(.14,.22)):add(at+q,sw(d,392,388,1,1),.06);add(at+q,sw(d,494,489,1,1),.05)
def coin(at,p=1):add(at,sw(.1,1319*p,1319*p,3),.09);add(at+.05,sw(.2,1976*p,1976*p,4),.08)
for i in range(13):add(.2+i*.29,sw(.03,1300,900,2,1),.05) # the meter ticks
for i in range(6):squish(.35+i*.62,.7)
for i in range(6):squish(4.2+i*.6,.7)
add(7.45,noise(.35,24,1)[::-1].copy(),.14);add(7.72,sw(.6,260,1100,2,1),.07);thud(7.72,.5)
for i in range(5):squish(7.85+i*.2,1,1.5)
horn(9.78)
for i in range(6):add(10.75+i*.26,sw(.05,180,120,3,1),.06)
add(12.36,sw(.45,480,1500,1),.13);thud(12.78,.8)
for q,d in((0,.16),(.24,.16),(.5,.5)):add(14.3+q,sw(d,392,370,1),.16)
add(16.38,noise(.32,10,.6)[::-1].copy(),.2);add(16.7,sw(.5,640,300,4),.34);add(16.7,sw(.35,960,700,4),.2);thud(16.7,1)
for i in range(4):add(16.95+i*.13,sw(.1,1500+i*200,1700+i*200,2),.05)
for i,f in enumerate((392,494,587,784)):add(17.72+i*.05,sw(.3,f,f,5),.06)
coin(19.0);coin(19.4,1.25);horn(21.75)
X=np.tanh((V+M+F[:,None])*1.05)
w=wave.open(sys.argv[3],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((np.clip(X,-1,1)*32000).astype('<i2').tobytes());w.close()
