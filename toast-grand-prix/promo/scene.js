// Still pictures of the race, made with the game's own engine and models. Used by the posters and the website covers.
const mulAll=(...m)=>m.reduce(M4.mul);
function racerParts(E){return{world:worldShapes().map(s=>E.mesh(s)),body:RACERS.map(r=>E.mesh(racerShape(r.id))),wheel:E.mesh(wheelShape()),orange:E.mesh(orangeShape()),bit:E.mesh((()=>{const s=new Shape;s.paint('#e2a04f',.2).box(.5,.4,.45,.06,.1);return s})())}}
// o.cars: [racer, place along the road, metres right of the middle, extra turn, height, lean]; o.eye and o.at: camera place and target relative to road point o.i
function picture(E,P,o){const c=tp(o.i),rel=([r,u,f])=>[c.x-c.tz*r+c.tx*f,u,c.z+c.tx*r+c.tz*f],list=[];
 for(const[id,i,off,turn=0,y=0,lean=0,nose=0]of o.cars){const p=spot(i,off),b=mulAll(M4.move(p.x,y+.02,p.z),M4.ry(p.a+turn),M4.rx(nose));list.push([P.body[id],mulAll(b,M4.rz(lean)),0,1]);for(const x of[-1.3,1.3])for(const z of[-.98,.98])list.push([P.wheel,mulAll(b,M4.move(x,.56,z),M4.ry(z>0?turn*-.6:0),M4.rx(i)),0,1])}
 for(const[i,off]of o.oranges||[]){const p=spot(i,off);list.push([P.orange,mulAll(M4.move(p.x,2.1,p.z),M4.rz(.6)),0,1])}
 for(let k=0;k<(o.crumbs||0);k++){const h=n=>{const v=Math.sin(k*127.1+n*311.7)*43758.5;return v-Math.floor(v)},p=spot(o.i+2+h(1)*14,(h(2)-.5)*9),z=.4+h(4)*.7;list.push([P.bit,mulAll(M4.move(p.x,.3+h(3)*3.2,p.z),M4.ry(h(5)*6),M4.rx(h(6)*6),M4.size(z)),0,1])}
 for(const w of P.world)list.push([w,M4.id(),0,1]);E.draw(list,rel(o.eye),rel(o.at),o.fov,[c.x+c.tx*12,0,c.z+c.tz*12])}
