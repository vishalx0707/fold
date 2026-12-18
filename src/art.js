import * as T from 'three'
import {roomTexture} from './room.js'
export {roomTexture}
const tau = Math.PI*2, {sin, cos}=Math
const v=(...args)=>new T.Vector3(...args)
const ring=(t,r,z)=>v(r*cos(t),r*sin(t),z)
const models=[
  // centre line, cross section, twist, number of pleats, depth, starting angles
  [t=>ring(t,1.12+.08*cos(3*t),.35*sin(2*t)), [.73,.34],1.5,156,.045,[.45,-.11,-.38]],
  [t=>ring(t,1.18+.16*cos(6*t),.18*sin(6*t)),[.33,.22],3,174,.035,[.34,.04,.1]],
  [t=>ring(2*t,1+.43*cos(3*t),.54*sin(3*t)),[.37,.37],0,240,.021,[.13,.17,.53]],
  [t=>ring(t,1.05,.12*sin(3*t)),[.86,.18],2,64,.068,[.58,-.32,.41]],
  [t=>v(1.25*cos(t),.64*sin(2*t),.49*sin(t)),[.43,.39],1,138,.048,[.27,.21,.45]],
  [t=>ring(t,1.13+.075*sin(5*t),.22*cos(5*t)),[.54,.15],2.5,160,.039,[.21,-.26,.1]]
]
const cache=new Map()
function sculpt(id,full){
  const key=full?id+models.length:id
  if(cache.has(key))return cache.get(key)
  const [path,[a,b],twist,folds,depth,angles]=models[id]
  const rows=folds*8, cols=full?64:32, count=rows*cols
  const pos=new Float32Array(count*3), shade=new Float32Array(count)
  const indices=new Uint32Array(count*6)
  const anchors=Array.from({length:40},(_,j)=>path(tau*j/40))
  const p=v(),delta=v()
  for(let i=0;i<rows;i++){
    const t=i*tau/rows, center=path(t)
    const tangent=path(t+.001).sub(path(t-.001)).normalize()
    const x=tangent.clone().cross(v(0,0,1)).normalize().applyAxisAngle(tangent,t*twist)
    const y=x.clone().cross(tangent)
    const ridge=Math.pow(.5+.5*cos(t*folds),.72)
    for(let j=0;j<cols;j++){
      const s=j*tau/cols, k=i*cols+j
      p.copy(center).addScaledVector(x,(a+depth*ridge)*cos(s)).addScaledVector(y,(b+depth*ridge)*sin(s))
      p.toArray(pos,k*3)
      let occ=0
      for(let h=0;h<anchors.length;h++){
        let d=Math.abs(i/rows-h/anchors.length)
        if(Math.min(d,1-d)<.115)continue
        const dist=delta.subVectors(anchors[h],p).lengthSq()
        occ+=.013/((dist+.09)*(dist+.09))
      }
      shade[k]=(.56+.44*ridge)*Math.exp(-occ)
      const next=(i+1)%rows*cols
      const shift=i===rows-1 && twist%1?cols/2:0
      const l=next+(j+shift)%cols, m=next+(j+1+shift)%cols, n=i*cols+(j+1)%cols
      indices.set([k,l,n,n,l,m],6*k)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute("position",new T.BufferAttribute(pos,3))
  geo.setAttribute("shade",new T.BufferAttribute(shade,1))
  geo.setIndex(new T.BufferAttribute(indices,1))
  geo.computeVertexNormals()
  geo.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...angles)))
  // Average one pleat for the broader glass curvature. Follow the half twist at the seam.
  const soft=new Float32Array(count*3), normal=geo.attributes.normal.array
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
    const offset=(i*cols+j)*3
    for(let r=i-4;r<=i+4;r++){
      const shift=(r<0||r>=rows)&&twist%1?cols/2:0
      const k=(((r+rows)%rows)*cols+(j+shift)%cols)*3
      const weight=Math.abs(r-i)===4?.5:1
      for(let d=0;d<3;d++)soft[offset+d]+=normal[k+d]*weight
    }
  }
  geo.setAttribute('curvature',new T.BufferAttribute(soft,3))
  geo.center()
  geo.computeBoundingBox()
  const size=geo.boundingBox.getSize(v())
  const scale=Math.min(3.6/size.x,3.02/size.y)
  geo.scale(scale,scale,scale)
  geo.computeBoundingSphere()
  cache.set(key,geo)
  return geo
}
let renderer
const backplates=new WeakMap()
// CPU path for browsers with hardware acceleration disabled. Project the same
// triangles as the GPU and interpolate the surface normals for each visible pixel.
// Use the same studio lights, two interfaces and absorption as the GL material.
function ramp(a,b,x){
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
function studio(x,y,z){
  return .19*(.6+.4*y)+2.7*ramp(.66,.75,y-.28*x)+
    3.6*ramp(.86,.91,x-.16*z)*ramp(-.46,-.18,y)+
    2.5*(1-ramp(.018,.055,Math.abs(y+.48-.16*x)))+1.6*ramp(.9,.96,-x+.12*y)
}
function glassPixel(j,x,y,z,nx,ny,nz,ao,scale,w,h,tint,pigment,buffers){
  const {back,output,background}=buffers
  const eta=1/1.48, edge=1-Math.max(0,Math.min(1,nz))
  const factor=Math.sqrt(1-eta*eta*(1-nz*nz))-eta*nz
  const tx=-factor*nx,ty=-factor*ny,tz=-eta-factor*nz
  const dist=Math.max(.025,z-Math.max(-3,back[j*4+3]))
  const thick=Math.min(2,Math.max(.05,dist/Math.max(.5,-tz)))
  const move=Math.min(dist,1.25)*scale
  let k=4*(Math.round(y-ty*move*.62)*w+Math.round(x+tx*move*.62))
  if(!(back[k+3]>-3))k=j*4
  const fx=back[k],fy=back[k+1],fz=back[k+2]
  const dot=tx*fx+ty*fy+tz*fz
  const inner=ramp(.2,.42,1-Math.max(0,dot))
  const outK=1-1.48*1.48*(1-dot*dot)
  const exit=outK<0?0:Math.sqrt(outK)-1.48*dot
  const ox=outK<0?0:tx*1.48+exit*fx,oy=outK<0?0:ty*1.48+exit*fy
  const dx=tx*move*.84+scale*.28*(ox+(fx-ox)*inner)
  const dy=ty*move*.84+scale*.28*(oy+(fy-oy)*inner)
  const shine=studio(2*nx*nz,2*ny*nz,2*nz*nz-1)
  const bounce=studio(tx-2*dot*fx,ty-2*dot*fy,tz-2*dot*fz)
  const fresnel=.048+.88*edge**3.5
  const highlight=shine*(fresnel+.083*ao)+.34*edge**7
  const density=(.26+thick*.84+edge*.8)*1.25*tint
  const base=4*(Math.round(y-dy*.14)*w+Math.round(x+dx*.14))
  for(let d=0;d<3;d++){
    const offset=d===0?.973:d===1?1:1.03
    const px=Math.min(w-1,Math.max(0,Math.round(x+dx*offset)))
    const py=Math.min(h-1,Math.max(0,Math.round(y-dy*offset)))
    const through=(background[(py*w+px)*4+d]*.64+background[base+d]*.36)/255
    const body=through+(.12+bounce*.31-through)*inner*.49+bounce*.036+pigment[d]*.085*tint
    output.data[j*4+d]=255*(body*Math.exp(-density*(1-pigment[d]))*(.82+.18*ao)*(1-fresnel)+highlight)
  }
}
let software
function rasterize(ctx,paper,w,h,span,state){
  const {position,normal,curvature,shade}=mesh.geometry.attributes
  const indices=mesh.geometry.index.array
  if(!software||software.paper!==paper){
    software={paper,background:paper.getContext('2d').getImageData(0,0,w,h).data,
      output:ctx.createImageData(w,h),depth:new Float32Array(w*h)}
  }
  if(software.vertices?.length!==position.count*7)software.vertices=new Float32Array(position.count*7)
  const {background,output,depth,vertices:p}=software
  const pixels=output.data, pigment=material.uniforms.pigment.value.toArray()
  pixels.set(background)
  const layers=state.glass?2:1
  if(state.glass&&!software.back)software.back=new Float32Array(w*h*4)
  const rotation=new T.Matrix4().makeRotationFromEuler(mesh.rotation)
  const q=v(),smooth=v(),scale=h/span
  for(let i=0,k=0;i<position.count;i++,k+=7){
    q.fromBufferAttribute(position,i).applyMatrix4(rotation)
    p[k]=w*.5+q.x*scale-.5;p[k+1]=h*.46-q.y*scale-.5;p[k+2]=q.z
    q.fromBufferAttribute(normal,i)
    if(state.glass)q.lerp(smooth.fromBufferAttribute(curvature,i).normalize(),.52)
    q.transformDirection(rotation)
    p[k+3]=q.x;p[k+4]=q.y;p[k+5]=q.z;p[k+6]=shade.array[i]
  }
  for(let pass=layers-1;pass>=0;pass--){
    depth.fill(-100)
    if(pass)for(let i=3;i<software.back.length;i+=4)software.back[i]=-100
    for(let i=0;i<indices.length;i+=3){
      const a=indices[i]*7,b=indices[i+1]*7,c=indices[i+2]*7
      const ax=p[a],ay=p[a+1],bx=p[b],by=p[b+1],cx=p[c],cy=p[c+1]
      const area=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay)
      if(pass?area<=1e-6:area>=-1e-6)continue
      const left=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),right=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)))
      const top=Math.max(0,Math.ceil(Math.min(ay,by,cy))),bottom=Math.min(h-1,Math.floor(Math.max(ay,by,cy)))
      for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
        const u=((x-ax)*(cy-ay)-(y-ay)*(cx-ax))/area
        const t=((y-ay)*(bx-ax)-(x-ax)*(by-ay))/area
        const r=1-u-t
        if(u<0||t<0||r<0)continue
        const j=y*w+x,z=p[a+2]*r+p[b+2]*u+p[c+2]*t
        if(z<=depth[j])continue
        depth[j]=z
        const nx=p[a+3]*r+p[b+3]*u+p[c+3]*t,ny=p[a+4]*r+p[b+4]*u+p[c+4]*t
        const nz=p[a+5]*r+p[b+5]*u+p[c+5]*t
        const ao=p[a+6]*r+p[b+6]*u+p[c+6]*t
        if(state.glass){
          const inv=1/Math.sqrt(nx*nx+ny*ny+nz*nz+1e-12)
          if(pass){
            const back=software.back
            back[4*j]=nx*inv;back[4*j+1]=ny*inv;back[4*j+2]=nz*inv;back[4*j+3]=z
          }else glassPixel(j,x,y,z,nx*inv,ny*inv,nz*inv,ao,scale,w,h,state.tint/100,pigment,software)
        }else{
          const rim=(1-Math.max(0,nz))**3
          const diffuse=Math.max(.1,.48-.36*nx+.55*ny+.46*nz)*ao
          const highlight=180*Math.max(0,-.26*nx+.4*ny+.875*nz)**14+rim*65
          for(let d=0;d<3;d++)pixels[4*j+d]=pigment[d]*255*diffuse+highlight
        }
      }
    }
  }
  ctx.putImageData(output,0,0)
}
const scene=new T.Scene(), camera=new T.OrthographicCamera(-3,3,2,-2,.1,30)
camera.position.z=9
const material=new T.ShaderMaterial({
  uniforms:{pigment:{value:v()}},
  vertexShader:`
    attribute float shade;
    varying vec3 N; varying float ao;
    void main(){
      N=normalMatrix*normal; ao=shade;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    uniform vec3 pigment;
    varying vec3 N; varying float ao;
    void main(){
      vec3 n=normalize(N);
      vec3 light=normalize(vec3(-.54,.84,.62));
      float key=dot(n,light);
      float spec=pow(max(0.,dot(n,normalize(light+vec3(0,0,1)))),12.);
      float rim=pow(1.-max(0.,n.z),3.);
      float f=(.46+.65*key+.18*n.z)*ao;
      vec3 ink=mix(pigment*vec3(.08,.056,.21),pigment,smoothstep(-.08,.88,f));
      ink+=vec3(.72,.84,1.)*(.35*spec+.21*rim+.2*smoothstep(.83,1.29,f))*ao;
      ink+=vec3(.36,.49,.93)*pow(max(0.,dot(n,normalize(vec3(.9,.38,-.12)))),5.)*.52*ao;
      gl_FragColor=vec4(ink,1.);
    }`
})
// A second pass captures the rear interface of the fluted surface.
// Keep the solid material separate so switching it back is lossless.
const glassVertex=`
  attribute float shade;
  attribute vec3 curvature;
  varying vec3 N;
  varying float depth;
  varying float ao;
  void main(){
    N=normalMatrix*mix(normal,normalize(curvature),.52);
    ao=shade;
    vec4 p=modelViewMatrix*vec4(position,1.);
    depth=p.z+9.;
    gl_Position=projectionMatrix*p;
  }`
const rear=new T.ShaderMaterial({
  side:T.BackSide,vertexShader:glassVertex,
  fragmentShader:`
    varying vec3 N;
    varying float depth;
    void main(){gl_FragColor=vec4(normalize(N)*.5+.5,.5+depth/6.);}
  `
})
const glass=new T.ShaderMaterial({
  vertexShader:glassVertex,
  uniforms:{pigment:material.uniforms.pigment,tint:{value:0},back:{value:null},paper:{value:null},resolution:{value:new T.Vector2()},scale:{value:new T.Vector2()}},
  fragmentShader:`
    uniform vec3 pigment;
    uniform float tint;
    uniform sampler2D back,paper;
    uniform vec2 resolution,scale;
    varying vec3 N;
    varying float depth;
    varying float ao;
    // Long studio lights, flag and horizon reflected in the curved ribs.
    vec3 studio(vec3 r){
      float window1=smoothstep(.66,.75,r.y-.28*r.x);
      float window2=smoothstep(.86,.91,r.x-.16*r.z)*smoothstep(-.46,-.18,r.y);
      float strip=1.-smoothstep(.018,.055,abs(r.y+.48-.16*r.x));
      float rim=smoothstep(.9,.96,-r.x+.12*r.y);
      return vec3(.19)*(.6+.4*r.y)+
        vec3(1.,1.,1.)*(2.7*window1+3.6*window2+2.5*strip+1.6*rim);
    }
    void main(){
      vec2 uv=gl_FragCoord.xy/resolution;
      vec3 n=normalize(N);
      vec3 ray=vec3(0.,0.,-1.);
      vec3 through=refract(ray,n,1./1.48);
      vec4 exit0=texture2D(back,uv);
      float distanceZ=max(.025,depth-(exit0.a-.5)*6.);
      vec2 offset=through.xy*min(distanceZ,1.25)*scale;
      vec4 exit1=texture2D(back,uv+offset*.62);
      if(exit1.a<.01)exit1=exit0;
      vec3 farN=normalize(exit1.rgb*2.-1.);
      float thick=clamp(distanceZ/max(.5,-through.z),.05,2.);
      vec3 outgoing=refract(through,-farN,1.48);
      float internal=smoothstep(.20,.42,1.-max(0.,dot(through,farN)));
      vec2 bend=offset*.84+scale*.28*mix(outgoing.xy,farN.xy,internal);
      vec3 trans=vec3(texture2D(paper,uv+bend*.973).r,
                      texture2D(paper,uv+bend).g,
                      texture2D(paper,uv+bend*1.03).b);
      vec3 refl=reflect(ray,n);
      float edge=1.-clamp(n.z,0.,1.);
      float fresnel=.048+.88*pow(edge,3.5);
      vec3 reflection=studio(refl);
      // Tint controls absorption only. At zero, the swatch has no effect on the light.
      vec3 absorption=exp(-(.26+thick*.84+edge*.8)*(1.-pigment)*1.25*tint);
      vec3 bounced=studio(reflect(through,farN));
      vec3 transmitted=mix(trans,texture2D(paper,uv+bend*.14).rgb,.36);
      vec3 body=mix(transmitted,vec3(.12)+bounced*.31,internal*.49);
      body=(body+bounced*.036+pigment*.085*tint)*absorption*(.82+.18*ao);
      vec3 color=mix(body,reflection,fresnel);
      color+=reflection*.083*ao+vec3(.34)*pow(edge,7.);
      gl_FragColor=vec4(color,1.);
    }`
})
let target,backdrop
function renderGlass(paper,w,h,span){
  if(!target){
    target=new T.WebGLRenderTarget(w,h)
    backdrop=new T.CanvasTexture(paper)
    backdrop.generateMipmaps=false
    backdrop.minFilter=T.LinearFilter
  }
  if(backdrop.image!==paper){
    backdrop.image=paper
    backdrop.needsUpdate=true
  }
  target.setSize(w,h)
  mesh.material=rear
  renderer.setRenderTarget(target)
  renderer.render(scene,camera)
  renderer.setRenderTarget(null)
  glass.uniforms.back.value=target.texture
  glass.uniforms.paper.value=backdrop
  glass.uniforms.resolution.value.set(w,h)
  glass.uniforms.scale.value.set(h/w/span,1/span)
  mesh.material=glass
}

const mesh=new T.Mesh(new T.BufferGeometry(),material)
scene.add(mesh)
export function draw(canvas,id,state,width){
  if(!canvas.clientWidth||!canvas.clientHeight)return
  if(renderer===undefined){
    const surface=document.createElement('canvas')
    try{
      const context=surface.getContext('webgl2',{antialias:true,alpha:true})
      renderer=context?new T.WebGLRenderer({canvas:surface,context,antialias:true,alpha:true}):null
    }catch{renderer=null}
  }
  const w=width||Math.min(renderer?920:650,Math.ceil(canvas.clientWidth*Math.min(1.5,Math.max(1.2,devicePixelRatio))))
  const h=Math.round(w*canvas.clientHeight/canvas.clientWidth)
  if(!w||!h)return
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  if(renderer&&(renderer.domElement.width!==w||renderer.domElement.height!==h))renderer.setSize(w,h,false)
  mesh.geometry=sculpt(id,!!width&&!!renderer)
  const sphere=mesh.geometry.boundingSphere
  const reach=sphere.radius+sphere.center.length()
  // Leave room for the two toolbars when the gallery tile is short.
  const inset=!width&&canvas.closest('.canvas-grid')?Math.min(1,Math.max(.68,(canvas.clientHeight-75)/162)):1
  const span=Math.max(4.62,4.09*h/w,reach*2.32,reach*2.12*h/w)/inset
  camera.top=span*.46;camera.bottom=-span*.54
  camera.right=span*w/h/2;camera.left=-camera.right;camera.updateProjectionMatrix()
  mesh.rotation.set(state.x,state.y,state.z)
  material.uniforms.pigment.value.fromArray(state.color.match(/../g).map(n=>parseInt(n,16)/255))
  const ctx=canvas.getContext("2d")
  const paper=roomTexture(w,h,state.bg==='#242426','neutral',true,true,'sculpture')
  // Composite the live WebGL layer in the browser. Only exports and saved stills
  // need to copy the rendered pixels back into the 2D canvas.
  const layer=!width&&canvas.parentNode.querySelector('.shape-layer')
  if(!renderer||renderer.getContext().isContextLost()){
    if(renderer)renderer.domElement.remove()
    backplates.delete(canvas)
    return rasterize(ctx,paper,w,h,span,state)
  }
  if(!layer||backplates.get(canvas)!==paper){
    ctx.drawImage(paper,0,0)
    backplates.set(canvas,layer?paper:null)
  }

  if(layer&&renderer.domElement.parentNode!==layer)layer.append(renderer.domElement)
  glass.uniforms.tint.value=state.tint/100
  if(state.glass)renderGlass(paper,w,h,span)
  else mesh.material=material
  renderer.render(scene,camera)
  if(!layer)ctx.drawImage(renderer.domElement,0,0)
}
