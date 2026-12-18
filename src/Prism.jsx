import {useState,useRef,useEffect} from 'react'
import {flushSync} from 'react-dom'
import {Copy,Layers,Sun,Star,ChevronDown,Plus,Minus,FileText,Mountain,Download} from 'lucide-react'
import {GlassButton,GlassActionButton,GlassTabs,GlassBadge,GlassSlideToConfirm,GlassButtonGroup,GlassButtonGroupItem,GlassButtonGroupSeparator} from './glass'
import Room from './Room'
import {RangeSlider} from './glass/controls/RangeSlider'
import {Switch} from './glass/controls/Switch'
import {Checkbox} from './glass/controls/Checkbox'
import {GlassSelect} from './glass/glass-select'
import * as Drop from './glass/glass-dropdown-menu'
import * as Pop from './glass/glass-popover'
import * as Menu from './glass/glass-menu'
import * as Dia from './glass/glass-dialog'
import * as Acc from './glass/glass-accordion'
import {GlassSearch} from './glass/glass-search'
import {GlassInput} from './glass/glass-input'
import {GlassDateReel} from './glass/glass-date-reel'
import {sweepFrom,sweepPage} from './glass/glass-sweep'
import {toast} from './glass/glass-toast'
import {options,wait,useLocal,projects} from './Projects'
import catalog from './catalog.json'
export {catalog}
const tones=['Dawn','Noon','Dusk']
const swatches=['#315EEF','#F27144','#873FEF','#22A885']
function download(url,name){
 const a=document.createElement('a');a.href=url;a.download=name;a.click()
}
function paint(canvas,tone,sun,grain){
 const w=1500,h=940,c=canvas.getContext('2d')
 canvas.width=w;canvas.height=h
 let seed=129
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const colors=[['#6ba5fb','#f6d5d2','#ff985c','#975c87','#503c7e','#152963'],['#418af4','#bde7ff','#e4f9ff','#6ea7d2','#2675a5','#003d68'],['#101440','#514fa1','#fd989b','#64417d','#382c61','#111334']][tone]
 const grad=c.createLinearGradient(0,0,0,h*.74)
 grad.addColorStop(0,colors[0]);grad.addColorStop(.7,colors[1]);grad.addColorStop(1,colors[2])
 c.fillStyle=grad;c.fillRect(0,0,w,h)
 if(tone===2)for(let i=0;i<340;i++){c.fillStyle='rgba(255,255,255,'+rand()*.85+')';c.fillRect(rand()*w,rand()*h*.5,2,2)}
 if(sun){
   const y=[405,258,320][tone],x=1035
   const glow=c.createRadialGradient(x,y,48,x,y,420)
   glow.addColorStop(0,'#fffdd7cf');glow.addColorStop(1,'#fff5c600')
   c.fillStyle=glow;c.fillRect(0,0,w,h)
   c.fillStyle='#fffce6';c.beginPath();c.arc(x,y,60,0,7);c.fill()
 }
 for(let i=0;i<7;i++){
   const heights=Array(w+1).fill(0)
   for(let freq=730;freq>1;freq/=2.14){
     let a=rand()-.5,b=rand()-.5
     for(let x=0;x<=w;x++){
       if(Math.floor(x/freq)!==Math.floor((x-1)/freq)){a=b;b=rand()-.5}
       const t=(x%freq)/freq
       heights[x]+=(a+(b-a)*t)*Math.pow(freq,.77)*.92
     }
   }
   const g=c.createLinearGradient(0,390+i*60,0,810+i*50)
   g.addColorStop(0,colors[3+Math.floor(i/3)]);g.addColorStop(1,i<5?colors[1]:colors[5])
   c.globalAlpha=.45+i*.09;c.fillStyle=g;c.beginPath();c.moveTo(0,h)
   heights.forEach((n,x)=>{
     const y=555+i*64+n-155*Math.pow(Math.abs(x/w-.57)*1.8,1.6)+56*Math.sin(x/290+i*1.9)
     c.lineTo(x,y-(i>4?rand()**4*20:0))
   })
   c.lineTo(w,h);c.fill()
 }
 c.globalAlpha=1
 if(grain){
   const data=c.getImageData(0,0,w,h)
   for(let j=0;j<data.data.length;j+=4){const d=(rand()-.5)*18;for(let k=0;k<3;k++)data.data[j+k]+=d}
   c.putImageData(data,0,0)
 }
}
async function copy(text){try{await navigator.clipboard.writeText(text);toast.success('Copied to clipboard')}catch{toast('Clipboard access is unavailable')}}
// The artwork is only rendered on demand when a visitor exports a print.
function exportPrint(format,tone){
 const canvas=document.createElement('canvas')
 paint(canvas,tone,true,true)
 download(canvas.toDataURL('image/'+format),'mountains.'+format)
}

const layers=[{label:'Components',value:'elements',icon:<Layers/>,items:catalog.map((x,i)=>({value:x.slug,label:x.label}))},{label:'Designs',value:'studies',icon:<Mountain/>,items:[{label:'Tidal Loop',value:'sculpture'},...projects.map(([label,_,value])=>({label,value}))]}]
export function Example({id,print,onPick}){
 const {slug}=catalog[id]
 const initialTone=[2,1,0,0,2,1,0,1,0,2,0,1,2,1,2,0,0,1,2,0][id]
 const [flag,toggle]=useLocal(slug==='button'?'favorite':slug==='badge'?'badge':null,false)
 const [tone,setTone]=useState(slug==='badge'&&flag?2:initialTone),[sun,show]=useState(true),[grain,texture]=useState(true)
 const [num,number]=useState(slug==='slider'?85:100),[sw,color]=useState(0)
 const [compactMenu,setCompactMenu]=useState(()=>slug==='menu'&&matchMedia('(max-width: 580px)').matches)
 useEffect(()=>{
   if(slug!=='menu')return
   const query=matchMedia('(max-width: 580px)')
   const resize=()=>setCompactMenu(query.matches)
   query.addEventListener('change',resize)
   return ()=>query.removeEventListener('change',resize)
 },[id])
 const [renaming,setRenaming]=useState(false)
 const [invalid,setInvalid]=useState(false)
 const notice=useRef()
 useEffect(()=>()=>{if(notice.current)toast.dismiss(notice.current)},[])
 const [date,pick]=useState('2027-01-08')
 const [title,name]=print
 const [draft,edit]=useState(title)
 const previousTitle=useRef(title)
 useEffect(()=>{
   if(draft===previousTitle.current)edit(title)
   previousTitle.current=title
 },[title])
 const [changed,setChanged]=useState(false)
 function set(value){
   setTone(value)
   setChanged(true)
 }
 const next=()=>set(t=>(t+1)%tones.length)
 const change=e=>{
   const action=()=>flushSync(next)
   if(!sweepPage({...sweepFrom(e.currentTarget,'left'),work:wait(280),change:action}))action()
 }
 function changeTitle(value){
   edit(value)
   setInvalid(false)
 }
 function save(e){
   e.preventDefault()
   const value=draft.trim()
   if(!value){setInvalid(true);return}
   name(value)
   changeTitle(value)
   setRenaming(false)
   if(notice.current)toast.dismiss(notice.current)
   notice.current=toast.success('Title saved')
 }
 function sample(){
   const hex=swatches[sw]
   if(notice.current)toast.dismiss(notice.current)
   notice.current=toast('Sample '+hex,{action:{label:'Copy',onAction:()=>copy(hex)}})
   color((sw+1)%swatches.length)
 }
 function content(){
 switch(slug){
 case 'button':return <GlassButton size="lg" aria-pressed={flag} icon={<Star fill={flag?'currentColor':'none'}/>} onClick={()=>toggle(!flag)}>{flag?'In favorites':'Add favorite'}</GlassButton>
 case 'action-button':return <GlassActionButton size="lg" pendingLabel="Applying" successLabel="Applied" resetAfter={1400} onAction={async()=>{await wait(550);next()}}>Try palette</GlassActionButton>
 case 'tabs':return <GlassTabs size="lg" aria-label="Time of day" options={options(tones)} value={tones[tone]} onValueChange={v=>set(tones.indexOf(v))} className="bg-white/55 backdrop-blur-lg dark:bg-black/50"/>
 case 'badge':return <button className="pass" aria-pressed={flag} onClick={()=>{toggle(!flag);set(flag?0:2)}}><Mountain/>{flag?'Night':'Day'} pass<GlassBadge className="absolute -right-3 -top-2">{flag?'Moon':'Sun'}</GlassBadge></button>
 case 'slide-to-confirm':return <GlassSlideToConfirm size="lg" className="w-64" onConfirm={()=>wait(360)} pendingLabel="Confirming" successLabel="Confirmed" resetAfter={1100}>Slide to confirm</GlassSlideToConfirm>
 case 'slider':return <div className="control wide"><RangeSlider size="lg" label="Brightness" value={num} min={30} max={130} onChange={number} showValue/></div>
 case 'switch':return <div className="control"><Switch size="lg" checked={tone===2} onChange={v=>set(v?2:0)} label="Night mode"/></div>
 case 'checkbox':return <div className="control grid gap-4"><Checkbox size="lg" label="Sun" checked={sun} onChange={show}/><Checkbox size="lg" label="Film grain" checked={grain} onChange={texture}/></div>
 case 'select':return <GlassSelect label={<span className="picker-label">Light</span>} value={tones[tone]} onValueChange={v=>set(tones.indexOf(v))} options={options(tones)}/>
 case 'button-group':return <GlassButtonGroup aria-label="Scale"><GlassButtonGroupItem aria-label="Zoom out" disabled={num<=100} onClick={()=>number(Math.max(100,num-25))}><Minus/></GlassButtonGroupItem><GlassButtonGroupSeparator/><GlassButtonGroupItem title="Reset zoom" onClick={()=>number(100)}>{String(num)+'%'}</GlassButtonGroupItem><GlassButtonGroupSeparator/><GlassButtonGroupItem aria-label="Zoom in" disabled={num>=300} onClick={()=>number(Math.min(300,num+25))}><Plus/></GlassButtonGroupItem></GlassButtonGroup>
 case 'dropdown-menu':return <Drop.GlassDropdownMenu><Drop.GlassDropdownMenuTrigger>Download <ChevronDown size={16}/></Drop.GlassDropdownMenuTrigger><Drop.GlassDropdownMenuContent>{['png','jpeg'].map(f=><Drop.GlassDropdownMenuItem key={f} onSelect={()=>exportPrint(f,tone)}>{f.toUpperCase()} image</Drop.GlassDropdownMenuItem>)}</Drop.GlassDropdownMenuContent></Drop.GlassDropdownMenu>
 case 'popover':return <Pop.GlassPopover><Pop.GlassPopoverTrigger><i style={{background:swatches[sw]}} className="size-4 rounded-full"/>Ink color</Pop.GlassPopoverTrigger><Pop.GlassPopoverContent><Pop.GlassPopoverTitle>{swatches[sw]}</Pop.GlassPopoverTitle><div className="flex justify-center gap-2 p-3">{swatches.map((s,i)=><button aria-label={s} aria-pressed={i===sw} key={s} style={{background:s}} className="ink-swatch size-7 rounded-full" onClick={()=>color(i)}/>)}</div><Pop.GlassPopoverClose onClick={()=>copy(swatches[sw])}>Copy hex</Pop.GlassPopoverClose></Pop.GlassPopoverContent></Pop.GlassPopover>
 case 'menu':return <Menu.GlassMenu><Menu.GlassMenuTrigger>View options</Menu.GlassMenuTrigger><Menu.GlassMenuContent align="center"><Menu.GlassMenuCheckboxItem value="grain" checked={grain} onCheckedChange={texture}>Film grain</Menu.GlassMenuCheckboxItem><Menu.GlassMenuSeparator/><Menu.GlassMenuSub><Menu.GlassMenuSubTrigger className="light-menu">Light</Menu.GlassMenuSubTrigger><Menu.GlassMenuSubContent side={compactMenu?'bottom':'right'} align={compactMenu?'center':'start'} alignOffset={compactMenu?0:-6}>{tones.map((v,i)=><Menu.GlassMenuItem key={v} onSelect={()=>set(i)}>{v}</Menu.GlassMenuItem>)}</Menu.GlassMenuSubContent></Menu.GlassMenuSub></Menu.GlassMenuContent></Menu.GlassMenu>
 case 'search':return <GlassSearch layers={layers} label="Search library" placeholder="Find a component" className="w-80 max-w-full" onAction={onPick??(item=>location.hash='designs/'+item.value)}/>
 case 'input':return <form onSubmit={save}><GlassInput size="lg" value={draft} onValueChange={changeTitle} onKeyDown={e=>{if(e.key==="Escape")changeTitle(title)}} aria-label="Print title" aria-invalid={invalid||undefined} aria-describedby="title-result-input" placeholder="Untitled print" className="w-full"/></form>
 case 'dialog':return <Dia.GlassDialog open={renaming} onOpenChange={open=>{if(open)changeTitle(title);setRenaming(open)}}><Dia.GlassDialogTrigger>Rename print</Dia.GlassDialogTrigger><Dia.GlassDialogContent><Dia.GlassDialogTitle>Print title</Dia.GlassDialogTitle><form onSubmit={save} className="grid min-w-0 grid-cols-1 gap-4"><GlassInput className="w-full min-w-0" aria-label="Print name" value={draft} onValueChange={changeTitle} autoFocus/><Dia.GlassDialogFooter><Dia.GlassDialogClose type="button">Cancel</Dia.GlassDialogClose><Dia.GlassDialogClose type="submit" variant="solid" disabled={!draft.trim()}>Save</Dia.GlassDialogClose></Dia.GlassDialogFooter></form></Dia.GlassDialogContent></Dia.GlassDialog>
 case 'accordion':return <Acc.GlassAccordion variant="tiles" className="w-72 max-w-full">{[['Sky','Blue, pink, orange'],['Peaks','7 layers'],['Texture','Grain ±9 RGB']].map(([k,v])=><Acc.GlassAccordionItem key={k} value={k}><Acc.GlassAccordionTrigger>{k}</Acc.GlassAccordionTrigger><Acc.GlassAccordionContent>{v}</Acc.GlassAccordionContent></Acc.GlassAccordionItem>)}</Acc.GlassAccordion>
 case 'toast':return <GlassButton onClick={sample}>Sample a color</GlassButton>
 case 'date-reel':return <div className="control"><GlassDateReel intro={false} mode="date" value={date} onValueChange={pick} aria-label="Print date"/></div>
 case 'sweep':return <GlassButton icon={<Sun/>} onClick={change}>Change light</GlassButton>
 }}
 const lighting=slug!=='select' && (changed||['tabs','switch'].includes(slug)) ? tones[tone] : undefined
 return <div className={'land '+(slug==='search'?'search-demo':'')} data-light={lighting}
   style={slug==='slider'?{'--level':num+'%'}:slug==='button-group'?{'--zoom':num/100}:undefined}>
   <Room light={lighting} sun={sun} grain={grain} tall={['accordion','date-reel'].includes(slug)}/>
   <div className="sandbox">{content()}</div>
   {slug==='date-reel'&&<p className="result">{date}</p>}
   {['input','dialog'].includes(slug)&&<p className="result" id={'title-result-'+slug} aria-live="polite">{invalid?'Enter a print title':slug==='input'&&draft!==title?'Enter to save · Esc to undo':title}</p>}
 </div>
}
export function Code({entry}){
 const [source,setSource]=useState(null)
 useEffect(()=>{import('./sources.js').then(x=>setSource(x.default[entry.slug]))},[entry])
 return <div className="manual code-view"><article>
 <div className="heading"><h2>Code</h2><button disabled={!source} onClick={()=>copy(source.example)}><Copy size={14}/>Copy example</button></div>
 <details><summary><FileText size={16}/>{entry.label}.jsx<ChevronDown size={16}/></summary><pre>{source?.example}</pre></details>
 <div className="fine prism-files"><button disabled={!source} onClick={()=>copy(source.file)}>Copy source</button><a href="glass-registry.js" download="fold-components.json">Download all <Download size={14}/></a></div>

 </article></div>
}
