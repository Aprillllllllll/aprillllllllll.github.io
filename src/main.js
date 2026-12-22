import shared from '../public-atlas.json'
import {project as projectPublic} from './public-atlas.js'
import {cities as atlasCities,events as atlasEvents} from './places.js'
const published=projectPublic(shared,atlasCities)
for(const p of published.places){
 const city=atlasCities.find(c=>c.id===p.id)
 if(city)city.star=true
 else atlasCities.push(p)
}
atlasEvents.push(...published.records)
import {phaseAt,drawMoon,nightHours,moonCopy,moonPanel,updateMoons} from './moon.js'
import {resizeGame} from './resize.js'
import {addPostcards} from './postcards.js'
import {locations as loc,tr,guide,siteOf,places,lanes} from './data.js'
import {explore} from './explore.js'
import {makeWorld} from './world.js'
import {startImage} from './fft.js'
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)]
Object.assign(tr,moonCopy)
const art={
moon:'M21 14.7A9.2 9.2 0 0 1 9.3 3 9.25 9.25 0 1 0 21 14.7ZM17 2v6m-3-3h6m1 4v3m-1.5-1.5h3',
sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0',
arrow:'M6 18 18 6M6 6h12v12',page:'M5 3h10l4 4v14H5zM14 3v6h5M9 13h6m-6 4h5',
route:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15',
focus:'M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M7 12a5 5 0 1 1 10 0 5 5 0 1 1-10 0',
help:'M2 12a10 10 0 1 1 20 0 10 10 0 1 1-20 0M9 9a3 3 0 1 1 4.8 2.4Q12 12 12 14M12 17h.1',
left:'M15 5 8 12l7 7',right:'M9 5l7 7-7 7',cross:'m6 6 12 12M6 18 18 6',
star:'M12 2 15 8.7 22 9.4 16.8 14.4 18.3 21 12 17.7 5.7 21 7.2 14.4 2 9.4 9 8.7Z',
pixel:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
paw:'M6.6 14Q12 5 17.4 14C23 22 16 21 12 20 8 21 1 22 6.6 14M2 10a1.4 2 0 1 0 2.8 0 1.4 2 0 1 0-2.8 0M19 10a1.4 2 0 1 0 2.8 0 1.4 2 0 1 0-2.8 0M7 5a1.4 2 0 1 0 2.8 0 1.4 2 0 1 0-2.8 0M14 5a1.4 2 0 1 0 2.8 0 1.4 2 0 1 0-2.8 0'
}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" width="22" height="22" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="'+(k==='star'?'#ffbf31':k==='paw'?'currentColor':'none')+'"><path d="'+art[k]+'"/></svg>'
$$('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const canvas=$('#world'),panel=$('#panel'),details=$('#details'),go=$('#go')
let lang=0,low=matchMedia('(prefers-reduced-motion: reduce)').matches
try{const l=Number(localStorage.getItem('bayesLang'));if([0,1,2].includes(l))lang=l}catch{}
const t=k=>tr[k][lang],date=i=>(loc[i].dateLabel?t(loc[i].dateLabel)+' · ':'')+loc[i].date+(i===5?' – '+t('now'):'')
let world
try{world=makeWorld(canvas)}catch(err){console.error(err)}
const seen=new Set(),pressed=new Set()
const origin=loc.map((_,i)=>loc[siteOf(i)].pos),path=origin.map(([x,z])=>[x,z+1.64])
const progress=()=>seen.size+' / '+places.length
const complete=()=>seen.size===places.length
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const person=(x,z)=>({x,z,angle:.18,speed:0,phase:0})
const p=person(-14.76,7.94),d=person(-12.15,8.085)
const pos=a=>[a.x,a.z],delta=(a,b)=>[b[0]-a[0],b[1]-a[1]]
let target=-1,here=-1,plan=[],leading=[],follow=false,pixel=false,zoom=1,walked=false
let W=0,H=0,heading=.21,elevation=.752,frameSpan=0,cx=0,cz=0,headingNow=.21
let uiTime=0,tm=0,petTime=-4,notifyTimer,joy=[0,0],screen='',index=0,dirty=true
let robotAction=-1,robotReactAt=-Infinity,robotResetTimer
const nodes=[],links=[]
function node(pt){nodes.push(pt);links.push([]);return nodes.length-1}
function link(a,b){links[a].push(b);links[b].push(a)}
path.forEach(node)
link(1,3)
const crossings=[]
for(const [i,j,[a,b]] of lanes){
 const via=i===4?[[15.95,7.29],[15.95,2.67],[13,2.67]]:[]
 let previous=i
 for(const q of [...via,a,b]){
   const id=node(q);link(previous,id);previous=id
 }
 link(previous,j)
 crossings.push([a,b])
}
function inside(x,z){
 if(places.some(i=>Math.hypot((x-origin[i][0])/1.08,z-origin[i][1])<(i===1?4.77:4.35)))return true
 return crossings.some(([[u,v],[r,s]])=>{
   const dx=r-u,dz=s-v
   const f=Math.min(1,Math.max(0,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)))
   return Math.hypot(x-u-f*dx,z-v-f*dz)<.76
 })
}
const blocked=(x,z)=>places.some(i=>{const [a,b]=origin[i];return Math.abs(x-a)<(i===1?2.98:2.43)&&z-b>(i===2?-2.42:-2.54)&&z-b<.78})
const allowed=(x,z)=>inside(x,z)&&!blocked(x,z)
function clear(a,b){
 const n=Math.ceil(dist(a,b)/.13)
 for(let j=1;j<n;j++)if(!allowed(a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n))return false
 return true
}
// The guide follows the route graph, including bends around the buildings.
function route(start,end,idx){
 if(dist(start,end)<.15)return [end]
 if(clear(start,end)&&dist(start,end)<6)return [end]
 let queue=[],cost=[],prior=[]
 for(let i=0;i<nodes.length;i++){
 cost[i]=clear(start,nodes[i])?dist(start,nodes[i]):Infinity
 queue.push(i);prior.push(-1)
 }
 while(queue.length){
 queue.sort((a,b)=>cost[b]-cost[a])
 const u=queue.pop()
 for(const v of links[u]){
 const val=cost[u]+dist(nodes[u],nodes[v])
 if(val<cost[v]){cost[v]=val;prior[v]=u}
 }}
 let goal=idx
 if(idx<0){
 let best=Infinity
 nodes.forEach((n,i)=>{const value=cost[i]+dist(n,end);if(value<best&&clear(n,end)){goal=i;best=value}})
 }
 if(!Number.isFinite(cost[goal]))return detour(start,end)
 const pts=idx>=0?[]:[end]
 while(goal>=0){pts.unshift(nodes[goal]);goal=prior[goal]}
 return pts
}
// Connect taps behind the landmarks to the nearest clear lane.
function detour(start,end){
 const via=[]
 for(const [x,z] of origin)for(const a of [-2.86,2.86])for(const b of [-2.88,1.46])via.push([x+a,z+b])
 const stops=[start,...via,...nodes,end],prior=new Map([[start,null]]),queue=[start]
 while(queue.length){
 const a=queue.shift()
 for(const b of stops){
 if(prior.has(b)||!clear(a,b))continue
 prior.set(b,a);queue.push(b)
 if(b===end){const r=[];for(let q=b;q!==start;q=prior.get(q))r.unshift(q);return r}
 }}
 return []
}
function pinLabel(i){return '<span class="label"><small>'+loc[i].year+'</small>'+loc[i].label[lang]+'</span>'}
const pins=loc.map((l,i)=>{
 if(siteOf(i)!==i)return null
 const b=document.createElement('button');b.className='pin';$('#labels').appendChild(b)
 b.onclick=()=>{if((target>=0&&siteOf(target)===i)||(here>=0&&siteOf(here)===i)){const entry=target>=0&&siteOf(target)===i?target:here;stop();refresh();show('story',entry)}else navigate(i)}
 return b
})
const moonButton=$('#moon'),theme=$('#theme')
let preference='auto',night=false,lunar,moonX=0,moonY=0,moonCache=''
try{const saved=localStorage.getItem('bayesLight');if(['night','day'].includes(saved))preference=saved}catch{}
const preview=new URLSearchParams(location.search).get('theme')
if(['night','day','auto'].includes(preview))preference=preview
function setMode(value){
 preference=value
 if(preview){
   const url=new URL(location.href)
   url.searchParams.delete('theme')
   try{history.replaceState(null,'',url)}catch{}
 }
 try{localStorage.setItem('bayesLight',value)}catch{}
 refresh()
}
function updateSky(){
 const now=new Date()
 night=preference==='auto'?nightHours(now):preference==='night'
 document.documentElement.classList.toggle('night',night)
 document.querySelector('meta[name=theme-color]').content=night?'#1d2028':'#fcfcf3'
 theme.title=t(night?'day':'night')
 theme.setAttribute('aria-label',theme.title)
 theme.querySelector('i').innerHTML=icon(night?'sun':'moon')
 theme.querySelector('span').textContent=theme.title
 moonButton.hidden=!night
 lunar=phaseAt(now,lang)
 if(night){
   const key=now.getTime()/60000|0
   if(key!==moonCache){
     drawMoon(moonButton.firstElementChild,lunar)
     moonCache=key
   }
   moonButton.title=t('nowMoon')+' · '+lunar.name+' · '+lunar.pct
   moonButton.setAttribute('aria-label',moonButton.title)
   moonButton.style.removeProperty('top')
   moonButton.style.removeProperty('width')
   const badge=$('#identity').getBoundingClientRect()
   const natural=moonButton.getBoundingClientRect()
   if(natural.left<badge.right+6 && natural.top<badge.bottom+9){
      const top=badge.bottom+9
      moonButton.style.top=top+'px'
      if(!follow&&W<761&&H>W*1.22){
         moonButton.style.width=Math.max(42,Math.min(natural.width,H*.21+15-top))+'px'
      }
   }
   const rect=moonButton.getBoundingClientRect()
   moonX=rect.x+rect.width/2;moonY=rect.y+rect.height/2
 }
 if(screen==='moon')updateMoons(details,now,lang)
 dirty=true
}
theme.onclick=()=>setMode(night?'day':'night')
moonButton.onclick=()=>show('moon')
setInterval(()=>{if(!document.hidden)updateSky()},60000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateSky()})
addEventListener('pageshow',updateSky)
const responsive=()=>W<=760||matchMedia('(pointer:coarse)').matches
// Group short bilingual terms and their punctuation on narrow screens.
const keepTerms=text=>text.replace(/（[^）]+）[，。]?|电子信息硕士|反问题|如今在影石做|无人机端侧感知[，。]/g,'<span class="term">$&</span>')
function refresh(){
 document.documentElement.lang=['zh-CN','en','de'][lang]
 document.title='Tangram.me · '+t('island')+' · '+t('name')
 $$('[data-t]').forEach(e=>e.textContent=t(e.dataset.t))
 $$('[data-hint]').forEach(e=>{e.title=t(e.dataset.hint);e.setAttribute('aria-label',e.title)})
 $$('[data-lang]').forEach(e=>e.setAttribute('aria-pressed',+e.dataset.lang===lang))
 $('#profile').setAttribute('aria-label',t('cv'));$('#travel').setAttribute('aria-label',t('all'))
 $('#world').setAttribute('aria-label',t('island'));$('#joy').setAttribute('aria-label',t('move'))
 $('#skin span').textContent=t(pixel?'iso':'px');$('#skin').setAttribute('aria-pressed',pixel)
 $('#camera').setAttribute('aria-label',t(follow?'map':'look'));$('#camera').title=t(follow?'map':'look')
 $('#camera i').innerHTML=icon(follow?'route':'focus')
 $('#game').classList.toggle('overview',!follow)
 $('#identity small').textContent=t('quickuni')+(W<761?'\n':'  ·  ')+'C++ / Linux / ONNX'
 $('#identity strong').innerHTML=keepTerms(t('trajectory'))
 updateSky()
 $('#tip').textContent=!world?t('nosupport'):target>=0?t('onRoute'):t(responsive()?(follow?'touch':'tapLabel'):'tip')
 if(complete()&&target<0)$('#tip').textContent=t('end')
 $('#score span').textContent=progress()
 $('#score').setAttribute('aria-label',t('progress')+' '+progress())
 go.innerHTML='<i>'+icon('paw')+'</i>'+(target>=0?loc[target].label[lang]:here>=0?t('here'):walked?t('walk'):t('play'))
 for(const [i,btn] of pins.entries()){
 if(!btn)continue
 btn.innerHTML=pinLabel(i);
 if(W<370&&lang!==0&&i===0)btn.firstElementChild.lastChild.textContent="CSU"
 if(W<370&&lang===0&&i===5)btn.firstElementChild.lastChild.textContent="影石"
 btn.classList.toggle('done',seen.has(i));btn.classList.toggle('current',here>=0&&siteOf(here)===i);btn.classList.toggle('visiting',target>=0&&siteOf(target)===i)
 btn.title=loc[i].title[lang];btn.setAttribute('aria-label',loc[i].year+' '+loc[i].label[lang]+' '+btn.title)
 }
 dirty=true
}
function flash(str){clearTimeout(notifyTimer);const e=$('#notice');e.textContent=str;e.classList.add('show');notifyTimer=setTimeout(()=>e.classList.remove('show'),2600)}
function productBadge(){
 const bar=document.createElement('div')
 bar.className='products'
 bar.innerHTML='<span class="antigravityBadge"><svg viewBox="0 0 88 40" aria-label="AG" role="img"><path fill="currentColor" d="M0 40 20 0H34L50 32H66Q73 32 77 26H65L61 18H87V40H79V34Q75 40 65 40H44L27 6 14 32H34L38 40ZM41 0H67Q82 0 86 13H76Q73 8 65 8H45Z"/></svg>'+t('aircraft')+'</span>'
 return bar
}
function show(mode,i=0){
 screen=mode;index=i;pressed.clear();resetJoy()
 const h=txt=>'<h2>'+txt+'</h2>',para=txt=>'<p>'+txt+'</p>',tags=(txt,label)=>'<div class="tags"><span class="tagLabel">'+label+'</span><span class="tagValues">'+txt+'</span></div>'
 const action=(type,txt)=>'<button class="action" data-act="'+type+'">'+txt+'</button>'
 const list=ids=>ids.map(j=>{
   const children=j===0||j===1?'<span class="study">'+(j===0?loc[j].subject[lang]:t('subjects'))+'</span>':''
   return '<button data-story="'+j+'" class="row '+(seen.has(j)?'done':'')+'"><b>'+loc[j].year+'</b><span>'+loc[j].title[lang]+children+'</span><i>'+icon('right')+'</i></button>'
 }).join('')
 const item=loc[i]
 const resultCards=record=>record.results?.length?'<section class="resultSet"><h4 class="resultHeading">'+t('resultTitle')+'</h4><div class="resultGrid">'+record.results.map(r=>'<article class="resultCard"><span class="resultKind">'+t(r.kind)+'</span><h5>'+r.title[lang]+'</h5>'+(r.meta?'<p class="resultMeta">'+t(r.meta)+'</p>':'')+(r.inventors?'<p class="resultMeta">'+t(r.inventors)+'</p>':'')+(r.granted?'<p class="resultMeta">'+t(r.granted)+'</p>':'')+(r.number?'<p class="resultMeta"><b>'+t('patentNumber')+'</b> '+r.number+'</p>':'')+(r.bulletin?'<p class="resultMeta"><b>'+t('patentAnnouncement')+'</b> '+r.bulletin+'</p>':'')+(r.href?'<a class="resultLink" href="'+r.href+'" target="_blank" rel="noopener">'+t('readPaper')+'</a>':'')+'</article>').join('')+'</div></section>':''
 panel.classList.toggle('has-results',mode==='profile'||(mode==='story'&&Boolean(item.results?.length)))
 const win=complete()&&mode==='story'?'<div class="win">✦ '+t('finishedTour')+'  ·  '+t('finalNote')+'</div>':''
 const chapterHeading=title=>'<h2 class="chapterTitle">'+title.split(' · ').map(chunk=>'<span>'+chunk+'</span>').join('<i> · </i>')+'</h2>'
 const formatPoint=row=>row[lang].replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
 const project=()=>'<h3 class="project">'+item.project[lang]+'</h3>'+(item.projectPeriod?'<div class="projectPeriod"><span>'+t('projectPeriod')+'</span> · '+item.projectPeriod+'</div>':'')+(
    i===5?'<ol class="workRoute">'+item.points.map(row=>'<li>'+formatPoint(row)+'</li>').join('')+'</ol>':
    '<ul class="projectPoints">'+item.points.map(row=>'<li>'+formatPoint(row)+'</li>').join('')+'</ul>')+
    (item.relatedWork?'<section class="workExtensions"><h4>'+t('relatedWorkLabel')+'</h4>'+item.relatedWork.map(row=>'<p>'+formatPoint(row)+'</p>').join('')+'</section>':'')+
    (item.results?resultCards(item):(item.paper?'<details class="citation"><summary>'+t('publication')+'</summary><p class="paper">'+item.paper+'</p></details>':''))
 if(mode==='profile')details.innerHTML='<div class="date">'+t('name')+'</div>'+chapterHeading(loc[5].title[lang])+'<p class="degree">'+keepTerms(t('uni'))+'</p>'+para(keepTerms(t('bio')))+tags('C++ · Linux · ONNX · TensorRT · CUDA · MNN · Python · PyTorch · R',t('techStack'))+'<h3>'+t('edu')+'</h3>'+list([...places].reverse())+resultCards(loc[3])+para('<a style="color:inherit" href="https://github.com/aprillllllllll/aprillllllllll.github.io">GitHub ↗</a>')+'<h3>'+t('honor')+'</h3>'+para(t('honors'))
 if(mode==='list')details.innerHTML='<div class="date">2019 — '+t('now')+'</div>'+h(t('all'))+list(places)+para(t('ongoing'))
 if(mode==='moon'){
   moonPanel(details,t)
   updateMoons(details,new Date(),lang)
 }
 if(mode==='help')details.innerHTML=h(t('info'))+para(t('infoText'))+para(t('moonHelp'))+'<label><input id="autoSky" type="checkbox" '+(preference==='auto'?'checked':'')+'>'+t('auto')+'</label>'+'<label><input type="checkbox" id="motion" '+(low?'checked':'')+'>'+t('motion')+'</label>'+action('ok',t('back'))
 if(mode==='story')details.innerHTML='<div class="date">'+date(i)+'</div>'+chapterHeading(item.title[lang])+(item.role?para(item.role[lang]):'')+project()+(item.award?para('✦ '+item.award[lang]):'')+tags(item.tags,item.tagLabel[lang])+win+(i===5?'<button class="link" data-act="fit">'+t('task')+' ↗</button>':'')+(i===1?'<button class="link" data-act="fft">'+t('lab')+' ↗</button>':'')+
 (world?(here===i&&i!==5?action('next',t('next')+' · '+loc[i+1].label[lang]):action('travel',here===i?t('back'):t('go'))):'')+'<button class="link" data-act="list">← '+t('all')+'</button>'
 if(mode==='story'){
   if(siteOf(i)===1||i===2){
     const nav=document.createElement('div')
     nav.className='studyTabs'
     nav.innerHTML=[1,2,3].map((j,n)=>'<button data-story="'+j+'" aria-pressed="'+(j===i)+'">'+[t('imaging'),t('exchange'),t('wireless')][n]+'</button>').join('')
     details.querySelector('h2').after(nav)
   }
   if(i===5)details.querySelector('.tags').after(productBadge())
   addPostcards(details,i+1,lang)
   if(i===0)details.querySelector('.postcard')?.insertAdjacentHTML('beforeend','<button class="link" data-act="moon">☾ '+t('seeMoon')+' ↗</button>')
 }
 if(mode==='fit'){
 details.innerHTML='<div class="date">'+t('sample')+'</div>'+h(t('task'))+para(t('question'))+'<canvas id="fitDemo" width="320" height="320" role="img" aria-label="'+t('sample')+'"></canvas><div class="tasks">'+['cut','stretch','fit'].map(k=>'<button data-fit="'+k+'">'+t(k)+'</button>').join('')+'</div><p class="answer" aria-live="polite"></p><button class="link" data-act="work">← Insta360</button>'
 resizeGame(details,t)
 }
 if(mode==='fft'){
 details.innerHTML=h(t('lab'))+'<p id="guess"></p><canvas id="recon" width="128" height="128"></canvas>'+para(t('ftNote'))+'<div class="counter">'+t('coef')+'<output></output></div><input type="range" aria-label="'+t('coef')+'" min="1" max="64" value="4">'+action('school','← '+loc[1].label[lang])
 startImage(details,t)
 }
 if(mode==='field'){
   const event=atlas.event
   details.innerHTML='<div class="date">'+event.years+'</div>'+h(event.names[lang])+para(event.text[lang].replaceAll('&','&amp;').replaceAll('<','&lt;'))+(event.chapter==null?'':'<button class="action" data-story="'+event.chapter+'">'+loc[event.chapter].label[lang]+' ↗</button>')
 }
 if(atlas?.active&&atlas.event&&(mode==='field'||(mode==='story'&&atlas.event.chapter===i))){
   details.append(atlas.links(atlas.event))
 }
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
 details.querySelector('h2').tabIndex=-1;details.querySelector('h2').focus({preventScroll:true})
}
details.onclick=e=>{
 const btn=e.target.closest('button')
 if(!btn)return
 if(btn.dataset.story!=null){show('story',+btn.dataset.story);return}
 switch(btn.dataset.act){
 case 'first':if(world){panel.close();navigate(0)}else show('story',0);break
 case 'moon':show('moon');break
 case 'fit':show('fit',5);break
 case 'work':show('story',5);break
 case 'fft':show('fft',1);break
 case 'school':show('story',1);break
 case 'list':show('list');break
 case 'next':panel.close();navigate(index+1);break
 case 'travel':panel.close();if(here!==index)navigate(index);break
 case 'ok':panel.close();break
 }}
details.onchange=e=>{if(e.target.id==='autoSky')setMode(e.target.checked?'auto':night?'night':'day');if(e.target.id==='motion'){low=e.target.checked;dirty=true}}
$('#dismiss').onclick=()=>panel.close()
panel.addEventListener('click',e=>{if(e.target===panel)panel.close()})
panel.onclose=()=>{screen='';dirty=true}
$('#identity').onclick=$('#profile').onclick=()=>show('profile')
$('#travel').onclick=$('#score').onclick=()=>show('list')
$('#help').onclick=()=>show('help')
$$('[data-lang]').forEach(b=>b.onclick=()=>{lang=Number(b.dataset.lang);try{localStorage.setItem('bayesLang',lang)}catch{}$('#notice').classList.remove('show');refresh()})
$('#skin').onclick=()=>{pixel=!pixel;refresh()}
function toggleCamera(){follow=!follow;zoom=1;refresh()}
$('#camera').onclick=toggleCamera
function changeZoom(f){
 if(!follow&&f>1&&zoom>=.99){follow=true;zoom=.79}
 else if(follow&&zoom<=.8&&f<1){follow=false;zoom=1}
 else zoom=Math.max(.75,Math.min(follow?1.65:1,zoom*f))
 refresh()
}
$('#plus').onclick=()=>changeZoom(1.22)
$('#minus').onclick=()=>changeZoom(1/1.22)
function stop(){plan=[];leading=[];target=-1}
function startWalk(){if(!follow){follow=true;zoom=1}walked=true}
function visit(i){
 here=i
 if(!seen.has(siteOf(i))){
 seen.add(siteOf(i));petTime=uiTime
 flash(complete()?t('end'):'★  '+loc[i].label[lang]+'   '+progress())
 }
 refresh()
}
function navigate(i){
 atlas?.back()
 if(!world)return show('story',i)
 stop();startWalk();target=i
 if(low||dist(pos(p),path[i])<.15){
 p.x=path[i][0];p.z=path[i][1];d.x=p.x+1.1;d.z=p.z+.52
 target=-1;visit(i);show('story',i);return
 }
 plan=route(pos(p),path[i],i)
 leading=route(pos(d),path[i],i)
 leading.push([path[i][0]+1.63,path[i][1]+.24])
 if(!plan.length){stop();show('story',i)}
 refresh()
}
function walkTo(pt){
 stop();startWalk();plan=route(pos(p),pt,-1);leading=route(pos(d),pt,-1)
 refresh()
}
function travel(step){
 let i=target>=0?target:here>=0?here:-1
 if(i<0&&walked)i=closest(pos(p))
 navigate(i<0?(step>0?0:5):(i+step+6)%6)
}
function closest(a){return path.reduce((best,b,i)=>dist(a,b)<dist(a,path[best])?i:best,0)}
$('#prev').onclick=()=>travel(-1);$('#next').onclick=()=>travel(1)
go.onclick=()=>{if(target>=0){const to=target;stop();refresh();show('story',to)}else if(here>=0)show('story',here);else travel(1)}
const arrows=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD']
addEventListener('keydown',e=>{
 if(panel.open||e.metaKey||e.altKey||e.ctrlKey)return
 if(atlas?.active){if(e.code==='Escape')atlas.back();return}
 if(arrows.includes(e.code)){pressed.add(e.code);e.preventDefault()}
 if(e.code==='KeyM'&&!e.repeat)toggleCamera()
 if(e.code==='Escape'&&follow)toggleCamera()
})
addEventListener('keyup',e=>pressed.delete(e.code))
addEventListener('blur',()=>{pressed.clear();resetJoy()})
const stick=$('#joy')
function stickInput(e){
 const b=stick.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,z=e.clientY-b.top-b.height/2
 const k=Math.max(1,Math.hypot(x,z)/32)
 joy=[x/(32*k),z/(32*k)]
 stick.firstElementChild.style.transform='translate('+x/k+'px,'+z/k+'px)'
}
function resetJoy(){joy=[0,0];stick.firstElementChild.style.transform=''}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stickInput(e)}
stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))stickInput(e)}
stick.onlostpointercapture=resetJoy;stick.onpointercancel=resetJoy
canvas.onpointerup=e=>{
 if(!world)return
 const pt=[e.clientX,e.clientY]
 const dogDistance=dist(world.project(d.x,d.z,follow?1.04:1.3),pt),robotDistance=dist(world.project(p.x,p.z,1.9),pt)
 const dogRadius=follow?40:23,robotRadius=Math.max(follow?38:22,W/Math.max(frameSpan,1)*.82)
 if(robotDistance<robotRadius&&robotDistance<dogDistance){robotAction=(robotAction+1)%5;robotReactAt=uiTime;dirty=true;clearTimeout(robotResetTimer);if(low)robotResetTimer=setTimeout(()=>{robotAction=-1;robotReactAt=-Infinity;dirty=true},1550);return}
 if(dogDistance<dogRadius){petTime=uiTime;flash('♥  '+t('hero')+' · '+(here===-1?t('fun'):guide[here][lang]));return}
 const dish=world.project(2.14,-.06,1.15)
 if(dist(dish,pt)<Math.max(15,W/frameSpan*1.08)){
   if(here===1||here===3){here=3;stop();refresh();show('story',3)}
   else navigate(3)
   return
 }
 const [ix,iz]=origin[5]
 if(dist(world.project(ix+2.83,iz+.71,1.12),pt)<Math.max(16,W/frameSpan*.98)||
    dist(world.project(ix+2.07,iz-.39,2.8),pt)<Math.max(17,W/frameSpan*1.37)){
   if(here===5)show('story',5)
   else navigate(5)
   return
 }
 const q=world.unproject(...pt)
 const idx=origin.findIndex(([a,b])=>Math.hypot(q[0]-a,q[1]-b)<5.1)
 if(idx>=0&&(!follow||blocked(...q)||dist(q,path[idx])<1.2)){
 if(here>=0&&siteOf(here)===idx)show('story',here);else navigate(idx)
 }else if(allowed(...q))walkTo(q)
}
function approach(a,arr,v,dt){
 let budget=v*dt
 while(arr.length){
 const q=arr[0],len=dist(q,pos(a))
 if(len<.006){arr.shift();continue}
 const [dx,dz]=delta(pos(a),q)
 a.angle=Math.atan2(dx,dz)
 const amount=Math.min(len,budget)
 a.x+=dx*amount/len;a.z+=dz*amount/len;budget-=amount
 if(amount===len)arr.shift()
 if(budget<=.0001)break
 }}
function tick(dt){
 const down=(a,b)=>Number(pressed.has(a)||pressed.has(b))
 const vx=joy[0]+down('ArrowRight','KeyD')-down('ArrowLeft','KeyA'),vz=joy[1]+down('ArrowDown','KeyS')-down('ArrowUp','KeyW')
 const norm=Math.hypot(vx,vz),manual=norm>.12
 const before=pos(p),dogBefore=pos(d)
 if(manual){
 if(plan.length||!follow||!walked){stop();startWalk();refresh()}
 const k=dt*5.8/Math.max(1,norm),x=(vx*Math.cos(headingNow)+vz*Math.sin(headingNow))*k,z=(vz*Math.cos(headingNow)-vx*Math.sin(headingNow))*k
 if(allowed(p.x+x,p.z))p.x+=x
 if(allowed(p.x,p.z+z))p.z+=z
 p.angle=Math.atan2(x,z)
 }else if(plan.length){
 const speed=target<0?5.4:Math.min(18,5.5+dist(path[target],pos(p))*.6)
 approach(p,plan,speed,dt)
 approach(d,leading,speed*(dist(pos(d),pos(p))<1.45?1.3:.99),dt)
 if(!plan.length&&target>=0){
 p.angle=headingNow+.1;d.angle=headingNow-.32
 const i=target;stop();visit(i);show('story',i)
 }
 }
 if(!plan.length){
 const nearest=closest(pos(p)),idx=nearest===1&&(here===3||here===2)?3:nearest,distance=dist(path[idx],pos(p))
 if(distance<1.16&&here!==idx){visit(idx)}
 else if(distance>1.6&&here!==-1){here=-1;refresh()}
 if(walked){
 let dest=[p.x+1.63,p.z+.24]
 if(manual)dest=[p.x+Math.sin(p.angle)*1.28,p.z+Math.cos(p.angle)*1.28]
 if(!allowed(...dest))dest=[[p.x-1.31,p.z],[p.x,p.z+1.22],[p.x,p.z-1.22],pos(p)].find(q=>allowed(...q)&&clear(pos(p),q))||pos(p)
 if(!clear(pos(d),dest)&&dist(pos(d),dest)>.3){
 if(leading.length===0)leading=route(pos(d),pos(p),-1)
 approach(d,leading,8,dt)
 }else{leading=[];if(dist(pos(d),dest)>.07)approach(d,[dest],7.9,dt)
 else d.angle=headingNow-.26}
 }}
 for(const [a,old] of [[p,before],[d,dogBefore]]){
 const moved=dist(old,pos(a))
 a.speed+=(Math.min(1,moved/(dt*3+.00001))-a.speed)*Math.min(1,dt*16)
 a.phase+=Math.min(.67,moved*(a===p?2.6:3.9))
 }
}
let atlas,lookX=0,lookY=0,parallaxX=0,parallaxY=0
addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse')return
 lookX=e.clientX/W-.5
 lookY=e.clientY/H-.5
})
document.addEventListener('mouseleave',()=>{lookX=lookY=0})
try{if(world)atlas=explore($('#game'),()=>{pressed.clear();resetJoy();dirty=true},event=>show(event.text?'field':'story',event.chapter))}catch(err){console.warn(err)}
function render(dt){
 const portrait=W<=760&&H>W*1.22
 const depth=atlas?.step(low,portrait)??0
 const lift=portrait ? (night ? -.008 : .009) : .031
 const motion=atlas&&!low&&!follow ? 1-depth : 0
 const ease=1-Math.exp(-dt*4)
 parallaxX+=(lookX-parallaxX)*ease
 parallaxY+=(lookY-parallaxY)*ease
 const bob=motion*(Math.sin(tm*.91)*3.3+parallaxY*7)/H
 // Let the islands rise ahead of the distant horizon.
 const rise=portrait ? depth*(1.55-.55*depth) : depth
 const shift=atlas&&!follow ? lift+bob+rise*.83 : rise*1.3
 const small=W<760,tall=H>W*1.22,land=H<550&&W>H
 heading=tall&&!follow?1.49:follow?.35:.16
 elevation=follow?.69:tall?.94:.765
 let span
 if(follow)span=Math.max(land?18:small?12.4:17.2,(land?10.6:11.8)*W/H)/zoom
 else if(tall)span=Math.max(25.4,44*W/(H-(night?255:219)))/zoom
 else span=Math.max(43.5,25.8*W/Math.max(H-(land?100:177),H*.56))/zoom
 if(shift&&!follow)span*=portrait ? 1.085 : tall ? 1.12 : 1.075
 const toX=follow?p.x+.44:tall?(night?-.56:.38):0,toZ=follow?p.z-1.29:tall?0:land?-.87:-1.02
 const f=low||!frameSpan?1:1-Math.exp(-dt*5.9)
 cx+=(toX-cx)*f;cz+=(toZ-cz)*f
 frameSpan+=(span-frameSpan)*f;headingNow+=(heading-headingNow)*f
 world.resize(W,H,pixel)
 world.setNight(night,lunar.fraction,moonX,moonY)
 world.setCamera(cx+motion*parallaxX*frameSpan*14/W,cz,frameSpan,headingNow,elevation,shift)
 const jump=low?0:Math.sin(Math.PI*Math.min(1,(uiTime-petTime)/.75))
 const scale=1+Math.max(0,Math.min(.27,(frameSpan-20)/53))
 const reaction=low?Number(robotAction>=0&&uiTime-robotReactAt<1.55):Math.max(0,1-(uiTime-robotReactAt)/1.55)
 world.draw(tm,dt,p,d,seen,jump,low,scale,robotAction,reaction)
 try{atlas?.draw(W,H,night,depth,pixel,lang,follow,world.project,origin,low?0:tm,motion*parallaxX,siteOf(target>=0?target:here>=0?here:closest(pos(p))))}
 catch(err){console.warn(err);atlas.remove();atlas=null;frameSpan=0;return render(0)}
 pins.forEach((el,i)=>{
 if(!el)return
 const current=here>=0&&siteOf(here)===i
 const [x,z]=origin[i]
 const pt=world.project(x,z,[5.26,4.48,5.29,4.45,4.68,5.48][i])
 const hide=(depth>0)||follow&&!current&&(pt[0]<75||pt[0]>W-75||pt[1]<92||pt[1]>H-85||dist(pos(p),[x,z])>frameSpan*.53+1.4)
 if(!follow&&tall&&W<=760){
 const left=i===0||i===3||i===4
 pt[0]=W*(i===1?.5:left?.265:.735)
 pt[1]=H*(.5-shift)+((x+(night?1.34:.4))/frameSpan*W*.819)-W/frameSpan*3.25
 if(atlas&&(i===0||i===2))pt[1]=Math.max(pt[1],$('#identity').getBoundingClientRect().bottom+55)
 }
 if(!follow&&i===2&&!tall)pt[1]=Math.max(pt[1],$('#identity').getBoundingClientRect().bottom+(land?46:60))
 if(follow&&current){
   pt[0]=Math.max(94,Math.min(W-101,pt[0]))
   const rect=$('#identity').getBoundingClientRect()
   const limit=pt[0]-100>rect.right?65:Math.min(H*.325,rect.bottom+60)
   if(pt[1]<limit&&!tall){el.hidden=true;return}
   pt[1]=Math.max(pt[1],limit)
 }
 if(night&&follow&&Math.abs(pt[0]-moonX)<124&&Math.abs(pt[1]-32-moonY)<74){el.hidden=true;return}
 el.hidden=hide
 if(!hide)el.style.transform='translate3d('+Math.round(pt[0])+'px,'+Math.round(pt[1])+'px,0) translate(-50%,-100%)'
 })
}
function resize(){W=canvas.clientWidth;H=canvas.clientHeight;frameSpan=0;refresh()}
addEventListener('resize',resize)
let last=0
function frame(now){
 requestAnimationFrame(frame)
 if(document.hidden||panel.open&&!dirty)return
 if(now-last<(plan.length||pressed.size||joy[0]||joy[1]?15.8:30)&&!dirty)return
 const dt=Math.min(.07,(now-last)/1000)
 last=now
 if(low&&!dirty&&!plan.length&&!pressed.size&&!joy[0]&&!joy[1]&&p.speed<.01&&d.speed<.01)return
 if(!atlas?.active&&!atlas?.moving){uiTime+=dt;if(!low)tm+=dt}
 if(!panel.open&&!atlas?.active&&!atlas?.moving)tick(dt)
 render(dt);dirty=false
}
resize()
if(world){render(0);requestAnimationFrame(frame)}
else{
 $('#labels').hidden=true;$('#joy').hidden=true;$('#zoom').hidden=true;$('.rail').hidden=true
 show('profile')
}
