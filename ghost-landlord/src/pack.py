# Cuts the art sheets into sprites, packs them and the rooms into one atlas, writes src/assets.js
import base64,io,json,os
from multiprocessing import Pool
import numpy as np
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WHO='mouse granny bear fox frog pug'.split();THING='wardrobe tv fridge toilet clock piano picture washer'.split()
sheets={'tenants':(6,6,[f'{w}{i}' for w in WHO for i in range(6)]),
'things':(4,6,[f'{t}{i}' for t in THING for i in(0,1)]+'keys fly boo dizzy rich coin key moth'.split())}
SKIP={'key','moth'} # the moth is the cover of a later game
SIZE={'tenants':.66,'things':.66,'coin':.3}
ROOMS=[(x,y) for y in(0,842,1684) for x in(0,1032,2062)] # top left corners of the pictures, inside their frames
RW,RH=1006,818
def cut(job):
    f,(c,r,names)=job;im=Image.open(f'{R}/art/{f}.webp').convert('RGBA');W,H=im.size;k=4
    a=np.array(im.getchannel('A'));a[a<10]=0
    s=a[:H//k*k,:W//k*k].reshape(H//k,k,W//k,k).max((1,3))>90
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
        g=cells[(i//c,i%c)];m=np.isin(lab,[b[1] for b in g]);mm=m.copy()
        for _ in range(3 if name in('pug1','pug2') else 1): # keeps the soft end of the torch light
            q=mm.copy()
            for d in((1,0),(-1,0),(0,1),(0,-1)):q|=np.roll(mm,d,(0,1))
            mm=q
        big=np.kron(mm,np.ones((k,k),bool));A=np.zeros_like(a);A[:big.shape[0],:big.shape[1]]=np.where(big,a[:big.shape[0],:big.shape[1]],0)
        o=im.copy();o.putalpha(Image.fromarray(A.astype('uint8')));bb=o.getchannel('A').point(lambda v:255*(v>30)).getbbox();o=o.crop(bb);raw[name]=[bb[0],bb[1],bb[2]-bb[0],bb[3]-bb[1]]
        if name in SKIP:continue
        z=SIZE.get(name) or SIZE[f];ox=(bb[0]+bb[2])/2-(i%c+.5)*W/c;oy=(bb[1]+bb[3])/2-(i//c+.5)*H/r
        out[name]=(o.resize((max(1,round(o.width*z)),max(1,round(o.height*z))),Image.LANCZOS),round(ox,1),round(oy,1),o.width,o.height)
    return out,{f:raw}
if __name__=='__main__':
    sp={};raw={}
    with Pool(2) as p:
        for d,q in p.map(cut,list(sheets.items()),1):sp.update(d);raw.update(q)
    rm=Image.open(f'{R}/art/rooms.webp').convert('RGBA');cells=[rm.crop((x,y,x+RW,y+RH)) for x,y in ROOMS]
    for i in range(8):sp[f'room{i}']=(cells[i].resize((640,520),Image.LANCZOS),0,0,RW,RH)
    items=sorted(sp.items(),key=lambda t:-t[1][0].height);AW=3300;x=y=rh=0;meta={};at=Image.new('RGBA',(AW,8000))
    for n,(o,ox,oy,w,h) in items:
        if x+o.width+12>AW:x=0;y+=rh+12;rh=0
        at.paste(o,(x,y));meta[n]=[x,y,o.width,o.height,ox,oy,w,h];x+=o.width+12;rh=max(rh,o.height)
        if n[:4]=='room':q=meta[n];q[0]+=3;q[1]+=3;q[2]-=6;q[3]-=6 # so that the edge never shows its neighbour
    at=at.crop((0,0,AW,y+rh));assert at.height<=4096,'too tall for some phones'
    b=io.BytesIO();at.save(b,'WEBP',quality=84,method=4);print(at.size,len(b.getvalue())//1024,'KB')
    c=io.BytesIO();rm.crop((2062,1684,3072,2560)).convert('RGB').save(c,'WEBP',quality=82,method=4);print('night',len(c.getvalue())//1024,'KB')
    u=lambda b:'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
    open(f'{R}/src/assets.js','w').write('window.ASSETS='+json.dumps({'frames':meta,'raw':raw,'atlas':u(b),'night':u(c)})+';')
