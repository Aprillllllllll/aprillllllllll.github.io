import { getMoonIllumination } from 'suncalc'

// The user gave a civil date. 20:00 in China is only a reference for the illustration.
export const firstEvening = new Date('2023-02-28T20:00:00+08:00')
const names=[
 ['新月','蛾眉月','上弦月','盈凸月','满月','亏凸月','下弦月','残月'],
 ['New moon','Waxing crescent','First quarter','Waxing gibbous','Full moon','Waning gibbous','Last quarter','Waning crescent'],
 ['Neumond','Zunehmende Sichel','Erstes Viertel','Zunehmender Mond','Vollmond','Abnehmender Mond','Letztes Viertel','Abnehmende Sichel']
]
export const nightHours=date=>date.getHours()>=18||date.getHours()<6

export function phaseAt(date,lang=0){
 const {phase, fraction, waxing}=getMoonIllumination(date)
 // About twelve hours either side of the four primary phases.
 const quadrant=Math.round(4*phase)
 const index=(Math.abs(phase-quadrant/4)<.017?2*quadrant:2*Math.floor(phase*4)+1)%8
 return {name:names[lang][index],index,fraction,waxing,pct:Math.round(fraction*100)+'%'}
}

export function drawMoon(canvas,phase){
 const ctx=canvas.getContext('2d')
 const {width:w,height:h}=canvas,r=w*.48,side=phase.waxing?1:-1
 ctx.clearRect(0,0,w,h)
 ctx.save()
 ctx.translate(w/2,h/2)
 ctx.scale(r,r)
 ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.clip()
 const dark=ctx.createRadialGradient(-.3,-.18,.12,.05,0,1.25)
 dark.addColorStop(0,'#222f5c');dark.addColorStop(1,'#475284')
 ctx.fillStyle=dark;ctx.fillRect(-1,-1,2,2)
 const craters=[[-.51,-.41,.148],[-.22,-.64,.072],[.34,-.66,.139],[.66,-.34,.057],[.67,.11,.117],[-.66,.27,.075],[-.45,.49,.121],[.34,.56,.172],[.08,.33,.053],[.42,.21,.055],[-.68,-.06,.044],[-.39,.09,.18],[.14,-.17,.06],[.03,.79,.037]]
 function texture(alpha){
   for(const [x,y,s] of craters){
     ctx.beginPath();ctx.arc(x,y,s,0,Math.PI*2)
     ctx.fillStyle='rgba(109,67,48,'+alpha+')';ctx.fill()
     ctx.beginPath();ctx.arc(x,y+.009,s,.13,2.28)
     ctx.strokeStyle='rgba(255,248,197,'+alpha+')';ctx.lineWidth=.012;ctx.stroke()
   }
 }
 texture(.12)
 ctx.save()
 ctx.rotate(.18*side)
 ctx.scale(side,1)
 // At each y the sunlit width is 2*fraction*sqrt(1-y²).
 const k=1-2*phase.fraction
 ctx.beginPath()
 ctx.arc(0,0,1,-Math.PI/2,Math.PI/2)
 if(Math.abs(k)<1e-7)ctx.lineTo(0,-1)
 else ctx.ellipse(0,0,Math.abs(k),1,0,Math.PI/2,k>0?-Math.PI/2:Math.PI*1.5,k>0)
 ctx.closePath();ctx.clip()
 const gold=ctx.createRadialGradient(.33,-.4,.1,.05,-.14,1.14)
 gold.addColorStop(0,'#fffef1');gold.addColorStop(.64,'#fff2bf');gold.addColorStop(.91,'#ffdf91');gold.addColorStop(1,'#ffc06f')
 ctx.fillStyle=gold;ctx.fillRect(-1,-1,2,2)
 ctx.scale(side,1);ctx.rotate(-.18*side)
 texture(.115)
 ctx.restore()
 ctx.strokeStyle='rgba(252,230,171,.28)';ctx.lineWidth=.018
 ctx.beginPath();ctx.arc(0,0,.992,0,Math.PI*2);ctx.stroke()
 ctx.restore()
}

export const moonCopy={
 night:['夜晚','Night','Nacht'],day:['白天','Day','Tag'],
 lunar:['月相','Moon phase','Mondphase'],
 auto:['自动切换昼夜（当地时间 18:00 至 06:00 为夜晚）','Use local time (night from 18:00 to 06:00)','Ortszeit nutzen (Nacht von 18:00 bis 06:00 Uhr)'],
 nowMoon:['此刻的月亮','The Moon now','Der Mond jetzt'],
 thenMoon:['贝叶斯来的那天','The day we met','Unser erster Tag'],
 together:['和贝叶斯一起看月亮','Moonwatching with Bayes','Mit Bayes den Mond ansehen'],
 reference:['左侧按北京时间 20:00 回望那晚，右侧是此刻的月相。百分比表示月面受光比例，按北半球常见视角绘制。','The left Moon is shown for 20:00 in Beijing on that date. The right one is live. Percentages show the sunlit fraction in a Northern Hemisphere view.','Links ist der Mond für 20:00 Uhr Pekinger Zeit an diesem Abend zu sehen, rechts der aktuelle Mond. Die Prozentzahl gibt den beleuchteten Anteil an. Die Ansicht entspricht der Nordhalbkugel.'],
 memory:['从 2023 年 2 月 28 日起，贝叶斯就陪着我。那时候，我还在中南大学写本科毕业论文。','Bayes has kept me company since 28 February 2023, when I was writing my bachelor’s thesis at Central South University.','Bayes ist seit dem 28. Februar 2023 bei mir. Damals schrieb ich meine Bachelorarbeit an der Central South University.'],
 visit:['去中南大学看看','Visit CSU','Zur Central South University'],
 seeMoon:['看看那晚的月亮','See the Moon that night','Der Mond an jenem Abend'],
 moonHelp:['夜晚点月亮，看看贝叶斯来的那一天。','At night, tap the Moon to revisit the day Bayes arrived.','Tippe nachts auf den Mond und entdecke den Tag, an dem Bayes zu mir kam.']
}

export function moonPanel(parent,t){
 parent.innerHTML='<div class="date">✦ '+t('lunar')+'</div><h2>'+t('together')+'</h2>'+
   '<div class="moonPair">'+['thenMoon','nowMoon'].map(key=>'<section><strong>'+t(key)+'</strong><canvas width="320" height="320" aria-hidden="true"></canvas><b></b><small></small></section>').join('')+'</div>'+
   '<p>'+t('memory')+'</p><p class="moonNote">'+t('reference')+'</p><button class="action" data-act="first">'+t('visit')+'</button>'
}

export function updateMoons(parent, date, lang){
 parent.querySelectorAll('.moonPair section').forEach((section,i)=>{
   const moon=phaseAt(i?date:firstEvening,lang)
   drawMoon(section.querySelector('canvas'),moon)
   section.querySelector('b').textContent=moon.name+' · '+moon.pct
   section.querySelector('small').textContent=i?new Intl.DateTimeFormat(['zh-CN','en-GB','de-DE'][lang],{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).format(date):'2023.02.28 · 20:00'
 })
}
