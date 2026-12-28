// For the ad only: sets the seats and the country for one shot each and moves one passenger. The flying, hopping and crashing are the game's own.
// window.SHOT = up, down, goat or crash. Copy it over promo/bot.js (with SHOT set) to film again.
window.BOT={ready:()=>window.game,
 start(){const k=SHOT,d={up:0,down:2,goat:3,crash:1}[k];document.getElementById('msg').style.display='none';game.start(d);
  const P={up:[['hippo',3],['peng',4],['flam',2]],down:[['eleph',2],['sheep',3],['peng',0]],goat:[['goat',0],['tort',3],['hippo',2]],crash:[['hippo',3],['sheep',1],['tort',4],['flam',2]]}[k];
  const bag=(x,h,i)=>({x,h,k:i%5,p:i,st:0});
  game.set({intro:0,X:{up:2000,down:2000,goat:1300,crash:1660}[k],h:{up:480,down:700,goat:600,crash:430}[k],people:P,
   hills:{up:[{c:4050,h:470,w:1700}],down:[{c:3300,h:90,w:1500}],goat:[{c:3000,h:230,w:1700}],crash:[{c:3180,h:560,w:1050}]}[k],
   storms:k=='down'?[{c:3750,h:470,w:1500}]:[],bags:k=='up'?[[2880,530],[3030,620],[3180,710],[3330,800],[3480,880]].map((a,i)=>bag(...a,i)):k=='down'?[[2850,650],[3000,570],[3150,490],[3300,410],[3450,340]].map((a,i)=>bag(...a,i)):[]});
  game.auto({idle:1});for(const p of game.s.people)p.wait=99;game.s.floats.length=0},
 tick(t){const s=game.s,o=[],k=SHOT,who=n=>s.people.find(p=>p.k==n);
  const mv=(n,a,b,to)=>{const p=who(n);if(t>=a&&!this.l){this.l=1;game.lift(p);game.inp.x=p.x;game.inp.y=-60}if(this.l==1){const u=Math.min(1,Math.max(0,(t-a-.15)/(b-a-.25))),q=u*u*(3-2*u);this.x0??=p.x;game.inp.x=this.x0+(game.seatX(to)-this.x0)*q;if(t>=b){this.l=2;game.drop(to);o.push('dropped')}}};
  if(k=='up')mv('hippo',.5,1.5,0);if(k=='down')mv('eleph',.5,1.5,5);if(k=='goat'){const g=who('goat');for(const a of[2.8,3.6,4.4])if(t>=a&&!(this['g'+a])){this['g'+a]=1;g.wait=0}}
  if(k=='crash')mv('hippo',1.75,2.5,5);
  if(s.tape<3&&!this.h){this.h=1;o.push('hit')}if(s.tape<2&&!this.h2){this.h2=1;o.push('hit again')}for(const f of s.floats)if(!f.seen){f.seen=1;o.push(f.s)}return o}};
