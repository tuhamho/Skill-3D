#!/usr/bin/env node
// Run on an authorized local build. The agent inspects the results and edits the source separately.
'use strict'
const fs=require('node:fs'), path=require('node:path')
const {pathToFileURL,fileURLToPath}=require('node:url')
const {createRequire}=require('node:module')
const {performance}=require('node:perf_hooks')
function engine() {
  const local=createRequire(path.resolve(process.env.QA_NODE_ROOT||process.cwd(),'package.json'))
  for (const name of ['playwright','playwright-core','@playwright/test']) {
    try { return local(name).chromium } catch(e) { if(e.code!=='MODULE_NOT_FOUND')throw e }
  }
  throw Error('Run from a project with Playwright or set QA_NODE_ROOT to that project directory.')
}
function limit(x,min,max) {
  if(!Number.isInteger(x)||x<min||x>max)throw Error('Expected integer '+min+'..'+max)
  return x
}
function label(s) {
  if(typeof s!=='string'||!/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,60}$/.test(s))throw Error('Use a short filename slug')
  return s
}
function origin(target,dir) {
  if(typeof target!=='string'||!target)throw Error('Provide target')
  if(/^https?:/i.test(target)) {
    const u=new URL(target)
    if(!['localhost','127.0.0.1','[::1]'].includes(u.hostname)||u.username||u.password)throw Error('Use a local test server')
    return u.href
  }
  const f=target.startsWith('file:')?fileURLToPath(target):path.resolve(dir,target)
  if(!fs.statSync(f).isFile())throw Error('Missing local file')
  return pathToFileURL(f).href
}
function safeText(value){
  return String(value).replace(/(?:file|https?):\/\/[^\s'"]+/gi,'[URL]').slice(0,500)
}
function html(data) {
  const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const notes=list=>list.length?'<ul>'+list.map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul>':''
  function metric(m){
    if(!m||typeof m!=='object')return ''
    const summary=m.summary??(m.kind==='rAF'&&Number.isFinite(m.p95)&&Number.isFinite(m.fps)?
      m.samples+' khoảng khung · p95 '+m.p95.toFixed(2)+' ms · '+m.fps.toFixed(1)+' FPS':'')
    if(!summary)return ''
    return '<div class="metric"><b>'+esc(m.kind||'Phép đo')+'</b><span>'+esc(summary)+'</span></div>'
  }
  function figure(s){
    return '<figure><a href="'+esc(s.file)+'"><img loading="lazy" src="'+esc(s.file)+'" alt="'+esc(s.caption||s.file)+'"></a>'+
      '<figcaption><b>'+esc(s.caption||s.file)+'</b><small>+'+(s.ms/1000).toFixed(2)+' s</small></figcaption>'+
      (s.diff?'<a href="'+esc(s.diff)+'">Xem phần thay đổi · '+(100*s.fraction).toFixed(3)+'%</a>':'')+'</figure>'
  }
  function profile(r){
    return '<article><header><h2>'+esc(r.name)+' <small> · '+r.width+' × '+r.height+'</small></h2>'+
      (r.errors.length?'<strong class="err">Có lỗi</strong>':'<strong>Đạt các phép thử</strong>')+'</header>'+
      '<div class="err">'+notes(r.errors)+'</div>'+
      (r.warnings.length?'<details><summary>Cảnh báo ('+r.warnings.length+')</summary>'+notes(r.warnings)+'</details>':'')+
      (r.steps.length?'<details><summary>Thao tác ('+r.steps.length+')</summary><ol>'+r.steps.map(s=>'<li>'+esc(s.action)+' · '+
        (s.ok?'Đạt':'Cần kiểm tra')+'</li>').join('')+'</ol></details>':'')+
      '<aside>'+r.metrics.map(metric).join('')+'</aside>'+
      (r.video?'<video controls preload="metadata" src="'+esc(r.video)+'"></video>':'')+
      '<section>'+r.shots.map(figure).join('')+'</section></article>'
  }
  return `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Kết quả kiểm tra</title><style>
*{box-sizing:border-box}body{background:#faf8f6;color:#292341;font:16px/1.5 system-ui;margin:0;padding:clamp(16px,4vw,48px);overflow-wrap:anywhere}
main{margin:auto;max-width:1240px}h1{margin:.25em 0;font:700 clamp(28px,4vw,46px)/1.15 Georgia,serif}
h2{font-size:1.35rem;margin:0}header,figcaption{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
header{border-top:1px solid #d9d1e0;padding:1.1rem 0}article{margin:1.4em 0 3em}
section,aside{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:16px}
aside{grid-template-columns:repeat(auto-fit,minmax(min(100%,275px),1fr));margin:1rem 0}
.metric{background:#eeeaf7;padding:.85rem 1rem;border-radius:14px;display:grid;align-content:start;gap:.25rem}
figure{margin:0;padding:10px;background:white;border:1px solid #ded8ea;border-radius:16px}
img,video{max-width:100%;max-height:72vh;display:block;margin:0 auto 10px;border-radius:9px}
strong{background:#ddf3e9;color:#185744;padding:5px 12px;border-radius:24px;font-size:.9rem}
.err{color:#9c1f43}strong.err{background:#ffe1e0}b,a{color:#483079}small{color:#645579;font-weight:500}
summary{cursor:pointer;padding:.4rem 0}p{max-width:76ch}figcaption{padding:3px}
</style><main><small>KIỂM TRA CỤC BỘ · ${esc(data.browser||'Trình duyệt')} · <a href="report.json">Dữ liệu</a></small>
<h1>Kết quả kiểm tra</h1><p>Chọn ảnh để xem bản gốc. Mốc thời gian dưới ảnh tính từ đầu lượt kiểm tra. Cần xem trực tiếp các khung hình để đánh giá tạo hình và chuyển động.</p>
${data.fatal?'<p class="err">'+esc(data.fatal)+'</p>':''}${data.runs.map(profile).join('')}</main></html>`
}
async function compare(helper,base,next,tolerance,output) {
  const url=b=>'data:image/png;base64,'+b.toString('base64')
  const diff=await helper.evaluate(async ([a,b,threshold])=>{
    const images=await Promise.all([a,b].map(async src=>{const im=new Image();im.src=src;await im.decode();return im}))
    const [one,two]=images
    if(one.width!==two.width||one.height!==two.height)throw Error('Baseline size differs')
    const cvs=document.createElement('canvas')
    const w=cvs.width=one.width,h=cvs.height=one.height
    const ctx=cvs.getContext('2d',{willReadFrequently:true})
    const [old,now]=images.map(im=>{ctx.clearRect(0,0,w,h);ctx.drawImage(im,0,0);return ctx.getImageData(0,0,w,h).data})
    const marks=ctx.createImageData(w,h)
    let count=0
    for(let i=0;i<now.length;i+=4) {
      let changed=false
      for(let k=i;k<i+4;k++)if(Math.abs(now[k]-old[k])>threshold){changed=true;break}
      if(changed) count++
      const gray=(now[i]+now[i+1]+now[i+2])*.21+45
      marks.data[i]=changed?245:gray
      marks.data[i+1]=changed?32:gray
      marks.data[i+2]=changed?90:gray
      marks.data[i+3]=255
    }
    ctx.putImageData(marks,0,0)
    return {fraction:count/(w*h),png:cvs.toDataURL('image/png').split(',')[1]}
  },[url(fs.readFileSync(base)),url(next),tolerance])
  fs.writeFileSync(output,Buffer.from(diff.png,'base64'))
  return diff.fraction
}
async function run(plan,out,{dir=process.cwd(),baseline,exercise}={}) {
  const url=origin(plan.target,dir)
  const profiles=plan.profiles||[{name:'desktop',width:1280,height:800}]
  if(!Array.isArray(profiles)||!profiles.length||new Set(profiles.map(p=>label(p.name).toLowerCase())).size!==profiles.length)
    throw Error('Use at least one profile and unique profile names')
  const timeout=limit(plan.timeout??10000,100,120000)
  if(!exercise&&(!Array.isArray(plan.steps)||plan.steps.length===0))throw Error('Provide steps or exercise')
  if(baseline&&!fs.statSync(baseline).isDirectory())throw Error('Expected baseline directory')
  out=path.resolve(out)
  fs.mkdirSync(path.dirname(out),{recursive:true})
  fs.mkdirSync(out) // A fresh evidence directory for every run.
  const report={started:new Date().toISOString(),ok:false,runs:[]}
  let browser
  try {
    const channel=plan.channel||process.env.QA_BROWSER||'chrome'
    browser=await engine().launch({headless:true,...(channel==='bundled'?{}:{channel})})
    report.browser=channel+' '+browser.version()
    const helper=baseline?await browser.newPage({offline:true}):null
    for(const profile of profiles){
      const {name,width,height,touch=false}=profile
      const viewport={width:limit(width,160,4096),height:limit(height,160,4096)}
      const item={name,width,height,touch,shots:[],steps:[],errors:[],warnings:[],metrics:[]}
      report.runs.push(item)
      const start=performance.now(),elapsed=()=>Math.round(performance.now()-start)
      let context,page,index=0,where='open'
      const error=e=>item.errors.push(where+' · '+safeText(e.message||e))
      try {
        context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,deviceScaleFactor:1,
          acceptDownloads:false,serviceWorkers:'block',offline:url.startsWith('file:'),
          ...(plan.video?{recordVideo:{dir:out,size:viewport}}:{})})
        await context.route('**/*',route=>{
          const req=route.request()
          const u=new URL(req.url())
          if(['http:','https:'].includes(u.protocol)&&u.origin!==new URL(url).origin) {
            error('External request blocked · '+req.resourceType())
            return route.abort()
          }
          if(u.protocol==='file:'&&!url.startsWith('file:'))return route.abort()
          return route.continue()
        })
        if(typeof context.routeWebSocket==='function')await context.routeWebSocket('**/*',socket=>{
          const ws=new URL(socket.url())
          if(url.startsWith('file:')||ws.host!==new URL(url).host){error('External socket blocked');return socket.close()}
          socket.connectToServer()
        })
        page=await context.newPage()
        page.setDefaultTimeout(timeout)
        page.on('pageerror',error)
        page.on('crash',()=>error('Tab crashed'))
        page.on('console',m=>{
          if(m.type()==='error') error(m.text())
          if(m.type()==='warning'&&item.warnings.length<30)item.warnings.push(safeText(m.text()))
        })
        page.on('response',r=>{if(r.status()>=400)error('HTTP '+r.status()+' · '+r.request().resourceType())})
        page.on('requestfailed',r=>{if(!/ERR_ABORTED/.test(r.failure()?.errorText||''))error('Request failed · '+r.resourceType())})
        page.on('dialog',async d=>{error('Unexpected dialog · '+d.type());await d.dismiss()})
        const shot=async (tag,settings={})=>{
          const id=name+'-'+String(++index).padStart(3,'0')+'-'+label(tag)
          const file=id+'.png',ms=elapsed()
          const source=settings.selector?page.locator(settings.selector):page
          const png=await source.screenshot({path:path.join(out,file),timeout})
          const evidence={file,ms,capturedMs:elapsed()}
          if(settings.caption)evidence.caption=safeText(settings.caption)
          item.shots.push(evidence)
          const max=settings.maxDiff
          if(max!=null){
            if(!baseline||typeof max!=='number'||!(max>=0&&max<=1))throw Error('Use --baseline and maxDiff in [0,1]')
            const diff=id+'-diff.png'
            evidence.fraction=await compare(helper,path.join(baseline,file),png,limit(settings.tolerance??12,0,255),path.join(out,diff))
            evidence.diff=diff
            if(evidence.fraction>max)error('Image differs · '+file+' fraction '+evidence.fraction.toFixed(5)+' > '+max)
          }
          return file
        }
        const act=async s=>{
          const loc=s.selector?page.locator(s.selector):null
          const at=elapsed()
          where=String(item.steps.length+1)+' '+s.do
          const row={action:s.do,ms:at,ok:false}
          item.steps.push(row)
          const prior=item.errors.length
          switch(s.do){
            case 'wait': await loc.waitFor({state:s.state||'visible'});break
            case 'click': await loc.click();break
            case 'tap': await loc.tap();break
            case 'press': await page.keyboard.press(s.key);break
            case 'hold': {
              await page.keyboard.down(s.key)
              try {await page.waitForTimeout(limit(s.ms,1,30000))}finally{await page.keyboard.up(s.key)}
              break
            }
            case 'drag': {
              const r=await loc.boundingBox()
              if(!r||![...s.from,...s.to].every(x=>Number.isFinite(x)&&x>=0&&x<=1)||s.from.length!==2||s.to.length!==2)throw Error('Expected relative [x,y] on visible element')
              const move=([x,y])=>page.mouse.move(r.x+x*r.width,r.y+y*r.height,{steps:10})
              await move(s.from);await page.mouse.down()
              try{await move(s.to)}finally{await page.mouse.up()}
              break
            }
            case 'select': await loc.selectOption(s.value);break
            case 'pause': await page.waitForTimeout(limit(s.ms,1,30000));break
            case 'text': {
              if(typeof s.includes!=='string'||!s.includes.trim())throw Error('Specify expected text')
              await loc.waitFor()
              const matched=await loc.innerText()
              if(!matched.includes(s.includes))throw Error('Expected text absent on '+s.selector)
              break
            }
            case 'attr': if(await loc.getAttribute(s.name)!==s.value)throw Error('Unexpected '+s.name+' on '+s.selector);break
            case 'fits': {
              const problems=await (loc||page.locator('body')).evaluateAll((els,{width,height,vertical})=>els.map((e,i)=>{
                const r=e.getBoundingClientRect()
                const style=getComputedStyle(e)
                return r.width<=0||r.height<=0||style.visibility!=='visible'||style.opacity==='0'||
                  r.x < -1||r.right>Math.min(width,innerWidth)+1||e.scrollWidth>e.clientWidth+1||
                  (vertical&&(r.y < -1||r.bottom>Math.min(height,innerHeight)+1||e.scrollHeight>e.clientHeight+1))?i:null
              }),{width,height,vertical:s.vertical===true})
              if(!problems.length||problems.some(x=>x!==null))throw Error('Missing, hidden or horizontal overflow'+(s.vertical?' / vertical overflow':'')+' · '+(s.selector||'body'))
              break
            }
            case 'shot': await shot(s.name,s);break
            case 'burst': {
              const n=limit(s.count,2,60)
              for(let i=1;i<=n;i++){
                if(i>1)await page.waitForTimeout(limit(s.gapMs??25,0,5000))
                await shot(s.name+'-'+i,s)
              }
              break
            }
            case 'frames': {
              const samples=limit(s.count??60,2,600)
              if(s.maxP95!=null&&(!Number.isFinite(s.maxP95)||s.maxP95<=0))throw Error('Invalid maxP95')
              const dt=await page.evaluate(({samples,timeout})=>new Promise((resolve,reject)=>{
                let prev,values=[]
                const stop=setTimeout(()=>reject(Error('Frame sample timed out')),timeout)
                function frame(t){
                  if(document.hidden){clearTimeout(stop);return reject(Error('Tab hidden during sample'))}
                  if(prev!==undefined)values.push(t-prev)
                  prev=t
                  if(values.length<samples)return requestAnimationFrame(frame)
                  clearTimeout(stop);resolve(values)
                }
                requestAnimationFrame(frame)
              }),{samples,timeout})
              const sorted=dt.slice().sort((a,b)=>a-b)
              const p95=sorted[Math.ceil(samples*.95)-1]
              item.metrics.push({kind:'rAF',samples,p95,fps:samples*1000/dt.reduce((a,b)=>a+b,0),intervalsMs:dt})
              if(s.maxP95!=null&&p95>s.maxP95)error('Frame interval p95 exceeds target')
              break
            }
            default: throw Error('Unknown action '+s.do)
          }
          row.ok=item.errors.length===prior
          row.endMs=elapsed()
        }
        await page.goto(url,{waitUntil:'load'})
        if(exercise)await exercise({page,profile,act,shot,item})
        else for(const step of plan.steps)await act(step)
        where='finish'
        for(const m of item.metrics)if(m?.ok===false)error('Failed metric · '+(m.kind||'custom'))
        if(!item.shots.length)await shot('end')
      } catch(e) {
        error(e)
        if(page&&!page.isClosed()){
          const file=name+'-failure.png'
          try{await page.screenshot({path:path.join(out,file),timeout:Math.min(timeout,3000)});item.shots.push({file,ms:elapsed()})}
          catch(err){item.warnings.push(safeText(err.message))}
        }
      } finally {
        const video=page?.video()
        if(context)await context.close().catch(error)
        if(video) {
          try{item.video=path.basename(await video.path());if(!fs.statSync(path.join(out,item.video)).size)error('Video empty')}
          catch(e){error(e)}
        }
        if(!item.shots.length)error('No screenshot evidence')
        item.durationMs=elapsed()
      }
    }
    report.ok=report.runs.length===profiles.length&&report.runs.every(r=>r.errors.length===0)
  } catch(e){
    report.fatal=safeText(e.message)
  } finally {
    if(browser)await browser.close().catch(()=>{})
    fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2))
    fs.writeFileSync(path.join(out,'index.html'),html(report))
  }
  return report
}
module.exports={run}
if(require.main===module){
  const [plan,dest,flag,folder,...rest]=process.argv.slice(2)
  if(!plan||!dest||rest.length||(flag&&(flag!=='--baseline'||!folder)))throw Error('node probe.cjs plan.json NEW_DIRECTORY [--baseline PREVIOUS_DIRECTORY]')
  run(JSON.parse(fs.readFileSync(plan,'utf8').replace(/^\uFEFF/,'')),dest,{dir:path.dirname(path.resolve(plan)),baseline:folder})
    .then(report=>{console.log(JSON.stringify({ok:report.ok,fatal:report.fatal,runs:report.runs.map(r=>[r.name,r.shots.length,r.errors])}));process.exitCode=report.ok?0:1})
    .catch(e=>{console.error(e.message);process.exitCode=1})
}
