// Lets tools/record.cjs play this game. The game's own pilot walks the sock. BOTD = room (0 to 6), BOTL = how careless the pilot is.
window.BOT={last:'',ready:()=>window.game,
 start(){game.start(window.BOTD??3);game.auto({lazy:window.BOTL||0})},
 tick(){const s=game.s,o=[],m=document.getElementById('msg'),t=m.classList.contains('on')?m.textContent:'';if(t&&t!=this.last)o.push('says: '+t);this.last=t;
  for(const f of s.floats)if(!f.seen){f.seen=1;o.push(f.s)}if(s.over&&!this.o){this.o=1;o.push(`over: ${s.over}, ${s.line.length}/${s.total} socks, ${s.lives} buttons, ${s.stars} stars`)}return o}};
