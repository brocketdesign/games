// Lets tools/record.cjs play this game. The game's own pilot does the fighting. BOTD = grudge (0 to 6), BOTL = how careless the pilot is, BOTZ = zoom for close-ups that follow the goose, BOTH = health at the start.
window.BOT={last:'',ready:()=>window.game,c:0,h:100,
 start(){game.start(window.BOTD??5);game.auto({lazy:window.BOTL||0,hold:window.BOTHOLD||.42});if(window.BOTH)game.gs.hp=this.h=window.BOTH},
 zoom(){const z=window.BOTZ;if(!z)return;const c=game.cam,g=game.gs,s=game.s,w=innerWidth/2/z,h=innerHeight/2/z,k=(v,m)=>Math.max(-m,Math.min(m,v));c.z=z;c.ox=innerWidth/2;c.oy=innerHeight/2;const x=k(g.x,Math.max(0,s.A+30-w)),y=k(g.y-50,Math.max(0,s.B+60-h));if(!this.z){this.z=1;c.x=x;c.y=y}c.x+=(x-c.x)*.07;c.y+=(y-c.y)*.07},
 tick(){this.zoom();const s=game.s,g=game.gs,o=[],m=document.getElementById('msg'),t=m.classList.contains('on')?m.textContent:'';
  if(t&&t!=this.last)o.push('says: '+t);this.last=t;for(const f of s.floats)if(!f.seen){f.seen=1;if(f.c=='b'||f.c=='q'||/Yum|Splash|Clang/.test(f.s))o.push(f.s)}
  if(g.ch&&!this.ch){this.n=0;this.at=s.launches}if(!g.ch&&this.ch&&g.combo>2)o.push('charge took '+g.combo);this.ch=g.ch;
  if(g.hp<this.h-2)o.push('ouch, health '+Math.round(g.hp));this.h=g.hp;if(g.net>0&&!this.net)o.push('netted');this.net=g.net>0;if(g.honkT>.53)o.push('honk');
  for(const b of s.obs)if(b.used&&!b.seen){b.seen=1;o.push(b.k+' goes')}
  if(s.over&&!this.o){this.o=1;o.push(`over: ${s.over}, ${s.clock.toFixed(1)}s, ${s.out} villagers, health ${Math.round(g.hp)}, ${s.stars} stars`)}return o}};
