// Lets tools/record.cjs play this game. The game's own pilot does the cutting. BOTD = first customer (0 to 7, 9 = overtime), BOTP = the pilot.
window.BOT={last:'',ready:()=>window.game,start(){game.start(window.BOTD??0,true);game.auto(window.BOTP||{v:230,err:4})},
 tick(){const s=game.s,c=s.cust,o=[];if(c.st!=this.last){this.last=c.st;o.push(c.n+' '+c.st+(c.st=='done'?' '+c.score+'%':''))}for(const f of s.floats)if(!f.seen){f.seen=1;o.push(f.s)}if(s.over&&!this.o){this.o=1;o.push('over: '+s.over)}return o}};
