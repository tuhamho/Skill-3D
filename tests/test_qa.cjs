// Run from a project with Playwright installed, or set QA_NODE_ROOT.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {run}=require('../auto-qa-fix/scripts/probe.cjs')
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'skill-qa-'))
const dir=name=>path.join(tmp,name)
const profiles=[{name:'wide',width:800,height:550},{name:'touch',width:360,height:640,touch:true}]
function build(bug){
  fs.writeFileSync(dir('example.html'),`<!doctype html><html lang="vi"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <style>main{width:${bug?'520px':'min(520px,100%)'};background:#feefed}
    button{padding:15px}h1{margin:0}</style><main><h1>Yuki</h1>
    <button aria-pressed="false">Hana</button></main>
    <script>document.querySelector('button').onclick=function(){
      this.setAttribute('aria-pressed','true')
      ${bug?'':"document.querySelector('h1').textContent='Hana'"}
    }</script></html>`)
}
const plan={target:'example.html',profiles,steps:[
  {do:'shot',name:'start'},{do:'click',selector:'button'},{do:'shot',name:'pick'},
  {do:'fits',selector:'main'},{do:'text',selector:'h1',includes:'Hana'},
  {do:'attr',selector:'button',name:'aria-pressed',value:'true'},{do:'frames',count:4}
]}
async function test(){
  await assert.rejects(run({target:'https://example.invalid',steps:plan.steps},dir('remote')),/local test/)
  build(true)
  await assert.rejects(run({...plan,profiles:[profiles[0],{...profiles[0],name:'Wide'}]},dir('dup'),{dir:tmp}),/unique/)
  const a=await run(plan,dir('before'),{dir:tmp})
  assert.equal(a.ok,false)
  assert.equal(a.fatal,undefined,a.fatal)
  assert.match(a.runs[0].errors.join(),/Expected text absent/)
  assert.match(a.runs[1].errors.join(),/horizontal overflow/)
  for(const r of a.runs){
    assert.equal(r.shots.length,3)
    for(const shot of r.shots)assert.ok(fs.statSync(dir('before/'+shot.file)).size>128)
  }
  build(false)
  const b=await run(plan,dir('after'),{dir:tmp})
  assert.ok(b.ok,JSON.stringify(b))
  for(const r of b.runs)assert.equal(r.metrics[0].intervalsMs.length,4)
  await assert.rejects(run(plan,dir('after'),{dir:tmp}),/EEXIST/)
  const compare={...plan,steps:plan.steps.map(s=>s.do==='shot'?{...s,maxDiff:0,tolerance:0}:s)}
  const c=await run(compare,dir('steady'),{dir:tmp,baseline:dir('after')})
  assert.ok(c.ok,JSON.stringify(c))
  const d=await run(compare,dir('different'),{dir:tmp,baseline:dir('before')})
  assert.equal(d.ok,false)
  for(const r of d.runs){
    assert.ok(r.shots[1].fraction>0)
    assert.ok(fs.existsSync(dir('different/'+r.shots[1].diff)))
  }
  const e=await run({target:plan.target,profiles:[profiles[1]]},dir('tap'),{dir:tmp,
    exercise:async({act,page})=>{
      await act({do:'tap',selector:'button'})
      await act({do:'text',selector:'h1',includes:'Hana'})
      await act({do:'burst',selector:'main',count:2,name:'board'})
      await page.evaluate(()=>console.error('intentional <failure>'))
    }})
  assert.equal(e.ok,false)
  assert.equal(e.runs[0].shots.length,2)
  assert.match(fs.readFileSync(dir('tap/index.html'),'utf8'),/intentional &lt;failure&gt;/)
  assert.equal(JSON.parse(fs.readFileSync(dir('tap/report.json'),'utf8')).ok,false)
  const f=await run({target:plan.target,profiles},dir('limits'),{dir:tmp,
    exercise:async({page,act,profile,item,shot})=>{
      if(!profile.touch){
        item.metrics.push({kind:'Pose',summary:'<limit> 15°',ok:false})
        await shot('hand',{caption:'Góc <ngang>'})
      }else{
        await page.locator('main').evaluate(el=>{el.style.height='850px'})
        await act({do:'fits',selector:'main',vertical:true})
      }
    }})
  assert.equal(f.ok,false)
  assert.match(f.runs[0].errors.join(),/Failed metric/)
  assert.match(f.runs[1].errors.join(),/vertical overflow/)
  const html=fs.readFileSync(dir('limits/index.html'),'utf8')
  assert.ok(html.includes('&lt;limit&gt; 15°') && html.includes('Góc &lt;ngang&gt;'))
  console.log('QA screenshots, DOM errors, overflow, pixel diff, touch, console, HTML report OK')
  fs.rmSync(tmp,{recursive:true})
}
test().catch(error=>{console.error(error,'Evidence:',tmp);process.exitCode=1})
