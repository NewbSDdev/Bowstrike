/* Twisting path levels. The path is a line through the air; everyone on it is placed by metres along it (s) and metres to the side (o).
   Arrows fly through the real 3D world, so a bend in the path really does hide people. */
const EMPTY={fire:0,ice:0,triple:0},HOLD=15,LANE=1.05,TILE=1.7,WIDE=3.4;
let U={...EMPTY},power=null;

/* ---------- choices, stars and saved progress ---------- */
const PACE=[['Easy',.8],['Normal',1],['Fast',1.22]],OPT={pace:1,auto:false,kids:false},ALL_STARS=[0,1].map(()=>LEVELS.map(()=>0)),fill=()=>OPT.kids?5:3; // hearts to start with
let STARS=ALL_STARS[0]; // Kids mode keeps its own stars

try{const o=JSON.parse(localStorage.getItem('twist-save')||'{}');if(PACE[o.pace])OPT.pace=o.pace;OPT.auto=o.auto===true;if(typeof o.calm==='boolean')S.calm=o.calm;OPT.kids=o.kids===true;[o.stars,o.kidStars].forEach((a,k)=>(a||[]).forEach((n,i)=>{if(i<LEVELS.length&&n>=0&&n<=3)ALL_STARS[k][i]=n|0}));STARS=ALL_STARS[+OPT.kids]}catch(e){}
const keep=()=>{try{localStorage.setItem('twist-save',JSON.stringify({pace:OPT.pace,auto:OPT.auto,calm:S.calm,kids:OPT.kids,stars:ALL_STARS[0],kidStars:ALL_STARS[1]}))}catch(e){}};

/* ---------- path: turned into a table with a point every quarter metre ---------- */
const STEP=.25;let L=0,LEVEL=null,ZONES=[],T,GAPS=[],TOTAL=0,END=0,BOSS=false,EVENTS=[],ISLES=[],BLOCKS=[],COINS=[];
const FIXED=/^(fence|rock|heart|gift|block)$/;
function lay(n){L=n;LEVEL=LEVELS[n];ZONES=LEVEL.parts;T={x:[],y:[],z:[],h:[],k:[]};GAPS=[];let kk=[],yy=[],y=0,s=0;
 for(const Z of ZONES){Z.at=s;for(const[len,turn,dy,up]of Z.path){const jump=turn==='jump',n=Math.round(len/STEP);if(jump)GAPS.push({s,len,up});
  for(let i=0;i<n;i++){kk.push(jump?0:turn*Math.PI/180/len);y+=dy/n;yy.push(y)}s+=n*STEP}Z.end=s}
 // soften where one turn meets the next, so the view never snaps
 const soft=(a,r)=>{const o=[];let q=0;for(let i=-r;i<=r;i++)q+=a[clamp(i,0,a.length-1)];for(let i=0;i<a.length;i++){o.push(q/(2*r+1));q+=a[Math.min(a.length-1,i+r+1)]-a[Math.max(0,i-r)]}return o};
 kk=soft(soft(kk,12),12);yy=soft(yy,10);let h=0,x=0,z=0;
 for(let i=0;i<kk.length;i++){T.x.push(x);T.y.push(yy[i]);T.z.push(z);T.h.push(h);T.k.push(kk[i]);h+=kk[i]*STEP;x+=Math.sin(h)*STEP;z-=Math.cos(h)*STEP}
 TOTAL=(T.x.length-1)*STEP;const last=ZONES[ZONES.length-1];BOSS=!!last.stop;END=BOSS?last.at+last.stop:TOTAL-9;
 // [where the ball is, what, metres ahead, side, kind of arrow]: things that wait are placed 80 m ahead, so they are seen from far away
 EVENTS=ZONES.flatMap(Z=>Z.list.map(e=>FIXED.test(e[1])?[Z.at+e[0]-80,e[1],80,e[1]==='gift'||e[1]==='block'?e[2]:e[2]*LANE,e[3]]:[Z.at+e[0],...e.slice(1)])).sort((a,b)=>a[0]-b[0]);
 // Kids mode: one knight at a time, and never two rocks side by side
 if(OPT.kids){let last=-99,rock=-99;EVENTS=EVENTS.filter(e=>{if(/^(tip|boss|king|heart|gift|block|fence)$/.test(e[1]))return true;if(e[1]==='rock'){if(e[0]-rock<6)return false;rock=e[0];return true}if(e[0]-last<9)return false;last=e[0];return true})}
 ISLES=[];BLOCKS=[];
 for(const e of EVENTS){if(Math.abs(e[3])>=9)ISLES.push({s:e[0]+e[2],o:e[3],...on(e[0]+e[2],e[3]+Math.sign(e[3])*.8),r:2.7});
  if(e[1]==='block'){const p=on(e[0]+e[2],e[3]);BLOCKS.push({...p,s:e[0]+e[2],r:1.75,y0:p.y-30,y1:p.y+5.5})}}
 if(LEVEL.mid){const[i,a,o]=LEVEL.mid,c=on(ZONES[i].at+a,o);BLOCKS.push({x:c.x,z:c.z,y:c.y,h:c.h,s:ZONES[i].at+a+35,r:3,y0:c.y-30,y1:c.y+15,big:true})}
 // coins: an arc over every gap, and short rows in between that show a free lane
 COINS=[];for(const q of GAPS)for(let i=0;i<5;i++){const t=(i+.5)/5;COINS.push({s:q.s+q.len*t,o:0,y:4*q.up*t*(1-t)+.75})}
 const solid=EVENTS.filter(e=>/fence|rock|heart/.test(e[1])).map(e=>({s:e[0]+80,o:e[3],k:e[1]}));let lane=0;
 for(let a=20;a<END-14;a+=21){const row=[0,1,2,3,4].map(i=>a+i*1.7);if(GAPS.some(q=>a+9>q.s-1&&a<q.s+q.len+4))continue;
  const free=[-1,0,1].filter(l=>!solid.some(q=>q.s>a-3&&q.s<a+10&&(Math.abs(q.o-l*LANE)<.6)));if(!free.length)continue;
  lane=L===0?0:free[Math.floor(hash(a+L*7)*free.length)];if(!free.includes(lane))continue;
  for(const s of row){const f=solid.find(q=>q.k==='fence'&&Math.abs(q.s-s)<3);COINS.push({s,o:lane*LANE,y:f?2.1-Math.abs(f.s-s)*.3:.75})}}
 COINS.sort((a,b)=>a.s-b.s)}
const get=(a,s)=>{const f=clamp(s/STEP,0,a.length-1.001),i=f|0;return a[i]+(a[i+1]-a[i])*(f-i)};
// a point s along and o to the side; beyond the last tile the line simply runs on
function on(s,o=0){const h=get(T.h,s),x=Math.max(0,s-TOTAL)+Math.min(0,s);return{x:get(T.x,s)+Math.cos(h)*o+Math.sin(h)*x,y:get(T.y,s),z:get(T.z,s)+Math.sin(h)*o-Math.cos(h)*x,h}}
const gapAt=s=>GAPS.find(q=>s>q.s&&s<q.s+q.len);
const hop=(s,f=1)=>{const q=gapAt(s);if(!q)return 0;const t=(s-q.s)/q.len;return 4*q.up*f*t*(1-t)};
const zoneAt=s=>{let i=ZONES.length-1;while(i&&s<ZONES[i].at)i--;return i};

/* ---------- state ---------- */
let W=0,H=0,mode='menu',paused=false,D=0,v=0,next=0,things=[],arrows=[],bits=[],texts=[],late=[],fires=[],darts=[],hearts=5,score=0,safe=0,shots=0,hits=0,combo=0,best=0,longest=0,
 pull=0,want=0,aim=0,bend=0,drag=null,cool=0,plan=null,zoom=1,punch=0,shake=0,slow=0,flash=0,tipT=0,bob=0,air=null,squash=0,squashV=0,spun=0,mark0=0,rings=new Set(),coins=0,hurts=0,lane=0,leap=null,alt=0,vy=0,wish=0,lean=0;
const me={x:0,y:0,z:0,h:0,o:0},view={h:0,y:0,roll:0,tip:0,swing:0,turn:0,lift:0,ready:false};
const HEART='<svg viewBox="0 0 26 26"><path d="M13 23C3 15 2 11 2 8a5.500 5.500 0 0 1 11-1.500A5.500 5.500 0 0 1 24 8c0 3-1 7-11 15z"/></svg>';
function hud(){$('hearts').innerHTML=Array.from({length:fill()},(_,i)=>i<hearts?HEART:HEART.replace('<svg','<svg class="off"')).join('');$('score').textContent=score;$('coins').textContent=coins+' / '+COINS.length}
function reset(zone=0){mark0=zone;HOW=tough();D=zone?ZONES[zone].at-16:0;v=0;things=[];arrows=[];bits=[];late=[];fires=[];darts=[];texts=[];hearts=fill();safe=rest=0;combo=0;pull=want=aim=0;air=leap=null;alt=vy=wish=lane=lean=0;me.o=0;rings.clear();unload();release();setBend(0);place();view.ready=false;
 // things that already wait further on are put back when starting from a checkpoint
 const from=zone?ZONES[zone].at:0;next=EVENTS.findIndex(e=>e[0]>=from);if(next<0)next=EVENTS.length;for(const e of EVENTS.slice(0,next))if(FIXED.test(e[1])&&e[1]!=='block'&&e[0]+e[2]>from)spawn(e[1],e[0]+e[2],e[3],e[4]);
 for(const c of COINS)if(c.s>D&&c.got){c.got=false;coins--}hud()}
function load(k){U={...EMPTY,[k]:k==='triple'?1:2};power={k,t:HOLD};$('pow').querySelector('svg').innerHTML=UPS[k][3];$('pow').hidden=false;timer();redress()}
function unload(){U={...EMPTY};power=null;$('pow').hidden=true;redress()}
function timer(){const q=$('pow');q.querySelector('b').textContent=Math.ceil(power.t)+' s';q.firstChild.style.transform=`scaleX(${power.t/HOLD})`;q.classList.toggle('low',power.t<4)}
function tip(t){$('tip').textContent=t;$('tip').classList.add('on');tipT=4}
function setBend(b){bend=b;$('bl').setAttribute('aria-pressed',b<0);$('br').setAttribute('aria-pressed',b>0)}
// buttons act on touch, so a second thumb works while the first one pulls the bow; a click without a touch is the keyboard
const press=(i,f)=>{$(i).addEventListener('pointerdown',e=>{e.preventDefault();audio();f()});$(i).addEventListener('click',e=>{if(!e.detail)f()})};
press('bl',()=>setBend(bend<0?0:-1));press('br',()=>setBend(bend>0?0:1));press('jump',()=>jump());

/* ---------- moving: jump and change lanes ---------- */
const READY=7; // metres before a gap where a jump carries across it
let rest=0; // a short pause after a small hop, so tapping nonstop is not a way through
function jump(){if(mode==='won'||mode==='lost'||paused)return;if(air){wish=.28;return}
 const q=GAPS.find(q=>D>=q.s-READY&&D<q.s+1);if(q){leap={a:D,b:q.s+q.len+1.2,up:q.up,q};if(mode==='play'&&q.s-D<2.6&&!OPT.auto){score+=25;hud();say('Perfect jump!',me.x,me.y+3.4,me.z,'#7df3ff',1.1)}}else{if(rest>0)return;leap=null;vy=8.2}
 air=true;wish=0;fx_(()=>fx.jump());squashV=5;puff(me.x,me.y+.2,me.z,8,{k:'smoke',s:3,up:1.5,r:1.1})}
function touchdown(){rest=leap?0:.45;air=leap=null;alt=vy=0;fx_(()=>fx.land());squashV=-7;if(!S.calm)shake=Math.max(shake,.3);puff(me.x,me.y+.2,me.z,8,{k:'smoke',s:4,up:1.5,r:1.2});if(wish>0)jump()}
// nobody falls: a cloud throws the ball back up, and in the later levels that costs a heart
function rescue(q){leap={a:D,b:q.s+q.len+1.2,up:1.6,q,late:true};air=true;alt=Math.min(0,alt);if(mode!=='play')return;const p=on(D+2);puff(p.x,p.y-2,p.z,16,{k:'smoke',s:4,up:2,r:4});say('A cloud caught you!',me.x,me.y+3,me.z,'#fff');combo=0;ouch(1)}
function steer(k){if(mode!=='play'||paused)return;const to=clamp(lane+k,-1,1);if(to===lane)return;lane=to;play('shot1',.2,.7)}
function roll(dt){const q=gapAt(D);wish-=dt;
 if(!air&&(mode==='menu'||OPT.auto)&&GAPS.some(q=>D>q.s-1.6&&D<q.s))jump();
 if(leap){const t=clamp((D-leap.a)/(leap.b-leap.a),0,1);alt=leap.late?(t<.3?-2*Math.sin(t/.3*PI_2):-2+3.6*Math.sin((t-.3)/.7*Math.PI)+2*(t-.3)/.7):4*leap.up*t*(1-t);if(t>=1)touchdown();
  else if(q&&!leap.late&&!rings.has(q)&&D>q.s+q.len/2){rings.add(q);if(mode==='play'){score+=25;hud();fx.ring()}const p=hand();puff(p.x,p.y+.6,p.z,10,{k:'coin',up:7,s:5})}}
 else if(air){alt+=vy*dt;vy-=16*dt;if(alt<=0&&vy<0)q&&D>q.s+.9?rescue(q):touchdown()}
 else if(q&&D>q.s+.9)rescue(q);
 const o=me.o;me.o+=(lane*LANE-me.o)*(1-Math.exp(-dt*9));lean=mix(lean,clamp((me.o-o)/Math.max(dt,.001)*.07,-.35,.35),.3);
 if(mode==='play')for(const c of COINS){if(c.s>D+1)break;if(!c.got&&c.s>D-1&&Math.abs(c.o-me.o)<.8&&Math.abs(c.y-.75-alt)<1.35){c.got=true;coins++;score+=5;fx.pop(coins%8);puff(me.x,me.y+1.4,me.z,3,{k:'spark',s:5,up:6});hud()}}}
const PI_2=Math.PI/2;
function place(){const p=on(D,me.o);me.x=p.x;me.y=p.y+alt;me.z=p.z;me.h=p.h}
function spawn(k,s,o,up){const K=KIND[k],e={k,K,s,o,lane:Math.abs(o)>=9?rnd(-.7,.7):o,cross:Math.abs(o)>=9&&k!=='bow',age:0,ph:rnd(0,6),hp:K.hp||1,guard:K.big?3:OPT.kids||L<8?1:2,load:K.far?K.far-2.2:0,stun:0,go:K.v,up,yaw:0};settle(e);e.yaw=Math.atan2(me.x-e.x,me.z-e.z);things.push(e)}
// where someone stands t seconds from now
function where(e,t=0){let s=e.s,o=e.o,w=speed(e)*t;if(e.cross){const a=Math.abs(o-e.lane),m=Math.min(a,w);o-=Math.sign(o-e.lane)*m;w-=m}s-=w;const p=on(s,o);p.y+=e.K.obj?0:hop(s,.6);return p}
function settle(e){const p=where(e);e.x=p.x;e.y=p.y;e.z=p.z}
// how the level's difficulty number (HARD in level.js) changes the game: 0 is gentle, higher is faster and less forgiving
const tough=()=>{const h=(OPT.kids?KIDS:HARD)[L];return{foe:1+.4*h,ball:1+.25*h,cruise:1+.12*h,far:1/(1+.45*h),aim:clamp(1-.22*h,.35,1.3)}};
let HOW={foe:1,ball:1,cruise:1,far:1,aim:1};
const speed=e=>e.k==='ball'?4*PACE[OPT.pace][1]*HOW.ball:e.K.obj||e.stun>0||e.ice>0||e.k==='bow'?0:e.go*PACE[OPT.pace][1]*HOW.foe;
const ahead=e=>e.s-D;
const fight=()=>things.some(e=>!e.dead&&!e.K.obj&&ahead(e)>1&&ahead(e)<30);

/* ---------- shots: they bend and rise like in the main game, but through the 3D world ---------- */
const BOWY=1.7;
function path(ox,oy,oz,x,y,z){const dx=x-ox,dz=z-oz,d=Math.hypot(dx,dz)||1,b=bend*S.bend*clamp((d-7)/7,0,1),f=clamp((d-13)/15,0,1);
 return{ox,oy,oz,x,y,z,d,lift:.145*f*f*(3-2*f),cx:ox+dx*.7-dz*b,cz:oz+dz*.7+dx*b,T:d*(1+Math.abs(b)*.35)/46}}
function at(p,t){const u=1-t;return{x:u*u*p.ox+2*u*t*p.cx+t*t*p.x,z:u*u*p.oz+2*u*t*p.cz+t*t*p.z,y:mix(p.oy,p.y,t)+p.d*p.lift*4*t*u-(t>1?14*(t-1)**2:0)}}
function meet(p,t0,t1,time){const a=at(p,t0),b=at(p,t1);
 for(const w of BLOCKS)if(b.y>w.y0&&b.y<w.y1&&Math.hypot(b.x-w.x,b.z-w.z)<w.r)return{e:null,b,stop:true};
 for(const e of things){if(e.dead)continue;const q=time?where(e,time):e,r=e.K.big?1.2:e.K.get?1.1:.8;
  if(b.y>q.y-.6&&b.y<q.y+e.K.h+.2&&Math.hypot(b.x-q.x,b.z-q.z)<r)return{e,b,stop:e.K.sh&&!e.bare&&!(e.ice>0)&&facing(e,b.x-a.x,b.z-a.z)}}
 return null}
// a shield covers the front: does this direction run into it?
const facing=(e,dx,dz)=>{const l=Math.hypot(dx,dz)||1;return-(Math.sin(e.yaw)*dx+Math.cos(e.yaw)*dz)/l>.72};
const hand=()=>({x:me.x,y:me.y+BOWY,z:me.z});
function floor(x,y,z){let best=null;for(let s=D-4;s<Math.min(TOTAL,D+80);s+=1){if(gapAt(s))continue;const X=get(T.x,s),Z=get(T.z,s),Y=get(T.y,s);if(Math.abs(Y-y)<6&&Math.hypot(X-x,Z-z)<WIDE/2+.4&&(best===null||Math.abs(Y-y)<Math.abs(best-y)))best=Y}
 for(const i of ISLES)if(Math.abs(i.y-y)<6&&Math.hypot(i.x-x,i.z-z)<i.r)best=i.y;return best}
// how far a pull carries, from 5 m to S.reach, and the pull that carries d metres. The last bit of the pull adds the most, so close shots stay easy to judge.
// Far shots get a little more help with aiming. S.reach has to stay above 35 m, the farthest an archer shoots from
const carry=p=>5+(S.reach-5)*p*(.75+.25*p),pullFor=d=>clamp((Math.sqrt(.5625+clamp((d-5)/(S.reach-5),0,1))-.75)*2,.05,1);
function makePlan(){const r=carry(pull),h=view.h+aim,o=hand(),ax=o.x+Math.sin(h)*r,az=o.z-Math.cos(h)*r;let bd=S.assist*HOW.aim*(1+.5*clamp((r-20)/16,0,1)),x=ax,z=az,y=null,to=null;
 for(const e of things){if(e.dead||ahead(e)<1.5||ahead(e)>60)continue;let q=where(e,path(o.x,o.y,o.z,e.x,e.y,e.z).T);if(Math.abs(q.y-me.y)>11)continue;
  const dx=q.x-ax,dz=q.z-az,along=dx*Math.sin(h)-dz*Math.cos(h),side=dx*Math.cos(h)+dz*Math.sin(h),d=Math.hypot(side,along*.55)+(e.K.obj&&!e.K.get?.7:0);if(d<bd){bd=d;to=e;x=q.x;z=q.z;y=q.y+Math.min(1.1,e.K.h*.5)}}
 const f=to?null:floor(ax,me.y,az),p=path(o.x,o.y,o.z,x,y??(f===null?me.y+.4:f+.2),z);p.void=!to&&f===null;p.to=to;p.hit=null;p.end=1;
 for(let i=0,n=36;i<n&&!p.hit;i++){p.hit=meet(p,i/n,(i+1)/n,p.T*(i+1)/n);p.end=(i+1)/n}return p}
const sides=p=>{if(!U.triple)return[];const dx=p.x-p.ox,dz=p.z-p.oz,k=(1.3+p.d*.06)/p.d;return[-1,1].map(q=>{const r=path(p.ox,p.oy,p.oz,p.x-q*k*dz,p.y,p.z+q*k*dx);r.void=p.void;return r})};
function fire(){if(!plan||pull<.04)return;shots++;const shot={};for(const p of[plan,...sides(plan)])arrows.push({p,t:0,pow:pull,tr:[],shot,side:p!==plan});fx.shot(pull);cool=.16;if(!S.calm)shake=Math.max(shake,.12+pull*.15)}

/* ---------- hits ---------- */
const say=(t,x,y,z,c='#fff',s=1)=>texts.push({t,x,y,z,c,s,a:0});
const CONF=['#ffd23f','#e8402f','#25b7d3','#7a35c9','#ffffff','#ff7eb0'];
function puff(x,y,z,n,o={}){for(let i=0;i<n&&bits.length<420;i++){const a=rnd(0,TAU),s=rnd(1,o.s||6);bits.push({x,y,z,g:y-1.4,vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:rnd(1,o.up||8),r:rnd(.08,.2)*(o.r||1),c:o.c||CONF[i%6],a:0,l:rnd(.6,1.3),k:o.k||'conf',rot:rnd(0,6)})}}
function boom(x,y,z,r,big){bits.push({k:'flash',x,y,z,r,a:0,l:big?.5:.38,vx:0,vy:0,vz:0});puff(x,y,z,big?14:8,{k:'smoke',s:3,up:3,r:big?5:3.4});puff(x,y,z,big?34:18);puff(x,y,z,big?16:8,{k:'spark',s:11,up:11});fx.boom(big);
 if(!S.calm)shake=Math.max(shake,big?1:.45);let n=0;
 for(const e of things){if(e.dead||Math.abs(e.y+.8-y)>3)continue;const dx=e.x-x,dz=e.z-z,d=Math.hypot(dx,dz);if(d>r+(e.K.big?.6:0))continue;
  if(!big&&(BLOCKS.some(w=>Math.hypot(w.x-(x+e.x)/2,w.z-(z+e.z)/2)<w.r*.8)||e.K.sh&&!e.bare&&!(e.ice>0)&&d>.8&&facing(e,dx,dz)))continue;n+=smash(e)}
 return n}
function gain(n,e,y){const far=Math.hypot(e.x-me.x,e.z-me.z);if(far>20)n+=5;score+=n;texts.push({t:'+'+n,x:e.x+rnd(-.3,.3),y:(e.y||0)+y,z:e.z,c:n>=50?'#ff8adf':n>=20?'#7df3ff':'#ffd23f',s:n>=50?1.9:n>=20?1.4:1.2,a:0,pts:true});
 const q=$('score');q.style.transform='scale(1.3)';setTimeout(()=>q.style.transform='',110);hud()}
function take(e){e.dead=true;puff(e.x,e.y+1.2,e.z,22,{up:10});puff(e.x,e.y+1.2,e.z,8,{k:'spark',s:9,up:9});fx.up();
 if(e.k==='heart'){if(hearts<fill()){hearts++;say('+1 heart',e.x,e.y+2.2,e.z,'#ff8f86',1.3)}else gain(50,e,1.8);hud();return}
 load(e.up);say(UPS[e.up][0]+'!',e.x,e.y+3.4,e.z,'#ffd23f',1.3)}
function smash(e){if(e.dead)return 0;if(e.K.get){take(e);return 0}
 if(--e.hp>0){gain(25,e,e.K.h+.3);e.stun=.9;e.s+=1.5;say(e.hp+' to go',e.x,e.y+e.K.h+2,e.z,'#fff');fx.pop(3);return 1}
 e.dead=true;
 if(e.k==='keg'){gain(5,e,1.4);late.push([.09,()=>combosay(boom(e.x,e.y+.6,e.z,S.blast*2,true),e)]);return 0}
 if(e.k==='fence'||e.k==='rock'||e.k==='ball'){puff(e.x,e.y+.8,e.z,16,{c:e.k==='fence'?'#a8642f':'#9aa0b4',r:1.6});gain(5,e,1.6);return 0}
 if(e.k==='bomb')late.push([.09,()=>combosay(boom(e.x,e.y+.8,e.z,S.blast*1.7,true)+1,e)]);
 const f=view.h;bits.push({k:'hat',x:e.x,y:e.y+e.K.h,z:e.z,g:e.y,vx:rnd(-3,3)+Math.sin(f)*2,vy:rnd(8,12),vz:rnd(-3,3)-Math.cos(f)*2,r:e.K.h*.16,a:0,l:1.3,rot:0});
 puff(e.x,e.y+1.2,e.z,e.K.big?60:12);puff(e.x,e.y+1.2,e.z,e.K.big?16:4,{k:'coin',up:10,s:3});gain(e.K.pts,e,e.K.h);longest=Math.max(longest,Math.hypot(e.x-me.x,e.z-me.z));fx.pop(Math.min(combo,8));return 1}
function combosay(n,e){if(n>1)say(['','','Double!','Triple!','Mega boom!'][Math.min(n,4)],e.x,(e.y||0)+5,e.z,'#ffd23f',1.3);if(n>=2&&!S.calm){slow=.3;punch=1}hud()}
function land(a,h){const p=at(a.p,a.t);a.dead=true;
 if(h&&h.stop&&h.e){const e=h.e;fx.clang();if(e.guard>1){e.guard--;e.stun=.6;e.s+=.7;puff(p.x,p.y,p.z,8,{c:'#e9edf7',s:4,up:5});gain(5,e,2.2);say('Crack!',e.x,e.y+e.K.h+1.5,e.z)}
  else{e.bare=true;e.stun=.8;fx.pop(2);puff(e.x,e.y+1.4,e.z,14,{c:'#e9edf7',s:5});gain(5,e,2.2);say('Shield broken!',e.x,e.y+3.9,e.z)}scored(a);return}
 if(h&&h.stop){puff(p.x,p.y,p.z,8,{c:'#b9b3c9',s:4,up:5});if(a.side)return;combo=0;fx.boom(0);say('Blocked! Try a bend',p.x,p.y+1.6,p.z,'#fff',.8);return}
 const n=boom(p.x,p.y+.3,p.z,S.blast,false)+(h&&!h.e.dead?smash(h.e):0);if(n||h){scored(a);if(!S.calm&&a.pow>.55&&n){punch=Math.max(punch,.7);slow=Math.max(slow,.12)}}else if(!a.side)combo=0;
 combosay(n,h?h.e:p);if(n<2&&combo>2&&combo%3===0)say(combo+' in a row',p.x,p.y+3.2,p.z)}
function hurt(e){if(e.dead)return;if(e.K.sh&&!e.bare){if(--e.guard<=0){e.bare=true;fx.pop(2);puff(e.x,e.y+1.4,e.z,12,{c:'#e9edf7',s:5})}else fx.clang();gain(5,e,2.2);return}smash(e)}
function element(a,h){const p=at(a.p,a.t);if(h&&!h.e)return;
 if(U.fire){const y=h?h.e.y:p.y;fires.push({x:p.x,y,z:p.z,r:2.6,t:4,a:0,n:Math.random()*9});if(fires.length>7)fires.shift();fx.fire()}
 if(U.ice){const L=things.filter(e=>!e.dead&&!e.K.obj&&Math.hypot(e.x-p.x,e.z-p.z)<5);for(const e of L)e.ice=3*(e.K.big?.5:1);puff(p.x,p.y+.8,p.z,12,{c:'#bff1ff',s:7,up:6});if(L.length){say('Frozen!',p.x,p.y+2.6,p.z,'#a8ecff',.9);fx.ice()}}}
function scored(a){if(a.shot.hit)return;a.shot.hit=true;hits++;combo++;best=Math.max(best,combo)}

/* ---------- input ---------- */
// one finger does it all: pull down to shoot, tap or swipe up to jump, swipe sideways to change lanes
let touch=null;
cv.addEventListener('pointerdown',e=>{audio();if(mode!=='play'||paused||e.button>0)return;if(touch){jump();return}try{cv.setPointerCapture(e.pointerId)}catch(_){}
 touch={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),kind:''}});
cv.addEventListener('pointermove',e=>{if(!touch||e.pointerId!==touch.id||mode!=='play'||paused)return;const dx=e.clientX-touch.x,dy=e.clientY-touch.y;
 if(!touch.kind&&Math.hypot(dx,dy)>16){if(dy>Math.abs(dx)*.6){touch.kind='pull';const y=touch.y-cv.getBoundingClientRect().top;drag={id:touch.id,x:touch.x,y:touch.y,len:Math.max(60,Math.min(S.len,H-y-14))};pull=want=0;aim=0}
  else if(-dy>Math.abs(dx)){touch.kind='done';jump()}else if(Math.abs(dx)>24){touch.kind='steer';touch.x=e.clientX;steer(Math.sign(dx))}}
 else if(touch.kind==='steer'&&Math.abs(dx)>70){touch.x=e.clientX;steer(Math.sign(dx))}
 if(drag){want=clamp((dy-8)/drag.len,0,1);aim=clamp(-dx/170,-1.15,1.15)*.72}});
const drop=(e,ok)=>{if(!touch||e.pointerId!==touch.id)return;const q=touch;touch=null;if(!q.kind&&ok&&performance.now()-q.t<400)jump();if(!drag)return;drag=null;if(ok&&want>.03&&!paused){pull=Math.max(pull,.05);plan=makePlan();fire()}want=pull=0;plan=null};
cv.addEventListener('pointerup',e=>drop(e,true));cv.addEventListener('pointercancel',e=>drop(e,false));
cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(e.repeat)return;const k=e.key.toLowerCase();if(k===' '||k==='arrowup'||k==='w'){if(e.target.tagName!=='BUTTON'||k!==' '){e.preventDefault();jump()}}else if(k==='arrowleft')steer(-1);else if(k==='arrowright')steer(1);else if(k==='a')$('bl').click();else if(k==='d')$('br').click();else if(k==='s')setBend(0);else if((k==='p'||k==='escape')&&mode==='play')hold(!paused)});
function release(){drag=touch=null;want=pull=0;plan=null}
const STAR=on=>`<svg viewBox="0 0 24 24" class="${on?'on':''}"><path d="M12 2l3 6.600 7.200.8-5.400 4.900 1.500 7.200L12 17.800 5.700 21.500l1.500-7.200L1.800 9.400 9 8.600z"/></svg>`;
function chips(){$('levels').innerHTML=LEVELS.map((l,i)=>`<button data-l="${i}" aria-pressed="${i===L}" aria-label="Level ${i+1}, ${l.name}, ${STARS[i]} of 3 stars">${i+1}<span>${[1,2,3].map(n=>STAR(STARS[i]>=n)).join('')}</span></button>`).join('')}
function opts(){$('calm').innerHTML='<small>Camera</small>'+(S.calm?'Calm':'Lively');$('pace').innerHTML='<small>Speed</small>'+PACE[OPT.pace][0];$('auto').innerHTML='<small>Jumping</small>'+(OPT.auto?'Automatic':'I jump');$('kids').innerHTML='<small>Mode</small>'+(OPT.kids?'Kids':'Normal');$('kids').setAttribute('aria-pressed',OPT.kids);$('kids').disabled=mode==='play'}
$('calm').onclick=()=>{S.calm=!S.calm;opts();keep()};$('pace').onclick=()=>{OPT.pace=(OPT.pace+1)%3;opts();keep()};$('auto').onclick=()=>{OPT.auto=!OPT.auto;opts();keep()};
// Kids mode: slower, fewer knights, five hearts, and gaps are jumped automatically unless that is switched off again
$('kids').onclick=()=>{OPT.kids=OPT.auto=!OPT.kids;STARS=ALL_STARS[+OPT.kids];choose(L);keep()};
function card(t,m,b,st=''){$('ttl').textContent=t;$('msg').textContent=m;$('play').textContent=b;$('stats').innerHTML=st;$('levels').hidden=mode==='play'||mode==='lost';$('exit').hidden=mode!=='play'&&mode!=='lost';chips();opts();$('card').hidden=false}
function hold(p){if(mode!=='play')return;paused=p;if(p){release();card('Paused','Level '+(L+1)+', '+LEVEL.name,'Keep playing')}else $('card').hidden=true}
$('pau').onclick=()=>hold(!paused);
document.addEventListener('visibilitychange',()=>{if(document.hidden)hold(true)});
function begin(){globalThis.hall?.start();$('card').hidden=true;reset(mark0);mode='play';view.swing=S.calm?0:1;$('bl').hidden=$('br').hidden=!LEVEL.bend;tip(mark0?'From the checkpoint':'Level '+(L+1)+': '+LEVEL.name)}
function fresh(){score=shots=hits=best=longest=coins=hurts=0;for(const c of COINS)c.got=false;mark0=0}
function open_(n){lay(n);build();fresh();reset();mode='menu';D=2;place();view.ready=false;tipT=0;$('tip').classList.remove('on')}
function choose(n){open_(n);card(`${n+1}. ${LEVEL.name}`,LEVEL.say,'Play')}
$('play').onclick=()=>{audio();if(paused&&mode==='play'){paused=false;$('card').hidden=true;return}
 if(mode==='lost'){begin();return}if(mode==='won')open_(Math.min(L+(L<LEVELS.length-1?1:0),LEVELS.length-1));else fresh();begin()};
$('levels').onclick=e=>{const b=e.target.closest('[data-l]');if(b)choose(+b.dataset.l)};
$('exit').onclick=()=>{paused=false;choose(L)};
function finish(win){mode=win?'won':'lost';release();win?fx.win():fx.lose();if(win)for(let i=-3;i<4;i++){const p=on(D+8,i*1.3);puff(p.x,p.y+2,p.z,16,{up:12})}
 if(!win)mark0=Math.max(mark0,zoneAt(D));const share=COINS.length?coins/COINS.length:1,got=win?1+(share>=.7)+(hurts<=1):0,last=L===LEVELS.length-1;if(win&&got>STARS[L]){STARS[L]=got;keep()}
 const st=win?`<div class="stars">${[1,2,3].map(n=>STAR(got>=n)).join('')}</div>`+[[score,'points'],[coins+' / '+COINS.length,'coins'],[hurts,hurts===1?'heart lost':'hearts lost']].map(a=>`<div><b>${a[0]}</b>${a[1]}</div>`).join(''):'';
 const more=got===3?'All three stars!':share<.7&&hurts>1?'Collect more coins and lose fewer hearts for more stars.':share<.7?'Collect 70% of the coins for another star.':'Lose at most one heart for another star.';
 const show=()=>card(win?last?'You beat the king!':'Level '+(L+1)+' done!':'Out of hearts',win?more:mark0?'You carry on from the checkpoint, with full hearts.':'Try again with full hearts.',win?last?'Play again':'Next level':'Try again',st);
 setTimeout(()=>{if(mode!=='won'&&mode!=='lost')return;win&&globalThis.hall?.ready()?hall.ask(show):show()},win?1500:700)}

/* ---------- update ---------- */
function ouch(n){if(safe>0||mode!=='play')return;hearts-=n;hurts+=n;safe=.8;flash=1;combo=0;fx.hurt();if(!S.calm)shake=1;hud();if(hearts<=0)finish(false)}
// an archer's arrow flies to the lane the ball was in when it left the bow, so changing lanes or jumping gets out of its way
const dartAt=q=>{const p=on(D,q.o);return{x:mix(q.x,p.x,q.a),y:mix(q.y+1.4,p.y+1.2,q.a)+Math.sin(q.a*Math.PI)*1.3,z:mix(q.z,p.z,q.a)}};
function step(dt){bob+=dt;cool-=dt;safe-=dt;if(tipT>0&&(tipT-=dt)<=0)$('tip').classList.remove('on');
 // rolling: fast between fights, slow while knights are near, and slower still while the bow is drawn
 const near=GAPS.find(q=>D>q.s-READY&&D<q.s+q.len+1),fast=PACE[OPT.pace][1]*HOW.cruise;
 let to=mode==='menu'?6:mode==='won'?BOSS?0:3:mode==='lost'?0:near?8.2*Math.min(1.1,Math.max(.9,fast)):(fight()?2.7:7)*fast*(pull>.04?.6:1);if(mode==='play'&&BOSS&&D>END-6)to=Math.min(to,Math.max(0,(END-D)*.7));
 v+=(to-v)*(1-Math.exp(-dt*(near?3.5:2.2)));if(leap)v=Math.max(v,7.2);const go=Math.min(v*dt,Math.max(0,TOTAL-2-D));D+=go;spun+=go/.62;if(mode==='menu'&&D>TOTAL-24){D=2;rings.clear();view.ready=false}
 roll(dt);place();
 squashV+=(-squash*170-squashV*11)*dt;squash+=squashV*dt;
 if(mode==='play'){if(power){power.t-=dt;power.t<=0?(fx.pop(0),unload()):timer()}
  while(next<EVENTS.length&&D>=EVENTS[next][0]){const[s,k,a,o,up]=EVENTS[next++];if(k==='tip')tip(a);else if(k!=='block')spawn(k,s+a,o,up)}
  if(BOSS?next>=EVENTS.length&&!late.length&&!things.some(e=>!e.dead&&!e.K.obj):D>=END)finish(true)}
 for(const l of late.splice(0)){l[0]-=dt;l[0]<=0?l[1]():late.push(l)}
 plan=drag&&pull>.03?makePlan():null;
 rest-=dt;for(const f of fires){f.t-=dt;f.a+=dt;for(const e of things)if(!e.dead&&!e.K.obj&&Math.abs(e.y-f.y)<3&&Math.hypot(e.x-f.x,e.z-f.z)<f.r)e.burn=1.6}fires=fires.filter(f=>f.t>0);
 for(const e of things){e.age+=dt;e.stun-=dt;if(e.ice>0)e.ice-=dt;if(e.burn>0&&!e.dead){e.burn-=dt;e.tick=(e.tick||0)+dt;if(e.tick>(e.K.big?1.3:.7)){e.tick=0;hurt(e)}}
  if(e.k==='hide'&&!e.go&&ahead(e)<17)e.go=1.8;
  if(!e.dead&&(mode==='play'||mode==='menu')){let w=speed(e)*dt;const x=e.x,z=e.z;
   if(e.cross){const a=e.o-e.lane;if(Math.abs(a)<=w)e.o=e.lane,e.cross=false;else e.o-=Math.sign(a)*w}else e.s-=w;settle(e);
   const f=w>0?Math.atan2(e.x-x,e.z-z):Math.atan2(me.x-e.x,me.z-e.z);e.yaw+=Math.atan2(Math.sin(f-e.yaw),Math.cos(f-e.yaw))*(1-Math.exp(-dt*7))}
  if(e.k==='bow'&&!e.dead&&mode==='play'&&!(e.ice>0)&&ahead(e)>6&&ahead(e)<30&&inView(e)&&(e.load+=dt/HOW.far)>e.K.far){e.load=0;fx.shot(.2);darts.push({x:e.x,y:e.y,z:e.z,a:0,o:me.o})}
  if(e.dead||e.cross||e.k==='bow'||e.k==='gift'||mode!=='play')continue;const side=Math.abs(e.o-me.o);
  if(e.K.obj){ // roll over a heart to take it; anything else has to be jumped or dodged
   if(ahead(e)>.9||ahead(e)<-.35||(e.k!=='fence'&&side>.85))continue;if(e.k==='heart'){if(alt<1.6)take(e);continue}if(alt>(e.k==='fence'?.75:.6))continue;
   e.dead=true;puff(e.x,e.y+.7,e.z,14,{c:e.k==='fence'?'#a8642f':'#9aa0b4',r:1.4});if(e.k==='keg')boom(e.x,e.y+.6,e.z,1.2,false);ouch(1);continue}
  // landing on a knight bounces the ball off the helmet
  if(ahead(e)<1.7&&ahead(e)>-1&&alt>.7&&!leap&&!e.K.big){if(vy<3){smash(e);vy=7;say('Bonk!',e.x,e.y+3,e.z,'#ffd23f',1.2)}continue}
  if(ahead(e)<1.7&&ahead(e)>-1&&side<1.5&&!leap){if(e.K.big){e.s+=8;e.stun=1;settle(e);ouch(2);continue}e.dead=true;puff(e.x,e.y+1,e.z,8,{k:'smoke',r:1.6,s:3,up:3});if(e.k==='bomb')boom(e.x,e.y+.8,e.z,1.2,false);ouch(e.k==='bomb'?2:1)}}
 for(const q of darts)if((q.a+=dt/1.7)>=1){q.dead=true;if(Math.abs(q.o-me.o)<.75&&alt<1.1){puff(me.x,me.y+1.4,me.z,6,{c:'#e8402f',s:4});ouch(1)}else{score+=15;hud();say('Dodged!',me.x,me.y+3.2,me.z,'#7df3ff',1)}}darts=darts.filter(q=>!q.dead);
 things=things.filter(e=>!e.dead&&ahead(e)>-4);
 for(const a of arrows){let left=dt/a.p.T,n=Math.ceil(left/.03);for(let i=0;i<n&&!a.dead;i++){
   // an arrow that was aimed at someone keeps following them, so moving targets feel fair
   if(a.p.to&&!a.p.to.dead&&!a.side&&a.t<1){const e=a.p.to,k=.12*a.t;a.p.x=mix(a.p.x,e.x,k);a.p.z=mix(a.p.z,e.z,k)}
   const t=a.t+left/n,h=meet(a.p,a.t,t,0);a.t=t;if(h||(t>=1&&!a.p.void)){land(a,h);if(!a.shot.el&&(h||!a.side)){a.shot.el=true;element(a,h)}}else if(t>2.4){a.dead=true;if(!a.side)combo=0}}
  a.tr.push(at(a.p,a.t));if(a.tr.length>9)a.tr.shift()}
 arrows=arrows.filter(a=>!a.dead);
 for(const b of bits){b.a+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(b.k==='smoke'){b.vx*=.94;b.vz*=.94;b.vy*=.95}else if(b.k!=='flash'){b.vy-=18*dt;b.rot+=dt*9}}
 bits=bits.filter(b=>b.a<b.l);for(const t of texts)t.a+=dt;texts=texts.filter(t=>t.a<1)}
const fx_=f=>{if(mode==='play')f()};
const near01=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-dt*k));
// is it on the screen? Archers only draw their bows while the player can see them
function inView(e){const c=on(D,me.o*.6),h=view.h+view.turn,o=view.h+view.turn*.85,x=e.x-c.x+Math.sin(o)*6,z=e.z-c.z-Math.cos(o)*6,w=W||390,f=Math.min((H||800)*.86,w*1.9)/zoom;return Math.abs(x*Math.cos(h)+z*Math.sin(h))<(x*Math.sin(h)-z*Math.cos(h))*(w/2-14)/f}
function camera(dt){ // runs on real time so slow motion never drags the pull or the zoom
 if(want>pull)pull=Math.min(want,pull+dt/S.draw);else pull=mix(pull,want,1-Math.exp(-dt*18));
 const z=S.calm?1.25:S.zoom,p=pull*pull*(3-2*pull),goal=mix(1,z,p)*(air&&!S.calm?1.16:1);zoom+=(goal-zoom)*(1-Math.exp(-dt*(goal>zoom?(pull>.03?16:4):3.2/S.back)));
 punch*=Math.exp(-dt*4);shake*=Math.exp(-dt*7);flash*=Math.exp(-dt*4);
 // look into the bend: towards a point a little way along the path
 const a=on(D+8),b=on(D-1.5),h=Math.atan2(a.x-b.x,-(a.z-b.z));let dh=Math.atan2(Math.sin(h-view.h),Math.cos(h-view.h));
 const up=Math.atan2(get(T.y,D+13)-get(T.y,D),13),roll=S.calm?0:clamp(-get(T.k,D+3)*1.7*Math.min(1,v/5),-.13,.13)*(1-pull*.6);
 if(!view.ready){Object.assign(view,{h,y:me.y,roll,tip:up,turn:0,ready:true});dh=0}
 view.h+=dh*(1-Math.exp(-dt*3.2));view.y=near01(view.y,me.y,air?3.2:7,dt);view.roll=near01(view.roll,roll,3,dt);view.tip=near01(view.tip,up*.8,2.5,dt);view.turn=near01(view.turn,aim*Math.min(1,pull*2.2)*(S.calm?.4:.55),drag?9:5,dt);
 view.lift=near01(view.lift,air&&!S.calm?1:0,air?3:2,dt);
 view.swing=mode==='play'?near01(view.swing,0,1.7,dt):mode==='menu'?.17+.13*Math.sin(bob*.22):mode==='won'?near01(view.swing,.14,1,dt):view.swing}
