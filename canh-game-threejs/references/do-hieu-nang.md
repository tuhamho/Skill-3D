# Đo thời gian khung hình và tìm điểm nghẽn

Dùng [frame_probe.mjs](../scripts/frame_probe.mjs) trong bản thử. Tạo một bộ đo cho mỗi đoạn chạy, sử dụng cùng nguồn thời gian tính bằng mili giây. Gọi `mark` một lần sau mọi lượt vẽ của một khung thực. `warmup` bỏ qua một số khoảng thời gian đầu, `samples` giới hạn số khoảng giữ lại. Một bộ đo ngắn cho thấy xu hướng. Nên chạy nhiều lượt dài hơn nếu muốn kết luận về các khung hiếm.

```js
import { frameProbe } from './frame_probe.mjs'
const probe = frameProbe({warmup: 15, samples: 240, targetFps: 60})
let done = false
function afterDraw(timeMs, renderer) {
  if (done) return
  const {calls, triangles} = renderer.info.render
  done = probe.mark(timeMs, {calls, triangles, hidden: document.hidden})
  if (done) console.table(probe.result())
}
```

Gọi `probe.pause()` khi ẩn tab, tạm dừng và trước khi tiếp tục để bỏ khoảng thời gian treo. Đừng bỏ qua khung chậm khi người dùng vẫn chơi. Với nhiều camera hoặc nhiều lượt vẽ, xác định bộ đếm của renderer có đặt lại giữa các lượt hay không. Khi cần, cộng các lượt trước khi truyền vào `mark`. Ghi riêng tổng thời gian tải và chuẩn bị shader. Thời gian giữa các lần vẽ có thể bao gồm chờ đồng bộ, tác vụ CPU và giới hạn điện năng, chưa phải thời gian GPU thuần.

- `fps` lấy số khoảng đo chia cho tổng thời gian. `frameMs.p50` là trung vị. `p95` và `p99` cho thấy nhóm khung chậm. So với khoảng 16,67 ms ở mục tiêu 60 FPS hoặc 33,33 ms ở 30 FPS. Bộ đếm vượt ngân sách bỏ qua sai số đồng hồ 0,25 ms. Báo cả `frames` và `complete`. Số đo chưa đủ mẫu cần gắn nhãn.
- Cố định thiết bị, nguồn điện, cảnh, nhân vật, hướng nhìn, kích thước vùng vẽ và hệ số điểm ảnh. Nếu game đổi độ phân giải tự động, ghi lại mức đầu và cuối. Đo riêng chế độ đứng yên có chủ đích vẽ thưa. Phân biệt cảm giác trễ thao tác với tần suất vẽ.

## Thử từng giả thuyết

| Hiện tượng | Thử để phân biệt nguyên nhân |
| --- | --- |
| Chậm khi nhìn qua nhiều lá | Tạm tắt riêng lớp cỏ hoặc giảm kích thước vùng vẽ. Nếu cải thiện rõ, kiểm tra độ phủ alpha, độ phân giải, ánh sáng và các lượt hậu kỳ. |
| Số lượt vẽ hoặc tam giác tăng khi nhìn dọc phố | Gom vật liệu tương đồng. Dùng InstancedMesh cho vật lặp, chia theo ô không gian có biên bao trọn vật. Một lô trải quá xa có thể khiến cả lô luôn được vẽ. |
| CPU tăng khi thêm cư dân | Tách chi phí cập nhật xương, hoạt ảnh, tìm đường và lệnh vẽ. Giảm tần suất cập nhật người rất xa. Giữ đúng thời gian và vị trí khi họ quay lại tầm nhìn. |
| Lần đầu vào phòng giật, lần sau ổn | Đo lúc giải mã ảnh, nạp mô hình và biên dịch shader. Chuẩn bị trước phần thực sự dùng. |
| Càng vào ra phòng càng chậm | Kiểm tra vòng lặp, listener, thời gian thu gom rác, số texture và geometry còn giữ sau mỗi lần đổi cảnh. |

Với lô tĩnh, giữ bảng nguồn có ID ổn định. Chỉ đóng gói lại ma trận, màu và ID trỏ ngược khi tập ô nhìn thấy hoặc dữ liệu nguồn thay đổi. Kiểm tra khi camera xoay ngược, đổi màu mà vật đứng yên, nhặt đồ và khi không còn ô nào trong tầm nhìn. Với mức chi tiết theo khoảng cách, dùng ngưỡng vào và ra khác nhau. Đối chiếu ảnh ở cả hai ngưỡng. Khi giảm chất lượng, thử giảm hiệu ứng, lớp lá xa và số điểm ảnh trước những dấu hiệu người chơi dùng để định hướng.
