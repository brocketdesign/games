// Puts "No download / No login / No ads in game" on the end card of a finished ad. The sound is copied, nothing else changes.
// node tools/promise.cjs <in.mp4> <out.mp4> --at <second the "Play it free" card appears> --y <middle of the strip> [--font "Lilita One"] [--dark #2b1640] [--accent #ffc02e]
// CHROME=<path> when Chrome isn't in the usual place. Needs ffmpeg.
const http=require('http'),fs=require('fs'),os=require('os'),path=require('path'),{spawn,spawnSync}=require('child_process');
const [,,src,dst,...rest]=process.argv,o={y:1190,font:'Lilita One',dark:'#2b1640',accent:'#ffc02e'};for(let i=0;i<rest.length;i+=2)o[rest[i].replace(/^--/,'')]=rest[i+1];
if(!src||!dst||!(+o.at>=0)||path.resolve(src)==path.resolve(dst)){console.log('usage: node tools/promise.cjs in.mp4 out.mp4 --at 19.3 --y 1190 [--font ..] [--dark ..] [--accent ..]');process.exit(1)}
// Every line must stay true for every game. The site around the games carries ads, so it says "in game".
const WORDS=['No download','No login','No ads in game'],FR=26,SH=180;
const chrome=process.env.CHROME||['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome','/usr/bin/chromium'].find(f=>fs.existsSync(f));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'promise-'));let kid;
const page=`<!DOCTYPE html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${encodeURIComponent(o.font).replace(/%20/g,'+')}&display=block"><canvas id="c" width="1080" height="${SH}"></canvas><script>
const O=${JSON.stringify({w:WORDS,f:o.font,d:o.dark,a:o.accent,n:FR,h:SH})},g=c.getContext('2d'),back=x=>{x=Math.min(1,Math.max(0,x));return 1+2.7*(x-1)**3+1.7*(x-1)**2};
(async()=>{try{const F=z=>z+'px "'+O.f+'"';await document.fonts.load(F(50));if(!document.fonts.check(F(50))||![...document.fonts].some(f=>f.status=='loaded'))throw Error('font missing');
// one size for all three, as large as fits in 1010 px
let z=60,b;const GAP=16;for(;;z--){g.font=F(z);b=O.w.map(s=>g.measureText(s).width+z*2.0);if(b.reduce((a,x)=>a+x,0)+GAP*(b.length-1)<=1010)break}
const all=b.reduce((a,x)=>a+x,0)+GAP*(b.length-1),h=z*1.9;
for(let n=0;n<O.n;n++){g.clearRect(0,0,1080,O.h);let x=540-all/2;O.w.forEach((s,i)=>{const k=back((n/30-i*.2)/.3),w=b[i];if(k>0){g.save();g.translate(x+w/2,O.h/2);g.scale(k,k);g.fillStyle=O.a;g.strokeStyle=O.d;g.lineWidth=9;g.beginPath();g.roundRect(-w/2,-h/2,w,h,h/2);g.stroke();g.fill();
g.lineWidth=z*.17;g.lineCap=g.lineJoin='round';const q=-w/2+z*.5;g.beginPath();g.moveTo(q,0);g.lineTo(q+z*.2,z*.22);g.lineTo(q+z*.6,-z*.26);g.stroke();
g.fillStyle=O.d;g.font=F(z);g.textAlign='left';g.textBaseline='alphabetic';g.fillText(s,-w/2+z*1.4,z*.34);g.restore()}x+=w+GAP});
await fetch('/save/'+n,{method:'POST',body:await new Promise(r=>c.toBlob(r))})}await fetch('/done')}catch(e){await fetch('/fail?'+encodeURIComponent(e.stack||e))}})();
</script>`;
const quit=(code,why)=>{kid&&kid.kill();if(why)console.log(why);setTimeout(()=>{fs.rmSync(tmp,{recursive:true,force:true,maxRetries:5,retryDelay:200});process.exit(code)},400)};
const s=http.createServer((q,r)=>{
 if(q.url.startsWith('/save/')){q.pipe(fs.createWriteStream(path.join(tmp,'p'+String(parseInt(q.url.slice(6))).padStart(3,'0')+'.png'))).on('finish',()=>r.end());return}
 if(q.url.startsWith('/fail')){r.end();return quit(1,decodeURIComponent(q.url))}
 if(q.url=='/done'){r.end();clearTimeout(late);const f=spawnSync('ffmpeg',['-v','error','-y','-i',src,'-framerate','30','-i',path.join(tmp,'p%03d.png'),'-filter_complex',`[1:v]setpts=PTS+${+o.at}/TB[p];[0:v][p]overlay=0:${Math.round(o.y-SH/2)}:eof_action=repeat:format=auto,format=yuv420p[v]`,'-map','[v]','-map','0:a?','-c:v','libx264','-preset','slow','-crf','18','-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','copy','-movflags','+faststart',dst],{stdio:'inherit'});return quit(f.status?1:0,f.status?'ffmpeg failed':'ok '+dst)}
 if(q.url!='/'){r.statusCode=404;return r.end()}r.setHeader('content-type','text/html');r.end(page)});
s.listen(0,'127.0.0.1',()=>{kid=spawn(chrome,['--headless=new','--no-first-run','--user-data-dir='+path.join(tmp,'chrome'),...(process.env.CHROME_ARGS||'').split(' ').filter(Boolean),`http://127.0.0.1:${s.address().port}/`],{stdio:'ignore'})});
const late=setTimeout(()=>quit(1,'timed out'),60000);
