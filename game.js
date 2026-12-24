if(!window.THREE||!(()=>{try{return document.createElement('canvas').getContext('webgl2')}catch(e){}})())document.getElementById('msg').textContent='This browser can’t show 3D graphics. Try the latest Chrome, Edge or Safari.';else{
const $=i=>document.getElementById(i), cv=$('c'), ov=$('o'), g=ov.getContext('2d');
const clamp=(v,a,b)=>v<a?a:v>b?b:v, mix=(a,b,t)=>a+(b-a)*t, rnd=(a,b)=>a+Math.random()*(b-a), TAU=Math.PI*2;

/* ---------- settings ---------- */
const SL=[ // key, label, min, max, step, default, unit
 ['draw','Time to full pull',.2,1.4,.05,.55,' s'],
 ['len','Finger travel for full pull',80,300,10,170,' px'],
 ['zoom','Zoom out at full pull',1,2.6,.1,1.7,'x'],
 ['back','Zoom back in after release',.1,1,.05,.3,' s'],
 ['reach','Longest shot',18,40,1,30,' m'],
 ['bend','Bend strength',.3,1,.05,.6,''],
 ['assist','Aim assist',0,3,.25,1.5,' m'],
 ['foe','Soldier speed',.5,2,.1,1,'x'],
 ['blast','Explosion size',.8,3.5,.1,1.7,' m']];
const DEF=Object.fromEntries(SL.map(s=>[s[0],s[5]]));
DEF.calm=matchMedia('(prefers-reduced-motion:reduce)').matches; DEF.flip=false; DEF.all=false;
const S={...DEF};
try{const o=JSON.parse(PG.store.getItem('bow-tune')||'{}');for(const k in DEF)if(typeof o[k]===typeof DEF[k])S[k]=o[k]}catch(e){}
const keep=()=>{try{PG.store.setItem('bow-tune',JSON.stringify(S))}catch(e){}};
const show=s=>+S[s[0]].toFixed(2)+s[6];
$('rows').innerHTML=SL.map(s=>`<label>${s[1]}<output id="o-${s[0]}"></output><input type="range" id="t-${s[0]}" min="${s[2]}" max="${s[3]}" step="${s[4]}"></label>`).join('')+
 '<label class="sw">Less motion<input type="checkbox" id="t-calm"></label><label class="sw">Aim the way I drag<input type="checkbox" id="t-flip"></label><label class="sw">Open every level<input type="checkbox" id="t-all"></label>';
function sync(){for(const s of SL){$('t-'+s[0]).value=S[s[0]];$('o-'+s[0]).textContent=show(s)}$('t-calm').checked=S.calm;$('t-flip').checked=S.flip;$('t-all').checked=S.all}
for(const s of SL)$('t-'+s[0]).oninput=e=>{S[s[0]]=+e.target.value;$('o-'+s[0]).textContent=show(s);keep()};
for(const k of['calm','flip','all'])$('t-'+k).onchange=e=>{S[k]=e.target.checked;keep();if(k==='all')chips()};
$('reset').onclick=()=>{Object.assign(S,DEF);sync();keep();chips();$('copied').textContent='Back to the starting values.'};
$('copy').onclick=async()=>{const t='Bow settings: '+SL.map(s=>s[1].toLowerCase()+' '+show(s)).join(', ')+`, less motion ${S.calm?'on':'off'}, aim the way I drag ${S.flip?'on':'off'}`;
 try{await Promise.race([navigator.clipboard.writeText(t),new Promise((_,no)=>setTimeout(no,900))]);$('copied').textContent='Copied. Paste it into the chat.'}catch(e){$('copied').textContent=t}};
sync();

/* ---------- upgrades: X holds the slider values with the player's upgrades added ---------- */
const UPS={ // name, what it does, most times it can be taken, icon
 fire:['Fire arrows','Hits leave flames that burn any knight who walks in',2,'<path d="M28 50C12 50 9 36 17 26c1 5 4 6 5 6C20 20 26 12 32 6c-1 9 5 12 9 19 6 11 1 25-13 25z" fill="#ff7a1f"/><path d="M28 48c-7 0-8-8-1-15 0 4 7 5 7 10 0 3-2 5-6 5z" fill="#ffd23f" stroke-width="2"/>'],
 ice:['Ice arrows','Hits freeze nearby knights, and frozen shields can’t block',2,'<path d="M28 6L40 22 34 50H22L16 22z" fill="#8fe3ff"/><path d="M16 22l12 6 12-6M28 28v22"/><path d="M8 34l5 12M48 34l-5 12"/>'],
 bolt:['Lightning arrows','Each hit jumps to 3 more knights',2,'<path d="M32 5L12 31h13l-5 20 24-29H30z" fill="#ffd23f"/>'],
 blast:['Bomb tips','Explosions 35% bigger',2,'<circle cx="26" cy="33" r="16" fill="#e8402f"/><path d="M36 20l5-6q5-5 9 0M20 28q2-5 7-5"/>'],
 steel:['Shield breakers','One straight hit knocks the shield away',1,'<path d="M10 10q18 6 36 0 3 26-18 38Q7 36 10 10z" fill="#ffd23f"/><path d="M31 10l-8 14 10 6-8 17"/>'],
 triple:['Triple shot','Every pull fires three arrows',1,'<path d="M28 50V8M22 15l6-8 6 8M14 48L8 16M4 23l4-8 8 5M42 48l6-32M40 20l8-5 4 8" stroke-width="4"/>'],
 aim:['Hawk sight','Arrows find targets 1 m wider',2,'<circle cx="28" cy="28" r="17" fill="#ffd23f"/><path d="M28 4v14M28 38v14M4 28h14M38 28h14"/>'],
 cart:['Iron cart','Room for one more heart, and one heart back',2,'<path d="M8 20h40l-5 18H13z" fill="#9aa3bd"/><circle cx="17" cy="44" r="5" fill="#ffd23f"/><circle cx="39" cy="44" r="5" fill="#ffd23f"/><path d="M28 34c-7-5-7-10-3-10q2 0 3 2 1-2 3-2c4 0 4 5-3 10z" fill="#e8402f" stroke-width="2"/>']};
// special arrows run out; every other upgrade is kept. One kind is loaded at a time, and a new one starts a fresh countdown
const ARROWS=['fire','ice','bolt','triple'],HOLD=15,isArrow=k=>ARROWS.includes(k);
// each stop offers either two kinds of arrow or two upgrades to keep
const STOPS={runners:['Runners are next. They come fast.',['fire','ice']],shields:['Shields are next. Two straight hits break one.',['steel','cart']],
 bombers:['Bombers are next. Set them off near their friends.',['triple','bolt']],caravan:['The caravan guard is next.',['blast','aim','steel']],
 archers:['Archers are next. They shoot from far away.',['aim','blast','steel']],giant:['A giant is next. It takes three hits.',['triple','ice']],
 dodgers:['Dodgers are next. They weave from side to side.',['ice','triple']],night:['The night captain is next.',['cart','blast','steel']],
 siege:['The fortress guard is next, all together.',['triple','fire']],king:['The king is next. His shield is huge.',['steel','blast','cart']],
 ambush:['An ambush is next.',['triple','fire']],pass:['The gate guard is next.',['bolt','triple']],woods:['More knights are hiding in the trees.',['fire','bolt']],
 captains:['The night captain is close.',['triple','ice']],lava:['They are coming from both sides.',['bolt','ice']],
 gate:['More of them behind these.',['ice','bolt']],throne:['The king is close.',['triple','fire']],
 crowd:['A big crowd is next.',['triple','bolt']],captain:['The captain is next, with a huge shield.',['blast','steel']]};
const noUps=()=>Object.fromEntries(Object.keys(UPS).map(k=>[k,0]));let U=noUps(),power=null;
const kept=u=>({...u,...Object.fromEntries(ARROWS.map(k=>[k,0]))});
const X={get draw(){return S.draw},get reach(){return S.reach},get blast(){return S.blast*(1+.35*U.blast)},get assist(){return S.assist+U.aim},get hearts(){return 5+U.cart}};

/* ---------- sound: recorded files, played through one volume that the platform can always shut ---------- */
let AC,out,music,snd=PG.store.getItem('bow-mute')!=='1';
const BUF={},LAST={};
const getBuf=n=>fetch(''+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>AC.decodeAudioData(b)).then(b=>BUF[n]=b).catch(()=>{});
const loud=()=>snd&&PG.audio&&!PG.paused;
function volume(){if(!AC)return;out.gain.value=loud()?.8:0;if(PG.paused||!PG.audio)AC.suspend().catch(()=>{});else AC.resume().catch(()=>{})}
function audio(){
 if(!AC){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;AC=new A();
  out=AC.createGain();const cp=AC.createDynamicsCompressor();out.connect(cp);cp.connect(AC.destination);
  for(const n of['shot1','shot2','boom1','boom2','pop','clang1','clang2','hurt','ice','zap','fire','up','win','lose','click'])getBuf(n);
  getBuf('music').then(b=>{if(!b)return;music=AC.createBufferSource();const v=AC.createGain();v.gain.value=.28;music.buffer=b;music.loop=true;music.connect(v);v.connect(out);music.start()})}
 volume();
}
function play(n,v=1,rate=1){const b=BUF[n];if(!b||!loud()||AC.currentTime-(LAST[n]??-1)<.03)return;LAST[n]=AC.currentTime;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=v;s.connect(g);g.connect(out);s.start()}
const vary=()=>.94+Math.random()*.12,one=(...a)=>a[Math.random()*a.length|0];
const fx={shot:p=>play(one('shot1','shot2'),.5+p*.4,(1.15-p*.25)*vary()),
 boom:b=>play(b?'boom2':'boom1',b?1:.7,vary()),pop:n=>play('pop',.7,Math.min(2,1+n*.08)),clang:()=>play(one('clang1','clang2'),.8,vary()),
 hurt:()=>play('hurt',1),fire:()=>play('fire',.5,vary()),ice:()=>play('ice',.8,vary()),zap:()=>play('zap',.5,vary()),
 up:()=>play('up',.8),win:()=>play('win',1),lose:()=>play('lose',1)};
const mark=()=>{$('snd').setAttribute('aria-pressed',snd);$('sndw').setAttribute('d',snd?'M17 9q2 3 0 6M20 6q4 6 0 12':'M17 9l5 6M22 9l-5 6')};
$('snd').onclick=()=>{snd=!snd;PG.store.setItem('bow-mute',snd?'0':'1');audio();mark()};mark();
document.addEventListener('click',e=>{if(e.target.closest('button'))play('click',.5)});

/* ---------- level: [cart metres, what, x, z], or [cart metres, 'arrow', kind, x] ---------- */
const V=2.6, FAR=40;
const LEVELS=[{name:'Meadow village',range:[23,28],add:[[108,'arrow','triple',-2.5],[104,'heart',-2.8],[172,'heart',2.6],[194,'heart',0]],end:222,foe:.8,list:[
 [0,'tip','Pull down, aim, and let go'],[0,'man',0,17],[0,'man',-2.4,24],[0,'man',2.4,27],
 [18,'man',-1.5],[18,'man',1.5],[21,'keg',0],[22,'man',.8],[22,'man',-.8],
 [36,'tip','Pull longer to reach the far ones'],[36,'man',-4],[37,'man',-2.6],[37,'keg',-3.2],[39,'man',3.5],
 [48,'shop','runners'],
 [52,'fence',0],[56,'man',-2],[56,'man',2],
 [68,'tip','Runners! Use quick, short pulls'],[68,'run',0],[70,'run',-3],[72,'run',3],
 [84,'shop','shields'],
 [88,'tip','Two straight hits break a shield, or bend around it'],[88,'shield',0],[96,'shield',-2.5],
 [108,'shield',2],[109,'keg',2.8],[110,'man',3.4],
 [120,'tip','Bend around the walls'],[120,'wall',-3.4],[120,'hide',-3.4],[128,'wall',3.4],[128,'hide',3.4],
 [138,'shop','crowd'],
 [142,'fence',0],[144,'run',-2],[146,'run',2],[148,'shield',0],
 [164,'man',-3],[164,'man',-1.8],[165,'keg',-2.4],[165,'man',-.6],[166,'man',.6],[166,'man',1.8],[167,'keg',2.4],[167,'man',3],[169,'run',0],
 [176,'wall',-3.4],[176,'hide',-4],[176,'hide',-2.8],[190,'shield',-3],[190,'shield',3],
 [202,'shop','captain'],
 [206,'tip','The captain! Break the shield or bend around it'],[206,'boss',0],[212,'run',-3],[216,'run',3]]},
{name:'Golden desert',range:[24,29],add:[[30,'arrow','ice',2.6],[108,'arrow','fire',-2.4],[178,'arrow','triple',-2.6],[40,'heart',-2.6],[92,'tip','Archers! They shoot from far away, so get them first'],[92,'bow',2.5],[118,'heart',2.6],[136,'bow',-3],[160,'bow',3],[178,'heart',0],[196,'bow',-3.5],[204,'heart',3]],end:226,foe:1.2,more:.65,list:[
 [0,'tip','Bombers! Hit them close to their friends'],[0,'bomb',0,25],[0,'man',-1.5,26],[0,'man',1.5,26],[10,'shield',-2.5],[14,'man',2.5],[15,'man',3.6],
 [26,'bomb',-2.5],[26,'man',-3.6],[27,'man',-1.4],[32,'run',2],[34,'run',-1],[42,'wall',3.4],[42,'hide',3.4],[46,'shield',-2],[48,'man',-3.2],
 [62,'shop','bombers'],
 [66,'bomb',-3],[66,'bomb',3],[68,'man',-1.8],[68,'man',1.8],[69,'man',0],[80,'fence',0],[82,'shield',-1.3],[82,'shield',1.3],[84,'bomb',0],
 [98,'wall',-3.4],[98,'hide',-4],[98,'hide',-2.8],[100,'bomb',2.5],[104,'run',1],[106,'run',-1],[108,'run',3],
 [122,'man',-4],[122,'man',-3],[123,'bomb',-3.5],[124,'man',4],[124,'man',3],[125,'bomb',3.5],[127,'shield',0],
 [142,'shop','caravan'],
 [146,'shield',-3],[146,'shield',0],[146,'shield',3],[149,'keg',-1.5],[149,'keg',1.5],[152,'bomb',0],
 [166,'run',-3],[168,'run',3],[170,'bomb',-1],[172,'bomb',1],[182,'wall',3.4],[182,'hide',3.4],[184,'wall',-3.4],[184,'hide',-3.4],
 [198,'tip','The caravan captain and his bombers!'],[198,'boss',0],[202,'bomb',-3.5],[206,'bomb',3.5],[212,'man',-2.5],[212,'man',2.5]]},
{name:'Frozen pass',range:[23,28],add:[[6,'arrow','triple',2.6],[38,'arrow','triple',-2.6],[72,'arrow','triple',2.6],[104,'shop','ambush'],[124,'arrow','triple',2.6],[164,'arrow','triple',-2.6],[186,'shop','pass'],[208,'arrow','triple',2.6],[30,'heart',3],[74,'tip','Bomb throwers! Shoot the bombs before they roll into you'],[74,'lob',0],[104,'heart',-2.6],[106,'lob',3],[132,'lob',-2],[158,'heart',2.6],[176,'lob',2.5],[180,'heart',-3],[196,'lob',0],[210,'heart',2.8]],end:232,foe:1.18,more:.4,list:[
 [0,'tip','Archers stay back and keep shooting. Pull long to reach them'],[0,'bow',0,26],[4,'man',-2],[4,'man',2],[14,'bow',-3],[18,'shield',1.5],[22,'man',-2.6],[23,'man',-1.4],
 [34,'run',0],[36,'run',2.5],[38,'bow',3],[46,'bomb',-1],[47,'man',-2.2],[47,'man',.4],
 [62,'shop','archers'],
 [66,'wall',0],[66,'hide',0],[68,'bow',-3.5],[70,'bow',3.5],[82,'shield',-2],[82,'shield',2],[85,'bow',0],[96,'run',-3],[97,'run',3],[98,'run',0],
 [110,'fence',0],[112,'man',-1.6],[112,'man',0],[112,'man',1.6],[114,'bomb',-.8],[116,'bow',4],[126,'wall',-3.4],[126,'hide',-3.4],[128,'bow',2.5],
 [142,'shop','giant'],
 [146,'tip','A giant! Three hits bring it down'],[146,'big',0],[150,'man',-3],[150,'man',3],[162,'shield',-2.5],[164,'bow',2.8],[166,'bow',-3.6],[172,'run',0],
 [184,'big',-2.2],[184,'big',2.2],[190,'bomb',0],[200,'bow',-3],[200,'bow',3],[206,'shield',0],[214,'boss',0],[218,'run',-3],[220,'run',3]]},
{name:'Moonlit woods',range:[26,32],add:[[30,'arrow','bolt',2.6],[106,'shop','woods'],[166,'arrow','bolt',-2.6],[190,'arrow','ice',-2.6],[208,'shop','captains'],[222,'heart',2.4],[224,'arrow','bolt',-2.6],[24,'lob',-3],[34,'heart',2.6],[56,'bow',-2],[74,'lob',2],[90,'heart',-2.8],[104,'lob',-3],[120,'bow',3],[138,'heart',2.4],[160,'lob',0],[174,'heart',-2.6],[188,'lob',3],[204,'heart',0],[216,'lob',0]],end:238,foe:1.2,more:.3,list:[
 [0,'tip','Dodgers weave. Shoot where they are going'],[0,'dash',0,26],[4,'man',-2.5],[4,'man',2.5],[12,'dash',2],[16,'shield',-2],[20,'bow',3],[26,'dash',-2],[28,'dash',2],
 [38,'wall',-3.4],[38,'hide',-3.4],[40,'wall',3.4],[40,'hide',3.4],[46,'bomb',0],[47,'dash',-2.5],[48,'dash',2.5],
 [62,'shop','dodgers'],
 [66,'dash',-3],[67,'dash',0],[68,'dash',3],[78,'big',0],[80,'bow',-3.5],[82,'bow',3.5],[94,'shield',-2.6],[94,'shield',0],[94,'shield',2.6],[98,'bomb',1.2],
 [110,'fence',0],[112,'run',-2],[113,'dash',0],[114,'run',2],[124,'man',-3],[124,'man',-2],[125,'bomb',-2.5],[126,'man',3],[126,'man',2],[127,'bomb',2.5],[130,'bow',0],
 [146,'shop','night'],
 [150,'big',-2.5],[151,'dash',1],[153,'dash',-1],[162,'wall',0],[162,'hide',-.8],[162,'hide',.8],[164,'bow',-4],[166,'bow',4],
 [180,'dash',-2],[181,'dash',2],[182,'dash',0],[184,'shield',-1.5],[184,'shield',1.5],[196,'big',2],[198,'bomb',-2],
 [212,'tip','The night captain!'],[212,'boss',0],[214,'bow',-3.6],[214,'bow',3.6],[220,'dash',-2],[224,'dash',2]]},
{name:'Fire mountain',range:[27,33],add:[[34,'shop','gate'],[110,'shop','ambush'],[156,'shop','lava'],[228,'shop','throne'],[20,'lob',3],[36,'heart',-2.6],[44,'lob',0],[64,'heart',2.8],[88,'lob',-2.5],[92,'lob',2.5],[108,'heart',0],[124,'bow',-3],[138,'heart',-2.8],[142,'lob',3],[156,'lob',-3],[180,'heart',2.6],[186,'lob',0],[206,'bow',-3],[210,'lob',3],[226,'heart',-2.6],[228,'heart',2.6],[236,'lob',-3],[244,'lob',3]],end:262,foe:1.22,more:.3,list:[
 [0,'tip','The last fortress. Everyone is here'],[0,'shield',0,26],[2,'man',-2.4],[2,'man',2.4],[8,'bomb',0],[12,'bow',-3],[14,'dash',2],[16,'dash',-2],[24,'big',0],[28,'bow',3],
 [38,'run',-2],[39,'run',0],[40,'run',2],[46,'wall',-3.4],[46,'hide',-3.4],[48,'bomb',2.5],[49,'shield',3.2],[54,'dash',0],[56,'bow',0],
 [70,'shop','siege'],
 [74,'shield',-3],[74,'shield',-1],[74,'shield',1],[74,'shield',3],[78,'bomb',-2],[79,'bomb',2],[82,'bow',-4],[84,'bow',4],[96,'big',-2.4],[96,'big',2.4],[100,'dash',0],[102,'dash',2],
 [114,'fence',0],[116,'run',-3],[117,'run',-1],[118,'run',1],[119,'run',3],[128,'wall',3.4],[128,'hide',2.8],[128,'hide',4],[130,'wall',-3.4],[130,'hide',-2.8],[130,'hide',-4],[134,'bow',0],
 [146,'boss',0],[150,'bomb',-3],[152,'bomb',3],[160,'man',-3],[160,'man',-1.8],[161,'keg',-2.4],[160,'man',3],[160,'man',1.8],[161,'keg',2.4],[164,'dash',0],[172,'big',0],[174,'bow',-3.5],[176,'bow',3.5],
 [194,'shop','king'],
 [198,'dash',-2],[199,'dash',2],[202,'shield',-2],[202,'shield',2],[212,'big',-3],[214,'bomb',2],[216,'bow',3.6],
 [232,'tip','The king! Break his shield, then hit him five times'],[232,'king',0],[238,'run',-3],[240,'run',3],[246,'bomb',-2.5],[250,'bow',3.5],[254,'dash',0]]}];
// far attackers and things to collect are listed apart, then joined in the order they appear
for(const l of LEVELS)l.list=[...l.list,...l.add].sort((a,b)=>a[0]-b[0]);
let L=0,LEVEL=LEVELS[0].list,END=LEVELS[0].end;
const KIND={man:{v:1.1,h:2.3,pts:10},run:{v:3.4,h:1.9,pts:15},
 shield:{v:.9,h:2.4,pts:25,sh:1},hide:{v:0,h:2.8,pts:30},
 boss:{v:.55,h:4.2,pts:150,sh:1,hp:3,big:1},
 bomb:{v:2,h:2.2,pts:15},bow:{v:1.6,h:2.2,pts:20,far:4.4},lob:{v:1.6,h:2.3,pts:25,far:5.2},dash:{v:2.5,h:2,pts:20},big:{v:.75,h:3.500,pts:75,hp:3,big:1},king:{v:.5,h:5,pts:400,sh:1,hp:5,big:1},
 keg:{v:0,h:1.3,obj:1,pts:10},fence:{v:0,h:1.5,obj:1,pts:10},wall:{v:0,h:2.05,obj:1},
 ball:{v:2.4,h:1.2,obj:1,pts:10},heart:{v:0,h:1.7,obj:1,get:1},gift:{v:0,h:3.2,obj:1,get:1}}; // far: seconds between attacks. get: shoot it to collect it

/* ---------- progress: which levels are open, and the upgrades each one starts with ---------- */
const PROG={open:0,kits:[]};try{const o=JSON.parse(PG.store.getItem('bow-progress')||'{}');if(o.open>=0&&o.open<LEVELS.length)PROG.open=o.open|0;if(Array.isArray(o.kits))PROG.kits=o.kits}catch(e){}
const KITS=[{},{steel:1,blast:1},{steel:1,blast:1,aim:1},{steel:1,blast:1,aim:1,cart:1},{steel:1,blast:2,aim:1,cart:1}]; // for a level opened without playing the one before
const kit=i=>{const k=noUps(),o=i&&PROG.kits[i]||KITS[i];for(const u in k)k[u]=clamp(+o[u]||0,0,UPS[u][2]);return kept(k)};
const openTo=()=>S.all?LEVELS.length-1:PROG.open;
function chips(){$('levels').innerHTML=LEVELS.map((l,i)=>i<=openTo()?`<button data-l="${i}" aria-pressed="${i===L}" aria-label="Level ${i+1}, ${l.name}">${i+1}</button>`:`<button disabled aria-label="Level ${i+1}, locked"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M7 11V8a5 5 0 0 1 10 0v3"/><rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor"/></svg></button>`).join('')}
function setLevel(i){L=i;LEVEL=LEVELS[i].list;END=LEVELS[i].end;dress(i);chips()}

/* ---------- state ---------- */
let W=0,H=0,mode='menu',paused=false,D,next,things,arrows,bits,texts,hearts,score,safe,shots,hits,combo,best,longest,clock,
 pull=0,want=0,aim=0,bend=0,drag=null,cool=0,plan=null,zoom=1,cam={k:0,x:0,y:0},shake=0,slow=0,flash=0,tipT=0,bob=0,late=[],fires=[],zaps=[],darts=[],bot=0,saved=null,carry=5;
function reset(){D=0;next=0;things=[];arrows=[];bits=[];texts=[];late=[];fires=[];zaps=[];darts=[];U=noUps();unload();hearts=X.hearts;score=0;safe=0;shots=hits=combo=best=longest=clock=0;pull=want=aim=0;setBend(0);drag=null;plan=null;hud()}
const HEART='<svg viewBox="0 0 26 26"><path d="M13 23C3 15 2 11 2 8a5.500 5.500 0 0 1 11-1.500A5.500 5.500 0 0 1 24 8c0 3-1 7-11 15z"/></svg>';
function hud(){$('hearts').innerHTML=Array.from({length:X.hearts},(_,i)=>i<hearts?HEART:HEART.replace('<svg','<svg class="off"')).join('');$('score').textContent=score}
function load(k){U=kept(U);U[k]=UPS[k][2];power={k,t:HOLD};$('pow').querySelector('svg').innerHTML=UPS[k][3];$('pow').hidden=false;timer();redress()}
function unload(){U=kept(U);power=null;$('pow').hidden=true;redress()}
function timer(){const q=$('pow');q.querySelector('b').textContent=Math.ceil(power.t)+' s';q.firstChild.style.transform=`scaleX(${power.t/HOLD})`;q.classList.toggle('low',power.t<4)}
function tip(t){$('tip').textContent=t;$('tip').classList.add('on');tipT=3.6}
function setBend(b){bend=b;$('bl').setAttribute('aria-pressed',b<0);$('br').setAttribute('aria-pressed',b>0)}
$('bl').onclick=()=>setBend(bend<0?0:-1);$('br').onclick=()=>setBend(bend>0?0:1);
function spawn(k,x,z=FAR){const K=KIND[k];things.push({k,K,x,z:k==='hide'?z+1.5:z,x0:x,age:0,ph:rnd(0,6),hp:K.hp||1,guard:K.big?3:2,hold:K.far?rnd(...LEVELS[L].range):0,load:K.far?K.far-1.5-rnd(0,.8):0,stun:0,go:K.v})}
const held=e=>e.K.far&&e.z<e.hold&&!(e.stun>0||e.ice>0);
const vel=e=>held(e)?-cart():e.k==='ball'?(e.air>0?0:e.K.v*Math.min(1.3,LEVELS[L].foe)):e.K.obj?0:e.go*S.foe*LEVELS[L].foe*(e.stun>0||e.ice>0?0:1);
const cart=()=>mode==='play'&&D<END?V:mode==='menu'?1.2:0;

/* ---------- shot path, shared by the preview and the real arrow ---------- */
function path(x,z){const d=Math.hypot(x,z)||1,b=bend*S.bend*clamp((d-7)/7,0,1);
 const f=clamp((d-13)/15,0,1),lift=.145*f*f*(3-2*f); // near shots are dead straight, distant ones are lobbed
 return{x,z,d,lift,cx:x*.7+z*b,cz:z*.7-x*b,T:d*(1+Math.abs(b)*.35)/46,bend}}
function at(p,t){const u=1-t;return{x:2*u*t*p.cx+t*t*p.x,z:2*u*t*p.cz+t*t*p.z,y:1.5-.6*t+p.d*p.lift*4*t*u}}
function meet(p,t0,t1,time0,time1){ // first thing touched between two moments of the flight
 const a=at(p,t0),b=at(p,t1);
 for(const e of things){if(e.dead||e.air>0)continue;
  const ez=e.z-(cart()+vel(e))*time1;
  if(e.k==='wall'){if((a.z-ez)*(b.z-ez)<=0&&Math.abs(b.x-e.x)<1.5&&b.y<e.K.h)return{e,b,stop:true};continue}
  const r=e.k==='fence'?1.3:e.K.big?1.1:.7;
  if(b.y<e.K.h&&Math.abs(b.z-ez)<.8&&Math.hypot(b.x-e.x,(b.z-ez)*(e.k==='fence'?1.6:1))<r)return{e,b,stop:e.K.sh&&!e.bare&&!(e.ice>0)&&facing(e,b.x-a.x,b.z-a.z)}}
 return null}
function facing(e,dx,dz){const l=Math.hypot(e.x,e.z)*Math.hypot(dx,dz)||1;return(e.x*dx+e.z*dz)/l>.68}
function makePlan(){
 const r=5+(X.reach-5)*pull;let x=Math.sin(aim)*r,z=Math.cos(aim)*r,bd=X.assist;
 for(const e of things){if(e.dead||e.air>0||e.k==='wall')continue;const T=path(e.x,e.z).T,ez=e.z-(cart()+vel(e))*T;if(ez<2)continue;
  const d=Math.hypot(e.x-Math.sin(aim)*r,(ez-Math.cos(aim)*r)*.8);if(d<bd){bd=d;x=e.x;z=ez}}
 const p=path(x,z);p.hit=null;
 for(let i=0,n=36;i<n&&!p.hit;i++)p.hit=meet(p,i/n,(i+1)/n,0,p.T*(i+1)/n),p.end=(i+1)/n;
 return p}

/* ---------- hits ---------- */
const say=(t,x,y,z,c='#fff',s=1)=>texts.push({t,x,y,z,c,s,a:0});
const CONF=['#ffd23f','#e8402f','#25b7d3','#7a35c9','#ffffff','#ff7eb0'];
function puff(x,y,z,n,o={}){for(let i=0;i<n&&bits.length<420;i++){const a=rnd(0,TAU),s=rnd(1,o.s||6);bits.push({x,y,z,vx:Math.cos(a)*s,vz:Math.sin(a)*s*.6,vy:rnd(1,o.up||8),r:rnd(.08,.2)*(o.r||1),c:o.c||CONF[i%6],a:0,l:rnd(.6,1.3),k:o.k||'conf',rot:rnd(0,6)})}}
function boom(x,y,z,r,big){
 bits.push({k:'flash',x,y,z,r,a:0,l:big?.5:.38,vx:0,vy:0,vz:0});
 puff(x,y,z,big?14:8,{k:'smoke',s:3,up:3,r:big?5:3.4});puff(x,y,z,big?34:18);puff(x,y,z,big?16:8,{k:'spark',s:11,up:11});fx.boom(big);
 if(!S.calm)shake=Math.max(shake,big?1:.45);
 let n=0;
 for(const e of things){if(e.dead||e.air>0||e.k==='wall')continue;const dx=e.x-x,dz=e.z-z,d=Math.hypot(dx,dz);if(d>r+(e.K.big?.6:0))continue;
  const covered=!big&&things.some(w=>w.k==='wall'&&(z-w.z)*(e.z-w.z)<0&&Math.abs(w.x-(x+e.x)/2)<1.6);
  if(covered||(!big&&e.K.sh&&!e.bare&&!(e.ice>0)&&d>.8&&facing(e,dx,dz)))continue;
  n+=smash(e)}
 return n}
// every hit shows its points where it lands; hits past 20 m earn 5 more
function gain(n,e,y){if(e.z>20)n+=5;score+=n;const big=n>=50;texts.push({t:'+'+n,x:e.x+rnd(-.3,.3),y,z:e.z,c:n>=50?'#ff8adf':n>=20?'#7df3ff':'#ffd23f',s:big?1.9:n>=20?1.4:1.2,a:0,pts:true});
 const q=$('score');q.style.transform='scale(1.3)';setTimeout(()=>q.style.transform='',110);hud()}
// at each upgrade stop two balloons bring a crate each; shooting one keeps it and lets the other go
function bring(stop){const[line,list]=STOPS[stop],set=next,keep=Object.keys(UPS).filter(k=>!isArrow(k)&&U[k]<UPS[k][2]),arrow=isArrow(list[0])||!keep.length;
 const two=[...new Set([...list,...keep,...ARROWS])].filter(k=>arrow?isArrow(k):keep.includes(k)).slice(0,2);
 saved={D,next:next-1,U:kept(U),score,shots,hits,best,longest};
 tip(line+(arrow?` Shoot a balloon for ${HOLD} seconds of its arrows.`:two.length>1?' Shoot one balloon to keep its upgrade.':' Shoot the balloon to keep its upgrade.'));two.forEach((up,i)=>gift(up,set,two.length>1?(i?2.7:-2.7):0,i?27:24))}
function gift(up,set,x,z){spawn('gift',x,z);Object.assign(things[things.length-1],{up,set})}
function take(e){e.dead=true;const y=e.k==='gift'?1.6:1;puff(e.x,y,e.z,22,{up:10});puff(e.x,y,e.z,8,{k:'spark',s:9,up:9});fx.up();
 if(e.k==='heart'){if(hearts<X.hearts){hearts++;say('+1 heart',e.x,2.2,e.z,'#ff8f86',1.3)}else gain(50,e,1.8);hud();return}
 for(const o of things)if(o!==e&&o.set===e.set&&!o.dead){o.dead=true;puff(o.x,3,o.z,8)}
 if(isArrow(e.up)){load(e.up);say(UPS[e.up][0]+'!',e.x,3.4,e.z,'#ffd23f',1.3);tip(UPS[e.up][0]+` for ${HOLD} seconds. `+UPS[e.up][1]);return}
 U[e.up]++;if(e.up==='cart')hearts=Math.min(X.hearts,hearts+1);redress();hud();say(UPS[e.up][0]+'!',e.x,3.4,e.z,'#ffd23f',1.3);tip(UPS[e.up][0]+': '+UPS[e.up][1])}
function smash(e){
 if(e.dead)return 0;
 if(e.K.get){take(e);return 0}
 if(e.k==='ball'){e.dead=true;gain(10,e,1.4);late.push([.05,()=>combosay(boom(e.x,.6,e.z,X.blast,true),e)]);return 0}
 if(--e.hp>0){gain(25,e,e.K.h+.3);e.stun=.9;e.z+=1.5;say(e.hp+' to go',e.x,e.K.h+2,e.z,'#fff');fx.pop(3);return 1}
 e.dead=true;
 if(e.k==='keg'){gain(5,e,1.4);late.push([.09,()=>combosay(boom(e.x,.6,e.z,X.blast*2,true),e)]);return 0}
 if(e.k==='bomb')late.push([.09,()=>combosay(boom(e.x,.8,e.z,X.blast*1.7,true)+1,e)]);
 if(e.k==='fence'){puff(e.x,.8,e.z,16,{c:'#a8642f',r:1.6});gain(5,e,1.6);return 0}
 bits.push({k:'hat',x:e.x,y:e.K.h,z:e.z,vx:rnd(-3,3),vy:rnd(8,12),vz:rnd(0,3),r:e.K.h*.16,a:0,l:1.3,rot:0});
 puff(e.x,1.2,e.z,e.K.big?60:12);puff(e.x,1.2,e.z,e.K.big?16:4,{k:'coin',up:10,s:3});
 gain(e.K.pts,e,e.K.h);longest=Math.max(longest,e.z);fx.pop(Math.min(combo,8));return 1}
function combosay(n,e){if(n>1)say(['','','Double!','Triple!','Mega boom!'][Math.min(n,4)],e.x,5,e.z,'#ffd23f',1.3);if(n>=2&&!S.calm){slow=.3;cam.k=1}hud()}
function land(a,h){
 const p=at(a.p,a.t);a.dead=true;
 if(h&&h.stop&&h.e.K.sh&&!U.steel&&h.e.guard>1){const e=h.e;e.guard--;e.stun=.6;e.z+=.7;fx.clang();puff(p.x,p.y,p.z,8,{c:'#e9edf7',s:4,up:5});gain(5,e,2.2);say('Crack!',e.x,e.K.h+1.500,e.z,'#fff');scored(a);return}
 if(h&&h.stop&&h.e.K.sh){const e=h.e;e.bare=true;e.stun=.8;fx.clang();fx.pop(2);puff(e.x,1.4,e.z,14,{c:'#e9edf7',s:5});gain(5,e,2.2);say('Shield broken!',e.x,3.9,e.z,'#fff');scored(a);return}
 if(h&&h.stop){if(a.side)return puff(p.x,p.y,p.z,4,{c:'#b9b3c9'});combo=0;fx[h.e.k==='wall'?'boom':'clang'](0);puff(p.x,p.y,p.z,8,{c:h.e.k==='wall'?'#b9b3c9':'#ffd23f',s:4,up:5});say('Blocked!',p.x,3,p.z,'#fff');if(h.e.K.sh)h.e.stun=.35;return}
 const n=boom(p.x,Math.max(.5,p.y),p.z,X.blast,false)+(h&&!h.e.dead?smash(h.e):0);
 if(n||(h&&h.e)){scored(a);if(!S.calm&&a.pow>.55&&n){cam.k=Math.max(cam.k,.7);slow=Math.max(slow,.12)}}else if(!a.side)combo=0;
 combosay(n,h?h.e:p);if(n<2&&combo>2&&combo%3===0)say(combo+' in a row',p.x,3.2,p.z,'#fff')}
// what burning and lightning do: wear the shield down first, then the knight
function hurt(e){if(e.dead)return;if(e.K.sh&&!e.bare){if(--e.guard<=0){e.bare=true;fx.pop(2);puff(e.x,1.4,e.z,12,{c:'#e9edf7',s:5});say('Shield broken!',e.x,e.K.h+1.5,e.z,'#fff')}else fx.clang();gain(5,e,2.2);return}smash(e)}
// arrow types act where the arrow lands, whatever it hit
function element(a,h){const p=at(a.p,a.t),near=q=>things.filter(e=>!e.dead&&!e.K.obj&&Math.hypot(e.x-p.x,e.z-p.z)<q);
 if(h&&h.e.k==='wall')return;
 if(U.fire&&p.z>1){fires.push({x:p.x,z:p.z,r:1.5+U.fire*.6,t:2+U.fire*1.3,a:0,n:Math.random()*9});if(fires.length>9)fires.shift();fx.fire()}
 if(U.ice){const L=near(2.6+U.ice*1.2);for(const e of L)e.ice=(1.2+U.ice)*(e.K.big?.5:1);puff(p.x,.8,p.z,12,{c:'#bff1ff',s:7,up:6});if(L.length){say('Frozen!',p.x,2.6,p.z,'#a8ecff',.9);fx.ice()}}
 if(U.bolt&&h){let from={x:h.e.x,y:1.4,z:h.e.z};near(8).filter(e=>e!==h.e).sort((q,w)=>Math.hypot(q.x-p.x,q.z-p.z)-Math.hypot(w.x-p.x,w.z-p.z)).slice(0,1+U.bolt).forEach(e=>{const to={x:e.x,y:e.K.h*.6,z:e.z};zaps.push({from,to,a:0});from=to;hurt(e)});if(from.y!==1.4)fx.zap()}}
function scored(a){if(a.shot.hit)return;a.shot.hit=true;hits++;combo++;best=Math.max(best,combo)} // three arrows still count as one shot
const sides=p=>U.triple?[-1,1].map(k=>path(p.x+k*(1.3+p.d*.06)*p.z/p.d,p.z-k*(1.3+p.d*.06)*p.x/p.d)):[];
function fire(){if(!plan||pull<.04)return;shots++;const shot={};for(const p of[plan,...sides(plan)])arrows.push({p,t:0,pow:pull,tr:[],shot,side:p!==plan});fx.shot(pull);cool=.16;if(!S.calm)shake=Math.max(shake,.12+pull*.15)}

/* ---------- input ---------- */
cv.addEventListener('pointerdown',e=>{audio();if(mode!=='play'||paused||drag||e.button>0)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}
 const y=e.clientY-cv.getBoundingClientRect().top;drag={id:e.pointerId,x:e.clientX,y:e.clientY,len:Math.max(60,Math.min(S.len,H-y-14))};pull=want=0;aim=0;cv.classList.add('pull')});
cv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;want=clamp((dy-8)/drag.len,0,1);aim=clamp(dx/170*(S.flip?1:-1),-1,1)*.62});
const drop=(e,ok)=>{if(!drag||e.pointerId!==drag.id)return;drag=null;cv.classList.remove('pull');if(ok&&want>.03&&!paused){pull=Math.max(pull,.05);plan=makePlan();fire()}want=0;pull=0;plan=null};
cv.addEventListener('pointerup',e=>drop(e,true));cv.addEventListener('pointercancel',e=>drop(e,false));
cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(/INPUT/.test(e.target.tagName)||e.repeat)return;const k=e.key.toLowerCase();if(k==='a')$('bl').click();else if(k==='d')$('br').click();else if(k==='s')setBend(0);else if(k==='p'&&mode==='play')hold(!paused)});
function release(){drag=null;want=pull=0;plan=null;cv.classList.remove('pull')}
const start=[$('ttl').textContent,$('msg').textContent];
function card(t,m,b,st=''){$('again').hidden=true;if($('exit'))$('exit').hidden=mode!=='play';$('ttl').textContent=t;$('msg').textContent=m;$('play').textContent=b;$('stats').innerHTML=st;$('levels').hidden=mode==='play';chips();$('card').hidden=false}
function hold(p){if(mode!=='play')return;if(p!==paused)PG.send(p?'level_paused':'level_resumed',{level:String(L+1)});paused=p;if(p){drag=null;want=pull=0;plan=null;cv.classList.remove('pull');card('Paused','The knights are waiting.','Keep playing')}else $('card').hidden=true}
$('pau').onclick=()=>hold(!paused);
$('open').onclick=()=>{hold(true);$('tune').classList.add('on');$('copied').textContent=''};
$('close').onclick=()=>$('tune').classList.remove('on');
PG.onchange(p=>{if(p)hold(true);volume();if(!PG.paused&&!running){running=true;last=performance.now();requestAnimationFrame(frame)}});
let waiting=false;$('play').onclick=async()=>{audio();if(waiting)return;if(mode==='won'||mode==='lost'){waiting=true;await PG.breakAd();waiting=false}$('tune').classList.remove('on');$('card').hidden=true;if(paused&&mode==='play'){paused=false;PG.send('level_resumed',{level:String(L+1)});return}const on=mode==='won'&&L<LEVELS.length-1;if(on)setLevel(L+1);const from=mode==='lost'&&saved;reset();mode='play';
 if(from){({D,next,score,shots,hits,best,longest}=from);U={...from.U}}else{saved=null;U=kit(L)}
 // hearts carry over to the next level, but nobody starts one with fewer than three
 hearts=from?(L?3:X.hearts):on?clamp(carry,3,X.hearts):X.hearts;redress();hud();PG.send('level_started',{level:String(L+1)})};
$('levels').onclick=e=>{const b=e.target.closest('[data-l]');if(!b||mode==='play')return;saved=null;setLevel(+b.dataset.l);reset();mode='menu';card('Level '+(L+1),LEVELS[L].name,'Play')};
$('again').onclick=()=>{saved=null;$('play').click()};
// only pages that have the button can leave a run; opened levels stay open
if($('exit'))$('exit').onclick=()=>{release();paused=false;saved=null;reset();mode='menu';card(...start,'Play')};
function finish(win){PG.send(win?'level_completed':'level_failed',{level:String(L+1)});const last=L===LEVELS.length-1;carry=hearts;mode=win?'won':'lost';if(win&&L<LEVELS.length-1){PROG.open=Math.max(PROG.open,L+1);PROG.kits[L+1]={...U};try{PG.store.setItem('bow-progress',JSON.stringify(PROG))}catch(e){}}drag=null;pull=want=0;plan=null;cv.classList.remove('pull');win?fx.win():fx.lose();if(win)for(let i=-3;i<4;i++)puff(i*1.3,2,8,16,{up:12});
 const st=[[score,'points'],[shots?Math.round(hits/shots*100)+'%':'0%','shots on target'],[Math.round(longest)+' m','longest hit']].map(a=>`<div><b>${a[0]}</b>${a[1]}</div>`).join('');
 setTimeout(()=>{if(mode==='won'||mode==='lost')card(win?last?'You won the war!':'Level '+(L+1)+' clear!':'They got through',win?last?'All five fortresses are yours.':`Next is the ${LEVELS[L+1].name.toLowerCase()}. You keep your lasting upgrades and your ${hearts===1?'last heart':hearts+' hearts'}.`:saved?`Start again from the last balloons${L?', with three hearts':''}.`:'Try quick short pulls when they get close.',!win&&saved?'Retry from the balloons':win&&!last?'Next level':'Play again',st);$('again').hidden=win||!saved},win?1300:700)}

/* ---------- update ---------- */
function ouch(n){if(safe>0||mode!=='play')return;hearts-=n;safe=.7;flash=1;combo=0;fx.hurt();if(!S.calm)shake=1;hud();if(hearts<=0)finish(false)}
const dartAt=q=>({x:q.x*(1-q.a),y:1.6+Math.sin(q.a*Math.PI)*1.3,z:mix(q.z,.8,q.a)});
function step(dt){
 bob+=dt;cool-=dt;safe-=dt;if(tipT>0&&(tipT-=dt)<=0)$('tip').classList.remove('on');
 if(mode==='menu'){ // the bow plays by itself behind the title
  if(!things.length)for(const[x,z]of[[-2.500,22],[0,27],[2.600,24]])spawn('man',x,z);
  bot+=dt;const c=bot%2.2,t=things.reduce((a,e)=>!a||e.z<a.z?e:a,null);want=c<1.5&&t?clamp((t.z-6)/(X.reach-5),.1,1):0;if(t)aim=mix(aim,Math.atan2(t.x,t.z),.08);
  if(c>=1.5&&pull>.05&&plan){fire();shots=0;pull=0}}
 if(mode==='play'){clock+=dt;if(power){power.t-=dt;if(power.t<=0){fx.pop(0);unload()}else timer()}
  while(next<LEVEL.length&&D>=LEVEL[next][0]){const l=LEVEL[next++];if(l[1]==='shop'){bring(l[2]);continue}if(l[1]==='arrow'){gift(l[2],next,l[3],33);continue}l[1]==='tip'?tip(l[2]):spawn(l[1],l[2],l[3]);
   // later levels bring extra knights right behind the listed ones
   if(/^(man|run|shield|bomb|dash|bow|lob)$/.test(l[1])&&hash(next+.4)<LEVELS[L].more){const x=l[2]+(l[2]>0?-1:1)*(1.3+hash(next)*1.4);spawn(KIND[l[1]].far&&L<3?'man':l[1],x,(l[3]||FAR)+2+hash(next+.2)*2)}}
  if(next>=LEVEL.length&&!late.length&&!things.some(e=>!e.dead&&!e.K.obj))finish(true)}
 const v=cart();D+=v*dt;
 for(const l of late.splice(0)){l[0]-=dt;l[0]<=0?l[1]():late.push(l)}
 plan=(drag||mode==='menu')&&pull>.03?makePlan():null;
 for(const f of fires){f.t-=dt;f.a+=dt;f.z-=v*dt;for(const e of things)if(!e.dead&&e.k!=='wall'&&Math.hypot(e.x-f.x,e.z-f.z)<f.r+.2){if(e.K.obj){if(e.k==='fence')smash(e)}else e.burn=1.6}}fires=fires.filter(f=>f.t>0&&f.z>-2);
 for(const z of zaps){z.a+=dt;z.from.z-=v*dt;z.to.z-=v*dt}zaps=zaps.filter(z=>z.a<.32);
 for(const e of things){e.age+=dt;e.stun-=dt;
  if(e.air>0){e.air-=dt;const q=1-Math.max(0,e.air)/1.3;e.x=mix(e.fx,e.tx,q);e.z=mix(e.fz,12,q);e.y=1.6*(1-q)+Math.sin(q*Math.PI)*2.6;if(e.air<=0){e.y=0;puff(e.x,.2,e.z,5,{k:'smoke',s:2,up:2,r:2})}continue}
  if(e.ice>0)e.ice-=dt;if(e.burn>0&&!e.dead){e.burn-=dt;e.tick=(e.tick||0)+dt;if(e.tick>(e.K.big?1.3:.7)){e.tick=0;hurt(e)}}const s=vel(e)*(mode==='won'||mode==='lost'?0:1);
  if(e.k==='hide'&&!e.go&&e.z<13)e.go=1.8;
  if(e.k==='dash'&&s>0&&!e.dead)e.x=clamp(e.x+Math.cos(bob*2.4+e.ph)*3*dt,-5,5);
  if(!e.dead&&mode==='play'&&held(e)&&(e.load+=dt*Math.min(1.35,LEVELS[L].foe))>e.K.far){e.load=0;fx.shot(.2);
   if(e.k==='bow')darts.push({x:e.x,z:e.z,a:0});else{spawn('ball',e.x,e.z);Object.assign(things[things.length-1],{air:1.3,fx:e.x,fz:e.z,tx:e.x*.5+rnd(-1,1),y:1.6})}}
  e.z-=(v+s)*dt;if(s>0&&e.z>1&&!e.K.big)e.x-=e.x/e.z*s*dt*.8;
  if(e.dead||e.k==='wall'||e.k==='keg'||e.K.get)continue;
  if(e.z<1.7&&mode==='play'){e.dead=true;puff(e.x,1.2,e.z+.5,12,{k:'smoke',r:3});
   if(e.k==='bomb'||e.k==='ball')boom(e.x,.8,e.z+1,1.2,false);ouch(e.K.big||e.k==='bomb'?2:1)}}
 for(const q of darts)if((q.a+=dt/1.5)>=1){q.dead=true;puff(0,1.4,1.5,6,{c:'#e8402f',s:4});ouch(1)}darts=darts.filter(q=>!q.dead);
 things=things.filter(e=>!e.dead&&e.z>-3);
 for(const a of arrows){let left=dt/a.p.T,n=Math.ceil(left/.03);for(let i=0;i<n&&!a.dead;i++){const t=Math.min(1,a.t+left/n),h=meet(a.p,a.t,t,0,0);a.t=t;if(h||t>=1){land(a,h);if(!a.shot.el&&(h||!a.side)){a.shot.el=true;element(a,h)}}}
  a.tr.push(at(a.p,a.t));if(a.tr.length>9)a.tr.shift()}
 arrows=arrows.filter(a=>!a.dead);
 for(const b of bits){b.a+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=(b.vz-v)*dt;if(b.k==='smoke'){b.vx*=.94;b.vz*=.94;b.vy*=.95}else if(b.k!=='flash'){b.vy-=18*dt;if(b.y<.05){b.y=.05;b.vy*=-.35;b.vx*=.6;b.vz*=.6}b.rot+=dt*9}}
 bits=bits.filter(b=>b.a<b.l&&b.z>-3);
 for(const t of texts)t.a+=dt;texts=texts.filter(t=>t.a<1)}
function camera(dt){ // runs on real time so slow motion never drags the pull or the zoom
 // pull follows the finger, but no faster than the full-pull time
 if(want>pull)pull=Math.min(want,pull+dt/X.draw);else pull=mix(pull,want,1-Math.exp(-dt*18));
 const z=S.calm?1+(S.zoom-1)*.35:S.zoom,p=pull*pull*(3-2*pull),goal=mix(1,z,p);
 zoom+=(goal-zoom)*(1-Math.exp(-dt*(goal>zoom?16:3.2/S.back)));
 cam.k*=Math.exp(-dt*4);shake*=Math.exp(-dt*7);flash*=Math.exp(-dt*4)}

/* ---------- drawing: a 3D scene, with labels on a flat layer above it ---------- */
/* The game measures z as metres ahead. three.js looks down -z, so meshes sit at -z. */
const T3=THREE, INK='#2a1748', CZ=4.4;
const gl=new T3.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
gl.shadowMap.enabled=true;gl.shadowMap.type=T3.PCFSoftShadowMap;
const scene=new T3.Scene(),lens=new T3.PerspectiveCamera(50,1,.3,260);
scene.fog=new T3.Fog('#c4ecfb',55,250);
const paint=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;return t};
scene.fog.color.set('#f3ecc0');scene.fog.near=48;scene.fog.far=300;
scene.background=paint(4,512,(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);[[0,'#2f86cf'],[.14,'#66b4e6'],[.24,'#b5dff0'],[.32,'#fff0bd'],[1,'#fff0bd']].forEach(k=>q.addColorStop(...k));c.fillStyle=q;c.fillRect(0,0,w,h)});
const hemi=new T3.HemisphereLight('#e8f1ff','#a7b35a',1.55);scene.add(hemi);
const sun=new T3.DirectionalLight('#ffe9b5',3);sun.position.set(-15,22,10);sun.target.position.set(0,0,-15);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;
Object.assign(sun.shadow.camera,{left:-24,right:24,top:26,bottom:-26,near:1,far:75});scene.add(sun,sun.target);
const glow=new T3.PointLight('#ffa63d',0,16,1.3);scene.add(glow);
const haloT=paint(128,128,(c,w)=>{const q=c.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'#fff');q.addColorStop(.25,'#ffffff99');q.addColorStop(.6,'#ffffff22');q.addColorStop(1,'#fff0');c.fillStyle=q;c.fillRect(0,0,w,w)});
const halo=(c,o,x,y,z,k)=>{const m=new T3.Sprite(new T3.SpriteMaterial({map:haloT,color:c,opacity:o,transparent:true,blending:T3.AdditiveBlending,depthWrite:false,fog:false}));m.position.set(x,y,z);m.scale.setScalar(k);scene.add(m);return m};
const suns=[halo('#fff6d0',.7,-62,46,-190,40),halo('#ffdf8a',.35,-62,46,-189,140)];

/* shapes: several coloured pieces are joined into one mesh to keep phones fast */
const GOLD='#ffc933';
const M4=new T3.Matrix4(),Q=new T3.Quaternion(),E=new T3.Euler(),V3=(x=0,y=0,z=0)=>new T3.Vector3(x,y,z);
const pose=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>M4.compose(V3(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),V3(sx,sy,sz));
function join(parts){const pos=[],nor=[],col=[],k=new T3.Color();
 for(const[geo,c,...at]of parts){const q=(geo.index?geo.toNonIndexed():geo.clone()).applyMatrix4(pose(...at));k.set(c);
  const p=q.attributes.position.array,n=q.attributes.normal.array;for(let i=0;i<p.length;i+=3){pos.push(p[i],p[i+1],p[i+2]);nor.push(n[i],n[i+1],n[i+2]);col.push(k.r,k.g,k.b)}}
 const o=new T3.BufferGeometry();for(const[n,a]of[['position',pos],['normal',nor],['color',col]])o.setAttribute(n,new T3.Float32BufferAttribute(a,3));return o}
const ball=(r=1,n=14)=>new T3.SphereGeometry(r,n,Math.round(n*.7)),tube=(a,b,h,n=14)=>new T3.CylinderGeometry(a,b,h,n),pill=(r,h)=>new T3.CapsuleGeometry(r,h,4,12),ringG=(r,t)=>new T3.TorusGeometry(r,t,6,18);
function slab(w,h,d,r=.05){const s=new T3.Shape(),x=w/2-r,y=h/2-r;s.moveTo(-x,-y);s.lineTo(x,-y);s.lineTo(x,y);s.lineTo(-x,y);
 const o=new T3.ExtrudeGeometry(s,{depth:Math.max(.001,d-r*2),bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:2});o.translate(0,0,-d/2+r);return o}
const plate=(pts,d,b)=>{const s=new T3.Shape();pts(s);const o=new T3.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:10});return o};
const star=r=>s=>{for(let i=0;i<10;i++){const q=i%2?r*.45:r,a=i*Math.PI/5+Math.PI/2;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}};
const toy=new T3.MeshStandardMaterial({vertexColors:true,roughness:.62}),shiny=new T3.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.15}),leaf=new T3.MeshStandardMaterial({vertexColors:true,roughness:.95,flatShading:true});
const TIME={value:0};
for(const[m,k]of[[toy,.5],[shiny,.65],[leaf,.22]])m.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=vec3(1.,.93,.72)*'+k.toFixed(2)+'*pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),3.);\n#include <opaque_fragment>')};
const blade=new T3.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T3.DoubleSide});
blade.onBeforeCompile=q=>{q.uniforms.uT=TIME;q.vertexShader='uniform float uT;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat wy=max(position.y,0.);transformed.x+=sin(uT*2.2+instanceMatrix[3][0]*1.7+instanceMatrix[3][2]*.6)*wy*wy*.55;')};
const mesh=(geo,mat=toy,cast=true)=>{const m=new T3.Mesh(geo,mat);m.castShadow=cast;m.receiveShadow=true;return m};
const crowd=(geo,mat,n,cast)=>{const m=new T3.InstancedMesh(geo,mat,n);m.castShadow=!!cast;m.receiveShadow=true;m.frustumCulled=false;m.count=0;scene.add(m);return m};

/* ground and track */
const grassP=p=>(c,w,h)=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++){c.fillStyle=p.grass[(x+y)%2?0:1];c.fillRect(x*w/4,y*h/4,w/4,h/4)}for(let i=0;i<2600;i++){c.fillStyle=p.bits[i%4]+'55';c.fillRect(Math.random()*w,Math.random()*h,2,rnd(4,11))}};
const dirtP=p=>(c,w,h)=>{c.fillStyle=p.dirt[0];c.fillRect(0,0,w,h);for(let i=0;i<1500;i++){c.fillStyle=p.dirt[1+i%4];c.beginPath();c.ellipse(Math.random()*w,Math.random()*h,rnd(2,6),rnd(1.5,4),0,0,TAU);c.fill()}};
const skyP=p=>(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);[0,.14,.24,.32].forEach((t,i)=>q.addColorStop(t,p.sky[i]));q.addColorStop(1,p.sky[3]);c.fillStyle=q;c.fillRect(0,0,w,h)};
const START={grass:['#8ecb3c','#7fbd33'],bits:['#6fae2b','#a5dc55','#7cb835','#b4e566'],dirt:['#c79a5e','#ac8049','#ddb57c','#99703e','#e6c58f']};
const TILE=10,grassT=paint(512,512,grassP(START)),dirtT=paint(256,512,dirtP(START));
const strips=[];
function strip(tex,w,y,rx,tile){tex.tile=tile;tex.wrapS=tex.wrapT=T3.RepeatWrapping;tex.anisotropy=Math.min(8,gl.capabilities.getMaxAnisotropy());tex.repeat.set(rx,170/tile);const m=new T3.Mesh(new T3.PlaneGeometry(w,170),new T3.MeshStandardMaterial({map:tex,roughness:1}));m.rotation.x=-Math.PI/2;m.position.set(0,y,8-85);m.receiveShadow=true;scene.add(m);strips.push(tex)}
strip(grassT,300,0,30,TILE);strip(dirtT,3.1,.03,1,4);
const rail=mesh(join([-.75,.75].flatMap(x=>[[slab(.13,.1,150,.02),'#6b7390',x,.24,-70],[slab(.22,.05,150,.02),'#4d5470',x,.18,-70]])),shiny,false);scene.add(rail);
const ties=crowd(join([[slab(2.35,.16,.34,.04),'#7a4a28',0,.09,0],[slab(.28,.05,.24,.02),'#565d7a',-.75,.18,0],[slab(.28,.05,.24,.02),'#565d7a',.75,.18,0]]),toy,80);
const rock=new T3.DodecahedronGeometry(1,0);
const mossy=new T3.MeshStandardMaterial({vertexColors:true,roughness:.95}),ico=new T3.IcosahedronGeometry(1,2),lob=ball(1,14);
const oaks=crowd(join([[tube(.2,.36,1.7,9),'#7c4a24',0,.8,0],[tube(.09,.14,.9,7),'#7c4a24',.4,1.500,0,0,0,-.8],[lob,'#4c8f28',0,2.3,0,0,0,0,1.5,.95,1.5],[lob,'#5aa32e',-.85,2.55,.45,0,0,0,.85,.75,.85],[lob,'#5aa32e',.9,2.6,.3,0,0,0,.85,.75,.85],[lob,'#6fb937',0,3.200,.1,0,0,0,1.150,.85,1.150],[lob,'#8ccf48',-.25,3.700,.3,0,0,0,.65,.45,.65],[lob,'#5aa32e',.1,2.4,1,0,0,0,.8,.65,.65]]),mossy,60,true);
const pines=crowd(join([[tube(.17,.28,1,8),'#6f4120',0,.5,0],...[[1.45,1.5,1.45,'#2f7a35'],[1.18,1.4,2.250,'#3a8c3c'],[.88,1.250,3,'#4a9f43'],[.55,1,3.700,'#63b64c']].map(([a,h,y,c])=>[new T3.ConeGeometry(a,h,9),c,0,y,0])]),leaf,60,true);
const rocks=crowd(join([[ico,'#a9a598',0,.35,0,.3,0,.1,.85,.62,.75],[ico,'#c2beb0',.75,.22,.25,0,1,0,.45,.35,.42],[ico,'#949083',-.65,.18,.35,0,2,0,.36,.28,.34]]),leaf,40,true);
const bushes=crowd(join([[lob,'#4c8f28',0,.35,0,0,0,0,.8,.55,.7],[lob,'#5fa831',.5,.3,.2,0,0,0,.5,.42,.5],[lob,'#74bd3a',-.3,.55,.2,0,0,0,.5,.4,.45],...[[.1,.7,.55],[-.5,.6,.5],[.6,.5,.6],[.2,.4,.7]].map(q=>[ball(.07,7),'#e8402f',...q])]),mossy,40,true);
const tufts=crowd(join([-.5,-.2,.15,.5].map((r,i)=>[new T3.ConeGeometry(.05,.36+i%2*.1,3),i%2?'#6bab2c':'#a4d94f',r*.2,.17,(i%2)*.07,0,0,-r])),blade,260);
const blooms=crowd(join([[tube(.012,.018,.26,5),'#5a9a2c',0,.13,0],[ball(.09,8),'#ffffff',0,.27,0,0,0,0,1,.4,1],[ball(.04,7),'#ffc933',0,.31,0]]),blade,90);
/* horizon */
const hills=[],far=c=>new T3.MeshLambertMaterial({color:c,fog:false});
for(const[x,z,w,h,c]of[[-95,-170,62,27,'#a9cfc0'],[-20,-185,75,22,'#bcdcc6'],[70,-175,70,29,'#a3cbbb'],[150,-170,60,24,'#bcdcc6'],[-150,-165,60,22,'#bcdcc6'],[-70,-140,52,13,'#9ccc55'],[18,-150,60,11,'#b2d968'],[92,-140,56,14,'#93c54e']]){const m=new T3.Mesh(ball(1,30),far(c));m.position.set(x,-2,z);m.scale.set(w,h,20);scene.add(m);hills.push(m)}
const puffM=new T3.MeshLambertMaterial({color:'#fff',emissive:'#cfe2ee',emissiveIntensity:.4,fog:false}),clouds=new T3.Group();scene.add(clouds);
for(let i=0;i<8;i++){const c=new T3.Mesh(join([[ball(1,14),'#fff',0,0,0,0,0,0,5,2.300,3],[ball(1,14),'#fff',-4,-.7,0,0,0,0,3.500,1.500,2],[ball(1,14),'#fff',4.200,-.6,0,0,0,0,3.800,1.600,2],[ball(1,14),'#fff',1.500,1.300,0,0,0,0,2.900,2,2]]),puffM);c.position.set(-90+i*25,28+((i*37)%5)*4.500,-150);c.scale.setScalar(.8+(i%3)*.3);clouds.add(c)}


/* knights: chunky cartoon fighters. Each is modelled from many small pieces, then joined into a few meshes. */
const studio=(()=>{const s=new T3.Scene(),add=(c,k,x,y,z,w,h)=>{const m=new T3.Mesh(new T3.PlaneGeometry(w,h),new T3.MeshBasicMaterial({color:new T3.Color(c).multiplyScalar(k),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
 s.add(new T3.Mesh(ball(20,24),new T3.MeshBasicMaterial({color:'#8fa9d8',side:1})));add('#fff0d8',6,-8,9,8,6,6);add('#fff',2.2,9,3,6,2,9);add('#ffe2b0',1.6,0,5,-12,14,4);add('#4f8a62',1,0,-10,0,24,24);
 const p=new T3.PMREMGenerator(gl),t=p.fromScene(s,.04).texture;p.dispose();return t})();
// colour alpha carries how metallic each piece is, so one material does cloth, skin and steel
const armor=new T3.MeshStandardMaterial({vertexColors:true,roughness:.6,envMap:studio,envMapIntensity:.8,side:2});
armor.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <roughnessmap_fragment>','float mk=1.-vColor.a;float roughnessFactor=mix(.62,.27,mk);').replace('#include <metalnessmap_fragment>','float metalnessFactor=mk*.72;').replace('#include <opaque_fragment>','outgoingLight+=vec3(1.,.94,.76)*.4*pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),3.);\n#include <opaque_fragment>')};
const HUE={steel:'#c9d5ea',steelD:'#8a99ba',gold:'#ffb92e',leather:'#8a5632',leatherD:'#5a3420',white:'#fbfaf5',gem:'#e4342f'};
function bake(root){const pos=[],nor=[],col=[],idx=[],inv=new T3.Matrix4(),m=new T3.Matrix4(),n3=new T3.Matrix3(),v=V3(),c=new T3.Color();root.updateMatrixWorld(true);inv.copy(root.matrixWorld).invert();
 root.traverse(o=>{if(!o.isMesh)return;m.multiplyMatrices(inv,o.matrixWorld);n3.getNormalMatrix(m);const a=o.geometry.attributes,b=pos.length/3,al=/steel|gold/.test(o.userData.k)?0:1;c.set(HUE[o.userData.k]||o.userData.k);
  for(let i=0;i<a.position.count;i++){v.fromBufferAttribute(a.position,i).applyMatrix4(m);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(a.normal,i).applyMatrix3(n3).normalize();nor.push(v.x,v.y,v.z);col.push(c.r,c.g,c.b,al)}
  const x=o.geometry.index;if(x)for(let i=0;i<x.count;i++)idx.push(x.getX(i)+b);else for(let i=0;i<a.position.count;i++)idx.push(i+b)});
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T3.Float32BufferAttribute(nor,3));g.setAttribute('color',new T3.Float32BufferAttribute(col,4));g.setIndex(idx);return g}
const spin=(p,n=18,k=9)=>{if(p[0][1]>p[p.length-1][1])p=[...p].reverse();return new T3.LatheGeometry(new T3.SplineCurve(p.map(q=>new T3.Vector2(...q))).getPoints(k),n)};
const cut=(f,d,b,n=8)=>{const s=new T3.Shape();f(s);const o=new T3.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:1,curveSegments:n});o.translate(0,0,-d/2);return o};
const rays=(R,r,n)=>s=>{for(let i=0;i<n*2;i++){const a=i*Math.PI/n+Math.PI/2,k=i%2?r:R;s[i?'lineTo':'moveTo'](Math.cos(a)*k,Math.sin(a)*k)}};
const loop=(r,t,n=20)=>new T3.TorusGeometry(r,t,6,n);
function lock(pts,r,flat=.55,end=.04,N=7,J=6){const c=new T3.CatmullRomCurve3(pts.map(p=>V3(...p))),q=new T3.TubeGeometry(c,N,1,J),A=q.attributes.position;for(let i=0;i<=N;i++){const o=c.getPointAt(i/N),t=i/N,k=r*Math.max(end,Math.sin(Math.PI*Math.min(1,.28+t*.72))**.8);for(let j=0;j<=J;j++){const n=i*(J+1)+j;A.setXYZ(n,o.x+(A.getX(n)-o.x)*k,o.y+(A.getY(n)-o.y)*k,o.z+(A.getZ(n)-o.z)*k*flat)}}q.computeVertexNormals();return q}
// faces are painted, then wrapped on the head
const faceT=(o)=>{const t=paint(512,512,c=>{c.scale(.5,.5);const eye=k=>{c.save();c.translate(512+k*172,470);c.scale(k*1.12,1.12);
  c.beginPath();c.moveTo(-96,24);c.bezierCurveTo(-88,-84,58,-108,100,-22);c.bezierCurveTo(98,62,-50,92,-96,24);c.closePath();c.fillStyle='#fff';c.fill();c.save();c.clip();
  const q=c.createRadialGradient(-8,14,8,-8,2,62);q.addColorStop(0,o.eye[0]);q.addColorStop(.7,o.eye[1]);q.addColorStop(1,o.eye[2]);c.fillStyle=q;c.beginPath();c.arc(-8,-2,62,0,TAU);c.fill();c.fillStyle='#0a1430';c.beginPath();c.arc(-8,-2,32,0,TAU);c.fill();c.fillStyle='#0f1c4433';c.fillRect(-120,-110,240,58);c.restore();
  c.strokeStyle='#3d1e16';c.lineWidth=o.lash?25:18;c.lineCap='round';c.beginPath();c.moveTo(-98,22);c.bezierCurveTo(-88,-84,58,-108,108,-26);c.stroke();if(o.lash){c.lineWidth=15;c.beginPath();c.moveTo(100,-34);c.lineTo(146,-72);c.moveTo(70,-70);c.lineTo(104,-116);c.stroke()}
  c.fillStyle='#fff';c.beginPath();c.arc(-8-k*20,-26,18,0,TAU);c.fill();
  c.fillStyle=o.hair;const T=o.lash?.55:o.stern?1.45:1,Y=o.stern?18:0;c.beginPath();c.moveTo(-122,-88+Y*1.5);c.bezierCurveTo(-60,-120-30*T+Y,60,-140-50*T,140,-122-6*T);c.bezierCurveTo(70,-140,-40,-104,-108,-62+Y*1.5);c.closePath();c.fill();c.restore()};eye(-1);eye(1);
 for(const k of[-1,1]){const q=c.createRadialGradient(512+k*280,640,5,512+k*280,640,100);q.addColorStop(0,'#ff6f5c77');q.addColorStop(1,'#ff6f5c00');c.fillStyle=q;c.fillRect(100,500,824,280)}
 c.lineCap='round';if(o.stern){c.strokeStyle='#6e2a1e';c.lineWidth=20;c.beginPath();c.moveTo(430,770);c.quadraticCurveTo(512,750,594,770);c.stroke()}
 else if(o.lash){c.strokeStyle='#a03a3a';c.lineWidth=16;c.beginPath();c.moveTo(420,716);c.quadraticCurveTo(530,784,640,696);c.stroke()}
 else{c.beginPath();c.moveTo(376,716);c.quadraticCurveTo(520,768,668,690);c.quadraticCurveTo(640,852,510,848);c.quadraticCurveTo(404,838,376,716);c.closePath();c.fillStyle='#6e1f24';c.fill();c.save();c.clip();c.fillStyle='#fff';c.beginPath();c.moveTo(370,700);c.quadraticCurveTo(520,752,680,680);c.lineTo(662,752);c.quadraticCurveTo(520,810,386,770);c.fill();c.fillStyle='#ec6f6c';c.beginPath();c.ellipse(516,856,80,34,0,0,TAU);c.fill();c.restore();c.strokeStyle='#7c3524';c.lineWidth=14;c.beginPath();c.moveTo(360,704);c.quadraticCurveTo(520,768,684,676);c.stroke()}});t.anisotropy=4;return t};
const BLUE=['#64d9ff','#1c78d8','#0c3b88'],GREEN=['#b6f08a','#2f9a58','#125238'],AMBER=['#ffd98a','#b06a22','#5a2e0e'];
// the looks: cloth, trim, hair, skin, helmet style and extras
const LOOK={man:[{c:'#d8382f',d:'#9d2430',hair:'#7a3f22',skin:'#f7bd94',eye:BLUE,helm:'cap',plume:'#ffd23f'},{c:'#d8382f',d:'#9d2430',hair:'#2a1c1c',skin:'#a86b45',eye:AMBER,helm:'cap',plume:'#ffd23f'}],
 run:[{c:'#8a3fe0',d:'#5c249e',hair:'#e8542f',skin:'#ffd0ad',eye:GREEN,helm:'',lash:1,scarf:'#ffd23f',slim:1},{c:'#8a3fe0',d:'#5c249e',hair:'#f2c14a',skin:'#f0b088',eye:BLUE,helm:'',scarf:'#ffd23f',slim:1}],
 shield:[{c:'#2563d4',d:'#173f97',hair:'#7a3f22',skin:'#f7bd94',eye:BLUE,helm:'wing',plume:'#e4483a',cape:'#df3f3a'},{c:'#2563d4',d:'#173f97',hair:'#1f1a26',skin:'#8a5536',eye:GREEN,helm:'wing',plume:'#e4483a',cape:'#df3f3a'}],
 hide:[{c:'#1f9a72',d:'#12664e',hair:'#c98a3a',skin:'#f7bd94',eye:GREEN,helm:'cap',plume:'#ff8a2a'}],
 bomb:[{c:'#3a3f52',d:'#23263a',hair:'#1f1a26',skin:'#f0b088',eye:AMBER,helm:'cap',plume:'#ff7a1f'}],lob:[{c:'#7a35c9',d:'#4f1f8a',hair:'#d8642a',skin:'#a86b45',eye:GREEN,helm:'cap',plume:'#b6f03a'}],bow:[{c:'#f08a1c',d:'#a8540e',hair:'#5a2e1a',skin:'#f7bd94',eye:GREEN,helm:'',lash:1,scarf:'#2f9a58',slim:1}],
 dash:[{c:'#e23d86',d:'#93205a',hair:'#f4e6c8',skin:'#a86b45',eye:BLUE,helm:'',scarf:'#25c7d3',slim:1}],big:[{c:'#a8642f',d:'#6b3a1a',hair:'#d8642a',skin:'#f7bd94',eye:GREEN,helm:'cap',plume:'#e4342f',stern:1,beard:1}],
 king:[{c:'#a01c30',d:'#5c1020',hair:'#d9d9e2',skin:'#f0b088',eye:BLUE,helm:'wing',crown:1,plume:'#ffd23f',cape:'#3a2a8c',stern:1,beard:1}],
 boss:[{c:'#33267a',d:'#1f174f',hair:'#8a4a24',skin:'#eeb08a',eye:AMBER,helm:'wing',crown:1,plume:'#e4342f',cape:'#c42a35',stern:1,beard:1}]};
const KSIZE=1/1.98;
function knight(L,kind){
 const root=new T3.Object3D(),slim=L.slim,boss=!!L.beard,hr=.345,th=slim?.54:.6,ch=slim?.3:boss?.46:.4,wa=slim?.22:boss?.32:.27,leg=.48,foot=.17,lr=slim?.095:.115,ar=slim?.085:.108,arm=.54,H=slim?.115:.135,pad=slim?.12:boss?.27:.225,hipw=slim?.14:.17,sh=slim?.33:boss?.42:.37,dz=.8;
 const M=(q,k,p,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>{const m=new T3.Mesh(q);m.userData.k=k;m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.scale.set(sx,sy,sz);p.add(m);return m},J=(p,x,y,z)=>{const o=new T3.Object3D();o.position.set(x,y,z);p&&p.add(o);return o};
 const hip=foot*.95+leg,h=leg/2,HP=Math.PI/2;
 const legs=[-1,1].map(k=>{const a=J(null,0,0,0);M(pill(lr*1.08,h*.75),slim?L.d:'leather',a,0,-h*.45);const b=J(a,0,-h,0),st=slim?'leather':'steel';
  M(spin([[0,.04],[lr*1.02,0],[lr*1.2,-h*.35],[lr*1.05,-h*.85],[lr*1.3,-h*1.02],[0,-h*1.05]]),st,b);M(ball(lr*1.12,10),st,b,0,.01,lr*.32,0,0,0,1,.95,.85);M(loop(lr*1.27,lr*.15,14),'gold',b,0,-h*.98,0,HP);
  const f=foot,y=-h-f*.42;M(ball(f,12),'leather',b,0,y,f*.38,0,0,0,.8,.66,1.28);M(ball(f*.8,10),st,b,0,y+f*.04,f*.86,0,0,0,.92,.72,.98);M(ball(f,10),'leatherD',b,0,y-f*.44,f*.4,0,0,0,.86,.2,1.36);return a});
 const body=J(null,0,0,0),t=th,w=wa,c=ch;
 M(spin([[0,-t*.12],[w*.98,-t*.1],[w*1.06,0],[w,t*.14]],16,5),'leather',body,0,0,0,0,0,0,1,1,dz);
 M(spin([[w*.98,t*.05],[w*1.02,t*.2],[c*.98,t*.5],[c*1.02,t*.68],[c*.78,t*.88],[c*.36,t*.97],[0,t*.98]],20,10),slim?L.d:'steel',body,0,0,0,0,0,0,1,1,dz);
 const cloth=(a0,a1,rows,col,U=8,V=6)=>{const q=new T3.PlaneGeometry(1,1,U,V),A=q.attributes.position;for(let i=0;i<A.count;i++){const u=A.getX(i)+.5,v=.5-A.getY(i),a=mix(a0,a1,u),r=rows(v,u);A.setXYZ(i,Math.sin(a)*r[0],r[1],Math.cos(a)*r[0]*dz)}q.computeVertexNormals();return M(q,col,body)};
 const prof=y=>{const p=[[0,w*1.02],[.2,w*1.03],[.5,c],[.68,c*1.035],[.88,c*.8]];for(let i=1;i<p.length;i++)if(y<=p[i][0]){const s=(y-p[i-1][0])/(p[i][0]-p[i-1][0]);return mix(p[i-1][1],p[i][1],s*s*(3-2*s))}return p[4][1]};
 cloth(-.68,.68,v=>{const y=mix(.86,.06,v);return[prof(y)*1.04+.01,t*y]},L.c);for(const k of[-.68,.68])cloth(k-.07,k+.07,v=>{const y=mix(.86,.06,v);return[prof(y)*1.055+.016,t*y]},'gold',1);
 const drop=leg*(slim?.5:.64),skirt=(a0,a1,d,col)=>cloth(a0,a1,v=>[w*(1.09+v*.34)+.012,t*.05-v*d],col,6,3);skirt(-.62,.62,drop,L.c);skirt(Math.PI-.75,Math.PI+.75,drop,L.c);skirt(.75,2.25,drop*.62,L.d);skirt(-2.25,-.75,drop*.62,L.d);cloth(-.62,.62,v=>[w*(1.09+(.86+v*.14)*.34)+.02,t*.05-drop*(.86+v*.14)],'gold',6,1);
 M(loop(w*1.06,w*.14),'leatherD',body,0,t*.07,0,HP,0,0,1,dz,1.35);M(new T3.CylinderGeometry(w*.29,w*.29,.05,12),'gold',body,0,t*.07,w*dz*1.2,HP);M(ball(w*.14,8),'gem',body,0,t*.07,w*dz*1.2+.03,0,0,0,1,1,.6);
 M(cut(rays(c*.38,c*.21,10),.012,.008),'gold',body,0,t*.52,c*dz*1.05+.014,-.1);M(ball(c*.15,8),'white',body,0,t*.52,c*dz*1.05+.026,0,0,0,1,1,.45);M(loop(c*.5,c*.13),L.scarf||'gold',body,0,t*.93,0,HP,0,0,1,.9,L.scarf?1.8:1);
 if(L.scarf)for(const k of[-1,1])M(lock([[k*.05,t*.93,-c*.4],[k*.1,t*.95,-c*.95],[k*.16,t*(1.02+k*.08),-c*1.7]],.09,1,.4),L.scarf,body);
 if(L.cape){const q=new T3.PlaneGeometry(1,1,12,8),A=q.attributes.position,Ln=t+leg*.74;for(let i=0;i<A.count;i++){const u=A.getX(i),v=.5-A.getY(i);A.setXYZ(i,u*mix(c*1.4,c*2.5,v**.8),t*.9-v*Ln,-c*dz*(.78+.32*Math.cos(u*Math.PI))-v*.3*Ln-Math.cos(u*TAU*2.5)*.045*v)}q.computeVertexNormals();M(q,L.cape,body)}
 // arms are modelled bent, ready to fight; the game swings them from the shoulder
 const arms=[-1,1].map(k=>{const a=J(null,0,0,0),h=arm/2,P=pad;M(pill(ar*1.05,h*.72),L.d,a,0,-h*.5);
  M(new T3.SphereGeometry(P,16,9,0,TAU,0,Math.PI*.56),slim?'leather':'steel',a,k*P*.12,P*-.05,0,0,0,k*-.42,1.05,.95,1.08);M(loop(P,P*.1),'gold',a,k*P*.05,-P*.2,0,HP,k*.42,0,1.05,1.08,1);
  const e=J(a,0,-h,0);e.rotation.set(-1.15,k>0?-.35:0,0);const st=slim?'leather':'steel';M(ball(ar*1.2,10),st,e);M(spin([[0,0],[ar*.95,-.01],[ar*1.3,-h*.22],[ar*1.12,-h*.62],[ar*1.4,-h*.86],[0,-h*.88]],14,8),st,e);M(loop(ar*1.36,ar*.17,14),'gold',e,0,-h*.85,0,HP);
  const hd=J(e,0,-h*.9-H*.75,0);M(ball(H*.86,12),'leather',hd,0,0,0,0,0,0,.82,.95,.9);for(let i=0;i<4;i++)M(pill(H*.23,H*.42),'leather',hd,-k*H*.18,H*(.5-i*.36),H*.62,0,0,HP);M(pill(H*.25,H*.42),'leather',hd,-k*H*.55,H*.42,H*.42,.5,0,k*.5);
  if(kind!=='bow'&&kind!=='bomb'&&kind!=='lob'&&(k<0||(slim&&kind!=='bow'))){const s=J(hd,0,0,H*.34),S=slim?.42:boss?1:.8,b=S*(slim?.1:.09);s.rotation.set(HP-.1,0,-k*(boss?.5:.62));M(cut(q=>{q.moveTo(-b,0);q.lineTo(-b*1.12,S*.72);q.lineTo(0,S);q.lineTo(b*1.12,S*.72);q.lineTo(b,0)},.008,b*.32,2),'steel',s,0,H*1.1);M(pill(H*.24,H*1.5),'leatherD',s);M(lock([[-S*.2,H*1.28,0],[0,H*.98,0],[S*.2,H*1.28,0]],H*.36,.9,.45),'gold',s);M(ball(H*.34,8),'gold',s,0,-H*1.15);M(ball(H*.2,8),'gem',s,0,H*1.02,H*.28)}
  a.scale.setScalar(1);return a});
 // head
 const r=hr,head=J(body,0,t+r*.8,.02),shape=p=>{const d=Math.max(0,-p.y);p.x*=1-.2*d*d+.05*d;p.y*=1.03;p.z*=.94-.02*d;if(p.y<-.45)p.z+=(-.45-p.y)*.24*Math.max(0,p.z);return p},bend=(q,k)=>{const A=q.attributes.position,o=V3();for(let i=0;i<A.count;i++){o.fromBufferAttribute(A,i);const l=o.length();shape(o.divideScalar(l)).multiplyScalar(k*l);A.setXYZ(i,o.x,o.y,o.z)}q.computeVertexNormals();return q};
 M(bend(ball(1,26),r),L.skin,head);const face=bend(new T3.SphereGeometry(1,20,20,HP-1,2,Math.PI*.24,Math.PI*.6),r*1.014);face.translate(0,t+r*.8,.02);
 M(ball(r*.135,10),L.skin,head,0,-r*.17,r*.96,0,0,0,1,.92,.8);for(const k of[-1,1])M(ball(r*.2,8),L.skin,head,k*r*.98,-r*.12,0,0,0,k*.2,.45,1,.75);
 const h2=new T3.Color(L.hair).lerp(new T3.Color('#fff'),.14).getStyle(),dome=Math.PI*.36,br=Math.sin(dome)*r*1.13,by=Math.cos(dome)*r*1.13*1.03;
 if(L.helm){M(bend(new T3.SphereGeometry(1,24,9,0,TAU,0,dome),r*1.13),'steel',head,0,r*.03,-r*.02);M(bend(new T3.SphereGeometry(1,20,7,Math.PI*.86,Math.PI*1.28,dome*.97,Math.PI*.27),r*1.13),'steel',head,0,r*.03,-r*.02);M(loop(br,r*.085,28),'gold',head,0,by+r*.02,-r*.02,HP,0,0,1,.95,1.5);
  M(lock([[0,by-r*.02,r*1.02],[0,r*.82,r*.98],[0,r*1.2,r*.35],[0,r*1.12,-r*.5],[0,r*.5,-r*1.12]],r*.12,1,.5,10),'gold',head);M(ball(r*.14,8),'gem',head,0,by+r*.03,r*1.05,0,0,0,1,1,.5);
  if(L.helm==='wing'){for(let i=0;i<6;i++){const a=i/5,q=i%2?1:-1;M(lock([[0,r*(1.12-a*.18),r*(.3-a*.75)],[q*r*.07,r*(1.62-a*.12),r*(.1-a*.95)],[q*r*.12,r*(1.5-a*.62),r*(-.42-a*1.05)]],r*.2,.9),L.plume,head)}
   for(const k of[-1,1]){const q=J(head,k*r*1.1,by-r*.02,r*.02),s=r*(boss?1.15:.9);q.rotation.set(-.25,k*.55,k*-.12);for(let i=0;i<4;i++)M(lock([[0,0,0],[k*s*(.3+i*.05),s*(.32-i*.12),-s*.06],[k*s*(.62-i*.06),s*(1.02-i*.27),-s*.14]],s*.17,.4),boss?'gold':'white',q,0,-i*s*.1);M(ball(s*.2,10),'gold',q,0,-s*.05,s*.06,0,0,0,1,1,.7)}}
  else M(lock([[0,r*1.1,0],[0,r*1.75,-r*.05],[r*.1,r*1.9,-r*.55],[r*.15,r*1.5,-r*.95]],r*.24,.9,.08,9),L.plume,head);
  if(L.crown)for(let i=0;i<9;i++){const a=i*TAU/9+HP;M(new T3.ConeGeometry(r*.13,r*.42,5),'gold',head,Math.cos(a)*br,by+r*.2,Math.sin(a)*br*.95-r*.02)}
 }else{ // bare head with swept hair and a headband
  M(bend(new T3.SphereGeometry(1,22,9,0,TAU,0,Math.PI*.42),r*1.1),L.hair,head,0,r*.02,-r*.05,-.22);M(bend(new T3.SphereGeometry(1,18,9,Math.PI*.98,Math.PI*1.04,0,Math.PI*.66),r*1.11),L.hair,head,0,0,-r*.03);M(loop(r*1.08,r*.075,26),L.scarf,head,0,r*.46,0,HP-.1,0,0,.97,1,2);
  for(let i=0;i<9;i++){const a=(i-4)/4;M(lock([[a*r*.55,r*(1.0-Math.abs(a)*.25),r*.35],[a*r*.95,r*(1.13-Math.abs(a)*.38),-r*.35],[a*r*1.15,r*(1.12-Math.abs(a)*.5+(i%2)*.14),-r*(1.1+(i%2)*.25)]],r*.24,.8),i%2?h2:L.hair,head)}if(L.lash)M(lock([[0,r*.5,-r*.95],[r*.12,r*.55,-r*1.75],[r*.3,-r*.35,-r*2]],r*.36,1),L.hair,head)}
 [[-.76,-.1,.42],[-.56,-.16,.36],[-.36,-.14,.3],[-.15,-.16,.24],[.06,.2,.27],[.27,.2,.32],[.48,.17,.37],[.7,.1,.42]].forEach(([x,d,l],i)=>M(lock([[x*r*.92,by+r*.02,r*.96*Math.cos(x)],[(x+d*.45)*r,by-r*l*.55,r*1.06*Math.cos(x*.98)],[(x+d)*r*1.02,by-r*l,r*1.03*Math.cos((x+d)*.95)]],r*.15,.45,.03),i%2?h2:L.hair,head));
 for(const k of[-1,1])for(const[z,l]of[[.42,.62],[.2,.8]])M(lock([[k*r*.93,by+r*.04,r*z],[k*r*1.03,by-r*l*.5,r*(z+.06)],[k*r*.93,by-r*l,r*(z+.12)]],r*.17,.6,.03),z>.3?h2:L.hair,head);
 if(L.beard){for(let i=0;i<9;i++){const a=(i-4)/4;M(lock([[a*r*.78,-r*(.42-.06*Math.abs(a)),r*.9*Math.cos(a*.9)],[a*r*.7,-r*(.95-.22*Math.abs(a)),r*(1.08-.35*Math.abs(a))],[a*r*.28,-r*(1.62-.5*Math.abs(a)),r*(1.0-.2*Math.abs(a))]],r*.27,.8,.05),i%2?h2:L.hair,head)}for(const k of[-1,1])M(lock([[0,-r*.3,r*1.08],[k*r*.32,-r*.34,r*1.08],[k*r*.68,-r*.2,r*.9]],r*.16,.8,.05),h2,head)}
 // shield
 let shield=null;if(KIND[kind].sh){const R=boss?.58:.5;shield=J(null,0,0,0);M(spin([[0,.2*R],[R*.4,.18*R],[R*.8,.09*R],[R*.95,0]],24,6),boss?L.c:L.c,shield,0,0,0,HP);M(loop(R*.95,R*.095,28),'gold',shield);M(cut(rays(R*.58,R*.33,10),.012,.012),'gold',shield,0,0,R*.2);M(ball(R*.24,10),boss?'gem':'white',shield,0,0,R*.22,0,0,0,1,1,.5);for(let i=0;i<10;i++){const a=i*TAU/10+.31;M(ball(R*.055,6),'steel',shield,Math.cos(a)*R*.95,Math.sin(a)*R*.95,R*.08)}}
 const K=KSIZE,z=o=>{o.scale.setScalar(K);const p=new T3.Object3D();p.add(o);return bake(p)};face.scale(K,K,K);
 return{body:z(body),leg:legs.map(z),arm:arms.map(z),shield:shield&&z(shield),face,mat:new T3.MeshStandardMaterial({map:faceT(L),transparent:true,depthWrite:false,roughness:.5}),hip:hip*K,hipw:hipw*K,sh:sh*K,shy:t*.86*K,top:hr}}
const cache={};
const parts=e=>{const L=LOOK[e.k],i=Math.floor(e.ph*7)%L.length;return cache[e.k+i]??=knight(L[i],e.k)};
// build every look up front, so nothing stutters mid-battle
for(const k in LOOK)LOOK[k].forEach((L,i)=>cache[k+i]=knight(L,k));
/* village pieces along the track, each joined into one mesh and drawn many times */
const WOOD='#a9682f',WOODD='#7c481f',WOODL='#cd8f4d',STONE=['#b9b4a6','#cbc6b7','#a39e92'],TILE_R='#ee7a2b',TILE_D='#c9571c',PI2=Math.PI/2;
const log=(x,y,z,r,h,rx=0,rz=0,c=WOOD)=>[[tube(r*.94,r,h,9),c,x,y,z,rx,0,rz]];
const roof=(w,h,d,y,o=.28)=>{const L=[[cut(s=>{s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h)},d,.03),'#f0dcb0',0,y,0]],a=Math.atan2(h,w/2),len=Math.hypot(h,w/2)+o;for(const k of[-1,1])for(let i=0;i<4;i++){const t=(i+.5)/4;for(let j=0;j<5;j++)L.push([slab(len/4+.1,.13,(d+.5)/5-.03,.03),(i+j)%3?TILE_R:TILE_D,k*(w/2+o*.7)*(1-t),y-o*.5+(h+o*.6)*t+.1,(j-2)*(d+.5)/5,0,0,-k*(a-.12)])}L.push([slab(.26,.2,d+.6,.06),TILE_D,0,y+h+.12,0]);return L};
const palis=crowd(join([-1.5,-.9,-.3,.3,.9,1.5].flatMap((z,i)=>[...log(0,.95+(i%3)*.09,z,.31,1.9,0,0,i%2?WOOD:'#b8763a'),[new T3.ConeGeometry(.3,.5,9),WOODL,0,2.140+(i%3)*.09,z]]).concat([[slab(.16,.2,3.5,.03),WOODD,.3,.7,0],[slab(.16,.2,3.5,.03),WOODD,.3,1.4,0],[slab(.16,.2,3.5,.03),WOODD,-.3,1.4,0],[slab(.16,.2,3.5,.03),WOODD,-.3,.7,0]])),toy,80,true);
const huts=crowd(join([[slab(3.5,.5,3.1,.1),STONE[2],0,.25,0],[slab(3,2,2.700,.05),'#f6e3b8',0,1.4,0],...[-1.45,1.45].flatMap(x=>[-1.3,1.3].map(z=>[slab(.28,2.1,.28,.05),WOODD,x,1.45,z])),[slab(3.1,.22,.2,.04),WOODD,0,2.35,1.36],[slab(1,1.5,.16,.05),WOOD,-.55,1.2,1.4],[tube(.5,.5,.16,16),WOOD,-.55,1.95,1.4,PI2],[ball(.07,8),GOLD,-.22,1.2,1.52],[slab(.8,.7,.14,.04),WOODD,.8,1.55,1.4],[slab(.6,.5,.14,.02),'#ffe07a',.8,1.55,1.44],[slab(.6,1.5,.6,.05),STONE[0],1,3.5,-.6],[slab(.75,.2,.75,.05),STONE[2],1,4.25,-.6],...roof(3.2,1.65,2.900,2.4)]),toy,14,true);
const towers=crowd(join([...[-1,1].flatMap(x=>[-1,1].flatMap(z=>log(x*1.02,2.200,z*1.02,.2,4.5,-z*.09,x*.09))),...[[0,1.1,.1],[0,-1.1,-.1]].flatMap(([x,z,q])=>[[slab(.18,2.6,.14,.03),WOODD,x,1.7,z,0,0,.75],[slab(.18,2.6,.14,.03),WOODD,x,1.7,z+q*.6,0,0,-.75]]),[slab(2.9,.26,2.9,.05),WOODL,0,4.4,0],...[-1.35,1.35].flatMap(p=>[[slab(2.9,.75,.16,.04),WOOD,0,4.95,p],[slab(.16,.75,2.9,.04),WOOD,p,4.95,0]]),...[-1.2,1.2].flatMap(x=>[-1.2,1.2].flatMap(z=>log(x,5.6,z,.1,2.4,0,0,WOODD))),[new T3.ConeGeometry(2.3,1.7,4),TILE_R,0,7.4,0,0,Math.PI/4],[new T3.ConeGeometry(2.42,.5,4),TILE_D,0,6.72,0,0,Math.PI/4],[tube(.05,.05,1.3,6),WOODD,0,8.7,0],[slab(.95,.55,.05,.02),'#e0382c',.5,9,0],[slab(1,1.5,.06,.02),'#e0382c',0,4.1,1.47],[cut(rays(.32,.17,8),.02,.01),GOLD,0,4.25,1.53]]),toy,12,true);
const guns=crowd(join([[tube(1.5,1.65,.35,18),STONE[1],0,.17,0],[tube(1.25,1.35,.3,18),WOOD,0,.48,0],[loop(1.3,.07,22),'#565d6e',0,.5,0,PI2],...[-.55,.55].flatMap(x=>[[slab(.2,.8,1.5,.06),WOODD,x,.95,0],[tube(.42,.42,.16,14),WOOD,x*1.35,.95,.1,0,0,PI2],[tube(.14,.14,.24,10),GOLD,x*1.35,.95,.1,0,0,PI2]]),[tube(.36,.5,2,16),'#4a5163',0,1.45,.45,PI2-.3],[loop(.38,.1,16),'#5f687e',0,1.74,1.38,-.3],[ball(.5,14),'#4a5163',0,1.15,-.5],[loop(.46,.06,16),GOLD,0,1.4,.3,-.3],...[[1.7,.24,.7],[2.1,.24,.4],[1.75,.24,.2],[1.85,.58,.45]].map(q=>[ball(.25,10),'#3d4354',...q])]),toy,12,true);
const vaults=crowd(join([[tube(1.5,1.4,1.5,16),WOOD,0,.8,0],...Array.from({length:12},(_,i)=>[slab(.1,1.55,.1,.02),WOODD,Math.cos(i*TAU/12)*1.5,.8,Math.sin(i*TAU/12)*1.5,0,-i*TAU/12]),[loop(1.53,.1,24),'#6a7288',0,.35,0,PI2],[loop(1.57,.12,24),'#6a7288',0,1.4,0,PI2],[ball(1.4,18),'#f2a81d',0,1.35,0,0,0,0,1,.55,1],...Array.from({length:34},(_,i)=>{const a=i*2.4,q=Math.sqrt(i/34)*1.25;return[tube(.2,.2,.07,10),i%3?GOLD:'#ffe27a',Math.cos(a)*q,1.4+.74*Math.sqrt(Math.max(0,1-(q/1.4)**2)),Math.sin(a)*q,Math.sin(i)*.6,0,Math.cos(i*2)*.6]}),...[[1.9,.05,.5],[1.7,.05,1.1],[-1.8,.05,.8]].map(q=>[tube(.2,.2,.08,10),GOLD,...q])]),shiny,12,true);
const tents=crowd(join([...Array.from({length:10},(_,i)=>{const a0=i*TAU/10;return[new T3.CylinderGeometry(.12,1.7,2.7,3,1,false,a0,TAU/10),i%2?'#f5e6c4':'#d8402f',0,1.35,0]}),[tube(.05,.05,1,6),WOODD,0,3,0],[slab(.7,.4,.04,.015),GOLD,.36,3.25,0],[new T3.ConeGeometry(.5,1.4,3),'#5a2a1c',0,.7,1.12,-.42],...Array.from({length:7},(_,i)=>[ball(.17,7),STONE[i%3],Math.cos(i*TAU/7)*.5+.3,.1,Math.sin(i*TAU/7)*.5+2.6]),...log(.3,.2,2.6,.09,.8,PI2,.5,WOODD),...log(.3,.26,2.6,.09,.8,PI2,-.7,WOODD),[new T3.ConeGeometry(.24,.7,7),'#ff9a1f',.3,.55,2.6],[new T3.ConeGeometry(.13,.45,7),'#ffe45c',.3,.5,2.68]]),toy,12,true);
const crates=crowd(join([[slab(.9,.9,.9,.05),WOODL,0,.45,0],...[-1,1].flatMap(x=>[[slab(.14,.96,.98,.03),WOODD,x*.4,.46,0],[slab(.98,.14,.98,.03),WOODD,0,.46+x*.38,0]]),[slab(.7,.7,.7,.05),WOOD,.75,.35,.35,0,.5],[slab(.14,.74,.76,.03),WOODD,.75,.36,.35,0,.5]]),toy,30,true);
const logs=crowd(join([[-.36,.27],[.36,.27],[0,.86]].flatMap(([x,y])=>[[tube(.31,.31,2.1,11),WOODD,x,y,0,PI2],[tube(.27,.27,2.14,11),'#e2b071',x,y,0,PI2],[tube(.15,.15,2.16,9),'#c98f50',x,y,0,PI2]])),toy,30,true);
const stumps=crowd(join([[tube(.42,.58,.6,10),WOODD,0,.3,0],[tube(.38,.38,.04,12),'#e2b071',0,.62,0],[tube(.2,.2,.05,10),'#c98f50',0,.63,0],...log(.25,1.05,0,.05,1.1,0,-.5,WOODL),[slab(.42,.26,.07,.02),'#aeb7c9',.02,.75,0,0,0,-.5]]),toy,30,true);
const castle=mesh((()=>{const L=[],G=STONE,crown=(x,z,r,y,n,w=.7)=>{for(let i=0;i<n;i++){const a=i*TAU/n;L.push([slab(w,.95,.5,.08),G[i%2],x+Math.cos(a)*r,y,z+Math.sin(a)*r,0,PI2-a])}},
 stones=(x,z,r0,r1,h,n)=>{for(let i=0;i<n;i++){const t=(i+.5)/n,a=i*2.4;if(Math.sin(a)<-.3)continue;const r=mix(r0,r1,t)+.02;L.push([slab(.95,.5,.22,.07),G[(i*7)%3],x+Math.cos(a)*r,h*t,z+Math.sin(a)*r,0,PI2-a])}};
 L.push([slab(20,6.500,2.600,.12),G[0],0,3.250,0]);for(let r=0;r<7;r++)for(let i=0;i<13;i++)if((r*5+i*3)%4)L.push([slab(1.300,.7,.2,.07),G[(r*3+i)%3],(i-6)*1.520+(r%2?.7:0),.5+r*.88,1.32]);for(let i=-7;i<8;i++)L.push([slab(.9,1.050,1.200,.1),G[Math.abs(i)%2],i*1.330,7,.7]);
 for(const[x,z,r,h]of[[-10.500,.4,2.500,9.500],[10.500,.4,2.500,9.500],[-3.900,.9,1.700,8.600],[3.900,.9,1.700,8.600]]){L.push([tube(r,r*1.16,h,18),G[0],x,h/2,z],[tube(r*1.3,r*1.02,.9,18),G[1],x,h+.3,z],[loop(r*1.31,.13,22),WOODD,x,h+.3,z,PI2]);stones(x,z,r*1.16,r,h,24);crown(x,z,r*1.18,h+1.1,10);L.push([tube(r*.86,r*.9,1.900,14),'#f6e3b8',x,h+1.500,z],[new T3.ConeGeometry(r*1.32,r*1.75,16),TILE_R,x,h+2.4+r*.87,z],[new T3.ConeGeometry(r*1.42,r*.45,16),TILE_D,x,h+2.4+r*.2,z],[ball(.26,8),GOLD,x,h+2.500+r*1.75,z],[tube(.06,.06,1.800,6),WOODD,x,h+3.300+r*1.75,z],[slab(1.500,.85,.08,.02),'#e0382c',x+.8,h+3.800+r*1.75,z]);L.push([slab(.5,1.200,.3,.06),'#3b3344',x,h*.62,z+r*1.07])}
 // the keep
 L.push([slab(8,13,6,.15),G[1],0,6.500,-4.500],[slab(8.800,.8,6.800,.12),WOODD,0,13,-4.500],[slab(7.200,2.600,5.400,.08),'#f6e3b8',0,14.500,-4.500]);for(let i=0;i<30;i++)L.push([slab(1.200,.62,.2,.07),G[(i*5)%3],-3.200+(i%5)*1.600+(Math.floor(i/5)%2?.3:-.2),7.600+Math.floor(i/5)*.9,-1.45]);
 for(const x of[-3.500,-1.200,1.200,3.500])L.push([slab(.35,2.700,.3,.05),WOODD,x,14.500,-1.75]);for(const x of[-2.35,0,2.35])L.push([slab(1,1.300,.2,.05),WOODD,x,14.500,-1.76],[slab(.7,1,.2,.03),'#ffe07a',x,14.500,-1.7]);
 for(let i=0;i<5;i++)L.push([new T3.CylinderGeometry(5.900-i*1.150,6.700-i*1.150,1.150,4),i%2?TILE_D:TILE_R,0,16.200+i*1.080,-4.500,0,Math.PI/4,0,1,1,.82]);L.push([ball(.55,12),GOLD,0,21.900,-4.500],[tube(.08,.08,3,6),WOODD,0,23,-4.500],[slab(2.400,1.300,.1,.02),'#e0382c',1.250,23.800,-4.500]);
 // gate and banners
 L.push([slab(4.700,5.300,.7,.12),G[2],0,2.650,1.500],[slab(3.300,3.300,.5,.06),WOOD,0,1.650,1.850],[tube(1.650,1.650,.5,22),WOOD,0,3.300,1.850,PI2]);for(let i=-2;i<3;i++)L.push([slab(.1,4.300,.12,.02),WOODD,i*.62,2.300,2.12]);for(const y of[1,2.900])L.push([slab(3.350,.28,.14,.03),'#565d6e',0,y,2.17]);L.push([loop(.3,.07,12),GOLD,.5,2,2.3],[loop(.3,.07,12),GOLD,-.5,2,2.3]);
 for(const x of[-7.200,7.200])L.push([slab(1.700,3.600,.1,.03),'#e0382c',x,4.100,1.550],[slab(1.900,.2,.2,.04),GOLD,x,5.950,1.6],[cut(rays(.6,.33,10),.03,.02),GOLD,x,4.300,1.68]);return join(L)})(),toy,false);scene.add(castle);
const HEARTS=s=>{s.moveTo(0,-.62);s.bezierCurveTo(-.95,.02,-.8,.72,-.38,.72);s.bezierCurveTo(-.14,.72,0,.55,0,.4);s.bezierCurveTo(0,.55,.14,.72,.38,.72);s.bezierCurveTo(.8,.72,.95,.02,0,-.62)};
const PROP={ball:()=>join([[ball(.5,16),'#343a4d',0,0,0],[tube(.16,.18,.16,10),'#8d98b8',0,.5,0],[tube(.035,.035,.26,6),'#f1e2c4',.03,.66,0,0,0,-.35],[ball(.12,8),'#ffb02e',.09,.82,0],[loop(.5,.05,18),'#e8402f',0,0,0,PI2]]),
 heart:()=>{const q=plate(HEARTS,.22,.1);q.translate(0,0,-.11);return join([[q,'#f0342f',0,0,0],[ball(.11,8),'#ffd0cc',-.36,.42,.2]])},
 gift:()=>join([[ball(.95,18),'#e8402f',0,3.5,0,0,0,0,1,1.12,1],...[0,1,2].map(i=>[loop(.965,.05,26),'#ffd23f',0,3.5,0,0,i*Math.PI/3,0,1,1.12,1]),[new T3.ConeGeometry(.2,.28,10),'#ffd23f',0,2.4,0],...[-1,1].flatMap(x=>[-1,1].map(z=>[tube(.02,.02,1,5),'#f5e6c4',x*.22,1.85,z*.22,-z*.35,0,x*.35])),[slab(1.05,.95,1.05,.06),WOODL,0,.95,0],...[-1,1].flatMap(x=>[[slab(.15,1.02,1.12,.03),WOODD,x*.45,.95,0],[slab(1.12,.15,1.12,.03),WOODD,0,.95+x*.41,0]])]),
 keg:()=>join([[new T3.LatheGeometry([[0,0],[.44,0],[.56,.35],[.6,.62],[.56,.9],[.44,1.25],[0,1.25]].map(p=>new T3.Vector2(...p)),20),'#e8402f',0,0,0],[ringG(.575,.045),INK,0,.33,0,Math.PI/2],[ringG(.575,.045),INK,0,.93,0,Math.PI/2],[plate(s=>{s.moveTo(.1,.26);s.lineTo(-.16,-.03);s.lineTo(-.01,-.03);s.lineTo(-.09,-.27);s.lineTo(.18,.07);s.lineTo(.03,.07);s.lineTo(.1,.26)},.04,.012),'#ffd23f',0,.63,.58],[tube(.03,.03,.3,6),'#f1e2c4',.04,1.37,0,0,0,-.3],[ball(.085,8),'#ffe27a',.09,1.53,0]]),
 fence:()=>join([-2,-1,0,1,2].flatMap(i=>[[slab(.42,1.2,.14,.03),i%2?'#b9743a':'#d08a4a',i*.52,.6,0,0,0,i*.012],[new T3.ConeGeometry(.29,.32,4),i%2?'#b9743a':'#d08a4a',i*.52,1.34,0,0,Math.PI/4,0,1,1,.35]]).concat([[slab(2.7,.2,.12,.03),'#87502a',0,.92,.12],[slab(2.7,.2,.12,.03),'#87502a',0,.4,.12]],[-2,-1,0,1,2].flatMap(i=>[[ball(.045,6),'#5b6280',i*.52,.92,.19],[ball(.045,6),'#5b6280',i*.52,.4,.19]]))),
 wall:()=>{const L=[[slab(2.8,1.75,.55,.05),'#8b8578',0,.88,0]],C=['#b9b4a6','#cbc6b7','#a39e92'];for(let r=0;r<4;r++)for(let i=0;i<4;i++){const x=-1.12+i*.75+(r%2?-.0:0),w=r%2&&(i===0||i===3)?.5:.7;L.push([slab(w,.4,.72,.05),C[(r*2+i)%3],r%2?[-1.24,-.42,.42,1.24][i]:x,.22+r*.44,0])}for(let i=-1;i<2;i++)L.push([slab(.62,.36,.74,.06),C[i+1],i*1.12,1.95,0]);return join(L)}};
// upgrade pictures shown on the crates
const ICON={};for(const k in UPS){const m=ICON[k]=new T3.SpriteMaterial({transparent:true,fog:false,opacity:0}),i=new Image();i.onload=()=>{const t=paint(192,192,(c,w)=>c.drawImage(i,0,0,w,w));m.map=t;m.opacity=1;m.needsUpdate=true};
 i.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="-14 -14 84 84"><circle cx="28" cy="28" r="39" fill="#fff" stroke="${INK}" stroke-width="4"/><g fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${UPS[k][3]}</g></svg>`)}
const dolls=new Map();
function doll(e){const G=new T3.Group();scene.add(G);dolls.set(e,G);
 if(e.K.obj){cache[e.k]??=PROP[e.k]();const m=mesh(cache[e.k],/keg|ball|heart/.test(e.k)?shiny:toy);G.add(m);G.m=m;if(e.up){const i=new T3.Sprite(ICON[e.up]);i.scale.setScalar(1.5);i.position.set(0,1,.75);G.add(i)}return G}
 const p=parts(e),b=new T3.Group();G.add(b);b.position.y=p.hip;b.add(mesh(p.body,armor));const f=new T3.Mesh(p.face,p.mat);f.renderOrder=1;b.add(f);G.b=b;G.hip=p.hip;
 G.legs=p.leg.map((q,i)=>{const m=mesh(q,armor);m.position.set((i?1:-1)*p.hipw,p.hip,0);m.rotation.z=i?.09:-.09;G.add(m);return m});
 G.arms=p.arm.map((q,i)=>{const m=mesh(q,armor,false);m.position.set((i?1:-1)*p.sh,p.shy,0);m.rotation.z=(i?1:-1)*.36;b.add(m);return m});
 if(p.shield){const m=mesh(p.shield,armor),B=e.K.big;m.position.set(.03,B?.06:.05,B?.44:.4);b.add(m);G.sh=m;const c=mesh(join([[.02,.17,-.5],[-.03,.06,.55],[.03,-.05,-.6],[-.02,-.15,.4],[.1,.03,1.1],[-.11,-.02,-1.2]].map(([x,y,a])=>[slab(.026,.14,.03,.004),INK,x,y,.06,0,0,a])),toy,false);m.add(c);G.crack=c}
 if(e.k==='lob'){const m=mesh(cache.ball??=PROP.ball(),shiny);m.scale.setScalar(.36);m.position.set(0,.6,-.02);b.add(m);G.bomb=m}
 if(e.k==='bomb'){const m=mesh(cache.keg??=PROP.keg(),shiny);m.scale.setScalar(.42);m.position.set(0,.56,-.02);b.add(m)}
 if(e.k==='bow'){const m=mesh(cache.longbow??=join([[new T3.TorusGeometry(.27,.02,6,16,Math.PI),'#8a4a1e',0,0,0,0,-PI2,-PI2],[tube(.005,.005,.54,4),'#fffdf5',0,0,0],[arrowG,'#fff',0,0,.34,0,Math.PI,0,.3]]),shiny);m.position.set(-.13,.16,.3);b.add(m)}
 return G}
function pace(e,G){G.position.set(e.x,0,-e.z);const q=Math.min(1,e.age*3);G.scale.setScalar(q*(e.K.obj?1:e.K.h/1.08));
 if(e.k==='ball'){G.position.y=.5+(e.y||0);G.m.rotation.x=e.age*7}if(e.k==='heart'){G.position.y=.85+Math.sin(bob*3+e.ph)*.12;G.m.rotation.y=Math.sin(bob*1.6+e.ph)*.7}if(e.k==='gift'){G.position.y=.15+Math.sin(bob*2+e.ph)*.12+9*(1-Math.min(1,e.age/1.1))**2;G.rotation.z=Math.sin(bob*1.7+e.ph)*.05}
 if(e.K.obj)return;if(G.bomb)G.bomb.visible=e.load>.9;const moving=vel(e)&&mode!=='won'&&mode!=='lost',w=moving?Math.sin(bob*(e.k==='run'?16:9)+e.ph):0,h=e.stun>0?1:0;
 G.rotation.y=clamp(-e.x*.05,-.4,.4);G.legs[0].rotation.x=w*.7;G.legs[1].rotation.x=-w*.7;
 if(G.sh){G.sh.visible=!e.bare;G.crack.visible=e.guard<(e.K.big?3:2)}G.b.position.y=G.hip+Math.abs(w)*.03;G.b.rotation.set(e.k==='run'?.16:h*-.22,0,w*.05+h*Math.sin(bob*40)*.08);
 G.arms[0].rotation.x=-.3-w*.45;G.arms[1].rotation.x=e.K.sh&&!e.bare?-.45:-.2+w*.5;if(e.k==='bomb'||(e.k==='lob'&&e.load>.9))G.arms[0].rotation.x=G.arms[1].rotation.x=-1.9+w*.1;if(e.k==='bow')G.arms[0].rotation.x=G.arms[1].rotation.x=-.55}

/* the cart, the bow and the arrow: everything points straight down the track */
const rig=new T3.Group();scene.add(rig);
rig.add(mesh(join([[slab(2,.22,2.2,.05),'#8a5129',0,.62,.35],...[-.75,-.25,.25,.75].map((x,i)=>[slab(.47,.08,2.2,.03),i%2?'#c98449':'#b8743b',x,.76,.35]),[slab(2.1,.3,.14,.04),'#d9402f',0,.72,1.46],[slab(2.1,.3,.14,.04),'#d9402f',0,.72,-.76],
 ...[-.75,.75].flatMap(x=>[-.35,1.05].flatMap(z=>[[tube(.33,.33,.12,18),'#3c3358',x*1.42,.5,z,0,0,Math.PI/2],[tube(.17,.17,.17,14),GOLD,x*1.42,.5,z,0,0,Math.PI/2]])),
 [tube(.2,.3,.16,16),'#4d5470',0,.85,.45],[tube(.09,.12,.6,12),'#6b7390',0,1.12,.45]])));
const mount=new T3.Group();mount.position.set(0,1.5,.4);mount.scale.setScalar(1.04);rig.add(mount);
mount.add(mesh(join([[slab(.17,.13,1.15,.04),'#7a4524',0,-.1,.25],[slab(.05,.05,1.1,.02),GOLD,0,-.035,.25],[pill(.1,.12),INK,0,-.02,-.42,0,0,Math.PI/2]])));
const wood=new T3.MeshStandardMaterial({color:'#e0382a',roughness:.35}),limbs=[-1,1].map(()=>{const m=new T3.Mesh(new T3.BufferGeometry(),wood);m.castShadow=true;mount.add(m);return m});
const caps=[-1,1].map(()=>{const m=mesh(join([[ball(.075,12),GOLD,0,0,0]]),shiny);mount.add(m);return m});
const cordM=new T3.MeshStandardMaterial({color:'#fffdf5',roughness:.8}),cords=[0,1].map(()=>{const m=new T3.Mesh(tube(.012,.012,1,6),cordM);mount.add(m);return m});
const steelTip=mesh(join([[new T3.ConeGeometry(.13,.42,4),'#5d6a94',0,0,-1.95,-Math.PI/2]]),shiny),bombTip=mesh(join([[ball(.09,12),'#e8402f',0,0,-1.6],[ringG(.12,.02),GOLD,0,0,-1.6]]),shiny),sight=mesh(join([[ringG(.17,.022),GOLD,0,.34,-.5],[tube(.018,.018,.2,6),GOLD,0,.12,-.5],[ball(.028,8),'#e8402f',0,.34,-.5]]),shiny);mount.add(sight);
const iron=mesh(join([-1,1].flatMap(k=>[[slab(.1,.5,2,.03),'#8d98b8',k*1.03,.86,.35],...[-.4,.35,1.1].map(z=>[ball(.05,8),GOLD,k*1.09,.92,z])])),shiny);rig.add(iron);
const UP=V3(0,1,0),span=(m,a,b)=>{const d=b.clone().sub(a);m.position.copy(a).addScaledVector(d,.5);m.scale.set(1,d.length(),1);m.quaternion.setFromUnitVectors(UP,d.normalize())};
const arrowG=join([[tube(.026,.026,1.75,8),'#c98a4e',0,0,-.9,Math.PI/2],[new T3.ConeGeometry(.085,.3,10),'#f1f4fb',0,0,-1.87,-Math.PI/2],[tube(.045,.045,.07,10),GOLD,0,0,-1.71,Math.PI/2],...[0,1,2].map(i=>{const a=i*TAU/3+Math.PI/2;return[slab(.02,.13,.36,.008),i?'#e8402f':'#fff',Math.cos(a)*.075,Math.sin(a)*.075,-.24,0,0,a-Math.PI/2]})]);
const nocked=mesh(arrowG,shiny);mount.add(nocked);const fireTip=mesh(join([[new T3.ConeGeometry(.12,.45,7),'#ff7a1f',0,.12,-1.75],[new T3.ConeGeometry(.07,.28,7),'#ffe45c',0,.08,-1.62],[new T3.ConeGeometry(.07,.3,7),'#ff9a2f',.08,.08,-1.88],[new T3.ConeGeometry(.07,.3,7),'#ff9a2f',-.08,.08,-1.9]]),new T3.MeshBasicMaterial({vertexColors:true}),false),iceTip=mesh(join([[new T3.OctahedronGeometry(1,0),'#9be8ff',0,0,-1.95,0,0,0,.12,.12,.34],[new T3.OctahedronGeometry(1,0),'#d8f8ff',.1,.05,-1.72,.4,.4,0,.06,.06,.18],[new T3.OctahedronGeometry(1,0),'#d8f8ff',-.1,.05,-1.72,.4,-.4,0,.06,.06,.18]]),new T3.MeshStandardMaterial({vertexColors:true,roughness:.1,emissive:'#4fc3ff',emissiveIntensity:.5,flatShading:true}),false),boltTip=mesh(join([[plate(s=>{s.moveTo(.05,.2);s.lineTo(-.12,-.02);s.lineTo(-.01,-.02);s.lineTo(-.06,-.2);s.lineTo(.12,.05);s.lineTo(.02,.05);s.lineTo(.05,.2)},.02,.01),'#fff04a',0,.2,-1.45]]),new T3.MeshBasicMaterial({vertexColors:true}),false);
nocked.add(steelTip,bombTip,fireTip,iceTip,boltTip);const extra=[-1,1].map(k=>{const m=mesh(arrowG,shiny);m.rotation.y=-k*.13;m.position.x=k*.05;nocked.add(m);return m});
function redress(){bent=-1;steelTip.visible=U.steel>0;bombTip.visible=U.blast>0;bombTip.scale.setScalar(1);sight.visible=U.aim>0;iron.visible=U.cart>0;for(const m of extra)m.visible=U.triple>0;fireTip.visible=U.fire>0;iceTip.visible=U.ice>0;boltTip.visible=U.bolt>0;wood.color.set(U.fire&&U.ice?'#8b3fe0':U.fire?'#ff6a14':U.ice?'#2fa8f0':U.bolt?'#f0b412':'#e0382a')}
let bent=-1,tilt=0;
function drawBow(){
 const j=Math.sin(bob*11)*.012*(cart()?1:0),kick=clamp(cool/.16,0,1);rig.position.y=j;
 mount.rotation.y=-(aim+(plan?bend*S.bend*.3*clamp((plan.d-7)/7,0,1):0));mount.position.z=.4-kick*.16;
 tilt=mix(tilt,plan?Math.atan(plan.lift*4):0,.25);mount.rotation.x=tilt;mount.rotation.order='YXZ';
 if(bent!==pull){bent=pull;const tx=1.12-pull*.2,tz=.1+pull*.36,ny=.12+pull*.85;
  [-1,1].forEach((k,i)=>{limbs[i].geometry.dispose();const c=new T3.CatmullRomCurve3([V3(k*.05,0,-.42),V3(k*.38,.01,-.5+pull*.05),V3(k*.8*(1-pull*.1),.01,-.27+pull*.14),V3(k*(tx-.03),0,tz-.12),V3(k*tx,0,tz)]);
   const t=new T3.TubeGeometry(c,18,.062,8),p=t.attributes.position,q=c.getPoints(18);const sp=c.getSpacedPoints(18);for(let r=0;r<=18;r++)for(let s=0;s<9;s++){const n=r*9+s,f=1.15-.55*r/18,o=sp[r];p.setXYZ(n,o.x+(p.getX(n)-o.x)*f,o.y+(p.getY(n)-o.y)*f,o.z+(p.getZ(n)-o.z)*f)}
   limbs[i].geometry=t;caps[i].position.set(k*tx,0,tz);span(cords[i],V3(k*tx,0,tz),V3(0,.03,ny))});
  nocked.position.set(0,.03,ny)}
 nocked.visible=cool<=0||!!drag}

/* effects */
const smokeM=crowd(ball(1,10),new T3.MeshStandardMaterial({color:'#fff',roughness:1,emissive:'#fff',emissiveIntensity:.25}),90),confM=crowd(new T3.BoxGeometry(1.6,1,.25),new T3.MeshStandardMaterial({roughness:.5,emissive:'#fff',emissiveIntensity:.05}),420),coinM=crowd(new T3.CylinderGeometry(1,1,.25,14).rotateX(Math.PI/2),new T3.MeshStandardMaterial({color:'#ffcb2e',roughness:.25,metalness:.35,emissive:'#a86400',emissiveIntensity:.5}),90,true);
const hatM=crowd(join([[new T3.SphereGeometry(1.25,18,8,0,TAU,0,Math.PI*.45),'#d5dff2',0,-.3,0],[ringG(1.25,.14),GOLD,0,-.12,0,Math.PI/2],[ball(.25,8),'#e4342f',0,1,0]]),shiny,30,true);
const lit=(c,o,extra)=>new T3.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,fog:false,...extra});
const FL=[0,1,2,3,4,5].map(()=>{const G=new T3.Group(),a=new T3.Mesh(ball(1,20),lit('#ffc42e',.5)),b=new T3.Mesh(ball(.72,18),lit('#ff8a1f',.85)),c=new T3.Mesh(ball(.45,14),lit('#fff8d8',1)),d=new T3.Mesh(new T3.RingGeometry(.86,1,40).rotateX(-Math.PI/2),lit('#fff',.9));G.add(a,b,c,d);scene.add(G);return G});
const boomHalo=[0,1,2].map(()=>halo('#ffb347',0,0,-9,0,1)),tailHalo=halo('#ffe27a',0,0,-9,0,1.6);
const trailM=crowd(ball(1,8),new T3.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.8,depthWrite:false}),200),shotsM=crowd(arrowG,shiny,30,true);
const dotMat=lit('#fff',1,{depthTest:false}),dotIn=crowd(ball(1,10),dotMat,30);dotIn.receiveShadow=false;dotIn.renderOrder=11;
const dotOut=crowd(ball(1,10),lit(INK,.85,{depthTest:false}),30);dotOut.receiveShadow=false;dotOut.renderOrder=10;
const flat=(a,b,m,o)=>{const q=new T3.Mesh(new T3.RingGeometry(a,b,48).rotateX(-Math.PI/2),m);q.renderOrder=o;scene.add(q);return q};
const spot=[flat(.74,1.1,lit(INK,.85,{depthTest:false}),10),flat(.8,1.04,dotMat,11),flat(0,.85,lit('#fff',.22,{depthTest:false}),9)];
const wings=[0,1].map(()=>flat(.86,1.04,lit('#fff',.8,{depthTest:false}),10));
const marks=[10,20,30,40,50].map(m=>{const q=new T3.Mesh(new T3.RingGeometry(m-.07,m+.07,60,1,Math.PI/2-.75,1.5).rotateX(-Math.PI/2),lit('#fff',.75));q.position.y=.06;scene.add(q);return q});
const put=(m,c,...a)=>{if(m.count<m.instanceMatrix.count){m.setMatrixAt(m.count,pose(...a));if(c)m.setColorAt(m.count,KC.set(c));m.count++}},KC=new T3.Color();
const done=m=>{m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true};
const hash=n=>{const s=Math.sin(n*127.1)*43758.5;return s-Math.floor(s)};
const flameM=crowd(new T3.ConeGeometry(.5,1,7).translate(0,.5,0),new T3.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.88,depthWrite:false}),420),iceM=crowd(new T3.IcosahedronGeometry(1,0),new T3.MeshStandardMaterial({color:'#8fe3ff',roughness:.08,transparent:true,opacity:.5,emissive:'#3fb4f0',emissiveIntensity:.35,flatShading:true}),24),shardM=crowd(new T3.ConeGeometry(.16,1,5).translate(0,.5,0),new T3.MeshStandardMaterial({color:'#c9f4ff',roughness:.1,emissive:'#4fc3ff',emissiveIntensity:.35,flatShading:true}),120);flameM.receiveShadow=iceM.receiveShadow=false;
const fireHalo=[0,1,2,3].map(()=>halo('#ff8a2a',0,0,-9,0,1));
const tails=()=>{const L=[];if(U.fire)L.push('#ff7a1f','#ffc23f');if(U.ice)L.push('#7fe0ff','#d8f8ff');if(U.bolt)L.push('#fff04a');return L.length?L:['#ffe27a']};
const flakes=crowd(ball(.05,6),new T3.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.9,fog:false}),130);flakes.receiveShadow=false;
const lamps=crowd(join([...log(0,1,0,.09,2,0,0,WOODD),[tube(.24,.14,.3,8),'#4d5470',0,2.05,0],[ringG(.24,.035),GOLD,0,2.2,0,PI2]]),toy,24,true);
const lampHalo=Array.from({length:10},()=>halo('#ffa040',.55,0,0,-9,4));
const stars=new T3.Points(new T3.BufferGeometry().setAttribute('position',new T3.Float32BufferAttribute(Array.from({length:260},(_,i)=>{const a=(Math.random()-.5)*2.6,y=rnd(.12,.75);return[Math.sin(a)*230,y*190,-Math.cos(a)*230]}).flat(),3)),new T3.PointsMaterial({color:'#fff',size:2.2,sizeAttenuation:false,fog:false,transparent:true,opacity:.85}));scene.add(stars);
const moon=new T3.Mesh(ball(7,24),new T3.MeshBasicMaterial({color:'#fdf6da',fog:false}));moon.position.set(-34,46,-185);scene.add(moon);
/* each level has its own place: ground, sky, light, trees and roof colours. Shapes stay the same unless listed. */
const GREENS=['#4c8f28','#5aa32e','#6fb937','#8ccf48','#5fa831','#74bd3a','#2f7a35','#3a8c3c','#4a9f43','#63b64c','#6bab2c','#a4d94f'],SA=['#b9b4a6','#cbc6b7','#a39e92','#a9a598','#c2beb0','#949083'];
const zip=(a,b)=>Object.fromEntries(a.map((k,i)=>[k,b[i%b.length]]));
const bare=()=>join([[tube(.13,.34,2.6,8),'#3a2a2c',0,1.3,0],...[[.5,2.3,.9,-.8],[-.5,2.1,.9,.9],[.25,2.9,.9,-.35],[-.25,3,.8,.4]].map(([x,y,h,q])=>[tube(.04,.11,h*1.5,6),'#3a2a2c',x,y,0,0,0,q]),[tube(.03,.07,.8,5),'#4a3638',.1,2.5,.4,.8]]);
const PLACES=[
 {...START,sky:['#2f86cf','#66b4e6','#b5dff0','#fff0bd'],fog:'#f3ecc0',hemi:['#e8f1ff','#a7b35a',1.55],sun:['#ffe9b5',3],hills:['#a9cfc0','#bcdcc6','#a3cbbb','#bcdcc6','#bcdcc6','#9ccc55','#b2d968','#93c54e']},
 {grass:['#f0cf85','#e8c273'],bits:['#d9ad5c','#fbe2a4','#dcb468','#ffe9b4'],dirt:['#c98d55','#ac7240','#dfa76c','#99623a','#e8b880'],sky:['#1f8fd0','#5cc0e2','#c4e8e0','#ffe3a6'],fog:'#ffe6b4',hemi:['#fff4e0','#d9a860',1.5],sun:['#ffe2a0',3.2],hills:['#e0a070','#eab588','#d99566','#eab588','#eab588','#f0c882','#f5d596','#ecc078'],
  swap:{...zip(GREENS,['#c9a648','#b8933c','#dcbc62']),'#ee7a2b':'#1fa3b5','#c9571c':'#147a8c',...zip(SA,['#d9b98a','#e8cda2','#c7a474'])},
  oaks:()=>join([[pill(.42,2.2),'#4f9d4a',0,1.45,0],[pill(.24,.75),'#5cab54',.95,2,0],[pill(.22,.4),'#5cab54',.62,1.5,0,0,0,PI2],[pill(.22,.6),'#5cab54',-.9,1.6,0],[pill(.2,.35),'#5cab54',-.6,1.2,0,0,0,PI2],[ball(.17,8),'#ff6fa3',0,3,0],[ball(.12,8),'#ff6fa3',.95,2.65,0]]),
  pines:()=>join([...[0,1,2,3,4,5].map(i=>[tube(.17-i*.012,.21-i*.012,.66,8),i%2?'#a87442':'#925f33',i*i*.022,.3+i*.6,0,0,0,-i*.045]),...Array.from({length:8},(_,i)=>{const a=i*TAU/8;return[lock([[0,0,0],[Math.cos(a)*.9,.45,Math.sin(a)*.9],[Math.cos(a)*1.9,-.35,Math.sin(a)*1.9]],.34,.35),i%2?'#4fa53c':'#3d8f35',.62,3.6,0]}),[ball(.14,8),'#7a4a24',.5,3.4,.2],[ball(.14,8),'#7a4a24',.78,3.42,.1]])},
 {grass:['#f1f7fd','#e2edf8'],bits:['#ffffff','#cfe0f0','#ffffff','#dbe8f5'],dirt:['#a9a3a0','#8f8a8a','#c4bfbd','#e6edf5','#ffffff'],sky:['#3f8fd4','#86c1ea','#cfe7f5','#f2f8fd'],fog:'#e6f1fa',hemi:['#eef6ff','#b8cbe0',1.35],sun:['#fff3dc',2.5],hills:['#b4cde4','#d2e3f1','#a8c4de','#d2e3f1','#d2e3f1','#e4eff8','#f0f6fc','#dce9f5'],snow:1,fall:['#ffffff',-2.2,1],flowers:0,
  swap:{...zip(GREENS,['#3f7f6a','#357260','#4b8f78']),'#ee7a2b':'#3f78c9','#c9571c':'#2b579b'}},
 {grass:['#3f8a62','#377d58'],bits:['#2f6e4c','#56a878','#357a58','#68b98a'],dirt:['#77688c','#635578','#8c7ca3','#574a6b','#9b8bb3'],sky:['#121a4a','#2a3580','#5a56a8','#a487c4'],fog:'#6f66ae',hemi:['#aebcff','#4a6a8a',1.35],sun:['#b9ccff',2.1],hills:['#4a4f94','#5b60a6','#434888','#5b60a6','#5b60a6','#3f7a70','#4a8a7c','#386e66'],night:1,lamps:1,fall:['#d8ff8a',.35,.7],
  swap:{...zip(GREENS,['#2f8a6a','#3a9a78','#54b592','#267558']),'#ee7a2b':'#8f4fd6','#c9571c':'#6a34a8',...zip(SA,['#9a98b8','#b0aecb','#8482a4'])}},
 {grass:['#5a4a52','#514149'],bits:['#443640','#6e5a60','#ff7a2a','#3c2f38'],dirt:['#3c3038','#2e242c','#54444c','#ff8a3a','#47383f'],sky:['#3a1536','#8c2a3c','#e8623a','#ffc067'],fog:'#e08a5a',hemi:['#ffd0b0','#8a4438',1.35],sun:['#ffb070',2.7],hills:['#6a3040','#7f3c46','#5c2838','#7f3c46','#7f3c46','#4a3038','#5a3a40','#443036'],lamps:1,fall:['#ffb04a',1.6,1],flowers:0,
  swap:{...zip(GREENS,['#6a4a3a','#7a553f','#5a3e34']),'#ee7a2b':'#c22f38','#c9571c':'#8a1c2a',...zip(SA,['#6e6470','#807582','#5c525e']),'#f6e3b8':'#d8b48c'},oaks:bare,pines:bare}];
const wear={oaks,pines,rocks,bushes,tufts,palis,huts,towers,guns,vaults,tents,crates,logs,stumps,castle};for(const k in wear)wear[k].own=wear[k].geometry;
let place=0;
function dress(n){if(n===place)return;place=n;const p=PLACES[n],k=new T3.Color(),key=(a,b,c)=>[a,b,c].map(v=>Math.round(v*500)).join();
 const swap=new Map(Object.entries(p.swap||{}).map(([a,b])=>{k.set(a);const q=key(k.r,k.g,k.b);k.set(b);return[q,[k.r,k.g,k.b]]}));
 for(const w in wear){const m=wear[w];if(m.geometry!==m.own)m.geometry.dispose();let q=p[w]?p[w]():m.own;
  if(!p[w]&&(p.swap||p.snow)){q=m.own.clone();const C=q.attributes.color,N=q.attributes.normal,snow=p.snow&&w!=='vaults'&&w!=='tufts';
   for(let i=0;i<C.count;i++){let c=swap.get(key(C.getX(i),C.getY(i),C.getZ(i)))||[C.getX(i),C.getY(i),C.getZ(i)];if(snow){const t=clamp((N.getY(i)-.3)*4,0,1);c=[mix(c[0],.93,t),mix(c[1],.97,t),mix(c[2],1,t)]}C.setXYZ(i,...c)}}
  m.geometry=q}
 const redo=(t,f)=>{const c=t.image.getContext('2d');f(c,t.image.width,t.image.height);t.needsUpdate=true};
 redo(strips[0],grassP(p));redo(strips[1],dirtP(p));redo(scene.background,skyP(p));scene.fog.color.set(p.fog);
 hemi.color.set(p.hemi[0]);hemi.groundColor.set(p.hemi[1]);hemi.intensity=p.hemi[2];sun.color.set(p.sun[0]);sun.intensity=p.sun[1];hills.forEach((m,i)=>m.material.color.set(p.hills[i]));
 for(const m of suns)m.visible=!p.night;moon.visible=stars.visible=!!p.night;clouds.visible=!p.night;puffM.color.set(n===4?'#7a4450':'#fff');puffM.emissive.set(n===4?'#5a2430':'#cfe2ee');if(p.fall)flakes.material.color.set(p.fall[0])}
moon.visible=stars.visible=false;
const live=[flakes,lamps,flameM,iceM,shardM,bushes,palis,huts,towers,guns,vaults,tents,crates,logs,stumps,ties,oaks,pines,rocks,tufts,blooms,smokeM,confM,coinM,hatM,trailM,shotsM,dotIn,dotOut];

const PV=V3(),P=(x,y,z)=>{PV.set(x,y,-z);const dist=Math.max(.5,z+CZ);PV.project(lens);return[(PV.x+1)/2*W,(1-PV.y)/2*H,F/dist]};
let F=1;
function label(t,x,y,s,c){g.font=`${s}px "Lilita One",Nunito,sans-serif`;g.textAlign='center';g.lineJoin='round';g.lineWidth=s*.24;g.strokeStyle=INK;g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y)}
function scenery(d){
 TIME.value=bob;
 for(const t of strips)t.offset.y=((d-8)/t.tile)%1;
 for(let i=Math.ceil(d-3.5);i<d+74;i++)put(ties,0,0,0,-(i-d));
 // slots of 3.5 m on both sides: log walls and small things near the track, buildings and trees behind them
 for(let i=Math.floor((d-6)/3.5);i*3.5<d+100;i++)for(const k of[-1,1]){const n=i*2+(k>0),h=hash(n),u=hash(n+.2),r=hash(n+.5),z=i*3.5-d,big=(i+(k>0?2:0))%4===0;
  if(hash(Math.floor((i+(k>0?3:0))/5)*3+k+.7)>.42)put(palis,0,k*8.2,0,-z);
  else if(h<.62)put([crates,logs,stumps,rocks,bushes,rocks,bushes][Math.floor(u*7)],0,k*(5.2+r*3),0,-z,0,h*20,0,.8+r*.45);
  if(big&&z<85){const q=Math.floor(((i>>2)*3+(k>0?2:0))%5+5)%5;put([towers,huts,guns,vaults,tents][q],0,k*(q===2?10.8:12.2),0,-z,0,-k*(q===1?.55:.8),0,q===1?1.25:1.15)}
  else if(h>.22)put(u>.45?oaks:pines,0,k*((big?18:12.5)+r*20),0,-z,0,h*20,0,.95+hash(n+.7)*.6)}
 for(let i=Math.floor(d-3);i<d+46;i++)for(const k of[-1,1]){const n=i*2+(k>0)+.33;if(hash(n)>.72&&PLACES[place].flowers!==0)put(blooms,0,k*(2.3+hash(n+.1)*8),0,-(i-d+hash(n+.4)),0,hash(n)*9,0,.7+hash(n+.6)*.5);for(let j=0;j<2;j++){const o=n+j*.071;put(tufts,0,k*(1.8+hash(o+.1)**1.5*11),0,-(i-d+hash(o+.4)),0,hash(o)*9,0,.6+hash(o+.6)*.7)}}
 castle.position.z=-(62+Math.max(0,END-d)*.24);clouds.position.x=(bob*.5)%25;
 const p=PLACES[place];let q=0;
 if(p.lamps)for(let i=Math.floor(d/9);i*9<d+60;i++)for(const k of[-1,1]){const z=i*9-d;if(z<-3)continue;put(lamps,0,k*3.9,0,-z);for(let j=0;j<3;j++){const w=Math.sin(bob*12+i*3+j*2+k)*.15;put(flameM,j?'#ff8a1a':'#ffe04a',k*3.9+(j-1)*.09,2.1,-z+(j?0:.06),0,j,w,.3,(j===1?.75:.5)+w,.3)}if(q<10&&z>1){const h=lampHalo[q++];h.visible=true;h.position.set(k*3.9,2.4,-z)}}
 for(;q<10;q++)lampHalo[q].visible=false;
 if(p.fall&&!S.calm)for(let i=0;i<130;i++){const y=((hash(i)*13+bob*p.fall[1]*(.7+hash(i+.2)*.6))%13+13)%13,z=((hash(i+.3)*42-d)%42+42)%42;put(flakes,0,(hash(i+.5)-.5)*34+Math.sin(bob*.9+i)*.8,y,-z+1,0,0,0,p.fall[2]*(.7+hash(i+.7)*.8)*(1+z*.03))}
 rail.position.z=8}
function draw(){
 const d=D||0,calm=S.calm,k=calm?0:cam.k;F=Math.min(H*.86,W*1.9)/zoom;
 lens.aspect=W/H||1;lens.fov=2*Math.atan(H/2/(F*(1+k*.3)))*180/Math.PI;
 const top=.31-.03*(zoom-1),s=calm?0:shake*.09;lens.position.set(rnd(-s,s),2.85+(zoom-1)*1.5+rnd(-s,s),CZ);
 lens.rotation.set(-Math.atan((.5-top)*H/F),0,0,'YXZ');
 const fl=bits.filter(b=>b.k==='flash');if(fl.length){const f=fl[fl.length-1];cam.x=Math.atan2(f.x,f.z+CZ)}
 if(!calm)lens.rotation.y=-aim*pull*.13-cam.x*k*.35;
 lens.updateProjectionMatrix();lens.updateMatrixWorld();
 for(const m of live)m.count=0;
 scenery(d);drawBow();
 for(const[e,G]of dolls)if(!things.includes(e)){scene.remove(G);dolls.delete(e)}
 for(const e of things)pace(e,dolls.get(e)||doll(e));
 for(const b of bits){const q=b.a/b.l;if(b.k==='smoke')put(smokeM,q<.22?'#ffb14a':'#fbf6ff',b.x,b.y,-b.z,0,0,0,b.r*(.5+q)*Math.min(1,(1-q)*2.5));
  else if(b.k==='coin')put(coinM,0,b.x,b.y+.15,-b.z,0,b.rot,0,.2*Math.min(1,(1-q)*5));
  else if(b.k==='spark')put(trailM,'#ffe27a',b.x,b.y,-b.z,Math.atan2(b.vy,Math.hypot(b.vx,b.vz)),-Math.atan2(b.vx,b.vz),0,.05*(1-q),.05*(1-q),.35*(1-q));
  else if(b.k==='hat')put(hatM,0,b.x,b.y+.2,-b.z,b.rot*.6,0,b.rot*.4,b.r*Math.min(1,(1-q)*5));
  else if(b.k==='conf')put(confM,b.c,b.x,b.y,-b.z,b.rot,b.rot*.7,b.rot*1.3,b.r*Math.min(1,(1-q)*4))}
 let light=0;FL.forEach((G,i)=>{const b=fl[fl.length-1-i];G.visible=!!b;if(!b)return;const q=b.a/b.l,r=b.r*(1-(1-q)**3);G.position.set(b.x,b.y,-b.z);G.scale.setScalar(Math.max(.01,r));
  G.children[0].material.opacity=.55*(1-q);G.children[1].material.opacity=.9*(1-q);G.children[2].material.opacity=1-q*q;const w=G.children[3];w.position.y=(.1-b.y)/Math.max(.01,r);w.scale.setScalar(1.7);w.material.opacity=.9*(1-q);
  if(!i){glow.position.set(b.x,b.y+1.2,-b.z);light=(1-q)*85}});boomHalo.forEach((m,i)=>{const b=fl[fl.length-1-i];m.visible=!!b;if(b){const q=b.a/b.l;m.position.set(b.x,b.y,-b.z);m.scale.setScalar(b.r*(3+q*3));m.material.opacity=1-q}});
 tailHalo.visible=!!arrows.length;if(arrows.length){const a=arrows[arrows.length-1],p=at(a.p,a.t);tailHalo.position.set(p.x,p.y,-p.z);tailHalo.material.opacity=.7}
glow.intensity=light;
 fireHalo.forEach((m,i)=>{const f=fires[fires.length-1-i];m.visible=!!f;if(f){m.position.set(f.x,.7,-f.z);m.scale.setScalar(f.r*3.2);m.material.opacity=.5*Math.min(1,f.t*1.5)}});
 for(const f of fires){const q=Math.min(1,f.t*1.4)*Math.min(1,f.a*6);for(let i=0;i<16;i++){const a=i*2.4+f.n,o=Math.sqrt((i+.5)/16)*f.r,w=Math.sin(bob*13+i*3)*.22,h=(1.5-o/f.r*.7+w)*q;put(flameM,i%3?'#ff7a1a':'#ffcf3a',f.x+Math.cos(a)*o,.03,-(f.z+Math.sin(a)*o),w*.5,i,w*.4,.75*q,h,.75*q)}}
 for(const e of things){if(e.dead||e.K.obj)continue;const H1=e.K.h;
  if(e.burn>0)for(let i=0;i<6;i++){const a=i*TAU/6+bob*2,w=Math.sin(bob*15+i*2)*.2;put(flameM,i%2?'#ff7a1a':'#ffd23f',e.x+Math.cos(a)*H1*.2,H1*(.15+(i%3)*.22),-(e.z+Math.sin(a)*H1*.2),0,i,w,H1*.18,H1*(.34+w*.3),H1*.18)}
  if(e.ice>0){const q=Math.min(1,e.ice*4);put(iceM,0,e.x,H1*.46,-e.z,0,.5,0,H1*.36*q,H1*.62*q,H1*.34*q);for(let i=0;i<6;i++){const a=i*TAU/6+.4;put(shardM,0,e.x+Math.cos(a)*H1*.32,0,-(e.z+Math.sin(a)*H1*.3),Math.sin(a)*-.4,0,Math.cos(a)*-.4,H1*.5*q,H1*(.24+(i%3)*.1)*q,H1*.5*q)}}}
 const tc=tails();tailHalo.material.color.set(tc[0]);
 for(const a of arrows){const p=at(a.p,a.t),b=at(a.p,Math.max(0,a.t-.03)),c=a.t<.03?at(a.p,.03):p,dx=c.x-b.x,dy=c.y-b.y,dz=c.z-b.z;
  put(shotsM,0,p.x-dx*0,p.y,-p.z,Math.atan2(dy,Math.hypot(dx,dz)),-Math.atan2(dx,dz),0,1.05);
  a.tr.forEach((t,i)=>put(trailM,tc[i%tc.length],t.x,t.y,-t.z,0,-Math.atan2(dx,dz),0,.02+i*.011,.02+i*.011,.3+i*.06))}
 for(const q of darts){const a=dartAt(q),b=dartAt({...q,a:Math.min(1,q.a+.03)}),dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;put(shotsM,0,a.x,a.y,-a.z,Math.atan2(dy,Math.hypot(dx,dz)),-Math.atan2(dx,dz),0,1.1);for(let i=1;i<5;i++){const c=dartAt({...q,a:Math.max(0,q.a-i*.02)});put(trailM,'#ff5a46',c.x,c.y,-c.z,0,0,0,.1-i*.015)}}
 // aim line and landing ring
 const h=plan&&plan.hit,ok=h&&(!h.stop||h.e.K.sh),tint=ok&&h.stop&&!U.steel?'#7df3ff':ok?'#ffd23f':h?'#d5cfe6':'#ffffff';for(const m of spot)m.visible=!!plan;const wing=plan?sides(plan):[];wings.forEach((m,i)=>{const w=wing[i];m.visible=!!w;if(w){m.position.set(w.x,.08,-w.z);m.scale.setScalar(X.blast*.8)}});
 if(plan){dotMat.color.set(tint);const n=24;for(let i=1;i<=n;i++){const t=i/n;if(t>plan.end+.01)break;const p=at(plan,t);if(p.z<2.6)continue;const r=.055+p.z*.0035;put(dotOut,0,p.x,p.y,-p.z,0,0,0,r*1.5);put(dotIn,0,p.x,p.y,-p.z,0,0,0,r)}
  const e=at(plan,h?plan.end:1),r=X.blast*(h&&!ok?.5:1);for(const m of spot){m.position.set(e.x,.08,-e.z);m.scale.setScalar(r)}}
 const show=mode==='play'?Math.min(1,pull*5):0;marks.forEach((m,i)=>{m.visible=show>0&&(i+1)*10<=X.reach;m.material.opacity=show*.75});
 for(const m of live)done(m);
 gl.render(scene,lens);
 // flat layer: numbers and words
 g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
 if(show>0){g.globalAlpha=show;for(let m=10;m<=X.reach;m+=10){const p=P(Math.sin(.32)*m,0,Math.cos(.32)*m);label(m+' m',p[0],p[1]-3,Math.max(14,p[2]*.5),'#fff')}g.globalAlpha=1}
 if(plan){const e=at(plan,h?plan.end:1),q=P(e.x,0,e.z);if(ok)label(Math.round(plan.d)+' m',q[0],q[1]+Math.max(20,X.blast*q[2]*.25+20),17,'#fff');
  if(h&&!ok){const v=P(e.x,e.y,e.z),m=9;for(const[w,c]of[[8,INK],[4,'#fff']]){g.lineCap='round';g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(v[0]-m,v[1]-m);g.lineTo(v[0]+m,v[1]+m);g.moveTo(v[0]+m,v[1]-m);g.lineTo(v[0]-m,v[1]+m);g.stroke()}}}
 for(const e of things)if(e.K.big&&!e.dead){const q=P(e.x,e.K.h+.9,e.z),r=Math.max(5,q[2]*.2);for(let i=0;i<e.K.hp;i++){g.beginPath();g.arc(q[0]+(i-(e.K.hp-1)/2)*r*2.5,q[1],r,0,TAU);g.fillStyle=i<e.hp?'#e8402f':'#fff';g.fill();g.lineWidth=2.5;g.strokeStyle=INK;g.stroke()}}
 for(const e of things)if(e.up&&!e.dead&&e.z>3){const q=P(e.x,0,e.z);if(e.age>.8){const x=clamp(q[0],62,W-62),k=Math.max(15,Math.min(24,q[2]*.55));label(UPS[e.up][0],x,q[1]+4,k,'#fff');label(isArrow(e.up)?HOLD+' s':'Keep it',x,q[1]+4+k*1.15,k,'#ffd23f')}}
 for(const e of things)if(!e.dead&&e.load>e.K.far-1.3&&held(e)){const q=P(e.x,e.K.h+(e.k==='lob'?1.3:.7),e.z);label('!',q[0],q[1],Math.max(30,q[2]*.9),'#ff5a46')}
 for(const z of zaps){const a=P(z.from.x,z.from.y,z.from.z),b=P(z.to.x,z.to.y,z.to.z),k=1-z.a/.32;g.lineCap=g.lineJoin='round';for(const[w,c]of[[15,'#ffe94a55'],[7,'#ffd21f'],[3,'#fff']]){g.strokeStyle=c;g.lineWidth=w*k;g.beginPath();g.moveTo(a[0],a[1]);for(let i=1;i<7;i++){const t=i/7,j=Math.sin(i*12.9+Math.floor(z.a*30)*7.1)*13;g.lineTo(mix(a[0],b[0],t)+j*.5,mix(a[1],b[1],t)+j)}g.lineTo(b[0],b[1]);g.stroke()}}
 for(const t of texts){const q=P(t.x,t.y+(t.pts?1-(1-t.a)**3:t.a)*1.4,Math.max(1,t.z));g.globalAlpha=Math.min(1,(1-t.a)*3);label(t.t,clamp(q[0],70,W-70),q[1],Math.max(20,q[2]*.8)*t.s*Math.min(1,.5+t.a*5),t.c);g.globalAlpha=1}
 if(drag&&pull>.03)label(Math.round(pull*100)+'% pull   '+zoom.toFixed(1)+'x view',W/2,H-26,18,'#fff');
 if(flash>.02){g.fillStyle=`rgba(232,64,47,${flash*.4})`;g.fillRect(0,0,W,H)}
 $('way').firstChild.style.width=clamp(d/END*100,0,100)+'%'}

/* ---------- loop ---------- */
let running=true,dpr=1,last=0,soft=1,lag=0,seen=0;
function fit(){dpr=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;ov.width=Math.round(W*dpr);ov.height=Math.round(H*dpr);gl.setPixelRatio(dpr*soft);gl.setSize(W,H,false)}
const ro=new ResizeObserver(()=>{fit();draw()});
function tick(real,quiet){if(!paused){slow-=real;camera(real);step(real*(slow>0?.35:1))}if(!quiet)draw()}
function frame(t){if(PG.paused){running=false;return}const gap=t-last,dt=Math.min(.04,gap/1000||0);last=t;
 // on a slow phone, draw fewer pixels first, then simpler shadows
 if(gap<250){lag+=gap;if(++seen===90){if(lag/90>23&&soft>.55){soft-=.2;if(soft<.7){sun.shadow.mapSize.set(1024,1024);sun.shadow.map?.dispose();sun.shadow.map=null}fit()}lag=seen=0}}
 tick(dt);requestAnimationFrame(frame)}
setLevel(PROG.open);reset();fit();ro.observe(cv);requestAnimationFrame(frame);
}
