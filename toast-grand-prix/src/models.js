// Every object in the game, built from simple shapes. Units: a racer is about 3 long. The table top is y = 0.
const HX=78,HZ=52,HR=16,HALF=5.6; // table half sizes, its corner radius, half the road width
const oval=(w,h,n=28,sq=2)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU,c=Math.cos(a),s=Math.sin(a);return[w*Math.sign(c)*Math.abs(c)**(2/sq),h*Math.sign(s)*Math.abs(s)**(2/sq)]});
// a slice of sandwich bread: square below, two humps on top
const slice=(()=>{const o=[];const arc=(x,y,r,a,b,n)=>{for(let i=0;i<=n;i++){const t=a+(b-a)*i/n;o.push([x+Math.cos(t)*r,y+Math.sin(t)*r])}};arc(1.02,-1.12,.22,-Math.PI/2,0,3);o.push([1.2,.2]);arc(.86,.72,.56,-.5,Math.PI*.62,7);o.push([0,1.16]);arc(-.86,.72,.56,Math.PI*.38,Math.PI+.5,7);o.push([-1.2,.2]);arc(-1.02,-1.12,.22,Math.PI,Math.PI*1.5,3);return o})();
const RACERS=[
 {id:'butter',name:'Butterworth',line:'Classic. Golden. Slightly smug.',c:'#f0b64a'},
 {id:'rye',name:'Captain Rye',line:'Dense, serious, full of seeds.',c:'#8a5430'},
 {id:'bagel',name:'Bagel Betty',line:'There is a hole in her plan.',c:'#d98a3d'},
 {id:'waffle',name:'Sir Waffle',line:'Cannot decide. Drives anyway.',c:'#f3c24f'},
 {id:'crumpet',name:'Lady Crumpet',line:'Terribly polite until lap three.',c:'#f7dca6'},
 {id:'tart',name:'Tarty',line:'Mostly sugar. Entirely noise.',c:'#ff7fb0'}];
function eyes(s,y,z,gap=.42,r=.33){for(const x of[-gap,gap]){s.at(s=>s.paint('#ffffff',.8).ball(r,14),M4.move(x,y,z));s.at(s=>s.paint('#2a1622',.9).ball(r*.56,10),M4.move(x*.93,y-.02,z+r*.6))}
 s.at(s=>s.paint('#6d2433',.3).ball(.2,10),M4.move(0,y-.52,z-.12),M4.size(1.5,.75,.6))}
const BODY={
 butter(s){s.paint('#b06a2a',.1,2).slab(slice,.62,.12,['#f3c987',.1,2]);s.paint('#ffe066',.7).at(s=>s.box(.95,.8,.2,.06,.14),M4.move(.05,-.05,-.4),M4.rz(.2));s.at(s=>s.lathe([[0,0],[.34,.02],[.3,.1],[0,.12]],14),M4.move(.3,-.72,-.29),M4.rx(-Math.PI/2),M4.size(.8,1,1.5));eyes(s,.5,.42)},
 rye(s){s.paint('#5a3018',.1,2).slab(oval(1.5,1.12,28,2.4),.66,.14,['#a56b3e',.1,2]);s.paint('#f4dfb0',.3);for(let i=0;i<16;i++){const a=i*2.4,r=.24*Math.sqrt(i)+.1;s.at(s=>s.ball(.075,6),M4.move(Math.cos(a)*r*1.15,Math.sin(a)*r*.85,-.34),M4.rz(a),M4.size(1.7,1,.7))}eyes(s,.36,.46);
  s.paint('#26406e',.4).at(s=>s.lathe([[0,0],[.72,0],[.82,.3],[.7,.46],[0,.5]],18),M4.move(0,1.03,0));s.paint('#16243f',.7).at(s=>s.lathe([[0,-.03],[.86,-.03],[.8,.06],[0,.06]],18),M4.move(0,1.05,.24))},
 bagel(s){s.paint('#c87a30',.45,2).at(s=>s.ring(.86,.46,30,12),M4.rx(Math.PI/2),M4.size(1,.82,1));s.paint('#fff6e4',.4).at(s=>s.ring(.86,.33,30,8),M4.move(0,0,-.16),M4.rx(Math.PI/2));s.paint('#fff0c4',.3);for(let i=0;i<20;i++){const a=i*2.39,r=.86+.22*Math.sin(i*5);s.at(s=>s.ball(.07,6),M4.move(Math.cos(a)*r,Math.sin(a)*r,.36),M4.rz(a*3),M4.size(1.7,1,.7))}eyes(s,.8,.44);},
 waffle(s){s.paint('#b87424',.2,2).box(2.5,2.4,.4,.1,.24);s.paint('#eab04a',.3,2);for(let i=-2;i<3;i++){s.at(s=>s.box(.2,2.36,.66,.06,.06),M4.move(i*.54,0,0));s.at(s=>s.box(2.46,.2,.66,.06,.06),M4.move(0,i*.52,0))}s.paint('#8c3d10',.95).at(s=>s.slab(oval(.8,.62,18),.2,.08),M4.move(0,.2,-.38));for(const[x,l]of[[-.42,.8],[.1,1.05],[.5,.6]])s.at(s=>s.box(.26,l,.16,.07,.12),M4.move(x,-.1-l/2,-.38));s.paint('#ffe88a',.7).at(s=>s.box(.5,.42,.2,.06,.1),M4.move(0,.3,-.52));eyes(s,.52,.5)},
 crumpet(s){s.paint('#c98a45',.1,2).slab(oval(1.32,1.24,30),.8,.2,['#f3d79c',.1,2]);s.paint('#b98545',.05);for(let i=0;i<30;i++){const a=i*2.4,r=.2*Math.sqrt(i);s.at(s=>s.ball(.09,6),M4.move(Math.cos(a)*r,Math.sin(a)*r,-.4),M4.size(1,1,.3))}eyes(s,.42,.5);
  s.paint('#e2527d',.3).at(s=>s.lathe([[0,0],[1,0],[.98,.09],[.5,.1],[.42,.5],[0,.56]],20),M4.move(.12,1.12,0),M4.rz(-.16));s.paint('#fff3df',.3).at(s=>s.ring(.48,.07,20,6),M4.move(.12,1.28,0),M4.rz(-.16))},
 tart(s){s.paint('#cf9247',.15,2).box(2.5,2.3,.5,.12,.2);s.paint('#ff86b4',.6).at(s=>s.box(2.1,1.9,.16,.07,.34),M4.move(0,.02,-.27));const k=['#ffe14d','#59d0c0','#ffffff','#7a5cff'];for(let i=0;i<22;i++){const a=i*2.4,r=.19*Math.sqrt(i);s.paint(k[i%4],.5).at(s=>s.box(.24,.09,.08,.02,.04),M4.move(Math.cos(a)*r*1.05,Math.sin(a)*r*.95,-.38),M4.rz(i*1.7))}s.paint('#ff86b4',.6).at(s=>s.box(2.1,.8,.12,.05,.3),M4.move(0,-.6,.25));eyes(s,.5,.4)}};
function racerShape(id){const s=new Shape;s.paint('#dba257',.15,2).at(s=>s.box(2.1,.34,3.1,.08,.12),M4.move(0,.62,0));s.paint('#a8662c',.1);for(const x of[-.6,0,.6])for(const z of[1.1])s.at(s=>s.ball(.09,6),M4.move(x,.8,z),M4.size(1,.4,1));
 s.paint('#c9ced6',.9);for(const z of[-.98,.98])s.at(s=>s.rod(.12,2.6,.02,8),M4.move(1.3,.55,z),M4.rz(Math.PI/2));
 s.at(BODY[id],M4.move(0,2.02,-.3),M4.rx(-.13));return s}
function wheelShape(){const s=new Shape;s.at(s=>{s.paint('#c4833c',.15,2).rod(.56,.42,.1,18);s.paint('#4a2413',.5);for(const y of[0,.42])for(let i=0;i<6;i++)s.at(s=>s.ball(.1,6),M4.move(Math.cos(i*2.4)*(.12+i*.06),y,Math.sin(i*2.4)*(.12+i*.06)))},M4.rz(Math.PI/2),M4.move(0,-.21,0));return s}
function orangeShape(){const s=new Shape;s.paint('#ff8f1f',.45,2).ball(2.1,24);s.paint('#4f7a2a',.2).at(s=>s.ball(.3,8),M4.move(0,2.05,0),M4.size(1,.4,1));return s}

/* ---------- the track: a closed smooth line through these points ---------- */
const PTS=[[-34,40],[-8,41],[24,41],[52,38],[66,24],[62,6],[45,0],[29,9],[12,21],[-6,15],[-4,-3],[14,-12],[36,-17],[56,-24],[56,-39],[36,-42],[10,-39],[-14,-40],[-30,-28],[-30,-10],[-44,-2],[-58,-14],[-67,-2],[-66,20],[-56,36]];
const TRACK=(()=>{const n=PTS.length,raw=[];for(let i=0;i<n;i++){const a=PTS[(i+n-1)%n],b=PTS[i],c=PTS[(i+1)%n],d=PTS[(i+2)%n];for(let k=0;k<40;k++){const t=k/40,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);raw.push([f(0),f(1)])}}
 let len=0;const cum=[0];for(let i=0;i<raw.length;i++){const p=raw[i],q=raw[(i+1)%raw.length];len+=Math.hypot(q[0]-p[0],q[1]-p[1]);cum.push(len)}
 const N=Math.round(len),o=[];let j=0;for(let i=0;i<N;i++){const s=i/N*len;while(cum[j+1]<s)j++;const p=raw[j],q=raw[(j+1)%raw.length],t=(s-cum[j])/(cum[j+1]-cum[j]);o.push({x:mix(p[0],q[0],t),z:mix(p[1],q[1],t)})}
 o.forEach((p,i)=>{const a=o[(i+N-1)%N],b=o[(i+1)%N],l=Math.hypot(b.x-a.x,b.z-a.z);p.tx=(b.x-a.x)/l;p.tz=(b.z-a.z)/l;p.a=Math.atan2(p.tx,p.tz)});
 o.forEach((p,i)=>{p.k=wrap(o[(i+4)%N].a-o[(i+N-4)%N].a)/8});return o})();
const TN=TRACK.length,tp=i=>TRACK[((Math.floor(i)%TN)+TN)%TN];
// a spot on the road: how far along, and how far to the right of the middle
const spot=(i,off=0)=>{const p=tp(i);return{x:p.x-p.tz*off,z:p.z+p.tx*off,a:p.a}};
const nearest=(x,z)=>{let b=1e9,k=0;TRACK.forEach((p,i)=>{const d=(p.x-x)**2+(p.z-z)**2;if(d<b){b=d;k=i}});return[k,Math.sqrt(b)]};
const outside=(x,z)=>{const a=Math.max(Math.abs(x)-HX+HR,0),b=Math.max(Math.abs(z)-HZ+HR,0);return Math.hypot(a,b)-HR}; // above 0: off the table

const SOLID=[],WARN=[]; // round things you bump into
function solid(x,z,r,k){const[,d]=nearest(x,z);if(d<HALF+r+.2)WARN.push(`${k} at ${x},${z} is ${(HALF+r-d).toFixed(1)} into the road`);if(outside(x,z)>-r)WARN.push(k+' hangs off the table');SOLID.push({x,z,r,k})}
const PADS=[[42,-2.6],[150,2.4],[232,-2.5],[330,2.2]].map(([i,o])=>({i,o,...spot(i,o)})),JAMS=[[84,1.6],[128,-2.2],[205,2.4],[276,-1.8],[368,-2]].map(([i,o])=>({i,o,r:2.1,...spot(i,o)})),RAMP={i:250,...spot(250,0)};

const PROP={
 mug(s,c='#e4574c'){s.paint(c,.7).lathe([[0,0],[3.2,0],[3.6,.4],[3.7,6.6],[3.55,6.9],[3.3,6.6],[3.2,5.6],[0,5.6]],28);s.paint('#5b3019',.9).at(s=>s.rod(3.2,.1,.02,28),M4.move(0,5.62,0));s.paint(c,.7).at(s=>s.ring(1.8,.42,20,8),M4.move(4.1,3.5,0),M4.rx(Math.PI/2),M4.size(1,1,1.15))},
 jar(s,c='#b3173c',l='#fff1d8'){s.paint(c,.95).lathe([[0,0],[3,0],[3.5,.6],[3.5,6],[2.8,7],[2.8,7.4],[0,7.4]],26);s.paint(l,.1).lathe([[3.54,1.7],[3.6,1.7],[3.6,4.9],[3.54,4.9]],26);s.paint(c,.3).at(s=>s.ball(.9,12),M4.move(0,3.3,3.45),M4.size(1,1,.3));s.paint('#f3e2c0',.5).at(s=>s.rod(3.1,1.3,.2,26),M4.move(0,7.2,0))},
 plate(s,r=9,top){s.paint('#fdfaf2',.7).lathe([[0,.25],[r*.6,.25],[r*.68,.5],[r,1.15],[r*.99,.95],[r*.6,0],[0,0]],40);s.paint('#3f86c9',.6).at(s=>s.ring(r*.86,.13,40,6),M4.move(0,.9,0),M4.size(1,.5,1));top&&top(s,r)},
 egg(s){s.paint('#fffdf5',.6).lathe([[0,.65],[2.4,.6],[3.4,.35],[3.7,.1],[3.7,0]],26);s.paint('#ffb61e',.85).at(s=>s.ball(1.5,18),M4.move(.2,.6,.1),M4.size(1,.62,1))},
 bacon(s){for(let i=0;i<12;i++){const y=.35+.28*Math.sin(i*1.15);s.paint(i%2?'#a8321f':'#c2442c',.5).at(s=>s.box(1.9,.22,.62,.05,.08),M4.move(0,y,i*.55-3.3));s.paint('#f4c9a0',.4).at(s=>s.box(.38,.24,.62,.05,.08),M4.move(.35,y+.03,i*.55-3.3))}},
 pancakes(s){for(let i=0;i<5;i++)s.paint(i%2?'#d9964a':'#e6aa5c',.15,2).at(s=>s.rod(4.3-i*.12,.95,.35,28),M4.move(Math.sin(i*2)*.25,.4+i*.92,Math.cos(i*3)*.25));s.paint('#8a3c0e',.95).at(s=>s.lathe([[0,.2],[2.7,.16],[3.1,0]],24),M4.move(0,4.98,0));for(const[a,l]of[[.4,2.8],[1.7,1.8],[3.2,3.4],[4.6,2.2]])s.at(s=>s.box(.8,l,.4,.15,.35),M4.ry(a),M4.move(0,4.9-l/2,4.15));s.paint('#ffe066',.7).at(s=>s.box(1.7,.7,1.7,.12,.2),M4.move(0,5.5,0),M4.ry(.5))},
 toaster(s){s.paint('#59b8ab',.75).at(s=>s.box(14,9,7.5,.7,2.2),M4.move(0,5.2,0));s.paint('#dfe5ea',.95).at(s=>s.box(14.3,1.2,7.8,.2,.4),M4.move(0,1,0));s.paint('#2b2a33',.2);for(const z of[-1.6,1.6])s.at(s=>s.box(10.4,.1,1.2,.02,.04),M4.move(0,9.72,z));for(const[z,y]of[[-1.6,10.4],[1.6,9.6]])s.at(s=>s.paint('#a8622a',.1,2).slab(slice,.7,.1,['#eebf78',.1,2]),M4.move(0,y,z),M4.size(3,1.7,1.2));s.paint('#dfe5ea',.95).at(s=>s.rod(.9,.7,.15,18),M4.move(-3,4,3.7),M4.rx(Math.PI/2));s.paint('#ff6b4a',.7).at(s=>s.box(1.8,.8,1,.15,.2),M4.move(4.5,5.4,4))},
 carton(s){s.paint('#f7f4ea',.35).at(s=>s.box(6,9,6,.15,.2),M4.move(0,4.5,0));s.paint('#3f86c9',.35).at(s=>s.box(6.06,2.6,6.06,.15,.2),M4.move(0,2.4,0));s.paint('#f7f4ea',.35).at(s=>s.slab([[-3,0],[3,0],[.25,2.8],[-.25,2.8]],6,.1),M4.move(0,9,0));s.at(s=>s.box(.5,1.3,6,.08,.1),M4.move(0,12.3,0));for(const[x,y]of[[-1,6.6],[1.1,5.9],[.2,7.8]])s.paint('#33313a',.3).at(s=>s.slab(oval(.9,.7,14),.1,.03),M4.move(x,y,3.03))},
 shaker(s,c='#f7f4ea'){s.paint(c,.6).lathe([[0,0],[1.7,0],[1.8,.3],[1.25,4],[0,4]],20);s.paint('#d5dbe2',.95).at(s=>s.lathe([[1.3,0],[1.35,.7],[.9,1.35],[0,1.5]],20),M4.move(0,4,0))},
 bowl(s){s.paint('#ffcf4a',.7).lathe([[0,0],[2.6,0],[2.8,.5],[5.6,4.3],[5.35,4.45],[4.6,3.5],[0,3.5]],32);s.paint('#fffdf6',.6).at(s=>s.rod(4.7,.1,.02,32),M4.move(0,3.55,0));const k=['#e4574c','#59b8ab','#f39a2d','#8a62c9'];for(let i=0;i<26;i++){const a=i*2.4,r=.84*Math.sqrt(i);s.paint(k[i%4],.3).at(s=>s.ring(.48,.2,12,6),M4.move(Math.cos(a)*r,3.8,Math.sin(a)*r),M4.rx(Math.sin(i)*.6))}},
 fork(s){s.paint('#cfd6de',.95).at(s=>s.box(.9,.3,11,.1,.3),M4.move(0,.25,-3));s.at(s=>s.box(3,.3,2.6,.1,.6),M4.move(0,.3,3.4));for(const x of[-1.15,-.4,.4,1.15])s.at(s=>s.box(.42,.26,4.2,.08,.12),M4.move(x,.32,6.2))},
 butter(s){s.paint('#e8eef2',.8).at(s=>s.box(9,.5,5.4,.15,.6),M4.move(0,.25,0),M4.rx(0));s.paint('#ffe066',.55).at(s=>s.box(6.4,2.4,3,.18,.25),M4.move(-.4,1.7,0));s.at(s=>s.box(.5,2.2,2.8,.1,.2),M4.move(3.6,1.35,0),M4.rz(-.5))},
 cube(s){s.paint('#fffaf0',.3).at(s=>s.box(1.5,1.5,1.5,.14,.16),M4.move(0,.75,0))},
 berry(s){s.paint('#e02840',.6).lathe([[0,0],[.7,.3],[1.4,1.4],[1.35,2.2],[.7,2.7],[0,2.8]],16);s.paint('#ffe08a',.3);for(let i=0;i<14;i++){const a=i*2.4,y=.6+i%5*.4;s.at(s=>s.ball(.09,5),M4.move(Math.cos(a)*1.25,y+.2,Math.sin(a)*1.25))}s.paint('#4f9a3a',.2);for(let i=0;i<6;i++)s.at(s=>s.box(.4,.12,1.3,.04,.1),M4.move(0,2.8,0),M4.ry(i*TAU/6),M4.rx(.25),M4.move(0,0,.6))}};

// three parts, drawn nearest first: things on the table, the table itself, the kitchen around it
function worldShapes(){const things=new Shape,ground=new Shape,room=new Shape;let s=ground;const put=(k,x,z,r,a=0,sc=1,...o)=>{if(r)solid(x,z,r*sc,k);s.at(s=>PROP[k](s,...o),M4.move(x,0,z),M4.ry(a),M4.size(sc))};
 // table, floor and kitchen
 const ed=[];for(let q=0;q<4;q++)for(let i=0;i<=8;i++){const a=(q+i/8)*Math.PI/2;ed.push([(q==0||q==3?1:-1)*(HX-HR)+Math.cos(a)*HR,(q<2?1:-1)*(HZ-HR)+Math.sin(a)*HR])}
 s.paint('#a9683a',.4).at(s=>s.slab(ed.map(p=>[p[0]*1.004,p[1]*1.004]),3,.4),M4.move(0,-1.75,0),M4.rx(Math.PI/2));
 s.paint('#38a0a4',.05,1);ed.forEach((p,i)=>{const q=ed[(i+1)%ed.length],u=[0,1,0];s.p([0,0,0],u);s.p([p[0],0,p[1]],u);s.p([q[0],0,q[1]],u);const n=[p[0]-0,0,p[1]].map((v,j)=>j==1?0:v),l=Math.hypot(n[0],n[2]);s.quad([p[0],0,p[1]],[q[0],0,q[1]],[q[0]*1.006,-2.2,q[1]*1.006],[p[0]*1.006,-2.2,p[1]*1.006],[n[0]/l,.2,n[2]/l])});
 s=room;s.paint('#d9a06b',.3,3).quad([-420,-70,-420],[420,-70,-420],[420,-70,420],[-420,-70,420],[0,1,0]);
 for(let q=0;q<4;q++)s.at(s=>{s.paint('#f2b98a',0).quad([-300,-70,-260],[300,-70,-260],[300,190,-260],[-300,190,-260],[0,0,1]);s.paint('#fff4e0',.2).at(s=>s.box(600,8,4,.5,1),M4.move(0,-5,-258));
  for(const x of[-130,130]){s.paint('#fff4e0',.2).at(s=>s.box(120,100,6,1,3),M4.move(x,66,-258));s.paint(q%2?'#a9dcf2':'#c4e9f5',0,4).quad([x-53,23,-254],[x+53,23,-254],[x+53,109,-254],[x-53,109,-254],[0,0,1]);s.paint('#eafaff',0,4).at(s=>s.slab(oval(24,9,20),.4,.1),M4.move(x-12,80,-253));s.at(s=>s.slab(oval(14,10,20),.4,.1),M4.move(x-6,88,-252.7));s.paint('#fff4e0',.2).at(s=>s.box(4,96,3,.5,1),M4.move(x,66,-252));s.at(s=>s.box(112,4,3,.5,1),M4.move(x,66,-252))}},M4.ry(q*Math.PI/2),M4.size(1,1,q%2?1.1:.95));
 // road, icing along both sides, start line
 s=ground;const y=.05;for(let i=0;i<TN;i++){const a=spot(i,-HALF),b=spot(i,HALF),c=spot(i+1,HALF),d=spot(i+1,-HALF),u=[0,1,0];s.paint('#f3dcb2',.12,5).quad([a.x,y,a.z],[b.x,y,b.z],[c.x,y,c.z],[d.x,y,d.z],u);
  for(const o of[-HALF,HALF])for(let k=0;k<6;k++){const f=(j,k)=>{const t=k/6*Math.PI,p=spot(j,o+Math.cos(t)*.42),g=tp(j);return[[p.x,.02+Math.sin(t)*.36,p.z],[-g.tz*Math.cos(t),Math.sin(t),g.tx*Math.cos(t)]]},p=f(i,k),q=f(i,k+1),r=f(i+1,k+1),w=f(i+1,k);s.paint(i%8<4?'#f2577f':'#fff6ea',.5).quad(p[0],q[0],r[0],w[0],p[1],q[1],r[1],w[1])}
  if(i%10<4&&i>4){const a=spot(i,-.14),b=spot(i,.14),c=spot(i+1,.14),d=spot(i+1,-.14);s.paint('#eec587',.1).quad([a.x,y+.02,a.z],[b.x,y+.02,b.z],[c.x,y+.02,c.z],[d.x,y+.02,d.z],u)}}
 for(let r=0;r<3;r++)for(let k=0;k<12;k++){const w=HALF*2/12,o=-HALF+k*w,q=(d,f)=>{const p=tp(0);return[p.x-p.tz*f+p.tx*d,y+.03,p.z+p.tx*f+p.tz*d]};s.paint((r+k)%2?'#3b1f2b':'#fff9ec',.2).quad(q(r*w,o),q(r*w+w,o),q(r*w+w,o+w),q(r*w,o+w),[0,1,0])}
 // finish gate: two rolling pins and a sign
 s=things;const g=tp(0);s.at(s=>{for(const x of[-7.3,7.3]){s.paint('#d9a05e',.4).at(s=>s.lathe([[0,0],[.5,0],[.55,1.1],[.35,1.3],[1,1.7],[1,8.2],[.35,8.6],[.55,8.8],[.5,9.9],[0,10]],18),M4.move(x,0,0))}s.paint('#d8343f',.35).at(s=>s.box(16.4,2.3,.7,.12,.3),M4.move(0,8.3,0));for(let i=0;i<20;i++)for(let r=0;r<2;r++)s.paint((i+r)%2?'#3b1f2b':'#fff9ec',.3).at(s=>s.box(.62,.62,.8,.03,.04),M4.move(-5.9+i*.62,8+r*.62,0))},M4.move(g.x,0,g.z),M4.ry(g.a));
 for(const o of[-7.3,7.3]){const p=spot(0,o);SOLID.push({x:p.x,z:p.z,r:1,k:'gate'})}
 // butter pads that push you, jam that holds you, a cracker ramp
 for(const p of PADS)s.at(s=>{s.paint('#ffd93b',.85).at(s=>s.box(3.4,.16,4.6,.06,.4),M4.move(0,.12,0));s.paint('#fff6bf',.6);for(const z of[-1.2,.2])for(const x of[-1,1])s.at(s=>s.box(1.5,.08,.42,.02,.05),M4.move(x*.5,.23,z),M4.ry(x*.7))},M4.move(p.x,0,p.z),M4.ry(p.a));
 for(const j of JAMS){const o=Array.from({length:22},(_,i)=>{const a=i/22*TAU,r=j.r*(1+.16*Math.sin(a*3+j.i)+.08*Math.sin(a*5));return[Math.cos(a)*r,Math.sin(a)*r]});s.paint('#b3123b',1).at(s=>s.slab(o,.34,.15),M4.move(j.x,.05,j.z),M4.rx(Math.PI/2));for(const a of[1,2.6,4.4])s.at(s=>s.ball(.34,8),M4.move(j.x+Math.cos(a)*j.r*.55,.18,j.z+Math.sin(a)*j.r*.55),M4.size(1,.55,1))}
 s.at(s=>{s.paint('#dc9a45',.15,2).at(s=>s.slab([[-3.2,0],[3,0],[3,1.7]],7,.08),M4.ry(-Math.PI/2));s.paint('#a8662c',.1);for(let i=0;i<4;i++)for(let k=0;k<3;k++)s.at(s=>s.ball(.16,6),M4.move(-2.4+i*1.6,.42+k*.5,-1.6+k*1.8),M4.size(1,.3,1))},M4.move(RAMP.x,.05,RAMP.z),M4.ry(RAMP.a));
 // breakfast
 put('toaster',.5,29.4,0,0,.72);for(const x of[-2.5,.5,3.5])solid(x,29.4,2.7,'toaster');
 put('plate',34,24,9,0,.95,9,(s)=>{s.at(PROP.egg,M4.move(-2,.35,-2));s.at(PROP.bacon,M4.move(3.6,.4,1),M4.ry(.5));s.at(PROP.bacon,M4.move(5.6,.4,0),M4.ry(.35));s.at(PROP.egg,M4.move(-2.4,.35,4),M4.size(.8))});
 put('fork',48.5,24,0,.1);put('mug',-20,28,4,2.6,1);put('jar',-34,24,3.6,.3);put('jar',-26,17,3.6,-.3,.8,'#f39a2d');put('pancakes',-46,16,0,0,1.2);solid(-46,16,5.4,'pancakes');
 put('bowl',14,3,5.6,0,.75);put('carton',32,-5,4,.4,.8);put('butter',62,-9,3.6,1.3,.75);put('mug',-14,-24,4,.6,.9,'#3f86c9');put('jar',4,-25.5,3.6,.1,.9);put('shaker',20,-29,1.9);put('shaker',27,-30,1.9,0,1,'#574b52');put('carton',-52,-34,4,-.5);put('bowl',-64,-30,5.6,0,.8);put('berry',-42,-20,1.5);put('berry',-46,-22,1.5,1,.9);put('berry',-15,2,1.5,0,1);put('berry',44,-9,1.4,2,.9);put('plate',-44,-42,0,0,.4);put('shaker',70,-44,1.9,0,.8);
 // sugar-cube walls on the two corners where beginners would fly off
 for(const[a,b]of[[88,112],[TN-52,TN-34]])for(let i=a;i<b;i+=1.75){const p=spot(i,(i>200?-1:-1)*(HALF+1.5));SOLID.push({x:p.x,z:p.z,r:.95,k:'cube'});s.at(PROP.cube,M4.move(p.x,0,p.z),M4.ry(p.a+Math.sin(i*7)*.12));if((i*4|0)%3==0)s.at(PROP.cube,M4.move(p.x,1.5,p.z),M4.ry(p.a+Math.sin(i*3)*.3))}
 return[things,ground,room]}
