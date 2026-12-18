import {order} from './order.js'
import {createRoot} from 'react-dom/client'
import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {Moon,Sun,Bookmark,ArrowRight,ArrowUpRight,ArrowLeft,Copy} from 'lucide-react'
import {componentPrompt,copyPrompt} from './agent-prompts'
import {GlassTabs} from './glass'
import {GlassToaster,toast} from './glass/glass-toast'
import {Sculpture,readShapes} from './Sculpture'
import Room from './Room'
import {Example,catalog,Code} from './Prism'
import {projects,readRecord,useLocal} from './Projects'
const tabs=[{label:'Designs',value:'designs'},{label:'Saved',value:'saved'}]
function Notes(){
 const rows=[
  ['Favorite view',localStorage['studio.favorite']==='true'?JSON.parse(localStorage['studio.title']||'null')||'Northern light':null,'#designs/button'],
  ['Collection',localStorage['studio.sample']==='true'?'Studio sample':null,'#collection'],
  ['Poster brief',localStorage.studioBrief,'#brief'],
  ['Project intake',readRecord('studioIntake')?.join(' · '),'#intake'],
  ['Print edition',readRecord('studioEdition')?.join(' · '),'#edition']
 ].filter(r=>r[1])
 if(!rows.length)return null
 return <section className="notes"><h2>Saved in this browser</h2>{rows.map(([name,value,url])=><a key={url} href={url}><span><small>{name}</small>{value}</span><ArrowRight size={16}/></a>)}</section>
}
const tiles=order.map(slug=>{
 if(slug==='symbiote')return {slug,label:'Symbiote',example:-1}
 const project=projects.findIndex(p=>p[2]===slug)
 const example=catalog.findIndex(c=>c.slug===slug)
 const [label,Component]=projects[project]||[catalog[example]?.label]
 return {slug,project,example,label,Component}
})
function Canvas({saved,save,active,restore}){
 const print=useLocal('title','Northern light')
 const last=useRef(null),origin=useRef(null)
 const host=useRef(null)
 useLayoutEffect(()=>{
   const previous=last.current
   last.current=active
   if(active){
     window.scrollTo(0,0)
     host.current.querySelector('.back-grid').focus({preventScroll:true})
   }else if(previous){
     const caption=document.getElementById(previous)?.querySelector('figcaption a')
     const from=origin.current
     if(from?.slug===previous&&from.width===innerWidth&&from.height===innerHeight)window.scrollTo(0,from.y)
     else caption?.scrollIntoView({block:'center'})
     origin.current=null
     caption?.focus({preventScroll:true})
   }
 },[active])
 useEffect(()=>{
   if(!active)return
   function escape(e){
     if(e.key==='Escape'&&!e.defaultPrevented&&!e.target.closest('input,textarea,[role=dialog],[role=menu]')&&!document.querySelector('[aria-expanded=true][aria-haspopup], [role=dialog]'))location.hash='designs'
   }
   window.addEventListener('keydown',escape)
   return ()=>window.removeEventListener('keydown',escape)
 },[active])
 return <main ref={host} className={active?'gallery focused':'gallery canvas-grid'}>
   {active&&<a className="back-grid" href="#designs"><ArrowLeft size={16}/>All designs</a>}
   {tiles.map(({slug,project,example,label,Component})=>{
     const caption=title=><figcaption aria-live={slug==='sculpture'?'polite':undefined}>
       {active?title:<a href={'#designs/'+slug} onClick={()=>{origin.current={slug,y:scrollY,width:innerWidth,height:innerHeight}}}>{title}<ArrowUpRight size={14} aria-hidden="true"/></a>}
       <button type="button" className="copy-prompt" aria-label={'Copy prompt for '+title}
         onClick={event=>copyPrompt(event.currentTarget,componentPrompt(slug,title))}>
         <Copy size={14} aria-hidden="true"/><span role="status">Copy prompt</span>
       </button>
     </figcaption>
     return <figure className="piece" id={slug} key={slug} hidden={!!active&&slug!==active}>
       {slug==='sculpture'?<Sculpture saved={saved} setSaved={save} caption={caption}/>:<>
         {slug==='symbiote'?<div className="stage symbiote">
           <iframe src="./symbiote/" title={label} onLoad={({currentTarget:frame})=>{
             // The preview owns its viewport, so Escape does not bubble to Fold.
             frame.contentWindow.addEventListener('keydown',e=>{
               if(e.key==='Escape'&&!e.defaultPrevented&&frame.closest('.focused'))location.hash='designs'
             })
           }}/>
         </div>:Component?<div className={'stage project'+project}><Room tall={[0,4,7,8,9,10].includes(project)}/><Component restore={restore===slug}/></div>
           :<Example id={example} print={print}/>}
         {caption(label)}
       </>}
       {active===slug&&example>=0&&<Code entry={catalog[example]}/>}
     </figure>
   })}
 </main>
}
function App(){
 const [route,change]=useState(location.hash)
 const [dark,theme]=useState(localStorage.foldTheme==='dark')
 const [saved,set]=useState(()=>readShapes())
 const [tab,slug]=route.slice(1).split('/')
 const page=tab==='saved'?'saved':'designs'
 const active=page==='designs'&&order.includes(slug||tab)?slug||tab:null
 useEffect(()=>{
   history.scrollRestoration='manual'
   const hash=()=>{if(location.hash==='#saved'||!active)scrollTo(0,0);change(location.hash)}
   window.addEventListener('hashchange',hash)
   return ()=>window.removeEventListener('hashchange',hash)
 },[active])
 useEffect(()=>{
   document.documentElement.classList.toggle('dark',dark)
   localStorage.foldTheme=dark?'dark':'light'
 },[dark])
 useEffect(()=>{document.title='Fold — '+tabs.find(x=>x.value===page).label+(active?' / '+(tiles.find(t=>t.slug===active)?.label||'Sculpture'):'')},[route])
 function save(id,state){
   const data=readShapes()
   if(data[id]){delete data[id];toast('Removed from Saved')}
   else{data[id]={...state};toast.success('Shape saved')}
   localStorage.foldSaved=JSON.stringify(data);set(data)
 }
 return <><header className="topbar"><a className="brand" aria-label="Fold" href="#designs"><img src="mark.svg" alt=""/><span>Fold</span></a>
 <nav className="bar" onClick={e=>{
   if(page==='designs'&&e.target.closest('[role=radio][aria-checked=true]')&&location.hash===route){
     if(active||route!=='#designs')location.hash='designs'
     else scrollTo(0,0)
   }
 }}><GlassTabs aria-label="Navigation" size="lg" options={tabs} value={page} onValueChange={v=>{location.hash=v}}/></nav>
 <button className="theme" aria-label="Switch theme" onClick={()=>theme(!dark)}>{dark?<Sun/>:<Moon/>}</button></header>
 {page==='designs'?<Canvas saved={saved} save={save} active={active} restore={tab}/>:<main className="gallery saved-gallery">
 {Object.keys(saved).length?Object.keys(saved).map(id=><Sculpture key={id} saved={saved} setSaved={save} only={+id}/>):<div className="empty"><Bookmark/><h2>No saved shapes</h2><a href="#designs">Browse designs <ArrowRight size={15}/></a></div>}<Notes/>
 </main>}<GlassToaster side="bottom" align="center"/></>
}
createRoot(document.querySelector('#root')).render(<App/>)
