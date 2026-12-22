// Lets tools/record.cjs play this game. The game's own computer player does the steering.
window.BOT={last:'',best:null,score:0,
 ready:()=>window.game,
 start(){document.getElementById('name').value='You';game.start(true);game.auto(true)},
 tick(){const s=game.s,o=[],m=document.getElementById('msg'),t=m.classList.contains('on')?m.textContent:'';
  if(t&&t!=this.last)o.push(t);this.last=t;
  if(s.me.best!=this.best){this.best=s.me.best;o.push('first '+this.best)}
  if(s.me.score-this.score>=60)o.push('+'+(s.me.score-this.score)+' points');this.score=s.me.score;
  if(s.over&&!this.over){this.over=1;o.push('match over, score '+s.me.score)}return o}};
