import assert from 'node:assert/strict'
import {inspectMotion} from '../game-animation-qa/scripts/inspect.mjs'
import {budget,compare} from '../game-optimization/scripts/budget.mjs'

const frames=Array.from({length:6},(_,i)=>({
  t:i*.02, points:{elbow:[0,0,0], wrist:[.3,0,0], knuckles:[.39,0,0],
    heel:[i<3?.001*i:1,.003*i,0]}, contacts:i===3?[]:['heel'], gaps:{cuff:.012}
}))
const rules={
  segments:[{a:'elbow',b:'wrist',rest:.3,tolerance:.002}],
  angles:[{a:'elbow',b:'wrist',c:'knuckles',maxDegrees:25,maxYawDegrees:15}],
  slide:{heel:.003},speed:{wrist:3},clearance:{cuff:-.001},maxStep:.025
}
const ok=inspectMotion(frames,rules)
assert.ok(ok.ok)
assert.equal(ok.metrics.find(m=>m.kind==='slip').samples,3)
assert.equal(ok.metrics.find(m=>m.kind==='bend').worst.value,0)
const broken=structuredClone(frames)
broken[2].points.wrist=[.4,0,0]
broken[3].points.wrist=[.31,0,0]
broken[2].points.knuckles=[.4,0,.07]
broken[2].points.heel[2]=-.1
broken[4].gaps.cuff=-.008
broken[5].t+=.08
const bad=inspectMotion(broken,rules)
assert.equal(bad.ok,false)
assert.deepEqual(Object.fromEntries(bad.issues.map(m=>[m.kind,m.worst.i])),
  {length:2,bend:2,yaw:2,slip:2,speed:2,gap:4,step:5})
const flex=structuredClone(frames)
for(const f of flex)f.points.knuckles=[.39,-.09,0]
assert.deepEqual(inspectMotion(flex,rules).issues.map(x=>x.kind),['bend'])
for(const f of flex)f.points.knuckles=[.30,-.09,0]
const vertical=inspectMotion(flex,{angles:[{a:'elbow',b:'wrist',c:'knuckles',maxYawDegrees:10}]})
assert.equal(vertical.issues[0].reason,'no samples')
flex[0].points.knuckles=[.39,0,.09]
const partial=inspectMotion(flex,rules).metrics.find(x=>x.kind==='yaw')
assert.equal(partial.samples,1)
assert.ok(Math.abs(partial.worst.value-45)<1e-9)
assert.equal(bad.metrics.find(m=>m.kind==='bend').worst.value,90)
assert.equal(inspectMotion(frames,{slide:{toe:.05}}).issues[0].reason,'no samples')
assert.throws(()=>inspectMotion([frames[0],frames[0]],rules),/Time/)
assert.throws(()=>inspectMotion(frames,{speed:{missing:1}}),/missing/)
assert.throws(()=>inspectMotion(frames,{angles:[{a:'wrist',b:'wrist',c:'elbow',maxDegrees:5}]}),/Coincident/)
assert.throws(()=>inspectMotion(frames,{clearance:{hem:0}}),/Missing/)
assert.throws(()=>inspectMotion(frames,{}),/measurement/)

const a=budget({intervals:[20,20,25,35,20],memory:[90,100,110,120],bytes:8000,target:50})
assert.deepEqual(a,{n:5,target:50,bytes:8000,fps:5000/120,p50:20,p95:35,p99:35,max:35,
  worstIndex:3,overFraction:.4,consecutiveSlow:2,memoryDelta:30,bytesPerCycle:10})
const b=budget({intervals:[20,20,20],target:50,bytes:6000})
const delta=compare(a,b)
assert.equal(delta.bytes,-2000)
assert.equal(delta.bytesPerCycle,null)
assert.equal(delta.p95,-15)
assert.ok(delta.fps>0)
assert.equal(budget({intervals:Array.from({length:100},(_,i)=>100-i)}).p95,95)
assert.throws(()=>compare(a,budget({intervals:[16]})),/Different/)
for(const intervals of [[],[0],[-1],Array(3),[NaN],[Infinity]])assert.throws(()=>budget({intervals}))
assert.throws(()=>budget({intervals:[16],memory:[4,-1]}))
console.log('Motion, wrist angle, missed frames and frame budgets OK')
