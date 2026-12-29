// For the ad only: sets the pieces up for one shot each and moves the camera. Walking, seeing, catching and pouncing are the game's own rules.
// window.SHOT = walk, lie, cat or pile. Copy it over promo/bot.js (with SHOT set) to film again.
window.BOT={t:0,ready:()=>window.game,l:[],
 start(){const k=SHOT;game.start(k=='cat'?1:0);document.getElementById('hud').style.display='none';game.set({intro:0,vacs:[],ducks:[]});game.auto({idle:1});
  const h=game.hero,row=(n,x,y)=>{h.x=x;h.y=y;h.inv=0;const t=[];for(let i=0;i<=n*60;i++)t.push({x:x-i*8,y});game.set({trail:t,line:Array.from({length:n},(_,i)=>({k:'bdcebc'[i],x:x-58*(i+1),y,hx:150,hy:250,a:0,ph:0,t:0}))})};
  const lost=(...a)=>a.map(([k,x,y])=>({k,x,y,hx:x,hy:y,t:1})),man=(way,x,y,a)=>({way,i:0,v:92,path:[],x,y,a,t:0,ph:0,sus:0,st:'walk',see:0});
  if(k=='walk'){row(0,140,750);game.set({lost:lost(['b',330,750],['d',500,745],['c',670,750]),men:[man([[9,4],[9,6],[9,4]],950,450,2.6)]})}
  if(k=='lie'){row(1,330,465);game.set({lost:[],men:[man([[7,4],[7,1],[8,2]],1010,450,3.14)]})}
  if(k=='pile'){row(6,488,465);game.set({lost:[],men:[man([[5,4],[5,3]],1062,450,3.14)]})}
  if(k=='cat'){row(1,470,560);const c=game.s.cats[0];c.st='zz';c.t=.75;game.set({men:[],lost:lost(['d',1010,560])})}
  this.c=k=='cat'?[720,400]:k=='walk'?[330,650]:k=='pile'?[590,440]:[600,430];this.cam()},
 cam(){const z=(SHOT=='pile'?540/840:SHOT=='cat'?540/760:540/640);if(SHOT=='pile'){const u=Math.min(1,Math.max(0,(this.t-1.75)/.55)),e=u*u*(3-2*u),w=380+400*e,x=game.hero.x+112-192*e,y=440;game.cam.z=540/w;game.cam.ox=270-x*540/w;game.cam.oy=390-y*540/w;return}game.cam.z=z;game.cam.ox=270-this.c[0]*z;game.cam.oy=390-this.c[1]*z},
 tick(t){const s=game.s,h=game.hero,k=SHOT,o=[];let x=0;this.t=t;
  if(k=='walk')x=1;if(k=='lie')x=t<1.05||t>5.1?1:0;if(k=='pile')x=t<.7?1:0;if(k=='cat')x=t<1.55||t>3.0&&t<3.4?1:0;
  game.inp.x=x;game.inp.y=0;if(k=='walk')this.c[0]+=(Math.max(330,h.x+60)-this.c[0])*.04;this.cam();
  for(const f of s.floats)if(!f.seen){f.seen=1;o.push(f.s)}if(s.bust&&!this.b){this.b=1;o.push('caught by '+s.bust.how)}const q=s.cats[0]?.st;if(q&&q!=this.q){this.q=q;o.push('cat '+q)}const lit=s.men.some(m=>game.sees(m,h));if(lit!=this.lit){this.lit=lit;o.push(lit?'light on':'light off')}return o}};
