import fs from 'node:fs'
import assert from 'node:assert/strict'
const get=x=>JSON.parse(fs.readFileSync('public/'+x+'.json'))
const q=get('quran'),a=get('prompts')
assert.equal(q.length,114)
assert.equal(q.flatMap(x=>x.verses).length,6236)
q.forEach((s,i)=>{assert.equal(s.id,i+1);assert.equal(s.total_verses,s.verses.length);s.verses.forEach((v,j)=>{assert.equal(v.id,j+1);assert.ok(v.text)})})
for(const k of Object.keys(a))assert.ok(fs.statSync('public/audio/'+k+'.mp3').size>1000)
console.log('114 surahs, 6236 verses and '+Object.keys(a).length+' speech files checked.')
