# Cuts the art sheets into sprites, packs one atlas, writes src/assets.js
import base64,io,json,os
from multiprocessing import Pool
import numpy as np
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KIND='frog cat raccoon pigeon sheep pig bear penguin'.split()
sheets={'suspects':(6,4,[k+str(i) for k in KIND for i in range(3)]),
'judge':(5,5,'idle raise slam point sleep eat shock smug read doubt fox0 fox1 kid0 kid1 kid2 gold loaf basket chef flour gavel feather books law bell'.split()),
'things':(5,5,'bread fish cactus trumpet cake umbrella teapot banana lamp melon topper party crown bucket prop glasses tash bench podium rail column window portrait scales lights'.split())}
SIZE={'suspects':.8,'judge':.78,'things':.5,'bench':1,'podium':.8,'rail':.8,'column':.8,'window':.8,'portrait':.6,'scales':.6,'lights':.7,'kid0':.5,'kid1':.5,'kid2':.5,'gold':.4,'loaf':.32,'basket':.4,'chef':.4,'flour':.4,'gavel':.4,'feather':.4,'books':.4,'law':.4,'bell':.3,'fox0':.7,'fox1':.7}
# where hats, glasses, moustaches and evidence go on the waiting pose, in sheet pixels / 2: hat base, between the eyes, lip, belly
SPOT={'frog':((126,84),(122,89),(126,122),(127,196)),'cat':((896,75),(887,118),(882,141),(882,214)),'raccoon':((133,322),(117,363),(115,389),(121,454)),'pigeon':((896,328),(890,350),(888,384),(894,444)),
'sheep':((127,566),(118,608),(115,638),(120,696)),'pig':((893,580),(888,612),(881,654),(885,708)),'bear':((127,803),(120,838),(115,868),(122,934)),'penguin':((898,813),(888,838),(886,872),(893,934))}
def cut(job):
    f,(c,r,names)=job;im=Image.open(f'{R}/art/{f}.webp').convert('RGBA');W,H=im.size;k=8
    a=np.array(im.getchannel('A'));a[a<10]=0
    if f=='things':a[1362:1530,1530:2040]=0 # the bucket's handle would hang over the face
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
    print(f,len(cells),'of',len(names),[len(v) for v in cells.values()]);out={};raw={};spot={}
    for i,name in enumerate(names):
        ids=[b[1] for b in cells[(i//c,i%c)]];ys,xs=np.nonzero(np.isin(lab,ids));y0,y1,x0,x1=max(0,ys.min()-1),ys.max()+2,max(0,xs.min()-1),xs.max()+2
        m=np.pad(np.isin(lab[y0:y1,x0:x1],ids),1);mm=m.copy()
        for d in((1,0),(-1,0),(0,1),(0,-1)):mm|=np.roll(m,d,(0,1))
        big=np.kron(mm[1:-1,1:-1],np.ones((k,k),bool));al=a[y0*k:y1*k,x0*k:x1*k];o=im.crop((int(x0*k),int(y0*k),int(x0*k+al.shape[1]),int(y0*k+al.shape[0])));o.putalpha(Image.fromarray(np.where(big[:al.shape[0],:al.shape[1]],al,0).astype('uint8')))
        bb=o.getchannel('A').point(lambda v:255*(v>30)).getbbox();o=o.crop(bb);bb=[int(bb[0]+x0*k),int(bb[1]+y0*k),int(bb[2]+x0*k),int(bb[3]+y0*k)];raw[name]=[bb[0],bb[1],bb[2]-bb[0],bb[3]-bb[1]]
        al=np.array(o.getchannel('A'))>60;low=al[int(len(al)*.9):].sum(0);ax=float((low*np.arange(len(low))).sum()/low.sum()/len(low)) # where the feet are, 0 to 1
        if f=='things' or f=='judge' and name[:3]!='fox' or name[-1]=='2':ax=.5
        if name[:-1] in SPOT and name[-1]=='0':spot[name[:-1]]=[[round((2*x-bb[0])/o.width,3),round((2*y-bb[1])/o.height,3)] for x,y in SPOT[name[:-1]]]
        z=SIZE.get(name) or SIZE[f];u={'suspects':.54,'judge':.5}.get(f,.4)
        out[name]=(o.resize((max(1,round(o.width*z)),max(1,round(o.height*z))),Image.LANCZOS),round(ax,3),round(o.height*u,1))
    return out,{f:raw},spot
if __name__=='__main__':
    sp={};raw={};spot={}
    with Pool(3) as p:
        for d,q,t in p.map(cut,list(sheets.items()),1):sp.update(d);raw.update(q);spot.update(t)
    items=sorted(sp.items(),key=lambda t:-t[1][0].height);AW=2900;x=y=rh=0;meta={};at=Image.new('RGBA',(AW,8000))
    for n,(o,ax,hu) in items:
        if x+o.width+12>AW:x=0;y+=rh+12;rh=0
        at.paste(o,(x,y));meta[n]=[x,y,o.width,o.height,ax,hu];x+=o.width+12;rh=max(rh,o.height)
    at=at.crop((0,0,AW,y+rh));assert at.height<=4096,'too tall for some phones'
    b=io.BytesIO();at.save(b,'WEBP',quality=86,method=4);print(at.size,len(b.getvalue())//1024,'KB')
    open(f'{R}/src/assets.js','w').write('window.ASSETS='+json.dumps({'frames':meta,'raw':raw,'spot':spot,'atlas':'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()})+';')
