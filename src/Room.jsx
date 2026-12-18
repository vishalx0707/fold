import {useLayoutEffect,useRef} from 'react'
import {roomTexture} from './art.js'

export default function Room({light,grain=true,sun=true,tall=false}){
  const ref=useRef(null)
  useLayoutEffect(()=>{
    const canvas=ref.current
    let previous,near=false
    const draw=()=>{
      if(!near)return
      const width=canvas.clientWidth,height=canvas.clientHeight
      if(!width||!height)return
      const ratio=Math.min(1.6,Math.max(1.25,devicePixelRatio),1100/Math.max(width,height))
      const w=Math.round(width*ratio),h=Math.round(height*ratio)
      const dark=document.documentElement.classList.contains('dark')
      const texture=roomTexture(w,h,dark,light,grain,sun,tall?'tall':'normal')
      if(previous===texture)return
      previous=texture
      canvas.width=w
      canvas.height=h
      canvas.getContext('2d').drawImage(texture,0,0)
    }
    const size=new ResizeObserver(draw)
    size.observe(canvas)
    let dark=document.documentElement.classList.contains('dark')
    const theme=new MutationObserver(()=>{
      if(dark===document.documentElement.classList.contains('dark'))return
      dark=!dark
      draw()
    })
    theme.observe(document.documentElement,{attributeFilter:['class']})
    const view=new IntersectionObserver(([e])=>{
      near=e.isIntersecting
      if(near)draw()
    },{rootMargin:'340px 0px'})
    view.observe(canvas)
    return ()=>{size.disconnect();theme.disconnect();view.disconnect()}
  },[light,grain,sun,tall])
  return <canvas className="room" ref={ref} aria-hidden="true"/>
}
