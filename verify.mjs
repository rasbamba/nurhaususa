import fs from 'node:fs'
import assert from 'node:assert/strict'
const get=x=>JSON.parse(fs.readFileSync('public/'+x+'.json'))
const q=get('quran'),a=get('prompts')
assert.equal(q.length,114)
assert.equal(q.flatMap(x=>x.verses).length,6236)
q.forEach((s,i)=>{assert.equal(s.id,i+1);assert.equal(s.total_verses,s.verses.length);s.verses.forEach((v,j)=>{assert.equal(v.id,j+1);assert.ok(v.text)})})
for(const k of Object.keys(a))assert.ok(fs.statSync('public/audio/'+k+'.mp3').size>1000)
console.log('114 surahs, 6236 verses and '+Object.keys(a).length+' speech files checked.')
const male=get('teacher-m')
for(const k of Object.keys(a))assert.ok(Buffer.from(male[k],'base64').length>1000)
const manifest=JSON.parse(fs.readFileSync('public/manifest.webmanifest'))
for(const icon of manifest.icons){
 const png=fs.readFileSync('public/'+icon.src)
 assert.equal(png.readUInt32BE(16)+'x'+png.readUInt32BE(20),icon.sizes)
}
console.log('Verified installation icon dimensions and male lesson clips.')
const version=JSON.parse(fs.readFileSync('package.json')).version
const app=fs.readFileSync('public/app.js','utf8')
assert.ok(app.includes("const APP_VERSION='"+version+"'"),'Update APP_VERSION to match package.json')
console.log('Verified Nur v'+version)
