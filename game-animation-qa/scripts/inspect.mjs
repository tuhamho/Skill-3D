const point=(frame,key)=>{
  const p=frame.points?.[key]
  if(!p||p.length!==3||!Array.from(p).every(Number.isFinite))throw Error('Bad or missing point '+key+' at '+frame.t)
  return p
}
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
function bend(a,b,c){
  const incoming=Array.from(b,(v,i)=>v-a[i])
  const outgoing=Array.from(c,(v,i)=>v-b[i])
  if(!Math.hypot(...incoming)||!Math.hypot(...outgoing))throw Error('Coincident joint landmarks')
  const [x,y,z]=incoming,[u,v,w]=outgoing
  return Math.atan2(Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u),x*u+y*v+z*w)*180/Math.PI
}
function yaw(a,b,c){
  const x=b[0]-a[0],z=b[2]-a[2],u=c[0]-b[0],w=c[2]-b[2]
  // An almost vertical segment has no stable horizontal heading.
  if(Math.hypot(x,z)<=1e-6*length(a,b)||Math.hypot(u,w)<=1e-6*length(b,c))return null
  return Math.abs(Math.atan2(z*u-x*w,x*u+z*w)*180/Math.PI)
}
export function inspectMotion(frames,{segments=[],slide={},clearance={},speed={},angles=[],maxStep}={}){
  if(!Array.isArray(frames)||frames.length<2)throw Error('Need two or more frames')
  const metrics=[],issues=[]
  for(const [i,f] of frames.entries()){
    if(!Number.isFinite(f.t)||(i&&f.t<=frames[i-1].t))throw Error('Time must increase')
  }
  function check(kind,key,limit,probe,minimum=false){
    if(!Number.isFinite(limit)||(!minimum&&limit<0))throw Error('Bad limit')
    let worst=null,samples=0
    frames.forEach((f,i)=>{
      const value=probe(f,i)
      if(value===null)return
      if(!Number.isFinite(value))throw Error('Invalid measurement '+key+' at '+i)
      samples++
      if(!worst||(minimum?value<worst.value:value>worst.value))worst={i,t:f.t,value}
    })
    const result={kind,key,limit,samples,worst}
    metrics.push(result)
    if(!worst||(minimum?worst.value<limit:worst.value>limit))issues.push({...result,reason:worst?'limit':'no samples'})
  }
  for(const {a,b,rest,tolerance} of segments){
    if(!Number.isFinite(rest)||rest<=0)throw Error('Bad rest length')
    check('length',a+'/'+b,tolerance,f=>Math.abs(length(point(f,a),point(f,b))-rest))
  }
  for(const {a,b,c,maxDegrees,maxYawDegrees} of angles){
    if(maxDegrees===undefined&&maxYawDegrees===undefined)throw Error('Provide an angle limit')
    for(const [kind,limit,measure] of [['bend',maxDegrees,bend],['yaw',maxYawDegrees,yaw]]){
      if(limit===undefined)continue
      if(limit>180)throw Error('Angle must be at most 180 degrees')
      check(kind,a+'/'+b+'/'+c,limit,f=>measure(point(f,a),point(f,b),point(f,c)))
    }
  }
  if(maxStep!==undefined)check('step','time',maxStep,(f,i)=>i?f.t-frames[i-1].t:null)
  for(const [k,v] of Object.entries(speed))check('speed',k,v,(f,i)=>i?length(point(f,k),point(frames[i-1],k))/(f.t-frames[i-1].t):null)
  for(const [k,v] of Object.entries(clearance))check('gap',k,v,f=>{
    const d=f.gaps?.[k]
    if(!Number.isFinite(d))throw Error('Missing signed distance '+k)
    return d
  },true)
  for(const [k,v] of Object.entries(slide)){
    let anchor
    check('slip',k,v,f=>{
      if(!Array.isArray(f.contacts))throw Error('Expected contacts array')
      if(!f.contacts.includes(k)){anchor=null;return null}
      const p=point(f,k)
      if(!anchor){anchor=p;return null}
      return Math.hypot(p[0]-anchor[0],p[2]-anchor[2])
    })
  }
  if(!metrics.length)throw Error('Provide a measurement')
  return {ok:!issues.length,frames:frames.length,metrics,issues}
}
