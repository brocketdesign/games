# Cuts the art sheets into sprites, packs one atlas, writes src/assets.js
import base64,io,json,os
from multiprocessing import Pool
import numpy as np
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sheets={'gnomes':(6,6,[f'g{i}{p}' for i in range(5) for p in range(6)]+[f'k{i}' for i in range(5)]+['bust']),
'moles':(6,5,[k+str(p) for k in 'mole pot drill sneak boss'.split() for p in range(6)]),
'things':(5,5,'f0 f1 f2 f3 f4 f5 f6 f7 f8 hole mound sprinkler mower can plan fence post shed glass cot bush tree cactus bath crab'.split())}
SKIP={'crab'} # the cover of a later game, not part of this one
SIZE={'gnomes':.42,'moles':.44,'things':.4,'bust':.7,'plan':.3,'can':.35,'post':.3}
UNIT={'gnomes':.215,'moles':.2} # game units per pixel of the sheet, so every pose keeps its size
def cut(job):
    f,(c,r,names)=job;im=Image.open(f'{R}/art/{f}.webp').convert('RGBA');W,H=im.size;k=4
    a=np.array(im.getchannel('A'));a[a<10]=0
    s=a[:H//k*k,:W//k*k].reshape(H//k,k,W//k,k).max((1,3))>110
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
        if len(pts)<8:continue
        q=np.array(pts);cx,cy=(q.min(0)+q.max(0))[::-1]/2
        cells.setdefault((int(cy*r/s.shape[0]),min(c-1,int(cx*c/s.shape[1]))),[]).append((len(pts),n))
    print(f,len(cells),'of',len(names),[len(v) for v in cells.values()]);out={};raw={}
    for i,name in enumerate(names):
        g=cells[(i//c,i%c)]
        if f=='moles' and name[-1]=='4':g=[max(g)] # stars above a dizzy mole reach into the next row; the game draws its own
        m=np.isin(lab,[b[1] for b in g]);mm=m.copy()
        for d in((1,0),(-1,0),(0,1),(0,-1)):mm|=np.roll(m,d,(0,1))
        big=np.kron(mm,np.ones((k,k),bool));A=np.zeros_like(a);A[:big.shape[0],:big.shape[1]]=np.where(big,a[:big.shape[0],:big.shape[1]],0)
        o=im.copy();o.putalpha(Image.fromarray(A.astype('uint8')));bb=o.getchannel('A').point(lambda v:255*(v>30)).getbbox();o=o.crop(bb);raw[name]=[bb[0],bb[1],bb[2]-bb[0],bb[3]-bb[1]]
        if name in SKIP:continue
        al=np.array(o.getchannel('A'))>60;low=al[int(len(al)*.8):].sum(0);ax=float((low*np.arange(len(low))).sum()/low.sum()/len(low)) # where the feet are, 0 to 1
        if f=='moles' and name[-1] in '25' or f=='gnomes' and name[-1]=='2' and name[0]=='g':ax=.5
        z=SIZE.get(name) or SIZE[f]
        out[name]=(o.resize((max(1,round(o.width*z)),max(1,round(o.height*z))),Image.LANCZOS),round(ax,3),round(o.height*UNIT.get(f,.25),1))
    return out,{f:raw}
if __name__=='__main__':
    sp={};raw={}
    with Pool(3) as p:
        for d,q in p.map(cut,list(sheets.items()),1):sp.update(d);raw.update(q)
    items=sorted(sp.items(),key=lambda t:-t[1][0].height);AW=2600;x=y=rh=0;meta={};at=Image.new('RGBA',(AW,8000))
    for n,(o,ax,hu) in items:
        if x+o.width+12>AW:x=0;y+=rh+12;rh=0
        at.paste(o,(x,y));meta[n]=[x,y,o.width,o.height,ax,hu];x+=o.width+12;rh=max(rh,o.height)
    at=at.crop((0,0,AW,y+rh));assert at.height<=4096,'too tall for some phones'
    b=io.BytesIO();at.save(b,'WEBP',quality=86,method=6);print(at.size,len(b.getvalue())//1024,'KB')
    open(f'{R}/src/assets.js','w').write('window.ASSETS='+json.dumps({'frames':meta,'raw':raw,'atlas':'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()})+';')
