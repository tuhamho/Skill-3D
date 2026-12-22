// Không phụ thuộc engine. Góc radian, yaw=0 nhìn về -Z, yaw dương quay sang +X.
const axes = ['x','y','z'];
function vec(v) {
  if (!v || !axes.every(k => Number.isFinite(v[k]))) throw new TypeError('Sai tọa độ camera');
}
function interpolate(a,b,t) {
  return { x:a.x+(b.x-a.x)*t, y:a.y+(b.y-a.y)*t, z:a.z+(b.z-a.z)*t };
}

// Cắt đoạn từ mắt đến camera theo hộp đã nới. Không bỏ qua điểm đầu bị kẹt.
export function clipBoom(eye, desired, walls, margin = 0.18) {
  vec(eye);
  vec(desired);
  if (!Number.isFinite(margin) || margin < 0) throw new RangeError('Biên camera âm hoặc không hữu hạn');
  let fraction = 1, inside = false;
  for (const {min,max} of walls) {
    vec(min);
    vec(max);
    if (axes.some(k => min[k] >= max[k])) throw new RangeError('Hộp rỗng hoặc đảo chiều');
    let near = -Infinity, far = Infinity;
    for (const k of axes) {
      const lo = min[k]-margin, hi = max[k]+margin, d = desired[k]-eye[k];
      if (d === 0) {
        if (eye[k] <= lo || eye[k] >= hi) { far = -Infinity; break; }
      } else {
        const a = (lo-eye[k])/d, b = (hi-eye[k])/d;
        near = Math.max(near, Math.min(a,b));
        far = Math.min(far, Math.max(a,b));
      }
    }
    if (near >= far || far <= 0 || near > 1) continue;
    if (near < 0) inside = true;
    fraction = Math.min(fraction, Math.max(0,near));
  }
  return { position:interpolate(eye,desired,fraction), fraction, inside };
}

// Truyền kết quả khung trước vào previous. Bỏ previous khi cắt cảnh hoặc hồi sinh.
export function cameraPose({ eye, yaw = 0, pitch = 0, mode = 'third', distance = 4,
  shoulder = 0.45, walls = [], margin = 0.18, previous, dt = 1/60, halfLife = 0.12 }) {
  vec(eye);
  if (!['first','third'].includes(mode)) throw new RangeError('Chọn first hoặc third');
  if (![yaw,pitch,distance,shoulder,dt,halfLife].every(Number.isFinite) ||
      dt < 0 || distance <= 0 || halfLife <= 0) throw new RangeError('Sai góc, thời gian hoặc khoảng cách');
  pitch = Math.max(-1.54, Math.min(1.54,pitch));
  const c = Math.cos(yaw), s = Math.sin(yaw), cp = Math.cos(pitch);
  const forward = { x:s*cp, y:Math.sin(pitch), z:-c*cp };
  const offset = { x:shoulder*c-distance*forward.x, y:-distance*forward.y,
    z:shoulder*s-distance*forward.z };
  const length = Math.hypot(offset.x, offset.y, offset.z);
  const wanted = mode === 'first' ? 0 : 1;
  let blend = wanted, limit = 1;
  if (previous != null) {
    if (![previous.blend,previous.limit].every(n => Number.isFinite(n) && n >= 0 && n <= 1))
      throw new RangeError('Trạng thái trước không hợp lệ');
    const alpha = 1 - 2**(-dt/halfLife);
    blend = previous.blend+(wanted-previous.blend)*alpha;
    if (Math.abs(blend-wanted)*length < 0.001) blend = wanted;
    limit = previous.limit+(1-previous.limit)*alpha;
  }
  const target = { x:eye.x+offset.x, y:eye.y+offset.y, z:eye.z+offset.z };
  const hit = clipBoom(eye,target,walls,margin);
  limit = Math.min(limit,hit.fraction);
  const amount = Math.min(blend,limit);
  const position = interpolate(eye,target,amount);
  const lookAt = { x:position.x+forward.x, y:position.y+forward.y, z:position.z+forward.z };
  return { position, lookAt, blend, limit, inside:hit.inside,
    obstructed:hit.fraction < blend, distance:length*amount };
}

// Nội suy một cú máy ngắn. Góc yaw đi theo cung ngắn qua biên ±π.
export function transition(a,b,t) {
  vec(a.eye);
  vec(b.eye);
  if (![t,a.yaw,a.pitch,b.yaw,b.pitch].every(Number.isFinite)) throw new TypeError('Sai góc hoặc tiến độ');
  const x = Math.min(1,Math.max(0,t)), f = x*x*(3-2*x);
  const diff = b.yaw-a.yaw;
  return { eye:interpolate(a.eye,b.eye,f), yaw:a.yaw+f*Math.atan2(Math.sin(diff),Math.cos(diff)),
    pitch:a.pitch+(b.pitch-a.pitch)*f };
}
