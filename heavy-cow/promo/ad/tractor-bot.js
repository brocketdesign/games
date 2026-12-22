// For the ad only: a pilot with no judgement. Beams up the tractor again and again until the ship gives up.
window.BOT={t:0,ready:()=>window.game,start(){game.start(3);const s=game.s;s.items.splice(0,99,...s.items.filter(e=>e.k!='farmer'&&(e.k=='tractor'||Math.abs(e.x-1300)>330)));const e=s.items.find(e=>e.k=='tractor');e.x=1180;e.dir=1;e.v=0},
 key(d,c){window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,bubbles:true}))},
 tick(t){const s=game.s,o=[],e=s.items.find(e=>e.k=='tractor');if(e&&!s.over){const d=e.x-game.ship.x;this.key(d>25,'ArrowRight');this.key(d<-25,'ArrowLeft');this.key(Math.abs(d)<60&&game.ship.blown<=0&&t>1.2&&e.y<2,'Space')}
  if(s.dents>this.t){this.t=s.dents;o.push('dent '+s.dents)}if(s.over&&!this.o){this.o=1;o.push('crash')}return o}};
