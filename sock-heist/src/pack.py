# Cuts the art sheets into sprites, packs one atlas, writes src/assets.js
import base64,io,json,os
from multiprocessing import Pool
import numpy as np
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sheets={'socks':(5,5,[a+b for a in 'abcde' for b in 'smfbz']), # s side, m mid-step, f front, b back, z laundry
'house':(6,4,'s0 s1 s2 s3 oh zz f0 f1 f2 f3 got half b0 b1 b2 b3 yawn stare oop oopj vac vaco duck duckq'.split()),
'rooms':(5,5,'bed table sofa chair chest washer dryer fridge sink tub plant books toys box basket pouf bin basin stool towels ward clock yeti van mat'.split())}
SKIP={'yeti','van'} # the cover of a later game
SIZE={'socks':.4,'house':.5,'rooms':.5}
def cut(job):
    f,(c,r,names)=job;im=Image.open(f'{R}/art/{f}.webp').convert('RGBA');W,H=im.size;k=4
    a=np.array(im.getchannel('A'));a[a<10]=0
    s=a[:H//k*k,:W//k*k].reshape(H//k,k,W//k,k).max((1,3))>130
    lab=np.zeros(s.shape,int);n=0;cells={}
    for y,x in zip(*np.nonzero(s)):
        if lab[y,x]:continue
        n+=1;lab[y,x]=n;st=[(y,x)];pts=[]
        while st:
            p=st.pop();pts.append(p)
            for dy in(-1,0,1):
                for dx in(-1,0,1):
                    q=(p[0]+dy,p[1]+dx)
                    if 0<=q[0]<s.shape[0] and 0<=q[1]<s.shape[1] and s[q] and not lab[q]:lab[q]=n;st.append(q)
        if len(pts)<30:continue
        q=np.array(pts);cx,cy=(q.min(0)+q.max(0))[::-1]/2
        cells.setdefault((min(r-1,int(cy*r/s.shape[0])),min(c-1,int(cx*c/s.shape[1]))),[]).append((len(pts),n))
    print(f,len(cells),'of',len(names),[len(v) for v in cells.values()]);out={};raw={}
    for i,name in enumerate(names):
        g=cells[(i//c,i%c)];m=np.isin(lab,[b[1] for b in g]);mm=m.copy()
        for d in((1,0),(-1,0),(0,1),(0,-1)):mm|=np.roll(m,d,(0,1))
        big=np.kron(mm,np.ones((k,k),bool));A=np.zeros_like(a);A[:big.shape[0],:big.shape[1]]=np.where(big,a[:big.shape[0],:big.shape[1]],0)
        o=im.copy();o.putalpha(Image.fromarray(A.astype('uint8')));bb=o.getchannel('A').point(lambda v:255*(v>60)).getbbox();o=o.crop(bb);raw[name]=[bb[0],bb[1],bb[2]-bb[0],bb[3]-bb[1]]
        if name in SKIP:continue
        al=np.array(o.getchannel('A'))>60;low=al[int(len(al)*.86):].sum(0);ax=float((low*np.arange(len(low))).sum()/low.sum()/len(low)) # where the feet are, 0 to 1
        if f=='rooms' or name in('zz','half','stare','vac','vaco') or name[1]=='z':ax=.5
        if name[0]=='s' and name[1:].isdigit(): # the walk is lined up on the head, the legs swing
            h=al[int(len(al)*.1):int(len(al)*.4)].sum(0);ax=float((h*np.arange(len(h))).sum()/h.sum()/len(h))-.03
        z=SIZE[f];out[name]=(o.resize((max(1,round(o.width*z)),max(1,round(o.height*z))),Image.LANCZOS),round(ax,3))
    return out,{f:raw}
if __name__=='__main__':
    sp={};raw={}
    with Pool(3) as p:
        for d,q in p.map(cut,list(sheets.items()),1):sp.update(d);raw.update(q)
    items=sorted(sp.items(),key=lambda t:-t[1][0].height);AW=2560;x=y=rh=0;meta={};at=Image.new('RGBA',(AW,8000))
    for n,(o,ax) in items:
        if x+o.width+12>AW:x=0;y+=rh+12;rh=0
        at.paste(o,(x,y));meta[n]=[x,y,o.width,o.height,ax];x+=o.width+12;rh=max(rh,o.height)
    at=at.crop((0,0,AW,y+rh));assert at.height<=4096,'too tall for some phones'
    b=io.BytesIO();at.save(b,'WEBP',quality=86,method=4);print(at.size,len(b.getvalue())//1024,'KB')
    open(f'{R}/src/assets.js','w').write('window.ASSETS='+json.dumps({'frames':meta,'raw':raw,'atlas':'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()})+';')
    if os.environ.get('SHOW'):bg=Image.new('RGBA',at.size,(110,90,120,255));bg.alpha_composite(at);bg.convert('RGB').resize((1280,at.height//2)).save(os.environ['SHOW'])
