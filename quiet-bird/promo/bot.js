// Lets tools/record.cjs play this game.
window.BOT={ready:()=>window.game,start(){game.quality(4,1);game.day(window.BOTD??1.75);game.start();game.auto(true)},n:0,tick(){const s=game.s,o=[];if(s.score!=this.n)o.push('island '+s.score);this.n=s.score;if(s.mode=='end'&&!this.e){this.e=1;o.push('lands: '+s.state)}return o}};
