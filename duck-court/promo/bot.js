// Lets tools/record.cjs play this game. The game's own pilot does the judging. BOTD = court (0 to 6), BOTT = seconds to think, BOTW = [cases to get wrong],
// BOTL = [[case, law kind, law id]], BOTC = {case: {sp, hat, face, item, fox, group, swap}} to choose who appears, BOTS = seconds a law card stays, BOTZ = [zoom, x, y].
window.BOT={last:'',ready:()=>window.game,
 start(){const w=window;if(w.BOTL)game.LEVELS[w.BOTD??5].law=w.BOTL.map(l=>[l[0],[l[1]]]);const mk=()=>{const p=game.s.plan;(w.BOTL||[]).forEach((l,i)=>{if(l[2]&&p[i])for(let k=0;k<400&&p[i].l.id!=l[2];k++)p[i].l=game.make(l[1],[])})};
  game.start(w.BOTD??5,1);if(w.BOTL){mk();const r=game.s.laws,z=game.s.plan.filter(e=>e.at==0).map(e=>e.l);r.splice(0,r.length,...z.reverse());game.card(z.slice().reverse())}
  game.auto({t:w.BOTT??.8,l:0,wrong:w.BOTW||[],skip:w.BOTS||1.6});if(w.BOTZ)game.zoom={z:w.BOTZ[0],x:w.BOTZ[1],y:w.BOTZ[2],q:1}},
 tick(){const s=game.s,o=[],C=window.BOTC||{};for(const c of s.line)if(C[c.i]&&!c.set){c.set=1;Object.assign(c,{hat:'',face:'',item:'',fox:0,group:0,swap:null,say:''},C[c.i])}
  const m=document.getElementById('msg'),t=m.classList.contains('on')?m.textContent:'';if(t&&t!=this.last)o.push('says: '+t);this.last=t;
  if(s.phase!=this.ph){if(s.phase=='law')o.push('law: '+s.plan.filter(e=>e.at==s.idx).map(e=>e.l.t||'paws').join(', '));if(s.phase=='judge'){const c=s.line[0];o.push(`case ${c.i}: ${[c.fox&&'LAWYER',c.group&&'GROUP',c.sp,c.hat,c.face,c.item,c.swap&&'SWAP'].filter(Boolean).join(' ')}`)}this.ph=s.phase}
  for(const f of s.floats)if(!f.seen){f.seen=1;if(f.c!='q')o.push(f.s)}
  if(s.over&&!this.o){this.o=1;o.push(`over: ${s.over}, ${s.bread} loaves, ${s.right} right, ${s.wrong} wrong, ${s.stars} stars`)}return o}};
