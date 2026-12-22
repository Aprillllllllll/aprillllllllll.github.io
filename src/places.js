export const cities=[
 {id:'hangzhou',country:'CN',lon:120.16,lat:30.27,names:['杭州','Hangzhou','Hangzhou']},
 {id:'haining',country:'CN',lon:120.68,lat:30.51,names:['海宁','Haining','Haining']},
 {id:'shenzhen',country:'CN',lon:114.06,lat:22.54,names:['深圳','Shenzhen','Shenzhen']},
 {id:'munich',country:'DE',lon:11.58,lat:48.14,names:['慕尼黑','Munich','München']},
 {id:'changsha',country:'CN',lon:112.94,lat:28.23,names:['长沙','Changsha','Changsha']},
 {id:'rome',country:'IT',lon:12.5,lat:41.9,names:['罗马','Rome','Rom']},
 {id:'milan',country:'IT',lon:9.19,lat:45.46,names:['米兰','Milan','Mailand']},
 {id:'turin',country:'IT',lon:7.69,lat:45.07,names:['都灵','Turin','Turin']},
]
export const events=[

 {id:'master',theme:'study',years:'2023–2026',places:['hangzhou','haining'],chapter:1,names:['浙江大学 · 硕士','ZJU · Master’s','ZJU · Masterstudium']},
 {id:'insta',theme:'work',years:'2026',places:['shenzhen'],chapter:5,names:['影石 · 端侧感知','Insta360 · Embedded perception','Insta360 · Embedded Perception']},
 {id:'exchange',theme:'study',years:'2024',places:['munich'],chapter:2,names:['慕尼黑工业大学 · 交换','TUM · Exchange','TUM · Austausch']},
 {id:'degree',theme:'study',years:'2019–2023',places:['changsha'],chapter:0,names:['中南大学 · 统计学','CSU · Statistics','CSU · Statistik']},
 {id:'fieldwork',years:'2025',theme:'field',places:['milan','turin','rome'],chapter:1,names:['中国企业出海专项调研','Chinese companies abroad','Chinesische Firmen im Ausland'],
 text:['参与浙江大学中国企业出海调研，调研地点包括米兰、都灵和罗马。','Milan, Turin and Rome were sites of Zhejiang University’s field study on Chinese companies expanding abroad.','Mailand, Turin und Rom waren Orte der Feldstudie der Universität Zhejiang zur Auslandsexpansion chinesischer Unternehmen.']}
]
export const atPlace=(id,records=events)=>records.filter(event=>event.places.includes(id))

export function matches(place,event,filter){
 if(filter.country&&filter.country!==place.country)return false
 if(filter.chapter&&filter.chapter!==String(event.chapter))return false
 if(filter.theme&&filter.theme!==event.theme)return false
 if(filter.year){
   if(!event.years)return false
   const [start,end=start]=event.years?.split('–').map(Number)??[]
   if(!(start<=+filter.year&&+filter.year<=end))return false
 }
 return true
}

export function experienceRows(filter,places=cities,records=events){
 const byId=new Map(places.map(p=>[p.id,p]))
 return records.map(event=>({event,points:event.places.map(id=>byId.get(id)).filter(p=>p&&matches(p,event,filter))}))
   .filter(row=>row.points.length||row.event.publicStory&&!row.event.places.length&&!filter.country&&!filter.year&&!filter.chapter&&(!filter.theme||filter.theme==='visit'))
   .sort((a,b)=>parseInt(b.event.years)-parseInt(a.event.years))
}
