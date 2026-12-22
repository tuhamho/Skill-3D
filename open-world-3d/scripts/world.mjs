// Mét, Y hướng lên. Mỗi vùng có khóa ổn định "x,z", kể cả ở tọa độ âm.
function point(p) {
  if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.z))
    throw new TypeError('Cần tọa độ x, z hữu hạn');
}
function positive(n) {
  if (!(Number.isFinite(n) && n > 0)) throw new RangeError('Kích thước phải dương');
}

// Lên lịch theo khoảng cách. Chỉ giữ vùng đã tải trong vành đệm.
export function planCells(p, loaded = [], { size = 32, radius = 1, buffer = 1 } = {}) {
  point(p);
  positive(size);
  if (![radius, buffer].every(n => Number.isInteger(n) && n >= 0) || radius > 128)
    throw new RangeError('Bán kính nguyên 0..128, đệm nguyên không âm');
  const cx = Math.floor(p.x / size), cz = Math.floor(p.z / size);
  if (![cx, cz].every(n => Number.isSafeInteger(n) && Math.abs(n) < Number.MAX_SAFE_INTEGER - radius))
    throw new RangeError('Cần đổi gốc tọa độ');
  const old = new Set(loaded), load = [], unload = [];
  for (const key of old) {
    if (typeof key !== 'string' || !/^-?\d+,-?\d+$/.test(key)) throw new TypeError('Sai khóa vùng');
    const [x, z] = key.split(',').map(Number);
    if (![x,z].every(Number.isSafeInteger) || key !== x + ',' + z) throw new TypeError('Sai khóa vùng');
    if (Math.max(Math.abs(x - cx), Math.abs(z - cz)) > radius + buffer) unload.push(key);
  }
  for (let i = -radius; i <= radius; i++) {
    for (let j = -radius; j <= radius; j++) {
      const key = (cx + i) + ',' + (cz + j);
      if (!old.has(key)) load.push({ key, d2: i*i + j*j });
    }
  }
  load.sort((a, b) => a.d2 - b.d2);
  return { center: cx + ',' + cz, load: load.map(v => v.key), unload };
}

// Quét hộp vuông theo cả hai trục cùng lúc, rồi trượt dọc mặt chạm.
export function moveXZ(start, delta, half, walls) {
  point(start);
  point(delta);
  positive(half);
  const boxes = walls.map(({ min, max }) => {
    point(min);
    point(max);
    if (min.x >= max.x || min.z >= max.z) throw new RangeError('Hộp rỗng hoặc đảo chiều');
    const b = { x: [min.x - half, max.x + half], z: [min.z - half, max.z + half] };
    if (['x','z'].every(k => start[k] > b[k][0] && start[k] < b[k][1]))
      throw new RangeError('Điểm xuất phát nằm trong vật cản');
    return b;
  });
  const p = { x: start.x, z: start.z }, d = { x: delta.x, z: delta.z };
  const blocked = [];
  for (let pass = 0; pass < 2; pass++) {
    let t = 1;
    const stops = new Map();
    for (const box of boxes) {
      let enter = -Infinity, exit = Infinity;
      const faces = [];
      for (const k of ['x', 'z']) {
        const [lo, hi] = box[k];
        if (d[k] === 0) {
          if (p[k] <= lo || p[k] >= hi) { exit = -Infinity; break; }
          continue;
        }
        const near = d[k] > 0 ? lo : hi, far = d[k] > 0 ? hi : lo;
        const a = (near - p[k]) / d[k];
        exit = Math.min(exit, (far - p[k]) / d[k]);
        if (a > enter) { enter = a; faces.length = 0; }
        if (a === enter) faces.push([k, near]);
      }
      if (enter < 0 || enter >= exit || enter > t) continue;
      if (enter < t) { t = enter; stops.clear(); }
      for (const [k, near] of faces) stops.set(k, near);
    }
    for (const k of ['x','z']) {
      if (stops.has(k)) {
        p[k] = stops.get(k);
        d[k] = 0;
        blocked.push(k);
      } else {
        p[k] += d[k] * t;
        d[k] *= 1 - t;
      }
    }
    if (!stops.size || (!d.x && !d.z)) break;
  }
  return { ...p, blocked };
}

// Nhận mốc trên đoạn đường đi thẳng, kể cả lúc chạy qua giữa hai khung hình.
export function discover(from, to, landmarks, seen = []) {
  point(from);
  point(to);
  const ids = new Set(seen), fresh = [];
  const dx = to.x - from.x, dz = to.z - from.z;
  for (const m of landmarks) {
    point(m);
    positive(m.radius);
    if (typeof m.id !== 'string' || !m.id.trim()) throw new TypeError('Mốc thiếu id');
    if (ids.has(m.id)) continue;
    const t = Math.max(0, Math.min(1, ((m.x-from.x)*dx + (m.z-from.z)*dz) / (dx*dx + dz*dz || 1)));
    if (Math.hypot(m.x-from.x-t*dx, m.z-from.z-t*dz) <= m.radius) {
      ids.add(m.id);
      fresh.push(m.id);
    }
  }
  return { fresh, seen: [...ids] };
}
