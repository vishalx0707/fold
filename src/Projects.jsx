import Brief from './Brief'
import {useState as use,useRef,useEffect} from 'react'
import {Check,ArrowUp,ArrowRight,RotateCcw,ChevronDown,Clock3,Blend,Hexagon,Layers,Frame,Command,Activity,Sparkles,Cloud,CloudOff,LoaderCircle,ShieldCheck,Pause,Radio,Bookmark,BookmarkCheck,Image,ScanLine,PenLine,ChevronLeft} from 'lucide-react'
import {GlassTabs,GlassActionButton} from './glass'
import {Switch} from './glass/controls/Switch'
import {toast} from './glass/glass-toast'
export const wait=ms=>new Promise(r=>setTimeout(r,ms))
export const options=arr=>arr.map(label=>({label,value:label}))
export function readRecord(key){
 try{
   const values=JSON.parse(localStorage.getItem(key))
   if(Array.isArray(values)&&values.length===3&&values.every(v=>typeof v==='string'&&v.trim()))return values.map(v=>v.trim())
 }catch{}
 return null
}
export function useLocal(key,initial){
 const [value,set]=use(()=>{
   if(key==null)return initial
   try{return JSON.parse(localStorage.getItem('studio.'+key))??initial}catch{return initial}
 })
 useEffect(()=>{if(key!=null)localStorage.setItem('studio.'+key,JSON.stringify(value))},[key,value])
 return [value,set]
}
function Connections(){
 const [enabled,set]=useLocal('connections',[true,false,true])
 return <div className="panel apps"><h3>Studio connections</h3><div className="inset">
 {[[Layers,'Stacks','Reference boards','#745aff'],[Frame,'Viewfinder','Camera roll','#ff6334'],[Blend,'Pigment','Shared swatches','#1bb787']].map(([Icon,n,desc,c],i)=><div className="line" key={n}>
 <b className="appicon" style={{background:c}}><Icon/></b><div><strong aria-hidden="true">{n}</strong><p>{enabled[i]?desc:'Disconnected'}</p></div>
 <Switch label={n} size="sm" checked={enabled[i]} onChange={v=>set(enabled.map((x,j)=>j===i?v:x))} name={n}/></div>)}
 </div></div>
}
function Inspect(){
 const [open,toggle]=use(false)
 return <div className={'inspect '+(open?'open':'')}><button aria-expanded={open} onClick={()=>toggle(!open)}><Sparkles size={16}/> Render complete <ChevronDown size={15}/></button>
 <section inert={!open}><div><div className="panel"><h3>Proof 07 <span>2.4 s</span></h3>
 {[[Layers,'Layers','14 visible'],[Activity,'Sampling','128 passes'],[Image,'Resolution','2400 × 1600'],[ShieldCheck,'Color space','sRGB']].map(([I,l,v])=><div className="line" key={l}><I/>{l}<span>{v}</span></div>)}</div></div></section></div>
}
function Format(){
 const [val,set]=use('Raster')
 return <div className="formats"><div className="toggle">{[[ScanLine,'Raster'],[PenLine,'Vector']].map(([Ic,n])=><button aria-pressed={n===val} key={n} onClick={()=>set(n)}><Ic/>{n}</button>)}</div><p key={val}>{val==='Raster'?'PNG · 2,400 px':'SVG'}</p></div>
}
function Signals(){
 const [active,set]=use(0)
 return <div className="signals">{[[Radio,'Live','#843dff'],[LoaderCircle,'Syncing','#2776fb'],[ShieldCheck,'Verified','#009965'],[CloudOff,'Offline','#ed3b46'],[Pause,'Paused','#d77500'],[Cloud,'Synced','#606572']].map(([I,n,c],i)=><button key={n} style={{'--c':c}} aria-pressed={i===active} onClick={()=>set(i)}><b><I size={14}/></b><span key={active}>{[...n].map((l,j)=><i key={j} style={{animationDelay:j*24+'ms'}}>{l}</i>)}</span></button>)}</div>
}
function Action(){
 const [on,set]=use(()=>localStorage['studio.sample']==='true')
 function collect(){
   // Save before the animation so navigation cannot discard the change.
   localStorage['studio.sample']=JSON.stringify(!on)
   set(!on)
   return wait(120)
 }
 return <GlassActionButton material="tinted" className="bg-blue-600 text-white" onAction={collect} errorLabel="Try again" pendingLabel="Updating" successLabel={on?'Collected':'Removed'} resetAfter={540} icon={on?<BookmarkCheck/>:<Bookmark/>}>{on?'Remove':'Add to collection'}</GlassActionButton>
}
function Billing(){
 const values=['Monthly','Quarterly','Yearly'],[v,set]=use('Monthly')
 return <div className="billing"><GlassTabs aria-label="Billing period" options={options(values)} value={v} onValueChange={set}/><p key={v}><strong>{['$15','$42','$144'][values.indexOf(v)]}</strong> per {['month','quarter','year'][values.indexOf(v)]}{v!=='Monthly'&&<em>{v==='Yearly'?'20%':'7%'} off</em>}</p></div>
}
function Chat({restore}){
 const [answers,set]=use(()=>restore&&readRecord('studioIntake')||[]),[text,change]=use(''),log=useRef()
 const [saved,markSaved]=use(answers.length===3)
 function save(){
   try{
     localStorage.studioIntake=JSON.stringify(answers)
     markSaved(true)
     toast.success('Brief saved in this browser')
   }catch{toast.error('Could not save the brief')}
 }
 const questions=['What are you designing?','When do you need it?','What’s the project called?']
 const choices=[['A website','A poster','A logo'],['This week','Next month','No rush']]
 const n=answers.length
 useEffect(()=>{log.current.scrollTop=log.current.scrollHeight},[n])
 const add=s=>{if(s.trim()){set([...answers,s.trim()]);change('')}}
 return <div className="panel chat"><header><b><Command size={16}/></b><strong>Project brief</strong><button aria-label="Restart chat" onClick={()=>{set([]);change('');markSaved(false)}}><RotateCcw/></button></header>
 <div ref={log} className="log" aria-live="polite">{questions.slice(0,n+1).map((q,i)=><div key={q}><p>{q}</p>{answers[i]&&<p className="mine">{answers[i]}</p>}</div>)}{n===3&&<p>{answers[2]} · {answers[0]} · {answers[1]}</p>}</div>
 {n===3?<button className="blue" disabled={saved} onClick={save}>{saved?'Saved':'Save brief'}</button>:<>{choices[n]&&<div className="choices">{choices[n].map(c=><button key={c} onClick={()=>add(c)}>{c}</button>)}</div>}<form onSubmit={e=>{e.preventDefault();add(text)}}><input value={text} aria-label="Reply" placeholder="Write a reply" onChange={e=>change(e.target.value)}/><button disabled={!text.trim()} aria-label="Send reply"><ArrowUp/></button></form></>}
 </div>
}
function Access(){
 const roles=['Guests','Editors','Owners'],[role,select]=use('Editors')
 const [perms,update]=useLocal('rights',[[true,false,false],[true,true,false],[true,true,true]])
 const i=roles.indexOf(role)
 return <div className="rights"><GlassTabs options={options(roles)} value={role} onValueChange={select} aria-label="Workspace role"/>
 <div className="panel" key={role}>{[['Read notes','Draft comments'],['Export files','Final artwork'],['Manage team','Invitations']].map(([title,desc],j)=><div key={title} className="line"><div><strong aria-hidden="true">{title}</strong><p>{desc}</p></div><Switch label={title} name={title} size="sm" checked={perms[i][j]} onChange={v=>update(perms.map((row,r)=>r===i?row.map((x,k)=>k===j?v:x):row))}/></div>)}</div></div>
}
function Tasks(){
 const [done,set]=useLocal('tasks',[false,false,false,false])
 const percent=done.filter(Boolean).length*25
 return <div className="panel tasks"><h3>Before you publish <span>{percent}%</span></h3>
 <div className="meter"><i style={{width:percent+'%'}}/></div>
 {['Check the crop','Check the spelling','Review the mobile layout','Save a full-size copy'].map((s,i)=><button key={i} aria-pressed={done[i]} onClick={()=>set(done.map((d,j)=>i===j?!d:d))}><b>{done[i]&&<Check size={14}/>}</b>{s}</button>)}
 {percent===100&&<button className="reset" onClick={()=>set(done.map(()=>false))}>Reset</button>}</div>
}
function Stack({restore}){
 const [value,edit]=use(()=>restore&&readRecord('studioEdition')||['','',''])
 const [step,set]=use(value.every(Boolean)?3:0)
 const [started,begin]=use(false)
 const labels=['Print title','Edition size','Paper stock']
 const clean=value.map(v=>v.trim())
 const invalidSize=step===1&&clean[1]!==''&&!/^[1-9]\d*$/.test(clean[1])
 const can=step<3&&clean[step]&&!invalidSize
 function move(to){
   begin(true)
   set(to)
 }
 function submit(e){
   e.preventDefault()
   if(step<3){
     if(can){edit(clean);move(step+1)}
     return
   }
   try{
     localStorage.studioEdition=JSON.stringify(clean)
     edit(['','',''])
     move(0)
     toast.success('Edition saved locally')
   }catch{toast.error('Could not save the edition')}
 }
 return <div className="stack" data-step={step}>
  <form className="panel" onSubmit={submit} key={step}>
   <header>
    {step>0&&<button type="button" aria-label="Previous field" onClick={()=>move(step-1)}><ChevronLeft/></button>}
    <strong>{step<3?<label htmlFor="edition-field">{labels[step]}</label>:'Edition details'}</strong>
    <span>{step<3?(step+1)+' of 3':<Check size={17}/>}</span>
   </header>
   {step<3?<><div className="field">
     <input id="edition-field" autoFocus={started} inputMode={step===1?'numeric':'text'}
       aria-invalid={invalidSize||undefined} aria-describedby={invalidSize?'edition-error':undefined}
       value={value[step]} onChange={e=>edit(value.map((v,i)=>step===i?e.target.value:v))}
       placeholder={['Enter a title','Number of prints','Paper type'][step]}/>
     <button disabled={!can} aria-label="Next field"><ArrowRight/></button>
   </div>{invalidSize&&<p id="edition-error" role="status">Enter a whole number of 1 or more.</p>}</>:<>
     <p>{clean[0]} · {clean[1]} {clean[1]==='1'?'print':'prints'} · {clean[2]}</p>
     <button type="submit" autoFocus={started} className="blue">Save edition</button>
   </>}
  </form>
 </div>
}
export const projects=[
 ['Connections',Connections,'interactions'],['Render report',Inspect,'report'],['Artwork format',Format,'format'],['Status',Signals,'states'],['Poster brief',Brief,'brief'],['Collection',Action,'collection'],['Pricing',Billing,'pricing'],['Project intake',Chat,'intake'],['Team access',Access,'access'],['Checklist',Tasks,'checklist'],['Print edition',Stack,'edition']
]
