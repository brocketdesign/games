// Plays a game by itself and films it, frame by frame, in a hidden Chrome window.
//   Find moments:  node tools/record.cjs <game> --seconds 100
//   Film them:     node tools/record.cjs <game> --shots 3-8,41-46 --out <folder>
// Same --seed = same match, so times from the first command are valid in the second.
// Options: --seed 1  --size 540x712 (CSS px, filmed at 2x)  --fps 30
// Needs <game>/promo/bot.js, which sets window.BOT={ready(),start(),tick(t)}; tick returns new moments as strings.
const fs=require('fs'),os=require('os'),path=require('path'),{spawn,spawnSync}=require('child_process');
const av=process.argv.slice(2),opt=(k,d)=>{const i=av.indexOf('--'+k);return i<0?d:av[i+1]};
const dir=path.resolve(av[0]),seed=+opt('seed',1),[w,h]=opt('size','540x712').split('x').map(Number),fps=+opt('fps',30),every=60/fps,out=path.resolve(opt('out','shots'));
const shots=opt('shots','').split(',').filter(Boolean).map(s=>s.split('-').map(Number));
if(!Number.isInteger(every))throw Error('fps must divide 60');
// The page's clock only moves when we say so: a slow computer still films perfectly smooth play.
const CLOCK=`(()=>{let now=0,id=0,raf=[],tm=[],s=${seed}>>>0;performance.now=()=>now;const D=Date.now();Date.now=()=>D+now;
Math.random=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
window.requestAnimationFrame=f=>(raf.push([++id,f]),id);window.cancelAnimationFrame=i=>{raf=raf.filter(r=>r[0]!=i)};
window.setTimeout=(f,ms=0,...a)=>(tm.push([++id,now+ms,f,a]),id);window.clearTimeout=i=>{tm=tm.filter(r=>r[0]!=i)};
window.__reseed=()=>{s=${seed}>>>0};window.__tick=()=>{now+=1000/60;const due=tm.filter(r=>r[1]<=now);tm=tm.filter(r=>r[1]>now);due.forEach(r=>r[2](...r[3]));const q=raf;raf=[];q.forEach(r=>r[1](now))}})()`;
// each hidden Chrome gets its own profile folder; remove them at the end, or they fill the disk
const made=[],profile=k=>{const d=fs.mkdtempSync(path.join(os.tmpdir(),k));made.push(d);return d};process.on('exit',()=>{Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,500);for(const d of made)try{fs.rmSync(d,{recursive:true,force:true,maxRetries:5,retryDelay:200})}catch{}});
async function browser(){const kid=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--mute-audio','--hide-scrollbars','--no-first-run','--allow-file-access-from-files','--remote-debugging-port=0','--user-data-dir='+profile('rec-'),'about:blank'],{stdio:['ignore','ignore','pipe']});
 const url=await new Promise((r,j)=>{let b='';kid.stderr.on('data',d=>{b+=d;const m=b.match(/ws:\/\/\S+/);if(m)r(m[0])});kid.on('exit',()=>j(Error('Chrome did not start')))});
 const list=await(await fetch('http://'+new URL(url).host+'/json')).json(),ws=new WebSocket(list.find(t=>t.type=='page').webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
 let n=0;const wait={};ws.onmessage=e=>{const m=JSON.parse(e.data),p=wait[m.id];if(p){delete wait[m.id];m.error?p[1](Error(m.error.message)):p[0](m.result)}};
 const cmd=(method,params={})=>new Promise((r,j)=>{wait[++n]=[r,j];ws.send(JSON.stringify({id:n,method,params}))});
 const js=async x=>{const r=await cmd('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value};
 await cmd('Page.enable');await cmd('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:2,mobile:false});
 await cmd('Page.addScriptToEvaluateOnNewDocument',{source:CLOCK});await cmd('Page.navigate',{url:'file://'+dir+'/index.html'});
 const bot=fs.readFileSync(path.join(dir,'promo/bot.js'),'utf8');for(let i=0;;i++){try{if(await js('document.readyState=="complete"'))break}catch{}if(i>100)throw Error('page did not load');await new Promise(r=>setTimeout(r,100))}
 await js(bot+';0');for(let i=0;!await js('!!BOT.ready()');i++){if(i>100)throw Error('game never became ready');await new Promise(r=>setTimeout(r,100))}
 await js('document.fonts.ready.then(()=>{__reseed();BOT.start()})');
 return{cmd,js,end:()=>{ws.close();kid.kill()}}}
// plays from frame a to frame b (60 a second) in one call, returns the moments
const play=(p,a,b)=>p.js(`(()=>{const o=[];for(let i=${a};i<${b};i++){__tick();for(const m of BOT.tick(i/60)||[])o.push([+(i/60).toFixed(2),m])}return o})()`);
async function scan(secs){const p=await browser();try{for(let s=0;s<secs;s++)for(const[t,m]of await play(p,s*60,s*60+60))console.log(t.toFixed(2).padStart(7),m)}finally{p.end()}}
async function film([a,b],k){const p=await browser();try{const d=path.join(out,'shot'+(k+1)),f0=Math.round(a*60),f1=Math.round(b*60),log=[];fs.mkdirSync(d,{recursive:true});
 for(let i=0;i<f0;i+=60)await play(p,i,Math.min(f0,i+60));
 for(let i=f0,n=0;i<f1;i+=every,n++){for(const[t,m]of await play(p,i,i+every))log.push([+(t-a).toFixed(2),m]);const r=await p.cmd('Page.captureScreenshot',{format:'jpeg',quality:92});fs.writeFileSync(path.join(d,'f'+String(n).padStart(5,'0')+'.jpg'),Buffer.from(r.data,'base64'))}
 fs.writeFileSync(path.join(d,'moments.json'),JSON.stringify(log));
 const r=spawnSync('ffmpeg',['-v','error','-y','-framerate',String(fps),'-i',path.join(d,'f%05d.jpg'),'-vf','scale=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p','-crf','16',d+'.mp4']);if(r.status)throw Error(String(r.stderr));console.log(d+'.mp4',log.length,'moments')}finally{p.end()}}
(async()=>{const t=Date.now();if(shots.length){const q=shots.map((s,i)=>[s,i]);await Promise.all([0,1,2].map(async()=>{for(let x;x=q.shift();)await film(...x)}))}else await scan(+opt('seconds',60));console.log(((Date.now()-t)/1000).toFixed(1)+'s');process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
