// For the ad and the posters only: seats one customer, starts the trick at a known moment and moves the camera. Cutting, sneezing, growing and being caught are the game's own rules.
// window.SHOT = intro, heart, sneeze, grow, look or end. Copy it over promo/bot.js (with SHOT set) to film again.
window.BOT={ready:()=>window.game,
 hide(){for(const i of['tools','slips','ticket','talk','big','done'])document.getElementById(i).style.display='none'},
 seat(d,x={}){const c=game.seat({...d});Object.assign(c,{st:'cut',x:0,t:0,left:60},x);return c},
 cam(z,x,y){const c=game.s.cam;c.z=z;c.ox=x;c.oy=y},
 trim(c,to=999,cut=c.cut,rough=3){const T=game.cuts[cut].t;for(const s of c.hair){const a=Math.abs(((s.a+90)%360+540)%360-180);if(a<to)s.r=Math.min(s.r,Math.max(s.r0+3,T(s.a)+Math.random()*rough))}c.dirty=1},
 start(){const k=window.SHOT,D=game.day;game.start(0,true);this.hide();game.sharp(2);const i=game.s.inp;let c;
  if(k=='intro'){c=this.seat(D[0]);game.auto({v:0,slow:99});this.f=[.86,270,520]}
  if(k=='heart'){c=this.seat(D[2]);game.auto({v:330,err:2,slow:.1});this.f=[.86,270,500]}
  if(k=='sneeze'){c=this.seat(D[4],{tr:1.62});game.auto({v:380,err:3,slow:99});this.f=[.86,270,500]}
  if(k=='grow'){c=this.seat(D[6]);this.trim(c,999,c.cut,22);c.cutHair=999;game.auto({v:0,slow:99});this.f=[.9,270,480]}
  if(k=='look'){c=this.seat(D[7],{eye:0,eyeT:1.6});game.auto({v:125,err:2,slow:99});this.f=[1.02,270,480]}
  if(k=='end'){c=this.seat({...D[1],cut:'star'});this.trim(c);game.auto({v:0,slow:99});this.f=[.55,270,350]}
  this.c=c;this.cam(...this.f)},
 tick(t){const s=game.s,c=this.c,k=window.SHOT,i=s.inp,w=s.claw,o=[];const z=this.f[0]*(k=='end'?1:1+t*.012);this.cam(z,this.f[1],this.f[2]);
  if(k=='intro'){const u=Math.min(1,Math.max(0,(t-.9)/.4)),e=1-(1-u)**3;i.far=false;i.down=false;i.x=225-40*e+Math.sin(t*2)*6;i.y=150-330*e;if(t>1.55&&t<2.5)w.cut=.05;if(t>2.95)c.ouch=.5}
  if(k=='end'){c.st='done';c.stars=3;c.score=99;c.t=1;c.left=9;i.far=true;i.down=false}
  if(k=='grow')i.far=true;
  if(k=='look'&&c.eye==2)c.eyeT=9;
  if(c.st!=this.l){this.l=c.st;o.push(c.st)}for(const f of s.floats)if(!f.seen){f.seen=1;o.push(f.s)}if(c.eye!=this.e){this.e=c.eye;o.push('eye '+c.eye)}return o}};
