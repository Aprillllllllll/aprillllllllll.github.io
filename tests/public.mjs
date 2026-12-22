import test from 'node:test'
import assert from 'node:assert/strict'
import {project} from '../src/public-atlas.js'
const star={city:'Paris',lon:2,lat:48}
test('仅星光没有故事，重复城市按地点索引区分，摘要独立',()=>{
 const data={stars:[star,{...star,lon:3}],stories:[{summary:'散步',points:[1]}]}
 const {places,records}=project(data,[])
 assert.equal(places.length,2)
 assert.equal(places[0].art,'paris')
 assert.deepEqual(records[0].places,[places[1].id])
 assert.equal(records[0].text[0],'散步')
 assert.equal(project({...data,stories:[]},[]).records.length,0)
})
test('拒绝额外字段、错误坐标、越界引用和私人备份',()=>{
 for(const input of [{rows:[]},{stars:[{...star,photos:[]}],stories:[]},{stars:[{...star,lat:91}],stories:[]},{stars:[],stories:[{summary:'a',points:[1]}]}])assert.throws(()=>project(input,[]))
})
import {readFileSync} from 'node:fs'
import {experienceRows} from '../src/places.js'
import {replayYears} from '../src/spot-import.js'
test('无日期随笔不引入虚构年份，无地点随笔仍可阅读',()=>{
 const {records}=project({stars:[],stories:[{summary:'回忆',points:[]}]},[])
 assert.equal(experienceRows({},[],records).length,1)
 assert.deepEqual(replayYears([],records,{},()=>true),[])
})
test('发布构建只包含公开内容',()=>{
 const html=readFileSync('play/index.html','utf8')
 assert.doesNotMatch(html,/atlas-notebook-v1|GITHUB_CLIENT_SECRET|tangram-diary|jochberg-hike|双湖徒步|山上的啤酒|notebook-v1.json|舍弃草稿/)
})
