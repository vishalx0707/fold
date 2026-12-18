// Share static textures across equal-sized previews. Draw only when size or lighting changes.
const cache = new Map()
const palettes = {
  neutral: [[235,238,243],[36,39,47]],
  Dawn: [[247,229,218],[55,40,43]],
  Noon: [[219,234,249],[32,48,65]],
  Dusk: [[226,222,243],[44,40,65]]
}

export function roomTexture(w,h,dark,light='neutral',grain=true,sun=true,shadow='normal'){
  const key=[w,h,dark,light,grain,sun,shadow].join('/')
  if(cache.has(key))return cache.get(key)
  const canvas=document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  const ctx=canvas.getContext('2d',{alpha:false})
  const [r,g,b]=palettes[light][dark?1:0]
  const cx=w*.5, cy=h*.365, floor=h*.705
  const left=w*.147, right=w-left, half=cx-left
  const depth=floor-cy
  const cols=Math.max(6,2*Math.round(half/(h*.109)))
  const tile=2*half/cols
  const data=ctx.createImageData(w,h)
  let seed=6181
  // Light the three walls and the floor independently, with occlusion at the seams.
  for(let y=0,k=0;y<h;y++){
    const v=y/h
    for(let x=0;x<w;x++,k+=4){
      const u=x/w
      const side=Math.max(0,Math.abs(x-cx)-half)/half
      const dy=(y-floor-depth*side)/h
      const seam=Math.abs(Math.abs(x-cx)-half)/h
      const beam=Math.max(0,1-2.9*(u-.43)**2-1.45*(v-.24)**2)
      let value=dark?-4:0
      if(dy>=0){
        value+= (dark?1:9)-18*Math.exp(-dy*24)-10*Math.abs(u-.5)
      }else{
        value+=sun?(dark?21:16)*beam: -9
        value-=15*Math.exp(dy*11)
        value-=9*Math.exp(-seam*24)
        if(side>0)value-=(dark?5:10)+side*10+(x>cx?4:0)
      }
      if(grain){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0
        value+=((seed>>>16)/65536+(seed&65535)/65536-1)*(dark?10:14)
      }
      data.data[k]=r+value
      data.data[k+1]=g+value
      data.data[k+2]=b+value
      data.data[k+3]=255
    }
  }
  ctx.putImageData(data,0,0)

  // Project every depth slice from a common vanishing point. Each horizontal
  // floor line continues vertically up the two side walls.
  const line=(x,y,x2,y2)=>{ctx.moveTo(x,y);ctx.lineTo(x2,y2)}
  const ray=(x,y)=>line(x,y,cx+3*(x-cx),cy+3*(y-cy))
  ctx.beginPath()
  for(let i=0;i<=cols;i++){
    const x=left+i*tile
    line(x,0,x,floor)
    ray(x,floor)
  }
  for(let y=floor;y>=-tile;y-=tile){
    line(left,y,right,y)
    ray(left,y)
    ray(right,y)
  }
  const step=tile/(h*1.32)
  for(let z=step;z<.75;z+=step){
    const scale=1/(1-z),span=half*scale,y=cy+depth*scale
    line(cx-span,0,cx-span,y)
    line(cx+span,0,cx+span,y)
    line(cx-span,y,cx+span,y)
  }
  ctx.lineWidth=Math.max(1,h*.00245)
  ctx.strokeStyle=dark?'rgba(198,213,245,.155)':'rgba(67,82,111,.185)'
  ctx.stroke()

  // The projected shadow is deliberately separated from the object.
  ctx.save()
  const tall=shadow==='tall', sculpture=shadow==='sculpture'
  ctx.translate(cx,h*(tall?.914:sculpture?.817:.796))
  ctx.scale(w*(tall?.46:sculpture?.29:.355),h*(tall?.063:.057))
  const shade=ctx.createRadialGradient(0,0,0,0,0,1)
  const opacity=dark?.61:sculpture?.34:.26
  for(const [stop,weight] of [[0,1],[.35,.77],[.7,.23],[1,0]]){
    shade.addColorStop(stop,'rgba('+(dark?'0,0,4':'25,36,58')+','+opacity*weight+')')
  }
  ctx.fillStyle=shade
  ctx.fillRect(-1,-1,2,2)
  ctx.restore()
  if(cache.size>=8)cache.delete(cache.keys().next().value)
  cache.set(key,canvas)
  return canvas
}
