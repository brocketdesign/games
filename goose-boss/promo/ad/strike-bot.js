// For the ad only: six brooms in a row, one long pull, one strike. The charge itself is the game's own.
window.BOT={n:0,ready:()=>window.game,start(){game.LEVELS[0].cap=6;game.start(0)},
 tick(t){const s=game.s,g=game.gs,c=game.cam,z=.8,o=[];if(!this.set&&s.foes.length>=6&&s.foes.every(e=>e.st!='enter')){this.set=t;s.queue.length=0;g.x=-215;g.y=70;s.obs.splice(0,9);s.foes.forEach((e,i)=>{e.x=90+(i%3)*78+(i>2?40:0);e.y=70+(i<3?-34:44);e.cd=9;e.st='walk';e.t=0;e.kx=e.ky=0});g.hp=100;g.vx=g.vy=0;g.stun=g.inv=0}
 c.z=z;c.ox=innerWidth/2;c.oy=innerHeight/2;c.x=20;c.y=10;if(this.set){const u=t-this.set;if(u<.3)g.x=-215,g.y=70;else if(u<2.1){Object.assign(game.aim,{on:true,dx:1,dy:.02,pow:Math.min(1,(u-.3)/1.1)});g.breath=0}else if(!this.go){this.go=1;game.aim.on=false;game.aim.pow=0;game.launch(1,.02,1);o.push('launch')}}
 for(const f of s.floats)if(!f.seen){f.seen=1;o.push(f.s)}return o}};
