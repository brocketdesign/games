// Lets tools/record.cjs play this game. The game's own pilot does the haunting. BOTD = first night (0 to 5, 9 = polar night), BOTP = the pilot.
window.BOT={n:0,ready:()=>window.game,start(){game.start(window.BOTD??3,true);game.auto(window.BOTP||{err:2,slow:.3})},
 tick(){const s=game.s,o=[];for(const f of s.floats)if(!f.seen){f.seen=1;o.push(f.s)}if(s.over&&!this.o){this.o=1;o.push('over: '+s.over)}return o}};
