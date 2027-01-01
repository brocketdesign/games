// Lets tools/record.cjs play this game. The game's own pilot drives. BOTD = first shift (0 to 5, 9 = endless), BOTP = the pilot.
window.BOT={ready:()=>window.game,start(){game.start(window.BOTD??3,true);game.auto(window.BOTP||{wob:.1,react:.4})},
 tick(){const s=game.s,o=[];for(const f of s.floats)if(!f.seen){f.seen=1;o.push(f.s)}if(s.over&&!this.o){this.o=1;o.push('over: '+s.over)}return o}};
