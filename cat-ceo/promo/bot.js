// Lets tools/record.cjs play this game. The game's own pilot does the pushing. BOTD = quarter (0 to 6), BOTL = how careless the pilot is.
window.BOT={last:'',ready:()=>window.game,b:0,c:0,
 start(){game.start(window.BOTD??3);game.auto({lazy:window.BOTL||0})},
 tick(){const s=game.s,o=[],m=document.getElementById('msg'),t=m.classList.contains('on')?m.textContent:'';if(t&&t!=this.last)o.push('says: '+t);this.last=t;
  for(const f of s.floats)if(!f.seen){f.seen=1;if(/[a-z]{3}/.test(f.s))o.push(f.s)}if(s.caught>this.c)o.push('caught '+s.caught);this.c=s.caught;if(s.over&&!this.o){this.o=1;o.push(`over: ${s.over}, price ${s.price.toFixed(0)}, ${s.broken} broken, best merger ${s.best}, ${s.stars} stars`)}return o}};
