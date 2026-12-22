export function parseSpots(rows,places,records){
 if(!Array.isArray(rows)||!rows.length||rows.length>2000)throw Error('JSON array: 1–2000')
 const added=[],visits=[],ids=new Set(records.map(e=>e.id))
 const known=new Set(places.map(p=>p.id))
 const safe=s=>typeof s==='string'&&s.trim()&&!/[<&]/.test(s)
 const localized=s=>[s,s,s]
 for(const [i,r] of rows.entries()){
   const fail=()=>{throw Error('Invalid row #'+(i+1))}
   if(!r||![r.id,r.place].every(s=>typeof s==='string'&&/^[a-z0-9_-]+$/i.test(s))||
      ids.has(r.id)||!safe(r.title)||!Number.isInteger(r.year)||r.year<1900||r.year>2100||
      (r.note!=null&&!safe(r.note)))fail()
   if(!known.has(r.place)){
     if(!safe(r.name)||!Number.isFinite(r.lat)||Math.abs(r.lat)>90||!Number.isFinite(r.lon)||Math.abs(r.lon)>180||
       typeof r.country!=='string'||!/^[A-Z]{2}$/.test(r.country))fail()
     added.push({id:r.place,names:localized(r.name),country:r.country,lat:r.lat,lon:r.lon})
     known.add(r.place)
   }
   ids.add(r.id)
   visits.push({id:r.id,places:[r.place],theme:'visit',chapter:null,years:String(r.year),names:localized(r.title),text:localized(r.note||String(r.year))})
 }
 return {added,visits}
}

export function replayYears(places,events,filter,match){
 const years=new Set()
 for(const e of events){
   if(!e.years)continue
   if(!places.some(p=>e.places.includes(p.id)&&match(p,e,{...filter,year:''})))continue
   const [start,end=start]=e.years.split('–').map(Number)
   for(let y=start;y<=end;y++)years.add(y)
 }
 return [...years].sort((a,b)=>a-b)
}
