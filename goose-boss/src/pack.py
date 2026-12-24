# Cuts the art sheets into sprites, packs one atlas, writes src/assets.js
import base64,io,json,os
from multiprocessing import Pool
import numpy as np
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KIND='broom baker fisher cop cart mayor'.split()
sheets={'goose':(5,5,[d+str(i) for d in 'sfb' for i in range(5)]+'honk dizzy net eat rage win tub bust swim feather'.split()),
'village':(6,6,[k+str(i) for k in KIND for i in range(6)]),
'things':(5,5,'well hay swan stall tree hive barrel fence post sign cot0 cot1 cot2 chapel bush bread web ball besom reeds lid chef topper cup daisy'.split())}
SIZE={'goose':.55,'village':.5,'things':.5,'bust':.7,'feather':.4,'bread':.4,'ball':.3,'besom':.35,'lid':.35,'chef':.3,'topper':.35,'cup':.4,'daisy':.3,'reeds':.4,'post':.4,'mayor':.6}
UNIT={'goose':.31,'village':.33} # game units per pixel of the sheet, so every pose keeps its size
def cut(job):
    f,(c,r,names)=job;im=Image.open(f'{R}/art/{f}.webp').convert('RGBA');W,H=im.size;k=8
    a=np.array(im.getchannel('A'));a[a<10]=0
    if f=='things':a[2020:2032,1560:2010]=0 # the broom touches the trophy below it
    s=a[:H//k*k,:W//k*k].reshape(H//k,k,W//k,k).max((1,3))>40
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
        if len(pts)<4:continue
        q=np.array(pts);cx,cy=(q.min(0)+q.max(0))[::-1]/2
        cells.setdefault((int(cy*r/s.shape[0]),min(c-1,int(cx*c/s.shape[1]))),[]).append((len(pts),n))
    print(f,len(cells),'of',len(names),[len(v) for v in cells.values()]);out={};raw={}
    for i,name in enumerate(names):
        g=cells[(i//c,i%c)];m=np.isin(lab,[b[1] for b in g]);mm=m.copy()
        for d in((1,0),(-1,0),(0,1),(0,-1)):mm|=np.roll(m,d,(0,1))
        big=np.kron(mm,np.ones((k,k),bool));A=np.zeros_like(a);A[:big.shape[0],:big.shape[1]]=np.where(big,a[:big.shape[0],:big.shape[1]],0)
        o=im.copy();o.putalpha(Image.fromarray(A.astype('uint8')));bb=o.getchannel('A').point(lambda v:255*(v>30)).getbbox();o=o.crop(bb);raw[name]=[bb[0],bb[1],bb[2]-bb[0],bb[3]-bb[1]]
        al=np.array(o.getchannel('A'))>60;low=al[int(len(al)*.86):].sum(0);ax=float((low*np.arange(len(low))).sum()/low.sum()/len(low)) # where the feet are, 0 to 1
        if name[:4]=='cart' and name[4]<'4':ax=.3
        if name in('s4','feather','f1','f2','b1','b2','f4','b4') or name[-1]=='4' and f=='village':ax=.5
        z=SIZE.get(name) or SIZE.get(name[:-1]) or SIZE[f]
        out[name]=(o.resize((max(1,round(o.width*z)),max(1,round(o.height*z))),Image.LANCZOS),round(ax,3),round(o.height*UNIT.get(f,.25),1))
    return out,{f:raw}
if __name__=='__main__':
    sp={};raw={}
    with Pool(3) as p:
        for d,q in p.map(cut,list(sheets.items()),1):sp.update(d);raw.update(q)
    items=sorted(sp.items(),key=lambda t:-t[1][0].height);AW=2900;x=y=rh=0;meta={};at=Image.new('RGBA',(AW,8000))
    for n,(o,ax,hu) in items:
        if x+o.width+12>AW:x=0;y+=rh+12;rh=0
        at.paste(o,(x,y));meta[n]=[x,y,o.width,o.height,ax,hu];x+=o.width+12;rh=max(rh,o.height)
    at=at.crop((0,0,AW,y+rh));assert at.height<=4096,'too tall for some phones'
    b=io.BytesIO();at.save(b,'WEBP',quality=86,method=6);print(at.size,len(b.getvalue())//1024,'KB')
    open(f'{R}/src/assets.js','w').write('window.ASSETS='+json.dumps({'frames':meta,'raw':raw,'atlas':'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()})+';')
