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
