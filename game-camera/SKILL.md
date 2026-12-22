---
name: game-camera
description: "Dùng khi điều khiển camera game 3D góc nhìn thứ nhất hoặc thứ ba, đổi vai, tránh tường, thu gần trong phòng hẹp hay chuyển từ cảnh hội thoại về điều khiển. Hữu ích khi camera xuyên mái, giật ở cửa hoặc quay vòng dài khi chuyển cảnh."
---

# Camera đi từ ngoài sân vào phòng

Thử một tuyến có góc khuất, xà thấp và bức tường ngay sau lưng. Đặt điểm mắt theo tư thế sau khi cập nhật chuyển động nhân vật. Nếu xương đầu lắc quá mạnh, lấy cao độ từ tư thế và lọc phần nhấp nhô, giữ phản hồi chuột trực tiếp. Chỉ một bộ điều khiển ghi tư thế camera cuối khung.

## Từ điểm mắt đến khung hình

[camera.mjs](scripts/camera.mjs) dùng mét, giây, radian và Y hướng lên. Góc ngang 0 nhìn về −Z, quay dương nhìn dần sang +X. Góc dọc dương nhìn lên. Ví dụ chạy từ thư mục skill.

```js
import { cameraPose, transition } from './scripts/camera.mjs'

const wall = { min: { x: -3, y: 0, z: 2 }, max: { x: 3, y: 3, z: 2.1 } }
const eye = { x: 0, y: 1.65, z: 0 }
const outside = cameraPose({ eye, mode: 'third', walls: [wall], shoulder: 0 })
const entering = cameraPose({ eye, mode: 'first', previous: outside,
  walls: [wall], shoulder: 0, dt: 1/60 })
const shot = transition({ eye, yaw: 3, pitch: 0 },
  { eye: { ...eye, x: 1 }, yaw: -3, pitch: 0.2 }, 0.5)
console.log(outside.position.z, entering.distance, shot.yaw) // 1.82, ... , gần π
```

Gán `position` và hướng camera tới `lookAt` trong cùng hệ thế giới. Với camera có cha, đổi về hệ cục bộ theo API trước khi gán. `shoulder` dương lệch phải, âm lệch trái. Tia ngắm ở vai khác tia từ nòng vũ khí, nên kiểm tra cả đường từ nòng đến điểm ngắm để tránh bắn xuyên vật che.

**Ở ngoài sân.** Gọi `cameraPose` mỗi khung với `previous` là kết quả lần trước. `halfLife` là số giây để giảm một nửa sai lệch. Khi đổi sang `first`, camera tiến về mắt. Ẩn riêng phần đầu hoặc tóc khi `distance` nhỏ để tránh nhìn vào mặt trong mô hình. Khi hồi sinh hay cắt cảnh, bỏ `previous` để đặt ngay tư thế mới.

**Qua cửa.** `clipBoom` quét đoạn từ mắt tới vị trí mong muốn qua các hộp `{min,max}` đã nới theo `margin`. Lấy cả tường, xà và cánh cửa đang di chuyển, loại thân người chơi. Với mặt phẳng gần cách mắt `n`, nửa chiều cao là `h = n × tan(FOV_dọc / 2)` và nửa rộng là `w = h × aspect`. Có thể bắt đầu với biên bảo thủ `hypot(n,h,w)`. Camera thu ngay khi vướng, lùi ra từ từ. Làm mượt vị trí lần nữa sau kiểm tra có thể đẩy máy trở lại tường. Nếu `inside` bật, điểm mắt đang trong hộp nới rộng, cần sửa điểm neo hoặc kiểm tra hình va chạm chính xác hơn.

**Đổi cảnh.** Dùng `transition(a,b,t)` với tiến độ từ 0 đến 1 để nội suy mắt và góc theo cung ngắn rồi truyền kết quả vào `cameraPose`. Ghi lại góc cuối trước khi trả quyền điều khiển chuột. Hàm chỉ nội suy, nên kiểm tra riêng đường di chuyển của mắt qua cảnh. Nếu đoạn nối xuyên tường, thêm điểm trung gian hoặc cắt cảnh.

## Thử gây lỗi

Đảo thứ tự hai tường gần xa, quay tại góc vuông, áp lưng vào cửa rồi mở cửa. Camera phải dừng ở vật gần nhất và không bật ra ngay khi hết vướng. So quãng lùi sau cùng một giây ở 30 và 120 hình/giây. Đổi góc ngang từ 179° sang −179°, kiểm tra không quay gần trọn vòng. Với tường xiên hoặc khe hẹp, thay phép thử hộp bằng quét khối trong hệ vật lý của game để giảm co camera quá mức.
