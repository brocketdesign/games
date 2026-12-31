// The poster scene, drawn from the art sheets: posters, website covers and the end card of the ad all come from here.
// scene(g, w, h, t, art, raw, kind): kind = tall (1080x1350), wide (1600x900) or ad (1080x1920). t = seconds, for the end card.
const POSE={// name, x of the middle, y of the feet, height, seed for the wobble
 tall:[['wardrobe1',285,1010,560,1],['boo',690,960,560,2],['mouse3',235,1190,370,3],['granny3',560,1215,360,4],['bear3',880,1200,430,5]],
 wide:[['wardrobe1',800,690,500,1],['tv1',1440,700,390,6],['boo',1110,630,480,2],['mouse3',860,850,330,3],['granny3',1130,868,330,4],['bear3',1420,868,400,5]],
 ad:[['wardrobe1',255,950,490,1],['boo',650,925,500,2],['mouse3',205,1115,310,3],['granny3',520,1130,300,4],['bear3',860,1125,370,5]]};
const FLOOR={tall:985,wide:665,ad:930};
function scene(g,w,h,t,art,raw,kind){const im=n=>art[/^(mouse|fox|granny|bear|frog|pug)\d/.test(n)?'tenants':'things'];
 // the purple gallery: wall and floor of the same picture, so that the skirting board is where we want it
 const R=art.rooms,sx=560,sw=440,Y=1684,f=FLOOR[kind],k=Math.max(w/sw,f/620);
 for(let i=0;i*sw*k<w;i++){g.save();if(i%2){g.translate((i+1)*sw*k,0);g.scale(-1,1)}else g.translate(i*sw*k,0);g.drawImage(R,sx,Y+626-f/k,sw,f/k+2,0,0,sw*k+1,f+2);g.drawImage(R,sx,Y+626,sw,190,0,f,sw*k+1,h-f);g.restore()}
 let q=g.createRadialGradient(w*.6,f*.62,60,w*.6,f*.62,Math.max(w,h)*.62);q.addColorStop(0,'rgba(160,255,90,.42)');q.addColorStop(.45,'rgba(120,230,80,.10)');q.addColorStop(1,'rgba(18,6,44,.72)');g.fillStyle=q;g.fillRect(0,0,w,h);
 q=g.createLinearGradient(0,0,0,h*.36);q.addColorStop(0,'rgba(24,10,56,.75)');q.addColorStop(1,'rgba(24,10,56,0)');g.fillStyle=q;g.fillRect(0,0,w,h);
 for(const[n,x,y,H,s]of POSE[kind]){const[a,b,c,d]=raw[im(n)==art.tenants?'tenants':'things'][n],W=H*c/d,ghost=n=='boo',jump=/3$/.test(n)?-Math.abs(Math.sin(t*5+s*1.3))*34:ghost?Math.sin(t*2)*14:0,z=/1$/.test(n)?1+Math.sin(t*9+s)*.018:1;
  g.save();g.translate(x,y);if(!ghost){g.fillStyle='rgba(12,3,30,.42)';g.beginPath();g.ellipse(0,-4,W*.44,H*.045,0,0,7);g.fill()}g.translate(0,jump);g.rotate(Math.sin(t*4+s*2)*.02);g.scale(z,z);if(ghost){g.shadowColor='#b9ff70';g.shadowBlur=70}g.drawImage(im(n),a,b,c,d,-W/2,-H,W,H);g.restore()}
 // rent in the air
 const C=raw.things.coin,co=kind=='wide'?[[690,300,64],[930,190,50],[1330,170,58],[1530,250,70],[1000,480,44]]:kind=='ad'?[[100,500,80],[400,470,60],[985,560,84],[455,760,54],[1010,740,60]]:[[95,470,76],[430,420,58],[980,480,80],[470,800,50],[1010,760,58]];
 co.forEach(([x,y,z],i)=>{const u=Math.cos(t*3+i*1.9+.4);g.save();g.translate(x,y+Math.sin(t*2.4+i)*16);g.rotate(.3*Math.sin(i*2));g.scale(Math.max(.3,Math.abs(u)),1);g.drawImage(art.things,...C,-z/2*1.2,-z/2*1.2,z*1.2,z*1.2);g.restore()});
 // the needle in the green, over the mouse
 const m=POSE[kind].find(p=>p[0]=='mouse3'),bw=250,bh=46,x=Math.max(m[1],bw/2+34),y=m[2]-m[3]-62;const rr=(X,Y,A,B,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(X-A/2,Y-B/2,A,B,r);g.fill()};
 rr(x,y,bw+20,bh+20,34,'#fff');rr(x,y,bw+6,bh+6,28,'#24133f');rr(x+30,y,86,bh+6,0,'#8fe04a');rr(x+30,y,32,bh+6,0,'#e9ffc4');const v=30+Math.sin(t*6)*9;rr(x+(v-bw/2)/2,y,bw/2+v,18,9,'#ffc63d');rr(x+v,y,20,bh+26,10,'#24133f');rr(x+v,y,10,bh+14,5,'#fff')}
const sceneArt=async base=>{const o={};await Promise.all(['tenants','things','rooms'].map(n=>new Promise((r,j)=>{const i=new Image;i.onload=()=>{o[n]=i;r()};i.onerror=()=>j(Error('no '+n));i.src=base+n+'.webp'})));return o};
