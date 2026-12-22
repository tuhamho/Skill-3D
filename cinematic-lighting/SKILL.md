---
name: cinematic-lighting
description: "Dùng khi bố trí ánh sáng điện ảnh cho cảnh game 3D, điều khiển chuyển ngày đêm, đèn đêm và vùng đổ bóng. Phù hợp khi chủ thể chìm vào nền, bóng rung theo camera hoặc cảnh đổi sáng đột ngột."
---

# Giữ chủ thể dễ đọc từ trưa đến đêm

Chọn một góc máy có tiền cảnh, nhân vật và nền xa. Khóa phơi sáng trong lúc cân đèn. So ảnh thu nhỏ và ảnh xám để kiểm tra mặt, bàn tay hoặc cửa cần tìm có tách khỏi nền. Để một nguồn xác định hướng bóng chính, dùng ánh trời bù vùng tối rồi thêm đèn cục bộ có lý do xuất hiện trong cảnh.

## Bốn lần nhìn cùng một cổng làng

| Giờ | Điều cần nhìn | Cách chỉnh khi sai |
| --- | --- | --- |
| 6 giờ | Hình cổng in trên trời, lối đi vẫn rõ | Tăng ánh trời ở vùng tối nếu cột mất chi tiết |
| 12 giờ | Bóng tiếp xúc ở chân, mái không cháy trắng | Kiểm tra phơi sáng và màu vật liệu trước khi tăng đèn |
| 17 giờ | Ánh xiên hắt lên mặt tường, bóng vượt khỏi hiên | Mở rộng vùng thu bóng theo hướng nguồn |
| 23 giờ | Đèn cửa dẫn hướng, nền giữ được chiều sâu | Giảm tầm đèn phụ rồi cân màu trời |

[daylight.mjs](scripts/daylight.mjs) cung cấp chu kỳ nghệ thuật 24 giờ, bình minh ở +X, Y hướng lên. Ví dụ ESM chạy tại thư mục skill.

```js
import { daylight, shadowWindow } from './scripts/daylight.mjs'

const elapsed = 45
const frame = daylight(17 + elapsed*24/1200, { sunPeak: 3, moonPeak: 0.12 })
const bounds = shadowWindow(3.01, -1.02, { span: 28, padding: 2, resolution: 2048 })
console.log(frame.shadow, frame.lamps, bounds.texel) // 0.015625 m mỗi texel
```

Áp dụng `sun` và `moon` cho hai đèn định hướng. `direction` chỉ **từ tâm đến nguồn**. Đặt nguồn ở tâm cộng hướng nhân khoảng cách, cho đèn chiếu về tâm. Nếu API nhận hướng tia thì đổi dấu. `tilt` tính bằng radian. `color` là bộ ba RGB tuyến tính, `intensity` là hệ số tương đối cần cân theo hệ đơn vị của dự án. Dùng `sky` cho ánh bù, nhân cường độ đèn lồng gốc với `lamps`. Giờ âm và giờ vượt 24 tự cuộn. Đây là quỹ đạo cách điệu, không tính mùa hay vĩ độ.

## Khi bóng rung hoặc rời chân

1. Chỉ bật bóng định hướng cho nguồn mà `shadow` chọn. Giá trị `null` quanh chân trời cho phép tắt cả hai. Kiểm tra chi phí trước khi bật thêm bóng cho đèn lồng.
2. Chiếu tâm vùng chơi lên hai trục ngang và dọc trong hệ nhìn của đèn có gốc cố định. Truyền hai tọa độ đó vào `shadowWindow`. Hàm làm tròn tâm theo bước điểm ảnh bóng. Gán `left/right/bottom/top` cho camera trực giao đổ bóng, cập nhật ma trận chiếu. Giữ đúng độ phân giải thực tế. Dời cả gốc đèn theo người mỗi khung sẽ làm mất tác dụng căn lưới.
3. Chọn khoảng gần và xa chứa cả vật che lẫn mặt nhận bóng. `padding` tính cho mỗi phía. Vùng quá rộng khiến cạnh bóng bậc thang. Nếu cần nhìn xa, cân nhắc chia tầng theo khoảng cách camera. Căn lưới chỉ giảm rung do tịnh tiến, hướng mặt trời đổi vẫn làm bóng di chuyển.
4. Khi có sọc trên bề mặt, thử thu khoảng sâu rồi tăng từng ít độ lệch theo pháp tuyến. Nếu bóng rời chân, giảm độ lệch và kiểm tra tỷ lệ cảnh.

Quay lại bốn góc sáng với cùng phơi sáng, đi chậm ngang cổng và tua qua nửa đêm. Đối chiếu hướng bóng, chuyển màu, số nguồn đổ bóng và thời gian vẽ. Bật lại điều chỉnh phơi sáng của game sau khi kiểm tra để tìm hiện tượng nhấp nháy khi vào nhà.
