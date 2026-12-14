import * as T from 'three'

// Screen-space stars sit behind the islands. The reflected light moves with the real moon button.
export const skyDeclarations=`
 uniform vec2 view, moon;
 uniform float light, nighttime;
 vec3 stars(vec2 xy,float spacing,float seed){
   vec2 p=xy/spacing+seed;
   vec2 grid=floor(p);
   float a=hash(grid+seed),b=hash(grid+31.71);
   vec2 d=(fract(p)-.17-.66*vec2(a,b))*spacing;
   float c=hash(grid+78.3);
   float twinkle=.8+.2*sin(tm*(.8+b)+44.*a);
   float size=(.33+c*c*1.12)*twinkle;
   float star=1.-smoothstep(.06,size+.42,length(d));
   if(c>.89){
     vec2 v=abs(d);
     star+=.58*pow(max(0.,1.-min(v.x,v.y)/1.09),2.)*max(0.,1.-max(v.x,v.y)/(3.9+3.*a));
     star+=.21*exp(-length(d)*.31);
   }
   return mix(vec3(.46,.72,1.),vec3(1.,.89,.65),a)*star*twinkle;
 }
`
export const oceanAtNight=`
 if(nighttime>.5){
   vec2 uv=gl_FragCoord.xy/view;
   vec2 pixel=uv*vec2(view.x,view.y);
   float sky=smoothstep(.42,1.,uv.y);
   float curl=.5+.5*sin(uv.x*11.+1.3*sin(uv.y*4.)+.07*tm);
   float band=exp(-pow(abs(uv.y-.69-uv.x*.22-.066*curl)*7.,2.));
   vec3 ocean=mix(vec3(.045,.105,.275),vec3(.076,.29,.445),.18+.54*v+.25*sin(p.y*.22));
   c=mix(ocean,vec3(.04,.056,.174),sky);
   c+=vec3(.155,.09,.225)*band*(.52+.48*curl);
   c+=vec3(.02,.125,.16)*exp(-length((uv-vec2(.16,.68))*vec2(3.5,5.)));
   float shimmer=sin(f*43.+tm*.75)*.5+.5;
   float ripples=step(.74,f)*(1.-smoothstep(.32,.46,a.x))*(1.-smoothstep(.04,.19,a.y));
   c+=vec3(.14,.27,.36)*ripples*(.25+.65*shimmer)*(1.-sky);
   vec2 delta=pixel-vec2(moon.x,view.y-moon.y);
   float mg=exp(-length(delta)/max(78.,view.y*.154));
   c+=vec3(.31,.197,.096)*mg*(.33+light*.85);
   float reflection=exp(-abs(delta.x+7.*sin(p.y*1.8+tm))/(17.+.12*abs(delta.y)));
   c+=vec3(1.,.78,.45)*smoothstep(0.,80.,-delta.y)*reflection*exp(-abs(delta.y)/400.)*ripples*(.26+.63*shimmer)*(.25+.75*light);
   c+=stars(pixel,49.,7.)*(.5+.5*sky);
   c+=stars(pixel,24.,37.)*(.055+.32*sky+.25*band);
   c+=stars(pixel,13.,68.)*.30*band;
 }
`

export function makeLanterns(scene,bulbs){
 const glows=new T.Group()
 glows.visible=false
 scene.add(glows)
 const image=document.createElement('canvas');image.width=image.height=96
 const c=image.getContext('2d'),fill=c.createRadialGradient(48,48,0,48,48,48)
 for(const [p,a] of [[0,.82],[.12,.56],[.24,.29],[.48,.09],[1,0]])fill.addColorStop(p,'rgba(255,177,65,'+a+')')
 c.fillStyle=fill;c.fillRect(0,0,96,96)
 const tex=new T.CanvasTexture(image)
 const dummy=new T.Object3D()
 const batch=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
   map:tex,transparent:true,depthWrite:false,blending:T.AdditiveBlending
 }),bulbs.length)
 glows.add(batch)
 batch.frustumCulled=false
 let old=''
 function face(camera){
   const id=camera.quaternion.toArray().join(',')
   if(old===id)return
   old=id
   bulbs.forEach(({point,radius},i)=>{
     dummy.position.copy(point)
     dummy.quaternion.copy(camera.quaternion)
     dummy.translateZ(Math.min(.49,radius*.19))
     dummy.scale.setScalar(radius)
     dummy.updateMatrix()
     batch.setMatrixAt(i,dummy.matrix)
   })
   batch.instanceMatrix.needsUpdate=true
 }
 return {glows,face}
}
