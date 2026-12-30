# Cuts the art sheets into sprites, packs one atlas, writes src/assets.js
import base64,io,json,os
from multiprocessing import Pool
import numpy as np
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WHO='sheep lion poodle cow alpaca owl yeti walrus'.split()
sheets={'heads':(6,4,[f'{w}{i}' for w in WHO for i in range(3)]),
'things':(5,5,'crab0 crab1 crab2 claw claw1 cape0 cape1 cape2 cape3 chair stool comb tonic dryer pole coin mug cert badge camera raccoon bin fern broom hair'.split())}
SKIP=set('stool comb tonic dryer pole camera raccoon bin broom hair'.split()) # not needed in the game (raccoon and bin are the cover of a later one)
SIZE={'heads':.8,'things':.62,'claw':.5,'claw1':.5,'coin':.3,'mug':.36,'badge':.4,'cert':.5,'fern':.5}
def cut(job):
    f,(c,r,names)=job;im=Image.open(f'{R}/art/{f}.webp').convert('RGBA');W,H=im.size;k=4
    a=np.array(im.getchannel('A'));a[a<10]=0
    if f=='heads':a[512:1100,2045:2052]=a[512:1100,2558:2564]=0 # the cow's horns touch the next cow's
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
        m=np.isin(lab,[b[1] for b in g]);mm=m.copy()
        for d in((1,0),(-1,0),(0,1),(0,-1)):mm|=np.roll(m,d,(0,1))
        big=np.kron(mm,np.ones((k,k),bool));A=np.zeros_like(a);A[:big.shape[0],:big.shape[1]]=np.where(big,a[:big.shape[0],:big.shape[1]],0)
        o=im.copy();o.putalpha(Image.fromarray(A.astype('uint8')));bb=o.getchannel('A').point(lambda v:255*(v>30)).getbbox();o=o.crop(bb);raw[name]=[bb[0],bb[1],bb[2]-bb[0],bb[3]-bb[1]]
        if name in SKIP:continue
        z=SIZE.get(name) or SIZE[f]
        # where the middle of its cell is, from the middle of the sprite, in sheet pixels: keeps the three faces of one head in the same place
        ox=(bb[0]+bb[2])/2-(i%c+.5)*W/c;oy=(bb[1]+bb[3])/2-(i//c+.5)*H/r
        out[name]=(o.resize((max(1,round(o.width*z)),max(1,round(o.height*z))),Image.LANCZOS),round(ox,1),round(oy,1),o.width,o.height)
    return out,{f:raw}
if __name__=='__main__':
    sp={};raw={}
    with Pool(2) as p:
        for d,q in p.map(cut,list(sheets.items()),1):sp.update(d);raw.update(q)
    items=sorted(sp.items(),key=lambda t:-t[1][0].height);AW=3200;x=y=rh=0;meta={};at=Image.new('RGBA',(AW,8000))
    for n,(o,ox,oy,w,h) in items:
        if x+o.width+12>AW:x=0;y+=rh+12;rh=0
        at.paste(o,(x,y));meta[n]=[x,y,o.width,o.height,ox,oy,w,h];x+=o.width+12;rh=max(rh,o.height)
    at=at.crop((0,0,AW,y+rh));assert at.height<=4096,'too tall for some phones'
    b=io.BytesIO();at.save(b,'WEBP',quality=86,method=6);print(at.size,len(b.getvalue())//1024,'KB')
    rm=Image.open(f'{R}/art/room.webp').convert('RGB').resize((2048,1370),Image.LANCZOS);c=io.BytesIO();rm.save(c,'WEBP',quality=80,method=6);print('room',len(c.getvalue())//1024,'KB')
    u=lambda b:'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
    open(f'{R}/src/assets.js','w').write('window.ASSETS='+json.dumps({'frames':meta,'raw':raw,'atlas':u(b),'room':u(c)})+';')
