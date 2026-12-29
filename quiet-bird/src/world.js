// Everything you see, built from simple shapes. The lake is y = 0, the bird flies along x = 0 towards -z.
const hex=h=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];
const dice=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// materials: 0 plain, 1 leaves, 2 rock with moss, 3 ground, 4 lamp, 5 feathers, 6 shiny
class Shape{
 constructor(){this.v=[];this.m=M4.id();this.col=[1,1,1];this.sway=0;this.mat=0}
 paint(h,mat=0,sway=0){this.col=typeof h=='string'?hex(h):h;this.mat=mat;this.sway=sway;return this}
 at(f,...ms){const o=this.m;for(const m of ms)this.m=M4.mul(this.m,m);f(this);this.m=o;return this}
 p(a,n,c=this.col,sw=this.sway){const m=this.m,[x,y,z]=a,[i,j,k]=n,nx=(m[5]*m[10]-m[9]*m[6])*i+(m[9]*m[2]-m[1]*m[10])*j+(m[1]*m[6]-m[5]*m[2])*k,ny=(m[8]*m[6]-m[4]*m[10])*i+(m[0]*m[10]-m[8]*m[2])*j+(m[4]*m[2]-m[0]*m[6])*k,nz=(m[4]*m[9]-m[8]*m[5])*i+(m[8]*m[1]-m[0]*m[9])*j+(m[0]*m[5]-m[4]*m[1])*k,l=Math.hypot(nx,ny,nz)||1;
  this.v.push(m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14],nx/l,ny/l,nz/l,c[0],c[1],c[2],sw,this.mat)}
 tri(a,b,c,na,nb=na,nc=na){this.p(a,na);this.p(b,nb);this.p(c,nc)}
 quad(a,b,c,d,na,nb=na,nc=na,nd=na){this.tri(a,b,c,na,nb,nc);this.tri(a,c,d,na,nc,nd)}
 // a surface from f(u,v) -> point, with smooth normals and an optional colour per point
 skin(f,nu,nv,colf,out){const P=[],e=.001;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,a=f(u,v),b=f(u+e,v),c=f(u,Math.min(v+e,1)),c0=v+e>1?f(u,v-e):a,x=b.map((q,k)=>q-a[k]),y=c.map((q,k)=>q-c0[k]);let n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],l=Math.hypot(...n);n=l<1e-12?[0,v<.5?-1:1,0]:n.map(q=>q/l);const o=out(a);if(n[0]*o[0]+n[1]*o[1]+n[2]*o[2]<0)n=n.map(q=>-q);P.push([a,n,colf?colf(a,n):this.col])}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=P[j*(nu+1)+i],b=P[j*(nu+1)+i+1],d=P[(j+1)*(nu+1)+i],c=P[(j+1)*(nu+1)+i+1];for(const q of[a,b,c,a,c,d])this.p(...q)}return this}
 ball(r=1,seg=14,colf){return this.skin((u,v)=>{const a=u*TAU,b=(v-.5)*Math.PI;return[Math.cos(a)*Math.cos(b)*r,Math.sin(b)*r,Math.sin(a)*Math.cos(b)*r]},seg,seg>>1,colf,a=>a)}
 // a bent tube through points [x,y,z,radius]
 tube(pts,seg=7){for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];for(let k=0;k<seg;k++){const f=(q,k)=>{const t=k/seg*TAU;return[q[0]+Math.cos(t)*q[3],q[1],q[2]+Math.sin(t)*q[3]]},n=k=>[Math.cos(k/seg*TAU),.1,Math.sin(k/seg*TAU)];this.quad(f(a,k),f(b,k),f(b,k+1),f(a,k+1),n(k),n(k),n(k+1),n(k+1))}}return this}
 // a cloud of leaves: every leaf is lit as part of the round shape, which gives a soft, painted look
 leaves(R,n,cols,size,r,sway=.5){const K=cols.map(hex),keep=this.sway;for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,a=i*2.39996+r()*.6,q=Math.sqrt(1-y*y),d=[Math.cos(a)*q,y,Math.sin(a)*q],k=R*(.72+.36*r()),c=[d[0]*k,d[1]*k*.86,d[2]*k],s=size*(.65+.7*r());
   const t=r()*TAU,u=[Math.cos(t),r()-.5,Math.sin(t)],w=[u[1]*d[2]-u[2]*d[1]+.01,u[2]*d[0]-u[0]*d[2],u[0]*d[1]-u[1]*d[0]],l=Math.hypot(...w),W=w.map(x=>x/l*s*.55),U=u.map((x,j)=>(x*.8+d[j]*.45)*s);
   const lit=.55+.45*(k/R-.72)/.36,dn=.72+.28*(d[1]*.5+.5),b=K[Math.floor(r()*K.length)].map(x=>x*Math.min(1.05,lit*dn+.12*r())),nn=[d[0],d[1]*.9+.25,d[2]];this.col=b;this.sway=sway*(.6+.8*r());
   this.quad([c[0]-U[0],c[1]-U[1],c[2]-U[2]],[c[0]+W[0],c[1]+W[1],c[2]+W[2]],[c[0]+U[0],c[1]+U[1],c[2]+U[2]],[c[0]-W[0],c[1]-W[1],c[2]-W[2]],nn)}this.sway=keep;return this}
 disc(r,seg,y=0){for(let i=0;i<seg;i++){const a=i/seg*TAU,b=(i+1)/seg*TAU;this.tri([0,y,0],[Math.cos(a)*r,y,Math.sin(a)*r],[Math.cos(b)*r,y,Math.sin(b)*r],[0,1,0])}return this}
}
const GREEN=['#7fb23c','#5f9a33','#93c24a','#4d8a35'],PINK=['#f7b3cb','#ffd0df','#ee94b6','#ffe3ea'],PINE=['#3d7a45','#2f6a40','#4d8c4a'],GOLD=['#e8b23f','#f2c95c','#d9922f'];
const wob=(a,y,s)=>Math.sin(a*3+s+y*.7)*.5+Math.sin(a*5-s*2+y*1.3)*.3+Math.sin(a*2+y*2.4+s*3)*.35;

/* ---------- plants ---------- */
function treeShape(kind,seed,q=1){const s=new Shape,r=dice(seed),bark=kind=='pink'?'#6d4a42':'#7b5a3e';s.paint(bark);
 if(kind=='pine'){s.tube([[0,-.4,0,.24],[0,5.4,0,.06]],6);for(let i=0;i<6;i++){const y=1.1+i*.82,R=1.55-i*.23;s.paint('#3d7a45',1);s.at(s=>s.leaves(R,Math.round((150-i*17)*q),PINE,.46/Math.sqrt(q),r,.25),M4.move(0,y,0),M4.size(1,.42,1))}return s}
 const cols=kind=='pink'?PINK:kind=='gold'?GOLD:GREEN,lean=(r()-.5)*.9;s.tube([[0,-.5,0,.34],[lean*.35,.7,.05,.22],[lean*.8,1.7,.15,.17],[lean,2.6,.1,.1]],7);
 const blobs=[[lean,3.7,0,1.45]];for(let i=0;i<5;i++){const a=i/5*TAU+r(),d=1.05+r()*.45,y=2.5+r()*1.1;blobs.push([lean+Math.cos(a)*d,y,Math.sin(a)*d,.8+r()*.42]);s.paint(bark).tube([[lean*.7,1.5,.1,.1],[lean+Math.cos(a)*d*.8,y-.2,Math.sin(a)*d*.8,.04]],5)}
 for(const[x,y,z,R]of blobs){s.paint(cols[1],1);s.at(s=>s.leaves(R,Math.round(150*R*R*q),cols,.34/Math.sqrt(q),r),M4.move(x,y,z))}return s}
function bushShape(seed,cols=GREEN){const s=new Shape,r=dice(seed);for(const[x,z,R]of[[0,0,.62],[.55,.2,.45],[-.5,.15,.42]]){s.paint(cols[0],1);s.at(s=>s.leaves(R,44,cols,.31,r,.25),M4.move(x,R*.5,z))}return s}
function grassShape(seed){const s=new Shape,r=dice(seed);for(let i=0;i<7;i++){const a=r()*TAU,d=r()*.3,x=Math.cos(a)*d,z=Math.sin(a)*d,h=.45+r()*.55,b=r()*TAU,w=.045,k=.16+r()*.2,c=hex(['#5c8f2c','#79a83a','#91b848'][i%3]),lo=c.map(v=>v*.62),n=[Math.cos(b)*.3,.95,Math.sin(b)*.3],ox=Math.cos(b),oz=Math.sin(b);s.paint(c,1);s.p([x-oz*w,0,z+ox*w],n,lo,0);s.p([x+oz*w,0,z-ox*w],n,lo,0);s.p([x+ox*k,h,z+oz*k],n,c,.55)}return s}
function flowerShape(seed,col,heart='#ffd84d'){const s=new Shape,r=dice(seed);for(let i=0;i<5;i++){const a=r()*TAU,d=r()*.42,h=.35+r()*.4,x=Math.cos(a)*d,z=Math.sin(a)*d;s.paint('#5f8f35',1);s.p([x-.02,0,z],[0,1,0],undefined,0);s.p([x+.02,0,z],[0,1,0],undefined,0);s.p([x,h,z],[0,1,0],undefined,.4);
  s.paint(col,1,.4);for(let k=0;k<5;k++){const b=k/5*TAU+a,f=(q,l,y)=>[x+Math.cos(b+q)*l,h+y,z+Math.sin(b+q)*l];s.tri([x,h,z],f(-.5,.14,.04),f(.5,.14,.04),[0,1,0])}s.paint(heart,1,.4).at(s=>s.disc(.05,3),M4.move(x,h+.035,z))}return s}
// lupins: the tall purple ones
function spikeShape(seed,cols=['#8f6fd1','#b18be6','#d6b3f2']){const s=new Shape,r=dice(seed);for(let i=0;i<3;i++){const x=(r()-.5)*.7,z=(r()-.5)*.7,h=.8+r()*.6;s.paint('#5f8f35',1);s.p([x-.03,0,z],[0,1,0],undefined,0);s.p([x+.03,0,z],[0,1,0],undefined,0);s.p([x,h,z],[0,1,0],undefined,.5);s.paint(cols[0],1);s.at(s=>s.leaves(.13,17,cols,.125,r,.5),M4.move(x,h*.78,z),M4.size(1,2.9,1))}return s}
function reedShape(seed){const s=new Shape,r=dice(seed);for(let i=0;i<8;i++){const x=(r()-.5)*.8,z=(r()-.5)*.8,h=1.3+r()*1.1,a=r()*TAU,k=.12+r()*.25,c=hex(i%2?'#7d9a45':'#5f8638');s.paint(c,1);const n=[Math.cos(a)*.4,.8,Math.sin(a)*.4];s.p([x-Math.sin(a)*.04,-.6,z+Math.cos(a)*.04],n,c.map(v=>v*.6),0);s.p([x+Math.sin(a)*.04,-.6,z-Math.cos(a)*.04],n,c.map(v=>v*.6),0);s.p([x+Math.cos(a)*k,h,z+Math.sin(a)*k],n,c,.8);
  if(i<3){s.paint('#7a4a2a',1,.5).at(s=>s.ball(.07,6),M4.move(x,h*.86,z),M4.size(1,3,1));s.paint('#8a9a50',1,.4).tube([[x,-.6,z,.018],[x,h*.86,z,.015]],3)}}return s}
function lilyShape(seed,flower){const s=new Shape,r=dice(seed);for(let i=0;i<4;i++){const a=i*1.7+r(),d=i?.55+r()*.35:0,R=.34+r()*.22,x=Math.cos(a)*d,z=Math.sin(a)*d,o=r()*TAU;s.paint(['#5b9a45','#6fae4c','#4b8a48'][i%3],1);const y=.035+i*.004;for(let k=0;k<11;k++){const f=q=>[x+Math.cos(o+q)*R,y+.012,z+Math.sin(o+q)*R];s.tri([x,y,z],f(k/11*5.7),f((k+1)/11*5.7),[0,1,0])}}
 if(flower)for(let q=0;q<3;q++)for(let k=0;k<8;k++){const a=k/8*TAU+q*.4,l=.27-q*.06,y=.06+q*.09,f=(b,m,h)=>[Math.cos(a+b)*l*m,.05+h,Math.sin(a+b)*l*m];s.paint(['#f6a9c4','#fbc9da','#fff0f3'][q],1);s.quad([0,.05,0],f(-.38,.62,y*.6),f(0,1,y),f(.38,.62,y*.6),[Math.cos(a)*-.3,.9,Math.sin(a)*-.3])}
 if(flower)s.paint('#ffd45a',1).at(s=>s.ball(.055,6),M4.move(0,.17,0));return s}
function rockShape(seed,seg=12){const s=new Shape;s.paint('#8f8b84',2);return s.skin((u,v)=>{const a=u*TAU,b=(v-.5)*Math.PI,k=1+.16*wob(a,Math.sin(b)*2,seed);return[Math.cos(a)*Math.cos(b)*k,Math.sin(b)*.62*k,Math.sin(a)*Math.cos(b)*k*.85]},seg,seg>>1,null,a=>a)}
// a paper lamp that floats on the lake and glows at night
function lampShape(){const s=new Shape;s.paint('#6b4a35').at(s=>s.disc(.3,8),M4.move(0,.07,0));const f=(k,y,r)=>[Math.cos(k*Math.PI/3)*r,y,Math.sin(k*Math.PI/3)*r];s.paint('#ffcf86',4);for(let k=0;k<6;k++){const n=[Math.cos((k+.5)*Math.PI/3),.1,Math.sin((k+.5)*Math.PI/3)];s.quad(f(k,.07,.2),f(k,.6,.26),f(k+1,.6,.26),f(k+1,.07,.2),n)}s.paint('#fff0c4',4).at(s=>s.disc(.17,6),M4.move(0,.45,0));return s}

/* ---------- what you fly between ---------- */
const SPR=1.55; // radius of the spire top and the island tip; the game uses it too
// a mossy spire that stands in the lake; its top is y = 0
function spireShape(seed,q=1){const s=new Shape,r=dice(seed*77),H=15;s.paint('#a39a8c',2);const rad=(a,y)=>{const t=-y/H;return(SPR*.93+t*1.5+.25*Math.sin(-y*1.1+seed))*(1+.1*wob(a,y,seed))};
 s.skin((u,v)=>{const a=u*TAU;if(v>.9){const k=(1-v)/.1;return[Math.cos(a)*rad(a,-.25)*k,.12*(1-k*k)-.25*k*k*k,Math.sin(a)*rad(a,-.25)*k]}const y=-H+(H-.25)*(v/.9);return[Math.cos(a)*rad(a,y),y,Math.sin(a)*rad(a,y)]},q<1?10:22,q<1?12:26,(p,n)=>{const g=smooth(-.45,-.1,p[1]);return[mix(.66,.42,g),mix(.62,.6,g),mix(.55,.24,g)]},a=>[a[0],a[1]>-.3?2:0,a[2]]);
 for(let i=0;i<26*q;i++){const a=r()*TAU,d=SPR*Math.sqrt(r())*.92;s.at(s=>{const g=GRASS[i%GRASS.length];stamp(s,i%4==1?(i%8==1?FLOW[0]:FLOW[1]):g)},M4.move(Math.cos(a)*d,-.1,Math.sin(a)*d),M4.ry(r()*6),M4.size(.62))}
 // ivy hanging over the edge
 for(let i=0;i<9;i++){const a=i/9*TAU+r()*.5,l=1+r()*2.2;for(let k=0;k<l*5;k+=q<1?3:1){const y=-.15-k*.2,R=rad(a,y)+.07;s.paint(GREEN[k%4],1,.12);s.at(s=>s.leaves(.13,q<1?3:6,GREEN,q<1?.32:.16,r,.12),M4.move(Math.cos(a+k*.03)*R,y,Math.sin(a+k*.03)*R))}}return s}
// a floating island; its lowest point is y = 0
function islandShape(seed,kind,q=1){const s=new Shape,r=dice(seed*91),H=8.6;s.paint('#a39a8c',2);const R=y=>SPR*.55+Math.pow(clamp(y/H,0,1),.72)*2.15+.16*Math.sin(y*1.7+seed),rad=(a,y)=>R(y)*(1+.13*wob(a,y*.8,seed));
 s.skin((u,v)=>{const a=u*TAU;if(v<.2){const k=v/.2;return[Math.cos(a)*rad(a,.5)*Math.sin(k*1.57),.5*(1-Math.cos(k*1.57)),Math.sin(a)*rad(a,.5)*Math.sin(k*1.57)]}if(v>.88){const k=(1-v)/.12;return[Math.cos(a)*rad(a,H)*k,H+.45*(1-k*k),Math.sin(a)*rad(a,H)*k]}const y=.5+(H-.5)*(v-.2)/.68;return[Math.cos(a)*rad(a,y),y,Math.sin(a)*rad(a,y)]},q<1?12:28,q<1?14:34,(p)=>{const g=smooth(H-.8,H-.15,p[1]);return[mix(.68,.42,g),mix(.62,.6,g),mix(.55,.24,g)]},a=>[a[0],a[1]>H-.05?3:a[1]<.5?-1.5:0,a[2]]);
 s.at(s=>stamp(s,(q<1?TREELO:TREES)[kind]),M4.move(.2,H+.2,0),M4.ry(seed),M4.size(1.05));
 for(let i=0;i<34*q;i++){const a=r()*TAU,d=2.7*Math.sqrt(r());s.at(s=>stamp(s,i%5==1?FLOW[i%2]:GRASS[i%GRASS.length]),M4.move(Math.cos(a)*d,H+.38-d*d*.05,Math.sin(a)*d),M4.ry(r()*6),M4.size(.8))}
 s.at(s=>stamp(s,BUSH),M4.move(-1.4,H+.2,1),M4.size(.9));
 // blossom ropes hanging from the rim, always outside the opening
 const cols=kind=='pink'?PINK:kind=='gold'?GOLD:['#a98be0','#c3a6ee','#8a6fd0','#dcc8f7'];for(let i=0;i<13;i++){const a=i/13*TAU+r()*.3,l=1.6+r()*3.4,q=rad(a,H-.3)+.05;for(let k=0;k<l*4;k+=q<1?2.5:1){const t=k/(l*4);s.paint(cols[0],1);s.at(s=>s.leaves(.2*(1-t*.62),q<1?3:7,k<2?GREEN:cols,q<1?.34:.185,r,.25+t*.9),M4.move(Math.cos(a)*q,H-.1-k*.25,Math.sin(a)*q))}}return s}
const stamp=(s,o)=>{const v=o.v;for(let i=0;i<v.length;i+=11){s.mat=v[i+10];s.p([v[i],v[i+1],v[i+2]],[v[i+3],v[i+4],v[i+5]],[v[i+6],v[i+7],v[i+8]],v[i+9])}};
const GRASS=[1,2,3].map(grassShape),FLOW=[flowerShape(4,'#ffffff'),flowerShape(5,'#ffb3cf'),flowerShape(6,'#ffd34f','#c9791f')],BUSH=bushShape(3),TREES={pink:treeShape('pink',11,.8),green:treeShape('green',12,.8),gold:treeShape('gold',14,.8),pine:treeShape('pine',13)},TREELO={pink:treeShape('pink',11,.2),green:treeShape('green',12,.2),gold:treeShape('gold',14,.2),pine:treeShape('pine',13,.35)};

/* ---------- the valley: repeats every LEN metres, cut in four pieces ---------- */
const LEN=160,CELL=40;
const shore=(z,side)=>9.6+1.5*Math.sin(z*TAU/LEN*2+side*1.3)+1.1*Math.sin(z*TAU/LEN*5+side*4)+.35*Math.sin(z*TAU/LEN*13+side);
function ground(x,z){const side=x<0?-1:1,t=Math.abs(x)-shore(z,side),w=z*TAU/LEN;if(t<0)return Math.max(-1.7,t*.42);
 const hill=smooth(5,46,t)*(9+3.5*Math.sin(w*3+side*2+x*.05)+2.5*Math.sin(w*2-side+x*.09));return 1.25*(1-Math.exp(-t*.34))+.35*Math.sin(x*.5+w*9)*smooth(1,6,t)+hill}
function buildCells(E){const lite=new Map,tiny=new Map,TR=(k,n)=>{const a=treeShape(k,n,1.2);lite.set(a,treeShape(k,n,.42));tiny.set(a,treeShape(k,n,.13));return a},cells=[],XS=[];for(let i=-26;i<=26;i++){const k=i/26;XS.push(Math.sign(k)*(Math.abs(k)*22+Math.pow(Math.abs(k),3.2)*76))}
 const T={pink:[TR('pink',21),TR('pink',22)],green:[TR('green',23),TR('green',24)],gold:[TR('gold',25)],pine:[TR('pine',26)]},reeds=[reedShape(1),reedShape(2)],lily=[lilyShape(1,true),lilyShape(2,false)],rocks=[rockShape(1),rockShape(2.7)],spikes=[spikeShape(1),spikeShape(2,['#e98fb8','#f7b9d2','#ffd9e6'])],lamp=lampShape(),bushes=[bushShape(7),bushShape(8,PINK)],isl=islandShape(5,'green',.3),isl2=islandShape(6,'pink',.3);
 for(let c=0;c<4;c++){const r=dice(100+c),g=new Shape,wt=new Shape,z0=-c*CELL,NZ=20,cell={near:[],mid:[],mid2:[],far:[],cast:[],mirror:[],water:null};g.paint('#6b9a3a',3);
  const nrm=(x,z)=>{const e=.25,a=ground(x-e,z)-ground(x+e,z),b=ground(x,z-e)-ground(x,z+e),l=Math.hypot(a,2*e,b);return[a/l,2*e/l,b/l]};
  for(let j=0;j<NZ;j++)for(let i=0;i<XS.length-1;i++){const P=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>{const x=XS[a],z=z0-b*CELL/NZ;return[x,ground(x,z),z]});g.quad(...P,...P.map(p=>nrm(p[0],p[2])))}
  for(let j=0;j<20;j++)for(let i=0;i<34;i++){const P=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>[(a/34-.5)*30,0,z0-b*2]);wt.v.length;for(const q of[0,1,2,0,2,3])wt.p(P[q],[0,1,0],[-ground(P[q][0],P[q][2]),0,0])}
  cell.water=E.mesh(wt);const gm=E.mesh(g);cell.near.push(gm);cell.mid.push(gm);cell.mid2.push(gm);cell.far.push(gm);cell.mirror.push(gm);
  const bag=new Map,back=new Map,add=(s,x,z,k,o={})=>{const g=lite.has(s)&&Math.abs(x)>27?back:bag;if(!g.has(s))g.set(s,[]);g.get(s).push(x,(o.y??ground(x,z))+(o.up||0),z,k,o.turn??r()*TAU,o.b??.85+r()*.3,0,o.h??1)},side=()=>r()<.5?-1:1,Z=()=>z0-r()*CELL,bank=(t,z,s)=>s*(shore(z,s)+t);
  const big=[],free=(x,z,d)=>big.every(b=>Math.hypot(b[0]-x,b[1]-z)>d)&&big.push([x,z]);
  for(let i=0,n=0;i<140&&n<30;i++){const s=side(),z=Z(),t=2.2+Math.pow(r(),1.4)*50,x=bank(t,z,s);if(!free(x,z,t<12?4.2:3.2))continue;n++;const q=r(),kind=t>26?(q<.6?'pine':q<.85?'green':'gold'):q<.36?'pink':q<.76?'green':q<.86?'gold':'pine',L=T[kind];add(L[n%L.length],x,z,(1.15+r()*.75)*(1+t*.012),{up:-.1})}
  for(let i=0;i<22;i++){const s=side(),z=Z();add(bushes[r()<.75?0:1],bank(1.4+r()*13,z,s),z,.8+r()*.9)}
  for(let i=0;i<26;i++){const s=side(),z=Z();add(rocks[i%2],bank(-1.6+r()*3.4,z,s),z,.3+r()*r()*1.3,{up:-.12})}
  for(let i=0;i<30;i++){const s=side(),z=Z();add(reeds[i%2],bank(-1.1+r()*1.1,z,s),z,.75+r()*.5,{y:0})}
  for(let i=0;i<30;i++){const s=side(),z=Z(),x=s*(shore(z,s)-1-r()*r()*6);add(lily[r()<.45?0:1],x,z,.9+r()*.8,{y:0})}
  for(let i=0;i<4;i++){const z=z0-(i+r())*10,s=i%2?1:-1;add(lamp,s*(3.4+r()*3.2),z,1.15,{y:0,b:1})}
  for(let i=0;i<900;i++){const s=side(),z=Z(),t=.35+r()*r()*24;add(GRASS[i%3],bank(t,z,s),z,.75+r()*.75)}
  for(let i=0;i<150;i++){const s=side(),z=Z(),t=.6+r()*r()*17;add(FLOW[Math.floor(z/7+t/5+99)%3],bank(t,z,s),z,1+r()*.5,{b:1})}
  for(let i=0;i<9;i++){const s=side(),z=Z(),t=.8+r()*8;for(let k=0;k<9;k++){const zz=z+(r()-.5)*4;add(spikes[i%3==2?1:0],bank(Math.max(.5,t+(r()-.5)*3),zz,s),zz,.9+r()*.5,{b:1})}}
  if(c!=1){const s=c%2?-1:1;add(c%2?isl:isl2,s*(24+r()*12),z0-20,1.1+r()*.5,{y:15+r()*6,b:1})}
  const small=new Set([...GRASS,...FLOW,...lily,...reeds,...spikes]);
  for(const[s,l]of bag){const m=E.mesh(s,l),t=lite.has(s),q=t?E.mesh(lite.get(s),l):m,y=t?E.mesh(tiny.get(s),l):m;cell.near.push(m);cell.mid.push(q);if(!GRASS.includes(s)&&!FLOW.includes(s))cell.mid2.push(q);if(!small.has(s)){cell.far.push(y);cell.mirror.push(y)}if(!small.has(s)||reeds.includes(s))cell.cast.push(y)}
  for(const[s,l]of back){const q=E.mesh(lite.get(s),l),y=E.mesh(tiny.get(s),l);cell.near.push(q);cell.mid.push(y);cell.mid2.push(y);cell.far.push(y);cell.mirror.push(y)}
  
  // the ground goes last: most of it is hidden behind plants, so it costs less that way
  for(const k of['near','mid','mid2','far','mirror'])cell[k].push(cell[k].shift());cells.push(cell)}return cells}

/* ---------- birds ---------- */
const BIRDS=[
 {name:'Pip',line:'Small, round, not in a hurry.',cost:0,body:'#f7b433',belly:'#ffd98a',wing:'#e89a25',tip:'#ffcf6a',beak:'#ff8a2b'},
 {name:'Robin',line:'Sings before breakfast.',cost:60,body:'#9a7450',belly:'#ff7a3c',wing:'#7d5b3e',tip:'#b48d64',beak:'#4a3b34'},
 {name:'Brook',line:'The colour of deep water.',cost:180,body:'#4d9fe8',belly:'#f6e3cf',wing:'#2f78c9',tip:'#8fcaf7',beak:'#3d3a45'},
 {name:'Peony',line:'Fell asleep in a flower once.',cost:400,body:'#ff9dbd',belly:'#ffd6e2',wing:'#f47ba3',tip:'#ffc6d8',beak:'#f2a33c'},
 {name:'Snow',line:'Very quiet, even for here.',cost:800,body:'#f7f7fa',belly:'#ffffff',wing:'#dfe5ef',tip:'#ffffff',beak:'#e9a13b'},
 {name:'Dusk',line:'Has seen every evening.',cost:1500,body:'#5a4fa8',belly:'#f2a0b8',wing:'#40388a',tip:'#f7b48a',beak:'#ffc45a'}];
function birdParts(E,b){const B=hex(b.body),Y=hex(b.belly),lerp=(k)=>B.map((v,i)=>mix(v,Y[i],k)),
  body=()=>{const s=new Shape;s.paint(b.body,5);s.at(s=>s.ball(1,30,(p)=>lerp(smooth(.05,-.55,p[1]+p[2]*.45))),M4.move(0,-.02,.05),M4.size(.56,.52,.66));s.at(s=>s.ball(1,26,(p)=>lerp(smooth(-.05,-.6,p[1]+p[2]*.5))),M4.move(0,.4,-.4),M4.size(.43,.42,.42));return s},
  face=new Shape;
 for(const x of[-1,1]){face.paint('#1d1418',6).at(s=>s.ball(.082,12),M4.move(x*.3,.45,-.8));face.paint('#ffffff',4).at(s=>s.ball(.024,6),M4.move(x*.325,.485,-.872));face.paint(b.beak,5).tube([[x*.2,-.52,.2,.03],[x*.2,-.76,.27,.025]],5);for(const t of[-.09,0,.09])face.tube([[x*.2+t*.4,-.74,.26,.022],[x*.2+t*1.3,-.79,.16,.014]],4)}
 face.paint(b.beak,6).at(s=>s.skin((u,v)=>{const a=u*TAU,k=Math.pow(1-v,.75);return[Math.cos(a)*.115*k,Math.sin(a)*.082*k,-v*.27]},12,6,null,a=>[a[0],a[1],-.05]),M4.move(0,.35,-.86));
 // one feather, lying flat, pointing along +x
 const feather=(s,l,w,c1,c2)=>{const n=7,a=hex(c1),c=hex(c2);for(let i=0;i<n;i++){const f=k=>{const t=k/n;return[t*l,w*Math.sin(Math.PI*Math.pow(t,.62))*.5*(t>.98?0:1)+(k==0?w*.2:0),t]},[x0,w0,t0]=f(i),[x1,w1,t1]=f(i+1),q=t=>a.map((v,j)=>mix(v,c[j],t*t)),y=t=>-.1*t*t*l;
   for(const g of[-1,1]){const no=[0,1,g*.35],P=[[x0,y(t0)+.02,0],[x1,y(t1)+.02,0],[x1,y(t1),g*w1],[x0,y(t0),g*w0]],K=[t0,t1,t1,t0];for(const k of[0,1,2,0,2,3])s.p(P[k],no,q(K[k]))}}};
 const wing=(outer)=>{const s=new Shape;s.paint(b.wing,5);if(!outer){for(let i=0;i<5;i++)s.at(s=>feather(s,.78,.27,b.wing,b.tip),M4.move(i*.12,-.012*i,.1+i*.02),M4.ry(-1.25+i*.08));for(let i=0;i<5;i++)s.at(s=>feather(s,.46,.24,b.body,b.wing),M4.move(i*.12,.035-.01*i,.0),M4.ry(-1.2+i*.07));s.paint(b.body,5).at(s=>s.ball(1,12),M4.move(.3,.03,-.03),M4.size(.38,.075,.14))}
  else{for(let i=0;i<7;i++)s.at(s=>feather(s,.8+.16*Math.sin(i/6*2.4+.6),.24,b.wing,b.tip),M4.move(i*.045,-.01*i,.05-i*.02),M4.ry(-1.15+i*.185));for(let i=0;i<5;i++)s.at(s=>feather(s,.44,.22,b.body,b.wing),M4.move(i*.04,.04-.01*i,0),M4.ry(-1.1+i*.24));s.paint(b.body,5).at(s=>s.ball(1,10),M4.move(.12,.02,-.02),M4.size(.2,.06,.11))}return s};
 const tail=new Shape;tail.paint(b.wing,5);for(let i=0;i<7;i++)tail.at(s=>feather(s,.95-.05*Math.abs(i-3),.27,b.wing,b.tip),M4.ry(-Math.PI/2+(i-3)*.23),M4.move(0,.012*(3-Math.abs(i-3)),0));
 const sh=body();return{fur:E.mesh(sh),body:E.mesh(sh),face:E.mesh(face),in:E.mesh(wing(0)),out:E.mesh(wing(1)),tail:E.mesh(tail)}}
// pose: x,y,z, pitch, roll, turn, flap (wing angle), fold (outer part)
function birdList(P,o){const b=all(M4.move(o.x,o.y,o.z),M4.ry(o.turn||0),M4.rz(o.roll||0),M4.rx(o.pitch||0),M4.size(o.k||1)),solid=[[P.body,all(b)],[P.face,b],[P.tail,all(b,M4.move(0,.12,.5),M4.rx(.34+(o.tail||0)))]];
 for(const s of[1,-1]){const i=all(b,M4.size(s,1,1),M4.move(.34,.16,-.14),M4.rx(.36),M4.rz(o.flap),M4.ry(o.sweep||0));solid.push([P.in,i],[P.out,all(i,M4.move(.6,0,0),M4.rz(o.fold),M4.ry((o.sweep||0)*.8))])}return{solid,fur:[[P.fur,b]]}}

/* ---------- the day ---------- */
const DAY=[
 {name:'Morning',az:-40,el:21,sun:[3.3,2.55,1.75],top:[.17,.40,.80],hor:[.86,.80,.70],amb:[.46,.56,.74],gnd:[.30,.27,.20],fog:[.74,.78,.80],night:0},
 {name:'Midday',az:-52,el:44,sun:[2.75,2.45,1.95],top:[.10,.33,.72],hor:[.62,.77,.84],amb:[.40,.52,.68],gnd:[.24,.25,.17],fog:[.60,.74,.80],night:0},
 {name:'Golden hour',az:-30,el:14,sun:[4.0,2.2,.95],top:[.24,.34,.62],hor:[1.02,.68,.38],amb:[.50,.47,.58],gnd:[.36,.26,.18],fog:[.95,.68,.45],night:0},
 {name:'Dusk',az:-24,el:8,sun:[2.5,1.05,.75],top:[.13,.13,.38],hor:[.86,.42,.44],amb:[.40,.35,.56],gnd:[.26,.18,.22],fog:[.62,.38,.48],night:.45},
 {name:'Night',az:-34,el:30,sun:[.50,.68,1.05],top:[.012,.03,.105],hor:[.07,.14,.28],amb:[.13,.20,.36],gnd:[.07,.09,.13],fog:[.075,.14,.25],night:1}];
function skyAt(t){const n=DAY.length,i=((Math.floor(t)%n)+n)%n,a=DAY[i],b=DAY[(i+1)%n],k=smooth(.45,1,t-Math.floor(t)),m=(p,q)=>Array.isArray(p)?p.map((v,j)=>mix(v,q[j],k)):mix(p,q,k);let dip=1;if(i>=3)dip=1-.8*Math.pow(Math.sin(Math.PI*k),2);
 const az=m(a.az,b.az)*Math.PI/180,el=m(a.el,b.el)*Math.PI/180;return{name:DAY[k>.5?(i+1)%n:i].name,D:[Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el)],sunC:m(a.sun,b.sun).map(v=>v*dip),topC:m(a.top,b.top),horC:m(a.hor,b.hor),ambS:m(a.amb,b.amb),ambG:m(a.gnd,b.gnd),fogC:m(a.fog,b.fog),night:m(a.night,b.night)}}
// everything still in view from the camera at z, as lists for the engine
function valley(cells,camZ,o,far=5){const c0=Math.floor(-(camZ+8)/CELL);for(let i=0;i<far+1;i++){const c=c0+i,q=cells[((c%4)+4)%4],x=M4.move(0,0,-Math.floor(c/4)*LEN);for(const m of i<2?q.near:i<3?q.mid:i<4?q.mid2:q.far)o.solid.push([m,x]);if(i<4)for(const m of q.mirror)o.mirror.push([m,x]);if(i<3)for(const m of q.cast)o.shadow.push([m,x]);o.water.push([q.water,x])}}
