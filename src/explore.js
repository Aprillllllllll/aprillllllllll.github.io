import {spotFilter} from './spot-filter.js'
import {peakInfo,loadPeaks,peakEditor} from './peaks.js'
import {worldMap} from './world-map.js'
import {relief} from './atlas.js'

import {cities,events,atPlace} from './places.js'
export function explore(game,onChange,openEvent){
 const layer=document.createElement('canvas'),button=document.createElement('button')
 layer.id='relief'
 layer.setAttribute('aria-hidden','true')
 const c=layer.getContext('2d')
 if(!c)throw Error('Canvas unavailable')
 button.id='explore'
 button.className='cream'
 game.querySelector('#labels').before(layer,button)
 let lastUI='',active=false,depth=0,key='',started=0,from=0
 const card=document.createElement('section')
 card.id='places'
 card.hidden=true
 game.append(card)
 let city=-1,focus=-1,selected,revision=0
 cities.push(...loadPeaks())
 const map=worldMap(layer,game,()=>{revision++;onChange()},i=>{city=i;onChange()})
 const filter=spotFilter(game,map,()=>{city=-1;lastUI='';revision++;onChange()},event=>{selected=event;openEvent(event)})
 map.setFilter(filter)
 let language=0
 const edit=peakEditor(game,peak=>{
   filter.stop();filter.apply({theme:"peak"})
   const index=cities.findIndex(p=>p.id===peak.id)
   city=index<0?cities.length:index
   cities[city]=peak;lastUI=''
   map.focus(city)
 })
 map.onPeak((x,y)=>edit(language,null,x,y))
 card.onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   if(b.hasAttribute('data-edit')){edit(language,cities[city]);return}
   if(b.hasAttribute('data-focus')){map.focus(city);return}
   if(!b.dataset.event){city=-1;onChange();return}
   selected=events.find(item=>item.id===b.dataset.event)
   openEvent(selected)
 }
 if(new URLSearchParams(location.search).has('journal')){
   requestAnimationFrame(()=>{button.click();filter.open()})
 }
 button.onpointerdown=e=>button.setPointerCapture(e.pointerId)
 button.onclick=()=>{
   filter.stop()
   started=performance.now()
   from=depth
   if(!active){
     const zju=focus>=0&&cities[focus].id==='hangzhou'
     filter.apply(zju?{chapter:'1'}:{})
     if(zju)filter.open()
     else if(focus>=0)map.locate(focus)
   }
   active=!active
   game.classList.toggle('descending',active)
   onChange()
 }
 return {
   get event(){return selected},
   links(event){
     const nav=document.createElement('nav')
     nav.className='eventPlaces'
     for(const id of event.places){
       const i=cities.findIndex(p=>p.id===id)
       if(i<0)continue
       const b=document.createElement('button')
       b.textContent=cities[i].names[language]+' ↗'
       b.onclick=()=>{document.querySelector('#panel').close();filter.stop();filter.apply({});map.locate(i)}
       nav.append(b)
     }
     return nav
   },
   get active(){return active},
   get moving(){return depth!==Number(active)},
   back(){if(active)button.click()},
   step(low,portrait){
     depth=low?Number(active):Math.min(1,Math.max(0,from+(active?1:-1)*(performance.now()-started)/(portrait ? 1550 : 1400)))
     return depth*depth*(3-2*depth)
   },
   draw(w,h,night,d,pixel,lang,hidden,project,origin,time,pan,site){
     focus=hidden?cities.findIndex(place=>atPlace(place.id).some(item=>item.chapter===site)):-1
     layer.hidden=hidden&&!active&&!d
     button.hidden=layer.hidden&&focus<0
     language=lang
     map.controls.hidden=!active||d<.95
     card.hidden=!active||d<.95||city<0
     const place=cities[city]
     const ui=[active,lang,city,focus,hidden].join()
     if(lastUI!==ui){
       lastUI=ui
       layer.title=['长按或右键记录山峰','Hold or right-click to add a peak','Gedrückt halten oder Rechtsklick für Gipfel'][lang]
       filter.language(lang)
       const local=cities[focus]?.id==='hangzhou'?['浙江大学','ZJU','ZJU'][lang]:focus>=0?cities[focus].names[lang]:''
       button.textContent=active?['↑ 返回岛屿','↑ Islands','↑ Inseln'][lang]:local?'✧ '+local+['足迹',' · Visits',' · Besuche'][lang]:['✧ 探索世界','✧ Explore','✧ Entdecken'][lang]
       button.dataset.note=''
       button.title=button.textContent
       if(place)card.innerHTML='<div><button data-focus> ⤢</button><button>×</button></div>'+
         (place.kind==='peak'&&!place.sample?'<button data-event="edit" data-edit>'+['编辑山峰','Edit peak','Gipfel bearbeiten'][lang]+'</button>':'')+
         filter.records(place).map(item=>'<button data-event="'+item.id+'">'+(item.years?'<span class="visitYear">'+(place.date||item.years)+'</span>':'')+'<span>'+item.names[lang]+' ↗</span></button>').join('')
       if(place?.kind==='peak'){
         const info=document.createElement('p')
         info.textContent=place.sample?peakInfo(place,lang)+' · '+['预计 ↑ 750 m · 约 4 小时','Plan ↑ 750 m · ~4 h','Plan ↑ 750 m · ca. 4 Std.'][lang]:peakInfo(place,lang)
         card.querySelector('div').after(info)
       }
       if(place)card.querySelector('[data-focus]').textContent=place.names[lang]+' ⤢'
     }
     if(layer.hidden)return
     const anchor=project(...origin[focus>=0?site:2],1)
     const next=[revision,w,h,night,d,city,pixel,lang,active,d===0?Math.floor(time*20):0].join()
     if(key===next)return
     key=next
     const ratio=pixel?.55:Math.min(1.5,devicePixelRatio)
     if(layer.width!==Math.round(w*ratio)||layer.height!==Math.round(h*ratio)){
       layer.width=Math.round(w*ratio);layer.height=Math.round(h*ratio)
     }
     layer.style.imageRendering=pixel?'pixelated':'auto'
     c.setTransform(ratio,0,0,ratio,0,0)
     c.clearRect(0,0,w,h)
     const {horizon:top,bend,rim}=relief(c,w,h,night,d,anchor,time,pan)
     if(d>.18){
       c.save()
       c.globalAlpha=Math.min(1,(d-.18)*2)
       map.draw(c,w,h,night,lang,city,top,bend)
       c.restore()
     }
   },
   remove(){game.classList.remove('descending');map.controls.remove();card.remove();button.remove();layer.remove()}
 }
}
