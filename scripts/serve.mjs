import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
const root=path.resolve('dist')
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain'}
const port=Number(process.env.PORT||4173)
http.createServer((req,res)=>{
  let file
  try{
    const url=new URL(req.url,'http://localhost')
    file=path.resolve(root,'.'+decodeURIComponent(url.pathname))
    if(!file.startsWith(root+path.sep)&&file!==root)throw Error()
    if(fs.statSync(file).isDirectory())file=path.join(file,'index.html')
    const bytes=fs.readFileSync(file)
    res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'})
    res.end(bytes)
  }catch{res.writeHead(404).end()}
}).listen(port,'127.0.0.1',()=>console.log('Fold at http://127.0.0.1:'+port+'/'))
