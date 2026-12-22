# Cuts the art sheets into sprites and animation frames, packs one atlas + one ground image, writes src/assets.js
import base64,io,json,os
from multiprocessing import Pool
import numpy as np
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# sheet: columns, rows, biggest side in the atlas, names cell by cell
sheets={
'characters':(5,5,230,"chef_s chef_f chef_b hunter porter c1 c2 c3 c4 c5 c6 c7 cashier guard drone blob hopper bear yak rex imp brute saucer captain cat".split()),
'props':(5,5,190,"meat steak fruit soda prime burger coins coin crate barrel bush bush0 tree palm shroom rock spire ice lava gems pylon turret turret2 lamp stool".split()),
'stations':(4,4,330,"grill sodam burgerm workshop counter0 counter1 counter2 pod dish diner1 diner2 diner3 ship rocket mother vault".split()),
# animation sheets: name:frame. Frames of one name are lined up with each other and share one size
'walk-chef':(6,4,0,[f'{n}:{i}' for n in('Wchef_s','Wchef_f','Wchef_b') for i in range(6)]+['Wchef_s:6','Wchef_s:7','Wchef_f:6','Wchef_f:7','Wchef_s:8','Wchef_f:8']),
'walk-guests':(8,4,0,[f'W{n}:{i}' for n in'c1 c2 c3 c4 c5 c6 c7 imp'.split() for i in range(4)]),
'walk-beasts':(8,4,0,[f'W{n}:{i}' for n in'blob hopper bear yak rex brute captain cat'.split() for i in range(4)]),
'effects':(6,6,0,[f'X{n}:{i}' for n in'boom hit steam flame coin star'.split() for i in range(6)])}
FRAMEH={'Wchef_s':210,'Wchef_f':210,'Wchef_b':210,'Wblob':110,'Wcat':110,'Wbear':170,'Wyak':180,'Wrex':200,'Wbrute':200,'Wcaptain':210,'Whopper':120,'Wimp':140,'Xcoin':64,'Xflame':130}
def cut(job):
    f,(c,r,mx,names)=job;im=Image.open(f'{R}/art/{f}.png').convert('RGBA');W,H=im.size;k=8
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
        if len(pts)<(2 if f=='effects' else 6):continue
        q=np.array(pts);cx,cy=(q.min(0)+q.max(0))[::-1]/2
        cells.setdefault((int(cy*r/s.shape[0]),min(c-1,int(cx*c/s.shape[1]))),[]).append((n,*q.min(0),*q.max(0)))
    print(f,len(cells),'of',len(names));out={}
    for i,name in enumerate(names):
        g=cells[(i//c,i%c)];y0=max(0,min(b[1] for b in g)-1);x0=max(0,min(b[2] for b in g)-1);y1=max(b[3] for b in g)+2;x1=max(b[4] for b in g)+2
        m=np.pad(np.isin(lab[y0:y1,x0:x1],[b[0] for b in g]),1);mm=m.copy()
        for d in((1,0),(-1,0),(0,1),(0,-1)):mm|=np.roll(m,d,(0,1))
        big=np.kron(mm[1:-1,1:-1],np.ones((k,k),bool));o=im.crop((x0*k,y0*k,x0*k+big.shape[1],y0*k+big.shape[0]))
        o.putalpha(Image.fromarray((np.array(o.getchannel('A'))*big).astype('uint8')))
        t=o.getchannel('A').point(lambda v:255*(v>30)).getbbox();o=o.crop(t)
        if mx:o.thumbnail((560,840) if name=='mother' else (mx,mx*1.5))
        out[name]=(o,y0*k+t[1]-i//c*H/r) # also: how far below the top of its cell it starts
    return out
def anchor(o,n): # the point that must stay still from frame to frame: head for walkers, middle for effects
    a=np.array(o.getchannel('A')).astype(float)
    if n[0]=='X' or n in('Wchef_f:8','Wchef_s:8'):return o.width/2
    if n[:5]=='Wchef':h=a[int(a.shape[0]*.02):int(a.shape[0]*.2)] # the hat
    elif n[:6]=='Wbrute':h=a[:int(a.shape[0]*.2)] # the bandana, not the swinging hammer
    elif n[:7]=='Whopper':h=a[int(a.shape[0]*.5):] # the body, not the ears
    else:h=a[:int(a.shape[0]*.55)]
    return float((h.sum(0)*np.arange(a.shape[1])).sum()/h.sum())
def uri(im,q):
    b=io.BytesIO();im.save(b,'WEBP',quality=q,method=4);print(im.size,len(b.getvalue())//1024,'KB');return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
if __name__=='__main__':
    raw={}
    with Pool(4) as p:
        for d in p.map(cut,sorted(sheets.items(),key=lambda t:-len(t[1][3])),1):raw.update(d)
    sp={n:o for n,(o,_) in raw.items() if ':' not in n};anim={}
    for g in sorted({n.split(':')[0] for n in raw if ':' in n}):
        fr=[(n,*raw[n]) for n in sorted((n for n in raw if n.startswith(g+':')),key=lambda n:int(n.split(':')[1]))]
        L=max(anchor(o,n) for n,o,_ in fr);Rr=max(o.width-anchor(o,n) for n,o,_ in fr);w=int(2*max(L,Rr))+4
        mode='top' if g=='Xflame' else 'mid' if g in('Xboom','Xhit','Xcoin','Xstar') else 'cell' if g in('Whopper','Xsteam') else 'foot'
        floor=max(y+o.height for _,o,y in fr);h=max(o.height+(floor-y-o.height if mode=='cell' else 0) for _,o,y in fr);h=int(h)+4
        base=fr[0][1].height;q=FRAMEH.get(g,170)/(base if g[0]=='W' else h)
        for n,o,y in fr:
            c=Image.new('RGBA',(w,h));ty={'top':2,'mid':(h-o.height)//2,'foot':h-o.height,'cell':int(h-(floor-y-o.height)-o.height)}[mode];c.paste(o,(int(w/2-anchor(o,n)),max(0,ty)))
            sp[n]=c.resize((max(1,round(w*q)),max(1,round(h*q))),Image.LANCZOS)
        anim[g]=round(h/base,4) # frame height compared with the standing character
    items=sorted(sp.items(),key=lambda t:-t[1].height);AW=3000;x=y=rh=0;meta={};at=Image.new('RGBA',(AW,8000))
    for n,o in items:
        if x+o.width+12>AW:x=0;y+=rh+12;rh=0
        at.paste(o,(x,y));meta[n]=[x,y,o.width,o.height];x+=o.width+12;rh=max(rh,o.height)
    at=at.crop((0,0,AW,y+rh));assert at.height<=4096,'too tall for some phones'
    g=Image.open(f'{R}/art/ground.png').convert('RGB');G=Image.new('RGB',(9*512,512));t=g.width//3
    for i in range(9):b=8;G.paste(g.crop((i%3*t+b,i//3*t+b,i%3*t+t-b,i//3*t+t-b)).resize((512,512),Image.LANCZOS),(i*512,0))
    open(f'{R}/src/assets.js','w').write('window.ASSETS='+json.dumps({'frames':meta,'anim':anim,'atlas':uri(at,84),'ground':uri(G,78)})+';')
    at.save('/tmp/ag-atlas.png') if os.environ.get('DEBUG_ATLAS') else None
