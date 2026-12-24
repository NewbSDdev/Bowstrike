/* ---------- sound: recorded files, played through one volume ---------- */
let AC,out,snd=true;
const BUF={},LAST={};
const getBuf=n=>fetch(n+'.mp3').then(r=>r.arrayBuffer()).then(b=>AC.decodeAudioData(b)).then(b=>BUF[n]=b).catch(()=>{});
function volume(){if(AC)out.gain.value=snd&&!document.hidden?.8:0}
function audio(){
 if(!AC){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;AC=new A();
  out=AC.createGain();const cp=AC.createDynamicsCompressor();out.connect(cp);cp.connect(AC.destination);
  for(const n of['shot1','shot2','boom1','boom2','pop','clang1','clang2','hurt','ice','fire','up','win','lose','click'])getBuf(n);
  getBuf('music').then(b=>{if(!b)return;const m=AC.createBufferSource(),v=AC.createGain();v.gain.value=.28;m.buffer=b;m.loop=true;m.connect(v);v.connect(out);m.start()})}
 if(AC.state!=='running')AC.resume().catch(()=>{});volume()}
function play(n,v=1,rate=1){const b=BUF[n];if(!b||!snd||AC.currentTime-(LAST[n]??-1)<.03)return;LAST[n]=AC.currentTime;const s=AC.createBufferSource(),q=AC.createGain();s.buffer=b;s.playbackRate.value=rate;q.gain.value=v;s.connect(q);q.connect(out);s.start()}
const vary=()=>.94+Math.random()*.12,one=(...a)=>a[Math.random()*a.length|0];
const fx={shot:p=>play(one('shot1','shot2'),.5+p*.4,(1.15-p*.25)*vary()),
 boom:b=>play(b?'boom2':'boom1',b?1:.7,vary()),pop:n=>play('pop',.7,Math.min(2,1+n*.08)),clang:()=>play(one('clang1','clang2'),.8,vary()),
 hurt:()=>play('hurt',1),fire:()=>play('fire',.5,vary()),ice:()=>play('ice',.8,vary()),
 jump:()=>play('shot2',.55,.62),land:()=>play('boom1',.3,1.5),ring:()=>play('up',.7,1.2),
 up:()=>play('up',.8),win:()=>play('win',1),lose:()=>play('lose',1)};
$('snd').onclick=()=>{snd=!snd;audio();$('snd').setAttribute('aria-pressed',snd);$('sndw').setAttribute('d',snd?'M17 9q2 3 0 6M20 6q4 6 0 12':'M17 9l5 6M22 9l-5 6')};
document.addEventListener('visibilitychange',volume);
document.addEventListener('click',e=>{if(e.target.closest('button'))play('click',.5)});
