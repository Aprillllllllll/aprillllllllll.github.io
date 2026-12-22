export function miniature(c,id,night,{poly:P,box:B,dot:D}){
 const wall=night?'#bc907b':'#ffe4b4',shade=night?'#694859':'#b57559',roof='#ba503d',slate='#284353',lit=night?'#ffdf89':'#396579',water=night?'#236c80':'#49b6c5',leaf='#47816b',gold='#ffc753'
 function line(color,w,...pts){
  c.beginPath();for(const p of pts)c.lineTo(...p)
  c.lineWidth=w;c.strokeStyle=color;c.stroke()
 }
 function tower(x,b,w,h,r=0,color=slate){
  const y=b-h
  B(wall,x-w/2,y,w,h);B(shade,x+w*.18,y,w*.32,h)
  for(let j=y+4;j<b-4;j+=9)for(const a of [-.23,.04])B(lit,x+a*w,j,2,4)
  B(gold,x-w/2-1,y,w+2,1.5)
  if(r)P(color,[x-w*.65,y],[x,y-r],[x+w*.65,y])
 }
 function sea(y){
  P(water,[-66,y],[66,y],[48,y+17],[-42,y+17])
  for(let i=0;i<7;i++)B(i%2?'#a9e6dc':'#ffd484',i*14-48,y+3+i*7%12,8,1)
 }
 function hill(){
  P(leaf,[-62,19],[-26,-6],[20,-18],[55,18])
  P('#2c5850',[20,-18],[55,18],[-8,18])
 }
 switch(id){
 case 'amsterdam':
  sea(5)
  for(let i=-2;i<=2;i++){
   const x=i*18,y=-28-8*Math.cos(i*2)
   B([roof,slate,shade,'#d88046','#82534a'][i+2],x-8,y,16,34-y-28)
   for(let k=0;k<3;k++)B(wall,x-8+k*2,y-k*3,16-4*k,3)
   for(let j=y+5;j<1;j+=9)for(let a=-5;a<6;a+=4)B(lit,x+a,j,2,5)
   B('#edd299',x,7,2,8)
  }
  P(slate,[-26,11],[2,11],[-3,16],[-21,16]);B(wall,-21,7,15,4);break
 case 'leiden':
  hill();P(wall,[-16,13],[-8,-34],[8,-34],[16,13]);P(shade,[8,-34],[16,13],[5,13])
  B(slate,-18,-12,36,4);D(slate,0,-32,10);B(roof,-4,1,8,12)
  c.save();c.translate(0,-30);c.rotate(.58)
  for(let i=0;i<4;i++){
   B(slate,-1,-37,2,38);B('#ffebbf',1,-36,6,25)
   for(let j=-35;j<-10;j+=5)B(shade,1,j,6,.8)
   c.rotate(Math.PI/2)
  }
  D(gold,0,0,3);c.restore();break
 case 'utrecht':
  tower(0,15,24,32);tower(0,-17,19,25);tower(0,-42,13,15,11)
  for(const y of [-17,-42])B(slate,-14,y,28,3)
  D(slate,0,-29,7);D(gold,0,-29,5);line(slate,1,[0,-33],[0,-29],[3,-27]);break
 case 'zuid':
  sea(-9)
  for(let i=0;i<3;i++){
   const x=i*36-38,y=i===1?-25:-13
   P('#e7ba75',[x-33,15],[x,y],[x+34,15]);P('#ffdf99',[x-33,15],[x,y],[x+10,15])
   for(let a=-5;a<=5;a+=2)line(leaf,1.4,[x,y+4],[x+a,y-8+Math.abs(a)])
  }
  for(let i=0;i<3;i++)line('#fff5da',1.6,[-40+i*21,-34-i*6],[-35+i*21,-31-i*6],[-30+i*21,-35-i*6])
  break
 case 'vienna':
  B(wall,-33,-14,66,27);P('#33877d',[-37,-14],[-21,-40],[21,-40],[37,-14])
  for(let i=-2;i<=2;i++)line(gold,2,[i*9-4,-31],[i*9,-23],[i*9+4,-31])
  for(let x=-29;x<30;x+=9)B(lit,x,-10,4,18)
  tower(19,14,14,49,35);tower(-29,14,9,32,17);break
 case 'prague':
  sea(4)
  for(let x=-48;x<48;x+=24){
   c.beginPath();c.arc(x+12,10,12,Math.PI,2*Math.PI);c.strokeStyle=wall;c.lineWidth=5;c.stroke()
   D(gold,x,-14,2);B(slate,x-2,-12,4,6)
  }
  B(shade,-52,-8,104,5);tower(29,9,19,40,16)
  for(const x of [19,39])tower(x,-19,5,14,10);break
 case 'kl':
  B('#b2d6d4',-15,-21,30,5);line(slate,2,[-15,-9],[0,-19],[15,-9])
  for(const x of [-15,15]){
   for(let i=0;i<8;i++){
    const w=21-i*1.8,y=15-i*8
    B('#7fabbc',x-w/2,y-8,w,8);B('#d4f2ed',x-w/2,y-8,3,8)
    for(let j=1;j<8;j+=3)B(lit,x-w/2,y-j,w,1)
   }
   B('#f6ead6',x-1,-65,2,17);D(gold,x,-66,2)
  }break
 case 'paris':
  for(const a of [-1,1]){
   line(shade,5,[a*27,16],[a*12,-10],[a*5,-32],[0,-59])
   line(gold,1.5,[a*25,16],[a*11,-10],[a*4,-32],[0,-58])
   for(let j=0;j<5;j++)line(wall,1,[a*(13-j*2),-8-j*7],[-a*(11-j*2),-15-j*7])
  }
  c.beginPath();c.arc(0,17,19,Math.PI,2*Math.PI);c.strokeStyle=wall;c.lineWidth=4;c.stroke()
  for(const [w,y] of [[39,-9],[23,-29],[9,-54]])B(gold,-w/2,y,w,3)
  B(wall,-1,-66,2,10);D(gold,0,-67,2);break
 case 'nice':
  sea(-7);D('#ffaa62',21,-22,10)
  line(shade,4,[-33,12],[-30,-24])
  for(let a=-2;a<=2;a++)P(leaf,[-30,-24],[-30+a*9,-34+3*a*a],[-30+a*12,-27+3*a*a])
  for(const x of [-6,17]){
   for(let j=0;j<3;j++)B('#56b5fe',x-7,-17+j*5,15,4)
   line('#245ea9',3,[x-7,-18],[x-6,14]);line('#245ea9',3,[x-6,1],[x+10,1],[x+10,14])
  }break
 case 'marseille':
  hill();tower(-5,-5,36,21);D('#59a998',-6,-25,11);tower(16,-6,16,40)
  for(let i=-41;i<-8;i+=6)B(slate,8,i,16,2)
  P(gold,[11,-46],[16,-57],[21,-46]);D(gold,16,-59,3);sea(14);break
 case 'matterhorn':
  P('#638394',[-59,17],[-19,-28],[-10,-60],[6,-53],[24,-16],[57,17])
  P('#334b69',[-10,-60],[6,-53],[24,-16],[57,17],[9,17])
  P('#effdfa',[-36,-9],[-19,-28],[-10,-60],[6,-53],[18,-28],[4,-38],[0,-22],[-10,-36],[-19,-18],[-21,-24])
  P('#acd8dd',[-10,-60],[6,-53],[18,-28],[4,-38]);break
 case 'vaduz':
  hill();tower(-21,4,24,35,14,roof);tower(6,1,32,27,12,roof);tower(27,4,15,40,18,roof)
  B(wall,-40,0,78,7);for(let x=-40;x<38;x+=7)B(wall,x,-4,4,5)
  D(shade,0,4,5);break
 }
}
