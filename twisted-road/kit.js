/* Art and small helpers shared with the main game: shapes, knights, village pieces, effects.
 * Copied from ../bow-game-test/index.html, so the sample looks the same. The level itself is in game.js. */
const $=i=>document.getElementById(i), cv=$('c'), ov=$('o'), g=ov.getContext('2d');
const clamp=(v,a,b)=>v<a?a:v>b?b:v, mix=(a,b,t)=>a+(b-a)*t, rnd=(a,b)=>a+Math.random()*(b-a), TAU=Math.PI*2;
const S={draw:.55,len:170,zoom:1.7,back:.3,reach:30,bend:.6,assist:1.7,blast:1.7,calm:matchMedia('(prefers-reduced-motion:reduce)').matches};
/* v: walking speed, h: height, sh: has a shield, hp: hits, far: seconds between shots, obj: not a knight, get: shoot it to collect it */
const KIND={man:{v:1.5,h:2.3,pts:10},run:{v:3.4,h:1.9,pts:15},shield:{v:1.2,h:2.4,pts:25,sh:1},hide:{v:0,h:2.6,pts:30},bomb:{v:2.1,h:2.2,pts:15},bow:{v:0,h:2.2,pts:20,far:4.6},
 boss:{v:.8,h:4.2,pts:150,sh:1,hp:3,big:1},king:{v:.7,h:5,pts:400,sh:1,hp:5,big:1},keg:{v:0,h:1.3,obj:1,pts:10},fence:{v:0,h:1.4,obj:1},rock:{v:0,h:1.1,obj:1},ball:{v:4,h:1.2,obj:1},heart:{v:0,h:1.7,obj:1,get:1},gift:{v:0,h:3.2,obj:1,get:1}};
const UPS={
 fire:['Fire arrows','Hits leave flames that burn any knight who walks in',2,'<path d="M28 50C12 50 9 36 17 26c1 5 4 6 5 6C20 20 26 12 32 6c-1 9 5 12 9 19 6 11 1 25-13 25z" fill="#ff7a1f"/><path d="M28 48c-7 0-8-8-1-15 0 4 7 5 7 10 0 3-2 5-6 5z" fill="#ffd23f" stroke-width="2"/>'],
 ice:['Ice arrows','Hits freeze nearby knights, and frozen shields can’t block',2,'<path d="M28 6L40 22 34 50H22L16 22z" fill="#8fe3ff"/><path d="M16 22l12 6 12-6M28 28v22"/><path d="M8 34l5 12M48 34l-5 12"/>'],
 triple:['Triple shot','Every pull fires three arrows',1,'<path d="M28 50V8M22 15l6-8 6 8M14 48L8 16M4 23l4-8 8 5M42 48l6-32M40 20l8-5 4 8" stroke-width="4"/>'],
};

/* ---------- renderer and light ---------- */
const T3=THREE, INK='#2a1748';
const scene=new T3.Scene(),lens=new T3.PerspectiveCamera(50,1,.3,420),rig=new T3.Group();scene.add(rig);
const hemi=new T3.HemisphereLight('#e8f1ff','#a7b35a',1.55);scene.add(hemi);
const gl=new T3.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
gl.shadowMap.enabled=true;gl.shadowMap.type=T3.PCFSoftShadowMap;
const paint=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;return t};
const sun=new T3.DirectionalLight('#ffe9b5',3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;
Object.assign(sun.shadow.camera,{left:-24,right:24,top:26,bottom:-26,near:1,far:75});scene.add(sun,sun.target);
const glow=new T3.PointLight('#ffa63d',0,16,1.3);scene.add(glow);
const haloT=paint(128,128,(c,w)=>{const q=c.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'#fff');q.addColorStop(.25,'#ffffff99');q.addColorStop(.6,'#ffffff22');q.addColorStop(1,'#fff0');c.fillStyle=q;c.fillRect(0,0,w,w)});
const halo=(c,o,x,y,z,k)=>{const m=new T3.Sprite(new T3.SpriteMaterial({map:haloT,color:c,opacity:o,transparent:true,blending:T3.AdditiveBlending,depthWrite:false,fog:false}));m.position.set(x,y,z);m.scale.setScalar(k);scene.add(m);return m};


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

const model=(geo,mat)=>({geo,mat}); // a village piece that game.js draws many times
const mossy=new T3.MeshStandardMaterial({vertexColors:true,roughness:.95}),ico=new T3.IcosahedronGeometry(1,2),lob=ball(1,14);
const oaks=model(join([[tube(.2,.36,1.7,9),'#7c4a24',0,.8,0],[tube(.09,.14,.9,7),'#7c4a24',.4,1.500,0,0,0,-.8],[lob,'#4c8f28',0,2.3,0,0,0,0,1.5,.95,1.5],[lob,'#5aa32e',-.85,2.55,.45,0,0,0,.85,.75,.85],[lob,'#5aa32e',.9,2.6,.3,0,0,0,.85,.75,.85],[lob,'#6fb937',0,3.200,.1,0,0,0,1.150,.85,1.150],[lob,'#8ccf48',-.25,3.700,.3,0,0,0,.65,.45,.65],[lob,'#5aa32e',.1,2.4,1,0,0,0,.8,.65,.65]]),mossy,60,true);
const pines=model(join([[tube(.17,.28,1,8),'#6f4120',0,.5,0],...[[1.45,1.5,1.45,'#2f7a35'],[1.18,1.4,2.250,'#3a8c3c'],[.88,1.250,3,'#4a9f43'],[.55,1,3.700,'#63b64c']].map(([a,h,y,c])=>[new T3.ConeGeometry(a,h,9),c,0,y,0])]),leaf,60,true);
const rocks=model(join([[ico,'#a9a598',0,.35,0,.3,0,.1,.85,.62,.75],[ico,'#c2beb0',.75,.22,.25,0,1,0,.45,.35,.42],[ico,'#949083',-.65,.18,.35,0,2,0,.36,.28,.34]]),leaf,40,true);
const bushes=model(join([[lob,'#4c8f28',0,.35,0,0,0,0,.8,.55,.7],[lob,'#5fa831',.5,.3,.2,0,0,0,.5,.42,.5],[lob,'#74bd3a',-.3,.55,.2,0,0,0,.5,.4,.45],...[[.1,.7,.55],[-.5,.6,.5],[.6,.5,.6],[.2,.4,.7]].map(q=>[ball(.07,7),'#e8402f',...q])]),mossy,40,true);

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
for(const k in KIND)LOOK[k]?.forEach((L,i)=>cache[k+i]=knight(L,k));
/* village pieces along the track, each joined into one mesh and drawn many times */
const WOOD='#a9682f',WOODD='#7c481f',WOODL='#cd8f4d',STONE=['#b9b4a6','#cbc6b7','#a39e92'],TILE_R='#ee7a2b',TILE_D='#c9571c',PI2=Math.PI/2;
const log=(x,y,z,r,h,rx=0,rz=0,c=WOOD)=>[[tube(r*.94,r,h,9),c,x,y,z,rx,0,rz]];
const roof=(w,h,d,y,o=.28)=>{const L=[[cut(s=>{s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h)},d,.03),'#f0dcb0',0,y,0]],a=Math.atan2(h,w/2),len=Math.hypot(h,w/2)+o;for(const k of[-1,1])for(let i=0;i<4;i++){const t=(i+.5)/4;for(let j=0;j<5;j++)L.push([slab(len/4+.1,.13,(d+.5)/5-.03,.03),(i+j)%3?TILE_R:TILE_D,k*(w/2+o*.7)*(1-t),y-o*.5+(h+o*.6)*t+.1,(j-2)*(d+.5)/5,0,0,-k*(a-.12)])}L.push([slab(.26,.2,d+.6,.06),TILE_D,0,y+h+.12,0]);return L};
const palis=model(join([-1.5,-.9,-.3,.3,.9,1.5].flatMap((z,i)=>[...log(0,.95+(i%3)*.09,z,.31,1.9,0,0,i%2?WOOD:'#b8763a'),[new T3.ConeGeometry(.3,.5,9),WOODL,0,2.140+(i%3)*.09,z]]).concat([[slab(.16,.2,3.5,.03),WOODD,.3,.7,0],[slab(.16,.2,3.5,.03),WOODD,.3,1.4,0],[slab(.16,.2,3.5,.03),WOODD,-.3,1.4,0],[slab(.16,.2,3.5,.03),WOODD,-.3,.7,0]])),toy,80,true);
const huts=model(join([[slab(3.5,.5,3.1,.1),STONE[2],0,.25,0],[slab(3,2,2.700,.05),'#f6e3b8',0,1.4,0],...[-1.45,1.45].flatMap(x=>[-1.3,1.3].map(z=>[slab(.28,2.1,.28,.05),WOODD,x,1.45,z])),[slab(3.1,.22,.2,.04),WOODD,0,2.35,1.36],[slab(1,1.5,.16,.05),WOOD,-.55,1.2,1.4],[tube(.5,.5,.16,16),WOOD,-.55,1.95,1.4,PI2],[ball(.07,8),GOLD,-.22,1.2,1.52],[slab(.8,.7,.14,.04),WOODD,.8,1.55,1.4],[slab(.6,.5,.14,.02),'#ffe07a',.8,1.55,1.44],[slab(.6,1.5,.6,.05),STONE[0],1,3.5,-.6],[slab(.75,.2,.75,.05),STONE[2],1,4.25,-.6],...roof(3.2,1.65,2.900,2.4)]),toy,14,true);
const towers=model(join([...[-1,1].flatMap(x=>[-1,1].flatMap(z=>log(x*1.02,2.200,z*1.02,.2,4.5,-z*.09,x*.09))),...[[0,1.1,.1],[0,-1.1,-.1]].flatMap(([x,z,q])=>[[slab(.18,2.6,.14,.03),WOODD,x,1.7,z,0,0,.75],[slab(.18,2.6,.14,.03),WOODD,x,1.7,z+q*.6,0,0,-.75]]),[slab(2.9,.26,2.9,.05),WOODL,0,4.4,0],...[-1.35,1.35].flatMap(p=>[[slab(2.9,.75,.16,.04),WOOD,0,4.95,p],[slab(.16,.75,2.9,.04),WOOD,p,4.95,0]]),...[-1.2,1.2].flatMap(x=>[-1.2,1.2].flatMap(z=>log(x,5.6,z,.1,2.4,0,0,WOODD))),[new T3.ConeGeometry(2.3,1.7,4),TILE_R,0,7.4,0,0,Math.PI/4],[new T3.ConeGeometry(2.42,.5,4),TILE_D,0,6.72,0,0,Math.PI/4],[tube(.05,.05,1.3,6),WOODD,0,8.7,0],[slab(.95,.55,.05,.02),'#e0382c',.5,9,0],[slab(1,1.5,.06,.02),'#e0382c',0,4.1,1.47],[cut(rays(.32,.17,8),.02,.01),GOLD,0,4.25,1.53]]),toy,12,true);
const guns=model(join([[tube(1.5,1.65,.35,18),STONE[1],0,.17,0],[tube(1.25,1.35,.3,18),WOOD,0,.48,0],[loop(1.3,.07,22),'#565d6e',0,.5,0,PI2],...[-.55,.55].flatMap(x=>[[slab(.2,.8,1.5,.06),WOODD,x,.95,0],[tube(.42,.42,.16,14),WOOD,x*1.35,.95,.1,0,0,PI2],[tube(.14,.14,.24,10),GOLD,x*1.35,.95,.1,0,0,PI2]]),[tube(.36,.5,2,16),'#4a5163',0,1.45,.45,PI2-.3],[loop(.38,.1,16),'#5f687e',0,1.74,1.38,-.3],[ball(.5,14),'#4a5163',0,1.15,-.5],[loop(.46,.06,16),GOLD,0,1.4,.3,-.3],...[[1.7,.24,.7],[2.1,.24,.4],[1.75,.24,.2],[1.85,.58,.45]].map(q=>[ball(.25,10),'#3d4354',...q])]),toy,12,true);
const vaults=model(join([[tube(1.5,1.4,1.5,16),WOOD,0,.8,0],...Array.from({length:12},(_,i)=>[slab(.1,1.55,.1,.02),WOODD,Math.cos(i*TAU/12)*1.5,.8,Math.sin(i*TAU/12)*1.5,0,-i*TAU/12]),[loop(1.53,.1,24),'#6a7288',0,.35,0,PI2],[loop(1.57,.12,24),'#6a7288',0,1.4,0,PI2],[ball(1.4,18),'#f2a81d',0,1.35,0,0,0,0,1,.55,1],...Array.from({length:34},(_,i)=>{const a=i*2.4,q=Math.sqrt(i/34)*1.25;return[tube(.2,.2,.07,10),i%3?GOLD:'#ffe27a',Math.cos(a)*q,1.4+.74*Math.sqrt(Math.max(0,1-(q/1.4)**2)),Math.sin(a)*q,Math.sin(i)*.6,0,Math.cos(i*2)*.6]}),...[[1.9,.05,.5],[1.7,.05,1.1],[-1.8,.05,.8]].map(q=>[tube(.2,.2,.08,10),GOLD,...q])]),shiny,12,true);
const tents=model(join([...Array.from({length:10},(_,i)=>{const a0=i*TAU/10;return[new T3.CylinderGeometry(.12,1.7,2.7,3,1,false,a0,TAU/10),i%2?'#f5e6c4':'#d8402f',0,1.35,0]}),[tube(.05,.05,1,6),WOODD,0,3,0],[slab(.7,.4,.04,.015),GOLD,.36,3.25,0],[new T3.ConeGeometry(.5,1.4,3),'#5a2a1c',0,.7,1.12,-.42],...Array.from({length:7},(_,i)=>[ball(.17,7),STONE[i%3],Math.cos(i*TAU/7)*.5+.3,.1,Math.sin(i*TAU/7)*.5+2.6]),...log(.3,.2,2.6,.09,.8,PI2,.5,WOODD),...log(.3,.26,2.6,.09,.8,PI2,-.7,WOODD),[new T3.ConeGeometry(.24,.7,7),'#ff9a1f',.3,.55,2.6],[new T3.ConeGeometry(.13,.45,7),'#ffe45c',.3,.5,2.68]]),toy,12,true);
const crates=model(join([[slab(.9,.9,.9,.05),WOODL,0,.45,0],...[-1,1].flatMap(x=>[[slab(.14,.96,.98,.03),WOODD,x*.4,.46,0],[slab(.98,.14,.98,.03),WOODD,0,.46+x*.38,0]]),[slab(.7,.7,.7,.05),WOOD,.75,.35,.35,0,.5],[slab(.14,.74,.76,.03),WOODD,.75,.36,.35,0,.5]]),toy,30,true);
const logs=model(join([[-.36,.27],[.36,.27],[0,.86]].flatMap(([x,y])=>[[tube(.31,.31,2.1,11),WOODD,x,y,0,PI2],[tube(.27,.27,2.14,11),'#e2b071',x,y,0,PI2],[tube(.15,.15,2.16,9),'#c98f50',x,y,0,PI2]])),toy,30,true);
const stumps=model(join([[tube(.42,.58,.6,10),WOODD,0,.3,0],[tube(.38,.38,.04,12),'#e2b071',0,.62,0],[tube(.2,.2,.05,10),'#c98f50',0,.63,0],...log(.25,1.05,0,.05,1.1,0,-.5,WOODL),[slab(.42,.26,.07,.02),'#aeb7c9',.02,.75,0,0,0,-.5]]),toy,30,true);
const castle=model((()=>{const L=[],G=STONE,crown=(x,z,r,y,n,w=.7)=>{for(let i=0;i<n;i++){const a=i*TAU/n;L.push([slab(w,.95,.5,.08),G[i%2],x+Math.cos(a)*r,y,z+Math.sin(a)*r,0,PI2-a])}},
 stones=(x,z,r0,r1,h,n)=>{for(let i=0;i<n;i++){const t=(i+.5)/n,a=i*2.4;if(Math.sin(a)<-.3)continue;const r=mix(r0,r1,t)+.02;L.push([slab(.95,.5,.22,.07),G[(i*7)%3],x+Math.cos(a)*r,h*t,z+Math.sin(a)*r,0,PI2-a])}};
 L.push([slab(20,6.500,2.600,.12),G[0],0,3.250,0]);for(let r=0;r<7;r++)for(let i=0;i<13;i++)if((r*5+i*3)%4)L.push([slab(1.300,.7,.2,.07),G[(r*3+i)%3],(i-6)*1.520+(r%2?.7:0),.5+r*.88,1.32]);for(let i=-7;i<8;i++)L.push([slab(.9,1.050,1.200,.1),G[Math.abs(i)%2],i*1.330,7,.7]);
 for(const[x,z,r,h]of[[-10.500,.4,2.500,9.500],[10.500,.4,2.500,9.500],[-3.900,.9,1.700,8.600],[3.900,.9,1.700,8.600]]){L.push([tube(r,r*1.16,h,18),G[0],x,h/2,z],[tube(r*1.3,r*1.02,.9,18),G[1],x,h+.3,z],[loop(r*1.31,.13,22),WOODD,x,h+.3,z,PI2]);stones(x,z,r*1.16,r,h,24);crown(x,z,r*1.18,h+1.1,10);L.push([tube(r*.86,r*.9,1.900,14),'#f6e3b8',x,h+1.500,z],[new T3.ConeGeometry(r*1.32,r*1.75,16),TILE_R,x,h+2.4+r*.87,z],[new T3.ConeGeometry(r*1.42,r*.45,16),TILE_D,x,h+2.4+r*.2,z],[ball(.26,8),GOLD,x,h+2.500+r*1.75,z],[tube(.06,.06,1.800,6),WOODD,x,h+3.300+r*1.75,z],[slab(1.500,.85,.08,.02),'#e0382c',x+.8,h+3.800+r*1.75,z]);L.push([slab(.5,1.200,.3,.06),'#3b3344',x,h*.62,z+r*1.07])}
 // the keep
 L.push([slab(8,13,6,.15),G[1],0,6.500,-4.500],[slab(8.800,.8,6.800,.12),WOODD,0,13,-4.500],[slab(7.200,2.600,5.400,.08),'#f6e3b8',0,14.500,-4.500]);for(let i=0;i<30;i++)L.push([slab(1.200,.62,.2,.07),G[(i*5)%3],-3.200+(i%5)*1.600+(Math.floor(i/5)%2?.3:-.2),7.600+Math.floor(i/5)*.9,-1.45]);
 for(const x of[-3.500,-1.200,1.200,3.500])L.push([slab(.35,2.700,.3,.05),WOODD,x,14.500,-1.75]);for(const x of[-2.35,0,2.35])L.push([slab(1,1.300,.2,.05),WOODD,x,14.500,-1.76],[slab(.7,1,.2,.03),'#ffe07a',x,14.500,-1.7]);
 for(let i=0;i<5;i++)L.push([new T3.CylinderGeometry(5.900-i*1.150,6.700-i*1.150,1.150,4),i%2?TILE_D:TILE_R,0,16.200+i*1.080,-4.500,0,Math.PI/4,0,1,1,.82]);L.push([ball(.55,12),GOLD,0,21.900,-4.500],[tube(.08,.08,3,6),WOODD,0,23,-4.500],[slab(2.400,1.300,.1,.02),'#e0382c',1.250,23.800,-4.500]);
 // gate and banners
 L.push([slab(4.700,5.300,.7,.12),G[2],0,2.650,1.500],[slab(3.300,3.300,.5,.06),WOOD,0,1.650,1.850],[tube(1.650,1.650,.5,22),WOOD,0,3.300,1.850,PI2]);for(let i=-2;i<3;i++)L.push([slab(.1,4.300,.12,.02),WOODD,i*.62,2.300,2.12]);for(const y of[1,2.900])L.push([slab(3.350,.28,.14,.03),'#565d6e',0,y,2.17]);L.push([loop(.3,.07,12),GOLD,.5,2,2.3],[loop(.3,.07,12),GOLD,-.5,2,2.3]);
 for(const x of[-7.200,7.200])L.push([slab(1.700,3.600,.1,.03),'#e0382c',x,4.100,1.550],[slab(1.900,.2,.2,.04),GOLD,x,5.950,1.6],[cut(rays(.6,.33,10),.03,.02),GOLD,x,4.300,1.68]);return join(L)})(),toy);
const HEARTS=s=>{s.moveTo(0,-.62);s.bezierCurveTo(-.95,.02,-.8,.72,-.38,.72);s.bezierCurveTo(-.14,.72,0,.55,0,.4);s.bezierCurveTo(0,.55,.14,.72,.38,.72);s.bezierCurveTo(.8,.72,.95,.02,0,-.62)};
const PROP={ball:()=>join([[ball(.5,16),'#343a4d',0,0,0],[tube(.16,.18,.16,10),'#8d98b8',0,.5,0],[tube(.035,.035,.26,6),'#f1e2c4',.03,.66,0,0,0,-.35],[ball(.12,8),'#ffb02e',.09,.82,0],[loop(.5,.05,18),'#e8402f',0,0,0,PI2]]),
 heart:()=>{const q=plate(HEARTS,.22,.1);q.translate(0,0,-.11);return join([[q,'#f0342f',0,0,0],[ball(.11,8),'#ffd0cc',-.36,.42,.2]])},
 gift:()=>join([[ball(.95,18),'#e8402f',0,3.5,0,0,0,0,1,1.12,1],...[0,1,2].map(i=>[loop(.965,.05,26),'#ffd23f',0,3.5,0,0,i*Math.PI/3,0,1,1.12,1]),[new T3.ConeGeometry(.2,.28,10),'#ffd23f',0,2.4,0],...[-1,1].flatMap(x=>[-1,1].map(z=>[tube(.02,.02,1,5),'#f5e6c4',x*.22,1.85,z*.22,-z*.35,0,x*.35])),[slab(1.05,.95,1.05,.06),WOODL,0,.95,0],...[-1,1].flatMap(x=>[[slab(.15,1.02,1.12,.03),WOODD,x*.45,.95,0],[slab(1.12,.15,1.12,.03),WOODD,0,.95+x*.41,0]])]),
 keg:()=>join([[new T3.LatheGeometry([[0,0],[.44,0],[.56,.35],[.6,.62],[.56,.9],[.44,1.25],[0,1.25]].map(p=>new T3.Vector2(...p)),20),'#e8402f',0,0,0],[ringG(.575,.045),INK,0,.33,0,Math.PI/2],[ringG(.575,.045),INK,0,.93,0,Math.PI/2],[plate(s=>{s.moveTo(.1,.26);s.lineTo(-.16,-.03);s.lineTo(-.01,-.03);s.lineTo(-.09,-.27);s.lineTo(.18,.07);s.lineTo(.03,.07);s.lineTo(.1,.26)},.04,.012),'#ffd23f',0,.63,.58],[tube(.03,.03,.3,6),'#f1e2c4',.04,1.37,0,0,0,-.3],[ball(.085,8),'#ffe27a',.09,1.53,0]]),
 fence:()=>join([-2,-1,0,1,2].flatMap(i=>[[slab(.42,1.2,.14,.03),i%2?'#b9743a':'#d08a4a',i*.52,.6,0,0,0,i*.012],[new T3.ConeGeometry(.29,.32,4),i%2?'#b9743a':'#d08a4a',i*.52,1.34,0,0,Math.PI/4,0,1,1,.35]]).concat([[slab(2.7,.2,.12,.03),'#87502a',0,.92,.12],[slab(2.7,.2,.12,.03),'#87502a',0,.4,.12]],[-2,-1,0,1,2].flatMap(i=>[[ball(.045,6),'#5b6280',i*.52,.92,.19],[ball(.045,6),'#5b6280',i*.52,.4,.19]]))),
 wall:()=>{const L=[[slab(2.8,1.75,.55,.05),'#8b8578',0,.88,0]],C=['#b9b4a6','#cbc6b7','#a39e92'];for(let r=0;r<4;r++)for(let i=0;i<4;i++){const x=-1.12+i*.75+(r%2?-.0:0),w=r%2&&(i===0||i===3)?.5:.7;L.push([slab(w,.4,.72,.05),C[(r*2+i)%3],r%2?[-1.24,-.42,.42,1.24][i]:x,.22+r*.44,0])}for(let i=-1;i<2;i++)L.push([slab(.62,.36,.74,.06),C[i+1],i*1.12,1.95,0]);return join(L)}};

const mount=new T3.Group();mount.position.set(0,1.5,.4);mount.scale.setScalar(1.04);rig.add(mount);
mount.add(mesh(join([[slab(.17,.13,1.15,.04),'#7a4524',0,-.1,.25],[slab(.05,.05,1.1,.02),GOLD,0,-.035,.25],[pill(.1,.12),INK,0,-.02,-.42,0,0,Math.PI/2]])));
const wood=new T3.MeshStandardMaterial({color:'#e0382a',roughness:.35}),limbs=[-1,1].map(()=>{const m=new T3.Mesh(new T3.BufferGeometry(),wood);m.castShadow=true;mount.add(m);return m});
const caps=[-1,1].map(()=>{const m=mesh(join([[ball(.075,12),GOLD,0,0,0]]),shiny);mount.add(m);return m});
const cordM=new T3.MeshStandardMaterial({color:'#fffdf5',roughness:.8}),cords=[0,1].map(()=>{const m=new T3.Mesh(tube(.012,.012,1,6),cordM);mount.add(m);return m});
const steelTip=mesh(join([[new T3.ConeGeometry(.13,.42,4),'#5d6a94',0,0,-1.95,-Math.PI/2]]),shiny),bombTip=mesh(join([[ball(.09,12),'#e8402f',0,0,-1.6],[ringG(.12,.02),GOLD,0,0,-1.6]]),shiny),sight=mesh(join([[ringG(.17,.022),GOLD,0,.34,-.5],[tube(.018,.018,.2,6),GOLD,0,.12,-.5],[ball(.028,8),'#e8402f',0,.34,-.5]]),shiny);mount.add(sight);
const UP=V3(0,1,0),span=(m,a,b)=>{const d=b.clone().sub(a);m.position.copy(a).addScaledVector(d,.5);m.scale.set(1,d.length(),1);m.quaternion.setFromUnitVectors(UP,d.normalize())};
const arrowG=join([[tube(.026,.026,1.75,8),'#c98a4e',0,0,-.9,Math.PI/2],[new T3.ConeGeometry(.085,.3,10),'#f1f4fb',0,0,-1.87,-Math.PI/2],[tube(.045,.045,.07,10),GOLD,0,0,-1.71,Math.PI/2],...[0,1,2].map(i=>{const a=i*TAU/3+Math.PI/2;return[slab(.02,.13,.36,.008),i?'#e8402f':'#fff',Math.cos(a)*.075,Math.sin(a)*.075,-.24,0,0,a-Math.PI/2]})]);
const nocked=mesh(arrowG,shiny);mount.add(nocked);const fireTip=mesh(join([[new T3.ConeGeometry(.12,.45,7),'#ff7a1f',0,.12,-1.75],[new T3.ConeGeometry(.07,.28,7),'#ffe45c',0,.08,-1.62],[new T3.ConeGeometry(.07,.3,7),'#ff9a2f',.08,.08,-1.88],[new T3.ConeGeometry(.07,.3,7),'#ff9a2f',-.08,.08,-1.9]]),new T3.MeshBasicMaterial({vertexColors:true}),false),iceTip=mesh(join([[new T3.OctahedronGeometry(1,0),'#9be8ff',0,0,-1.95,0,0,0,.12,.12,.34],[new T3.OctahedronGeometry(1,0),'#d8f8ff',.1,.05,-1.72,.4,.4,0,.06,.06,.18],[new T3.OctahedronGeometry(1,0),'#d8f8ff',-.1,.05,-1.72,.4,-.4,0,.06,.06,.18]]),new T3.MeshStandardMaterial({vertexColors:true,roughness:.1,emissive:'#4fc3ff',emissiveIntensity:.5,flatShading:true}),false),boltTip=mesh(join([[plate(s=>{s.moveTo(.05,.2);s.lineTo(-.12,-.02);s.lineTo(-.01,-.02);s.lineTo(-.06,-.2);s.lineTo(.12,.05);s.lineTo(.02,.05);s.lineTo(.05,.2)},.02,.01),'#fff04a',0,.2,-1.45]]),new T3.MeshBasicMaterial({vertexColors:true}),false);
nocked.add(steelTip,bombTip,fireTip,iceTip,boltTip);const extra=[-1,1].map(k=>{const m=mesh(arrowG,shiny);m.rotation.y=-k*.13;m.position.x=k*.05;nocked.add(m);return m});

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
const put=(m,c,...a)=>{if(m.count<m.instanceMatrix.count){m.setMatrixAt(m.count,pose(...a));if(c)m.setColorAt(m.count,KC.set(c));m.count++}},KC=new T3.Color();
const done=m=>{m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true};
const hash=n=>{const s=Math.sin(n*127.1)*43758.5;return s-Math.floor(s)};
const flameM=crowd(new T3.ConeGeometry(.5,1,7).translate(0,.5,0),new T3.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.88,depthWrite:false}),420),iceM=crowd(new T3.IcosahedronGeometry(1,0),new T3.MeshStandardMaterial({color:'#8fe3ff',roughness:.08,transparent:true,opacity:.5,emissive:'#3fb4f0',emissiveIntensity:.35,flatShading:true}),24),shardM=crowd(new T3.ConeGeometry(.16,1,5).translate(0,.5,0),new T3.MeshStandardMaterial({color:'#c9f4ff',roughness:.1,emissive:'#4fc3ff',emissiveIntensity:.35,flatShading:true}),120);flameM.receiveShadow=iceM.receiveShadow=false;
const fireHalo=[0,1,2,3].map(()=>halo('#ff8a2a',0,0,-9,0,1));
const lamps=model(join([...log(0,1,0,.09,2,0,0,WOODD),[tube(.24,.14,.3,8),'#4d5470',0,2.05,0],[ringG(.24,.035),GOLD,0,2.2,0,PI2]]),toy,24,true);
/* colours of each place, and how the village pieces are recoloured for it */
const GREENS=['#4c8f28','#5aa32e','#6fb937','#8ccf48','#5fa831','#74bd3a','#2f7a35','#3a8c3c','#4a9f43','#63b64c','#6bab2c','#a4d94f'],SA=['#b9b4a6','#cbc6b7','#a39e92','#a9a598','#c2beb0','#949083'];
const zip=(a,b)=>Object.fromEntries(a.map((k,i)=>[k,b[i%b.length]]));
const bare=()=>join([[tube(.13,.34,2.6,8),'#3a2a2c',0,1.3,0],...[[.5,2.3,.9,-.8],[-.5,2.1,.9,.9],[.25,2.9,.9,-.35],[-.25,3,.8,.4]].map(([x,y,h,q])=>[tube(.04,.11,h*1.5,6),'#3a2a2c',x,y,0,0,0,q]),[tube(.03,.07,.8,5),'#4a3638',.1,2.5,.4,.8]]);
const START={grass:['#8ecb3c','#7fbd33'],bits:['#6fae2b','#a5dc55','#7cb835','#b4e566'],dirt:['#c79a5e','#ac8049','#ddb57c','#99703e','#e6c58f']};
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