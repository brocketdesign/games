// Lets tools/record.cjs play this game. The game's own pilot does the guarding. BOTD = plan (0 to 6), BOTL = how careless the pilot is, BOTZ = zoom, BOTX and BOTY = where the camera looks, BOTW = how long it waits for lines to cross.
window.BOT={last:'',ready:()=>window.game,c:9,
 start(){game.start(window.BOTD??4);game.auto({lazy:window.BOTL||0,patient:window.BOTW||0});if(window.BOTZ){const c=game.cam;c.z=BOTZ;c.ox=innerWidth/2;c.oy=innerHeight/2;c.x=window.BOTX||0;c.y=window.BOTY||0}},
 tick(){const s=game.s,o=[],m=document.getElementById('msg'),t=m.classList.contains('on')?m.textContent:'';if(t&&t!=this.last)o.push('says: '+t);this.last=t;
  for(const f of s.floats)if(!f.seen){f.seen=1;o.push(f.s+' @'+Math.round(f.x)+','+Math.round(f.y))}for(const d of s.devs){if(d.run>0&&!d.was)o.push(d.k+' goes, '+s.moles.filter(m=>m.st=='dig').length+' moles digging');d.was=d.run>0}
  if(s.left!=this.c&&this.c<9)o.push('flowers '+s.left);this.c=s.left;if(s.over&&!this.o){this.o=1;o.push(`over: ${s.over}, ${s.clock.toFixed(1)}s, ${s.left} flowers, ${s.stars} stars, best jump ${s.big}`)}return o}};
