// Giờ trong ngày. Hướng tính từ tâm cảnh tới nguồn, màu RGB tuyến tính.
const clamp = x => Math.min(1, Math.max(0, x));
const smooth = x => { const t = clamp(x); return t*t*(3-2*t); };
const mix = (a,b,t) => a.map((v,i) => v + (b[i]-v)*t);
function finite(...numbers) {
  if (!numbers.every(Number.isFinite)) throw new TypeError('Cần số hữu hạn');
}

export function daylight(hour, { tilt = 0.42, sunPeak = 3, moonPeak = 0.12 } = {}) {
  finite(hour,tilt,sunPeak,moonPeak);
  if (Math.abs(tilt) >= Math.PI/2 || Math.min(sunPeak,moonPeak) < 0)
    throw new RangeError('Góc nghiêng hoặc cường độ ngoài miền');
  const t = (((hour % 24)+24)%24-6) * Math.PI/12;
  const x = Math.cos(t), y = Math.sin(t)*Math.cos(tilt), z = Math.sin(t)*Math.sin(tilt);
  const day = smooth((y+0.14)/0.34);
  const high = smooth(y/0.55);
  const sun = { direction:{x,y,z}, color:mix([1,0.36,0.13],[1,0.94,0.82],high),
    intensity:sunPeak*smooth(y/0.65) };
  const moon = { direction:{x:-x,y:-y,z:-z}, color:[0.38,0.56,1],
    intensity:moonPeak*smooth(-y/0.24) };
  const sky = { color:mix([0.18,0.25,0.52],[0.68,0.83,1],day), intensity:0.09+0.63*day };
  const shadow = sun.intensity > 0.001 ? 'sun' : moon.intensity > 0.001 ? 'moon' : null;
  return { sun, moon, sky, shadow, lamps:1-day };
}

// u,v là tọa độ trong mặt phẳng của đèn, tính từ gốc cố định.
export function shadowWindow(u,v,{ span = 32, resolution = 2048, padding = 2 } = {}) {
  finite(u,v,span,resolution,padding);
  if (!(span > 0 && padding >= 0 && Number.isSafeInteger(resolution) && resolution >= 2))
    throw new RangeError('Sai kích thước vùng bóng hoặc bản đồ bóng');
  const extent = (span+2*padding)/2;
  const texel = 2*extent/resolution;
  const cx = Math.round(u/texel)*texel, cy = Math.round(v/texel)*texel;
  return { left:cx-extent, right:cx+extent, bottom:cy-extent, top:cy+extent, texel };
}
