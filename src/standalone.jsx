import {createRoot} from 'react-dom/client'
import {useState} from 'react'
import {Sculpture,readShapes} from './Sculpture'
import {Example,catalog} from './Prism'
import {projects,useLocal} from './Projects'
import Room from './Room'
import {GlassToaster} from './glass/glass-toast'
import {designs} from './order.js'

const root=document.getElementById('root')
const {slug,shape}=root.dataset

function Shape(){
  const [saved,set]=useState(readShapes)
  function save(id,state){
    const next=readShapes()
    if(next[id]) delete next[id]
    else next[id]={...state}
    localStorage.foldSaved=JSON.stringify(next)
    set(next)
  }
  return <Sculpture saved={saved} setSaved={save} initialShape={designs.indexOf(shape)} caption={()=>null}/>
}

function Demo(){
  const print=useLocal('title','Northern light')
  if(slug==='sculpture')return <Shape/>
  const project=projects.findIndex(row=>row[2]===slug)
  if(project>=0){
    const Component=projects[project][1]
    return <div className={'stage project'+project}>
      <Room tall={[0,4,7,8,9,10].includes(project)}/><Component/>
    </div>
  }
  // The standalone search has no gallery router. Point results to the public detail page.
  const open=item=>location.assign('https://vishalkaithoju.com/fold/#designs/'+item.value)
  return <Example id={catalog.findIndex(item=>item.slug===slug)} print={print} onPick={open}/>
}

const dark=matchMedia('(prefers-color-scheme: dark)')
const sync=()=>document.documentElement.classList.toggle('dark',dark.matches)
sync()
dark.addEventListener('change',sync)
createRoot(root).render(<>
  <main className="canvas-grid"><figure className="piece" id={slug}><Demo/></figure></main>
  <GlassToaster side="bottom" align="center"/>
</>)
