import {peakInfo} from './peaks.js'
import {parseSpots,replayYears} from './spot-import.js'
import {cities,events,atPlace,matches,experienceRows} from './places.js'
import {locations} from './data.js'

export function spotFilter(game,map,reset,readStory){
 const button=document.createElement('button'),dialog=document.createElement('dialog')
 button.id='spotFilter';dialog.id='spotList'
 map.controls.prepend(button)
 button.onclick=e=>{e.stopPropagation();if(saved){stop();return}render();dialog.showModal()}
 game.append(dialog)
 let filter={},lang=0
 const t=(...values)=>values[lang]
 const accepts=(p,event)=>matches(p,event,filter)
 const records=p=>atPlace(p.id).filter(e=>accepts(p,e))
 const visible=p=>p.kind==='peak'?(!filter.status||(p.status??'pending')===filter.status)&&(!filter.year||p.date?.startsWith(filter.year))&&!filter.chapter&&(!filter.country||p.country===filter.country)&&(!filter.theme||filter.theme==='peak'):records(p).length>0||p.star&&!filter.year&&!filter.chapter&&(!filter.country||filter.country===p.country)&&(!filter.theme||filter.theme==='visit')
 const fields=()=>[
   ['year',t('年份','Year','Jahr'),[...new Set(events.flatMap(e=>{
     if(!e.years)return []
     const [a,b=a]=e.years.split('–').map(Number)
     return Array.from({length:b-a+1},(_,i)=>a+i)
   }))].sort().reverse().map(y=>[y,y])],
   ['chapter',t('章节','Chapter','Kapitel'),[0,1,2,5].map(i=>[i,locations[i].label[lang]])],
   ['theme',t('主题','Theme','Thema'),[['study',t('求学','Studies','Studium')],['field',t('社会实践','Fieldwork','Feldstudie')],['work',t('工作','Work','Beruf')],['visit',t('生活与旅行','Life & travel','Leben & Reisen')],['peak',t('山河湖海','Nature','Natur')]]],
   ['country',t('国家','Country','Land'),[['CN',t('中国','China','China')],['IT',t('意大利','Italy','Italien')],['DE',t('德国','Germany','Deutschland')],...[...new Set(cities.map(p=>p.country))].filter(k=>k&&!['CN','DE','IT'].includes(k)).map(k=>[k,new Intl.DisplayNames([['zh','en','de'][lang]],{type:'region'}).of(k)])]]
 ]
 let timer=null,saved=null
 function stop(){
   clearInterval(timer);timer=null
   if(saved){const old=saved;saved=null;apply(old)}
 }
 function play(){
   const years=replayYears(cities,events,filter,matches)
   if(!years.length)return
   dialog.close();saved=filter
   let i=0
   const step=()=>{
     if(document.hidden)return
     if(i===years.length){stop();return}
     apply({...saved,year:String(years[i++])})
   }
   timer=setInterval(step,2600);step()
 }
 function label(){
   if(saved){button.textContent='■ '+filter.year;return}
   button.textContent=t('筛选','Filter','Filter')+(Object.values(filter).some(Boolean)?' •':'')
 }
 function render(){
   dialog.innerHTML='<header><strong>'+t('世界足迹','World journal','Weltreise')+'</strong><button data-close>×</button></header><section></section><main></main><footer><button data-reset>'+t('清空筛选','Reset','Zurücksetzen')+'</button><button data-close>'+t('查看地图','View map','Karte')+'</button></footer>'
   const choices=fields()
   const themes=choices.splice(2,1)[0][2]
   const group=document.createElement('nav')
   const title=document.createElement('small')
   title.textContent=t('经历主题','Themes','Themen')
   for(const [value,name] of [['',t('全部','All','Alle')],...themes]){
     const chip=document.createElement('button')
     chip.textContent=name
     chip.setAttribute('aria-pressed',String((filter.theme||'')===value))
     chip.onclick=()=>apply({...filter,theme:value})
     group.append(chip)
   }
   dialog.querySelector('section').after(title,group)
   for(const [field,title,options] of choices){
     const select=document.createElement('select')
     select.setAttribute('aria-label',title)
     select.add(new Option(t('全部','All ','Alle ')+title,''))
     for(const [value,text] of options)select.add(new Option(text,value))
     select.value=filter[field]||''
     select.onchange=()=>apply({...filter,[field]:select.value})
     dialog.querySelector('section').append(select)
   }
   const replay=document.createElement('button'),load=document.createElement('button')
   replay.textContent=t('▶ 年度回放','▶ Replay','▶ Jahreslauf')
   replay.disabled=!replayYears(cities,events,filter,matches).length
   replay.onclick=play
   load.textContent=t('导入 JSON','Import JSON','JSON laden')
   load.onclick=()=>{
     const input=document.createElement('input')
     input.type='file';input.accept='.json'
     input.onchange=async()=>{
       const file=input.files[0]
       if(!file)return
       try{
         if(file.size>2000000)throw Error('2 MB')
         const {added,visits}=parseSpots(JSON.parse(await file.text()),cities,events)
         cities.push(...added);events.push(...visits)
         apply({theme:'visit'})
       }catch(err){load.textContent=err instanceof SyntaxError?'JSON ?':err.message}
     }
     input.click()
   }
   if(filter.theme==='peak'){
     const hint=document.createElement('small')
     hint.textContent=t('长按或右键地图记录山峰 · 仅保存在本机浏览器','Hold or right-click the map to record a peak locally','Lange drücken oder Rechtsklick für lokale Einträge')
     dialog.querySelector('section').after(hint)
   }
   dialog.querySelector('footer').prepend(replay,load)
   if(events.some(e=>e.theme==='visit'&&!e.publicStory)){
     const note=document.createElement('small')
     note.textContent=t('导入仅本页有效，刷新后清除','Imported until reload','Import bis zum Neuladen')
     dialog.querySelector('section').after(note)
   }
   const list=dialog.querySelector('main')
   const rows=experienceRows(filter)
   for(const p of cities.filter(p=>p.kind==='peak'&&!p.sample&&visible(p)))rows.push({points:[p]})
   for(const {event,points} of rows){
     const row=document.createElement('button')
     const year=document.createElement('b'),copy=document.createElement('span'),info=document.createElement('small')
     year.textContent=event?.years||(event?'✦':'△')
     copy.textContent=event?.names[lang]||points[0].name
     const chapter=event?.chapter
     const places=points.map(p=>p.names[lang]).join(' · ')
     info.textContent=event?[event.theme==='field'?locations[chapter].label[lang]:'',places].filter(Boolean).join(' · '):peakInfo(points[0],lang)
     copy.append(info)
     row.append(year,copy,'↗')
     row.onclick=()=>{
       dialog.close()
       if(event)readStory(event)
       else map.locate(cities.indexOf(points[0]))
     }
     list.append(row)
   }
   if(!list.children.length)list.textContent=t('没有匹配的足迹','No matching places','Keine passenden Orte')
   dialog.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>dialog.close())
   dialog.querySelector('[data-reset]').onclick=()=>apply({})
 }
 function apply(next){
   filter=next;label();reset();map.center(null,true)
   if(dialog.open)render()
 }
 return {stop,visible,accepts,records,apply,language(i){lang=i;label()},open(){render();dialog.showModal()}}
}
