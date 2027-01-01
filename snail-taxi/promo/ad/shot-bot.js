// For the ad only: puts snail, passengers, beetle and owl in place and moves the camera. Speed on slime, slipping, pecking and bonking are the game's own rules.
// window.SHOT = intro, road, stack, slip or owl
window.BOT={ready:()=>window.game,
 hide(){document.getElementById('hud').style.display='none'},
 who(k,to,o={}){const s=game.s;return Object.assign({k,w:game.who[k],at:s.places[0],to:s.places[to],x:0,y:0,t:30,t0:30,pop:1,ph:1,mood:1,ride:60,fare:12},o)},
 cam(x,y,z){const c=game.s.cam;c.z=z;c.ox=innerWidth/2-x*z;c.oy=innerHeight*.56-y*z},
 go(x,y){game.auto({off:1,aim:x==null?null:{x,y}})},
 road(pts){for(let i=1;i<pts.length;i++){const[a,b]=pts[i-1],[c,d]=pts[i],n=Math.ceil(Math.hypot(c-a,d-b)/4);for(let j=0;j<=n;j++)game.stamp(a+(c-a)*j/n,b+(d-b)*j/n)}},
 start(){const k=window.SHOT,M={intro:0,road:0,stack:3,slip:0,owl:2};game.start(M[k],true);this.hide();game.sharp(2);game.set({later:[],wait:[],riders:[],nextIn:999});const s=game.s,S=s.S;s.owl.t=s.cab.t=999;this.done={};
  const at=(x,y,a=0)=>{S.x=x;S.y=y;S.a=a};
  if(k=='intro'){at(330,850);game.set({riders:[this.who('wood',0,{mood:.9}),this.who('ant',0,{mood:.2,ride:900})]})}
  if(k=='road'){at(58,860);game.set({riders:[this.who('lady',2)]});this.road([[452,862],[600,850],[770,866]])}
  if(k=='stack'){at(345,535);this.road([[345,535],[560,522],[790,538]]);game.set({riders:[this.who('wood',5),this.who('bee',1)],wait:[this.who('lady',2,{x:565,y:528})]})}
  if(k=='slip'){at(455,1040,-1.6);this.road([[470,770],[430,870],[420,950],[455,1040]]);game.set({wait:[this.who('cat',0,{x:610,y:872})]});Object.assign(s.cab,{st:'go',x:222,y:880,a:0,life:0,sure:0,who:null,ha:0})}
  if(k=='owl'){at(235,790);game.set({riders:[this.who('ant',0),this.who('lady',0)]})}
  this.S0=[S.x,S.y]},
 once(k,c,f){if(c&&!this.done[k]){this.done[k]=1;f()}},
 tick(t){const k=window.SHOT,s=game.s,S=s.S,o=[],e=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
  if(k=='intro'){this.go(2000,S.y);this.cam(S.x+12,S.y-70,3.15-1.15*e((t-2.1)/1.2))}
  if(k=='road'){this.go(2000,862);const u=e((t-3.6)/.5);this.cx=Math.max(this.cx||0,S.x);this.cam(Math.min(S.x+30-30*u,640),S.y-60,2.45-.65*u)}
  if(k=='stack'){this.go(t>.12?2000:null,528);this.cam(S.x+10,S.y-105,2.05)}
  if(k=='slip'){this.go(null);this.cam(425,905,1.9+.05*t)}
  if(k=='owl'){this.go(t<2.8?2000:null,790);this.once('o',t>=1.3,()=>Object.assign(s.owl,{st:'circle',t:0,x:S.x+330,y:S.y-520}));this.cam(S.x+15,S.y-80,2.1)}
  for(const f of s.floats)if(!f.seen){f.seen=1;o.push(f.s)}const q=[S.fast?'fast':'slow',S.hide>.5?'hidden':'out',s.owl.st,s.cab.st].join(' ');if(q!=this.q){this.q=q;o.push(q)}return o}};
