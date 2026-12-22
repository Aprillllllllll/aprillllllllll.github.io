import {destinations,lookup} from './destinations.js'
function check(ok){if(!ok)throw Error('Invalid public Atlas snapshot')}
function keys(obj,allowed){
 check(obj&&Object.getPrototypeOf(obj)===Object.prototype&&Object.keys(obj).every(k=>allowed.includes(k)))
}
export function project(data,existing){
 keys(data,['stars','stories'])
 check(Array.isArray(data.stars)&&Array.isArray(data.stories))
 const places=data.stars.map((s,i)=>{
  keys(s,['city','lon','lat','country'])
  check(typeof s.city==='string'&&s.city.trim()&&Number.isFinite(s.lon)&&Math.abs(s.lon)<=180&&Number.isFinite(s.lat)&&Math.abs(s.lat)<=90)
  check(!('country' in s)||typeof s.country==='string'&&/^[A-Z]{2}$/.test(s.country))
  const found=existing.find(p=>p.lon===s.lon&&p.lat===s.lat&&p.names.includes(s.city))
  const d=lookup(destinations,s.city)
  return {...(found||{id:'star-'+i,names:d?.names||Array(3).fill(s.city),lat:s.lat,lon:s.lon,country:s.country,art:d?.art}),star:true}
 })
 const records=data.stories.map((s,i)=>{
  keys(s,['summary','points'])
  check(typeof s.summary==='string'&&s.summary.trim()&&Array.isArray(s.points)&&s.points.every(n=>Number.isInteger(n)&&n>=0&&n<places.length))
  return {id:'story-'+i,publicStory:true,places:[...new Set(s.points.map(n=>places[n].id))],theme:'visit',chapter:null,years:'',names:['旅途随笔','Journal entry','Reisenotiz'],text:Array(3).fill(s.summary)}
 })
 return {places,records}
}
