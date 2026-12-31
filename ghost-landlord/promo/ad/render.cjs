// node render.cjs <folder of recording frames> <output folder> <first,last,step> [browsers]
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os'),{spawn}=require('child_process');
const [src,out,range,nb='3']=process.argv.slice(2),[a,b,st]=range.split(',').map(Number),N=+nb,GAME=path.join(__dirname,'../..');
const all=[];for(let i=a;i<=b;i+=st)all.push(i);const parts=Array.from({length:N},(_,k)=>all.slice(Math.floor(k*all.length/N),Math.floor((k+1)*all.length/N))).filter(p=>p.length);
const T={'.html':'text/html','.js':'text/javascript','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp'};let done=0,kids=[],t0=Date.now();
// each hidden Chrome gets its own profile folder; remove them at the end, or they fill the disk
const made=[],profile=k=>{const d=fs.mkdtempSync(path.join(os.tmpdir(),k));made.push(d);return d};process.on('exit',()=>{Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,500);for(const d of made)try{fs.rmSync(d,{recursive:true,force:true,maxRetries:5,retryDelay:200})}catch{}});
const quit=c=>{kids.forEach(k=>k.kill());console.log(c?'FAILED':'ok',all.length,'frames',((Date.now()-t0)/1000).toFixed(1)+'s');process.exit(c)};
const under=(root,rel)=>{const f=path.join(root,rel);return f.startsWith(root+path.sep)?f:null};
const s=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);
 if(u.startsWith('/save/')){const w=fs.createWriteStream(path.join(out,'o'+String(parseInt(u.slice(6))).padStart(5,'0')+'.jpg'));q.pipe(w).on('finish',()=>r.end());return}
 if(u=='/done'){r.end();if(++done==parts.length)quit(0);return}
 if(u=='/fail'){console.log(decodeURIComponent(q.url));r.end();return quit(1)}
 const f=u=='/ad.html'?path.join(__dirname,'ad.html'):u=='/scene.js'?path.join(__dirname,'../scene.js'):u.startsWith('/game/')?under(GAME,u.slice(6)):u.startsWith('/src/')?under(path.resolve(src),u.slice(5)):null;
 if(!f||!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',T[path.extname(f)]||'');fs.createReadStream(f).pipe(r)});
s.listen(0,'127.0.0.1',()=>{for(const p of parts){kids.push(spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--hide-scrollbars','--no-first-run','--remote-debugging-port=0','--user-data-dir='+profile('ad-'),`http://127.0.0.1:${s.address().port}/ad.html?list=${p}`],{stdio:'ignore'}))}});
setTimeout(()=>quit(1),+(process.env.LIMIT||100)*1000);
