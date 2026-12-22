# Cuts the art sheets into sprites, packs one atlas + one ground image, writes src/assets.js
import base64,io,json,os
import numpy as np
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sheets={
'props':(5,5,260,"cone hydrant trash mailbox flowers pigeon dog bike meter stop woman man suit girl worker bench lamp cafe cart phone bush tree pine sakura fountain".split()),
'vehicles':(4,4,330,"car_s taxi_s pickup_s police_s car_f taxi_f pickup_f police_f car_b taxi_b pickup_b police_b bus_s bus_f bus_b icecream_s".split()),
'buildings':(4,4,440,"house1 house2 coffee grocery gas burger church fire brick pink cinema bank office deco hotel clock".split())}
sp={}
for f,(c,r,mx,names) in sheets.items():
    im=Image.open(f'{R}/art/{f}.png').convert('RGBA');W,H=im.size;k=8
    a=np.array(im.getchannel('A')); a=np.where(a<10,0,a)
    s=a[:H//k*k,:W//k*k].reshape(H//k,k,W//k,k).max((1,3))>40
    lab=np.zeros(s.shape,int);n=0;boxes={}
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
        # buildings sheet leaves its right side empty: its columns are 20% wide, not 25%
        cw=s.shape[1]*(.2*1.2 if f=='buildings' else 1/c)
        boxes.setdefault((int(cy*r/s.shape[0]),min(c-1,int(cx/cw))),[]).append(n)
    print(f,len(boxes))
    for i,name in enumerate(names):
        ids=boxes[(i//c,i%c)]
        m=np.isin(lab,ids);mm=m.copy()
        for d in((1,0),(-1,0),(0,1),(0,-1)):mm|=np.roll(m,d,(0,1))
        big=np.kron(mm,np.ones((k,k),bool));A=np.zeros_like(a);A[:big.shape[0],:big.shape[1]]=np.where(big,a[:big.shape[0],:big.shape[1]],0)
        o=im.copy();o.putalpha(Image.fromarray(A.astype('uint8')));o=o.crop(o.getchannel('A').point(lambda v:255*(v>30)).getbbox())
        o.thumbnail((mx,mx*1.5));sp[name]=o
items=sorted(sp.items(),key=lambda t:-t[1].height);AW=2400;x=y=rh=0;meta={}
at=Image.new('RGBA',(AW,6000))
for n,o in items:
    if x+o.width+16>AW:x=0;y+=rh+16;rh=0
    at.paste(o,(x,y));meta[n]=[x,y,o.width,o.height];x+=o.width+16;rh=max(rh,o.height)
at=at.crop((0,0,AW,y+rh));print(at.size)
g=Image.open(f'{R}/art/ground.png').convert('RGB');G=Image.new('RGB',(9*256,256));t=g.width//3
for i in range(9):
    b=8;G.paste(g.crop((i%3*t+b,i//3*t+b,i%3*t+t-b,i//3*t+t-b)).resize((256,256),Image.LANCZOS),(i*256,0))
def uri(im,q):
    b=io.BytesIO();im.save(b,'WEBP',quality=q,method=6);print(len(b.getvalue())//1024,'KB');return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
A={'frames':meta,'atlas':uri(at,86),'ground':uri(G,80)}
open(f'{R}/src/assets.js','w').write('window.ASSETS='+json.dumps(A)+';')
