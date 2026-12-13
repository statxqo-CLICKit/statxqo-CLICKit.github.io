// FOMO original endless progressive trance generator (Web Audio, no files, no licensing). 136 BPM.
(function(){
let AC,M,F,on=false,next=0,step=0,timer=null,noiseBuf;
const BPM=136,S16=60/BPM/4;
const PROG=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]],ROOTS=[45,41,36,43];
const mtof=m=>440*Math.pow(2,(m-69)/12);
function init(){AC=new(window.AudioContext||window.webkitAudioContext)();M=AC.createGain();M.gain.value=.5;
 const comp=AC.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;M.connect(comp).connect(AC.destination);
 F=AC.createBiquadFilter();F.type='lowpass';F.Q.value=6;F.frequency.value=900;
 const dl=AC.createDelay();dl.delayTime.value=S16*3;const fb=AC.createGain();fb.gain.value=.35;const wet=AC.createGain();wet.gain.value=.3;
 F.connect(M);F.connect(dl);dl.connect(fb).connect(dl);dl.connect(wet).connect(M);
 noiseBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
function env(g,t,a,peak,dec){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+dec)}
function kick(t){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(45,t+.12);env(g,t,.002,.9,.35);o.connect(g).connect(M);o.start(t);o.stop(t+.4)}
function hat(t,open){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf;f.type='highpass';f.frequency.value=8000;env(g,t,.001,open?.12:.07,open?.18:.04);s.connect(f).connect(g).connect(M);s.start(t);s.stop(t+.2)}
function bass(t,m){const o=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o.frequency.value=mtof(m);f.type='lowpass';f.frequency.value=500;env(g,t,.005,.28,S16*1.8);o.connect(f).connect(g).connect(M);o.start(t);o.stop(t+S16*2)}
function pad(t,ch,len){ch.forEach(m=>[-8,0,8].forEach(dt=>{const o=AC.createOscillator(),g=AC.createGain();o.type='sawtooth';o.frequency.value=mtof(m);o.detune.value=dt;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(.025,t+.4);g.gain.setValueAtTime(.025,t+len-.3);g.gain.exponentialRampToValueAtTime(0.0001,t+len);o.connect(g).connect(F);o.start(t);o.stop(t+len)}))}
function arp(t,m){const o=AC.createOscillator(),g=AC.createGain();o.type='square';o.frequency.value=mtof(m+12);env(g,t,.003,.06,S16*.9);o.connect(g).connect(F);o.start(t);o.stop(t+S16)}
function riser(t,len){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf;s.loop=true;f.type='bandpass';f.Q.value=3;f.frequency.setValueAtTime(400,t);f.frequency.exponentialRampToValueAtTime(9000,t+len);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.15,t+len);g.gain.setValueAtTime(0.0001,t+len);s.connect(f).connect(g).connect(M);s.start(t);s.stop(t+len)}
function play(i,t){const bar=Math.floor(i/16),s=i%16,sec=bar%64,chord=Math.floor(bar/2)%4,ch=PROG[chord];
 const brk=sec>=48&&sec<56,build=sec>=56,intro=sec<8;
 F.frequency.setTargetAtTime(brk?600:300+Math.min(sec,48)/48*5200,t,.5);
 if(s===0&&bar%2===0)pad(t,ch,S16*32);
 if(!brk){if(s%4===0&&!(build&&sec===63&&s>=8))kick(t);if(!intro){if(s%4===2)hat(t,true);else if(s%2===1)hat(t,false);if(s%4!==0)bass(t,ROOTS[chord]+(s%4===2?12:0))}}
 if(build&&s%(sec>=60?1:2)===0&&s%4!==0)kick(t);
 if(sec>=16&&!intro){const pat=[0,1,2,1,2,0,1,2];arp(t,ch[pat[(i)%8]]+(sec>=32&&s%8===7?12:0))}
 if(sec===56&&s===0)riser(t,S16*16*8)}
function sched(){while(next<AC.currentTime+.15){play(step,next);next+=S16;step++}}
window.fomoMusic={toggle(){if(!AC)init();on=!on;if(on){AC.resume();next=AC.currentTime+.05;timer=setInterval(sched,25)}else{clearInterval(timer);AC.suspend()}return on},get on(){return on}};
})();
