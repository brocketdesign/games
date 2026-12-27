// For the ad only: puts the things on the desk and moves the paw for one shot each. The pushing, crashing, catching and prices are the game's own.
// window.SHOT = merge, watch, dogs or safe. Copy it over promo/bot.js (with SHOT set) to film again.
window.BOT={ready:()=>window.game,b:0,
 start(){const k=SHOT,d={merge:0,watch:2,dogs:3,safe:3}[k],l=game.LEVELS[d];document.getElementById('msg').style.display='none';Object.assign(l,{first:0,cap:0,cactus:0,fish:k=='watch'?0:l.fish});if(k=='dogs')l.dogs=[330,300];if(k=='safe')l.dogs=[330];if(k!='watch')l.watch=0;game.start(d)},
 path(u,p){for(let i=0;i<p.length;i++)if(u<p[i][0]){if(!i)return p[0];const a=p[i-1],b=p[i],q=(u-a[0])/(b[0]-a[0]);return[u,a[1]+(b[1]-a[1])*q,a[2]+(b[2]-a[2])*q,a[3]]}return p.at(-1)},
 tick(t){const s=game.s,o=[],k=SHOT;if(s.intro>0){this.t0=t;return o}const u=t-this.t0,put=(n,x,y)=>{const o=game.add(n,x,y,true);o.f=1;return o};
  if(!this.a){this.a=1;const P={merge:[['mug',-70,40],['phone',-13,40],['clock',46,40],['trophy',100,40],['laptop',162,40],['stapler',-215,-20],['lamp',190,-55],['plant',-170,-70]],
    watch:[['vase',150,-12],['trophy',208,-12],['mug',-60,40],['paper',-150,-30],['clock',20,70]],
    dogs:[['mug',-120,40],['globe',95,45],['laptop',200,-40],['cake',-20,-20],['lamp',-215,10]],
    safe:[['safe',0,10],['mug',-150,60],['trophy',160,50],['plant',-200,-50],['clock',215,-40]]}[k];for(const[n,x,y]of P)put(n,x,y);const f=s.things.find(o=>o.k=='fish');if(f){f.x=k=='safe'?-120:-90;f.y=-78}game.price={merge:92,watch:118,dogs:210,safe:196}[k];if(k=='watch'){s.rabbit.t=.1;s.dogs[0].s=0;s.dogs[0].v=0}}
  if(k=='watch')s.rabbit.side=-1;
  const W={merge:[[0,60,-85,0],[.7,-128,38,0],[.9,-128,39,1],[1.9,322,40,1],[9,322,40,1]],watch:[[0,70,-80,0],[1.2,85,-12,0],[1.3,85,-12,1],[2.2,322,-12,1],[9,322,-12,1]],
   dogs:[[0,-60,-60,0],[.5,-120,-20,0],[.6,-120,-20,1],[1.0,-120,150,1],[1.05,-120,150,0],[1.6,95,-18,0],[1.75,95,-18,1],[2.2,95,160,1],[9,95,160,1]],
   safe:[[0,40,-88,0],[.6,0,-72,0],[.7,0,-72,1],[2.1,0,150,1],[9,0,150,1]]}[k],q=this.path(u,W);game.inp.x=q[1];game.inp.y=q[2];game.inp.down=!!q[3];game.inp.far=false;
  for(const f of s.floats)if(!f.seen){f.seen=1;o.push(f.s)}if(s.broken>this.b){o.push('broken '+s.broken+' price '+Math.round(s.price));this.b=s.broken}for(const d of s.dogs)if(d.st!='run'&&d.was!=d.st)o.push('dog '+d.st);for(const d of s.dogs)d.was=d.st;return o}};
