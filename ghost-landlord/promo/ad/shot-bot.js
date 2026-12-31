// For the ad only: puts the tenants in place, presses and lets go at a known moment and moves the camera. Paying, shrugging, moving out and being caught are the game's own rules.
// window.SHOT = intro, hold, shrug, out or catch. In "hold" the haunting grows at half speed, so that the viewer can follow the needle.
window.BOT={ready:()=>window.game,
 hide(){for(const i of['tools','gone','ticket','talk','big'])document.getElementById(i).style.display='none'},
 put(k,r,x,o={}){const p=game.person(k,r);p.x=x;p.t=99;return Object.assign(p,o)},
 look(r,z,dy=0,dx=0){const c=game.s.cam;c.z=z;c.ox=innerWidth/2-(game.X0(r)+150+dx)*z;c.oy=innerHeight/2-(game.Y0(r)+122+dy)*z},
 start(){const k=window.SHOT;game.start(5,true);this.hide();game.sharp(2);game.auto({off:1});game.set({later:[]});const P=(...a)=>this.put(...a);let f=[],g=[];this.v=game.s.L.v;
  if(k=='intro'){f=[P('mouse',1,110),P('bear',3,90),P('granny',4,70),P('frog',6,120),P('fox',7,80,{t:1})];this.g=2}
  if(k=='hold'){f=[P('granny',2,95),P('mouse',0,110),P('bear',4,90),P('frog',5,100)];game.s.L.v=28;this.g=2}
  if(k=='shrug'){f=[P('bear',3,95),P('mouse',5,110),P('granny',1,90),P('fox',2,100,{t:99})];this.g=3}
  if(k=='out'){f=[P('fox',4,120,{t:99}),P('mouse',2,110),P('granny',5,90),P('bear',7,100)];game.s.L.v=95;this.g=4}
  if(k=='catch'){f=[P('mouse',5,105),P('granny',3,90),P('frog',7,100)];const q=P('mouse',4,190,{k:'pug',w:null});g=[q];this.pug=q;game.s.L.v=17;this.g=5}
  game.set({folk:f,pugs:g});const G=game.s.ghost;G.r=this.g;G.x=game.X0(this.g)+195;G.y=game.Y0(this.g)+92;this.done={}},
 once(k,c,f){if(c&&!this.done[k]){this.done[k]=1;f()}},
 tick(t){const k=window.SHOT,s=game.s,o=[],r=this.g,e=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
  if(k=='intro'){const u=e((t-1.7)/1.5),a=.72+.02*t,z=a+(2.15-a)*u,c=s.cam,X=(1-u)*304+u*(game.X0(2)+190),Y=(1-u)*430+u*(game.Y0(2)+105);c.z=z;c.ox=innerWidth/2-X*z;c.oy=innerHeight*.53-Y*z}
  if(k=='hold'){this.look(r,1.72+.03*t,-6);this.once('p',t>=1.15,()=>game.press(r));this.once('r',t>=3.8,()=>game.release())}
  if(k=='shrug'){this.look(r,1.78,-6);this.once('p',t>=.12,()=>game.press(r));this.once('r',t>=.5,()=>game.release())}
  if(k=='out'){this.look(r,1.75,-6);this.once('p',t>=.05,()=>game.press(r));this.once('r',t>=.9,()=>game.release())}
  if(k=='catch'){this.look(r,1.6,-6,-48*e((t-1.45)/.5));this.once('p',t>=.35,()=>game.press(r));this.once('w',t>=1.0,()=>{game.send(this.pug,5,95);this.pug.goal.x=70})}
  if(s.hold.on)o.q=s.hold.q;for(const f of s.floats)if(!f.seen){f.seen=1;o.push(f.s)}const st=s.folk[0]?.st+(s.pugs[0]?.st||'');if(st!=this.st){this.st=st;o.push(st)}return[...o]}};
