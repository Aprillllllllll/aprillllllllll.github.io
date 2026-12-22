export const states={
 pending:['待确认','Unconfirmed','Unbestätigt'],
 wish:['想去','Wishlist','Wunschziel'],
 visited:['已到访','Visited','Besucht'],
 summit:['已登顶','Summited','Gipfel erreicht']
}
export function peakInfo(p,lang){
 return [states[p.status??'pending']?.[lang],p.elevation!=null?p.elevation+' m':'',p.route].filter(Boolean).join(' · ')
}
const key='atlas.local.peaks.v1'
export function loadPeaks(){
 try{return JSON.parse(localStorage.getItem(key)||'[]').filter(p=>p.kind==='peak'&&Number.isFinite(p.lon)&&Number.isFinite(p.lat))}
 catch{return []}
}
export function peakEditor(game,changed){
 const dialog=document.createElement('dialog')
 dialog.id='peakEditor'
 game.append(dialog)
 return (language,place,lon,lat)=>{
   const t=(...words)=>words[language]
   const fields=[
     ['name',t('山峰原名','Original name','Originalname'),'required maxlength="80"'],
     ['elevation',t('海拔（米，可选）','Elevation (m, optional)','Höhe (m, optional)'),'type="number" step="any"'],
     ['route',t('徒步路线（可选）','Hiking route','Wanderroute'),'maxlength="240"'],
     ['lat',t('纬度','Latitude','Breitengrad'),'type="number" required min="-90" max="90" step="any"'],
     ['lon',t('经度','Longitude','Längengrad'),'type="number" required min="-180" max="180" step="any"']
   ]
   dialog.innerHTML='<form><h2>'+t('记录山峰','Record a peak','Gipfel erfassen')+'</h2><p>'+
     t('仅保存在此浏览器。坐标取自地图选点，请核对。','Saved in this browser only. Check the selected coordinates.','Nur in diesem Browser gespeichert. Koordinaten des Punkts prüfen.')+'</p>'+
     '<label>'+t('状态','Status','Status')+'<select name="status">'+Object.entries(states).map(([id,n])=>'<option value="'+id+'">'+n[language]+'</option>').join('')+'</select></label>'+
     fields.map(([name,label,attrs])=>'<label>'+label+'<input name="'+name+'" '+attrs+'></label>').join('')+
     '<p role="alert"></p><button type="button">'+t('取消','Cancel','Abbrechen')+'</button><button class="action">'+t('保存','Save','Speichern')+'</button></form>'
   const form=dialog.querySelector('form')
   const values=place||{lon:lon.toFixed(5),lat:lat.toFixed(5)}
   form.elements.namedItem('status').value=place?.status??'pending'
   for(const [name] of fields)form.elements.namedItem(name).value=values[name]??''
   form.querySelector('button').onclick=()=>dialog.close()
   form.onsubmit=e=>{
     e.preventDefault()
     const data=new FormData(form),name=data.get('name').trim()
     if(!name)return
     const peak={id:place?.id??'peak-'+crypto.randomUUID(),kind:'peak',name,names:[name,name,name],
       status:data.get('status'),route:data.get('route').trim(),
       lat:+data.get('lat'),lon:+data.get('lon'),elevation:data.get('elevation')===''?null:+data.get('elevation')}
     try{localStorage.setItem(key,JSON.stringify([...loadPeaks().filter(p=>p.id!==peak.id),peak]))}
     catch{form.querySelector('[role=alert]').textContent=t('保存失败','Could not save','Speichern fehlgeschlagen');return}
     dialog.close();changed(peak)
   }
   dialog.showModal()
 }
}
