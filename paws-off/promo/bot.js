// Lets tools/record.cjs play this game. The game's own pilot types. BOTD = level (0 to 6), BOTC = letters a second, BOTE = share of typos.
window.BOT={last:'',ready:()=>window.game,
 start(){game.start(window.BOTD??0,true);game.auto({cps:window.BOTC||1.9,err:window.BOTE||.02})},
 tick(){const s=game.s,o=[];for(const c of s.cats)if(!c.logged&&(c.st=='done'||c.st=='sit')){if(c.st=='sit'){if(!c.sat){c.sat=1;o.push('sits down')}}else{c.logged=1;o.push(`${c.w0||'mug lost'} (${c.how})`)}}
  if(s.boss&&s.boss.st!=this.b){this.b=s.boss.st;o.push('boss: '+this.b)}if(s.over&&!this.o){this.o=1;o.push(`over: ${s.over}, ${s.score} points, ${s.lives} mugs, ${s.wpm} wpm, ${s.stars} stars`)}return o}};
