// The village at sunset with something behind it. Built only from the game's own art; used by the posters, the website covers and the end card of the ad.
const SHEET=n=>ASSETS.raw.goose[n]?'goose':ASSETS.raw.village[n]?'village':'things';
// im: {goose,village,things} = the full-size sheets. o.gy: where the houses stand, o.s: scale, o.cx: centre, o.k(i): pop-in of the i-th villager
function village(g,im,W,H,o){const{gy,s,cx,t=0,k=()=>1}=o;
 const dr=(n,x,y,h,q={})=>{const z=q.k??1;if(z<=.01)return;const S=SHEET(n),f=ASSETS.raw[S][n],w=h*f[2]/f[3];g.save();g.translate(x,y);g.rotate(q.r||0);g.scale(q.f?-z:z,z);if(q.fl)g.filter=q.fl;g.drawImage(im[S],...f,-w/2,q.mid?-h/2:-h,w,h);g.restore()},
 shade=(x,y,w,a=.3)=>{g.fillStyle=`rgba(30,18,40,${a})`;g.beginPath();g.ellipse(x,y,Math.max(0,w),Math.max(0,w)*.24,0,0,7);g.fill()};
 const sky=g.createLinearGradient(0,0,0,gy);sky.addColorStop(0,'#3d1a70');sky.addColorStop(.45,'#a03c8c');sky.addColorStop(.8,'#ff8a4a');sky.addColorStop(1,'#ffc861');g.fillStyle=sky;g.fillRect(0,0,W,H);
 const by=gy-o.bh*.52;g.save();g.translate(cx,by);g.rotate(t*.05);g.fillStyle='rgba(255,226,140,.17)';for(let i=0;i<14;i++){g.rotate(Math.PI/7);g.beginPath();g.moveTo(0,0);g.lineTo(-W*.12,-W*1.7);g.lineTo(W*.12,-W*1.7);g.fill()}g.restore();
 const gl=g.createRadialGradient(cx,by,0,cx,by,o.bh*.95);gl.addColorStop(0,'rgba(255,238,170,.95)');gl.addColorStop(.5,'rgba(255,205,110,.45)');gl.addColorStop(1,'rgba(255,180,90,0)');g.fillStyle=gl;g.fillRect(0,0,W,H);
 dr('bust',cx+o.bh*.05,gy+o.bh*.10+Math.sin(t*2)*6*s+(1-(o.rise??1))*o.bh*1.1,o.bh,{r:Math.sin(t*1.6)*.015});
 g.fillStyle='#4c8a37';g.fillRect(0,gy-26*s,W,H);const gr=g.createLinearGradient(0,gy-26*s,0,H);gr.addColorStop(0,'#6fae45');gr.addColorStop(1,'#83c74c');
 const row=['cot0','bush','cot1','chapel','tree','cot2','bush','cot0','tree','cot1','bush','cot2','tree','chapel'],Z={cot0:190,cot1:205,cot2:205,chapel:250,tree:190,bush:88};let x=-60*s;for(let i=0;x<W+80*s;i++){const n=row[(i+(o.off||0))%14],h=Z[n]*s,f=ASSETS.raw.things[n],w=h*f[2]/f[3];dr(n,x+w/2,gy+(n=='bush'?14:0)*s,h);x+=w*.93}
 g.fillStyle='#d3b377';g.fillRect(0,gy+6*s,W,46*s);g.fillStyle=gr;g.fillRect(0,gy+50*s,W,H);g.save();g.beginPath();g.rect(0,gy+50*s,W,H);g.clip();g.fillStyle='rgba(255,255,190,.13)';for(let i=-6;i<12;i++){const a=cx+i*210*s;g.beginPath();g.moveTo(a,gy);g.lineTo(a+92*s,gy);g.lineTo(a+92*s+i*180*s-0,H+300*s);g.lineTo(a+i*180*s-60*s,H+300*s);g.fill()}g.restore();
 const fh=58*s,fw=fh*ASSETS.raw.things.fence[2]/ASSETS.raw.things.fence[3]*.985;for(let a=-20*s;a<W+fw;a+=fw)dr('fence',a+fw/2,gy+78*s,fh);
 // villagers: [sprite, x, y, height, flip, turn]; the ones with a 4 are in the air
 (o.folk||[]).map((f,i)=>[i,...f]).sort((a,b)=>a[3]-b[3]).forEach(([i,n,a,b,h,f,r=0])=>{const air=n.endsWith('4'),run=air?0:Math.abs(Math.sin(t*9+i*1.3))*9*s;if(!air)shade(a,b,h*.33*k(i));dr(n,a,b-run+(air?Math.sin(t*2.4+i)*9*s:0),h,{f,r:r+(air?Math.sin(t*1.7+i)*.12:Math.sin(t*9+i*1.3)*.03),mid:air,k:k(i)})});
 return dr}
// big outlined lettering, same as in the game
function words(g,s,x,y,z,c,k=1,rot=0,al='center'){if(k<=0)return;g.save();g.translate(x,y);g.rotate(rot);g.scale(k,k);g.textAlign=al;g.lineJoin='round';g.font=`${z}px "Lilita One"`;g.lineWidth=z*.2;g.strokeStyle='#2b1640';g.strokeText(s,0,z*.05);g.strokeText(s,0,0);g.fillStyle=c;g.fillText(s,0,0);g.restore()}
