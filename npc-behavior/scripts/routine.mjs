// Decision layer only. Navigation and collision stay with the host engine.
const finite = Number.isFinite
const point = p => Array.isArray(p) && p.length===2 && finite(p[0]) && finite(p[1])
export function routine(entries,{stop=.35,enter=2,leave=2.7,stuck=2,maxRetries=2}={}){
  if(!Array.isArray(entries)||!entries.length||![stop,enter,leave,stuck].every(x=>finite(x)&&x>0)
    ||leave<=enter||!Number.isInteger(maxRetries)||maxRetries<0)throw Error('Bad schedule or options')
  const slots=Array.from(entries,e=>{
    if(!e||typeof e.id!=='string'||!e.id.trim()||!Number.isInteger(e.minute)||e.minute<0||e.minute>=1440||!point(e.at))
      throw Error('Invalid slot')
    return {id:e.id,minute:e.minute,at:[...e.at]}
  }).sort((a,b)=>a.minute-b.minute)
  if(new Set(slots.map(x=>x.minute)).size!==slots.length)throw Error('Duplicate time')
  let active=null,state='idle',idle=0,best=Infinity,tries=0,metric=null
  function reset(){idle=0;best=Infinity;tries=0;metric=null}
  return {tick({minute,dt,pos,playerDistance=Infinity,visible=false,interact=false,close=false,retry=false,remaining}){
    if(!finite(minute)||!finite(dt)||dt<0||!point(pos)||!(playerDistance===Infinity||finite(playerDistance)&&playerDistance>=0)
       ||remaining!=null&&(!finite(remaining)||remaining<0))throw Error('Bad input')
    const now=((minute%1440)+1440)%1440
    const slot=slots.findLast(e=>e.minute<=now)??slots.at(-1)
    let replan=false
    const result=()=>({state,id:active.id,goal:[...active.at],replan,tries})
    if(state==='talk'&&!close&&visible&&playerDistance<=leave)return result()
    if(active!==slot||state==='talk'||retry){
      active=slot;reset();state='idle'
    }
    if(!close&&interact&&visible&&playerDistance<=enter){state='talk';return result()}
    const direct=Math.hypot(slot.at[0]-pos[0],slot.at[1]-pos[1])
    const distance=remaining??direct
    if(direct<=stop&&distance<=stop){state='arrived';reset();return result()}
    if(state==='blocked')return result()
    if(state!=='walk'){state='walk';replan=true}
    const routed=remaining!=null
    if(metric!==routed||distance<best-.01){idle=0;best=distance;metric=routed}
    else idle+=dt
    if(idle>=stuck){
      if(tries>=maxRetries)state='blocked'
      else{tries++;idle=0;best=distance;replan=true}
    }
    return result()
  }}
}
