import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {planCells,moveXZ,discover} from '../open-world-3d/scripts/world.mjs'
import {cottage,obstacles} from '../fantasy-architecture/scripts/cottage.mjs'
import {scatter,water,wind} from '../nature-3d/scripts/meadow.mjs'
import {daylight,shadowWindow} from '../cinematic-lighting/scripts/daylight.mjs'
import {cameraPose,transition} from '../game-camera/scripts/camera.mjs'
const p={x:0,z:-2}, d={x:0,z:5}
test('vùng âm và khám phá một lần',()=>{
  const q=planCells(p,['0,-3','8,0'])
  assert.equal(q.load[0],'0,-1')
  assert.deepEqual(q.unload,['8,0'])
  assert.throws(()=>planCells(p,[],{size:0}),RangeError)
  const marks=[{x:0,z:0,id:'gate',radius:0.2}]
  const visit=discover(p,d,marks)
  assert.deepEqual(visit.fresh,['gate'])
  assert.deepEqual(discover(d,p,marks,visit.seen).fresh,[])
  assert.throws(()=>discover(p,d,[{...p,radius:-1}]))
})
test('cửa đóng, mở, đà ngang và đồ chắn lối',()=>{
  const walk=(open,h)=>moveXZ(p,d,0.3,obstacles(cottage({open}),0,h))
  assert.ok(walk(0,1.8).z<0)
  assert.equal(walk(1,1.8).z,3)
  assert.ok(walk(1,2.5).z<0)
  assert.throws(()=>cottage({open:2}))
  assert.throws(()=>cottage({furniture:[{id:'tu',x:0,z:2,w:1,h:1,d:1}]}))
  assert.throws(()=>moveXZ(p,d,0,[]))
})
test('rải liền biên, gốc cố định, pháp tuyến đơn vị',()=>{
  const a={x:-8,z:-6,width:16,depth:12,spacing:1}
  const all=scatter(a)
  assert.ok(all.length>10)
  assert.deepEqual(all,[...scatter({...a,width:8}),...scatter({...a,x:0,width:8})])
  for(const i of all) for(const j of all) if(i!==j) assert.ok(Math.hypot(i.x-j.x,i.z-j.z)>=1)
  assert.equal(Math.abs(wind(1,2,3,0).x),0)
  const n=water(1,2,3).normal
  assert.ok(Math.abs(Math.hypot(n.x,n.y,n.z)-1)<1e-9)
  assert.throws(()=>scatter({...a,spacing:0}))
  assert.throws(()=>water(0,0,NaN))
})
test('ngày đêm và bóng',()=>{
  assert.deepEqual(daylight(-1),daylight(23))
  assert.equal(daylight(12).shadow,'sun')
  assert.equal(daylight(0).shadow,'moon')
  assert.deepEqual(shadowWindow(0,0),shadowWindow(0.001,0))
  assert.throws(()=>daylight(Infinity))
  assert.throws(()=>shadowWindow(0,0,{resolution:0}))
})
test('camera vướng tường và chuyển góc',()=>{
  const eye={x:0,y:1,z:-2}
  const pose=cameraPose({eye,yaw:0,walls:cottage().solids})
  assert.ok(pose.obstructed && pose.position.z<0)
  assert.equal(cameraPose({eye,yaw:Math.PI,walls:cottage().solids}).obstructed,false)
  assert.equal(cameraPose({eye,mode:'first'}).distance,0)
  assert.ok(transition({eye,yaw:3,pitch:0},{eye,yaw:-3,pitch:0},0.5).yaw>3)
  assert.throws(()=>cameraPose({eye,dt:-1}))
})
for(const name of ['open-world-3d','nature-3d','game-camera','fantasy-architecture','cinematic-lighting']){
  test('ví dụ '+name,()=>{
    const cwd=new URL('../'+name+'/',import.meta.url)
    const md=readFileSync(new URL('SKILL.md',cwd),'utf8')
    const code=md.split('```js')[1].split('```')[0]
    execFileSync(process.execPath,['--input-type=module','-e',code],{cwd})
  })
}
