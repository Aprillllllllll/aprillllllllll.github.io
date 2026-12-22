// Stylized relief, island overview and atmospheric transition.
export function relief(c,w,h,night,depth,anchor,time,pan){
 const portrait=w<=760&&h>w*1.22
 const flight=depth
 depth*=.48+.52*depth
 const y0=h*(1.02-.52*depth)
 const radius=Math.max(w*1.38,w*w/(h*1.35))
 const bend=x=>radius-Math.sqrt(Math.max(0,radius*radius-x*x))
 const horizon=h*(.856*(1-depth)+.265*depth)
 const path=(ps,color,line=0)=>{
   c.beginPath()
   for(const p of ps)c.lineTo(...p)
   if(line){c.strokeStyle=color;c.lineWidth=line;c.stroke()}
   else{c.fillStyle=color;c.fill()}
 }
 const dot=(x,y,r,color)=>{
   c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill()
 }
 const rim=[]
 for(let x=0;x<=100;x++)rim.push([w*x/100,horizon+bend(w*(x/100-.5))])
 c.save()
 {
   const width=Math.min(72,h*.075)
   const air=c.createRadialGradient(w/2,horizon+radius,radius+width,w/2,horizon+radius,radius)
   air.addColorStop(0,night?'#a3e4e800':'#cffaff00')
   air.addColorStop(.28,night?'#8bc4c866':'#80ceeba0')
   air.addColorStop(.65,night?'#97d9ddd9':'#b9f3ff')
   air.addColorStop(1,night?'#a3e4e8':'#cffaff')
   c.fillStyle=air;c.fillRect(0,horizon-80,w,h)
 }
 const sea=c.createLinearGradient(0,horizon,0,h)
 ;(night?['#132f36','#112d34','#0c242b']:['#7fdbec','#319ad1','#1260a0']).forEach((v,i)=>sea.addColorStop(i/2,v))
 path([...rim,[w,h],[0,h]],sea)
 c.clip()
 path(rim,night?'#b9efff':'#e1ffff',Math.min(8,w*.009))
 // Only a distant coast and a few lights are visible from the islands.
 const detail=Math.max(0,Math.min(1,(flight-.24)*2))
 if(detail<1){
   c.globalAlpha=1-detail
   const drift=time*1.6+pan*11
   for(let i=-1;i<=Math.ceil(w/340);i++){
     const x=i*340+drift%340
     const shore=[[0,75],[47,48],[84,51],[119,23],[176,37],[202,28],[290,54],[257,79],[320,105],[350,185],[0,185]]
     path(shore.map(([u,v])=>[x+u,horizon+v+bend(x+u-w/2)]),night?'#285457':'#66b99f')
     if(night)for(let j=0;j<32;j++){
       const a=x+60+j*6
       dot(a,horizon+59+16*Math.sin(j*3)+bend(a-w/2),j%5===0?1.6:.8,'#ffda8899')
     }
   }
 }
 c.restore()
 // Cloud banks pass the camera at different speeds.
 for(const [u,v,rate] of [[.02,32,6],[.62,15,4],[.78,64,9],[.23,-22,3]]){
   const x=(u*w+time*rate+120)%(w+240)-120+pan*rate*3+flight*(u<.5?-w:w)*.6
   const y=horizon-v+bend(x-w/2)-flight*75
   c.globalAlpha=(1-depth)*(night?.14:.48)
   for(let j=-4;j<=4;j++){
     const a=x+j*12,b=y+Math.sin(j*3.4+u*60)*4,r=(1+flight*2)*(13-Math.abs(j)*2)
     path([[a-2*r,b],[a-r,b-r],[a+r,b-r*.7],[a+2*r,b],[a+r,b+r*.3],[a-r,b+r*.4]],'#e8faff')
   }
 }
 c.globalAlpha=1
 // A single short trail instead of a permanent path across the islands.
 const progress=flight>0 ? flight : ((time+7.9)%9)/2.5
 if(progress>0&&progress<1){
   c.save()
   c.shadowColor='#ffad37';c.shadowBlur=7
   for(let i=0;i<13;i++){
     const t=progress-i*.009
     if(t<0)break
     const x=anchor[0]+(w/2-anchor[0])*t+Math.sin(t*Math.PI)*w*.085
     const y=anchor[1]+((flight?y0:horizon)-anchor[1])*t
     c.globalAlpha=Math.sin(progress*Math.PI)*(1-i/13)
     dot(x,y,i?1.6-i*.09:3,'#fff5b0')
     if(!i)path([[x-5,y],[x-1,y-1],[x,y-8],[x+1,y-1],[x+5,y],[x+1,y+1],[x,y+8],[x-1,y+1]],'#fffdec')
   }
   c.restore()
 }
 return {horizon,bend,rim}
}
