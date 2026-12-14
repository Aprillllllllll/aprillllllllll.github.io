// A self-contained illustration with personal artwork, unrelated to any company model.
export function resizeGame(el,t){
 const img=document.querySelector('#identity img')
 const original=document.createElement('canvas')
 original.width=480;original.height=270
 const c=original.getContext('2d')
 c.fillStyle='#72cec4';c.fillRect(0,0,480,270)
 c.fillStyle='#217075';c.fillRect(0,223,480,47)
 c.drawImage(img,96,-4,288,288)
 for(const x of [49,431]){
 c.beginPath()
 for(let i=0;i<10;i++){
 const r=i%2===0?29:14,theta=i*Math.PI/5-Math.PI/2
 c.lineTo(x+Math.cos(theta)*r,119+Math.sin(theta)*r)
 }
 c.closePath();c.fillStyle='#ffe065';c.fill();c.lineWidth=4;c.strokeStyle='#b76836';c.stroke()
 }
 const canvas=el.querySelector('canvas'),ctx=canvas.getContext('2d')
 function paint(mode){
 ctx.fillStyle='#1f4658';ctx.fillRect(0,0,320,320)
 if(mode==='cut')ctx.drawImage(original,105,0,270,270,0,0,320,320)
 if(mode==='stretch')ctx.drawImage(original,0,0,320,320)
 ctx.canvas.style.clipPath=mode==='orig'?'inset(21.875% 0)':'none'
 if(mode==='fit'||mode==='orig')ctx.drawImage(original,0,70,320,180)
 el.querySelector('.answer').textContent=mode==='orig'?'480 × 270 → 320 × 320':t({fit:'solved',cut:'cropped',stretch:'squeezed'}[mode])
 el.querySelectorAll('[data-fit]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.fit===mode))
 }
 el.querySelectorAll('[data-fit]').forEach(b=>b.onclick=()=>paint(b.dataset.fit))
 paint('orig')
}
