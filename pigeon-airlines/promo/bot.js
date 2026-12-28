// Lets tools/record.cjs play this game. The game's own pilot moves the passengers. BOTD = flight (0 to 6), BOTL = how careless the pilot is.
window.BOT={last:'',ready:()=>window.game,g:0,
 start(){game.start(window.BOTD??5);game.auto({lazy:window.BOTL||0})},
 tick(){const s=game.s,o=[],m=document.getElementById('msg'),t=m.classList.contains('on')?m.textContent:'';if(t&&t!=this.last)o.push('says: '+t);this.last=t;
  for(const f of s.floats)if(!f.seen){f.seen=1;if(/[a-z]{3}/.test(f.s))o.push(f.s)}if(s.over&&!this.o){this.o=1;o.push(`over: ${s.over}, ${s.got}/${s.total} suitcases, ${s.tape} tape, ${s.stars} stars`)}return o}};
