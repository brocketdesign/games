// The ad, told in words on the screen. Runs inside the game's page: film.cjs asks for one frame at a time.
// Every shot is played by the game's own rules; only the camera and the time of day are chosen here.
{const LEN=28,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ez=x=>{x=cl(x);return x*x*(3-2*x)},mx=(a,b,t)=>a+(b-a)*t;
const V=valley;let back=0;window.valley=(c,z,o)=>V(c,z+back,o,back?6:5);
document.head.insertAdjacentHTML('beforeend',`<style>#score,#seeds,#tools,#say,#veil,.page{display:none!important}.w{position:fixed;left:0;right:0;text-align:center;font-family:Shrikhand;color:#fffaf0;line-height:1.04;text-shadow:0 2px 3px #12303a99,0 4px 34px #12303a99;white-space:nowrap}.tags{display:flex;gap:8px;justify-content:center;font:750 19px Figtree;text-shadow:none}.tags span{background:#fffaf0;color:#1f3a40;border-radius:20px;padding:8px 15px}#dim{position:fixed;inset:0;background:#dfe9e4;pointer-events:none}</style><div id="dim"></div>`.replace('<div id="dim"></div>',''));document.body.insertAdjacentHTML('beforeend','<div id="dim"></div>');
// text, first and last second, top (of 960), size
const WORDS=[['Long day?',.4,1.75,120,82],['This is Pip.',1.95,3.4,120,80],['Tap to go up.',3.6,4.95,112,66],['Breathe out<br>on the way down.',5.0,7.5,100,51],['Every seed<br>plays a note.',7.9,10.1,100,68],['The further you go,<br>the faster you fly.',10.5,13.4,100,46],['Stay for<br>the sunset.',13.9,15.6,100,74],['And the fireflies.',15.7,17.05,112,52],['And if you crash?',17.35,18.75,112,50],['You just sit down<br>for a while.',18.9,20.7,100,50],
 ['Quiet Bird',21.1,99,104,84],['A game for breathing out',21.6,99,204,28,'Figtree'],['TAGS',24.6,99,716,0],['Play it free at',22.6,99,596,30,'Figtree'],['ufoops.com',23.5,99,628,70]].map(([t,a,b,y,z,f])=>{const e=document.createElement('div');if(t=='TAGS'){e.className='w tags';e.innerHTML='<span>No download</span><span>No login</span><span>No ads in game</span>'}else{e.className='w';e.innerHTML=t;e.style.fontSize=z+'px';if(f)e.style.cssText+=`;font-family:${f};font-weight:700`}document.body.append(e);return{e,a,b,y}});
const run=(d,s)=>{game.day(d);game.start();game.auto(true);for(let i=0;i<s*60;i++)game.advance(1/60)};
const next=k=>game.s.gates.find(g=>g.z<game.s.b.z-k);let mark=null;
const SHOTS=[
 {a:0,b:3.5,init(){run(.15,4.2)},back:34,view:(b,T,u)=>({eye:[mx(4.6,5.3,u),b.y*.7+mx(1.9,2.5,u),b.z-mx(3.7,2.7,u)],at:[0,b.y*.7+2.35,b.z-mx(.3,.9,u)],fov:1.02,focus:[0,b.z]})},
 {a:3.5,b:7.7,init(){run(1.2,8)}},
 {a:7.7,b:10.3,init(){run(2.3,6.5)},view:(b,T,u)=>({eye:[mx(2.7,2,u),b.y*.75+mx(2.3,3,u),b.z+mx(5.6,7,u)],at:[-.1,b.y*.75+2,b.z-6],fov:1.02})},
 {a:10.3,b:13.6,init(){for(let k=0;k<30;k++){game.day(.9);game.menu();game.auto(true);game.start();for(let i=0;i<60*200&&game.s.score<42&&game.s.mode=='play';i++)game.advance(1/60);if(game.s.mode=='play')break}game.day(1.15)}},
 {a:13.6,b:17.2,init(){run(2.35,7)},day:u=>mx(2.35,4.35,ez(u*1.05))},
 {a:17.2,b:20.9,init(){run(.1,10);let g=next(17);while(game.s.b.z-g.z>13)game.advance(1/60);mark=g},tick(){const s=game.s;if(mark&&s.b.z-mark.z<(window.DROP||5.2)){game.auto(null);mark=null}}},
 {a:20.9,b:LEN,init(){run(2.38,12);game.auto(null);for(let i=0;i<600&&game.s.b.v!==undefined;i++)game.advance(1/60)},back:0,view:(b,T,u)=>({eye:[mx(2.5,1.5,u),b.y+mx(1.5,1.8,u),b.z+mx(5.4,6.2,u)],at:[0,b.y+.1,b.z],fov:1.0})}];
const log=[];for(const k of Object.keys(Sound))if(typeof Object.getOwnPropertyDescriptor(Sound,k).value=='function'&&!['wake','set','mood'].includes(k))Sound[k]=(...a)=>log.push([k,...a]);Sound.wake=()=>{};
window.AD={LEN,SHOTS,init(i){this.i=i;log.length=0;game.quality(4,Math.sqrt(1080*1920/.86e6));const s=SHOTS[i];s.init();back=s.back||0;log.length=0;for(let k=0;k<50;k++)game.frame(1/30)},
 // draws frame n and returns the sounds made in it
 frame(n){const t=n/30,s=SHOTS[this.i],u=cl((t-s.a)/(s.b-s.a));game.view=s.view?(b,T)=>s.view(b,T,ez(u)):null;for(let k=0;k<2;k++){s.tick&&s.tick();if(s.day)game.day(s.day(u));game.advance(1/60)}if(s.day)game.day(s.day(u));game.frame(1/30);
  for(const w of WORDS){const i=ez((t-w.a)/.4),o=1-ez((t-w.b+.3)/.3),k=i*o;w.e.style.opacity=k;w.e.style.visibility=k>.001?'':'hidden';w.e.style.top=w.y+(1-i)*16+'px'}
  document.getElementById('dim').style.opacity=Math.max(0,1-Math.abs(t-20.9)/.22)*.8+ez((t-LEN+.35)/.35)*0;
  const r=log.splice(0).map(e=>[+t.toFixed(3),...e]);return{r,s:game.s.state,score:game.s.score}}}}
