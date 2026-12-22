# Cuts the art sheets into sprites, packs one atlas + the four landscape strips, writes src/assets.js
import base64,io,json,os,colorsys
from multiprocessing import Pool
import numpy as np
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# sheet: columns, rows, size in the atlas of a full cell (all poses of one animal must share one scale), names cell by cell
sheets={
'animals':(5,6,None,[f'{n}{i}' for n in'cow bertha sheep pig roo farmer'.split() for i in range(5)]),
'things':(5,5,None,". . . star star0 hay pumpkin tractor outhouse can boot scare barn silo house tree pine bush fence mill puff moon cloud dizzy clock".split()),
'ships':(3,1,None,['ship0','ship1','ship2'])}
CELL={'cow':400,'bertha':512,'sheep':256,'pig':270,'roo':170,'farmer':270,'ship':640,'star':130,'star0':130,'hay':270,'pumpkin':110,'tractor':470,'outhouse':330,'can':140,'boot':110,'scare':300,'barn':512,'silo':512,'house':512,'tree':512,'pine':512,'bush':240,'fence':300,'mill':512,'puff':200,'moon':330,'cloud':360,'dizzy':170,'clock':130}
def cut(job):
    f,(c,r,_,names)=job;im=Image.open(f'{R}/art/{f}.webp').convert('RGBA');W,H=im.size;k=8
    a=np.array(im.getchannel('A'));a[a<10]=0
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
        if len(pts)<6:continue
        q=np.array(pts);cx,cy=(q.min(0)+q.max(0))[::-1]/2
        cells.setdefault((int(cy*r/s.shape[0]),min(c-1,int(cx*c/s.shape[1]))),[]).append((len(pts),n))
    print(f,len(cells),'of',len(names));out={}
    for i,name in enumerate(names):
        if name=='.':continue
        g=cells[(i//c,i%c)]
        if name=='farmer2':g=[max(g)] # without the boot in the air: the game throws its own
        m=np.isin(lab,[b[1] for b in g]);mm=m.copy()
        for d in((1,0),(-1,0),(0,1),(0,-1)):mm|=np.roll(m,d,(0,1))
        big=np.kron(mm,np.ones((k,k),bool));A=np.zeros_like(a);A[:big.shape[0],:big.shape[1]]=np.where(big,a[:big.shape[0],:big.shape[1]],0)
        o=im.copy();o.putalpha(Image.fromarray(A.astype('uint8')));o=o.crop(o.getchannel('A').point(lambda v:255*(v>30)).getbbox())
        if name=='tractor': # green body to orange, so it looks like nobody's brand
            h,s_,v=o.convert('RGB').convert('HSV').split();h=np.array(h).astype(int);t=(h>60)&(h<130);h[t]=(h[t]-85)%256
            y=(~t)&(h>25)&(h<=60)&(np.array(s_)>120);s_=np.array(s_);s_[y]=s_[y]//5
            q=Image.merge('HSV',(Image.fromarray(h.astype('uint8')),Image.fromarray(s_),v)).convert('RGB');q.putalpha(o.getchannel('A'));o=q
        z=CELL.get(name) or CELL[name[:-1]];z/=W/c;out[name]=o.resize((max(1,round(o.width*z)),max(1,round(o.height*z))),Image.LANCZOS)
    return out
def uri(im,q):
    b=io.BytesIO();im.save(b,'WEBP',quality=q,method=6);print(im.size,len(b.getvalue())//1024,'KB');return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
if __name__=='__main__':
    sp={}
    with Pool(3) as p:
        for d in p.map(cut,list(sheets.items()),1):sp.update(d)
    items=sorted(sp.items(),key=lambda t:-t[1].height);AW=2600;x=y=rh=0;meta={};at=Image.new('RGBA',(AW,8000))
    for n,o in items:
        if x+o.width+12>AW:x=0;y+=rh+12;rh=0
        at.paste(o,(x,y));meta[n]=[x,y,o.width,o.height];x+=o.width+12;rh=max(rh,o.height)
    at=at.crop((0,0,AW,y+rh));assert at.height<=4096,'too tall for some phones'
    # strips: find the four bands, put each at the bottom of its own LH-high row
    L=Image.open(f'{R}/art/layers.webp').convert('RGBA');rows=np.array(L.getchannel('A')).max(1)>60;b=[];on=0
    for i,v in enumerate(rows):
        if v and not on:b.append([i,0]);on=1
        if not v and on:b[-1][1]=i;on=0
    if on:b[-1][1]=len(rows)
    b=[q for q in b if q[1]-q[0]>60];print(b);assert len(b)==4
    LH=352;S=Image.new('RGBA',(3072,LH*4));hs=[]
    for i,(p0,p1) in enumerate(b):o=L.crop((0,p0,L.width,p1-3)).resize((3072,p1-3-p0));S.paste(o,(0,LH*(i+1)-o.height));hs.append(o.height)
    open(f'{R}/src/assets.js','w').write('window.ASSETS='+json.dumps({'frames':meta,'atlas':uri(at,86),'strips':uri(S,82),'stripH':hs})+';')
