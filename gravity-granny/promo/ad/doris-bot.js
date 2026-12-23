// For the ad only: Granny waits above the road, then sits down on Doris.
window.BOT={ready:()=>window.game,start(){game.start(5);const g=game.gr,d=game.s.doris;game.s.items.splice(0,999,...game.s.items.filter(e=>e.k=='ball'&&e.y>560));d.x=330;g.x=d.x-190;g.y=330;g.vx=760;g.vy=100;g.ground=false;this.key(1);this.key(0)},
 key(d){window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:'Space',bubbles:true}))},
 tick(t){const g=game.gr,d=game.s.doris,o=[],c=game.s.cam,h=innerHeight,z=.95;c.gy=h*.88;c.z=z;if(d.wait>2.97)o.push('Doris');this.key(d.wait>0?g.y<300:t<1.5&&g.y<350||g.x<d.x-150&&g.y<250);return o}};
