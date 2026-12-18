import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {order,designs} from '../src/order.js'
import {componentPrompt,exportName} from '../src/agent-prompts.js'

const catalog=JSON.parse(fs.readFileSync('src/catalog.json','utf8'))
const prism=fs.readFileSync('src/Prism.jsx','utf8')
const studies=fs.readFileSync('src/Projects.jsx','utf8')
const names=new Set()
for (const slug of order){
  for (const title of slug==='sculpture'?designs:[catalog.find(x=>x.slug===slug)?.label||slug]){
    test('Copy prompt · '+title,()=>{
      const prompt=componentPrompt(slug,title)
      const name=exportName(slug,title)
      assert.ok(!names.has(name),'A different tile already uses this file')
      names.add(name)
      assert.doesNotMatch(prompt,/undefined|\[object Object\]|NaN/)
      assert.ok(prompt.includes('npm run export -- '+name+'\n'))
      assert.ok(prompt.includes('exports/'+name+'.html'))
      assert.ok(prompt.includes('src="/fold/'+name+'.html"'))
      const file=prompt.match(/github\.com\/vishalx0707\/fold\/blob\/main\/(\S+)/)?.[1]
      assert.ok(file&&fs.existsSync(file),file)
      const entry=catalog.find(x=>x.slug===slug)
      if(entry){
        assert.equal(file,'src/glass/'+entry.source.split('liquid-glass/')[1])
        assert.ok(prism.includes("case '"+slug+"':"))
      }else if(slug==='symbiote'){
        assert.ok(!prompt.includes('src/room.js'))
      }else if(slug==='sculpture'){
        assert.ok(prompt.includes('initialShape={'+designs.indexOf(title)+'}'))
      }else{
        assert.ok(studies.includes(",'"+slug+"']"))
      }
    })
  }
}
test('Catalog coverage',()=>{
  assert.equal(order.length,33)
  assert.equal(names.size,38)
  for(const {slug} of catalog)assert.ok(order.includes(slug))
})
