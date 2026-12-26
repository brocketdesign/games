// The garden under a blueprint sky. Built only from the game's own art; used by the posters, the website covers and the first and last scene of the ad.
const SHEET=n=>ASSETS.raw.gnomes[n]?'gnomes':ASSETS.raw.moles[n]?'moles':'things';
// im: {gnomes,moles,things} = the full-size sheets. o.gy: where the fence stands, o.s: scale, o.cx: centre, o.bp: 0 = blue sky, 1 = blueprint, o.k(i): pop-in of the i-th figure
function garden(g,im,W,H,o){const{gy,s,cx,t=0,bp=1,k=()=>1}=o;
 const dr=(n,x,y,h,q={})=>{const z=q.k??1;if(z<=.01)return;const S=SHEET(n),f=ASSETS.raw[S][n],w=h*f[2]/f[3];g.save();g.translate(x,y);g.rotate(q.r||0);g.scale(q.f?-z:z,z);g.drawImage(im[S],...f,-w/2,q.mid?-h/2:-h,w,h);g.restore()},
 shade=(x,y,w,a=.28)=>{g.fillStyle=`rgba(8,30,40,${a})`;g.beginPath();g.ellipse(x,y,Math.max(0,w),Math.max(0,w)*.26,0,0,7);g.fill()};
 let c=g.createLinearGradient(0,0,0,gy);c.addColorStop(0,'#49b4f2');c.addColorStop(1,'#c4ecff');g.fillStyle=c;g.fillRect(0,0,W,H);
 if(bp>0){g.save();g.globalAlpha=bp;c=g.createLinearGradient(0,0,0,gy);c.addColorStop(0,'#1546a0');c.addColorStop(1,'#2f7ce0');g.fillStyle=c;g.fillRect(0,0,W,gy);for(const[d,a,w]of[[22*s,.10,1],[110*s,.24,2.2]]){g.strokeStyle=`rgba(255,255,255,${a})`;g.lineWidth=w*s;g.beginPath();for(let x=(cx%d);x<W;x+=d){g.moveTo(x,0);g.lineTo(x,gy)}for(let y=gy%d;y<gy;y+=d){g.moveTo(0,y);g.lineTo(W,y)}g.stroke()}g.restore()}
 if(o.bh){const r=o.rise??1;dr('bust',cx+(o.bx||0),gy+o.bh*.06+(1-r)*o.bh*1.1+Math.sin(t*2)*4*s,o.bh,{r:Math.sin(t*1.4)*.012})}
 g.fillStyle='#2f8f58';g.fillRect(0,gy-30*s,W,H);
 const row=['bush','shed','tree','bush','glass','tree','cot','bush','tree','shed','bush','glass'],Z={shed:180,tree:200,glass:185,cot:210,bush:92};let x=-70*s;for(let i=0;x<W+80*s;i++){const n=row[(i+(o.off||0))%12],h=Z[n]*s,f=ASSETS.raw.things[n],w=h*f[2]/f[3];if(!(o.gap&&Math.abs(x+w/2-cx-(o.bx||0))<o.gap*s&&n!='bush'))dr(n,x+w/2,gy+(n=='bush'?14:0)*s,h);x+=w*.95}
 c=g.createLinearGradient(0,gy,0,H);c.addColorStop(0,'#38a363');c.addColorStop(1,'#4fc274');g.fillStyle=c;g.fillRect(0,gy+8*s,W,H);
 g.save();g.beginPath();g.rect(0,gy+8*s,W,H);g.clip();g.lineWidth=46*s;g.strokeStyle='rgba(12,90,60,.16)';for(let i=1;i<9;i++){g.beginPath();g.ellipse(cx,o.by,i*150*s,i*66*s,0,0,7);g.stroke()}g.restore();
 const fh=64*s,fw=fh*ASSETS.raw.things.fence[2]/ASSETS.raw.things.fence[3]*.985;for(let a=-20*s;a<W+fw;a+=fw)dr('fence',a+fw/2,gy+30*s,fh);
 // the flowerbed
 const bw=o.bw*s,bh=bw*.36;g.fillStyle='rgba(8,50,40,.3)';g.beginPath();g.ellipse(cx,o.by+10*s,bw*1.12,bh*1.2,0,0,7);g.fill();g.fillStyle='#e6ddcb';g.beginPath();g.ellipse(cx,o.by,bw*1.07,bh*1.12,0,0,7);g.fill();g.strokeStyle='#a99d88';g.lineWidth=3*s;for(let i=0;i<30;i++){const a=i/30*6.283;g.beginPath();g.moveTo(cx+Math.cos(a)*bw*.99,o.by+Math.sin(a)*bh);g.lineTo(cx+Math.cos(a)*bw*1.07,o.by+Math.sin(a)*bh*1.12);g.stroke()}g.fillStyle='#6b4429';g.beginPath();g.ellipse(cx,o.by,bw,bh,0,0,7);g.fill();
 // plans on the lawn: [from x, from y, to flower x, to flower y, bend]
 if(o.lines)for(const[a,b,c2,d,e=0,col='#fff']of o.lines){const L=o.lt??1;g.save();g.lineCap='round';for(const[st,w]of[['rgba(14,40,90,.55)',15],[col,8]]){g.strokeStyle=st;g.lineWidth=w*s;g.setLineDash([24*s,24*s]);g.lineDashOffset=-t*60*s;g.beginPath();const n=30;for(let i=0;i<=n*L;i++){const u=i/n,v=1-u,mx=(a+c2)/2+e,my=(b+d)/2,X=v*v*a+2*u*v*mx+u*u*c2,Y=v*v*b+2*u*v*my+u*u*d;i?g.lineTo(X,Y):g.moveTo(X,Y)}g.stroke()}g.restore()}
 const L=[];(o.flowers||[[-.72,-.1],[-.4,-.42],[0,-.5],[.4,-.42],[.72,-.1],[-.36,.2],[.36,.2],[0,.42],[-.02,-.05]]).forEach(([u,v],i)=>L.push([o.by+v*bh,()=>{const X=cx+u*bw,Y=o.by+v*bh+8*s;shade(X,Y,26*s,.25);dr('f'+i,X,Y,(o.fh||118)*s,{r:Math.sin(t*1.7+i)*.04})}]));
 // figures: [sprite, x, y, height, flip, turn, height above the ground]
 (o.folk||[]).forEach(([n,a,b,h,f,r=0,z=0],i)=>L.push([b,()=>{const K=k(i,n),still=o.still;shade(a,b-4*s,h*(z?.3:.36)*K);dr(n,a,b-z*K+(z?Math.sin(t*3+i)*8*s:0),h*(still?1:1+Math.sin(t*3+i)*.012),{f,r:r+(z?Math.sin(t*2.2+i)*.06:0),k:K,mid:!!z&&0})}]));
 L.sort((a,b)=>a[0]-b[0]);for(const l of L)l[1]();return dr}
// big outlined lettering, same as in the game
function words(g,s,x,y,z,c,k=1,rot=0,al='center'){if(k<=0)return;g.save();g.translate(x,y);g.rotate(rot);g.scale(k,k);g.textAlign=al;g.lineJoin='round';g.font=`${z}px "Lilita One"`;g.lineWidth=z*.2;g.strokeStyle='#14284a';g.strokeText(s,0,z*.05);g.strokeText(s,0,0);g.fillStyle=c;g.fillText(s,0,0);g.restore()}
