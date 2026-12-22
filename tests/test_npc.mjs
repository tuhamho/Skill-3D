import {test} from 'node:test'
import assert from 'node:assert/strict'
import {routine} from '../npc-behavior/scripts/routine.mjs'
import {moveXZ} from '../open-world-3d/scripts/world.mjs'
import {cottage,obstacles} from '../fantasy-architecture/scripts/cottage.mjs'

const slots=[{id:'home',minute:1200,at:[0,-2]},{id:'chess',minute:480,at:[0,2]}]
const step={minute:500,dt:.25,pos:[0,-2]}
test('wraps the day and resumes the new schedule after a conversation',()=>{
  const n=routine(slots)
  for(const minute of [-15,0,1450,479.5])assert.equal(n.tick({...step,minute}).state,'arrived')
  assert.equal(n.tick({...step,minute:480}).replan,true)
  const talk={...step,interact:true,playerDistance:1}
  assert.equal(n.tick(talk).state,'walk')
  assert.equal(n.tick({...talk,visible:true}).state,'talk')
  assert.equal(n.tick({...step,minute:1300,visible:true,playerDistance:2.5}).id,'chess')
  assert.equal(n.tick({...talk,minute:1300,visible:true,close:true}).state,'arrived')
  assert.equal(n.tick({...talk,visible:true}).state,'talk')
  assert.equal(n.tick({...step,visible:true,playerDistance:3}).state,'walk')
})
test('closed door limits retries, open door allows arrival',()=>{
  const n=routine(slots,{stuck:1,maxRetries:2})
  let p={x:0,z:-2},plans=0,intent
  for(const open of [0,1]){
    const walls=obstacles(cottage({open}),0,1.7)
    for(let i=0;i<64;i++){
      intent=n.tick({...step,pos:[p.x,p.z],retry:open===1&&i===0})
      if(intent.replan)plans++
      if(intent.state==='walk')p=moveXZ(p,{x:0,z:.25},.26,walls)
    }
    assert.equal(intent.state,open?'arrived':'blocked')
    assert.equal(plans,open?4:3)
  }
})
test('progress is measured along the path and bad inputs fail early',()=>{
  const n=routine(slots,{stuck:1})
  for(let i=0;i<16;i++)assert.equal(n.tick({...step,remaining:9-i*.2}).replan,i===0)
  assert.throws(()=>routine([...slots,slots[0]]),/Duplicate/)
  assert.throws(()=>routine([]))
  assert.throws(()=>routine(slots,{enter:3,leave:2}))
  for(const invalid of [{dt:-1},{remaining:NaN},{pos:[1]},{minute:Infinity}])
    assert.throws(()=>n.tick({...step,...invalid}))
})
