import fs from 'node:fs'
import {read,bundle,utilities} from './shared.mjs'
import {order,designs} from '../src/order.js'
import {exportName} from '../src/agent-prompts.js'

const names = new Map(order.map(slug=>[slug,{slug,shape:''}]))
for (const shape of designs) names.set(exportName('sculpture',shape),{slug:'sculpture',shape})
names.set('sculpture',{slug:'sculpture',shape:designs[0]})
const selection=process.argv[2]
if(selection!=='all'&&!names.has(selection)){
  console.error('Choose a component slug or all.\n'+[...names.keys()].join(', '))
  process.exit(1)
}
fs.mkdirSync('exports',{recursive:true})
const outputs=selection==='all'?[...names.keys()].filter(s=>s!=='sculpture'):[selection]
let js,css,licenses
if(outputs.some(name=>name!=='symbiote')){
  const result=await bundle({entryPoints:['src/standalone.jsx'],write:false})
  js=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
  const font=fs.readFileSync('static/geist.woff2').toString('base64')
  css=[utilities(),read('static/studio.css').replace('url(geist.woff2)','url(data:font/woff2;base64,'+font+')'),read('static/glass-fallback.css'),
    '#root .canvas-grid,#root .piece,#root .piece :is(.land,.stage,.sculpt){width:100%;height:100dvh;max-width:none;margin:0;padding:0;border-radius:0} #root .canvas-grid {display:block}'
  ].join('\n')
  licenses=[read('LICENSE'),...fs.readdirSync('licenses').map(f=>read('licenses/'+f))].join('\n')
}
for (const name of outputs){
  const {slug,shape}=names.get(name)
  const html=slug==='symbiote'?read('static/symbiote/index.html').replace('</body>','<!--\n'+read('LICENSE')+'-->\n</body>'):
    `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Fold · ${shape||slug}</title><style>${css}</style></head>
<body><div id="root" data-slug="${slug}" data-shape="${shape}"></div>
<script type="module">${js}</script>
<script type="text/plain" id="licenses">${licenses}</script></body></html>`
  fs.writeFileSync('exports/'+name+'.html',html)
  console.log('exports/'+name+'.html')
}
