// The town at a quarter to six, built only from the game's own art. Used by the posters, the website covers and the end card of the ad.
const F=ASSETS.frames,LH=420;
// at: atlas, st: strips, big: art/chars.webp (the full-size grannies). gy: pavement, s: scale
function town(g,at,st,big,W,H,o){const{gy,s,t=0,k=()=>1}=o;
 const sky=g.createLinearGradient(0,0,0,gy);sky.addColorStop(0,'#4b62c8');sky.addColorStop(.45,'#a97fc0');sky.addColorStop(.8,'#ffb27a');sky.addColorStop(1,'#ffd08a');g.fillStyle=sky;g.fillRect(0,0,W,H);
 const[sx,sy,sr]=o.sun,gl=g.createRadialGradient(sx,sy,0,sx,sy,sr*5);gl.addColorStop(0,'rgba(255,236,170,.95)');gl.addColorStop(.25,'rgba(255,214,140,.55)');gl.addColorStop(1,'rgba(255,190,120,0)');g.fillStyle=gl;g.fillRect(0,0,W,H);
 g.save();g.translate(sx,sy);g.rotate(t*.04);g.fillStyle='rgba(255,240,190,.13)';for(let i=0;i<14;i++){g.rotate(Math.PI/7);g.beginPath();g.moveTo(0,0);g.lineTo(-W*.13,-W*1.6);g.lineTo(W*.13,-W*1.6);g.fill()}g.restore();g.fillStyle='#fff1bd';g.beginPath();g.arc(sx,sy,sr,0,7);g.fill();
 const im=(n,x,y,h,q={})=>{const f=F[n],w=h*f[2]/f[3];g.save();g.translate(x,y);g.rotate(q.r||0);g.scale((q.f?-1:1)*(q.k??1),q.k??1);g.globalAlpha=q.a??1;if(q.dim)g.filter=`brightness(${q.dim})`;g.drawImage(at,...f,-w/2,q.mid?-h/2:-h,w,h);g.restore()};
 for(const c of o.clouds||[])im('cloud',c[0]+Math.sin(t*.5+c[1])*14,c[1],c[2]*s,{mid:1,a:.85});
 const strip=(i,base,w,x0,f)=>{const h=w*ASSETS.stripH[i]/3072;g.save();g.filter=f;for(let n=-1;n<4;n++){const x=x0+n*w;if(x>W||x+w<0)continue;g.save();g.translate(n%2?x+w:x,base-h);g.scale(n%2?-1:1,1);g.drawImage(st,0,LH*(i+1)-ASSETS.stripH[i],3072,ASSETS.stripH[i],-1,0,w+2,h+2);g.restore()}g.restore()};
 strip(0,gy-118*s,2500*s,-300,'brightness(1.12) saturate(.75) sepia(.25)');strip(1,gy-52*s,2200*s,-420,'brightness(1.05) saturate(.85) sepia(.15)');strip(2,gy+8*s,2050*s,-250,'saturate(.95)');
 {const h=1850*s*ASSETS.stripH[3]/3072;g.fillStyle='#38201a';g.fillRect(0,gy+h-14*s,W,H);strip(3,gy+h-6*s,1850*s,-100,'none')}
 const X=x=>o.cx+x*s;for(const p of o.props)im(p[0],X(p[1]),gy+(p[3]||4)*s,p[2]*s,{f:p[4]});
 if(o.hall){const[x,h]=o.hall;g.save();const q=g.createRadialGradient(X(x),gy-h*.6*s,0,X(x),gy-h*.6*s,h*1.2*s);q.addColorStop(0,'rgba(255,220,130,.6)');q.addColorStop(1,'rgba(255,220,130,0)');g.fillStyle=q;g.fillRect(0,0,W,H);g.restore();im('hall',X(x),gy+10*s,h*s)}
 for(const b of o.birds||[])im(b[0]+(b[0]=='bird'?(t*9+b[1]|0)%4:''),b[1],b[2]+Math.sin(t*3+b[1])*8,b[3]*s,{mid:1,r:b[4]||0,f:b[5],k:k(2)});
 // Granny: the full-size picture, the flame behind it
 const G=o.granny;if(G){const f=ASSETS.raw[G.p||'cheer'],w=G.w*f[2]/711,h=w*f[3]/f[2],y=G.y+Math.sin(t*2.2)*10*s,r=(G.r||-.12)+Math.sin(t*1.7)*.025,fx=G.fire??1;g.save();g.translate(G.x,y);g.rotate(r);
  if(fx>0){const L=G.w*.62*fx*(1+.07*Math.sin(t*41));g.save();g.translate(-G.w*.385,G.w*.17);g.rotate(.38);const q=g.createRadialGradient(0,L*.4,0,0,L*.4,L*.9);q.addColorStop(0,'rgba(255,190,70,.75)');q.addColorStop(1,'rgba(255,150,50,0)');g.fillStyle=q;g.fillRect(-L,-L*.6,L*2,L*2);const n=F.fire1;g.drawImage(at,...n,-L*.22,-L*.05,L*.44,L);g.restore()}
  g.drawImage(big,...f,-G.w/2,h/2-h-(h-G.w*.77)/2+(h-G.w*.77)/2,w,h);g.restore()}
 if(o.doris){const[x,h,p='doris2']=o.doris;g.fillStyle='rgba(40,16,50,.35)';g.beginPath();g.ellipse(X(x),gy+62*s,h*.4*s,h*.05*s,0,0,7);g.fill();im(p,X(x),gy+66*s+Math.sin(t*22)*2*s,h*s,{r:Math.sin(t*19)*.012,k:k(1)})}
 (o.balls||[]).forEach((b,i)=>{const[n,x,y,z,blue]=b,q=k(i+3);if(q<=.01)return;g.save();g.translate(x,y+Math.sin(t*2.6+i*1.7)*9*s);g.scale(q*s,q*s);if(!blue){const l=g.createRadialGradient(0,0,0,0,0,z);l.addColorStop(0,'rgba(255,220,110,.7)');l.addColorStop(1,'rgba(255,200,80,0)');g.fillStyle=l;g.fillRect(-z,-z,z*2,z*2)}g.drawImage(at,...F[blue?'blue':'gold'],-z/2,-z/2,z,z);g.fillStyle='#3b1a4a';g.textAlign='center';g.font=`${z*.36}px "Lilita One"`;g.fillText(n,0,z*.125);g.restore()});
 return im}
// big outlined lettering, same as in the game
function words(g,s,x,y,z,c,k=1,rot=0,al='center'){if(k<=0)return;g.save();g.translate(x,y);g.rotate(rot);g.scale(k,k);g.textAlign=al;g.lineJoin='round';g.font=`${z}px "Lilita One"`;g.lineWidth=z*.2;g.strokeStyle='#3b1a4a';g.strokeText(s,0,z*.05);g.strokeText(s,0,0);g.fillStyle=c;g.fillText(s,0,0);g.restore()}
