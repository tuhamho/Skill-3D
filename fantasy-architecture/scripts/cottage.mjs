// Hộp trục song song trong không gian nhà. Sàn ở y=0, mặt tiền ở z=0.
function box(id, x0, y0, z0, x1, y1, z1) {
  return { id, min: { x: x0, y: y0, z: z0 }, max: { x: x1, y: y1, z: z1 } };
}
function overlaps(a, b) {
  return ['x','y','z'].every(k => a.min[k] < b.max[k] && a.max[k] > b.min[k]);
}

// Cánh trượt sang phải vào hốc tường. open là phần hành trình đã đi được.
export function cottage({
  width = 6, depth = 5, height = 3, wall = 0.2,
  door = 1.4, lintel = 2.3, rise = 1.8, eave = 0.35,
  open = 0, furniture = []
} = {}) {
  if (![width, depth, height, wall, door, lintel, rise].every(n => Number.isFinite(n) && n > 0)
    || !Number.isFinite(eave) || eave < 0) throw new RangeError('Kích thước không hợp lệ');
  if (depth <= 2*wall || lintel >= height || width < 3*door + 2*wall)
    throw new RangeError('Thiếu chỗ cho tường, đà ngang hoặc hốc cửa');
  if (!Number.isFinite(open) || open < 0 || open > 1) throw new RangeError('open ngoài [0,1]');
  const w = width / 2, d = door / 2;
  const floor = box('floor', -w, -wall, 0, w, 0, depth);
  const walls = [
    box('left', -w, 0, wall, -w+wall, height, depth-wall),
    box('right', w-wall, 0, wall, w, height, depth-wall),
    box('back', -w, 0, depth-wall, w, height, depth),
    box('frontL', -w, 0, 0, -d, height, wall),
    box('frontR', d, 0, 0, w, height, wall),
    box('lintel', -d, lintel, 0, d, height, wall)
  ];
  const gap = door * open;
  // Chỉ xuất phần cánh lộ ra, tránh hai bề mặt trùng nhau trong hốc.
  const panel = open === 1 ? null : box('panel', -d+gap, 0, wall*0.3, d, lintel, wall*0.7);
  const aisle = box('aisle', -d, 0, wall, d, lintel, depth-wall);
  const solids = panel ? [...walls, panel] : [...walls];
  const items = [], names = new Set(['floor', 'aisle', 'panel', ...walls.map(v => v.id)]);
  for (const { id, x, z, w: sx, h, d: sz } of furniture) {
    if (typeof id !== 'string' || !id.trim() || names.has(id)) throw new TypeError('Trùng hoặc thiếu id');
    if (![x,z,sx,h,sz].every(Number.isFinite) || Math.min(sx,h,sz) <= 0)
      throw new RangeError('Sai kích thước đồ đạc');
    const item = box(id, x-sx/2, 0, z-sz/2, x+sx/2, h, z+sz/2);
    if (item.min.x < -w+wall || item.max.x > w-wall || item.min.z < wall ||
        item.max.z > depth-wall || h > height || overlaps(item, aisle) ||
        items.some(v => overlaps(item, v))) throw new RangeError('Vướng lối hoặc chồng lấn: ' + id);
    items.push(item);
    names.add(id);
  }
  const pitch = Math.atan2(rise, w);
  const roof = [-1, 1].map(side => ({
    center: { x: side*(w+eave)/2, y: height+rise-(w+eave)*rise/(2*w), z: depth/2 },
    size: { x: (w+eave)/Math.cos(pitch), y: wall/2, z: depth+2*eave },
    rotationZ: -side*pitch
  }));
  return { floor, walls, panel, gap, aisle, items, roof, solids: [...solids, ...items] };
}

// Trả các vật cản cắt chiều cao cơ thể, bỏ sàn và hai mái trang trí.
export function obstacles(plan, feet, stature) {
  if (!Number.isFinite(feet) || !Number.isFinite(stature) || stature <= 0)
    throw new RangeError('Sai độ cao nhân vật');
  return plan.solids.filter(v => v.max.y > feet && v.min.y < feet + stature);
}
