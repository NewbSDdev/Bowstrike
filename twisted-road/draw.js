/* Drawing: the rolling bow, the path tiles, the floating islands, the sky, and everyone on the path. */
// two more places in the style of the main game's five
PLACES.push({...PLACES[0],grass:['#b9dd7a','#a5cf66'],sky:['#4f9fe0','#9ccdf2','#fbd9e6','#ffeef0'],fog:'#fde6ea',hemi:['#fff0f6','#b8c480',1.55],sun:['#ffe6d6',2.9],hills:['#f0b8cc'],fall:['#ff9cc0',-.9,1.3],
 swap:{...zip(GREENS,['#f59ac0','#ffb3d1','#ee82b0','#ffc9de']),'#ee7a2b':'#e0567f','#c9571c':'#b83a63'}},
 {...PLACES[0],grass:['#d6b84a','#c8a63e'],sky:['#4a86c8','#8db8dc','#f3d9b0','#ffe0a0'],fog:'#f9e0b0',hemi:['#fff0dc','#b08a48',1.5],sun:['#ffd79a',3],hills:['#d99a5c'],fall:['#e8702a',-.9,1.4],
 swap:{...zip(GREENS,['#d9541e','#ee7d22','#f2a52c','#c23c1c']),'#ee7a2b':'#8c3f2e','#c9571c':'#6b2c22'}});
scene.fog=new T3.Fog('#f3ecc0',45,190);
/* ---------- the rolling ball with the bow on top ---------- */
const orb=new T3.Group();rig.add(orb);
orb.add(mesh(join([...Array.from({length:8},(_,i)=>[new T3.SphereGeometry(.62,6,18,i*TAU/8,TAU/8),i%2?'#fff3d6':'#e8402f',0,0,0,0,0,PI2]),...[-1,1].flatMap(k=>[[tube(.2,.2,.1,16),GOLD,k*.6,0,0,0,0,PI2],[loop(.4,.035,22),GOLD,k*.48,0,0,0,PI2]])]),shiny));
rig.add(mesh(join([...[-1,1].flatMap(k=>[[slab(.1,.86,.24,.04),'#8a5129',k*.76,.98,0],[ball(.1,10),GOLD,k*.82,.62,0]]),[slab(1.72,.14,.7,.05),'#c98449',0,1.4,.02],[slab(1.78,.08,.12,.03),'#d9402f',0,1.42,.38],[tube(.12,.2,.2,14),'#4d5470',0,1.52,.05]])));
mount.position.set(0,1.75,.1);
let bent=-1,tilt=0;
function redress(){bent=-1;steelTip.visible=bombTip.visible=sight.visible=boltTip.visible=false;for(const m of extra)m.visible=U.triple>0;fireTip.visible=U.fire>0;iceTip.visible=U.ice>0;wood.color.set(U.fire?'#ff6a14':U.ice?'#2fa8f0':'#e0382a')}
function drawBow(){rig.position.set(me.x,me.y,me.z);rig.rotation.set(0,-me.h,-lean,'YXZ');rig.scale.set(1-squash*.5,1+squash,1-squash*.5);orb.position.y=.62;orb.rotation.x=-spun;
 const kick=clamp(cool/.16,0,1),f=new T3.Vector3(0,0,.3-kick*.16);mount.rotation.order='YXZ';mount.rotation.y=me.h-view.h-aim-(plan?bend*S.bend*.3*clamp((plan.d-7)/7,0,1):0);f.applyAxisAngle(UP,mount.rotation.y);mount.position.set(f.x,1.75,f.z);
 tilt=mix(tilt,plan?Math.atan(plan.lift*4+(plan.y-plan.oy)/plan.d):0,.25);mount.rotation.x=tilt;
 if(bent!==pull){bent=pull;const tx=1.12-pull*.2,tz=.1+pull*.36,ny=.12+pull*.85;
  [-1,1].forEach((k,i)=>{limbs[i].geometry.dispose();const c=new T3.CatmullRomCurve3([V3(k*.05,0,-.42),V3(k*.38,.01,-.5+pull*.05),V3(k*.8*(1-pull*.1),.01,-.27+pull*.14),V3(k*(tx-.03),0,tz-.12),V3(k*tx,0,tz)]);
   const t=new T3.TubeGeometry(c,18,.062,8),p=t.attributes.position,sp=c.getSpacedPoints(18);for(let r=0;r<=18;r++)for(let s=0;s<9;s++){const n=r*9+s,q=1.15-.55*r/18,o=sp[r];p.setXYZ(n,o.x+(p.getX(n)-o.x)*q,o.y+(p.getY(n)-o.y)*q,o.z+(p.getZ(n)-o.z)*q)}
   limbs[i].geometry=t;caps[i].position.set(k*tx,0,tz);span(cords[i],V3(k*tx,0,tz),V3(0,.03,ny))});nocked.position.set(0,.03,ny)}
 nocked.visible=cool<=0||!!drag}

/* ---------- places: each has its own colours, blended while the ball is in the air between them ---------- */
const lookAt=s=>LOOKS[ZONES[zoneAt(s)].look];
const C=c=>new T3.Color(c),LOOKS=[ // in the order of PLACES
 {tile:['#a4db55','#86c53d'],trim:'#fff0c8',rock:'#a8865c',mist:'#ffffff',mistGlow:'#a9c8d8'},
 {tile:['#ffdc92','#efc06c'],trim:'#25aebf',rock:'#c9824c',mist:'#ffe9c4',mistGlow:'#d8a878'},
 {tile:['#f2faff','#bfe0f6'],trim:'#3f86d8',rock:'#8fa6c2',mist:'#ffffff',mistGlow:'#a8c4e0'},
 {tile:['#8f7be0','#6f5bc6'],trim:'#7df0d8',rock:'#5d5688',mist:'#6d68b8',mistGlow:'#3a3a80'},
 {tile:['#75606c','#5a4854'],trim:'#ff9a3a',rock:'#4c3a42',mist:'#ff8a4a',mistGlow:'#c8401c'},
 {tile:['#ffe3ec','#f7b9cf'],trim:'#ffffff',rock:'#a88a8c',mist:'#ffffff',mistGlow:'#e8b8cc'},
 {tile:['#f3c25e','#dc9a3c'],trim:'#8c3f2e',rock:'#8f6a48',mist:'#fff3da',mistGlow:'#d8b080'}].map((q,i)=>{const p=PLACES[i];
  return{tile:q.tile.map(C),trim:C(q.trim),rock:q.rock,mist:C(q.mist),mistGlow:C(q.mistGlow),sky:p.sky.map(C),fog:C(p.fog),hemi:[C(p.hemi[0]),C(p.hemi[1]),p.hemi[2]],sun:[C(p.sun[0]),p.sun[1]],hill:C(p.hills[0]),night:p.night?1:0,fall:p.fall,p}});
const skyU={c0:{value:C('#fff')},c1:{value:C('#fff')},c2:{value:C('#fff')},c3:{value:C('#fff')},low:{value:C('#fff')}};
const sky=new T3.Group();scene.add(sky);
sky.add(new T3.Mesh(new T3.SphereGeometry(300,24,24),new T3.ShaderMaterial({side:T3.BackSide,depthWrite:false,fog:false,uniforms:skyU,
 vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 d;uniform vec3 c0,c1,c2,c3,low;void main(){float y=normalize(d).y;vec3 c=mix(low,c3,smoothstep(-.12,.02,y));c=mix(c,c2,smoothstep(.02,.13,y));c=mix(c,c1,smoothstep(.12,.3,y));c=mix(c,c0,smoothstep(.28,.7,y));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'})));
sky.children[0].renderOrder=-5;
const sunHalo=[halo('#fff6d0',.8,-90,95,-200,46),halo('#ffdf8a',.35,-90,95,-199,170)];for(const m of sunHalo){m.material.depthTest=false;m.renderOrder=-4;sky.add(m)}
const starM=new T3.Points(new T3.BufferGeometry().setAttribute('position',new T3.Float32BufferAttribute(Array.from({length:420},(_,i)=>{const a=hash(i)*TAU,y=.08+hash(i+.3)*.85,r=Math.sqrt(1-y*y);return[Math.sin(a)*r*280,y*280,Math.cos(a)*r*280]}).flat(),3)),new T3.PointsMaterial({color:'#fff',size:2.4,sizeAttenuation:false,fog:false,transparent:true,depthWrite:false}));sky.add(starM);
const moon=new T3.Mesh(ball(16,28),new T3.MeshBasicMaterial({color:'#fdf6da',fog:false,transparent:true}));moon.position.set(70,120,-220);sky.add(moon);
// far mountains stay at the horizon and take the colour of the place
const hillM=new T3.MeshBasicMaterial({color:'#fff',fog:false,transparent:true,opacity:.55}),hillG=new T3.Group();sky.add(hillG);
for(let i=0;i<16;i++){const m=new T3.Mesh(new T3.ConeGeometry(1,1,6,1),hillM),a=i*TAU/16+hash(i)*.2;m.position.set(Math.sin(a)*250,-22,Math.cos(a)*250);m.scale.set(38+hash(i+.1)*34,50+hash(i+.5)*56,38);m.rotation.y=i;hillG.add(m)}
function blend(d){let i=zoneAt(d+9),t=0;const Z=ZONES[i];if(i)t=clamp((d+9-Z.at)/18,0,1);t=t*t*(3-2*t);return[LOOKS[ZONES[Math.max(0,i-1)].look],LOOKS[Z.look],i?t:1]}
const mixC=(o,a,b,t)=>o.copy(a).lerp(b,t);
function weather(){const[a,b,t]=blend(D);['c0','c1','c2','c3'].forEach((k,i)=>mixC(skyU[k].value,a.sky[i],b.sky[i],t));mixC(scene.fog.color,a.fog,b.fog,t);skyU.low.value.copy(scene.fog.color);
 mixC(hemi.color,a.hemi[0],b.hemi[0],t);mixC(hemi.groundColor,a.hemi[1],b.hemi[1],t);hemi.intensity=mix(a.hemi[2],b.hemi[2],t);mixC(sun.color,a.sun[0],b.sun[0],t);sun.intensity=mix(a.sun[1],b.sun[1],t);
 mixC(hillM.color,a.hill,b.hill,t);mixC(mistMat.emissive,a.mistGlow,b.mistGlow,t);const n=mix(a.night,b.night,t);starM.material.opacity=n*.9;starM.visible=moon.visible=n>.02;moon.material.opacity=n;for(const m of sunHalo){m.visible=n<.98;m.material.opacity=(m===sunHalo[0]?.8:.35)*(1-n)}return t>.5?b:a}

/* ---------- path tiles: they fly up and click into place ahead of the ball ---------- */
const bodyC='#8f8a86';
const tileM=crowd(join([[slab(1.67,.16,1.69,.05),'#ffffff',0,-.08,0],[slab(1.73,.42,1.7,.04),bodyC,0,-.36,0]]),new T3.MeshStandardMaterial({vertexColors:true,roughness:.7}),400),trimM=crowd(slab(.2,.34,1.72,.06),new T3.MeshStandardMaterial({roughness:.5,emissive:'#fff',emissiveIntensity:.05}),400,true);
tileM.castShadow=true;const padM=crowd(join([-1,0,1].flatMap(i=>[-1,1].map(k=>[slab(1.05,.07,.3,.03),i?'#ffd23f':'#ff8a1f',k*.42,.03,i*.62,0,k*.5,0]))),shiny,8);
const ringM=crowd(join([[loop(2.7,.2,36),GOLD,0,0,0],[loop(2.7,.1,36),'#e8402f',0,0,.17],[loop(2.7,.1,36),'#e8402f',0,0,-.17],...Array.from({length:12},(_,i)=>[ball(.17,8),i%2?'#fff':'#e8402f',Math.cos(i*TAU/12)*2.7,Math.sin(i*TAU/12)*2.7,.2])]),shiny,6,true);
let ROWS=[];function rows(){ROWS=[];const cuts=[];let s=0;for(const q of GAPS){cuts.push([s,q.s]);s=q.s+q.len}cuts.push([s,TOTAL]);for(const[a,b]of cuts){const n=Math.round((b-a)/TILE);for(let i=0;i<n;i++)ROWS.push({s:a+(i+.5)*(b-a)/n,len:(b-a)/n/TILE,edge:i===n-1&&b<TOTAL})}}
function drawPath(){for(const m of[pennyM,tileM,trimM,padM,ringM])m.count=0;const zc=new T3.Color();let lampN=0;
 ROWS.forEach((R,n)=>{const far=R.s-D;if(far<-40||far>112)return;const p=on(R.s),L=lookAt(R.s+.1),slope=Math.atan2(get(T.y,R.s+.8)-get(T.y,R.s-.8),1.6);
  // 1 when still below, 0 when in place
  const j=S.calm?0:clamp((far-70-hash(n)*14)/22,0,1),e=j*j,dip=far>-1&&far<1.2&&!air?-.05:0;
  for(const k of[-1,1]){const c=Math.cos(p.h)*k*.85,q=Math.sin(p.h)*k*.85;put(tileM,L.tile[(n+(k>0))&1],p.x+c,p.y-e*16+dip+(n&1)*.006,p.z+q,slope,-p.h+e*2*k,e*2.4*k,1,1,R.len+Math.abs(get(T.k,R.s))*.9);
   const x=Math.cos(p.h)*k*1.78,z=Math.sin(p.h)*k*1.78;put(trimM,L.trim,p.x+x,p.y+.02-e*20,p.z+z,slope,-p.h,0,1,1,R.len*(1-k*get(T.k,R.s)*1.78)+.01);
   if((L.night||L===LOOKS[4])&&n%6===0&&far>-3&&far<60&&e<.02){const X=p.x+x*1.12,Z=p.z+z*1.12;put(lampM,0,X,p.y,Z,0,0,0,.95);put(flameM,'#ffe04a',X,p.y+2,Z,0,n,Math.sin(bob*12+n)*.15,.32,.62+Math.sin(bob*13+n)*.1,.32);put(flameM,'#ff8a1a',X,p.y+2,Z,.2,n,0,.4,.42,.4);if(lampN<lampHalo.length&&far<34){const h=lampHalo[lampN++];h.visible=true;h.position.set(X,p.y+2.3,Z)}}}
  if(R.edge&&e<.5)put(padM,0,p.x,p.y+.02,p.z,slope,-p.h,0)});
 for(;lampN<lampHalo.length;lampN++)lampHalo[lampN].visible=false;
 for(const q of GAPS){const s=q.s+q.len/2;if(s-D>-20&&s-D<85&&!rings.has(q)){const p=on(s);put(ringM,0,p.x,p.y+q.up+1.5,p.z,0,-p.h,Math.sin(bob*1.2)*.2)}}drawCoins()}
const pennyM=crowd(join([[new T3.CylinderGeometry(.34,.34,.1,18).rotateX(PI2),'#ffc62e',0,0,0],[new T3.CylinderGeometry(.23,.23,.13,16).rotateX(PI2),'#ffe27a',0,0,0]]),new T3.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.3,emissive:'#a86400',emissiveIntensity:.45}),90,true);
function drawCoins(){for(const c of COINS){const a=c.s-D;if(a<-4||c.got)continue;if(a>62)break;const p=on(c.s,c.o);put(pennyM,0,p.x,p.y+c.y+Math.sin(bob*3+c.s*.5)*.06,p.z,0,bob*3+c.s*.25,0,Math.min(1,(62-a)/8))}}
// the end of a level: a chequered banner between two posts
const gate=mesh(join([...[-1,1].flatMap(k=>[...log(k*2.35,2.4,0,.17,4.8,0,0,WOODD),[ball(.26,12),GOLD,k*2.35,4.95,0]]),...Array.from({length:18},(_,i)=>[slab(.5,.5,.08,.02),(i+(i/9|0))%2?'#fff':'#e8402f',(i%9-4)*.5,3.75+(i/9|0)*.5,0])]),toy);scene.add(gate);
const lampM=crowd(lamps.geo,toy,60,true),lampHalo=Array.from({length:8},()=>halo('#ffa040',.5,0,0,0,4));

/* ---------- islands around the path ---------- */
const PIECES={oaks,pines,rocks,bushes,palis,huts,towers,guns,vaults,tents,crates,logs,stumps,castle};
PIECES.isle={mat:leaf,geo:join([[tube(1,.97,.13,18),'#8ecb3c',0,-.065,0],[tube(.98,.8,.22,14),'#a8865c',0,-.24,0],[new T3.ConeGeometry(.8,1.15,9),'#a8865c',0,-.92,0,Math.PI,.3],[new T3.ConeGeometry(.34,.75,7),'#8f7048',.42,-.6,.2,Math.PI],[new T3.ConeGeometry(.3,.6,7),'#8f7048',-.4,-.55,-.25,Math.PI,1]])};
PIECES.plank={mat:toy,geo:join([[slab(.52,.12,1.5,.03),WOODL,0,-.06,0],[slab(.56,.1,.12,.02),WOODD,0,-.15,.6],[slab(.56,.1,.12,.02),WOODD,0,-.15,-.6]])};
PIECES.post={mat:toy,geo:join([...log(0,.45,0,.08,1,0,0,WOODD),[ball(.12,8),GOLD,0,1,0]])};
PIECES.keep={mat:toy,geo:(()=>{const L=[[tube(1.6,1.75,34,16),STONE[0],0,-12.5,0],[tube(2.05,1.65,.8,16),STONE[1],0,4.6,0],[loop(2.05,.12,22),WOODD,0,4.6,0,PI2],[tube(1.4,1.45,1.6,14),'#f6e3b8',0,5.8,0],[new T3.ConeGeometry(2.1,2.6,14),TILE_R,0,7.8,0],[new T3.ConeGeometry(2.25,.7,14),TILE_D,0,6.85,0],[ball(.25,8),GOLD,0,9.2,0],[tube(.05,.05,1.3,6),WOODD,0,9.8,0],[slab(1.1,.65,.06,.02),'#e0382c',.6,10.1,0]];
 for(let i=0;i<54;i++){const a=i*2.4,y=-6+i*.19;L.push([slab(.8,.42,.2,.06),STONE[i%3],Math.cos(a)*1.66,y,Math.sin(a)*1.66,0,PI2-a])}for(let i=0;i<9;i++){const a=i*TAU/9;L.push([slab(.55,.7,.4,.06),STONE[i%2],Math.cos(a)*1.9,5.3,Math.sin(a)*1.9,0,PI2-a])}for(const a of[0,PI2,Math.PI,-PI2])L.push([slab(.4,1,.2,.05),'#3b3344',Math.sin(a)*1.62,2.6,Math.cos(a)*1.62,0,a],[slab(.8,1.8,.08,.02),'#e0382c',Math.sin(a+.8)*1.68,2.7,Math.cos(a+.8)*1.68,0,a+.8]);return join(L)})()};
function recolour(geo,L){const p=L.p,k=new T3.Color(),key=(a,b,c)=>[a,b,c].map(v=>Math.round(v*500)).join();
 const swap=new Map(Object.entries({...p.swap,'#8ecb3c':p.grass[0],'#a8865c':L.rock,'#8f7048':L.rock}).map(([a,b])=>{k.set(a);const q=key(k.r,k.g,k.b);k.set(b);return[q,[k.r,k.g,k.b]]}));
 const q=geo.clone(),A=q.attributes.color,N=q.attributes.normal;for(let i=0;i<A.count;i++){let c=swap.get(key(A.getX(i),A.getY(i),A.getZ(i)))||[A.getX(i),A.getY(i),A.getZ(i)];if(p.snow){const t=clamp((N.getY(i)-.3)*4,0,1);c=[mix(c[0],.93,t),mix(c[1],.97,t),mix(c[2],1,t)]}A.setXYZ(i,...c)}return q}
const DECO=new Map(),ISLANDS=[],DYED={};
const placeAt=s=>{let i=ZONES.length-1;while(i&&s<ZONES[i].at)i--;return ZONES[i].look};
function deco(z,k,s,...a){const id=z+k;if(!DECO.has(id))DECO.set(id,{z,k,list:[]});DECO.get(id).list.push({s,m:pose(...a).clone()})}
function build(){for(const q of DECO.values()){scene.remove(q.m);q.m.dispose()}DECO.clear();ISLANDS.length=0;rows();const zoneAt=placeAt;
 const PT=[];for(let s=0;s<=TOTAL;s+=1.5)PT.push([get(T.x,s),get(T.y,s),get(T.z,s)]);const taken=[...ISLES.map(i=>({...i,r:3.4})),...BLOCKS.map(b=>({...b,r:b.r+.6}))];
 // is there room for an island of radius r here, without touching the path or another island?
 const room=(x,y,z,r,tall)=>PT.every(p=>{const d=Math.hypot(p[0]-x,p[2]-z);return d>r+3||y+tall<p[1]-2||y-r*1.5>p[1]+7})&&taken.every(i=>Math.hypot(i.x-x,i.z-z)>i.r+r+.6||Math.abs(i.y-y)>22);
 let n=0;
 const furnish=(z,s,x,y,Z,r,h,face,big)=>{const items=[];const q=(k,a,d,sc,ry)=>{const X=x+Math.cos(a)*d,ZZ=Z+Math.sin(a)*d;deco(z,k,s,X,y,ZZ,0,ry??hash(n+++.3)*6,0,sc)},f=Math.atan2(face.x-x,face.z-Z);
  if(r>2.9){const k=['huts','towers','guns','vaults','tents'][Math.floor(hash(s*.37+x)*5)];q(k,0,0,r>5?1.35:Math.min(1.1,r/3.4),f)}
  const m=Math.round(r*(big?1.5:1.7));for(let i=0;i<m;i++){const a=i*TAU/m+hash(n+++.1),d=r*(.62+hash(n+++.2)*.2),t=hash(n+++.7);if(r<2.9&&i>2)break;q(t<.36?'oaks':t<.62?'pines':t<.74?'rocks':t<.86?'bushes':['crates','logs','stumps'][n%3],a,d,(t<.62?.62:.8)+hash(n+++.5)*.35)}};
 for(let s=-6;s<TOTAL+(LEVEL.castle?20:0);s+=5.5)for(const k of[-1,1])for(const ring of[0,1]){const u=hash(s*1.3+k*7+ring*3+L*11);if(ring&&u<.35)continue;const r=ring?4.5+u*4:2.2+u*2.4,o=ring?26+hash(s+k)*20:r+3.6+hash(s+k*2)*5,p=on(s,k*o),y=p.y-(ring?1+hash(s+.5)*9-3:.8+hash(s+.5)*3.4),z=zoneAt(s+3);if(!room(p.x,y,p.z,r,ring?9:7))continue;
  taken.push({x:p.x,y,z:p.z,r});ISLANDS.push(1);deco(z,'isle',s,p.x,y,p.z,0,u*6,0,r);furnish(z,s,p.x,y,p.z,r,p.h,on(s),ring)}
 for(const i of ISLES){const z=zoneAt(i.s),k=Math.sign(i.o);deco(z,'isle',i.s,i.x,i.y,i.z,0,i.s,0,i.r);for(let o=2.05;o<Math.abs(i.o)-1.5;o+=.6){const p=on(i.s,o*k);deco(z,'plank',i.s,p.x,p.y-Math.sin((o-2)/(Math.abs(i.o)-3.5)*Math.PI)*.12,p.z,0,-p.h,0)}
  for(const o of[2.1,Math.abs(i.o)-1.8])for(const e of[-.8,.8]){const p=on(i.s+e,o*k),b=on(i.s,o*k);deco(z,'post',i.s,b.x+Math.sin(b.h)*e,b.y,b.z-Math.cos(b.h)*e,0,0,0)}
  const p=on(i.s,i.o+k*2.6);deco(z,hash(i.s)<.5?'bushes':'crates',i.s,p.x,p.y,p.z,0,i.s,0,.8)}
 for(const b of BLOCKS)deco(zoneAt(b.s),'keep',b.s,b.x,b.y,b.z,0,-b.h,0,b.big?1.85:1.05,b.big?1.6:1,b.big?1.85:1.05);
 if(LEVEL.castle){const c=on(TOTAL+3),z=zoneAt(TOTAL);deco(z,'castle',TOTAL,c.x+Math.sin(c.h)*3,c.y-.1,c.z-Math.cos(c.h)*3,0,-c.h,0,.9);deco(z,'isle',TOTAL,c.x+Math.sin(c.h)*6,c.y-.12,c.z-Math.cos(c.h)*6,0,0,0,15)}
 gate.visible=!BOSS;const e=on(END-5);gate.position.set(e.x,e.y,e.z);gate.rotation.set(0,-e.h,0);
 for(const q of DECO.values()){const P0=PIECES[q.k],L=LOOKS[q.z],id=q.z+q.k,geo=DYED[id]??=L.p[q.k]?own(L.p[q.k]):recolour(P0.geo,L);
  q.list.sort((a,b)=>a.s-b.s);q.m=crowd(geo,P0.mat,q.list.length,/keep|plank|post/.test(q.k));q.m.visible=false}decoAt=1e9}
// pieces are modelled with the turns in another order than moving things use
const own=f=>{const o=E.order;E.order='XYZ';const q=f();E.order=o;return q};
let decoAt=1e9;
function drawDeco(){if(Math.abs(D-decoAt)<4)return;decoAt=D;for(const q of DECO.values()){let n=0;for(const i of q.list)if(i.s>D-40&&i.s<D+112)q.m.setMatrixAt(n++,i.m);q.m.count=n;q.m.visible=n>0;if(n)q.m.instanceMatrix.needsUpdate=true}}

/* clouds below the path */
const mistMat=new T3.MeshLambertMaterial({color:'#fff',emissive:'#a9c8d8',emissiveIntensity:.45}),mistM=crowd(join([[ball(1,10),'#fff',0,0,0,0,0,0,5,1.9,3.4],[ball(1,8),'#fff',-4,-.5,.6,0,0,0,3.2,1.3,2.4],[ball(1,8),'#fff',4.2,-.4,-.5,0,0,0,3.6,1.4,2.6],[ball(1,8),'#fff',1.2,1.1,0,0,0,0,2.7,1.5,2]]),mistMat,120);mistM.receiveShadow=false;
function drawMist(){mistM.count=0;const c=new T3.Color(),[a,b,t]=blend(D);mixC(c,a.mist,b.mist,t);for(let i=Math.floor((D-24)/4);i*4<D+140&&mistM.count<120;i++)for(const k of[0,1,2]){const n=i*3+k,s=i*4,p=on(clamp(s,0,TOTAL),(hash(n)-.5)*120);put(mistM,c,p.x+Math.sin(bob*.05+n)*2,p.y-15-hash(n+.4)*13,p.z,0,hash(n+.8)*6,0,1.1+hash(n+.6)*1.7)}}
const flakes=crowd(ball(.05,6),new T3.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.9,fog:false}),130);flakes.receiveShadow=false;
function drawFall(L){flakes.count=0;const f=L.fall;if(!f||S.calm)return;const wrap=(a,c,w)=>((a-c)%w+w)%w-w/2+c;for(let i=0;i<130;i++)put(flakes,f[0],wrap(hash(i)*34+Math.sin(bob*.9+i)*.8,lens.position.x,34),wrap(hash(i+.2)*16+bob*f[1]*(.7+hash(i+.4)*.6),lens.position.y,16),wrap(hash(i+.3)*34,lens.position.z,34),0,0,0,f[2]*(1+hash(i+.7)))}

/* ---------- knights and things to shoot ---------- */
const ICON={};for(const k in UPS){const m=ICON[k]=new T3.SpriteMaterial({transparent:true,fog:false,opacity:0}),i=new Image();i.onload=()=>{m.map=paint(192,192,(c,w)=>c.drawImage(i,0,0,w,w));m.opacity=1;m.needsUpdate=true};
 i.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="-14 -14 84 84"><circle cx="28" cy="28" r="39" fill="#fff" stroke="${INK}" stroke-width="4"/><g fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${UPS[k][3]}</g></svg>`)}
const dolls=new Map();
function doll(e){const G=new T3.Group();scene.add(G);dolls.set(e,G);
 if(e.K.obj){const m=mesh(cache[e.k],/keg|heart/.test(e.k)?shiny:toy);G.add(m);G.m=m;if(e.up){const i=new T3.Sprite(ICON[e.up]);i.scale.setScalar(1.5);i.position.set(0,1,.75);G.add(i)}return G}
 const p=parts(e),b=new T3.Group();G.add(b);b.position.y=p.hip;b.add(mesh(p.body,armor));const f=new T3.Mesh(p.face,p.mat);f.renderOrder=1;b.add(f);G.b=b;G.hip=p.hip;
 G.legs=p.leg.map((q,i)=>{const m=mesh(q,armor);m.position.set((i?1:-1)*p.hipw,p.hip,0);m.rotation.z=i?.09:-.09;G.add(m);return m});
 G.arms=p.arm.map((q,i)=>{const m=mesh(q,armor,false);m.position.set((i?1:-1)*p.sh,p.shy,0);m.rotation.z=(i?1:-1)*.36;b.add(m);return m});
 if(p.shield){const m=mesh(p.shield,armor),B=e.K.big;m.position.set(.03,B?.06:.05,B?.44:.4);b.add(m);G.sh=m;const c=mesh(join([[.02,.17,-.5],[-.03,.06,.55],[.03,-.05,-.6],[-.02,-.15,.4],[.1,.03,1.1],[-.11,-.02,-1.2]].map(([x,y,a])=>[slab(.026,.14,.03,.004),INK,x,y,.06,0,0,a])),toy,false);m.add(c);G.crack=c}
 if(e.k==='bomb'){const m=mesh(cache.keg,shiny);m.scale.setScalar(.42);m.position.set(0,.56,-.02);b.add(m)}
 if(e.k==='bow'){const m=mesh(cache.longbow,shiny);m.position.set(-.13,.16,.3);b.add(m)}
 return G}
function pace(e,G){G.position.set(e.x,e.y,e.z);const q=Math.min(1,e.age*3);G.scale.setScalar(q*(e.K.obj?1:e.K.h/1.08));
 if(e.K.obj)G.rotation.y=-get(T.h,e.s);
 if(e.k==='ball'){G.position.y+=.55;G.m.rotation.x=e.age*7;G.m.scale.setScalar(1.1)}if(e.k==='fence')G.scale.x*=1.25;
 if(e.k==='heart'){G.position.y+=.85+Math.sin(bob*3+e.ph)*.12;G.m.rotation.y=Math.sin(bob*1.6+e.ph)*.7}if(e.k==='gift'){G.position.y+=.15+Math.sin(bob*2+e.ph)*.12;G.rotation.z=Math.sin(bob*1.7+e.ph)*.05}
 if(e.K.obj)return;const w=speed(e)&&mode!=='won'&&mode!=='lost'?Math.sin(bob*(e.k==='run'?16:9)+e.ph):0,h=e.stun>0?1:0;
 G.rotation.y=e.yaw;G.legs[0].rotation.x=w*.7;G.legs[1].rotation.x=-w*.7;
 if(G.sh){G.sh.visible=!e.bare;G.crack.visible=e.guard<(e.K.big?3:OPT.kids||L<8?1:2)}G.b.position.y=G.hip+Math.abs(w)*.03;G.b.rotation.set(e.k==='run'?.16:h*-.22,0,w*.05+h*Math.sin(bob*40)*.08);
 G.arms[0].rotation.x=-.3-w*.45;G.arms[1].rotation.x=e.K.sh&&!e.bare?-.45:-.2+w*.5;if(e.k==='bomb')G.arms[0].rotation.x=G.arms[1].rotation.x=-1.9+w*.1;if(e.k==='bow')G.arms[0].rotation.x=G.arms[1].rotation.x=-.55}

/* ---------- one picture ---------- */
const PV=V3();let F=1;
// from the 3D world to the flat layer: x, y, pixels per metre, and whether it is in front of the camera
function P(x,y,z){PV.set(x,y,z).applyMatrix4(lens.matrixWorldInverse);const d=-PV.z;PV.set(x,y,z).project(lens);return[(PV.x+1)/2*W,(1-PV.y)/2*H,F/Math.max(.5,d),d>.5]}
function label(t,x,y,s,c){g.font=`${s}px "Lilita One",Nunito,sans-serif`;g.textAlign='center';g.lineJoin='round';g.lineWidth=s*.24;g.strokeStyle=INK;g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y)}
const live=[lampM,flameM,iceM,shardM,smokeM,confM,coinM,hatM,trailM,shotsM,dotIn,dotOut],still=[pennyM,tileM,trimM,padM,ringM,mistM,flakes];
const fly=(m,p,q,x,y,z,r,l)=>put(m,0,x,y,z,Math.atan2(q.y-p.y,Math.hypot(q.x-p.x,q.z-p.z)),Math.atan2(-(q.x-p.x),-(q.z-p.z)),0,r,r,l);
function aimLens(){F=Math.min(H*.86,W*1.9)/zoom;lens.aspect=W/H||1;lens.fov=2*Math.atan(H/2/(F*(1+(S.calm?0:punch)*.25)))*180/Math.PI;
 const s=S.calm?0:shake*.09,sw=view.swing,h=view.h+sw*2.6,back=6+(zoom-1)*.8+sw*4.6+view.lift*.9,up=3.75+(zoom-1)*1.6+sw*2+view.lift*.5;
 const o=h+view.turn*.85; // swings round with the aim, so the bow stays in the picture
 const c=on(D,me.o*.6);lens.position.set(c.x-Math.sin(o)*back+rnd(-s,s),view.y+up+rnd(-s,s),c.z+Math.cos(o)*back);
 // on a tall screen the start card covers the lower half, so the picture moves up
 if(mode==='menu'&&W<H)lens.setViewOffset(W,H,0,H*.2,W,H);else lens.clearViewOffset();
 lens.rotation.set(-Math.atan((.2+.03*(zoom-1))*H/F)*(1-sw*.2)+view.tip*.8-sw*.05,-h-view.turn,view.roll*(1-sw),'YXZ');lens.updateProjectionMatrix();lens.updateMatrixWorld();sky.position.copy(lens.position)}
let menuOn=null;
function draw(){if(menuOn!==(mode==='menu')){menuOn=mode==='menu';$('stage').classList.toggle('menu',menuOn)}TIME.value=bob;aimLens();for(const m of live)m.count=0;
 const L=weather();drawPath();drawDeco();drawMist();drawFall(L);drawBow();
 const q=.5,cx=Math.round((me.x+Math.sin(view.h)*11)/q)*q,cz=Math.round((me.z-Math.cos(view.h)*11)/q)*q;sun.target.position.set(cx,me.y,cz);sun.position.set(cx-15,me.y+26,cz+14);
 for(const[e,G]of dolls)if(!things.includes(e)){scene.remove(G);dolls.delete(e)}for(const e of things)pace(e,dolls.get(e)||doll(e));
 for(const b of bits){const q=b.a/b.l;if(b.k==='smoke')put(smokeM,q<.22?'#ffb14a':'#fbf6ff',b.x,b.y,b.z,0,0,0,b.r*(.5+q)*Math.min(1,(1-q)*2.5));
  else if(b.k==='coin')put(coinM,0,b.x,b.y+.15,b.z,0,b.rot,0,.2*Math.min(1,(1-q)*5));
  else if(b.k==='spark')put(trailM,'#ffe27a',b.x,b.y,b.z,Math.atan2(b.vy,Math.hypot(b.vx,b.vz)),Math.atan2(-b.vx,-b.vz),0,.05*(1-q),.05*(1-q),.35*(1-q));
  else if(b.k==='hat')put(hatM,0,b.x,b.y+.2,b.z,b.rot*.6,0,b.rot*.4,b.r*Math.min(1,(1-q)*5));
  else if(b.k==='conf')put(confM,b.c,b.x,b.y,b.z,b.rot,b.rot*.7,b.rot*1.3,b.r*Math.min(1,(1-q)*4))}
 const fl=bits.filter(b=>b.k==='flash');let light=0;FL.forEach((G,i)=>{const b=fl[fl.length-1-i];G.visible=!!b;if(!b)return;const q=b.a/b.l,r=b.r*(1-(1-q)**3);G.position.set(b.x,b.y,b.z);G.scale.setScalar(Math.max(.01,r));
  G.children[0].material.opacity=.55*(1-q);G.children[1].material.opacity=.9*(1-q);G.children[2].material.opacity=1-q*q;const w=G.children[3];w.position.y=-.6/Math.max(.6,r);w.scale.setScalar(1.7);w.material.opacity=.9*(1-q);if(!i){glow.position.set(b.x,b.y+1.2,b.z);light=(1-q)*85}});
 boomHalo.forEach((m,i)=>{const b=fl[fl.length-1-i];m.visible=!!b;if(b){const q=b.a/b.l;m.position.set(b.x,b.y,b.z);m.scale.setScalar(b.r*(3+q*3));m.material.opacity=1-q}});glow.intensity=light;
 const tc=U.fire?['#ff7a1f','#ffc23f']:U.ice?['#7fe0ff','#d8f8ff']:['#ffe27a'];tailHalo.visible=!!arrows.length;if(arrows.length){const a=arrows[arrows.length-1],p=at(a.p,a.t);tailHalo.position.set(p.x,p.y,p.z);tailHalo.material.opacity=.7;tailHalo.material.color.set(tc[0])}
 fireHalo.forEach((m,i)=>{const f=fires[fires.length-1-i];m.visible=!!f;if(f){m.position.set(f.x,f.y+.7,f.z);m.scale.setScalar(f.r*3.2);m.material.opacity=.5*Math.min(1,f.t*1.5)}});
 for(const f of fires){const q=Math.min(1,f.t*1.4)*Math.min(1,f.a*6);for(let i=0;i<16;i++){const a=i*2.4+f.n,o=Math.sqrt((i+.5)/16)*f.r*.7,w=Math.sin(bob*13+i*3)*.22,h=(1.5-o/f.r*.7+w)*q;put(flameM,i%3?'#ff7a1a':'#ffcf3a',f.x+Math.cos(a)*o,f.y+.03,f.z+Math.sin(a)*o,w*.5,i,w*.4,.75*q,h,.75*q)}}
 for(const e of things){if(e.dead||e.K.obj)continue;const h=e.K.h;
  if(e.burn>0)for(let i=0;i<6;i++){const a=i*TAU/6+bob*2,w=Math.sin(bob*15+i*2)*.2;put(flameM,i%2?'#ff7a1a':'#ffd23f',e.x+Math.cos(a)*h*.2,e.y+h*(.15+(i%3)*.22),e.z+Math.sin(a)*h*.2,0,i,w,h*.18,h*(.34+w*.3),h*.18)}
  if(e.ice>0){const q=Math.min(1,e.ice*4);put(iceM,0,e.x,e.y+h*.46,e.z,0,.5,0,h*.36*q,h*.62*q,h*.34*q);for(let i=0;i<6;i++){const a=i*TAU/6+.4;put(shardM,0,e.x+Math.cos(a)*h*.32,e.y,e.z+Math.sin(a)*h*.3,Math.sin(a)*.4,0,Math.cos(a)*-.4,h*.5*q,h*(.24+(i%3)*.1)*q,h*.5*q)}}}
 for(const a of arrows){const p=at(a.p,a.t),b=at(a.p,a.t+.03);fly(shotsM,p,b,p.x,p.y,p.z,1.05,1.05);a.tr.forEach((t,i)=>{const r=.02+i*.011;put(trailM,tc[i%tc.length],t.x,t.y,t.z,0,Math.atan2(p.x-b.x,p.z-b.z),0,r,r,.3+i*.06)})}
 for(const q of darts){const a=dartAt(q),b=dartAt({...q,a:Math.min(1,q.a+.03)});fly(shotsM,a,b,a.x,a.y,a.z,1.1,1.1);for(let i=1;i<5;i++){const c=dartAt({...q,a:Math.max(0,q.a-i*.02)});put(trailM,'#ff5a46',c.x,c.y,c.z,0,0,0,.1-i*.015)}}
 // aim line and landing ring
 const h=plan&&plan.hit,ok=h&&h.e&&(!h.stop||h.e.K.sh),tint=ok&&h.stop?'#7df3ff':ok?'#ffd23f':h?'#d5cfe6':'#ffffff',end=plan&&at(plan,h?plan.end:1),wing=plan?sides(plan):[];
 for(const m of spot)m.visible=!!plan&&(ok||!plan.void&&!h);wings.forEach((m,i)=>{const w=wing[i];m.visible=!!w&&!w.void;if(w){m.position.set(w.x,(ok?h.e.y:w.y)+.1,w.z);m.scale.setScalar(S.blast*.8)}});
 if(plan){dotMat.color.set(tint);const n=24;for(let i=1;i<=n;i++){const t=i/n;if(t>plan.end+.01)break;const p=at(plan,t),z=Math.hypot(p.x-lens.position.x,p.z-lens.position.z);if(t*plan.d<2)continue;const r=.04+z*.0035;put(dotOut,0,p.x,p.y,p.z,0,0,0,r*1.5);put(dotIn,0,p.x,p.y,p.z,0,0,0,r)}
  for(const m of spot){m.position.set(end.x,(ok?h.e.y:plan.y-.2)+.1,end.z);m.scale.setScalar(S.blast)}}
 for(const m of live)done(m);for(const m of still)done(m);gl.render(scene,lens);
 // flat layer: numbers and words
 g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
 if(plan){if(ok){const q=P(end.x,h.e.y,end.z);if(q[3])label(Math.round(plan.d)+' m',q[0],q[1]+Math.max(20,S.blast*q[2]*.25+20),17,'#fff')}
  if(h&&!ok){const v=P(end.x,end.y,end.z),m=9;for(const[w,c]of[[8,INK],[4,'#fff']]){g.lineCap='round';g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(v[0]-m,v[1]-m);g.lineTo(v[0]+m,v[1]+m);g.moveTo(v[0]+m,v[1]-m);g.lineTo(v[0]-m,v[1]+m);g.stroke()}}}
 for(const e of things){if(e.dead)continue;const q=P(e.x,e.y+e.K.h+.9,e.z);
  if(q[3]&&e.K.big){const r=Math.max(5,q[2]*.2);for(let i=0;i<e.K.hp;i++){g.beginPath();g.arc(q[0]+(i-(e.K.hp-1)/2)*r*2.5,q[1],r,0,TAU);g.fillStyle=i<e.hp?'#e8402f':'#fff';g.fill();g.lineWidth=2.5;g.strokeStyle=INK;g.stroke()}}
  if(q[3]&&e.up){const b=P(e.x,e.y,e.z),k=Math.max(15,Math.min(24,b[2]*.55));if(ahead(e)>3)label(UPS[e.up][0],clamp(b[0],62,W-62),b[1]+4,k,'#fff')}
  if(q[3]&&e.k==='bow'&&e.load>e.K.far-1.3&&ahead(e)>2)label('!',q[0],q[1],Math.max(30,q[2]*.9),'#ff5a46');
  // someone close is outside the picture: point to the side they are on
  if(mode==='play'&&!e.K.obj&&!(e.k==='hide'&&!e.go)&&ahead(e)>1&&Math.hypot(e.x-me.x,e.z-me.z)<26&&(!q[3]||q[0]<-6||q[0]>W+6)){const a=Math.atan2(e.x-me.x,-(e.z-me.z))-view.h-view.turn*-1,k=Math.sin(a)>0?1:-1,x=k>0?W-20:20,y=clamp(q[3]?q[1]:H*.4,H*.3,H*.6),b=Math.sin(bob*9)*3;
   g.beginPath();g.moveTo(x+k*(12+b),y);g.lineTo(x-k*(8-b),y-17);g.lineTo(x-k*(3-b),y);g.lineTo(x-k*(8-b),y+17);g.closePath();g.lineJoin='round';g.lineWidth=5;g.strokeStyle=INK;g.stroke();g.fillStyle='#ff5a46';g.fill()}}
 for(const t of texts){const q=P(t.x,t.y+(t.pts?1-(1-t.a)**3:t.a)*1.4,t.z);if(!q[3])continue;g.globalAlpha=Math.min(1,(1-t.a)*3);label(t.t,clamp(q[0],80,W-80),clamp(q[1],130,H-150),Math.min(56,Math.max(20,q[2]*.8))*t.s*Math.min(1,.5+t.a*5),t.c);g.globalAlpha=1}
 if(flash>.02){g.fillStyle=`rgba(232,64,47,${flash*.4})`;g.fillRect(0,0,W,H)}
 $('way').firstChild.style.width=clamp(D/END*100,0,100)+'%'}

/* ---------- loop ---------- */
let dpr=1,last=0,soft=1,lag=0,seen=0;
function fit(){dpr=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;ov.width=Math.round(W*dpr);ov.height=Math.round(H*dpr);gl.setPixelRatio(dpr*soft);gl.setSize(W,H,false)}
function tick(real,quiet){if(!paused){slow-=real;const f=slow>0?.35:air&&pull>.05?.5:1;step(real*f);camera(real)}if(!quiet)draw()}
function frame(t){if(window.twist.stop)return;const gap=t-last,dt=Math.min(.04,gap/1000||0);last=t;
 // on a slow phone, draw fewer pixels first, then simpler shadows
 if(gap<250){lag+=gap;if(++seen===90){if(lag/90>23&&soft>.55){soft-=.2;if(soft<.7){sun.shadow.mapSize.set(1024,1024);sun.shadow.map?.dispose();sun.shadow.map=null}fit()}lag=seen=0}}
 tick(dt);requestAnimationFrame(frame)}
// for testing: read the live state, or step the clock by hand
window.twist={tick,get state(){return{mode,D,v,things,hearts,score,shots,hits,view,me,plan,air,next,arrows,W,H,END,TOTAL}},get T(){return T},get GAPS(){return GAPS},get ISLES(){return ISLES},get BLOCKS(){return BLOCKS},get EVENTS(){return EVENTS},ISLANDS,on,get info(){return gl.info.render},get LEVELS(){return LEVELS},get zones(){return ZONES},get coins(){return[coins,COINS.length,hurts]},get COINS(){return COINS},get alt(){return alt},get lane(){return lane},jump,steer,load(n){open_(n)},begin(z=0){fresh();mark0=z;begin()},setBend,release,shoot(a,p,b){setBend(b);aim=a;pull=want=p;plan=makePlan();fire();pull=want=0;const q=plan;plan=null;return q},peek(a,p,b){const o=[bend,aim,pull];bend=b;aim=a;pull=p;const q=makePlan();[bend,aim,pull]=o;return q},pose(a,p,b){setBend(b);aim=a;drag={id:-1};want=pull=p}};
// moving pieces turn first and tilt second; the ones modelled above were built the other way round, so they are made before the switch
for(const k of['keg','heart','gift','fence','ball'])cache[k]=PROP[k]();cache.rock=join([[ico,'#8d93a8',0,.5,0,.3,0,.1,.8,.68,.72],[ico,'#a9afc2',.45,.3,.3,0,1,0,.42,.38,.4],[ico,'#757b92',-.4,.28,.32,0,2,0,.4,.34,.36]]);
cache.longbow=join([[new T3.TorusGeometry(.27,.02,6,16,Math.PI),'#8a4a1e',0,0,0,0,-PI2,-PI2],[tube(.005,.005,.54,4),'#fffdf5',0,0,0],[arrowG,'#fff',0,0,.34,0,Math.PI,0,.3]]);
E.order='YXZ';
fit();choose(0);new ResizeObserver(()=>{fit();draw()}).observe(cv);
$('play').disabled=false;requestAnimationFrame(frame);
