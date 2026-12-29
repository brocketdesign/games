// All sound is made here, live: there are no audio files. The music is a slow piece in D that never repeats exactly:
// four long chords, a soft piano that picks notes from them, and the seeds you catch, which play the melody.
const Sound=(()=>{
let ac,master,songBus,fxBus,verb,water,noise,timer,nextChord=0,ci=0,cur=null,walk=5,on={music:true,sound:true},night=0,quiet=1,dir=1;
const hz=m=>440*Math.pow(2,(m-69)/12),R=(a,b)=>a+Math.random()*(b-a);
// [bass, chord notes]; every one of them agrees with D E F# A B, the notes of the seeds
const CH=[[38,[54,57,61,64]],[35,[54,57,62,66]],[43,[54,59,62,69]],[45,[52,59,62,64]],[40,[55,59,62,66]],[43,[57,59,62,66]],[38,[57,61,64,66]],[45,[55,57,62,64]]],PENTA=[62,64,66,69,71,74,76,78,81,83,86,88,90,93];
const BAR=8.4;
function make(){ac=new(window.AudioContext||webkitAudioContext)();master=ac.createGain();master.gain.value=.9;const l=ac.createDynamicsCompressor();l.threshold.value=-12;l.ratio.value=6;master.connect(l).connect(ac.destination);
 const len=ac.sampleRate*4.2|0,ir=ac.createBuffer(2,len,ac.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;for(let i=0;i<len;i++){const t=i/len;lp+=(Math.random()*2-1-lp)*(.55-.45*t);d[i]=lp*Math.pow(1-t,2.6)*(i<400?i/400:1)}}
 verb=ac.createConvolver();verb.buffer=ir;const vg=ac.createGain();vg.gain.value=.75;verb.connect(vg).connect(master);songBus=ac.createGain();fxBus=ac.createGain();songBus.gain.value=0;fxBus.gain.value=0;for(const b of[songBus,fxBus]){b.connect(master);b.connect(verb)}
 noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),lfo=ac.createOscillator(),lg=ac.createGain();n.buffer=noise;n.loop=true;f.type='bandpass';f.frequency.value=420;f.Q.value=.6;g.gain.value=.028;lfo.frequency.value=.11;lg.gain.value=.013;lfo.connect(lg).connect(g.gain);n.connect(f).connect(g).connect(fxBus);n.start();lfo.start();
 nextChord=ac.currentTime+.15;timer=setInterval(plan,300);levels()}
function levels(){if(!ac)return;const t=ac.currentTime;songBus.gain.setTargetAtTime(on.music?.62*quiet:0,t,.5);fxBus.gain.setTargetAtTime(on.sound?.8*Math.max(quiet,.25):0,t,.2)}
function voice(f,t,a,d,v,type,bus,to,cut){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0004,t+d);let e=g;if(cut){e=ac.createBiquadFilter();e.type='lowpass';e.frequency.value=cut;g.connect(e)}o.connect(g);e.connect(bus);o.start(t);o.stop(t+d+.05)}
function pad(m,t,d,v){for(const k of[-4,4]){const o=ac.createOscillator(),g=ac.createGain(),f=ac.createBiquadFilter();o.type='triangle';o.frequency.value=hz(m);o.detune.value=k+R(-1,1);f.type='lowpass';f.frequency.setValueAtTime(380,t);f.frequency.linearRampToValueAtTime(950-350*night,t+d*.5);f.frequency.linearRampToValueAtTime(380,t+d+3);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+3);g.gain.setValueAtTime(v,t+d-1);g.gain.linearRampToValueAtTime(0,t+d+3);o.connect(f).connect(g).connect(songBus);o.start(t);o.stop(t+d+3.1)}}
function piano(m,t,v){const f=hz(m);voice(f,t,.012,3.4,v,'sine',songBus);voice(f*2.001,t,.008,1.7,v*.28,'sine',songBus);voice(f*3.003,t,.005,.7,v*.1,'sine',songBus);voice(f*.999,t,.03,2.6,v*.35,'triangle',songBus,0,1200)}
function hiss(t,d,v,type,f,to,q=.8){const n=ac.createBufferSource(),l=ac.createBiquadFilter(),g=ac.createGain();n.buffer=noise;l.type=type;l.Q.value=q;l.frequency.setValueAtTime(f,t);if(to)l.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.25);g.gain.exponentialRampToValueAtTime(.0004,t+d);n.connect(l).connect(g).connect(fxBus);n.start(t,R(0,2));n.stop(t+d+.05)}
function plan(){if(ac.state!='running'||document.hidden)return;if(nextChord<ac.currentTime-1)nextChord=ac.currentTime+.1;while(nextChord<ac.currentTime+1.2){const t=nextChord,c=cur=CH[ci++%CH.length],beat=BAR/8;pad(c[0],t,BAR,.075);pad(c[0]+12,t,BAR,.03);c[1].forEach((m,i)=>pad(m,t+i*.12,BAR,.026));
  piano(c[0]+12,t+.02,.1);const notes=c[1].concat(c[1].map(m=>m+12));let k=Math.floor(R(0,3));for(let b=0;b<8;b++){if(b&&Math.random()>.66-.2*night)continue;k=clamp(k+Math.floor(R(-2,3)),0,6);piano(notes[k]+(b%4==3&&Math.random()<.3?12:0),t+b*beat+R(0,.05)+.02,R(.045,.085))}
  if(night<.5)for(let i=0,s=t+R(.5,5);i<Math.floor(R(1,5));i++){const f=R(2500,3500);voice(f,s+i*.16,.02,.12,.011,'sine',fxBus,f*R(.8,1.3))}else for(let i=0;i<9;i++)for(let j=0;j<3;j++)voice(4300,t+i*.9+j*.055,.01,.045,.006,'sine',fxBus);
  nextChord+=BAR}}
const can=()=>ac&&ac.state=='running';
return{wake(){try{if(!ac)make();else if(ac.state!='running')ac.resume()}catch(e){console.warn('no sound',e)}},set(o){on={...on,...o};levels()},mood(n,q){night=n;if(q!==quiet){quiet=q;levels()}},
 flap(){if(!can())return;const t=ac.currentTime;hiss(t,.2,.075,'bandpass',620,260,.9);hiss(t+.05,.14,.03,'lowpass',900,300)},
 // seeds walk up and down the scale; near the end of it they turn round
 seed(){if(!can())return;const t=ac.currentTime;walk+=dir*(Math.random()<.78?1:2);if(walk>11){walk=11;dir=-1}if(walk<2){walk=2;dir=1}if(Math.random()<.12)dir=-dir;const f=hz(PENTA[walk]);voice(f,t,.004,1.5,.13,'sine',fxBus);voice(f*2,t,.003,.6,.04,'sine',fxBus);voice(f*5.4,t,.002,.09,.02,'sine',fxBus)},
 gate(p){if(!can())return;const t=ac.currentTime,c=cur?cur[1]:[57,61,64,66];for(let i=0;i<(p?3:2);i++){const f=hz(c[(i*2+1)%4]+12+(i==2?12:0));voice(f,t+i*.09,.006,2.4,.07,'sine',fxBus);voice(f*2.76,t+i*.09,.003,.5,.012,'sine',fxBus)}},
 bump(){if(!can())return;const t=ac.currentTime;voice(150,t,.005,.28,.2,'sine',fxBus,70);hiss(t,.3,.07,'lowpass',900,200)},
 splash(){if(!can())return;const t=ac.currentTime;hiss(t,.75,.16,'lowpass',1700,260);for(let i=0;i<5;i++)voice(R(350,900),t+.1+i*R(.05,.1),.006,.12,.05,'sine',fxBus,R(900,1500))},
 land(){if(!can())return;hiss(ac.currentTime,.3,.09,'lowpass',700,200)},rest(){if(!can())return;const t=ac.currentTime;[69,66,62,57].forEach((m,i)=>piano(m,t+.25+i*.42,.1))},
 phase(){if(!can())return;const t=ac.currentTime;[62,69,74,78].forEach((m,i)=>piano(m,t+i*.2,.07))},open(){if(!can())return;const t=ac.currentTime;[74,78,81,86].forEach((m,i)=>piano(m,t+1.6+i*.13,.09))},
 get state(){return ac?ac.state:'none'}}})();
