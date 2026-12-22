import {miniature} from './miniatures.js'
export function landmark(c,x,y,place,night,size){
 c.save()
 c.translate(x,y);c.scale(size,size)
 const poly=(color,...points)=>{
   c.fillStyle=color;c.beginPath()
   for(const [a,b] of points)c.lineTo(a,b)
   c.fill()
 }
 const box=(color,a,b,w,h)=>{c.fillStyle=color;c.fillRect(a,b,w,h)}
 const dot=(color,a,b,r)=>{c.fillStyle=color;c.beginPath();c.arc(a,b,r,0,7);c.fill()}
 const glow=c.createRadialGradient(0,0,0,0,0,170)
 glow.addColorStop(0,night?'#102f3133':'#c9dc88ee')
 glow.addColorStop(1,'transparent')
 box(glow,-170,-170,340,340)
 let seed=123
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647
 if(place.art){miniature(c,place.art,night,{poly,box,dot});c.restore();return}
 if(place.kind!=='peak'){
   for(let i=0;i<20;i++){
     const a=(rnd()+rnd()-1)*104,b=(rnd()+rnd()-1)*36
     box(night?'#38546c':'#ffedbc',a,b,7,6)
     poly('#ba6342',[a-1,b],[a+3,b-4],[a+8,b])
     box('#ffcc65',a+2,b+2,2,2)
   }
 }
 c.save();c.scale(1,.27);dot('#03162366',0,57,46);c.restore()
 if(place.id==='jochberg'){
   for(const [x,y,label] of [[-94,27,'Walchensee'],[93,-32,'Kochelsee']]){
     c.save();c.translate(x,y)
     poly('#2d787d',[-45,3],[-21,-15],[14,-17],[41,-5],[23,10],[-14,17])
     poly('#5fcac4',[-44,0],[-21,-18],[14,-20],[41,-8],[23,7],[-14,14])
     poly('#96e6dc',[-40,0],[14,-20],[11,-6])
     c.fillStyle='#fff';c.font='bold 11px system-ui';c.textAlign='center';c.fillText(label,0,27);c.restore()
   }
 }
 if(place.kind==='peak'){
   for(const [a,b,r] of [[-40,14,42],[38,16,54],[0,21,80]]){
     poly('#658593',[a-r*.76,b],[a,b-r],[a+r*.7,b])
     poly('#354d65',[a-5,b],[a,b-r],[a+r*.7,b])
     poly('#edfaff',[a-r*.31,b-r*.6],[a,b-r],[a+r*.29,b-r*.59],[a+r*.1,b-r*.68],[a,b-r*.52],[a-r*.14,b-r*.7])
   }
 }else if(place.id==='rome'){
   for(let i=-6;i<=6;i++){
     const a=i*6-3,b=14-i*i*.17
     box(i<3?'#e7a565':'#b87547',a,b-27,6.3,27)
     box('#ffcf8d',a,b-28,6.3,2)
     for(const j of [2,10,18]){
       dot('#623932',a+3,b-j-4,2)
       box('#623932',a+1,b-j-4,4,4)
     }
   }
 }else if(place.id==='munich'){
   box('#df985c',-24,-15,48,29)
   poly('#a84136',[-27,-12],[-13,-29],[12,-29],[25,-12])
   for(const a of [-20,20]){
     box('#f2b880',a-6,-37,12,51)
     dot('#309796',a,-39,7)
     poly('#297e76',[a-6,-40],[a,-51],[a+6,-40])
     for(let b=-30;b<10;b+=10)box('#75402b',a-1.5,b,3,6)
   }
 }else{
   for(let i=-3;i<=3;i++){
     const b=-12-28*Math.cos(i*2)
     box('#5186a7',i*11-5,b,10,14-b)
     for(let j=b+4;j<12;j+=5)box('#ffe49b',i*11-3,j,6,2)
   }
 }
 c.restore()
}
