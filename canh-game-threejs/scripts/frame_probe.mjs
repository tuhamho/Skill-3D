// Collect once per *presented game frame*, after all render passes.
// Call pause() on visibility changes, scene changes or suspension.
function distribution(input) {
  if(!input.length) return null
  const v = input.slice().sort((a,b)=>a-b)
  const quantile = q => v[Math.ceil(q*v.length)-1]
  return {samples:v.length, p50:quantile(.5), p95:quantile(.95), p99:quantile(.99), max:v[v.length-1]}
}

export function frameProbe({warmup=10, samples=180, targetFps=60}={}) {
  if(!Number.isInteger(warmup) || warmup<0 || !Number.isInteger(samples) || samples<1 ||
     !Number.isFinite(targetFps) || targetFps<=0) throw new RangeError("Invalid sample settings")
  let last=null, skipped=0
  const dt=[], calls=[], triangles=[]
  const ms=1000/targetFps
  function pause(){ last=null }
  function mark(timeMs, stats={}) {
    if(dt.length>=samples) return true
    if(!Number.isFinite(timeMs)) throw new TypeError("Expected a timestamp in milliseconds")
    if(stats.hidden){pause();return false}
    if(last!==null && timeMs<last) throw new RangeError("Clock went backwards. Reset the timing segment.")
    if(timeMs===last) return false
    const elapsed=last===null?null:timeMs-last
    last=timeMs
    if(elapsed===null || skipped++<warmup) return false
    dt.push(elapsed)
    if(Number.isFinite(stats.calls) && stats.calls>=0) calls.push(stats.calls)
    if(Number.isFinite(stats.triangles) && stats.triangles>=0) triangles.push(stats.triangles)
    return dt.length===samples
  }
  function result(){
    const duration=dt.reduce((sum,v)=>sum+v,0)
    return {complete:dt.length===samples,frames:dt.length,durationMs:duration,
      fps:duration?1000*dt.length/duration:null,frameMs:distribution(dt),
      budgetMs:ms,overBudget:dt.filter(v=>v>ms+.25).length,
      overDoubleBudget:dt.filter(v=>v>2*ms+.25).length,
      calls:distribution(calls),triangles:distribution(triangles)}
  }
  return {mark,pause,result}
}
