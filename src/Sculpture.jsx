import {useRef,useState,useEffect,useLayoutEffect} from 'react'
import {Bookmark,Download,Pause,Play,Shuffle} from 'lucide-react'
import {draw} from './art.js'
import {Switch} from './glass/controls/Switch'
import {toast} from './glass/glass-toast'
import {GlassSelect} from './glass/glass-select'

import {designs} from './order.js'
const silver='a6b1c1'
const pigments={
 'ff304a':'Red','ff721d':'Orange','ffe445':'Yellow','1aab76':'Green',
 '214fff':'Blue','9244ff':'Violet','fa70bc':'Pink',[silver]:'Silver'
}
// Keep the spectrum together, followed by neutrals from darkest to lightest.
function colorKey(hex){
 const [r,g,b]=hex.match(/../g).map(pair=>parseInt(pair,16))
 const max=Math.max(r,g,b),min=Math.min(r,g,b),delta=max-min
 if(delta<30)return 360+(max+min)/2
 const sector=max===r?(g-b)/delta:max===g?2+(b-r)/delta:4+(r-g)/delta
 return (sector*60+375)%360
}

function heapSortPalette(){
 const heap=Object.keys(pigments).map(value=>({value,key:colorKey(value)}))
 function sink(i,length){
   while(2*i+1<length){
     let child=2*i+1
     if(child+1<length&&heap[child+1].key>heap[child].key)child++
     if(heap[i].key>=heap[child].key)return
     ;[heap[i],heap[child]]=[heap[child],heap[i]]
     i=child
   }
 }
 for(let i=(heap.length>>1)-1;i>=0;i--)sink(i,heap.length)
 for(let end=heap.length-1;end>0;end--){
   ;[heap[0],heap[end]]=[heap[end],heap[0]]
   sink(0,end)
 }
 return heap.map(({value})=>({
   value,
   label:<span className="pigment-name"><span aria-hidden="true" className="pigment-dot" data-silver={value===silver||undefined} style={{backgroundColor:'#'+value}}/>{pigments[value]}</span>
 }))
}

const palette=heapSortPalette()
const background='#efefef'
const settings=snapshot=>({color:'214fff',x:0,y:0,z:0,glass:true,tint:32,...snapshot,bg:background})
// The editor keeps its own finish and camera, independent of bookmarked snapshots.
export function readShapes(){
 try{
   const data=JSON.parse(localStorage.foldSaved||'{}')
   return Object.fromEntries(Object.entries(data).filter(([id,item])=>designs[+id]&&/^[a-f0-9]{6}$/i.test(item?.color)))
 }catch{return {}}
}
const editor=settings()
let current=0
export function Sculpture({saved,setSaved,only,caption,initialShape=current}){
 const [id,select]=useState(only??initialShape),[run,play]=useState(()=>only==null&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
 useEffect(()=>{
   const motion=matchMedia('(prefers-reduced-motion: reduce)')
   const pause=()=>{if(motion.matches)play(false)}
   motion.addEventListener('change',pause)
   return ()=>motion.removeEventListener('change',pause)
 },[])
 const [visible,setVisible]=useState(false)
 const [state]=useState(()=>only==null?editor:settings(readShapes()[only]))
 const canvas=useRef(),drag=useRef(),queue=useRef([])
 const [color,setColor]=useState(state.color)
 const [glass,setGlass]=useState(!!state.glass)
 const [tint,setTint]=useState(state.tint)
 const name=designs[id]
 const frame=useRef(null)
 const render=()=>{
   if(frame.current!=null)return
   frame.current=requestAnimationFrame(()=>{
     frame.current=null
     if(canvas.current)draw(canvas.current,id,state)
   })
 }
 function commit(){
   if(only==null)return
   const data=readShapes()
   if(data[id])localStorage.foldSaved=JSON.stringify({...data,[id]:state})
 }
 useLayoutEffect(()=>{
   const theme=()=>{
     const bg=document.documentElement.classList.contains('dark')?'#242426':background
     if(state.bg===bg)return
     state.bg=bg
     if(canvas.current.getBoundingClientRect().top<innerHeight)render()
   }
   const observer=new MutationObserver(theme)
   observer.observe(document.documentElement,{attributeFilter:['class']})
   const ro=new ResizeObserver(()=>{if(visible)render()})
   ro.observe(canvas.current)
   theme();if(visible)render()
   const vis=new IntersectionObserver(([e])=>setVisible(e.isIntersecting))
   vis.observe(canvas.current)
   return ()=>{observer.disconnect();ro.disconnect();vis.disconnect();cancelAnimationFrame(frame.current);frame.current=null}
 },[id,visible])
 useEffect(()=>{
   if(!run||!visible)return
   let f,last=performance.now()
   function step(t){
    if(document.hidden||document.documentElement.classList.contains('switching-theme')||document.querySelector('dialog[open],.page-frame[inert]')){
      last=t
    }else if(!drag.current && t-last>=31){
      state.y=(state.y+Math.min(80,t-last)*.00055)%(Math.PI*2)
      if(frame.current===null)draw(canvas.current,id,state)
      last=t
    }else if(drag.current)last=t
    f=requestAnimationFrame(step)
   }
   f=requestAnimationFrame(step)
   return ()=>cancelAnimationFrame(f)
 },[run,id,visible])
 function shuffle(){
   if(!queue.current.length)queue.current=designs.map((_,i)=>i).filter(i=>i!==id)
   const [next]=queue.current.splice(Math.floor(Math.random()*queue.current.length),1)
   current=next;select(next)
 }
 function download(){
   const c=canvas.current
   const filename='Fold-'+name+(state.glass?'-Glass':'')+'.png'
   draw(c,id,state,2400)
   c.toBlob(blob=>{
     if(!blob){toast.error('Could not export the shape');return}
     const a=document.createElement('a')
     a.download=filename;a.href=URL.createObjectURL(blob);a.click()
     setTimeout(()=>URL.revokeObjectURL(a.href),10000)
   })
   render()
 }
 const body=<div className="sculpt" style={{background}}>
 <canvas ref={canvas} tabIndex={0} aria-label={name+'. Drag or press arrow keys to turn.'}
 onPointerDown={e=>{
   if(e.button!==0||drag.current)return
   e.currentTarget.setPointerCapture(e.pointerId)
   drag.current={pointer:e.pointerId,x:e.clientX,y:e.clientY,a:state.x,b:state.y}
 }}
 onPointerMove={e=>{
   if(drag.current?.pointer!==e.pointerId)return
   const {x,y,a,b}=drag.current
   state.x=a+(e.clientY-y)*.012;state.y=b+(e.clientX-x)*.012;render()
 }}
 onPointerCancel={e=>{
   if(drag.current?.pointer!==e.pointerId)return
   state.x=drag.current.a;state.y=drag.current.b;drag.current=null;render()
 }}
 onLostPointerCapture={e=>{if(drag.current?.pointer===e.pointerId){drag.current=null;commit()}}}
 onKeyDown={e=>{if(e.key.startsWith('Arrow')){e.preventDefault();play(false);state.x+=e.key==='ArrowDown'?.15:e.key==='ArrowUp'?-.15:0;state.y+=e.key==='ArrowLeft'?-.15:e.key==='ArrowRight'?.15:0;render();commit()}}}/>
 {only==null&&<div className="shape-layer" aria-hidden="true"/>}
 <div className="finish">
   <Switch size="sm" label="Glass" labelSide="left" checked={glass} onChange={value=>{
     state.glass=value;setGlass(value);render();commit()
   }}/>
   {glass&&<label className="tint" style={{'--pigment':'#'+color}}>
     Tint
     <input type="range" min="0" max="100" step="1" value={tint}
       aria-label="Tint intensity" aria-valuetext={tint?tint+'%':'Clear'}
       onChange={e=>{
         state.tint=e.target.valueAsNumber;setTint(state.tint)
         render()
         commit()
       }}/>
     <span>{tint}%</span>
   </label>}
 </div>
 <button className="pin" aria-label={saved[id]?'Remove saved shape':'Save shape'} aria-pressed={!!saved[id]} onClick={()=>setSaved(id,state)}><Bookmark fill={saved[id]?'currentColor':'none'}/></button>
 <div className="dock" style={{'--chip':'#'+color}} data-silver={color===silver||undefined}>
 <button aria-label={run?'Pause':'Play'} onClick={()=>{if(run)commit();play(!run)}}>{run?<Pause/>:<Play/>}</button><i/>
 <GlassSelect label="Color" tempo="quick" className="pigment-select" options={palette} value={pigments[color]?color:null} placeholder="Saved color"
   onValueChange={next=>{
     if(!next)return
     state.color=next;setColor(next);render();commit()
   }}/>
 <i/>{only==null&&<button title="Shuffle shape" aria-label="Shuffle shape" onClick={shuffle}><Shuffle/></button>}
 <button aria-label="Download PNG" title="Download PNG" onClick={download}><Download/></button>
 </div></div>
 if(caption)return <>{body}{caption(name)}</>
 return <figure className="piece">{body}<figcaption aria-live="polite">{name}</figcaption></figure>
}
