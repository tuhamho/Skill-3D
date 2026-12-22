// Mỗi ô sinh một ứng viên cố định. So ưu tiên với các ô kề, kể cả ngoài biên vùng.
function hash(ix, iz, seed, lane) {
  let h = Math.imul(ix, 0x1f123bb5) ^ Math.imul(iz, 0x5f356495) ^ seed ^ Math.imul(lane, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function finite(...values) {
  if (!values.every(Number.isFinite)) throw new TypeError('Cần các số hữu hạn');
}

// Xét miền [x,x+width) × [z,z+depth). terrain phải ổn định theo tọa độ thế giới.
export function scatter({ x, z, width, depth, spacing = 2, seed = 1, density = 1,
  kind = 'tree', terrain = () => 0 }) {
  finite(x,z,width,depth,spacing,density);
  if (Math.min(width,depth,spacing) <= 0 || density < 0 || density > 1 ||
      !Number.isInteger(seed) || seed < 0 || seed > 0xffffffff ||
      !['tree','flower','grass'].includes(kind) || typeof terrain !== 'function')
    throw new RangeError('Kiểm tra vùng, seed, loại cây và mật độ');
  const i0 = Math.floor(x/spacing), i1 = Math.ceil((x+width)/spacing);
  const j0 = Math.floor(z/spacing), j1 = Math.ceil((z+depth)/spacing);
  if (![i0,i1,j0,j1].every(n => Math.abs(n) < 2147483647) || (i1-i0)*(j1-j0) > 250000)
    throw new RangeError('Hãy chia vùng nhỏ hơn hoặc dịch gốc');
  const rand = (i,j,k) => hash(i,j,seed,k);
  const pos = (i,j) => [(i+rand(i,j,0))*spacing,(j+rand(i,j,1))*spacing];
  const plants = [];
  for (let i=i0; i<i1; i++) {
    cell: for (let j=j0; j<j1; j++) {
      const [px,pz] = pos(i,j);
      if (px < x || px >= x+width || pz < z || pz >= z+depth || rand(i,j,2) >= density) continue;
      const rank = rand(i,j,3);
      for (let a=i-1; a<=i+1; a++) for (let b=j-1; b<=j+1; b++) {
        if ((a === i && b === j) || rand(a,b,2) >= density) continue;
        const other = rand(a,b,3);
        if (other > rank || (other === rank && (a > i || (a === i && b > j)))) continue;
        const [qx,qz] = pos(a,b);
        if (Math.hypot(px-qx,pz-qz) < spacing) continue cell;
      }
      const y = terrain(px,pz,kind);
      if (y === null) continue;
      finite(y);
      plants.push({ id: kind+'/'+i+'/'+j, kind, x:px, y, z:pz, scale:0.8+rand(i,j,4)*0.4,
        yaw:rand(i,j,5)*Math.PI*2, phase:rand(i,j,6)*Math.PI*2 });
    }
  }
  return plants;
}

// Lấy mẫu cùng pha theo vị trí gốc. weight=0 ở gốc, 1 ở ngọn.
export function wind(x,z,seconds,weight,phase = 0,strength = 0.12) {
  finite(x,z,seconds,weight,phase,strength);
  if (weight < 0 || weight > 1 || strength < 0) throw new RangeError('Sai độ uốn');
  const a = weight*weight*strength;
  const gust = x*0.32 + z*0.17 - seconds*1.6;
  return { x:a*(0.7*Math.sin(gust)+0.3*Math.sin(phase+seconds*4)), z:a*0.3*Math.cos(gust) };
}

// Hai sóng giao nhau, pháp tuyến và độ cao dùng chung đạo hàm.
export function water(x,z,seconds,level = 0,amplitude = 0.08) {
  finite(x,z,seconds,level,amplitude);
  if (amplitude < 0) throw new RangeError('Biên độ âm');
  const a = 1.3*x + 0.5*z - 1.8*seconds, b = 0.4*x - 1.7*z - 2.1*seconds;
  const u = amplitude*0.65, v = amplitude*0.35;
  const dx = 1.3*u*Math.cos(a)+0.4*v*Math.cos(b);
  const dz = 0.5*u*Math.cos(a)-1.7*v*Math.cos(b);
  const len = Math.hypot(dx,1,dz);
  return { y:level+u*Math.sin(a)+v*Math.sin(b), normal:{ x:-dx/len, y:1/len, z:-dz/len } };
}
