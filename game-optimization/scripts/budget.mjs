function finite(xs,min,threshold=0){
  if(!Array.isArray(xs)||xs.length<min)throw Error('Invalid samples')
  for(const x of xs)if(!Number.isFinite(x)||x<threshold)throw Error('Invalid samples')
}
export function budget({intervals,memory=[],bytes=null,target=60}){
  finite(intervals,1,Number.MIN_VALUE)
  finite([target],1,Number.MIN_VALUE)
  if(bytes!==null)finite([bytes],1)
  finite(memory,0)
  const sorted=[...intervals].sort((a,b)=>a-b),n=intervals.length
  const q=p=>sorted[Math.ceil(n*p)-1],period=1000/target
  const over=intervals.map(x=>x>period+.25)
  let longest=0,run=0
  for(const slow of over){run=slow?run+1:0;longest=Math.max(run,longest)}
  const memoryDelta=memory.length>1?memory.at(-1)-memory[0]:null
  const m=(memory.length-1)/2
  const slope=memory.length>=3?memory.reduce((s,x,i)=>s+(x-memory[0])*(i-m),0)/memory.reduce((s,x,i)=>s+(i-m)**2,0):null
  return {n,target,bytes,fps:n*1000/intervals.reduce((s,x)=>s+x,0),p50:q(.5),p95:q(.95),p99:q(.99),
    max:q(1),worstIndex:intervals.indexOf(q(1)),overFraction:over.filter(Boolean).length/n,
    consecutiveSlow:longest,memoryDelta,bytesPerCycle:slope}
}
export function compare(before,after){
  if(before.target!==after.target)throw Error('Different frame budgets')
  const delta={}
  for(const k of ['fps','p50','p95','p99','max','overFraction','consecutiveSlow','bytes','bytesPerCycle']){
    delta[k]=Number.isFinite(after[k])&&Number.isFinite(before[k])?after[k]-before[k]:null
  }
  return delta
}
