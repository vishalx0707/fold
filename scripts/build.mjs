import fs from 'node:fs'
import {read,catalog,glassLicense,glassPath,utilities,bundle} from './shared.mjs'

fs.cpSync('static','dist',{recursive:true})
fs.cpSync('licenses','dist/licenses',{recursive:true})
fs.copyFileSync('LICENSE','dist/licenses/fold.txt')
fs.copyFileSync('src/index.html','dist/index.html')
fs.writeFileSync('dist/tail.css',utilities())

// Keep Copy example and Download all in sync with the code running in the gallery.
const examples = new Map(Array.from(read('src/Prism.jsx').matchAll(/^ case '([\w-]+)':return (.+)$/gm), m => [m[1],m[2]]))
const notice = '/*\n'+glassLicense+'\n*/\n'
const source = Object.fromEntries(catalog.map(entry => {
  if (!examples.has(entry.slug)) throw Error('Missing demo for '+entry.slug)
  return [entry.slug,{file:notice+read(glassPath(entry)),example:examples.get(entry.slug)}]
}))
fs.writeFileSync('dist/sources.js','export default '+JSON.stringify(source))
const files=fs.readdirSync('src/glass',{recursive:true}).filter(name=>/\.tsx?$/.test(name)).sort().map(name=>{
  const target='components/liquid-glass/'+name.replaceAll('\\','/')
  return {path:'src/'+target,target,type:'registry:component',content:notice+read('src/glass/'+name)}
})
const {dependencies}=JSON.parse(read('package.json'))
fs.writeFileSync('dist/glass-registry.js',JSON.stringify({
  $schema:'https://ui.shadcn.com/schema/registry-item.json',name:'liquid-glass',type:'registry:block',
  title:'Liquid Glass',description:'Glass controls used by Fold',files,
  dependencies:['@ui-sdk/core','@ui-sdk/react'].map(name=>name+'@'+dependencies[name])
}))
await bundle({entryPoints:['src/main.jsx'],outfile:'dist/fold.js'})
console.log('Built Fold in dist/')
