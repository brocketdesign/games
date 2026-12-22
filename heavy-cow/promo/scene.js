// The farm at night, built only from the game's own art. Used by the posters and the end card of the ad.
const F=ASSETS.frames,LH=352;
function farm(g,at,st,W,H,o){const{gy,s,cx,t=0,lift=0,shipY,shipW=560,k=()=>1,beam=1}=o; // gy: grass line, s: scale, cx: beam centre
 const sky=g.createLinearGradient(0,0,0,gy);sky.addColorStop(0,'#120c3c');sky.addColorStop(.65,'#4a2f8c');sky.addColorStop(1,'#7a4fb0');g.fillStyle=sky;g.fillRect(0,0,W,H);
 let r=7;const R=()=>(r=(r*16807)%2147483647)/2147483647;for(let i=0;i<130;i++){const x=R()*W,y=R()*gy*.75,q=1+R()*2.4;g.globalAlpha=.45+.5*Math.sin(t*2+i)**2;g.fillStyle='#fff';g.beginPath();g.arc(x,y,q*s,0,7);g.fill()}g.globalAlpha=1;
 const im=(n,x,y,h,q={})=>{const f=F[n],w=h*f[2]/f[3];g.save();g.translate(x,y);g.rotate(q.r||0);g.scale((q.f?-1:1)*(q.k??1),q.k??1);g.globalAlpha=q.a??1;if(q.dim)g.filter=`brightness(${q.dim})`;g.drawImage(at,...f,-w/2,q.mid?-h/2:-h,w,h);g.restore()};
 if(o.moon)im('moon',o.moon[0],o.moon[1],o.moon[2]*s,{mid:1,r:-.3});for(const c of o.clouds||[])im('cloud',c[0]+Math.sin(t*.5+c[1])*12,c[1],c[2]*s,{mid:1,a:.35,dim:.75});
 const strip=(i,base,h,x0,dim)=>{const w=h*3072/ASSETS.stripH[i];g.save();g.filter=`brightness(${dim}) saturate(.9)`;for(let n=-1;n<4;n++){const x=x0+n*w;if(x>W||x+w<0)continue;g.save();g.translate(n%2?x+w:x,base-h);g.scale(n%2?-1:1,1);g.drawImage(st,0,LH*(i+1)-ASSETS.stripH[i],3072,ASSETS.stripH[i],-1,0,w+2,h+2);g.restore()}g.restore()};
 strip(0,gy-60*s,250*s,-200,.62);strip(1,gy-10*s,300*s,-500,.66);strip(2,gy+14*s,230*s,-300,.7);
 const P=(n,x,h,q={})=>im(n,cx+x*s,gy+(q.y??6)*s,h*s,q);
 for(const p of o.props)P(p[0],p[1],p[2],{f:p[3],dim:.8});
 g.fillStyle='#2b150c';g.fillRect(0,gy+100*s,W,H);strip(3,gy-12*s+330*s*1.05,330*s*1.05,-120,.95);{const b=gy+(330*1.05-12)*s,f=g.createLinearGradient(0,b-130*s,0,b);f.addColorStop(0,'rgba(43,21,12,0)');f.addColorStop(1,'#2b150c');g.fillStyle=f;g.fillRect(0,b-130*s,W,130*s+4)}
 const top=shipY+(shipW*.78/2-34)*s,wide=250*s;
 if(beam){const b=g.createLinearGradient(0,top,0,gy);b.addColorStop(0,'rgba(190,255,205,.95)');b.addColorStop(1,'rgba(110,255,150,.5)');g.save();g.globalCompositeOperation='screen';g.globalAlpha=beam;g.fillStyle=b;g.beginPath();g.moveTo(cx-80*s,top);g.lineTo(cx+80*s,top);g.lineTo(cx+wide,gy+8*s);g.lineTo(cx-wide,gy+8*s);g.fill();
  for(let i=0;i<5;i++){const q=1-((t*.5+i/5)%1),y=top+(gy-top)*q,w=(80+(250-80)*q)*s;g.globalAlpha=.22*beam;g.fillStyle='#fff';g.beginPath();g.ellipse(cx,y,w,w*.09,0,0,7);g.fill()}g.restore()}
 o.animals.forEach((a,i)=>{const[n,x,h,f,y=0,rot=0]=a;if(k(i)<=.001)return;if(!y){g.fillStyle='rgba(12,8,40,.35)';g.beginPath();g.ellipse(cx+x*s,gy+4*s,h*.62*s*k(i),h*.1*s,0,0,7);g.fill()}im(n,cx+x*s,gy-y*s,h*s,{f,r:rot,k:k(i)})});
 const c=o.cow;if(c)im(c.n||'cow2',cx+(c.x||0)*s,gy-c.y*s,c.h*s,{mid:1,r:c.r||0,f:c.f,k:c.k??1});
 const gl=g.createRadialGradient(cx,shipY,0,cx,shipY,shipW*.9*s);gl.addColorStop(0,'rgba(140,255,170,.38)');gl.addColorStop(1,'rgba(140,255,170,0)');g.fillStyle=gl;g.fillRect(0,0,W,gy);
 im(o.ship||'ship1',cx,shipY,shipW*.78*s,{mid:1,r:o.tilt||0});
 return im}
// big outlined lettering, same as in the game
function words(g,s,x,y,z,c,k=1,rot=0,al='center'){if(k<=0)return;g.save();g.translate(x,y);g.rotate(rot);g.scale(k,k);g.textAlign=al;g.lineJoin='round';g.font=`${z}px "Titan One"`;g.lineWidth=z*.2;g.strokeStyle='#1c1240';g.strokeText(s,0,z*.05);g.strokeText(s,0,0);g.fillStyle=c;g.fillText(s,0,0);g.restore()}
