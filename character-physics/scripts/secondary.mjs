/** Position-based secondary motion. Positions are [x,y,z] in one metric space. */
const fail = message => { throw new RangeError(message); };
const vector = (p, name) => {
  if (!Array.isArray(p) || p.length !== 3 || !Array.from(p).every(Number.isFinite))
    fail("Sai tọa độ " + name);
  return p.slice();
};
function scalar(x, lo, hi, name) {
  if (!Number.isFinite(x) || x < lo || x > hi) fail("Sai " + name);
  return x;
}
const sub = (a,b) => [a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const length = v => Math.sqrt(dot(v,v));
function add(a, v, s) {
  for (let k=0;k<3;k++) a[k] += v[k]*s;
  return a;
}
const mix = (a,b,t) => add(a.slice(),sub(b,a),t);

function capsule(c) {
  const a = vector(c.a,"đầu collider");
  return {a,b: vector(c.b ?? a,"cuối collider"), r: scalar(c.r,0,1e4,"bán kính")};
}
function offset(p,c) {
  const axis = sub(c.b,c.a), size = dot(axis,axis), v = sub(p,c.a);
  return add(v,axis,size ? -Math.max(0,Math.min(1,dot(v,axis)/size)) : 0);
}
function fallback(c) {
  const [x,y,z] = sub(c.b,c.a);
  if (Math.abs(x)+Math.abs(z)>1e-10) return [-z,0,x];
  return [1,0,0];
}

/** Static topology. Supply the current animated pins and body capsules at each frame. */
export function secondary({
  points, pins=[0], links, radius=.008, gravity=[0,-9.81,0],
  damping=4, step=1/120, iterations=8, maxSteps=12, teleport=.6, colliders=[]
}) {
  if (!Array.isArray(points) || points.length<2) fail("Thiếu điểm");
  let pos = points.map(vector), prev = pos.map(v=>v.slice());
  const id = i => {
    if (!Number.isInteger(i) || i<0 || i>=pos.length) fail("Sai chỉ số điểm");
    return i;
  };
  const pinned = new Set(pins.map(id));
  if (!pins.length || pinned.size!==pins.length || pinned.size===pos.length) fail("Sai neo");
  pins = pins.slice();
  scalar(radius,0,100,"độ dày");
  scalar(damping,0,1e4,"giảm chấn");
  scalar(step,1e-5,.1,"bước thời gian");
  scalar(teleport,1e-6,1e6,"ngưỡng dịch chuyển");
  for (const x of [iterations,maxSteps])
    if (!Number.isInteger(x) || x<1 || x>256) fail("Sai số vòng");
  gravity = vector(gravity,"trọng lực");
  const constraints = (links ?? points.slice(1).map((_,i)=>[i,i+1])).map(([i,j,k=1])=>{
    const delta = sub(pos[id(i)],pos[id(j)]), rest = length(delta);
    if (rest<1e-8) fail("Đoạn trùng điểm");
    const w = +!pinned.has(i), v = +!pinned.has(j);
    return {i,j,k:scalar(k,0,1,"độ cứng"),rest,delta,w,v};
  });
  const free = pos.map((_,i)=>i).filter(i=>!pinned.has(i));
  const decay = Math.exp(-step*damping);
  let anchors = pins.map(i=>pos[i].slice()), bodies=colliders.map(capsule), carry=0;
  let contacts=0;
  function collide(i,c) {
    const p=pos[i], r=c.r+radius;
    let n=offset(p,c), d=length(n);
    if (d>=r) return;
    if (d<1e-10) {
      n=offset(prev[i],c);
      if (length(n)<1e-10) n=fallback(c);
    }
    const unit=n.map(x=>x/length(n));
    add(p,unit,r-d);
    // Remove normal velocity induced by projection. Keep tangential motion.
    const velocity=dot(sub(p,prev[i]),unit);
    add(prev[i],unit,velocity);
    contacts++;
  }
  function solve(cs) {
    for (let it=0;it<iterations;it++) {
      for (const {i,j,k,rest,delta,w,v} of constraints) {
        if (!(w+v)) continue;
        let d=sub(pos[i],pos[j]), l=length(d);
        if (l<1e-10) d=delta;
        const s=k*(rest-l)/((w+v)*(l<1e-10?rest:l));
        if (w) add(pos[i],d,w*s);
        if (v) add(pos[j],d,-v*s);
      }
      for (const i of free) for (const c of cs) collide(i,c);
    }
  }
  function report(steps,reset,dropped) {
    let stretch=0, penetration=0;
    for (const {i,j,rest} of constraints)
      stretch=Math.max(stretch,Math.abs(length(sub(pos[i],pos[j]))/rest-1));
    for (const i of free) for (const c of bodies)
      penetration=Math.max(penetration,c.r+radius-length(offset(pos[i],c)));
    return {points:pos.map(vector),steps,reset,dropped,contacts,stretch,penetration};
  }
  return {
    advance(dt, targets=anchors, shapes=bodies, wind=[0,0,0]) {
      scalar(dt,0,1e6,"dt");
      if (targets.length!==pins.length || shapes.length!==bodies.length) fail("Sai số neo hoặc collider");
      const next=targets.map(vector), cs=shapes.map(capsule), accel=add(vector(wind,"gió"),gravity,1);
      contacts=0;
      const shift=sub(next[0],anchors[0]);
      if (next.some((v,i)=>length(sub(v,anchors[i]))>teleport) || dt>step*maxSteps*2) {
        for (const i of free) add(pos[i],shift,1);
        pins.forEach((i,k)=>pos[i]=next[k].slice());
        prev=pos.map(v=>v.slice());
        anchors=next; bodies=cs; carry=0;
        solve(cs);
        prev=pos.map(v=>v.slice());
        return report(0,true,dt);
      }
      const total=carry+dt, wanted=Math.floor(total/step+1e-9);
      const steps=Math.min(maxSteps,wanted);
      for (let s=1;s<=steps;s++) {
        const t=Math.min(1,(s*step-carry)/(dt || step));
        pins.forEach((i,k)=>pos[i]=mix(anchors[k],next[k],t));
        for (const i of free) {
          const p=pos[i], velocity=sub(p,prev[i]);
          prev[i]=p.slice();
          add(add(p,velocity,decay),accel,step*step);
        }
        solve(cs.map((c,i)=>({
          a:mix(bodies[i].a,c.a,t), b:mix(bodies[i].b,c.b,t),
          r:bodies[i].r+(c.r-bodies[i].r)*t
        })));
      }
      carry=Math.max(0,total-wanted*step);
      anchors=next; bodies=cs;
      pins.forEach((i,k)=>pos[i]=next[k].slice());
      return report(steps,false,(wanted-steps)*step);
    }
  };
}

/** Create a hanging patch with structural, shear and bending constraints. */
export function cloth(cols, rows, gap, origin=[0,0,0]) {
  if (![cols,rows].every(x=>Number.isInteger(x)&&x>=2) || cols*rows>65536)
    fail("Sai kích thước vải");
  scalar(gap,1e-6,100,"khoảng lưới");
  const points=[], pins=[], links=[], [x,y,z]=vector(origin,"gốc");
  for (let r=0;r<rows;r++) for (let c=0;c<cols;c++) {
    const i=points.length;
    points.push([x+c*gap,y-r*gap,z]);
    if (!r) pins.push(i);
    if (r) links.push([i,i-cols]);
    if (c) links.push([i,i-1]);
    if (r&&c) links.push([i,i-cols-1,.6],[i-1,i-cols,.6]);
    if (r>1) links.push([i,i-2*cols,.12]);
    if (c>1) links.push([i,i-2,.12]);
  }
  return {points,pins,links};
}
