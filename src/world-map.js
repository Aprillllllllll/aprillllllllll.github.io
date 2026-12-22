import {geoOrthographic,geoPath,geoDistance,geoGraticule} from 'd3-geo'
import {landmark} from './landmark.js'
import land from './land.json'
import {cities,events,atPlace} from './places.js'

// Natural Earth 1:50m land via world-atlas 2.0.2, rounded to .01°.
export function worldMap(canvas,game,change,select){
 const globe=geoOrthographic().precision(.45)
 const earth={type:'MultiPolygon',coordinates:land}
 let filter,recordPeak,hold,horizonY=()=>0
 function pointAt(x,y){
   const [cx,cy]=globe.translate()
   if(y<horizonY(x)||Math.hypot(x-cx,y-cy)>globe.scale())return null
   return globe.invert([x,y])
 }
 function peak(e){
   clearTimeout(hold)
   const point=pointAt(e.clientX,e.clientY)
   if(!point||game.querySelector('#peakEditor')?.open)return
   dragged=true;tap=null;fingers.clear()
   recordPeak(...point)
 }
 canvas.oncontextmenu=e=>{e.preventDefault();peak(e)}
 const controls=document.createElement('div')
 controls.id='mapTools'
 controls.hidden=true
 controls.innerHTML='<button>+</button><button>−</button><button>◎</button>'
 game.append(controls)
 let lon=0,lat=0,zoom=1,w=1,h=1,scale=1,cy=0,hits=[],dragged=false
 let tap=null,animation=0,chosen=-1
 function focus(index){
   const place=cities[index]
   select(index);chosen=index
   const start=performance.now(),fromLon=lon,fromLat=lat,fromZoom=zoom
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
   cancelAnimationFrame(animation)
   function frame(now){
     const t=reduced?1:1-(1-Math.min(1,(now-start)/620))**3
     lon=wrap(fromLon+wrap(place.lon-fromLon)*t)
     lat=fromLat+(place.lat-fromLat)*t
     zoom=fromZoom*(100/fromZoom)**t
     change()
     if(t<1)animation=requestAnimationFrame(frame)
   }
   frame(start)
 }
 const fingers=new Map()
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
 const wrap=x=>((x+180)%360+360)%360-180
 function center(place,fit=false){
   cancelAnimationFrame(animation);tap=null;chosen=-1
   lon=place?.lon??25;lat=place?.lat??20;zoom=place?5:1
   const points=cities.filter(p=>filter.visible(p)&&Number.isFinite(p.lon)&&Number.isFinite(p.lat)&&(p.kind==="peak"||p.star||atPlace(p.id).length))
   if(fit&&!place&&points.length){
     const xs=points.map(p=>p.lon),ys=points.map(p=>p.lat)
     lon=(Math.max(...xs)+Math.min(...xs))/2
     lat=(Math.max(...ys)+Math.min(...ys))/2
   }
   change()
 }
 function magnify(f,x=w/2,y=cy){
   cancelAnimationFrame(animation)
   const target=hits.find(p=>p.rect&&x>=p.rect[0]&&x<=p.rect[2]&&y>=p.rect[1]&&y<=p.rect[3])||
     hits.filter(p=>Math.hypot(p.x-x,p.y-y)<15).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0]
   if(target&&f>1){chosen=target.index;x=target.x;y=target.y}
   const z=clamp(zoom*f,1,100)
   const point=pointAt(x,y)
   if(point&&f>1){
     lon=wrap(lon+wrap(point[0]-lon)*(1-zoom/z))
     lat=clamp(lat+(point[1]-lat)*(1-zoom/z),-90,90)
   }
   scale*=z/zoom;zoom=z
   if(z>=55&&f>1){
     const nearest=target||hits.find(p=>p.index===chosen)
     if(nearest){
       const place=cities[nearest.index]
       lon=place.lon;lat=place.lat;chosen=nearest.index;select(chosen)
     }
   }
   change()
 }
 controls.onclick=e=>{
   const i=[...controls.children].slice(-3).indexOf(e.target)
   if(i===2){select(-1);center()}
   else if(i>=0)magnify(i?1/1.6:1.6)
 }
 canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.002),e.clientX,e.clientY)}
 const distance=(a,b)=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
 canvas.onpointerdown=e=>{
   cancelAnimationFrame(animation)
   clearTimeout(hold)
   if(e.button!==0)return
   if(!fingers.size){dragged=false;hold=setTimeout(()=>peak(e),620)}
   else dragged=true
   fingers.set(e.pointerId,e);canvas.setPointerCapture(e.pointerId)
 }
 canvas.onpointermove=e=>{
   const prev=fingers.get(e.pointerId)
   if(!prev)return
   if(!dragged&&distance(prev,e)<5)return
   clearTimeout(hold);dragged=true;tap=null;chosen=-1
   const other=[...fingers.values()].find(p=>p.pointerId!==e.pointerId)
   if(other)magnify(distance(other,e)/Math.max(1,distance(other,prev)),(e.clientX+other.clientX)/2,(e.clientY+other.clientY)/2)
   else{
     lon=wrap(lon-(e.clientX-prev.clientX)/scale)
     lat=clamp(lat+(e.clientY-prev.clientY)/scale,-90,90)
     change()
   }
   fingers.set(e.pointerId,e)
 }
 canvas.onpointercancel=e=>{clearTimeout(hold);fingers.delete(e.pointerId)}
 canvas.onpointerup=e=>{
   clearTimeout(hold)
   if(!fingers.delete(e.pointerId)||dragged)return
   const x=e.clientX,y=e.clientY
   const hit=hits.find(p=>p.rect&&x>=p.rect[0]&&x<=p.rect[2]&&y>=p.rect[1]&&y<=p.rect[3])
   const near=hits.filter(p=>Math.hypot(x-p.x,y-p.y)<19).sort((a,b)=>Math.hypot(x-a.x,y-a.y)-Math.hypot(x-b.x,y-b.y))
   const now=performance.now()
   if(tap&&now-tap.time<420&&Math.hypot(x-tap.x,y-tap.y)<22){
     focus(tap.index);tap=null;return
   }
   if(!hit&&near.length>1&&Math.hypot(x-near[0].x,y-near[0].y)>6&&zoom<100){magnify(3,x,y);return}
   const index=(hit||near[0])?.index??-1
   select(index)
   chosen=index
   tap=index>=0?{index,time:now,x,y}:null
   change()
 }
 function draw(c,width,height,night,language,selected,top,bend){
   w=width;h=height
   const detail=clamp((zoom-32)/48,0,1)
   const radius=Math.max(40,Math.min(w*.47,(h-top-76)*.49))*zoom**.84
   cy=top+(h-top-76)*.5-detail*30
   scale=radius*Math.PI/180
   globe.rotate([-lon,-lat]).translate([w/2,cy]).scale(radius).clipExtent([[0,0],[w,h]])
   const path=geoPath(globe,c)
   c.save()
   const capRadius=Math.max(w*1.38,w*w/(h*1.35))
   const capY=top+capRadius
   horizonY=x=>capY-Math.sqrt(Math.max(0,capRadius**2-(x-w/2)**2))
   const full=radius<cy-top+45
   if(!full){
     c.beginPath();c.arc(w/2,capY,capRadius-2,0,Math.PI*2);c.clip()
   }
   const sky=c.createLinearGradient(0,top-100,0,h)
   sky.addColorStop(0,'transparent');sky.addColorStop(.1,night?'#0b1b27':'#60bddd')
   sky.addColorStop(1,night?'#071220':'#c5f3fc')
   c.fillStyle=sky;c.fillRect(0,0,w,h)
   const rim=c.createRadialGradient(w/2,cy,radius,w/2,cy,radius+Math.min(56,w*.08))
   rim.addColorStop(0,night?'#a3e4e8':'#d7ffff');rim.addColorStop(1,'#92e4ed00')
   c.fillStyle=rim;c.fillRect(0,0,w,h)
   c.save()
   c.beginPath();c.arc(w/2,cy,radius,0,Math.PI*2)
   c.fillStyle=night?'#132f36':'#389ac6';c.fill()
   c.strokeStyle='#b9efff';c.lineWidth=3;c.stroke();c.clip()
   const step=zoom>20?1:zoom>4?5:15
   c.strokeStyle='#bbf8fa35';c.lineWidth=.8
   c.beginPath();path(geoGraticule().step([step,step])());c.stroke()
   c.beginPath();path(earth)
   c.fillStyle=night?'#275356':'#91ca96'
   c.strokeStyle=night?'#50888b':'#d4e6af'
   c.lineWidth=1+detail*7;c.stroke();c.fill()
   c.save();c.clip()
   if(detail>0){
     c.globalAlpha*=detail
     let seed=193
     const rnd=()=> (seed=seed*16807%2147483647)/2147483647
     for(let i=0;i<300;i++){
       const x=rnd()*w,y=rnd()*h
       c.fillStyle=night?['#39716b4a','#214c4d52','#163f4255'][i%3]:'#76ae682b'
       c.beginPath();c.moveTo(x,y);c.lineTo(x+130,y-54);c.lineTo(x+63,y+42);c.fill()
     }
     const stride=.16
     const span=Math.min(130,Math.ceil(Math.hypot(w,h)/scale/stride))
     const ox=Math.floor(lon/stride),oy=Math.floor(lat/stride)
     for(let i=ox-span;i<=ox+span;i++)for(let j=oy-span;j<=oy+span;j++){
       seed=((i*73856093)^(j*19349663))>>>0
       const point=[(i+rnd())*stride,(j+rnd())*stride]
       if(Math.abs(point[1])>90||geoDistance([lon,lat],point)>1.5)continue
       const [x,y]=globe(point),r=.4+rnd()*1.25
       if(x<0||x>w||y<top||y>h)continue
       if(night){
         c.fillStyle='#ffbc4530';c.beginPath();c.arc(x,y,r*3,0,7);c.fill()
         c.fillStyle='#ffdf93';c.beginPath();c.arc(x,y,r,0,7);c.fill()
       }else{
         c.fillStyle='#36795c';c.beginPath();c.moveTo(x-3,y);c.lineTo(x,y-7);c.lineTo(x+3,y);c.fill()
       }
     }
   }
   c.restore()
   // Schematic Alpine ridge, independent of personal visits.
   if(zoom>2&&zoom<32){
     for(const event of events.filter(e=>e.ordered)){
       const group=cities.filter(p=>filter.accepts(p,event)&&event.places.includes(p.id))
       for(let i=0;i<group.length;i++)for(const b of group.slice(i+1)){
         const a=group[i]
         c.beginPath();path({type:'LineString',coordinates:[[a.lon,a.lat],[b.lon,b.lat]]})
         c.strokeStyle=night?'#ffdf91':'#fff6bf';c.lineWidth=1.5;c.stroke()
       }
     }
     for(let i=0;i<43;i++){
       const a=6+i*.22,b=45.4+Math.sin(i*1.8)*.14+Math.sin(i*.063)*1.25
       if(geoDistance([a,b],[lon,lat])>1.56)continue
       const [x,y]=globe([a,b]),r=Math.min(9,scale*.28)*(1+.25*Math.sin(i*4))
       c.fillStyle='#63869b';c.beginPath();c.moveTo(x-r,y);c.lineTo(x,y-r);c.lineTo(x+r,y);c.fill()
       c.fillStyle='#f3ffff';c.beginPath();c.moveTo(x-r*.55,y-r*.45);c.lineTo(x,y-r);c.lineTo(x+r*.5,y-r*.5);c.fill()
     }
   }
   c.restore()
   hits=[]
   cities.forEach((place,index)=>{
     if(!filter.visible(place)||!Number.isFinite(place.lon)||!Number.isFinite(place.lat)||place.kind!=="peak"&&!place.star&&!atPlace(place.id).length)return
     if(geoDistance([lon,lat],[place.lon,place.lat])>Math.PI/2)return
     const [x,y]=globe([place.lon,place.lat])
     if(x<0||x>w||y<horizonY(x)||y>h)return
     hits.push({x,y,index})
   })
   c.font='bold 14px system-ui';c.textBaseline='middle'
   const boxes=[]
   if(night&&detail>0)for(const {x,y,index} of hits){
     if(cities[index].kind==='peak')continue
     c.save();c.globalAlpha*=detail;c.strokeStyle='#ffe2a2ba';c.lineWidth=1.2
     for(const dir of [-1,1]){
       c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+dir*w*.33,y-42,x+dir*w,y+65);c.stroke()
     }
     c.restore()
   }
   if(detail>0)for(const p of hits){
     if(detail>.65&&selected>=0&&cities[selected]?.art&&p.index!==selected&&hits.some(q=>q.index===selected&&Math.hypot(q.x-p.x,q.y-p.y)<150))continue
     c.save();c.globalAlpha*=detail
     landmark(c,p.x,p.y,cities[p.index],night,detail*Math.min(1.6,w/340))
     c.restore()
   }
   const labelled=[]
   for(const p of hits.sort((a,b)=>Number(b.index===selected)-Number(a.index===selected))){
     const {x,y,index}=p
     if(detail>.65){p.rect=[x-45,y-46,x+45,y+22];continue}
     c.fillStyle=night?'#ffca48':'#ff8b32';c.shadowColor='#ffb836';c.shadowBlur=12
     c.beginPath()
     if(cities[index].kind==='peak'){c.moveTo(x,y-8);c.lineTo(x+7,y+5);c.lineTo(x-7,y+5);c.closePath()}
     else c.arc(x,y,index===selected?7:4,0,7)
     c.fill()
     c.shadowBlur=0;c.strokeStyle='white';c.lineWidth=1.5;c.stroke()
     if(zoom<=2&&labelled.some(q=>Math.hypot(q.x-x,q.y-y)<12))continue
     labelled.push(p)
     const name=cities[index].names[language],width=c.measureText(name).width+18
     for(const [dx,dy] of [[10,-30],[-width-10,5],[10,6],[-width-10,-30]]){
       const a=x+dx,b=y+dy
       if(a<2||a+width>w-3||b<top||b+26>h-50||boxes.some(([l,t,r,d])=>a<r&&a+width>l&&b<d&&b+26>t)||hits.some(q=>q.x>a-6&&q.x<a+width+6&&q.y>b-6&&q.y<b+32))continue
       p.rect=[a,b,a+width,b+26];boxes.push(p.rect)
       c.fillStyle='#10293be6';c.beginPath();c.roundRect(a,b,width,26,10);c.fill()
       c.fillStyle='#fff8db';c.fillText(name,a+9,b+13);break
     }
   }
   c.restore()
 }
 return {controls,draw,center,focus,setFilter(f){filter=f},locate(i){center(cities[i]);select(i);chosen=i;change()},onPeak(fn){recordPeak=fn}}
}
