import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { phaseAt, firstEvening, nightHours } from '../src/moon.js'
import { locations, places, siteOf, guide, tr } from '../src/data.js'
import { postcards } from '../src/postcards.js'

test('2026 USNO phase times in UTC',()=>{
 for(const [stamp,index,lit] of [
  ['2026-12-09T00:52Z',0,0],['2026-12-17T05:42Z',2,.5],
  ['2026-12-24T01:28Z',4,1],['2026-12-30T18:59Z',6,.5]
 ]){
  const actual=phaseAt(new Date(stamp))
  assert.equal(actual.index,index)
  assert.ok(Math.abs(actual.fraction-lit)<.005)
 }
 assert.equal(phaseAt(new Date('2026-12-14T12:00Z')).waxing,true)
 assert.equal(phaseAt(new Date('2026-12-29T12:00Z')).waxing,false)
})

test('Bayes first evening, 20:00 China standard time',()=>{
 assert.equal(firstEvening.toISOString(),'2023-02-28T12:00:00.000Z')
 assert.equal(phaseAt(firstEvening).pct,'61%')
 assert.equal(phaseAt(firstEvening).name,'盈凸月')
 assert.equal(postcards[0].stop,1)
 assert.ok(postcards[0].title[0].includes('2023.02.28'))
})

test('local time boundaries',()=>{
 for(const [hour,min,night] of [[5,59,true],[6,0,false],[17,59,false],[18,0,true],[0,0,true]]){
   assert.equal(nightHours(new Date(2026,11,14,hour,min)),night)
 }
})

test('five islands, the return to Zhejiang, and three-language project points',()=>{
 assert.equal(places.length,5)
 assert.equal(siteOf(3),1)
 const localized=fields=>fields.forEach(group=>{
   assert.equal(group.length,3)
   assert.ok(group.every(value=>typeof value==='string' && value.length))
 })
 localized([...Object.values(tr),...guide])
 for(const record of locations){
   assert.ok(record.points.length>=1 && record.points.length<=(record===locations[5]?4:3))
   localized([record.label,record.title,record.project,...record.points])
   for(const translations of record.points)for(const value of translations){
      assert.equal(value.split('**').length%2,1)
   }
 }
})

test('self-contained page and both notices',()=>{
 const html=readFileSync(new URL('../play/index.html',import.meta.url),'utf8')
 assert.doesNotMatch(html,/<(?:script|img|link)\b[^>]*?(?:src|href)=["']https?:/i)
 for(const label of ['Volodymyr Agafonkin','three.js authors','2023.02.28','IIRM-JMAP'])assert.ok(html.includes(label),label)
})

test('CSU and Huawei copy stays localized across the profile and stories',()=>{
 const [csu,,,,hw]=locations
 for(let i=0;i<3;i++){
   for(const field of [csu.subject,csu.award,hw.role])assert.ok(field[i].trim())
   assert.match(csu.points[0][i],/IIRM-JMAP/)
 }
 assert.equal(csu.award[0],'中南大学优秀本科毕业论文')
 assert.equal(hw.tags,'Python · JavaScript · IaaS')
 assert.doesNotMatch(JSON.stringify([csu,hw]),/iBMA|0[.,]053|课题负责人/)
})

import {atPlace,events} from '../src/places.js'
test('Rome can link independent visits without assigning them all to ZJU',()=>{
 const sample=[...events,{id:'conference-fixture',places:['rome'],chapter:null}]
 assert.deepEqual(atPlace('rome',sample).map(e=>e.chapter),[1,null])
 assert.deepEqual(atPlace('changsha',sample).map(e=>e.chapter),[0])
 assert.deepEqual(atPlace('rome').map(e=>e.id),['fieldwork'])
})

import {cities,matches} from '../src/places.js'
test('filter visits by chapter, year, theme and country together',()=>{
 const ids=filter=>cities.filter(p=>atPlace(p.id).some(e=>matches(p,e,filter))).map(p=>p.id).sort()
 assert.deepEqual(ids({chapter:'1',year:'2025',country:'IT'}),['milan','rome','turin'])
 assert.deepEqual(ids({chapter:'1',country:'CN'}),['haining','hangzhou'])
 assert.deepEqual(ids({theme:'work',year:'2026'}),['shenzhen'])
 assert.deepEqual(ids({year:'2024',country:'IT'}),[])
})

import {parseSpots,replayYears} from '../src/spot-import.js'
test('repeated visits keep separate years and do not inherit school affiliation',()=>{
 const rows=[2027,2028].map(year=>({id:'demo'+year,place:'rome',year,title:'Demo'}))
 const {added,visits}=parseSpots(rows,cities,events)
 assert.equal(added.length,0)
 assert.deepEqual(replayYears(cities,[...events,...visits],{country:'IT'},matches),[2025,2027,2028])
 assert.deepEqual(replayYears(cities,[...events,...visits],{chapter:'1',country:'IT'},matches),[2025])
 assert.throws(()=>parseSpots([...rows,rows[0]],cities,events))
 assert.throws(()=>parseSpots([{...rows[0],title:'<img>'}],cities,events))
})

import {peakInfo} from '../src/peaks.js'
test('legacy peaks remain unconfirmed and retain original route names',()=>{
 assert.equal(peakInfo({elevation:2100},0),'待确认 · 2100 m')
 assert.equal(peakInfo({status:'wish',route:'Höhenweg'},0),'想去 · Höhenweg')
})

import {experienceRows} from '../src/places.js'
test('one experience retains all matching locations',()=>{
 const rows=experienceRows({theme:'field',year:'2025'})
 assert.equal(rows.length,1)
 assert.deepEqual(rows[0].points.map(p=>p.id),['milan','turin','rome'])
 assert.equal(experienceRows({chapter:'1'}).length,2)
})
