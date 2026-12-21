# Giải tầm với và đo trên mô hình

## Giữ chiều dài và điểm chạm

Gọi S là vai, E là khuỷu, W là cổ tay, P là điểm kẹp. Chiều dài bắp tay và cẳng tay lấy từ tư thế nghỉ sau khi thống nhất tỉ lệ. Với cổ tay gần thẳng, khoảng E–P còn gồm phần chìa của bàn tay. Dùng khoảng này khi tính tầm với. Nếu lấy P làm W, chiều dài tay và góc cổ tay đều dễ sai.

[grip.mjs](../scripts/grip.mjs) là ví dụ JavaScript thuần, xuất hai hàm. Dùng trực tiếp dưới dạng module hoặc chuyển công thức sang hệ xương của engine. Tọa độ đều là mảng ba số trong cùng hệ. `pole` là một **điểm** về phía khuỷu cần gập. `ahead` là phần nhô dọc từ W đến P, `lateral` là độ lệch ngang trong mặt phẳng cánh tay, dương về phía khuỷu. Độ dài và hướng phải lấy từ tư thế cầm hiện tại.

```js
import { solveGrip, measureGrip } from './grip.mjs'
const input = {
  shoulder: [0, 1.4, 0], pole: [.6, 1, .2], target: [.2, .9, .53],
  upper: .32, fore: .27, ahead: .11, lateral: .02, margin: .01
}
const pose = solveGrip(input)
console.log(pose.clamped, pose.correction, pose.elbow, pose.wrist)
```

Bộ giải dùng độ dài hiệu dụng `hypot(fore + ahead, lateral)` để tìm khuỷu trong mặt phẳng S–P–pole. Sau đó trừ góc lệch điểm kẹp để tìm trục cẳng tay. `palm` là trục dọc và `across` là trục ngang. Khi áp vào xương thật, đổi từ hệ chung về hệ cha và hiệu chỉnh trục của tư thế nghỉ. Cách giải này xử lý bàn tay thẳng trong mặt phẳng tay. Tư thế xoắn bàn tay độc lập, khớp có giới hạn hoặc điểm chạm lệch khỏi mặt phẳng cần bước giải thêm.

- `clamped` báo mục tiêu vượt giới hạn gần hoặc xa. `correction` là vectơ từ điểm đạt được tới mục tiêu. Dùng nó để dự kiến mức dịch vai, thử đổi tay, nghiêng thân hoặc bước tới. Giới hạn theo tư thế nhân vật, giải lại với vai mới và kiểm tra cả tay nghỉ. Nếu vẫn không với tới, đổi vị trí đứng hoặc cách cầm. Tránh dịch cả người đột ngột một khoảng bằng correction.
- Dự liệu tầm với trước khi nhấc. Cho thân bắt đầu nghiêng trước khi khuỷu duỗi sát giới hạn, trở lại sau khi đặt. `margin` để chừa một phần tầm với. Mốc quá sát vai có thể không xác định được hướng.
- Truyền `previousBend: pose.bend` của khung trước cho cùng tay để tránh đảo khuỷu, xóa khi đổi tay hoặc chuyển cảnh. `singular` báo pole nằm gần đường ngắm. Đổi pole nếu tình trạng kéo dài. Các hàm tạo mảng mới, nên đo chi phí trước khi dùng cho đông nhân vật.

## Đo kết quả thật

Gọi `measureGrip({shoulder, elbow, wrist, knuckles, thumb, index, target, up})` với **mốc sau khi diễn hoạt**. Lấy `knuckles` ở giữa hàng khớp bàn ngón, `thumb` và `index` ở hai đệm ngón. `target` là trung điểm mong đợi của hai mốc đang đo. Mặc định `up=[0,1,0]`, có thể truyền pháp tuyến bàn. Lấy cùng kiểu mốc qua các khung hình.

- `yawDegrees` là góc có dấu giữa hai trục chiếu lên mặt bàn, trả `null` nếu một trục gần vuông góc với bàn. Lúc đó xem `bendDegrees` hoặc đổi mặt phẳng đo. Khi lấy chênh lệch hai góc, cuộn hiệu góc về khoảng −180° đến 180°.
- `upper` và `fore` giúp kiểm tra độ giãn. `pinchGap` đo khoảng cách hai ngón. `midpointError` đo lệch trung điểm. Kiểm tra thêm khoảng cách từ từng đệm tới bề mặt theo hình vật.
- Trong Three.js, cập nhật ma trận thế giới, lấy tọa độ đỉnh đã chịu morph và skin rồi chuyển sang hệ đo. Hướng do bộ giải trả về chỉ là mục tiêu. Dùng nó thay thế mốc trên bàn tay sẽ bỏ sót lỗi xoay khi gắn lưới.

Ví dụ kiểm thử trong Làng Anh Đào là chuỗi `1. e4 Nf6 2. Nf3 Nxe4`. Tách thao tác dọn tốt khỏi thao tác kẹp mã. Khi đã xác nhận mã đen đi từ f6 đến e4, chỉ tính góc ngang ở pha mang mã, yêu cầu có mẫu và so giá trị tuyệt đối lớn nhất với mốc hồi quy 6° riêng của pha này. Nếu máy đi khác, báo đúng nước đi. Có thể dựng lại thế cờ đã ghi để chẩn đoán, ghi rõ đó là lần phát lại.
