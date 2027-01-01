// The poster scene, drawn from the art sheets: posters, website covers and the end card of the ad all come from here.
// scene(g, w, h, t, art, raw, kind): kind = tall (1080x1350), wide (1600x900) or ad (1080x1920). t = seconds, for the end card.
// things: [sheet, name, x of the middle, y of the feet, height, flip]
const POSTER={
 tall:{snail:[560,1085,375],road:[[640,1060],[420,1075],[240,1110],[60,1190],[-160,1330]],wr:120,back:[['places','boot',160,700,340],['places','toad',905,715,330],['places','bush',20,770,200],['places','fern',1060,820,200]],front:[['things','owlDive',860,470,270],['taxi','rivalD',200,1205,230],['places','daisy',960,1200,180],['places','tuft',690,1215,120]]},
 wide:{snail:[900,800,335],road:[[960,780],[760,790],[560,815],[330,850],[-160,960]],wr:105,back:[['places','boot',640,450,280],['places','toad',1330,480,320],['places','bush',1580,500,190],['places','fern',1130,480,150]],front:[['things','owlDive',1290,225,220],['taxi','rivalD',1330,845,200],['places','daisy',520,900,130],['places','tuft',1570,890,150]]},
 ad:{snail:[560,1092,305],road:[[640,1070],[420,1080],[240,1100],[60,1140],[-160,1230]],wr:95,back:[['places','boot',150,790,310],['places','toad',915,800,310],['places','bush',20,850,200],['places','fern',1060,900,190]],front:[['things','owlDive',880,610,240],['taxi','rivalD',170,1135,190]]}};
function scene(g,w,h,t,art,raw,kind){const P=POSTER[kind],hz=P.back[0][3]-200;
 // a mown lawn at night
 let q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#0a2233');q.addColorStop(hz/h*.8,'#12404a');q.addColorStop(Math.min(.95,hz/h),'#1a5a4c');q.addColorStop(1,'#123f3a');g.fillStyle=q;g.fillRect(0,0,w,h);
 g.save();g.beginPath();g.rect(0,hz,w,h-hz);g.clip();g.fillStyle='rgba(90,210,150,.10)';for(let i=-9;i<12;i+=2){g.beginPath();g.moveTo(w/2+i*w*.07,hz);g.lineTo(w/2+(i+1)*w*.07,hz);g.lineTo(w/2+(i+1)*w*.25,h);g.lineTo(w/2+i*w*.25,h);g.fill()}g.restore();
 g.fillStyle='#fff';for(let i=0;i<40;i++){g.globalAlpha=.25+.5*Math.abs(Math.sin(i*7+t*1.5));g.beginPath();g.arc((i*397)%w,(i*211)%(hz*.8),1+(i%3)*.9,0,7);g.fill()}g.globalAlpha=1;
 // a hedge on the horizon
 const im=(s,n,x,y,H,f=1,rot=0,sx=1,sy=1,l=1)=>{const[a,b,c,d]=raw[s][n],W=H*c/d;g.save();g.translate(x,y);g.scale(f,1);g.rotate(rot);g.scale(sx,sy);if(l!=1)g.filter=`brightness(${l})`;g.drawImage(art[s],a,b,c,d,-W/2,-H,W,H);g.restore()},sh=(x,y,W,a=.45)=>{g.fillStyle=`rgba(3,18,24,${a})`;g.beginPath();g.ellipse(x,y-6,W/2,W*.1,0,0,7);g.fill()},glow=(x,y,r,c)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'rgba(255,170,60,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)};
 for(let i=0;i<w/120+2;i++)im('places',i%3?'bush':'fern',i*120-20+(i*53)%40,hz+62+(i*31)%18,170+(i*47)%50,i%2?1:-1,0,1,1,.5);
 // the slime road, wide in front and narrow behind
 const R=P.road,line=(W,c)=>{g.strokeStyle=c;g.lineWidth=W;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(...R[0]);for(let i=1;i<R.length-1;i++)g.quadraticCurveTo(R[i][0],R[i][1],(R[i][0]+R[i+1][0])/2,(R[i][1]+R[i+1][1])/2);g.lineTo(...R[R.length-1]);g.stroke()};
 g.save();g.shadowColor='#5fffb9';g.shadowBlur=60;line(P.wr,'#39b98a');g.restore();line(P.wr*.9,'#8ff7cd');line(P.wr*.72,'#4fd3a0');g.save();g.translate(0,-P.wr*.2);line(P.wr*.09,'rgba(235,255,246,.8)');g.restore();
 for(const[s,n,x,y,H]of P.back){glow(x,y-H*.3,H*.9,'rgba(255,170,60,.30)');sh(x,y,H*.85);im(s,n,x,y,H)}
 // the taxi and its three passengers
 const[X,Y,H]=P.snail,W=H*raw.taxi.side[2]/raw.taxi.side[3],b=Math.sin(t*5)*.015;
 glow(X,Y-H*.6,H*1.3,'rgba(255,170,60,.38)');sh(X,Y+6,W*.95,.5);im('taxi','side',X,Y,H,1,0,1+b,1-b);
 let px=X-W*.075,py=Y-H*.79;for(const[n,z]of[['woodX',.57],['ladyX',.55],['antX',.57]]){const a=Math.sin(t*4)*.03-.04;im('taxi',n,px+Math.sin(t*50)*1.5,py,H*z,1,a);px-=H*z*.05;py-=H*z*.74}
 for(const[s,n,x,y,H,f]of P.front){if(n!='owlDive')sh(x,y,H*.9);im(s,n,x,y+(n=='owlDive'?Math.sin(t*5)*12:0),H,f||1,n=='rivalD'?Math.sin(t*8)*.06:n=='owlDive'?.12:0)}
 q=g.createLinearGradient(0,0,0,h*.3);q.addColorStop(0,'rgba(6,18,30,.7)');q.addColorStop(1,'rgba(6,18,30,0)');g.fillStyle=q;g.fillRect(0,0,w,h)}
const sceneArt=async base=>{const o={};await Promise.all(['taxi','things','places'].map(n=>new Promise((r,j)=>{const i=new Image;i.onload=()=>{o[n]=i;r()};i.onerror=()=>j(Error('no '+n));i.src=base+n+'.webp'})));return o};
