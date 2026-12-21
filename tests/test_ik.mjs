import assert from 'node:assert/strict'
import {solveGrip,measureGrip} from '../tay-cam-vat-3d/scripts/grip.mjs'
const add=(u,v)=>u.map((x,i)=>x+v[i])
const mul=(u,k)=>u.map(x=>x*k)
let n=0, far=0, maxLen=0, maxCorrection=0, maxError=0
for (const s of [-1,1]) for(const x of [-3.5,-2.5,-1.5,-.5,.5,1.5,2.5,3.5]){
 for(const y of [.6,1.3,2.4])for(let z=-3.5;z<4;z++)for(const l of [-.21,0,.23]){
  const target=[x,y,z], shoulder=[1.8*s, 2.91, -7.55]
  const query={shoulder,target,pole:[5.2*s,1.2,-5.8],upper:3.79,fore:3.54,ahead:1.09,lateral:l,margin:.08}
  const first=solveGrip(query)
  maxCorrection=Math.max(maxCorrection,first.miss)
  if(first.clamped)far++
  const corrected={...query,shoulder:add(query.shoulder,first.correction)}
  const pose=solveGrip(corrected)
  const m=measureGrip({shoulder:corrected.shoulder,...pose,knuckles:add(pose.wrist,pose.palm),thumb:add(pose.contact,mul(pose.across,.19)),index:add(pose.contact,mul(pose.across,-.19)),target})
  assert(Math.abs(m.pinchGap-.38)<1e-9)
  maxLen=Math.max(maxLen,Math.abs(m.upper-3.79),Math.abs(m.fore-3.54))
  maxError=Math.max(maxError,m.midpointError)
  assert(m.bendDegrees<1e-7)
  n++
 }
}
assert(maxLen<1e-9 && maxError<1e-9 && far>0)
const q={shoulder:[0,0,0],target:[0,0,1.5],pole:[0,0,3],upper:1,fore:1,previousBend:[0,1,0]}
assert(solveGrip(q).singular && solveGrip(q).elbow[1]>0)
assert(solveGrip({...q,pole:[0,-.3,3]}).elbow[1]>0)
assert(solveGrip({...q,upper:3}).clamped)
assert.throws(()=>solveGrip({...q,target:q.shoulder}),RangeError)
assert.throws(()=>solveGrip({...q,fore:-1}),RangeError)
const metrics={shoulder:q.shoulder,elbow:[0,0,1],wrist:[0,0,2],knuckles:[1,0,2],thumb:[1,0,3],index:[1,0,1],target:[1,0,2]}
assert.equal(measureGrip(metrics).yawDegrees,90)
assert.equal(measureGrip({...metrics,up:[0,0,1]}).yawDegrees,null)
console.log({n,far,maxCorrection,maxLen,maxError})
