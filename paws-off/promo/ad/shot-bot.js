// For the ad only: sets the cats down for one shot each. Walking, leaping, sitting, typing and the boss are the game's own rules.
// SHOT = sit, type, kit, dark, mug or boss. To film again: put `window.SHOT='type';` and this file in a copy of the game's promo/bot.js.
window.BOT={ready:()=>window.game,
 start(){const k=SHOT,G=game,c=(kk,w,d,l,o={})=>G.newCat(!!o.kit,{k:kk,w,show:w,d,l,l0:l,v:1,...o});
  G.set({pace:1});G.start({kit:1,dark:2,boss:5}[k]||0,true);document.getElementById('hud').style.display='none';document.getElementById('title').style.display='none';G.set({intro:0,next:99});
  if(k=='sit'){c('e','NAP',.075,.1);c('a','LAP',.42,-.62);c('c','PURR',.55,.7);c('d','WORK',.72,-.1)}
  if(k=='type'){c('c','TUNA',.24,-.45);c('f','YARN',.40,.55);c('a','MEOW',.55,-.1);c('d','DESK',.75,.6);c('b','NAP',.85,-.6);c('e','LAP',.95,.2);G.auto({cps:6.5,err:0,look:.12})}
  if(k=='kit'){[...'QMTAKZPGRWEUHSOBDFIJL'].forEach((h,i)=>c('ghi'[i%3],h,.16+i*.042,[-.7,.5,-.1,.85,-.45,.25,-.9,.7,.05,-.6,.4,.9,-.25,.6,-.8,.1,-.4,.8,-.1,.5,-.7][i],{kit:true}));G.auto({cps:5.2,err:0,look:.02})}
  if(k=='dark'){c('e','GHOST',.20,-.42);c('d','NIGHT',.34,.5);c('b','BLINK',.62,-.1)}
  if(k=='mug'){c('f','SOFA',.07,.75);c('b','LATE',.5,-.5);c('d','PLAN',.7,.1)}
  if(k=='boss'){G.s.boss.d=.5;G.s.boss.hp=7}},
 tick(t){const s=game.s,o=[];if(SHOT=='boss'&&t>1.9&&!this.a){this.a=1;game.auto({cps:8,err:0,look:.05})}
  for(const c of s.cats){const q=c.st+(c.how?' '+c.how:'')+(c.broke?' BROKE':'')+(c.boxed?' boxed':'');if(q!=c.q){c.q=q;o.push(`${c.w||c.w0||c.k} ${q}`)}}
  if(s.boss){const q=s.boss.st+' '+s.boss.hp;if(q!=this.b){this.b=q;o.push('boss '+q)}}
  if(s.good!=this.g){this.g=s.good;o.push('key')}return o}};
