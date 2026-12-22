---
name: game-animation-qa
description: "Kiểm tra hoạt ảnh 3D theo từng khung, định lượng trượt chân, khớp bật, tay dài ra, xuyên bề mặt, sai tiếp xúc và giật ở biên vòng lặp. Dùng khi cần chẩn đoán dáng chuyển động của nhân vật hoặc đạo cụ trong game."
---

# Kiểm tra chuyển động 3D

## Xác định pha và hệ tọa độ

Thu lại sự kiện thật, thời điểm lấy vật, thả vật, đổi tay, bắt đầu chạy, chạm đất và đổi cấp chi tiết. Lưu seed, tốc độ mô phỏng, nhân vật, clip và góc máy. Phát lại với bước cố định để xem lân cận từng sự kiện. Lấy thêm mẫu giữa các khóa và hai phía mốc đổi pha. Không thay thế lần quan sát ban đầu bằng kết quả phát lại.

Đo sau khi áp hoạt ảnh, IK, hiệu chỉnh dáng, vật lý và cập nhật ma trận thế giới. Với Three.js lấy tọa độ đỉnh bằng getVertexPosition trên SkinnedMesh rồi chuyển từ hệ của mesh sang thế giới. Nếu shader còn dịch đỉnh, đối chiếu ảnh hoặc tính lại phần dịch trong phép đo. So điểm tì với mặt nền chuyển động trong hệ nền. Đo trượt ngón theo hệ vật đang cầm.

## Đo và khoanh vùng

[inspect.mjs](scripts/inspect.mjs) phân tích các mẫu theo trục Y hướng lên, thời gian giây, vị trí cùng đơn vị. Mỗi mẫu có t, points, tùy chọn contacts (tên mốc đang tì) và gaps (khoảng cách có dấu, âm là xuyên). Viết một phép đo riêng cho từng pha. Khi đo độ dài tuyệt đối, cung cấp chiều dài nghỉ đã xác minh.

```js
import {inspectMotion} from './scripts/inspect.mjs'
const report = inspectMotion(samples, {
  segments: [{a:'shoulder', b:'elbow', rest:0.31, tolerance:0.005}],
  angles: [{a:'elbow', b:'wrist', c:'knuckles', maxDegrees:32, maxYawDegrees:15}],
  maxStep: 0.025,
  clearance: {cuff:-0.002},
  slide: {heel:0.008},
  speed: {wrist:4}
})
```

Các số minh họa theo mét. tolerance là sai lệch tuyệt đối. slide đo lệch ngang so với mốc đầu của một lần tì liên tục. Với bước lăn từ gót tới mũi, đánh dấu từng điểm theo khoảng riêng. Đặt tên riêng cho hai bàn tay khi đổi tay. Phép đo gaps cần dữ liệu thật từ bề mặt, ví dụ khoảng cách điểm đến mặt cầu trừ bán kính. Với vật lõm cần kiểm tra tam giác và phía tiếp cận. Lấy nhiều điểm ở kẽ ngón, gấu áo, cổ tay. Một số dương tại một điểm không chứng minh toàn bộ lưới đã an toàn.

## Trường hợp cổ tay bị quẹo khi nhấc quân

Đặt knuckles ở giữa gốc ngón trỏ và ngón giữa trên lưới sau biến dạng. Góc giữa hướng khuỷu → cổ tay và cổ tay → knuckles bằng 0° khi thẳng. Số đo này bao gồm cả gập dọc và lệch ngang, không đo xoắn quanh trục cẳng tay. Để tách lệch ngang, chiếu hai hướng lên mặt bàn, bỏ qua hướng chiếu gần 0 và ghi lại phía lệch theo trục đứng. Với xoắn, so thêm pháp tuyến mu bàn tay. Chọn ngưỡng theo tư thế đã duyệt của từng nhân vật.

`maxDegrees` đo góc gập 3D. `maxYawDegrees` đo trị tuyệt đối của góc lệch trên mặt phẳng XZ. Khi hướng gần thẳng đứng, hình chiếu ngang quá ngắn để xác định góc. Phép đo yaw bỏ qua mẫu đó, ghi số mẫu đo được trong `samples` và báo lỗi khi không có mẫu hợp lệ. Hai giới hạn dùng độc lập. Trước khi kết luận, kiểm tra cả số mẫu lẫn giá trị xấu nhất.

Lấy mẫu cả lúc máy tự đi, gồm lượt nhấc, đi chéo tới ô xa, thả và thu tay. `maxStep` giới hạn khoảng thời gian giữa hai mẫu theo giây. Nếu thiếu khung, lấy lại dữ liệu thay vì nội suy để làm đẹp kết quả. Mỗi phép đo trả về `worst.i` là chỉ số bắt đầu từ 0 và `worst.t` là thời điểm. Nếu không có hai khung tì liên tiếp, phép kiểm tra trượt báo thiếu mẫu.

## Kiểm tra sau sửa

Mở ảnh tại chỉ số và thời điểm xấu nhất. Đối chiếu góc nhìn người chơi, góc bên và khi tắt hiệu ứng. So cả vận tốc vào và ra vòng lặp, cuộn chênh góc về khoảng ±180° và so quaternion tương đương dấu. Thử bước chậm, nhanh, đổi hướng đột ngột, dừng giữa thao tác và tiếp tục. Phân biệt lỗi lấy mẫu với lỗi rig. Giữ phép thử thất bại trước khi sửa và ghi rõ các pha không có dữ liệu.
