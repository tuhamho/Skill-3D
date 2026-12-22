/** Versioned, JSON-only character choices. No renderer dependency. */
const reject = message => { throw new Error(message); };
const record = (obj, label) => {
  if (!obj || typeof obj!=="object" || Array.isArray(obj) ||
      ![Object.prototype,null].includes(Object.getPrototypeOf(obj))) reject("Sai " + label);
  return obj;
};
function name(s) {
  if (typeof s!=="string" || !/^[a-zA-Z][a-zA-Z0-9_.-]{0,79}$/.test(s) ||
      ["constructor","prototype","__proto__"].includes(s)) reject("Sai mã "+String(s));
  return s;
}
function unique(list,label) {
  if (!Array.isArray(list) || new Set(list).size!==list.length) reject("Trùng hoặc sai "+label);
  return list.map(name);
}
function keys(obj, allowed, label) {
  for (const key of Object.keys(record(obj,label)))
    if (!allowed.includes(key)) reject(label+" lạ "+key);
}
const sorted = entries => Object.fromEntries(entries.sort(([a],[b])=>a<b?-1:a>b?1:0));

/** Compile and detach the catalog, then validate every preset before touching a scene. */
export function wardrobe(input) {
  const cat=structuredClone(record(input,"danh mục"));
  keys(cat,["id","slots","required","items","colors","morphs","aliases"],"thuộc tính");
  name(cat.id);
  const slots=unique(cat.slots,"ô"), required=unique(cat.required??[],"ô bắt buộc");
  if (!slots.length || required.some(k=>!slots.includes(k))) reject("Ô bắt buộc lạ");
  const items=new Map();
  const nodes=new Set();
  if (!Array.isArray(cat.items)) reject("Thiếu danh sách vật phẩm");
  for (const item of cat.items) {
    keys(item,["id","slot","node","blocks","requires","hides"],"vật phẩm");
    const id=name(item.id);
    if (items.has(id) || !slots.includes(item.slot)) reject("Sai ô hoặc trùng ID "+id);
    if (nodes.has(name(item.node))) reject("Trùng node "+item.node);
    nodes.add(item.node);
    for (const key of ["blocks","requires","hides"]) item[key]=unique(item[key]??[],key);
    items.set(id,item);
  }
  const body=new Set();
  for (const [id,item] of items) {
    for (const other of [...item.blocks,...item.requires])
      if (!items.has(other) || id===other) reject("Liên kết sai "+id+" / "+other);
    for (const mesh of item.hides) {
      if (nodes.has(mesh)) reject("Vùng che trùng node vật phẩm "+mesh);
      body.add(mesh);
    }
  }
  const aliases=record(cat.aliases??{},"đổi tên");
  for (const [old,id] of Object.entries(aliases))
    if (items.has(name(old)) || !items.has(id)) reject("Đổi tên lỗi "+old);
  const colors=record(cat.colors??{},"màu"), morphs=record(cat.morphs??{},"hình thể");
  const hex=v=>typeof v==="string" && /^#[0-9a-f]{6}$/i.test(v);
  for (const [key,value] of Object.entries(colors)) {
    name(key);
    if (!hex(value)) reject("Sai màu mặc định "+key);
  }
  for (const [key,range] of Object.entries(morphs)) {
    name(key);
    if (!Array.isArray(range) || range.length!==3 || !range.every(Number.isFinite)
      || range[0]>range[2] || range[2]>range[1]) reject("Sai khoảng morph "+key);
  }
  function read(raw) {
    const p=typeof raw==="string"? JSON.parse(raw):raw;
    keys(p,["v","catalog","wear","colors","morphs"],"preset");
    if (![1,2].includes(p.v) || p.catalog!==cat.id) reject("Sai phiên bản hoặc danh mục");
    keys(p.wear,slots,"ô");
    const wear={};
    for (const [slot,value] of Object.entries(p.wear)) {
      let id=name(value);
      if (p.v===1 && Object.hasOwn(aliases,id)) id=aliases[id];
      if (items.get(id)?.slot!==slot) reject("Sai vật phẩm "+slot+" / "+id);
      wear[slot]=id;
    }
    for (const k of required) if (!Object.hasOwn(wear,k)) reject("Thiếu ô "+k);
    const chosen=Object.values(wear);
    for (const id of chosen) {
      for (const other of items.get(id).blocks)
        if (chosen.includes(other)) reject("Xung đột "+id+" / "+other);
      for (const other of items.get(id).requires)
        if (!chosen.includes(other)) reject(id+" cần "+other);
    }
    const dyes=p.colors===undefined?{}:p.colors, values=p.morphs===undefined?{}:p.morphs;
    keys(dyes,Object.keys(colors),"màu");
    keys(values,Object.keys(morphs),"morph");
    const colorPairs=Object.entries(colors).map(([k,def])=>{
      const x=Object.hasOwn(dyes,k)?dyes[k]:def;
      if (!hex(x)) reject("Sai màu "+k);
      return [k,x.toUpperCase()];
    });
    const shapePairs=Object.entries(morphs).map(([k,[min,max,def]])=>{
      const x=Object.hasOwn(values,k)?values[k]:def;
      if (!Number.isFinite(x) || x<min || x>max) reject("Morph ngoài khoảng "+k);
      return [k,x];
    });
    return {v:2,catalog:cat.id,wear:sorted(Object.entries(wear)),
            colors:sorted(colorPairs),morphs:sorted(shapePairs)};
  }
  function edit(raw, changes, mode="strict") {
    const p=read(raw);
    keys(changes,slots,"ô");
    if (!["strict","replace"].includes(mode)) reject("Sai chế độ");
    const keep=new Set(), removed=[];
    for (const [slot,id] of Object.entries(changes)) {
      if (id===null) delete p.wear[slot];
      else {
        if (items.get(name(id))?.slot!==slot) reject("Sai vật phẩm "+slot);
        p.wear[slot]=id;
        keep.add(id);
      }
    }
    if (mode==="replace") {
      for (const [slot,id] of Object.entries(p.wear)) {
        if (keep.has(id) || required.includes(slot)) continue;
        const by=[...keep].find(x=>items.get(x).blocks.includes(id)||items.get(id).blocks.includes(x));
        if (by) {
          delete p.wear[slot];
          removed.push({slot,id,by});
        }
      }
    }
    return {preset:read(p),removed};
  }
  function plan(raw) {
    const preset=read(raw), selected=new Set(Object.values(preset.wear));
    const hidden=new Set([...selected].flatMap(id=>items.get(id).hides));
    const visible=[...items.values()].map(item=>[item.node,selected.has(item.id)]);
    for (const node of body) visible.push([node,!hidden.has(node)]);
    return {preset,visible:sorted(visible)};
  }
  return {read,edit,plan,save:raw=>JSON.stringify(read(raw))};
}

/**
 * Synchronous scene adapter. Bind isolated, per-character properties as [object,key].
 * Each target can be written once. Roll back a partially failed setter.
 */
export function applyPlan({preset,visible}, bindings) {
  const ops=[], seen=new Map();
  for (const [group,values] of Object.entries({visible,colors:preset.colors,morphs:preset.morphs})) {
    for (const [key,v] of Object.entries(values)) {
      const map=bindings[group];
      if (!map || !Object.hasOwn(map,key)) reject("Thiếu liên kết "+group+"."+key);
      const [object,prop]=map[key];
      if (!object || !Object.hasOwn(object,prop)) reject("Thiếu thuộc tính "+key);
      const used=seen.get(object)??new Set();
      if (used.has(String(prop))) reject("Ghi trùng "+key);
      used.add(String(prop));
      seen.set(object,used);
      ops.push([object,prop,v,object[prop]]);
    }
  }
  const written=[];
  try {
    for (const [object,prop,v,old] of ops) {
      written.push([object,prop,old]);
      object[prop]=v;
    }
  } catch (error) {
    const errors=[error];
    for (const [object,prop,old] of written.reverse()) {
      try { object[prop]=old; } catch (e) { errors.push(e); }
    }
    if (errors.length>1) throw new AggregateError(errors,"Không khôi phục được toàn bộ cảnh");
    throw error;
  }
  return preset;
}
