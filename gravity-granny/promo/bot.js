// Lets tools/record.cjs play this game. The game's own pilot does the flying. BOTD = day (0 to 6), BOTL = how forgetful the pilot is, BOTZ = zoom for close-ups.
window.BOT={zoom(){const z=window.BOTZ;if(!z)return;const c=game.s.cam,h=innerHeight,y=Math.max(h*.88,h*.52+game.gr.y*z);c.gy=c.z==z?c.gy+(y-c.gy)*.12:y;c.z=z},last:'',l:0,b:0,ready:()=>window.game,
 start(){game.start(window.BOTD??0);game.auto({lazy:window.BOTL||0})},
 tick(){this.zoom();const s=game.s,g=game.gr,o=[],m=document.getElementById('msg'),t=m.classList.contains('on')?m.textContent:'';
  if(t&&t!=this.last)o.push('says: '+t);this.last=t;if(s.lines>this.l)o.push('BINGO '+s.lines);this.l=s.lines;
  if(s.bumps>this.b)o.push('bump '+s.bumps+(g.pants>0?' pants':g.zap>0&&g.stun>0?' storm':g.spin>0?' wall':' bird'));this.b=s.bumps;
  if(g.joy>.85&&!this.j)o.push('trampoline');this.j=g.joy>.5;if(s.doris&&s.doris.wait>2.9)o.push('Doris');if(g.tea<=0&&!this.e)o.push('out of tea');this.e=g.tea<=0;
  if(s.over&&!this.o){this.o=1;o.push(`over: ${s.over}, ${s.clock.toFixed(1)}s, ${s.lines} bingos, ${s.bumps} bumps, ${s.stars} stars, ${s.dist} m`)}return o}};
