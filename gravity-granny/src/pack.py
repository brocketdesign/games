# Cuts the art sheets into sprites, packs one atlas + the four landscape strips, writes src/assets.js
import base64,io,json,os
from multiprocessing import Pool
import numpy as np
from PIL import Image,ImageDraw,ImageFont
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GR='knit grip fright dizzy cheer pants tea point'.split() # the eight grannies: same chair, same place
sheets={'chars':(4,4,GR+'doris0 doris1 doris2 bird4 bird0 bird1 bird2 bird3'.split()),
'things':(5,5,"pot gold blue fire0 fire1 storm cloud balloon tramp undies tower church water house chimney cottage shop tree . lamp hall pole wash bush fence".split())}
# size in the atlas of a whole cell
CELL={'doris':440,'bird':250,'pot':190,'gold':190,'blue':190,'fire':300,'storm':400,'cloud':420,'balloon':512,'tramp':420,'undies':200,'pole':420,'wash':512,'bush':330,'fence':300,'tree':470,'lamp':420,'hall':800}
def cut(job):
    f,(c,r,names)=job;im=Image.open(f'{R}/art/{f}.webp').convert('RGBA');W,H=im.size;k=8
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
    print(f,len(cells),'of',len(names));out={};raw={}
    for i,name in enumerate(names):
        if name=='.':continue
        g=cells[(i//c,i%c)]
        if name[:4]=='bird' and name!='bird4':g=[max(g)] # a loose feather belongs to the row above
        m=np.isin(lab,[b[1] for b in g]);mm=m.copy()
        for d in((1,0),(-1,0),(0,1),(0,-1)):mm|=np.roll(m,d,(0,1))
        big=np.kron(mm,np.ones((k,k),bool));A=np.zeros_like(a);A[:big.shape[0],:big.shape[1]]=np.where(big,a[:big.shape[0],:big.shape[1]],0)
        o=im.copy();o.putalpha(Image.fromarray(A.astype('uint8')));bb=o.getchannel('A').point(lambda v:255*(v>30)).getbbox();o=o.crop(bb)
        if name in GR:raw[name]=[bb[0],bb[1],bb[2]-bb[0],bb[3]-bb[1]]
        if name[:4]=='fire':o=o.crop((0,round(o.height*(.245 if name=='fire0' else .165)),o.width,o.height)) # without the nozzle
        if name in GR:z=440*c/W
        else:z=(CELL.get(name) or CELL.get(name[:-1]) or 512)*c/W
        z=min(z,1);out[name]=o.resize((max(1,round(o.width*z)),max(1,round(o.height*z))),Image.LANCZOS)
    return out,raw
def uri(im,q):
    b=io.BytesIO();im.save(b,'WEBP',quality=q,method=6);print(im.size,len(b.getvalue())//1024,'KB');return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
if __name__=='__main__':
    sp={};raw={}
    with Pool(2) as p:
        for d,q in p.map(cut,list(sheets.items()),1):sp.update(d);raw.update(q)
    # line the grannies up on the rocket's fin (left) and the chair's feet (bottom)
    cw=max(sp[n].width for n in GR);ch=max(sp[n].height for n in GR)
    for n in GR:o=Image.new('RGBA',(cw,ch));o.paste(sp[n],(0,ch-sp[n].height));print(n,sp[n].size);sp[n]=o
    F=ImageFont.truetype(f'{R}/src/LilitaOne.ttf',74) # numbers for the bingo balls
    for d in '0123456789':
        b=F.getbbox(d);o=Image.new('RGBA',(b[2]-b[0]+4,58));ImageDraw.Draw(o).text((2-b[0],56-F.getbbox('8')[3]),d,font=F,fill=(59,26,74,255));sp['n'+d]=o
    items=sorted(sp.items(),key=lambda t:-t[1].height);AW=2900;x=y=rh=0;meta={};at=Image.new('RGBA',(AW,8000))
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
    LH=420;S=Image.new('RGBA',(3072,LH*4));hs=[]
    for i,(p0,p1) in enumerate(b):o=L.crop((0,p0+2*(i==3),L.width,p1-4)).resize((3072,p1-4-p0));S.paste(o,(0,LH*(i+1)-o.height));hs.append(o.height)
    open(f'{R}/src/assets.js','w').write('window.ASSETS='+json.dumps({'frames':meta,'raw':raw,'atlas':uri(at,86),'strips':uri(S,82),'stripH':hs})+';')
    if os.environ.get('PEEK'):bg=Image.new('RGBA',at.size,(90,130,170,255));bg.alpha_composite(at);bg.convert('RGB').resize((at.width//2,at.height//2)).save(os.environ['PEEK'])
