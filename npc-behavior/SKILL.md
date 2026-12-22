---
name: npc-behavior
description: "Xây hành vi NPC trong game 3D, đi tuần, sinh hoạt ngày đêm, chọn đích, tương tác hội thoại, nhường đường, xử lý kẹt và phục hồi sau khi lưu. Dùng khi nhân vật tự đi, bị đứng yên, chen chúc hoặc phản ứng sai."
---

# Hành vi và lịch sinh hoạt NPC

## Chọn hành vi có thể quan sát

Viết một tuyến ngắn có mục đích. Ví dụ buổi sáng vào quán, buổi chiều tới bàn cờ còn chỗ và buổi tối về nhà. Gắn mỗi điểm với lối vào trên vùng đi được, hướng nhìn, bán kính dừng, hoạt ảnh và số chỗ. Đặt mốc ngay trước ghế thay vì giữa bàn. Cho mỗi nhân vật một định danh ổn định để lưu trạng thái và phân tán thời gian khởi hành. Dùng đồng hồ game cho lịch, thời gian mô phỏng cho chuyển động.

Tách chọn mục tiêu, tìm đường, dịch chuyển có va chạm và biểu diễn. [Mô-đun lịch và trạng thái](scripts/routine.mjs) trả về ý định ở mỗi bước. Tọa độ [x,z] theo mét trên cùng tầng, tốc độ m/s. Cấp vị trí thực tế đã qua va chạm từ bước trước. Đích gợi ý phải đi qua bộ tìm đường của game.

```js
import {routine} from './scripts/routine.mjs'
const npc = routine([
  {minute:480, id:'cafe', at:[-3,2]},
  {minute:840, id:'chess', at:[4,6]},
  {minute:1200, id:'home', at:[1,1]}
])
const intent = npc.tick({minute:900, dt:1/60, pos:[0,1], playerDistance:2,
                         interact:true, visible:true})
```

- Dùng sự kiện nhấn một lần cho interact. Chỉ cho đối thoại khi nhìn thấy và đủ gần. Khi đã nói, dừng dịch chuyển và xoay thân từ từ. Gửi close khi kết thúc. Khi mất tầm nhìn hay vượt khoảng rời đi, trả lại quyền di chuyển và đọc lịch hiện tại. Không dùng thao tác đóng để mở lại cùng khung.
- Khi nhận walk, tìm đường nếu đích đổi hay replan bật. Đi dọc các điểm trung gian. Truyền remaining bằng chiều dài đường còn lại đến **đích hiện tại** khi tuyến hợp lệ để nhận biết tiến triển trên đường vòng. Với đường qua cầu hoặc nhiều tầng, bổ sung kiểm tra tầng, không dùng khoảng cách ngang để xác định đến nơi. Chỉ áp chuyển động từ một nguồn, dùng vận tốc thật để phối bước chân.
- Khi đã tới, đặt chỗ tại điểm dùng chung theo giao dịch kiểm tra rồi chiếm. Nếu ghế bận, xếp hàng ở vị trí khác. Giải phóng khi rời đi, bị ngắt hoặc hủy NPC. Nếu nhiều tác nhân cùng muốn đi qua cửa hẹp, ưu tiên người đang ở trong cửa, sau đó theo thứ tự đến. Không đẩy xuyên tường để thoát kẹt.
- Khi nhận blocked, dừng bước chân. Chờ tín hiệu cửa mở hoặc đổi tuyến rồi gửi retry. Khi tìm đường bất đồng bộ, đánh số yêu cầu và bỏ kết quả cũ sau đổi lịch, dịch chuyển hoặc mở hội thoại. Không tìm lại đường mỗi khung.
- Với NPC xa, cập nhật quyết định thưa hơn và đi theo thời gian dọc tuyến. Khi người chơi đến gần, đặt lại trên mặt đi được, kiểm tra chỗ trống trước khi hiện. Lưu id lịch, đích, tiến độ, chỗ đã giữ và biến nhiệm vụ. Khôi phục đường từ dữ liệu đang có khi tải lại.

## Tự kiểm tra

Ghi thời gian, id đích, trạng thái, khoảng còn lại và lý do đổi tuyến. Thử qua nửa đêm, đổi lịch khi nói chuyện, người chơi đứng sau tường, cửa bị khóa, hai NPC tranh ghế, khung chậm và nạp lại vùng. Xem trực tiếp dáng dừng và điểm chạm đất. Xác nhận chỉ một lượt hội thoại, số lần tìm lại có giới hạn, không nhân đôi phần thưởng hay giữ ghế vô hạn.
