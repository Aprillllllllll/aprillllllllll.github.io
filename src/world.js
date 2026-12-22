import * as T from 'three'
import {skyDeclarations,oceanAtNight,makeLanterns} from './night.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {locations,places,lanes} from './data.js'
const pi=Math.PI, tau=pi*2
export function makeWorld(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,180)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 const sun=new T.DirectionalLight(0xfff1d3,2.04)
 sun.position.set(-18,32,17)
 sun.castShadow=true
 sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-26,right:26,top:25,bottom:-24,near:1,far:82})
 sun.shadow.normalBias=.035;sun.shadow.bias=-.00024
 const dome=new T.HemisphereLight(0xfffaf2,0xc1e4ff,1.92)
 scene.add(sun,dome)
 const bulbs=[]
 const lit=(m,radius,level=1)=>{m.userData.bulb={radius,level};return m}
 const backlight=new T.DirectionalLight(0xfff0d8,.68);backlight.position.set(5,8,-12);scene.add(backlight)
 let seed=1815
 const rng=()=>((seed=seed*16807%2147483647)-1)/2147483646,pick=a=>a[Math.floor(rng()*a.length)]
 const materials=new Map(),geos=new Map(),staticGroup=new T.Group()
 scene.add(staticGroup)
 const makeMat=color=>{if(!materials.has(color)) materials.set(color,new T.MeshStandardMaterial({color,roughness:.9,flatShading:true}));return materials.get(color)}
 const add=(parent,item,x=0,y=0,z=0)=>{parent.add(item);item.position.set(x,y,z);return item}
 const group=(p,x,y,z,angle=0)=>{const g=add(p,new T.Group(),x,y,z);g.rotation.y=angle;return g}
 const mesh=(g,geo,color,x,y,z)=>{const m=add(g,new T.Mesh(geo,makeMat(color)),x,y,z);m.castShadow=m.receiveShadow=true;return m}
 const geo=(key,f)=>{if(!geos.has(key))geos.set(key,f());return geos.get(key)}
 const box=(g,x,y,z,w,h,d,c,r=0)=>{if(r)return mesh(g,geo([w,h,d,r].join(':'),()=>new RoundedBoxGeometry(w,h,d,1,r)),c,x,y,z)
 const m=mesh(g,geo('b',()=>new T.BoxGeometry()),c,x,y,z);m.scale.set(w,h,d);return m}
 const ball=(g,x,y,z,w,h,d,c,smooth=0)=>{const m=mesh(g,geo('s'+smooth,()=>new T.IcosahedronGeometry(1,smooth)),c,x,y,z);m.scale.set(w,h,d);return m}
 const drum=(g,x,y,z,a,b,h,c,n=10)=>mesh(g,geo([a,b,h,n].join('/'),()=>new T.CylinderGeometry(a,b,h,n)),c,x,y,z)
 function bar(g,a,b,r,c,n=7){const A=new T.Vector3(...a),B=new T.Vector3(...b),m=drum(g,0,0,0,r,r,A.distanceTo(B),c,n);m.position.copy(A).lerp(B,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());return m}
 const ring=(g,x,y,z,r,t,c)=>mesh(g,geo(r+'r'+t,()=>new T.TorusGeometry(r,t,6,32)),c,x,y,z)
 const cream=0xf5efd9,white=0xfcfcf3,dark=0x4c564a,wood=0x80665a,wheat=0xb9ab6a,red=0xb36a6e,sea=0x617d75,leaf=0x758b49,shade=0x596e4c
 const water=mesh(scene,new T.PlaneGeometry(290,290),0x899b78,0,-1.22,0)
 water.rotation.x=-pi/2;water.castShadow=false
 const u={value:0},nighttime={value:0},light={value:0},view={value:new T.Vector2()},moon={value:new T.Vector2()}
 // Water and island geometry use the same shoreline dimensions.
 const islandScale=id=>id===1?1.13:1
 const coast=places.map(id=>new T.Vector3(...locations[id].pos,5.4*islandScale(id)))
 water.material=new T.ShaderMaterial({uniforms:{coast:{value:coast},tm:u,nighttime,light,view,moon},vertexShader:`varying vec3 at;void main(){vec4 pt=modelMatrix*vec4(position,1.);at=pt.xyz;gl_Position=projectionMatrix*viewMatrix*pt;}`,fragmentShader:`
 varying vec3 at;uniform float tm;
 float hash(vec2 p){return fract(sin(dot(p,vec2(31.34,75.17)))*4671.54);}
 ${skyDeclarations}
 uniform vec3 coast[${coast.length}];
 vec3 daylight(vec2 p){
   float shore=1000.;
   for(int i=0;i<${coast.length};i++){
     vec2 offset=(p-coast[i].xy)/vec2(1.09,1.);
     float distanceToIsland=length(offset)-coast[i].z;
     // Round the meeting point of two wave fronts in narrow channels.
     float overlap=max(1.4-abs(shore-distanceToIsland),0.);
     shore=min(shore,distanceToIsland)-overlap*overlap/5.6;
   }
   // Moving swells carry the highlights. Shallow water stays by the coast.
   float x=p.x*.88-p.y*.47;
   float y=p.x*.47+p.y*.88;
   float bend=sin(.54*x-.45*tm)+.46*sin(.91*x+.35*y+.34*tm);
   float phase=1.1*y+.84*bend-.83*tm;
   float swell=.5+.30*sin(.38*y+.65*bend-.43*tm)+.20*cos(phase);
   float shallows=1.-smoothstep(0.,6.8,shore+.44*bend);
   vec3 c=mix(vec3(.075,.48,.75),vec3(.22,.77,.89),swell);
   c=mix(c,vec3(.43,.88,.87),.72*shallows);
   // Broken arcs of foam approach the beach and dissolve at the waterline.
   float wash=shore+.15*bend+.08*sin(3.*x-1.4*tm);
   float foam=smoothstep(.80,.995,cos(4.7*wash+2.05*tm));
   float fade=(1.-smoothstep(.1,2.15,shore))*smoothstep(-.24,.21,shore);
   float patchiness=.53+.27*sin(1.4*x+.9*y-tm)+.20*cos(3.*y+.63*tm);
   float gleam=smoothstep(.87,.998,cos(phase*2.4+.25*sin(3.*x-tm)));
   gleam*=smoothstep(.44,.94,sin(1.75*x+.73*y-.67*tm)*.7+.3*sin(.54*x+.6*tm));
   return mix(c,vec3(.91,1.,.99),.63*foam*fade*patchiness+.29*gleam);
 }
 void main(){
 vec2 p=at.xz;
 vec3 c;
 if(nighttime<=.5){
   c=daylight(p);
 }else{
   float v=sin(p.x*.12+p.y*.15)+.4*cos(p.y*.36-p.x*.1);
   vec2 q=p*vec2(.77,3.3);q.x+=sin(q.y*.21+tm*.57)*.32;q.y+=sin(p.x*.4+tm*.48)*.18;
   float f=hash(floor(q));vec2 a=abs(fract(q)-.5);
   ${oceanAtNight}
 }
 gl_FragColor=vec4(c,1.0);}`})
 
 // One continuous route changes direction at the student exchange and at the radio observatory.
 const tops=[0xa4ba5d,0x9eae69,0x8faa69,0xb1bc70,0x93a66b,0xa4ba5d]
 const colors=[0xb36a6e,0x708d82,0x6e6f5b,0x82964a,0xb36a6e,0xb9ab6a]
 
 function slab(g,y,r,rt,h,c,points=12,rx=1,rz=1){
 const m=drum(g,0,y,0,r,rt,h,c,points);m.rotation.y=pi/points;m.scale.set(rx,1,rz);return m
 }
 function pine(g,x,z,s,c=shade){
 const h=group(g,x,0,z,rng()*2);h.scale.setScalar(s)
 drum(h,0,.43,0,.113,.15,.94,wood,7)
 drum(h,0,1,0,.05,.76,1.35,c,8);drum(h,0,1.54,0,.015,.63,1.25,leaf,8);drum(h,0,2,0,.01,.45,1.1,0x75bd50,8)
 }
 function oak(g,x,z,s,style=0){
 const h=group(g,x,0,z,rng()*3);h.scale.setScalar(s)
 const pal=[[0x409c54,0x90c73a,0x64b145],[0xf18b3f,0xffc540,0xffad2e],[0xe88085,0xffb3b0,0xff978a]][style]
 drum(h,0,.69,0,.125,.2,1.39,wood,7)
 bar(h,[0,.6,0],[.48,1.42,.12],.09,wood)
 ball(h,0,1.62,0,.91,1.01,.86,pal[0],1)
 ball(h,.37,1.98,.05,.73,.76,.73,pal[2],1)
 ball(h,-.29,2.27,.12,.75,.83,.69,pal[1],1)
 }
 function tuft(g,x,z,s=1){
 const m=group(g,x,.01,z,rng()*pi);m.scale.setScalar(s)
 for(let i=-1;i<2;i++)drum(m,i*.09,.12,0,.006,.052,.24+(i===0?.14:0),pick([leaf,0x6ca639,0x89ae2e]),5).rotation.z=-i*.52
 }
 function bushes(g,x,z,s){
 const h=group(g,x,.06,z,rng()*4);h.scale.setScalar(s)
 ball(h,0,.29,0,.67,.57,.64,leaf,1);ball(h,.46,.2,.1,.41,.38,.42,0x7cbd3a,1);ball(h,-.5,.17,-.1,.38,.35,.41,0x418647)
 }
 function fence(g,x,z,n,a=0){
 const h=group(g,x,0,z,a)
 for(let j=0;j<=n;j++)box(h,j*.58,.32,0,.105,.68,.115,cream)
 for(let k of [.23,.48])box(h,.29*n,k,0,.58*n+.15,.09,.084,0xca8346)
 }
 function lightPost(g,x,z){
 drum(g,x,.74,z,.043,.065,1.52,dark,7)
 lit(box(g,x,1.54,z,.26,.32,.26,0xffe591,.05),2.47)
 drum(g,x,1.76,z,.06,.25,.2,dark,6)
 drum(g,x,.17,z,.11,.15,.34,dark,6)
 }
 function roof(g,x,y,z,w,d,h,c){
 const v=[-w/2,0,d/2,w/2,0,d/2,w/2,0,-d/2,-w/2,0,-d/2,-w*.32,h,0,w*.32,h,0]
 const a=new T.BufferGeometry();a.setAttribute('position',new T.Float32BufferAttribute(v,3));a.setIndex([0,1,5,5,4,0,1,2,5,2,3,4,4,5,2,3,0,4,0,3,2,2,1,0]);a.computeVertexNormals()
 mesh(g,a,c,x,y,z);box(g,x,y-.055,z,w,.13,d,c)
 box(g,x,y+h,z,w*.67,.09,.15,c)
 }
 function windows(g,x,y,z,n,d,c=sea){
 for(let i=0;i<n;i++){
 const a=x+(i-(n-1)/2)*d
 lit(box(g,a,y,z,.32,.48,.08,c),.8,i%3===2?.29:.84)
 box(g,a,y-.26,z+.02,.4,.083,.15,white)
 box(g,a,y+.05,z+.04,.31,.035,.035,0x8fdddb)
 }}
 function flag(g,x,y,z,c){
 drum(g,x,y+.68,z,.032,.04,1.46,dark,8)
 ball(g,x,y+1.43,z,.08,.08,.08,wheat)
 box(g,x+.33,y+1.14,z,.62,.4,.049,c).rotation.z=-.08
 }
 function building(g,id){
 const a=group(g,id===1?-.93:id===5?-.99:0,0,id===3?-.78:-1.04,id===5?.79:id===3?.27:.25)
 if(id===1)a.scale.setScalar(.86)
 if(id===3){a.position.x=2.03;a.scale.setScalar(.56)}
 if(id===5)a.scale.setScalar(.88)
 // The original red-roofed halls, courtyard, twin towers and instruments are miniature landmarks.
 if(id===0){
 box(a,0,.16,0,4.5,.28,2.4,0xc0afa0)
 box(a,0,1,0,4.2,1.75,1.97,0xd36a42)
 roof(a,0,1.91,0,4.75,2.38,.7,0xad3327)
 for(const side of [-1,1]){
 windows(a,side*1.42,.79,1,2,.56,dark);windows(a,side*1.42,1.49,1,2,.56,dark)
 box(a,side*1.14,.96,1.09,.17,1.7,.21,cream)
 box(a,side*2,.96,1.09,.17,1.7,.21,cream)
 }
 box(a,0,1.33,.38,1.42,2.4,1.95,cream)
 box(a,0,.83,1.37,.72,1.29,.1,wood)
 for(let i of [-1,1])drum(a,i*.6,1.07,1.47,.12,.14,1.83,white,8)
 box(a,0,2.1,1.44,1.82,.19,.6,white)
 box(a,0,2.45,.35,1.43,1.3,1.54,cream)
 drum(a,0,2.6,1.175,.4,.4,.11,dark,20).rotation.x=pi/2
 drum(a,0,2.6,1.247,.335,.335,.05,white,20).rotation.x=pi/2
 box(a,.075,2.63,1.29,.22,.045,.04,dark).rotation.z=.48;box(a,0,2.71,1.29,.048,.24,.04,dark)
 drum(a,0,3.48,.35,.1,1.35,.91,0xbc392e,4).rotation.y=pi/4
 flag(a,0,3.83,.35,red)
 }else if(id===1){
 box(a,0,.2,0,4.48,.39,2.5,0xbbc2aa)
 for(let i=0;i<2;i++){
 const y=.42+i*1.38,s=1-i*.2
 box(a,0,y+.49,0,3.6*s,1.1,1.69*s,0xffedcf)
 for(let j=-2;j<=2;j++){lit(box(a,j*.75*s,y+.48,.88*s,.57*s,.83,.12,dark),1.35,(i+j)%3===0?.36:.86);box(a,j*.75*s,y+.52,.95*s,.05,.86,.04,0xd4aa68)}
 for(let j of [-2,-1,1,2])box(a,j*.96*s,y+.53,1*s,.16,1.19,.16,0xb23e28)
 roof(a,0,y+1.12,0,4.8*s,2.7*s,.74,0x13737a)
 for(let j of [-1,1])for(let b of [-1,1])box(a,j*2.32*s,y+1.22,b*1.28*s,.6,.15,.15,0x155566).rotation.z=j*.42
 }
 for(let j=0;j<3;j++)box(a,0,.08+j*.12,1.58-j*.17,1.76,.145,.37,cream)
 }else if(id===2){
 box(a,0,1.02,0,4,2,1.7,0xffc188);roof(a,0,2,0,4.34,1.98,.95,0xc84930)
 windows(a,0,1.45,.89,6,.62,dark)
 box(a,0,.57,.89,.56,1.12,.09,wood)
 for(let j of [-1,1]){
 const x=j*1.14
 box(a,x,1.89,.52,.85,3.76,.96,0xffe6bb)
 for(let i of [.67,1.57,2.73,3.35])lit(box(a,x,i,1.019,.23,.41,.1,0x645054),1.06,.82)
 box(a,x,3.84,.52,.99,.2,1.12,cream)
 drum(a,x,4.06,.52,.39,.53,.36,0x207d70,10)
 ball(a,x,4.42,.52,.48,.6,.48,0x288879,1)
 drum(a,x,5.04,.52,.018,.095,.55,wheat,6)
 }
 }else if(id===3){
 const base=group(a,-.45,0,0)
 drum(base,0,.25,0,1.24,1.44,.5,0x64748b,12)
 drum(base,0,.68,0,1.13,1.22,.5,white,12)
 drum(base,0,1.14,0,.51,.83,.62,dark)
 const head=group(base,0,1.43,0,.46);head.rotation.x=.85
 drum(head,0,.38,0,1.82,.68,.8,0xd2d8ef,20)
 drum(head,0,.796,0,1.8,1.8,.045,0x8ca6d2,20)
 ring(head,0,.84,0,1.78,.089,white).rotation.x=pi/2
 for(let k=0;k<3;k++)bar(head,[1.59*Math.cos(k*tau/3),.84,1.59*Math.sin(k*tau/3)],[0,2.31,0],.045,white)
 drum(head,0,2.3,0,.21,.21,.34,red)
 box(a,2,.58,-.43,1.05,1.16,1.22,white);box(a,2,1.19,-.43,1.19,.15,1.38,0x586091)
 for(let k=0;k<3;k++)box(a,2,.42+k*.21,.19,.63,.093,.03,dark)
 drum(a,2,2.28,-.42,.043,.07,2.3,red)
 ball(a,2,3.46,-.42,.14,.14,.14,wheat,1)
 }else if(id===4){
 for(const [x,z,h] of [[-1.32,.19,2.4],[0,-.4,3.78],[1.4,.3,2.24]]){
 box(a,x,h/2,z,1.4,h,1.66,white,.07)
 for(let y=.63;y<h-.12;y+=.68){
 lit(box(a,x,y,z+.84,1.28,.46,.06,0x277997),1.21,y>2?.7:.42)
 lit(box(a,x+.71,y,z,.05,.46,1.52,0x236686),0,.47)
 for(let t of [-.37,.37])box(a,x+t,y,z+.88,.048,.5,.02,0x8ed4e2)
 }
 box(a,x,h+.08,z,1.56,.21,1.86,red)
 box(a,x,h+.27,z,.78,.26,.84,cream)
 }
 box(a,0,.63,1.01,1.53,1.26,.5,dark)
 box(a,0,1.3,1.22,1.96,.18,.84,red)
 }else{
 const c=group(a,.28,0,0,-.18)
 drum(c,0,.23,0,2.22,2.42,.45,0xe2b06c,16)
 drum(c,0,.53,0,2.1,2.2,.26,cream,16)
 box(c,0,2.32,0,2.15,3.55,1.24,0x1c3445,.27)
 box(c,0,2.14,.63,1.7,1.1,.09,0x314c60,.045)
 box(c,0,2.11,.7,1.41,.82,.055,0x3998ac)
 ball(c,.28,2.26,.738,.125,.124,.016,0xffcb52,1)
 for(let i=0;i<2;i++)drum(c,i*.5-.35,1.936,.748,.025,.49,.47,i?0x76be78:0x28636b,4)
 drum(c,0,3.27,.7,.81,.81,.27,0x142638,32).rotation.x=pi/2
 ring(c,0,3.27,.86,.66,.053,0x526a7b)
 ball(c,0,3.27,.91,.59,.59,.38,0x10223a,2)
 ball(c,.13,3.33,1.24,.247,.247,.06,0x264975,1)
 ball(c,-.18,3.51,1.237,.12,.12,.05,0xadf1ff,1)
 box(c,0,1.2,.656,1.83,.26,.06,wheat)
 box(c,1.08,2.26,.06,.07,.52,.25,wheat)
 flag(a,-1.85,1.08,-.6,wheat)
 }
 }
 places.forEach(id=>{
 const [x,z]=locations[id].pos
 const g=group(staticGroup,x,0,z)
 const floor=group(g,0,0,0)
 floor.scale.set(islandScale(id),1,islandScale(id))
 slab(floor,-1.21,5.4,5.52,.07,0x6e6f5b,12,1.09,1)
 slab(floor,-1.16,5.07,5.2,.09,0x9a9c7d,12,1.1,1)
 slab(floor,-1.07,4.8,5,.28,0xe2d8a7,12,1.1,1)
 slab(floor,-.81,4.49,4.81,.53,0xb9ab6a,12,1.1,1)
 slab(floor,-.46,4.43,4.55,.32,0x9f7569,12,1.1,1)
 slab(floor,-.19,4.55,4.48,.38,tops[id],12,1.1,1)
 for(let j=0;j<22;j++){
 const theta=tau*j/22,r=4.7+rng()*.35
 if(Math.abs(Math.sin(theta))<.24||Math.abs(Math.cos(theta))<.24)continue
 const b=ball(g,1.1*r*Math.cos(theta),-1.02,r*Math.sin(theta),.18+rng()*.38,.21+rng()*.37,.32,pick([0xfce2a5,0x98938c,0xf6c678,0xa5998b]))
 b.rotation.y=rng()*3
 }
 const tree=(x,z,s)=>id===2||id===3?pine(g,x,z,s*1.26):oak(g,x,z,s,id===0?1:id===1?2:id===5?1:0)
 for(const [xx,zz,ss] of [[-3.84,-1.49,1.07],[2.28,-2.99,.79],[-1.76,-3.71,.61],[3.94,-1.07,.89]])tree(xx,zz,id===5&&xx>0?.54:ss)
 if(id===0||id===5)tree(3.54,2.05,id===5?.55:.74)
 for(const [xx,zz] of [[-3.98,.1],[-3.76,-2.09],[3.81,.21],[2.35,-2.91],[-1.56,-3.46],[-2.92,2.64],[2.43,2.97],[-3.81,1.52]])bushes(g,xx,zz,.69+rng()*.43)
 for(let j=0;j<65;j++){
 const xx=rng()*9-4.5,zz=rng()*8-4
 if(xx*xx*.85+zz*zz>17||Math.abs(zz-1.64)<.84||Math.abs(xx)<.96||Math.abs(zz)<1.9&&Math.abs(xx)<2.3)continue
 if(j%3===0){tuft(g,xx,zz,.66+rng()*.62);continue}
 if(j%4===1){ball(g,xx,.13,zz,.115,.13,.11,pick([0xfff2bc,0xffffee,0xf75736,wheat,0xf88e86]),0);continue}
 drum(g,xx,.013,zz,.12,.15,.025,pick([0xc0e876,0x91c448,0x8cc040]),6)
 }
 if(z<0)fence(g,-3.56,-2.26,3,.58);fence(g,1.62,3.15,3,.43)
 if(id!==1)lightPost(g,-2.28,.76)
 else lightPost(g,-2.48,.79)
 // Pairs of tiny flowers, a bench and path markers on the lawn.
 const bench=group(g,id===5?-2.92:1.87,0,id===5?1.98:2.85,.4)
 for(const k of [-1,1])box(bench,k*.39,.23,0,.083,.43,.32,wood)
 box(bench,0,.465,0,1.21,.1,.4,0xe6a255)
 box(bench,0,.66,.19,1.21,.27,.066,0xbb6c31)
 for(let k=0;k<4;k++){
 const xx=2.18+.21*k,zz=-2.48-.16*k
 drum(g,xx,.16,zz,.024,.035,.3,leaf,5);ball(g,xx,.35,zz,.138,.14,.13,id%2?wheat:0xfa8270,1)
 }
 const sign=group(g,id===0?1.92:-1.71,0,id===0?1.96:2.99,.32)
 box(sign,0,.46,0,.105,.87,.1,wood)
 box(sign,0,.825,0,.88,.395,.115,colors[id],.046)
 for(let j=0;j<=id;j++)box(sign,(j-.5*id)*.123,.82,.067,.068,.17,.02,cream)
 
 // Paving marks the shared main path through every scene.
 drum(g,0,.023,1.64,1.57,1.59,.046,0xf3d297,16)
 
 for(const [first,last,[p,q]] of lanes){
   if(id!==first&&id!==last)continue
   if(first===4){
     if(id===4){
       box(g,2.94,.042,-.81,1.05,.04,4.95,0xf3d297)
       box(g,1.47,.036,-3.22,3.94,.045,1.04,0xf3d297)
       box(g,0,.031,-3.85,1.33,.049,1.28,0xf3d297)
       box(g,1.48,.04,1.58,3.04,.04,1.25,0xf3d297)
     }else box(g,0,.041,3.39,1.33,.049,2.31,0xf3d297)
   }else{
     const [X,Z]=id===first?p:q, dx=X-x,dz=Z-z-1.64
     const track=group(g,dx*.5,.04,1.64+dz*.5,Math.atan2(dx,dz))
     box(track,0,0,0,1.28,.045,Math.hypot(dx,dz)+.16,0xf3d297)
   }
 }
 building(g,id)
 if(id===1)building(g,3)
 })
 function bridge(x,z,len,rot){
 const g=group(staticGroup,x,0,z,rot)
 for(const k of [-1,1])box(g,k*.73,-.15,0,.14,.25,len,wood)
 const n=Math.ceil(len/.33)
 for(let i=0;i<n;i++)box(g,0,.054,(i-(n-1)/2)*len/n,1.63,.12,len/n-.024,i%3?0xda904c:0xeaad63)
 for(const k of [-1,1]){
 box(g,k*.84,.4,0,.076,.09,len,0x975331)
 for(let i=0;i<=4;i++){
 const zz=(i-2)*len/4
 drum(g,k*.83,-.23,zz,.105,.122,1.74,wood,7);lit(drum(g,k*.83,.58,zz,.114,.114,.14,0xf3c978,7),.96,.95)
 }}
 }
 for(const [i,j,[[x,z],[xx,zz]]] of lanes){
   bridge((x+xx)*.5,(z+zz)*.5,Math.hypot(xx-x,zz-z)+.18,Math.atan2(xx-x,zz-z))
 }
 // Little landscape details beyond the playable shore.
 function boat(x,z,a,s){
 const h=group(staticGroup,x,-1.13,z,a);h.scale.setScalar(s)
 box(h,0,.18,0,1.83,.42,.81,0xe05b36,.17)
 box(h,0,.41,0,1.96,.13,.84,white,.06)
 drum(h,-.26,1.38,0,.035,.045,2,dark)
 const sail=(v,c)=>{const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex([0,1,2,2,1,0]);geo.computeVertexNormals();const m=mesh(h,geo,c,0,0,0);m.material.side=T.DoubleSide}
 sail([-.18,.69,0,1.03,.69,0,-.18,2.35,0],cream);sail([-.36,.71,0,-.36,1.96,0,-1,.71,0],wheat)
 }
 boat(-7.65,.31,.56,.72);boat(9.9,11.37,-.45,1.05);boat(-22.35,-5,.42,1.05);boat(21,.35,-.27,.87)
 for(const [x,z] of [[-22,5.5],[22,-8],[-6.5,12.4],[6.12,-13.2],[6,0],[-6.9,-12.8],[-20,-13],[22,9.7]]){
 const g=group(staticGroup,x,-1.16,z)
 for(let k=0;k<6;k++)ball(g,rng()*2-.9,.02,rng()*1.2-.61,.35+rng()*.64,.2+rng()*.62,.36+rng()*.47,pick([0x869196,0xb6ae97,0x66797e]))
 }
 // A little red-and-white light marks the shore beyond the journey.
 const beacon=group(staticGroup,-21.93,-1.16,1.91)
 drum(beacon,0,.12,0,1.37,1.57,.27,0xf5d585)
 drum(beacon,0,.4,0,1,1.17,.42,0x9f9789)
 for(let i=0;i<4;i++)drum(beacon,0,.95+i*.67,0,.688-i*.057,.745-i*.057,.68,i%2?white:0xe54e36,12)
 drum(beacon,0,3.28,0,.72,.67,.21,dark)
 lit(drum(beacon,0,3.65,0,.42,.46,.68,0xffcf50),4.6,1.2)
 drum(beacon,0,4.13,0,.055,.72,.42,red)
 for(let i=0;i<4;i++)box(beacon,.35*Math.sin(i*pi/2),3.65,.35*Math.cos(i*pi/2),.073,.72,.082,dark)
 // Batch the stationary island geometry to keep draw calls low.
 function batch(g){
 g.updateWorldMatrix(true,true)
 const merged=[],from=g.matrixWorld.clone().invert()
 g.traverse(m=>{
 if(!m.isMesh)return
 const a=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
 a.applyMatrix4(new T.Matrix4().multiplyMatrices(from,m.matrixWorld))
 a.deleteAttribute('uv')
 const color=m.material.color,n=a.getAttribute('position').count,data=new Float32Array(n*3)
 for(let q=0;q<n;q++)color.toArray(data,q*3)
 if(g===staticGroup){
   const bulb=m.userData.bulb
   a.setAttribute('bulb',new T.BufferAttribute(new Float32Array(n).fill(bulb?.level||0),1))
   if(bulb?.radius)bulbs.push({point:new T.Vector3().setFromMatrixPosition(m.matrixWorld),radius:bulb.radius})
 }
 a.setAttribute('color',new T.BufferAttribute(data,3));merged.push(a)
 })
 g.clear()
 const out=add(g,new T.Mesh(mergeGeometries(merged),new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1})))
 out.castShadow=out.receiveShadow=true
 for(const geo of merged)geo.dispose()
 }
 batch(staticGroup)
 const lanterns=makeLanterns(scene,bulbs)
 staticGroup.children[0].material.onBeforeCompile=shader=>{
    shader.uniforms.nighttime=nighttime
    shader.vertexShader='attribute float bulb;varying float lamp;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n lamp=bulb;')
    shader.fragmentShader='uniform float nighttime;varying float lamp;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
     if(nighttime>.5 && lamp>0.){
       diffuseColor.rgb*=.19;
       totalEmissiveRadiance+=vec3(1.48,.68,.12)*lamp;
     }`)
 }
 const pool=new T.PointLight(0xffbf6d,0,7,1.6)
 scene.add(pool)
 function setNight(active,litPart,x,y){
   const enabled=active?1:0
   const density=renderer.getPixelRatio()
   view.value.set(width*density,height*density)
   moon.value.set(x*density,y*density)
   light.value=litPart
   if(nighttime.value===enabled)return
   nighttime.value=enabled
   lanterns.glows.visible=active
   sun.color.set(active?0xc0d5c9:0xfff5dd)
   sun.intensity=active?1.27:2.04
   dome.color.set(active?0x87998f:0xfcfcf3)
   dome.groundColor.set(active?0x705b59:0xc9d0b6)
   dome.intensity=active?1.09:1.92
   backlight.color.set(active?0xa4cabc:0xfff0d8)
   backlight.intensity=active?1.15:.68
   pool.intensity=active?5.6:0
 }
  const player=group(scene,0,0,0),body=group(player,0,0,0),legs=[],arms=[]
 // Gender-neutral traveller with a porcelain shell and a short amber scarf.
 const porcelain=0x487183,sole=0x263f57,amber=0xed8560
 for(const side of [-1,1]){
   const leg=group(player,side*.185,.62,0)
   box(leg,0,-.21,0,.269,.43,.32,0xdae5e6,.102)
   box(leg,0,-.465,.056,.323,.221,.452,sole,.089)
   box(leg,0,-.535,.06,.323,.085,.445,0x142a43,.034)
   legs.push(leg)
   const arm=group(body,side*.427,1.024,0)
   arm.rotation.z=side*.12
   box(arm,0,-.194,0,.22,.526,.32,porcelain,.11)
   ball(arm,0,-.445,0,.133,.149,.148,0x345062,2)
   arms.push(arm)
 }
 box(body,0,.87,0,.78,.833,.663,porcelain,.245)
 const scarf=ring(body,0,1.186,0,.37,.097,amber)
 scarf.rotation.x=pi/2
 box(body,-.217,1.034,.34,.175,.35,.068,amber,.027).rotation.z=-.32
 const helmet=group(body,0,1.733,0)
 ball(helmet,0,0,0,.569,.56,.531,0x243445,3)
 ball(helmet,0,-.04,.261,.54,.425,.341,0x101f31,3)
 function faceLed(x,y,r){
   const led=ball(helmet,x,y,.595,r,r,.039,0xbfffff,2)
   led.material.emissive.setHex(0x79efff)
   return led
 }
 const pupilRadius=.074,pupils=[faceLed(-.174,.035,pupilRadius),faceLed(.174,.035,pupilRadius)]
 const smile=Array.from({length:11},(_,i)=>faceLed((i-5)*.03,-.17,.031))
 for(const side of [-1,1]){
   drum(helmet,side*.534,0,0,.207,.207,.118,0x426578,16).rotation.z=pi/2
   drum(helmet,side*.605,0,0,.123,.123,.038,amber,12).rotation.z=pi/2
 }
 bar(helmet,[-.36,.29,0],[-.52,.73,0],.025,sole)
 ball(helmet,-.52,.73,0,.066,.066,.066,amber,1)
 box(body,.14,.92,.335,.15,.06,.041,0x99ffff)
 const dog=group(scene,0,0,0),trunk=group(dog,0,0,0),skull=group(trunk,0,1.11,.293)
 const fur=0xe2a564,honey=0xfad192,coffee=0x875139
 ball(trunk,0,.579,-.072,.44,.442,.68,fur,2)
 const paws=[],ears=[],eyes=[]
 for(const k of [-1,1]){
 for(const s of [-1,1]){
 const paw=group(dog,k*.25,.506,s*.36)
 ball(paw,0,-.173,0,.175,.25,.16,fur,1)
 ball(paw,0,-.374,.06,.19,.149,.204,honey,1)
 paws.push(paw)
 }
 const ear=group(skull,k*.47,.23,.11)
 ball(ear,k*.159,-.244,-.02,.218,.449,.26,0xbf804a,2)
 ball(ear,k*.245,-.377,.023,.23,.276,.245,0xd99658,1);ears.push(ear)
 const eye=group(skull,k*.194,.087,.477)
 ball(eye,0,0,0,.082,.095,.062,0x2e2530,1)
 ball(eye,-.015,.025,.031,.018,.021,.02,white,1);eyes.push(eye)
 }
 ball(skull,0,0,0,.559,.533,.513,fur,2)
 for(let k of [-1,1])ball(skull,k*.29,-.241,.39,.171,.181,.16,honey,1)
 for(let k of [-1,1])ball(skull,k*.16,.4,.19,.201,.153,.167,0xf7c279,1)
 ball(skull,-.112,.398,.112,.293,.174,.246,honey,1)
 ball(skull,0,-.185,.435,.42,.334,.32,honey,2)
 ball(skull,0,-.114,.715,.163,.132,.114,coffee,2)
 const tail=group(trunk,0,.62,-.575)
 bar(tail,[0,0,0],[0,.335,-.34],.113,fur)
 ball(tail,0,.32,-.354,.143,.148,.159,honey,1)
 for(const h of [player,dog])h.traverse(o=>{if(o.isMesh)o.castShadow=false})
 const shadows=[player,dog].map((m,i)=>{
 const a=add(scene,new T.Mesh(new T.CircleGeometry(i?.54:.49,22),new T.MeshBasicMaterial({color:0x664327,transparent:true,opacity:.23,depthWrite:false})))
 a.rotation.x=-pi/2;return a})
 const path=places.map(i=>[locations[i].pos[0],locations[i].pos[1]+1.64])
 const stars=[],halos=[]
 const shape=new T.Shape()
 for(let i=0;i<10;i++){const r=i%2?.246:.47,angle=pi/2+pi*i/5;shape[i?'lineTo':'moveTo'](r*Math.cos(angle),r*Math.sin(angle))}
 shape.closePath()
 const starG=new T.ExtrudeGeometry(shape,{depth:.105,bevelThickness:.04,bevelSize:.04,bevelSegments:1})
 path.forEach(([x,z],i)=>{
 const h=group(scene,x,0,z)
 const st=mesh(h,starG,0xffba09,0,1.1,0);st.material.emissive.set(0xffa100);st.material.emissiveIntensity=.57
 const ringA=ring(h,0,.106,0,.677,.054,0xfff4af);ringA.rotation.x=pi/2;halos.push(ringA)
 st.castShadow=false;stars.push(st)
 })
 const heart=group(scene,0,0,0)
 for(let s of [-1,1])box(heart,s*.121,.07,0,.28,.464,.15,0xff3f50,.08).rotation.z=-s*.76
 // A small Antigravity aircraft model and a freestanding AG sign.
 const [ix,iz]=locations[5].pos
 const aircraft=group(scene,ix+1.72,2.81,iz-.39),spinners=[]
 const shell=group(aircraft,0,0,0)
 const ivory=0xf5f6f5,graphite=0x192d40,orange=0xff750d
 box(shell,0,0,0,.86,.49,1.62,ivory,.22)
 box(shell,0,-.03,.725,.75,.34,.34,graphite,.12)
 box(shell,0,.09,.848,.55,.19,.14,orange,.05)
 for(const side of [-1,1]){
   ball(shell,.265*side,-.065,.889,.099,.094,.051,0x314760,1)
   for(const end of [-1,1]){
     const X=side*1.1,Z=end*.82
     bar(shell,[side*.24,-.07,end*.22],[X,0,Z],.108,ivory,7)
     drum(shell,X,.023,Z,.162,.137,.31,ivory,10)
     drum(shell,X,.193,Z,.121,.127,.136,graphite,10)
     const hub=group(aircraft,X,.277,Z)
     box(hub,0,0,0,1.37,.045,.132,graphite,.02)
     for(const s of [-1,1])box(hub,s*.63,.002,0,.097,.05,.137,orange)
     batch(hub);hub.children[0].castShadow=false
     spinners.push(hub)
     const blur=add(aircraft,new T.Mesh(new T.RingGeometry(.22,.686,28),new T.MeshBasicMaterial({color:0x5d6d7b,opacity:.15,transparent:true,side:T.DoubleSide,depthWrite:false})),X,.27,Z)
     blur.rotation.x=-pi/2
   }
 }
 ball(shell,0,.28,.38,.26,.235,.26,graphite,2)
 ball(shell,-.08,.409,.531,.08,.065,.066,0x9adbfb,1)
 ball(shell,0,-.26,.37,.21,.18,.21,graphite,1)
 batch(shell);shell.children[0].castShadow=false
 const board=group(scene,ix+2.83,1.12,iz+.71,.27)
 const panelG=group(board,0,0,0)
 drum(panelG,0,-.69,0,.057,.083,.93,graphite)
 box(panelG,0,0,0,1.85,.99,.21,graphite,.11)
 box(panelG,0,-.48,0,1.65,.069,.17,orange,.028)
 panelG.rotation.x=-.36
 const contours=[[[0,40],[20,0],[34,0],[50,32],[66,32],[72,30],[77,26],[65,26],[61,18],[87,18],[87,40],[79,40],[79,34],[75,38],[66,40],[44,40],[27,6],[14,32],[34,32],[38,40]],[[41,0],[66,0],[77,2],[82,6],[86,13],[76,13],[72,9],[65,8],[45,8]]]
 for(const points of contours){
   const outline=new T.Shape(points.map(([x,y])=>new T.Vector2((x-43.5)*.016,(20-y)*.016)))
   const glyph=new T.Mesh(new T.ShapeGeometry(outline),new T.MeshBasicMaterial({color:0xffffff}))
   add(panelG,glyph,0,.01,.112)
 }
 const balloon=group(scene,18.96,4.7,-8.6)
 const silk=mesh(balloon,new T.SphereGeometry(1.13,16,12),0xf77547,0,0,0)
 silk.scale.y=1.21
 for(let j=0;j<8;j++){const panel=mesh(balloon,new T.SphereGeometry(1.14,3,12,j*pi/4,pi/8),j%2===0?cream:wheat,0,0,0);panel.scale.y=1.21}
 drum(balloon,0,-1.24,0,.56,.26,.51,0xd4472b,12)
 box(balloon,0,-2.1,0,.64,.5,.64,0xa95428)
 for(let k of [-1,1])bar(balloon,[k*.32,-1.89,.02],[k*.27,-1.37,0],.022,wood)
 batch(balloon);balloon.children[0].castShadow=false
 const birds=[]
 const birdColor=0xd5e5e5
 for(let i=0;i<4;i++){
 const h=group(scene,0,6,0),wings=[]
 for(const s of [-1,1]){
 const q=group(h,0,0,0);box(q,s*.16,0,0,.36,.055,.105,birdColor);wings.push(q)
 }
 ball(h,0,0,0,.08,.045,.12,birdColor,1)
 h.traverse(m=>{m.castShadow=false});birds.push({h,wings})
 }
 let pixel=false,span=42,tilt=0,width=0,height=0
 const ray=new T.Raycaster(),seaPlane=new T.Plane(new T.Vector3(0,1,0),-.12)
 function resize(w,h,px){
 if(w===width&&h===height&&pixel===px)return
 width=w;height=h;pixel=px
 renderer.setPixelRatio(px?Math.min(.53,650/w):Math.min(devicePixelRatio,1.65))
 renderer.setSize(w,h,false);canvas.classList.toggle('pixel',px)
 }
 function setCamera(x,z,size,theta,elev,shift=0){
 span=size;tilt=theta
 const h=span*height/width
 Object.assign(cam,{left:-size/2,right:size/2,top:h*(.5-shift),bottom:-h*(.5+shift)})
 cam.position.set(x+Math.sin(theta)*56,56*Math.tan(elev),z+Math.cos(theta)*56)
 cam.lookAt(x,0,z);cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 function project(x,z,y=0){const point=new T.Vector3(x,y,z).project(cam);return [(1+point.x)*width/2,(1-point.y)*height/2]}
 function unproject(x,y){
 ray.setFromCamera(new T.Vector2(2*x/width-1,1-2*y/height),cam)
 const v=ray.ray.intersectPlane(seaPlane,new T.Vector3())
 return [v.x,v.z]
 }
 const turn=(g,a,f)=>{g.rotation.y+=Math.atan2(Math.sin(a-g.rotation.y),Math.cos(a-g.rotation.y))*f}
 function draw(t,dt,p,d,seen,joy,still,scale,robotAction=-1,reaction=0){
 u.value=t
 if(nighttime.value){lanterns.face(cam);pool.position.set(p.x+.65,2.7,p.z+1.65)}
 const walk=p.speed,run=d.speed,phase=p.phase,step=d.phase
 const celebrating=robotAction===4?reaction:0
 player.position.set(p.x,.13+celebrating*(still ? .14 : .1+.12*Math.max(0,Math.sin(t*9))),p.z);player.scale.setScalar(scale)
 dog.position.set(d.x,.13+joy*.84,d.z);dog.scale.setScalar(scale*1.05)
 for(const [i,m] of [player,dog].entries()){
 shadows[i].position.set(m.position.x,.138,m.position.z);shadows[i].scale.setScalar(scale)
 }
 const idlePortrait=tilt>1&&span>20&&walk<.04&&run<.04
 const turnDance=celebrating*(still?0:Math.sin(t*8)*.34)
 turn(player,(idlePortrait?tilt-.1:p.angle)+turnDance,still||!dt?1:Math.min(dt*13,1))
 turn(dog,idlePortrait?tilt-.27:d.angle,still||!dt?1:Math.min(dt*14,1))
 const blink=!still&&t%4.1<.13
 const wink=robotAction===1?reaction:0,surprised=robotAction===2?reaction:0,curious=robotAction===3?reaction:0
 pupils.forEach((eye,i)=>{
   const normalY=blink?.014:.093-.037*walk+.02*joy
   eye.scale.x=pupilRadius*(1+surprised*.42)
   eye.scale.y=normalY*(1-(i===0?wink:0))+.012*(i===0?wink:0)+surprised*.055
   eye.position.x=(i?1:-1)*.174+curious*.042
   eye.rotation.z=(i?1:-1)*walk*.35
 })
 smile.forEach((dot,i)=>{
   const u=(i-5)/5
   const baseX=u*(.136-.06*walk),baseY=-.19+u*u*(.072+.052*joy-.06*walk)
   const angle=Math.PI*2*i/(smile.length-1),openX=Math.cos(angle)*.055,openY=-.2+Math.sin(angle)*.073
   dot.position.x=baseX+(openX-baseX)*surprised
   dot.position.y=baseY+(openY-baseY)*surprised
 })
 helmet.rotation.x=-.25+.018*Math.sin(t*1.7)
 helmet.rotation.z=reaction*((robotAction===1 ? .2 : robotAction===3 ? -.23 : 0)+(surprised ? .05 : 0))
 body.position.y=.07*Math.abs(Math.sin(phase))*walk+.017*Math.sin(t*2.9)+celebrating*(still ? .05 : .04+.05*Math.abs(Math.sin(t*9)))
 for(let i=0;i<2;i++){
 legs[i].rotation.x=Math.sin(phase+i*pi)*walk*.72
 arms[i].rotation.x=-Math.sin(phase+i*pi)*walk*.66
 const side=i?1:-1
 let armPose=side*.12
 if(robotAction===0&&i===1)armPose=2.22+reaction*(still?0:Math.sin(t*14)*.18)
 if(robotAction===1&&i===1)armPose+=reaction*1.78
 if(robotAction===2)armPose=side*(1.35*reaction)
 if(robotAction===3&&i===0)armPose+=reaction*1.95
 if(robotAction===4)armPose=side*(2.22*reaction)
 arms[i].rotation.z=armPose
 ears[i].rotation.z=(i?1:-1)*(.25+.09*Math.sin(t*3)+run*.23*Math.cos(step)+joy*.33)
 eyes[i].scale.y=!still&&t%3.8<.128?.105:1
 }
 trunk.position.y=Math.abs(Math.sin(step))*.093*run+.016*Math.sin(t*3.7)
 skull.rotation.z=run*.08*Math.sin(step)+(.14+.14*Math.sin(t*1.8))*(1-run)+joy*.27
 tail.rotation.z=Math.sin(t*(joy?17:9))*.91
 paws.forEach((paw,i)=>paw.rotation.x=Math.sin(step+(i===1||i===2?pi:0))*run*.69)
 heart.visible=joy>0;heart.position.set(d.x,dog.position.y+scale*(1.8+joy*.36),d.z)
 heart.rotation.y=tilt;heart.scale.setScalar(joy*scale)
 stars.forEach((st,i)=>{st.visible=!seen.has(places[i]);st.position.y=1.14+.18*Math.sin(2.7*t+i);st.rotation.set(-.43,tilt+.54*Math.sin(t*1.9+i),.1)
 halos[i].material=makeMat(seen.has(places[i])?0x2a986a:0xfff4af)})
 aircraft.position.y=2.79+.17*Math.sin(2.4*t)
 aircraft.position.x=ix+2.07+.13*Math.sin(t*1.2)
 if(tilt>1.0){
   aircraft.position.x=ix+1.55
   aircraft.position.z=iz+.82
   board.position.set(ix+2.91,1.18,iz+.9)
 }else{
   aircraft.position.z=iz-.39
   board.position.set(ix+2.83,1.12,iz+.71)
 }
 aircraft.rotation.set(.045*Math.cos(1.1*t),tilt-.27+.115*Math.sin(t*.96),.05*Math.sin(t*1.8),'YXZ')
 spinners.forEach((hub,i)=>hub.rotation.y=(i===0||i===3?1:-1)*t*16+i*1.44+.26)
 board.rotation.y=tilt
 balloon.position.y=4.6+.39*Math.sin(t*1.03)
 balloon.rotation.z=.07*Math.sin(t*.76)
 birds.forEach(({h,wings},i)=>{
 const j=i%3
 h.position.set(((t*1.22+(i<3?9:36))%59)-29-j,5.2+j*.29,(i<3?-10:8)+Math.sin(t*.34)*1.2+(j===2?-1:j))
 wings.forEach((m,k)=>m.rotation.z=(k?1:-1)*(.24+Math.sin(t*2.6+i)*.24))
 })
 renderer.render(scene,cam)
 }
 return {resize,setCamera,project,unproject,draw,path,setNight}
}



