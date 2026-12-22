// Lets tools/record.cjs play this game. The game's own computer player does the work.
window.BOT={n:{},msg:'',
 ready:()=>window.game,
 start(){game.start(true);game.auto(true)},
 tick(){const s=game.s,o=[],m=document.getElementById('msg'),t=m.classList.contains('on')?m.textContent:'';
  if(t&&t!=this.msg)o.push(t);this.msg=t;
  for(const k in s.S.staff)if(s.S.staff[k]!=this.n[k]){this.n[k]=s.S.staff[k];o.push('hired '+k)}
  if(s.S.earned>=(this.next||100)){o.push('earned '+(s.S.earned|0));this.next=(this.next||100)*2}
  return o}};
