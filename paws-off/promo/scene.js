// The poster scene, built from the game's own art; also used without words for the website's covers.
const INK='#2a2350',YEL='#ffcf33',RED='#e2483d',PAPER='#fffaf0',FR=ASSETS.frames;
function spr(g,im,n,x,y,w,o={}){const f=FR[n],h=w*f[3]/f[2];g.save();g.translate(x,y);g.rotate(o.r||0);g.scale(o.f||1,1);g.drawImage(im,f[0],f[1],f[2],f[3],-w/2,-h,w,h);g.restore();return h}
const shade=(g,x,y,w,a=.35)=>{g.save();g.globalAlpha=a;g.fillStyle='#1a0f28';g.filter='blur(8px)';g.beginPath();g.ellipse(x,y,w/2,w*.1,0,0,7);g.fill();g.restore()};
const rr=(g,x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
function words(g,s,x,y,z,c,al='center'){g.save();g.textAlign=al;g.lineJoin='round';g.font=`${z}px Bagel`;g.lineWidth=z*.2;g.strokeStyle=INK;g.strokeText(s,x,y+z*.05);g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y);g.restore()}
function tag(g,s,x,y,z,on,n=0){g.save();g.font=`${z}px Bagel`;g.textAlign='left';const w=g.measureText(s).width+z*.8,h=z*1.42;rr(g,x-w/2-5,y-h/2-5+6,w+10,h+10,z*.5,'rgba(30,15,50,.25)');if(on)rr(g,x-w/2-6,y-h/2-6,w+12,h+12,z*.5,on);g.save();g.translate(x,y+h*.46);g.rotate(Math.PI/4);rr(g,-z*.21,-z*.21,z*.42,z*.42,3,on||PAPER);g.restore();rr(g,x-w/2,y-h/2,w,h,z*.36,PAPER);let X=x-w/2+z*.4;[...s].forEach((c,i)=>{g.globalAlpha=i<n?.22:1;g.fillStyle=on==RED||(on&&i==n)?RED:INK;g.fillText(c,X,y+z*.35);X+=g.measureText(c).width});g.restore()}
// o: room 0-3, roomBox [x,y,w], desk = y of the desk, cats [[sprite,x,y,w,word,typed]], kb {x,y,kw,kh}, sit [sprite,x,row,w,word], mug
function scene(g,A,R,W,H,o){const[x,y,w]=o.roomBox;g.drawImage(R,o.room%2*1536+2,(o.room>>1)*1024+2,1532,1020,x,y,w,w/1.5);
 for(const[n,x,y,w]of o.cats){shade(g,x,y-4,w);spr(g,A,n,x,y,w)}
 g.fillStyle='#7d452b';g.fillRect(0,o.desk,W,H);g.fillStyle='#b86e45';g.fillRect(0,o.desk,W,10);
 const k=o.kb;rr(g,k.x-k.kw*5.2,k.y-k.kh*.22,k.kw*10.4,k.kh*3.5,k.kh*.34,'#0d4549');rr(g,k.x-k.kw*5.2,k.y-k.kh*.28,k.kw*10.4,k.kh*3.42,k.kh*.34,'#176b70');
 ['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].forEach((r,j)=>[...r].forEach((c,i)=>{const X=k.x+(i-r.length/2+.5)*k.kw,Y=k.y+(j+.5)*k.kh,f=FR[c==k.on?'keyy':'key'];g.drawImage(A,f[0],f[1],f[2],f[3],X-k.kw*.48,Y-k.kh*.515,k.kw*.96,k.kh*1.03);g.fillStyle=INK;g.textAlign='center';g.font=`${k.kh*.44}px Bagel`;g.fillText(c,X,Y+k.kh*.03)}));
 for(const[n,x,y,w,q]of o.on){shade(g,x,y-6,w*1.05,.45);spr(g,A,n,x,y,w,q)}
 for(const t of o.tags)tag(g,...t)}
