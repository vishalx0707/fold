import {useState,useEffect,useRef} from 'react'
import {Check, ChevronDown, Copy, Download, Sun, Type, Palette} from 'lucide-react'
import {toast} from './glass/glass-toast'
import {
  GlassDropdownMenu,GlassDropdownMenuTrigger,GlassDropdownMenuContent,GlassDropdownMenuItem
} from './glass/glass-dropdown-menu'

const inks = {
  Vermilion:['#fc4624','#ffefd1','#191921'],
  Cobalt:['#254be9','#f6efd7','#101329'],
  Citron:['#e4f555','#f9f6da','#20251d'],
  Orchid:['#d1afe9','#fff2ca','#29163e'],
  Graphite:['#656768','#fff9ea','#121314']
}
const defaults={
  title:'Midnight Jazz', notes:'Friday · 11 PM · Basement Room',
  light:'Spotlight', palette:'Vermilion', type:'Grotesk'
}
function readBrief(){
  const saved=localStorage.studioBrief
  if(!saved)return defaults
  try{
    const record=JSON.parse(localStorage.getItem('studioPoster'))
    const d=record?.draft
    if(record?.summary===saved&&typeof d?.title==='string'&&typeof d.notes==='string'&&
       Object.hasOwn(inks,d.palette)&&['Spotlight','Daylight','After dark'].includes(d.light)&&
       ['Grotesk','Serif','Mono'].includes(d.type))return d
  }catch{}
  return {...defaults,notes:saved}
}
function describe(d){
  return [d.title.trim(),d.notes.trim(),[d.light,d.palette,d.type].join(' · ')].filter(Boolean).join('\n')
}

// Draw at print size, using the same pixels for the preview and the download.
function drawPrint(canvas,{title,palette,light,type}){
  const c=canvas.getContext('2d')
  const [accent,cream,black]=inks[palette]
  const night=light==='After dark', day=light==='Daylight'
  const paper=night?black:day?cream:accent
  const ink=night?cream:black
  const spot=day||night?accent:cream
  const text=night||day||palette==='Citron'||palette==='Orchid'?ink:cream
  const w=canvas.width,h=canvas.height
  c.setTransform(w/600,0,0,h/840,0,0)
  c.fillStyle=paper
  c.fillRect(0,0,600,840)
  function shape(d,color){
    c.fillStyle=color
    c.fill(new Path2D(d))
  }
  function circle(x,y,r,color){
    c.beginPath()
    c.arc(x,y,r,0,Math.PI*2)
    c.fillStyle=color
    c.fill()
  }
  function stroke(d,color,width){
    c.lineWidth=width
    c.strokeStyle=color
    c.stroke(new Path2D(d))
  }
  // A large disc of light and a fan of concentric record grooves.
  const [cx,cy,r]=night?[190,536,181]:day?[412,584,238]:[331,546,221]
  if(!day)shape('M512 348 L53 840 H600 V446 Z',spot+'32')
  circle(cx,cy,r,spot)
  c.save()
  c.beginPath()
  c.arc(cx,cy,r,0,Math.PI*2)
  c.clip()
  for(let i=1;i<=32;i++){
    c.beginPath()
    c.arc(cx,cy,r-i*4.2,0,Math.PI*2)
    c.strokeStyle=ink+'38'
    c.lineWidth=i%5===0?1.7:.72
    c.stroke()
  }
  c.restore()
  // Letterpress display type. Balance a long title across the available lines.
  const words=(title.trim()||'Untitled').replace(/\s+/g,' ').toUpperCase().split(' ')
  const lines=[]
  if(words.length>1){
    let best=Infinity,split=1
    for(let j=1;j<words.length;j++){
      const delta=Math.abs(words.slice(0,j).join(' ').length-words.slice(j).join(' ').length)
      if(delta<best){best=delta;split=j}
    }
    lines.push(words.slice(0,split).join(' '),words.slice(split).join(' '))
  }else lines.push(words[0])
  const serif=type==='Serif',mono=type==='Mono'
  function headline(str,y,height){
    c.save()
    c.font=serif?'bold italic 140px Georgia,serif':mono?'bold 140px monospace':'940 140px Geist,Arial,sans-serif'
    c.letterSpacing=serif?'-5px':mono?'-9px':'-9px'
    const m=c.measureText(str)
    const full=Math.max(1,m.actualBoundingBoxRight+m.actualBoundingBoxLeft)
    const cap=Math.max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)
    c.translate(25,y)
    c.scale(550/full,height/cap)
    c.fillStyle=text
    c.fillText(str,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent)
    c.restore()
  }
  if(lines.length===2){
    headline(lines[0],30,106)
    headline(lines[1],150,191)
  }else headline(lines[0],30,298)
  // Curved silhouette, keys, side rods and flared bell.
  c.save()
  c.translate(299,529)
  c.scale(.95,.95)
  c.rotate(.27)
  c.translate(-299,-544)
  shape('M118 374 L184 320 Q207 301 236 313 Q267 324 269 356 L310 632 C321 720 414 698 397 626 L374 526 L459 498 L503 626 C557 811 253 890 228 673 L218 366 Q217 339 196 350 L137 393Z',ink)
  shape('M111 371 L162 331 L180 354 L137 394 L91 413 Z',ink)
  shape('M383 577 Q355 501 291 465 L528 388 Q463 451 470 548 Z',ink)
  c.save()
  c.translate(410,426)
  c.rotate(-.315)
  c.beginPath();c.ellipse(0,0,129,32,0,0,7)
  c.fillStyle=ink;c.fill()
  c.beginPath();c.ellipse(0,-1,115,21,0,0,7)
  c.fillStyle=paper;c.fill()
  c.beginPath();c.ellipse(8,3,99,14,0,0,7)
  c.fillStyle=ink;c.fill()
  c.restore()
  const glint=night?black:day?cream:accent
  stroke('M239 374 L263 671 Q272 763 372 770',glint,6)
  stroke('M251 404 L275 639',glint,2)
  for(let i=0;i<7;i++){
    const y=417+i*33+(i>=3?21:0)
    const x=257+(y-417)*.112
    stroke('M'+x+' '+y+'l-51 6',ink,9)
    circle(x-45,y+5,12,ink)
    circle(x-45,y+5,6.5,spot)
    circle(x,y,8.6,glint)
  }
  stroke('M337 478 Q388 506 417 622 Q431 682 392 703',glint,5)
  stroke('M461 605 Q497 715 387 751',glint,2.7)
  for(const [x,y] of [[288,683],[313,719],[355,736]])circle(x,y,10,glint)
  c.restore()
  // Small starbursts balance the instrument.
  for(const [x,y,r] of [[116,536,52],[71,595,16],[517,360,27],[508,674,30]]){
    c.save();c.translate(x,y);c.scale(r,r)
    shape('M0 -1 Q.04 -.07 1 0 Q.04 .07 0 1 Q-.04 .07 -1 0 Q-.04 -.07 0 -1',ink)
    c.restore()
  }
  // Reuse a fixed grain pattern so edits do not cause flicker.
  const img=c.getImageData(0,0,w,h)
  let seed=4491
  for(let j=0;j<img.data.length;j+=4){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    const value=((seed>>>24)-128)*.19+(seed%133===0?55:0)
    for(let k=0;k<3;k++)img.data[j+k]+=value
  }
  c.putImageData(img,0,0)
}

export default function Brief(){
  const [draft,setDraft]=useState(readBrief)
  const [saved,setSaved]=useState(()=>localStorage.studioBrief===describe(draft)?localStorage.studioBrief:'')
  const [copied,setCopied]=useState(false)
  const [ready,setReady]=useState(false)
  const art=useRef(null),timer=useRef(null)
  const {title,notes,palette,type,light}=draft
  const summary=describe(draft)
  const clean=saved===summary
  const empty=!title.trim()&&!notes.trim()
  useEffect(()=>{
    let current=true
    setReady(false)
    document.fonts.load('900 140px Geist').catch(()=>{}).then(()=>{
      if(!current)return
      drawPrint(art.current,{title,palette,type,light})
      setReady(true)
    })
    return ()=>{current=false}
  },[title,palette,type,light])
  useEffect(()=>()=>clearTimeout(timer.current),[])
  function update(key,value){
    setCopied(false)
    setDraft(old=>({...old,[key]:value}))
  }
  function save(){
    if(empty||clean)return
    try{
      setCopied(false)
      localStorage.studioPoster=JSON.stringify({summary,draft})
      localStorage.studioBrief=summary
      setSaved(summary)
    }catch{toast('Could not save this brief in your browser')}
  }
  async function copy(){
    try{
      await navigator.clipboard.writeText(summary)
      setCopied(true)
      clearTimeout(timer.current)
      timer.current=setTimeout(()=>setCopied(false),1800)
    }catch{toast('Clipboard access is unavailable')}
  }
  function download(){
    art.current.toBlob(blob=>{
      if(!blob){toast.error('Could not export the poster');return}
      const a=document.createElement('a')
      a.href=URL.createObjectURL(blob)
      a.download=(title.trim().replace(/[^\p{L}\p{N} -]/gu,'')||'Fold poster')+'.png'
      a.click()
      setTimeout(()=>URL.revokeObjectURL(a.href),10000)
    })
  }
  function setting(key,Icon,label,choices){
    function swatch(value){
      return key==='palette'&&<span className="mini-inks" aria-hidden="true">
        {inks[value].map(c=><i key={c} style={{background:c}}/>)}
      </span>
    }
    return <GlassDropdownMenu tempo="quick">
      <GlassDropdownMenuTrigger className="brief-option">
          <Icon size={16} strokeWidth={1.65}/>{label}
          <span>{swatch(draft[key])}{draft[key]}<ChevronDown size={14}/></span>
      </GlassDropdownMenuTrigger>
      <GlassDropdownMenuContent align="end" className="brief-menu">
        {choices.map(option=><GlassDropdownMenuItem key={option} onSelect={()=>update(key,option)}>
          {swatch(option)}{option}{draft[key]===option&&<Check size={15} style={{marginLeft:'auto'}}/>}
        </GlassDropdownMenuItem>)}
      </GlassDropdownMenuContent>
    </GlassDropdownMenu>
  }
  return <div className="brief" onKeyDown={e=>{
    if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();save()}
  }}>
    <div className="brief-print">
      <canvas width="1200" height="1680" ref={art} role="img" aria-label={(title||'Untitled')+' jazz poster with a saxophone'}/>
    </div>
    <div className="brief-editor">
      <header><h3>Poster brief</h3>
        <button aria-label={copied?'Copied':'Copy brief'} title="Copy brief" disabled={empty} onClick={copy}>{copied?<Check/>:<Copy/>}</button>
        <button aria-label="Download poster" title="Download poster as PNG" disabled={!ready} onClick={download}><Download/></button>
      </header>
      <div className="brief-fields">
        <input aria-label="Poster headline" placeholder="Poster headline" value={title} maxLength={42} onChange={e=>update('title',e.target.value)}/>
        <textarea aria-label="Poster brief" rows={2} placeholder="Notes" value={notes} onChange={e=>update('notes',e.target.value)}/>
      </div>
      {setting('palette',Palette,'Palette',Object.keys(inks))}
      {setting('light',Sun,'Lighting',['Spotlight','Daylight','After dark'])}
      {setting('type',Type,'Lettering',['Grotesk','Serif','Mono'])}
      <footer>
        <span role="status">{copied?'Brief copied':clean?'Saved on this device':notes.length+' characters'}</span>
        <button aria-label="Save brief" title="Save brief (Ctrl + Enter)" disabled={empty||clean} onClick={save}>{clean&&<Check/>}{clean?'Saved':'Save brief'}</button>
      </footer>
    </div>
  </div>
}
