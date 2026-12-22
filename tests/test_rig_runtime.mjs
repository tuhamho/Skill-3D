import {test} from "node:test";
import assert from "node:assert/strict";
import {secondary,cloth} from "../character-physics/scripts/secondary.mjs";
import {wardrobe,applyPlan} from "../character-creator/scripts/preset.mjs";

const strand={points:[[0,.3,0],[0,.2,0],[0,.1,0],[0,0,0]]};
test("tóc ở 30, 60, 120 Hz có cùng quỹ đạo khi gió đều",()=>{
  function run(fps) {
    const sim=secondary(strand);
    let state;
    for(let i=0;i<fps;i++) state=sim.advance(1/fps,undefined,undefined,[4,0,0]);
    assert.ok(state.stretch<.01);
    assert.ok(state.points.at(-1)[0]>.01);
    return state.points;
  }
  assert.deepEqual(run(30),run(120));
  assert.deepEqual(run(60),run(120));
});
test("mặt dây chuyền nằm đúng tâm cầu hoặc trên trục capsule",()=>{
  for (const shape of [{a:[0,0,0],r:.04},{a:[0,-.1,0],b:[0,.1,0],r:.04}]) {
    const sim=secondary({points:[[0,.2,0],[0,0,0]],colliders:[shape],gravity:[0,0,0]});
    const s=sim.advance(1/60);
    assert.ok(s.contacts>0 && s.penetration<1e-8 && s.stretch<.01);
    assert.deepEqual(s.points[0],[0,.2,0]);
  }
});
test("vạt áo có neo động, gió và va chạm với chân",()=>{
  const patch=cloth(5,6,.05,[-.1,.25,0]);
  const leg={a:[0,-.2,-.03],b:[0,.12,-.03],r:.045};
  const sim=secondary({...patch,colliders:[leg],iterations:14});
  let contacts=0;
  for(let i=0;i<60;i++) {
    const dx=.015*Math.sin(i/10);
    const anchors=patch.pins.map(j=>[patch.points[j][0]+dx,.25,0]);
    const s=sim.advance(1/60,anchors,[{...leg,b:[dx,.12,-.03]}],[0,0,-.8]);
    contacts+=s.contacts;
    assert.deepEqual(s.points.slice(0,5),anchors);
    assert.ok(s.penetration<1e-7 && s.stretch<.15);
  }
  assert.ok(contacts>0);
});
test("giới hạn nợ khung hình và xóa vận tốc khi dịch chuyển",()=>{
  const sim=secondary({...strand,maxSteps:4});
  assert.equal(sim.advance(.002).steps,0);
  const limited=sim.advance(.05);
  assert.ok(limited.steps===4 && limited.dropped>0);
  const reset=sim.advance(.016,[[3,.3,0]]);
  assert.ok(reset.reset && reset.steps===0 && reset.points.every(p=>p[0]===3));
  reset.points[0][0]=0;
  assert.equal(sim.advance(.016).points[0][0],3);
  assert.ok(sim.advance(1).reset);
});
test("từ chối cấu hình vật lý và đầu vào hỏng",()=>{
  assert.throws(()=>secondary({...strand,pins:[7]}),/chỉ số/);
  assert.throws(()=>secondary({...strand,links:[[0,0]]}),/trùng/);
  assert.throws(()=>cloth(1,5,.1),/kích thước/);
  const s=secondary(strand);
  assert.throws(()=>s.advance(-1),/dt/);
  assert.throws(()=>s.advance(.01,[[NaN,0,0]]),/tọa độ/);
  assert.throws(()=>s.advance(.01,[]),/số neo/);
  assert.throws(()=>secondary({...strand,colliders:[{a:[0,0,0],r:-1}]}),/bán kính/);
});

const catalog={id:"base1",slots:["hair","hat","coat","pin"],required:["hair"],
  items:[
    {id:"braid",slot:"hair",node:"Braid",blocks:["hood"]},
    {id:"short",slot:"hair",node:"Short"},
    {id:"hood",slot:"hat",node:"Hood",hides:["Neck"]},
    {id:"cape",slot:"coat",node:"Cape",hides:["Neck","Back"]},
    {id:"rose",slot:"pin",node:"Rose",requires:["cape"]}],
  aliases:{bob:"short"},colors:{cloth:"#0044aa"},morphs:{cheek:[0,1,.3]}};
const closet=wardrobe(catalog);
const base={v:1,catalog:"base1",wear:{hair:"bob",coat:"cape",hat:"hood"}};

test("nâng preset, lưu ổn định, bỏ lớp chồng vẫn che cổ",()=>{
  const p=closet.read(base);
  assert.equal(p.wear.hair,"short");
  assert.equal(p.colors.cloth,"#0044AA");
  assert.equal(closet.save(closet.save(p)),closet.save(base));
  const a=closet.edit(p,{hat:null}).preset;
  assert.equal(closet.plan(a).visible.Neck,false);
  assert.equal(closet.plan(closet.edit(a,{coat:null}).preset).visible.Neck,true);
  assert.equal(base.wear.hair,"bob");
});
test("xung đột hai chiều, ưu tiên lựa chọn mới và giữ ô bắt buộc",()=>{
  assert.throws(()=>closet.edit(base,{hair:"braid"}),/Xung đột/);
  const {preset,removed}=closet.edit(base,{hair:"braid"},"replace");
  assert.deepEqual(removed,[{slot:"hat",id:"hood",by:"braid"}]);
  assert.throws(()=>closet.edit(preset,{hat:"hood"},"replace"),/Xung đột/);
  assert.throws(()=>closet.edit(base,{hair:"braid",hat:"hood"},"replace"),/Xung đột/);
  assert.throws(()=>closet.edit(base,{hair:null}),/Thiếu/);
  assert.throws(()=>closet.edit(base,{coat:null,pin:"rose"}),/cần/);
});
test("preset lạ, màu, morph, danh mục và khóa ngoài lược đồ",()=>{
  for(const q of [{v:9},{catalog:"base2"},{colors:{cloth:"red"}},{morphs:{cheek:Infinity}},
          {morphs:{cheek:-1}},{wear:{hair:"rose"}},{wear:{hair:"bob",shoe:"x"}}])
    assert.throws(()=>closet.read({...base,...q}));
  assert.throws(()=>closet.read('{"__proto__":{}}'),/lạ/);
  assert.throws(()=>wardrobe({...catalog,items:catalog.items.concat(catalog.items[0])}),/trùng/);
});
test("áp dụng, kiểm tra đủ liên kết và phục hồi sau khi setter lỗi",()=>{
  const plan=closet.plan(base), scene={cloth:"#123456",cheek:0};
  const visible={};
  for(const k of Object.keys(plan.visible)) { scene[k]=false; visible[k]=[scene,k]; }
  const bindings={visible,colors:{cloth:[scene,"cloth"]},morphs:{}};
  const old={...scene};
  assert.throws(()=>applyPlan(plan,bindings),/liên kết/);
  assert.deepEqual(scene,old);
  const broken={get value(){return 0},set value(x){if(x) throw Error("morph");}};
  bindings.morphs.cheek=[broken,"value"];
  assert.throws(()=>applyPlan(plan,bindings),/morph/);
  assert.deepEqual(scene,old);
  bindings.morphs.cheek=[scene,"cheek"];
  applyPlan(plan,bindings);
  assert.ok(scene.Short && scene.Cape && !scene.Neck && !scene.Braid);
  assert.equal(scene.cheek,.3);
  assert.equal(scene.cloth,"#0044AA");
});
