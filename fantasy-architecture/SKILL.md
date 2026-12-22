---
name: fantasy-architecture
description: "Dùng khi dựng nhà giả tưởng có thể đi vào trong game 3D, từ tỷ lệ mái và mặt tiền đến cửa hoạt động, bố trí nội thất và kiểm tra lối đi. Phù hợp cả khi sửa nhà đẹp bên ngoài nhưng kẹt nhân vật ở cửa."
---

# Dựng nhà từ ngưỡng cửa

Đặt thử một nhân vật mang đầy trang bị vào khung cửa. Đo chiều cao lúc đứng, bề ngang khi quay và khoảng trống cần cho camera. Lấy mặt sàn hoàn thiện làm mốc Y bằng 0. Từ ngưỡng cửa, dựng lối tới vật cần tương tác rồi mới chia tường và đặt đồ.

## Một hiệu thuốc ven đường

Dùng mái dốc, diềm mái sà thấp và ô cửa phát sáng để nhận ra cửa hiệu từ xa. Ở cự ly gần, cho thấy chức năng qua giàn phơi, bàn cân và hộc đựng thảo mộc. Đặt bàn ở một bên để người bước vào thấy cả chủ quán lẫn đường ra. Nếu làm nhiều nhà, giữ cùng nhịp cột và cao độ sàn, đổi hướng mái, khoảng hiên và công năng.

[cottage.mjs](scripts/cottage.mjs) dựng dữ liệu cho nhà một gian, đơn vị mét, tâm cửa ở gốc, đi vào theo +Z. Chạy ví dụ từ thư mục skill.

```js
import { cottage, obstacles } from './scripts/cottage.mjs'

const furniture = [
  { id: 'ban-can', x: -1.7, z: 2, w: 1.3, h: 0.9, d: 0.8 },
  { id: 'tu-thuoc', x: 2.3, z: 3, w: 0.6, h: 2, d: 2.4 }
]
const shop = cottage({ width: 6, door: 1.4, open: 0.75, furniture })
const blockers = obstacles(shop, 0, 1.8)
console.log(shop.gap, blockers.map(b => b.id))
```

- Dựng hộp từ `floor`, `walls`, `items` và `panel` khi có. Tâm là trung bình hai góc `min` và `max`, kích thước là hiệu hai góc. `solids` đã gộp tường, đồ và phần cửa đang lộ. Tránh vẽ lặp. Với mái dùng `center`, `size` và `rotationZ` theo radian. Bổ sung tam giác bịt đầu hồi, xà và ngói theo phong cách dự án.
- Đồ dùng khai báo theo tâm XZ và kích thước rộng, cao, sâu. Hàm từ chối đồ xuyên tường, chồng nhau hoặc chắn dải `aisle`. Dải này được chừa suốt chiều sâu. Nếu cần lối gấp khúc, thay kiểm tra dải bằng phép tìm đường sau khi nới hộp theo bán kính người.
- Cửa trượt vào hốc bên phải. `open` là phần hành trình thực từ 0 đến 1. Khoảng trống chạy từ `-door/2` đến `-door/2 + gap`, nên tâm lối thông dịch sang trái khi mới mở. Với cửa 1,4 m mở 75%, khe rộng 1,05 m. Người rộng 0,7 m đi lọt nếu tâm X nằm từ −0,35 đến 0 m, nên chừa thêm dung sai. Khi đóng, thử hộp cánh sắp tới với người đứng ở ngưỡng và dừng nếu vướng. Cửa bản lề cần kiểm tra cả cung quét.
- `obstacles` lọc theo chân và chiều cao, có xét đà ngang. Dùng mặt sàn riêng để đỡ chân. Nếu nhà xoay, đổi người và hướng bước sang hệ cục bộ trước khi thử. Bao cả nhà bằng một hộp sẽ bịt luôn cửa.

**Nghiệm thu tại chỗ.** Đi vào, quay lưng mở tủ rồi đi ra khi cửa mở hết, hé và đóng. Thử người cao hơn đà, kiểm tra camera qua mái và tia tương tác qua quầy. So đường chân tường ngoài và trong để tìm khe sáng, kiểm tra mặt trong khi bật loại mặt sau. Mô-đun chỉ tính khối và khoảng trống, chưa tạo lưới trang trí hay điều khiển cửa theo thời gian.
