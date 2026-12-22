// Lets tools/record.cjs play this game. The game's own pilot does the flying. BOTN = night (0 to 7), BOTC = when it lets go.
window.BOT={last:'',kg:0,d:0,was:0,ready:()=>window.game,
 start(){game.start(window.BOTN??0);game.auto({cut:window.BOTC??.78})},
 tick(){const s=game.s,o=[],m=document.getElementById('msg'),t=m.classList.contains('on')?m.textContent:'';
  if(t&&t!=this.last)o.push(t);this.last=t;if(s.kg-this.kg>=200)o.push('+'+(s.kg-this.kg)+' kg');this.kg=s.kg;
  if(s.dents>this.d)o.push('dent '+s.dents);this.d=s.dents;if(s.over&&!this.over){this.over=1;o.push(`over: ${s.kg} kg, ${s.stars} stars, ${s.dents} dents, ${s.time.toFixed(1)}s left`)}return o}};
