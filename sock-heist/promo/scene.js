// A dark room, built only from the game's own art; used by the posters, the website covers and the drawn scenes of the ad.
const SHEET=n=>ASSETS.raw.socks[n]?'socks':ASSETS.raw.house[n]?'house':'rooms',INK='#1d1b42',GOLD='#ffc53d',RED='#d92f36',CREAM='#fff3dc';
// a sprite: x is its middle, y its lowest point, w its width
function dr(g,im,n,x,y,w,o={}){const S=SHEET(n),q=ASSETS.raw[S][n],h=w*q[3]/q[2];g.save();g.globalAlpha*=o.a??1;g.translate(x,y);g.rotate(o.r||0);g.scale(o.f||1,o.sy||1);g.drawImage(im[S],...q,-w/2,-h,w,h);g.restore()}
const shade=(g,x,y,w,a=.4)=>{g.save();g.globalAlpha*=a;g.fillStyle='#120f28';g.beginPath();g.ellipse(x,y,w/2,w*.17,0,0,7);g.fill();g.restore()};
// o.wall = height of the wall, o.things: [sprite, x, y, width, options], o.fan: [x, y, angle, half, length], o.glow: [[x, y, r, colour]], o.dark = colour of the night
function room(g,im,W,H,o){const u=o.u||1,wy=o.wall;for(let i=0,x=0;x<W;x+=60*u,i++){g.fillStyle=i%2?'#4a6fa8':'#3f619a';g.fillRect(x,0,60*u+1,wy)}g.fillStyle='#efe3cf';g.fillRect(0,wy-26*u,W,26*u);
 for(let j=0,y=wy;y<H;y+=78*u,j++)for(let x=-((j*173)%330)*u,i=0;x<W;x+=330*u,i++){g.fillStyle=['#c98a56','#d0935f','#bf8050','#c88d5c'][(i*3+j*5)%4];g.fillRect(x,y,330*u,78*u);g.fillStyle='#8a5a36';g.fillRect(x,y,330*u,3*u);g.fillRect(x,y,3*u,78*u)}
 for(const[n,x,y,w,q={}]of o.things)if(!q.noshade)shade(g,x,y-w*.05,w*1.08,.42);
 for(const[n,x,y,w,q]of o.things)dr(g,im,n,x,y,w,q);
 // the light: all lamps on one picture, multiplied over the room
 const L=room.L||(room.L=document.createElement('canvas')),c=L.getContext('2d'),k=.5;L.width=W*k;L.height=H*k;c.fillStyle=o.dark||'#6a6aa6';c.fillRect(0,0,L.width,L.height);c.scale(k,k);c.globalCompositeOperation='lighter';
 const G=(x,y,r,q)=>{const s=c.createRadialGradient(x,y,0,x,y,r);s.addColorStop(0,q);s.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=s;c.fillRect(x-r,y-r,2*r,2*r)};
 if(o.moon)for(const[x,w,l]of o.moon){c.fillStyle='rgba(70,95,125,.55)';c.beginPath();c.moveTo(x,wy);c.lineTo(x+w,wy);c.lineTo(x+w+l*.5,wy+l);c.lineTo(x+l*.3,wy+l);c.fill()}
 for(const f of o.fans||(o.fan?[o.fan]:[])){const[x,y,a,h,l]=f,s=c.createRadialGradient(x,y,4,x,y,l);s.addColorStop(0,'rgba(255,220,130,1)');s.addColorStop(.8,'rgba(255,214,120,.8)');s.addColorStop(1,'rgba(255,214,120,0)');c.fillStyle=s;c.beginPath();c.moveTo(x,y);c.arc(x,y,l,a-h,a+h);c.fill()}
 for(const q of o.glow||[])G(...q);g.save();g.globalCompositeOperation='multiply';g.drawImage(L,0,0,W,H);g.restore()}
// big outlined lettering, same as in the game
function words(g,s,x,y,z,c,k=1,rot=0,al='center'){if(k<=0)return;g.save();g.translate(x,y);g.rotate(rot);g.scale(k,k);g.textAlign=al;g.lineJoin='round';g.font=`${z}px "Titan One"`;g.lineWidth=z*.2;g.strokeStyle=INK;g.strokeText(s,0,z*.05);g.strokeText(s,0,0);g.fillStyle=c;g.fillText(s,0,0);g.restore()}
// the running stitch of the game's cards
function stitch(g,x,y,w,h,r,col=RED,k=1){g.save();g.strokeStyle=col;g.lineWidth=5*k;g.setLineDash([16*k,10*k]);g.beginPath();g.roundRect(x+13*k,y+13*k,w-26*k,h-26*k,r-9*k);g.stroke();g.restore()}
