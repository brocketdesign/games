// The plane, the sky and the hills, built only from the game's own art; used by the posters, the website covers and the drawn scenes of the ad.
const SHEET=n=>ASSETS.raw.passengers[n]?'passengers':ASSETS.raw.crew[n]?'crew':'plane',UN={passengers:.3,crew:.3,plane:.3906},SIZE={hippo:1.06,eleph:1.12,sheep:.86,tort:.9,goat:.84,peng:.8,flam:.98};
const seat=i=>-296+114*i,INK='#14304a',GOLD='#ffc83a',RED='#e8432e';
// a sprite: x is its middle, y its lowest point (or its middle when o.mid is set); h = height in the current units
function dr(g,im,n,x,y,o={}){const S=SHEET(n),q=ASSETS.raw[S][n],h=o.h||q[3]*UN[S]*(o.s||1),w=h*q[2]/q[3];g.save();g.globalAlpha*=o.a??1;g.translate(x,y);g.rotate(o.r||0);g.scale(o.f||1,1);g.drawImage(im[S],...q,-w/2,o.mid?-h/2:-h,w,h);g.restore()}
// o.sky: [top, bottom, far hills], o.sun: [x, y, r], o.hills: [[centre, height, half width, base]], o.clouds: [sprite, x, y, scale], o.decor: [sprite, x, scale]
function sky(g,im,W,H,o){let c=g.createLinearGradient(0,0,0,H*.85);c.addColorStop(0,o.sky[0]);c.addColorStop(1,o.sky[1]);g.fillStyle=c;g.fillRect(0,0,W,H);
 if(o.sun){const[x,y,r]=o.sun;c=g.createRadialGradient(x,y,r*.5,x,y,r*5);c.addColorStop(0,'rgba(255,246,200,.8)');c.addColorStop(1,'rgba(255,246,200,0)');g.fillStyle=c;g.fillRect(0,0,W,H);g.fillStyle='#fff6d2';g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 const u=W/1000;g.fillStyle=o.sky[2];for(const[a,b,k,m]of[[.5,.82,1,60],[.85,.88,1.7,50]]){g.globalAlpha=a;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=10)g.lineTo(x,H*b-Math.sin(x/u*.0042*k+k+(o.t||0)*.05)*m*u-Math.sin(x/u*.009*k)*m*.4*u);g.lineTo(W,H);g.fill()}g.globalAlpha=1;for(const[n,x,y,s]of o.clouds||[])dr(g,im,n,x,y,{s})}
const bumpAt=(o,x)=>Math.min(...o.hills.map(([c,h,w,b])=>{const d=Math.abs(x-c)/w;return b-(d<1?h*(.5+.5*Math.cos(d*Math.PI)):0)}));
function land(g,im,W,H,o){const f=x=>bumpAt(o,x),u=o.u||1;const path=d=>{g.beginPath();g.moveTo(0,H+9);for(let x=0;x<=W+8;x+=8)g.lineTo(x,f(x)+d+(d?Math.sin(x*.012/u)*6*u:0));g.lineTo(W+8,H+9);g.closePath()};g.save();path(0);g.fillStyle='#62b83f';g.fill();g.clip();for(let d=0,i=0;d<H;d+=62*u,i++){path(d+16*u);g.fillStyle=i%2?'#51a83a':'#489c37';g.fill()}g.restore();
 for(const[n,x,s,l=0]of o.decor||[])dr(g,im,n,x,f(x)+(26+l)*u,{s:s*u})}
// the plane. X, Y = its middle, s = scale, r = turn (nose up is negative), o.seats: six entries [who, pose 0 1 2] or null
function plane(g,im,X,Y,s,r,o={}){const t=o.t||0,c=Math.cos(r),n=Math.sin(r);
 if(!o.nobirds)for(let i=0;i<5;i++){const ax=-300+i*165,x0=X+(ax*c+90*n)*s,y0=Y+(ax*n-90*c)*s,ph=t*10+i*1.7,x=X+(ax*.92+75)*s,y=Y+(ax*n*.9-262+(i%2)*46+Math.sin(ph)*7)*s,fr='p'+[0,1,2,3,4,3,2,5][((Math.floor(t*13+i*1.7)%8)+8)%8],q=ASSETS.raw.crew[fr],cy=512*(0+.5);
   g.strokeStyle='#fffaf0';g.lineWidth=4*s;g.lineCap='round';g.beginPath();g.moveTo(x0,y0);g.lineTo(x-4*s,y+22*s);g.stroke();g.drawImage(im.crew,...q,x+(62-q[2]*.3)*s,y+(q[1]-cy)*.3*s,q[2]*.3*s,q[3]*.3*s)}
 g.save();g.translate(X,Y);g.scale(s,s);g.rotate(r);dr(g,im,o.capt||'c0',372,-52,{s:1.02});dr(g,im,'plane',1,-30,{mid:1});
 for(let i=0;i<6;i++){if(o.hole==i){dr(g,im,'hole',seat(i),27,{mid:1,h:96});continue}dr(g,im,'seat',seat(i)-6,54,{s:.84})}
 if(o.glow!=null){g.strokeStyle=GOLD;g.lineWidth=6;g.beginPath();g.ellipse(seat(o.glow),54,56,17,0,0,7);g.stroke()}
 (o.seats||[]).forEach((p,i)=>{if(p){const[k,v=0,dx=0,dy=0]=p;dr(g,im,k+v,seat(i)+4+dx,57+dy,{s:SIZE[k],r:v==2?Math.sin(t*30+i)*.03:0})}});if(o.cart!=null)dr(g,im,'cart',o.cart,72,{s:.66});
 if(o.held){const[k,x,y]=o.held,h=ASSETS.raw.passengers[k+1][3]*.3*SIZE[k],q=ASSETS.raw.crew['s'+[0,1,2,3,4,3,2,5][Math.floor(t*20)%8]],cy=512*1.5;dr(g,im,k+1,x,y,{s:SIZE[k],r:Math.sin(t*7)*.05});g.drawImage(im.crew,...q,x-8+62-q[2]*.29,y-h-32+(q[1]-cy)*.29,q[2]*.29,q[3]*.29)}g.restore()}
// big outlined lettering, same as in the game
function words(g,s,x,y,z,c,k=1,rot=0,al='center'){if(k<=0)return;g.save();g.translate(x,y);g.rotate(rot);g.scale(k,k);g.textAlign=al;g.lineJoin='round';g.font=`${z}px "Bowlby One"`;g.lineWidth=z*.2;g.strokeStyle=INK;g.strokeText(s,0,z*.05);g.strokeText(s,0,0);g.fillStyle=c;g.fillText(s,0,0);g.restore()}
