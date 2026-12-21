// Reference solver for a pinch in the arm plane. All points are world-space [x,y,z].
// Positive lateral offset points to the elbow side of the arm plane.
const add = (a,b) => [a[0]+b[0], a[1]+b[1], a[2]+b[2]]
const sub = (a,b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]]
const mul = (a,k) => [a[0]*k, a[1]*k, a[2]*k]
const dot = (a,b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2]
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]
const len = a => Math.hypot(...a)
const project = (v,n) => sub(v, mul(n,dot(v,n)))
const deg = r => r*180/Math.PI
function check(v) {
  if (!v || v.length !== 3 || !Array.from(v).every(Number.isFinite))
    throw new TypeError("Expected three finite coordinates")
}
function unit(v) {
  const n = len(v)
  if (!(n>0)) throw new RangeError("Direction is undefined")
  return mul(v,1/n)
}

export function solveGrip({shoulder, target, pole, upper, fore, ahead=0, lateral=0,
                           margin=0, previousBend=null}) {
  for (const v of [shoulder,target,pole]) check(v)
  if (previousBend) check(previousBend)
  if (![upper,fore,ahead,lateral,margin].every(Number.isFinite) ||
      upper<=0 || fore<=0 || ahead<0 || margin<0) throw new RangeError("Invalid arm dimensions")
  const lower = Math.hypot(fore+ahead,lateral)
  const lo = Math.abs(upper-lower)+margin, hi = upper+lower-margin
  if (lo>=hi) throw new RangeError("Reach margin is too large")
  const delta = sub(target,shoulder), distance = len(delta)
  if (distance <= (upper+lower)*1e-10)
    throw new RangeError("Target is at the shoulder. Move the shoulder or pick a different grip.")
  const forward = unit(delta)
  const prev = previousBend && project(previousBend, forward)
  let side = project(sub(pole,shoulder), forward)
  const singular = len(side)<(upper+lower)*1e-7
  if (singular) {
    if (prev && len(prev)>1e-7) side = prev
    else {
      const choices = [[1,0,0],[0,1,0],[0,0,1]]
      choices.sort((a,b)=>Math.abs(dot(a,forward))-Math.abs(dot(b,forward)))
      side = project(choices[0],forward)
    }
  }
  if (prev && dot(side,prev)<0) side = mul(side,-1)
  const bend = unit(side)
  const normal = unit(cross(forward,bend))
  const span = Math.max(lo,Math.min(hi,distance))
  const projected = add(shoulder,mul(forward,span))
  const along = (upper*upper + span*span - lower*lower)/(2*span)
  const height = Math.sqrt(Math.max(0,(upper-along)*(upper+along)))
  const elbow = add(shoulder,add(mul(forward,along),mul(bend,height)))
  const aim = unit(sub(projected,elbow))
  // Undo the angle of the pinch offset before locating the real wrist.
  const palm = unit(sub(mul(aim,fore+ahead),mul(cross(normal,aim),lateral)))
  const across = cross(normal,palm)
  const wrist = add(elbow,mul(palm,fore))
  const contact = add(wrist,add(mul(palm,ahead),mul(across,lateral)))
  const correction = sub(target,contact)
  return {elbow,wrist,contact,palm,across,normal,bend,correction,
    miss:len(correction),clamped:distance<lo||distance>hi,singular}
}

// Measure landmarks on the deformed mesh. Measuring the solved direction against
// itself would miss a twisted mesh, mirrored local axes or a rotated wrist bind.
export function measureGrip({shoulder,elbow,wrist,knuckles,thumb,index,target,up=[0,1,0]}) {
  for(const v of [shoulder,elbow,wrist,knuckles,thumb,index,target,up]) check(v)
  const axis = unit(up), arm = unit(sub(wrist,elbow)), palm = unit(sub(knuckles,wrist))
  const a = project(arm,axis), b = project(palm,axis)
  const sideways = len(a)<1e-7 || len(b)<1e-7 ? null :
    deg(Math.atan2(dot(cross(a,b),axis),dot(a,b)))
  return {upper:len(sub(elbow,shoulder)),fore:len(sub(wrist,elbow)),
    yawDegrees:sideways,bendDegrees:deg(Math.atan2(len(cross(arm,palm)),dot(arm,palm))),
    pinchGap:len(sub(thumb,index)),midpointError:len(sub(mul(add(thumb,index),.5),target))}
}
