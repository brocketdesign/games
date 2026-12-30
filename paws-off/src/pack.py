# Cuts the art sheets into sprites, packs one atlas and one picture of the four rooms, writes src/assets.js
import base64,io,json,os
from multiprocessing import Pool
import numpy as np
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# cats: letter = who, then 0 and 1 = walk, 2 = leap, 3 = flop. g h i are the kittens, X is the boss
sheets={'cats':(6,4,[c+str(k) for k in range(4) for c in 'abcdef']),
'things':(6,4,'g0 g1 g2 g3 h0 h1 h2 h3 i0 i1 i2 i3 box yarn yarn2 mug spill broken key keyy cuke mouse spray paper'.split()),
'boss':(3,2,'X0 X1 X2 X3 X4 X5'.split())}
SKIP={'spray'}
SIZE={'cats':.8,'things':.62,'boss':.62}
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
    print(f,len(cells),'of',len(names),[len(v) for v in cells.values()]);out={}
    for i,name in enumerate(names):
        if name in SKIP:continue
        g=cells[(i//c,i%c)];m=np.isin(lab,[b[1] for b in g]);mm=m.copy()
        for d in((1,0),(-1,0),(0,1),(0,-1)):mm|=np.roll(m,d,(0,1))
        big=np.kron(mm,np.ones((k,k),bool));A=np.zeros_like(a);A[:big.shape[0],:big.shape[1]]=np.where(big,a[:big.shape[0],:big.shape[1]],0)
        o=im.copy();o.putalpha(Image.fromarray(A.astype('uint8')));bb=o.getchannel('A').point(lambda v:255*(v>60)).getbbox();o=o.crop(bb)
        al=np.array(o.getchannel('A'))>60;ax=.5
        if name[1:] in('0','1'): # the walk is lined up on the head, the paws swing
            h=al[int(len(al)*.35):int(len(al)*.6)].any(0);w=np.nonzero(h)[0];ax=float((w[0]+w[-1])/2/len(h))
        z=SIZE[f];out[name]=(o.resize((max(1,round(o.width*z)),max(1,round(o.height*z))),Image.LANCZOS),round(ax,3))
    return out
if __name__=='__main__':
    sp={}
    with Pool(3) as p:
        for d in p.map(cut,list(sheets.items()),1):sp.update(d)
    items=sorted(sp.items(),key=lambda t:-t[1][0].height);AW=2560;x=y=rh=0;meta={};at=Image.new('RGBA',(AW,8000))
    for n,(o,ax) in items:
        if x+o.width+12>AW:x=0;y+=rh+12;rh=0
        at.paste(o,(x,y));meta[n]=[x,y,o.width,o.height,ax];x+=o.width+12;rh=max(rh,o.height)
    at=at.crop((0,0,AW,y+rh));assert at.height<=4096,'too tall for some phones'
    u=lambda i,q:(lambda b:(i.save(b,'WEBP',quality=q,method=4),print(i.size,len(b.getvalue())//1024,'KB'),'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode())[2])(io.BytesIO())
    rooms=Image.open(f'{R}/art/rooms.webp').convert('RGB')
    open(f'{R}/src/assets.js','w').write('window.ASSETS='+json.dumps({'frames':meta,'atlas':u(at,86),'rooms':u(rooms,82)})+';')
