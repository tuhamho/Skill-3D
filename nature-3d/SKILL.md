---
name: nature-3d
description: "Dùng khi phủ cây, hoa và cỏ lên địa hình game 3D, tạo gió uốn tán hoặc mặt nước có sóng. Hỗ trợ giữ vị trí cây ổn định khi tải từng vùng, chừa đường đi và sửa đường nối ở bờ nước."
---

# Từ bờ suối đến tán cây

Vẽ đường người chơi đi và mặt nước trước. Chọn vài thân cây lớn tạo khung nhìn, đặt cụm hoa ở nơi đổi hướng, để cỏ nối các khoảng trống. Nhìn từ độ cao mắt nhân vật để tìm vùng che lối. Cỏ sát bờ có thể dày hơn nhưng nên chừa một đoạn trống để người chơi đọc được độ dốc khi xuống nước.

## Ba lớp thực vật trên cùng một mảnh đất

[meadow.mjs](scripts/meadow.mjs) trả dữ liệu thuần, dùng mét, Y hướng lên và thời gian tính bằng giây. Ví dụ ESM từ thư mục skill dùng hàm địa hình thay cho lưới có sẵn.

```js
import { scatter, wind, water } from './scripts/meadow.mjs'

const patch = { x: -12, z: -8, width: 24, depth: 16 }
const terrain = (x,z) => {
  const y = 0.3 + 0.08*z + Math.sin(x)*0.1
  return Math.abs(x) < 1.2 || y < 0.12 ? null : y
}
const plants = [['tree',4,7], ['flower',0.8,8], ['grass',0.35,9]]
  .flatMap(([kind,spacing,seed]) => scatter({ ...patch, kind, spacing, seed, terrain }))
const p = plants[0]
console.log(p.kind, wind(p.x,p.z,2,1,p.phase), water(0,-5,2))
```

`scatter` xét miền gồm cạnh nhỏ và loại cạnh lớn. Giữ cùng `spacing`, `seed` nguyên 32 bit không dấu, `density` và hàm lấy độ cao khi chia nhỏ vùng. Mỗi ô sinh một ứng viên, ứng viên ưu tiên thấp nhường chỗ cho hàng xóm gần hơn `spacing` kể cả bên kia biên. `density` từ 0 đến 1 là xác suất tham gia trước khi loại bớt. Đặt `terrain` trả `null` trên đường, dưới nước hoặc nơi pháp tuyến quá nghiêng. Việc lọc này diễn ra sau so khoảng cách nên có thể để lại khoảng thưa ven đường.

Khoảng cách chỉ áp dụng trong từng lớp. Muốn tránh hoa mọc xuyên thân, lấy cả cây trong vành ngoài vùng rồi loại hoa theo khoảng cách đến gốc. Khi cây bị chặt, lưu `id` kèm tên lớp và phiên bản bố trí. Mỗi lần gọi xét tối đa 250.000 ô. Gom cây cùng lưới và vật liệu theo vùng để vẽ nhiều bản sao, dùng `yaw` theo radian và `scale` đồng đều. Giảm chi tiết ở xa bằng tập con ID ổn định.

## Những gì chuyển động

**Gió.** Đưa tọa độ gốc và `phase` của từng cây vào `wind`. Nhân vật đi qua không làm pha thay đổi. Dùng trọng số 0 ở chân, tăng đến 1 ở đầu lá, cộng độ lệch XZ vào vị trí nghỉ mỗi khung. Cộng dồn vào đỉnh đã biến dạng sẽ làm cây trôi. Với cỏ dày, chuyển cùng phép tính sang shader đỉnh, kể cả lượt vẽ bóng. Nới hộp bao theo biên độ gió.

**Nước.** `water(x,z,seconds,level,amplitude)` cho độ cao và pháp tuyến đơn vị từ hai sóng. Lấy mẫu tại XZ thế giới cho cả hai mép lưới và vật nổi. Đặt lưới đủ dày để thấy đỉnh sóng, thử độ phản xạ ở góc nhìn sát mặt nước. Đây là chuyển động bề mặt, chưa mô phỏng dòng chảy hay lực nổi.

**Đối chiếu.** So ID và vị trí khi dựng cả vùng với khi dựng hai nửa theo thứ tự ngược. Dừng đồng hồ để kiểm tra chân cỏ, mép nước và bóng. Cho thời gian chạy lại ở hai tốc độ khung hình, so cùng một giây. Đo riêng số lần vẽ và chi phí lớp lá trong suốt khi nhìn xuyên rừng.
