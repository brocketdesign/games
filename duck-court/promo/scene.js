// The courtroom, built only from the game's own art; used by the posters, the website covers and the end card of the ad.
const SHEET=n=>ASSETS.raw.suspects[n]?'suspects':ASSETS.raw.judge[n]?'judge':'things';
const HH={bread:92,fish:60,cactus:94,trumpet:54,cake:80,umbrella:104,teapot:74,banana:80,lamp:94,melon:70,topper:84,party:94,crown:68,bucket:66,prop:80,glasses:50,tash:31},HB={topper:.9,party:.95,crown:.93,bucket:.9,prop:.86};
const RR=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
// im: {suspects,judge,things} = the full-size sheets. o: fy floor line, s scale, cx centre of the bench, duck pose, dh duck height, rise 0..1, folk [[{sp,hat,face,item},x,y,height,pose,turn]], k(i) pop-in
function court(g,im,W,H,o){const{fy,s,cx,t=0,k=()=>1}=o;
 const dr=(n,x,y,h,q={})=>{const z=q.k??1;if(z<=.01)return;const S=SHEET(n),f=ASSETS.raw[S][n],w=h*f[2]/f[3];g.save();g.translate(x,y);g.rotate(q.r||0);g.scale(q.f?-z:z,z);const b=(q.b??1);g.drawImage(im[S],...f,-w/2,-h*(q.mid?.5:b),w,h);g.restore()},
 shade=(x,y,w,a=.35)=>{g.fillStyle=`rgba(20,4,8,${a})`;g.beginPath();g.ellipse(x,y,Math.max(0,w),Math.max(0,w)*.2,0,0,7);g.fill()};
 const wall=g.createRadialGradient(cx,fy-430*s,0,cx,fy-430*s,Math.max(W,H)*.8);wall.addColorStop(0,'#d63b3c');wall.addColorStop(.45,'#9c1f2a');wall.addColorStop(1,'#4d0d18');g.fillStyle=wall;g.fillRect(0,0,W,H);
 g.save();g.translate(cx,fy-430*s);g.rotate(t*.05);g.fillStyle='rgba(255,190,120,.09)';for(let i=0;i<14;i++){g.rotate(Math.PI/7);g.beginPath();g.moveTo(0,0);g.lineTo(-W*.12,-W*1.7);g.lineTo(W*.12,-W*1.7);g.fill()}g.restore();
 // panels
 const ph=170*s;g.fillStyle='#4a1d15';g.fillRect(0,fy-ph,W,ph);g.fillStyle='#8a4a2e';g.fillRect(0,fy-ph-12*s,W,14*s);for(let x=cx%(150*s)-150*s;x<W;x+=150*s){g.fillStyle='#32110d';RR(g,x+15*s,fy-ph+22*s,120*s,ph-46*s,6*s);g.fill();g.fillStyle='#5e281b';RR(g,x+21*s,fy-ph+28*s,108*s,ph-58*s,5*s);g.fill()}
 // floor in perspective
 g.fillStyle='#d9c7a8';g.fillRect(0,fy,W,H);const rows=7,vy=fy-520*s,yy=i=>fy+((H-fy)+40)*(1.42**i-1)/(1.42**rows-1);for(let r=0;r<rows;r++){const a=yy(r),b=yy(r+1),ka=(a-vy)/(fy-vy),kb=(b-vy)/(fy-vy);for(let c=-26;c<26;c++)if((c+r)&1){const w=92*s;g.fillStyle='#74272a';g.beginPath();g.moveTo(cx+c*w*ka,a);g.lineTo(cx+(c+1)*w*ka,a);g.lineTo(cx+(c+1)*w*kb,b);g.lineTo(cx+c*w*kb,b);g.fill()}}
 const fl=g.createLinearGradient(0,fy,0,H);fl.addColorStop(0,'rgba(40,8,12,.6)');fl.addColorStop(.35,'rgba(40,8,12,0)');g.fillStyle=fl;g.fillRect(0,fy,W,H-fy);
 (o.deco||[]).forEach(([n,x,y,h])=>dr(n,x,y,h));
 const bw=o.bw||760*s,bh=bw*ASSETS.raw.things.bench[3]/ASSETS.raw.things.bench[2],by=fy+34*s,top=by-bh*.94;
 g.save();g.beginPath();g.rect(0,0,W,top+bh*.1);g.clip();dr(o.duck||'raise',cx+(o.dx||0),top+bh*.03+(1-(o.rise??1))*o.dh*1.1+Math.sin(t*2)*3*s,o.dh,{r:Math.sin(t*1.7)*.012});g.restore();
 shade(cx,by,bw*.56,.5);dr('bench',cx,by,bh);if(o.top)o.top(dr,top,bw);
 (o.folk||[]).map((f,i)=>[i,...f]).sort((a,b)=>a[3]-b[3]).forEach(([i,c,a,b,h,p=0,r=0])=>{const z=k(i);if(z<=.01)return;const air=p==2,n=c.sp+p,f=ASSETS.raw.suspects[n],w=h*f[2]/f[3],u=h/210,rr=r+Math.sin(t*3+i)*.02,yb=b-(air?Math.abs(Math.sin(t*4+i))*22*s:0);if(!o.fly)shade(a,b,h*.34*z);g.save();g.translate(a,yb);g.rotate(rr);g.scale(z,z*(1+Math.sin(t*3.2+i*2)*.01));g.drawImage(im.suspects,...f,-w/2,-h,w,h);
  if(!p){const P=ASSETS.spot[c.sp],at=(q,kk,base)=>{const e=ASSETS.raw.things[kk],hh=HH[kk]*u,ww=hh*e[2]/e[3],ho=kk=='bucket'?148/222:1;g.drawImage(im.things,e[0],e[1],e[2],e[3]*(kk=='bucket'?1:1),(q[0]-.5)*w-ww/2,(q[1]-1)*h-hh*base,ww,hh)};if(c.face)at(P[c.face=='tash'?2:1],c.face,.5);if(c.hat)at(P[0],c.hat,HB[c.hat]);if(c.item)at(P[3],c.item,.5)}g.restore()});
 return dr}
// big outlined lettering, same as in the game
function words(g,s,x,y,z,c,k=1,rot=0,al='center'){if(k<=0)return;g.save();g.translate(x,y);g.rotate(rot);g.scale(k,k);g.textAlign=al;g.lineJoin='round';g.font=`${z}px "Alfa Slab One"`;g.lineWidth=z*.2;g.strokeStyle='#2c0f14';g.strokeText(s,0,z*.05);g.strokeText(s,0,0);g.fillStyle=c;g.fillText(s,0,0);g.restore()}
