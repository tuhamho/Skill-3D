---
name: open-world-3d
description: "Dùng khi chia thế giới 3D thành vùng tải dần, xử lý va chạm trên đường đi hoặc thiết kế hành trình khám phá có mốc được lưu qua các lần vào game. Hữu ích khi nhân vật xuyên tường, bản đồ giật ở biên vùng hay phần thưởng bị cấp lại."
---

# Dẫn người chơi qua một thế giới liền mạch

Bắt đầu từ hành trình ngắn có thể chơi lại. Chẳng hạn, từ bến đò nhìn thấy tháp chuông, qua cầu thì mất dấu tháp nhưng thấy cờ chỉ lối, qua cổng lại nhìn thấy chân tháp và một ngõ tắt về bến. Đặt vật mốc xa trong lớp cảnh nhẹ, giữ dáng đủ rõ khi cảnh gần chưa tải. Thử đi ngược và đi chệch đường trước khi thêm chỉ dẫn trên màn hình.

## Từ đường đi đến ngân sách tải

1. Đo vận tốc nhanh nhất, thời gian từ yêu cầu đến khi có nền và va chạm, cùng khoảng nhìn cần thiết. Ví dụ chạy 12 m/s và mất 0,8 s để nạp thì cần dự phòng ít nhất 9,6 m trước hướng chạy, cộng quãng phanh và sai số. Với dịch chuyển tức thời, nạp điểm đến và kiểm tra chỗ đứng trước khi đổi vị trí.
2. Chia mặt XZ thành ô vuông, dùng mét và Y hướng lên. Gán vật qua biên cho một ô chủ theo điểm neo, đăng ký hộp va chạm ở mọi ô nó chạm và loại trùng theo ID khi truy vấn. Giữ ID lưu game theo tọa độ toàn cục nếu cảnh phải dịch gốc.
3. Tách trạng thái đang đợi, đã sẵn sàng và còn giữ trong bộ đệm. Chặn bước sang nền chưa sẵn sàng. Khi tải trả về muộn, so thế hệ yêu cầu và danh sách vùng còn cần trước khi gắn vào cảnh. Hủy đăng ký vật lý, sự kiện và giảm số tham chiếu tài nguyên khi dỡ vùng.

[world.mjs](scripts/world.mjs) là mô-đun ESM độc lập. Ví dụ chạy từ thư mục skill, dùng dữ liệu sẵn trong bộ nhớ.

```js
import { planCells, moveXZ, discover } from './scripts/world.mjs'

const start = { x: -2, z: 3 }
const queue = planCells(start, ['-3,0', '8,2'], { size: 16, radius: 1, buffer: 1 })
// Ô trung tâm -1,0 được yêu cầu trước. Giữ -3,0 và dỡ 8,2.
const fence = { min: { x: 2, z: 1 }, max: { x: 2.1, z: 5 } }
const end = moveXZ(start, { x: 8, z: 0 }, 0.3, [fence])
const visit = discover(start, end, [{ id: 'ben-do', x: 0, z: 3, radius: 0.6 }])
console.log(queue.center, end.x, visit.fresh) // -1,0   1.7   ['ben-do']
```

`planCells` nhận danh sách khóa chuẩn `"x,z"` đã có, trả `load` theo khoảng cách giữa tâm ô và `unload` ngoài vành giữ. Bán kính tính theo ô mỗi phía, tối đa 128. Dùng `Math.floor` tại tọa độ âm. Khử yêu cầu trùng với hàng đợi đang chạy và giới hạn số lần gắn cảnh mỗi khung. Đệm lớn giảm tải lại khi đi qua đi lại, đồng thời tăng bộ nhớ.

## Chọn đúng va chạm và sự kiện

`moveXZ` nhận độ dời trong một bước, thường bằng vận tốc nhân số giây. Hộp nhân vật có nửa cạnh `half`. Lọc tường theo khoảng cao từ chân đến đầu rồi lấy các hộp trong toàn bộ hành lang quét, kể cả ở ô kế bên. Hàm nới từng hộp theo `half`, tìm lần chạm sớm nhất, tiếp tục trượt trên trục còn tự do và trả `blocked`. Nếu đã nằm trong vật cản, tìm lại điểm đứng an toàn gần nhất. Trên cầu nhiều tầng, dốc hoặc bậc thang, cần bộ giải cao độ hoặc vật lý của game.

`discover` xét khoảng cách từ mốc đến **đoạn di chuyển**, kể cả khi hai đầu ở ngoài bán kính. Chỉ cấp sự kiện cho `fresh` và lưu `seen` theo hồ sơ người chơi, độc lập vòng đời ô. Nếu trượt qua góc, xét từng đoạn của quỹ đạo thực. Đừng nối hai đầu một lần dịch chuyển để mở khóa mọi mốc giữa đường. Lọc thêm tầng, tầm nhìn hoặc nhiệm vụ nếu mốc nằm sau tường.

## Chạy lại để nghiệm thu

- Đứng hai phía mốc 0, quay lại lúc ô đang nạp rồi rời thật xa. So số lần nạp, số vật cản trùng, bộ nhớ sau vài vòng và thời gian khung hình xấu nhất.
- Lao chéo vào hai tường mỏng, trượt dọc cạnh và lùi ra. Vẽ hộp thực, đường quét và vị trí chạm khi kết quả lệch.
- Lướt qua mốc nhỏ trong một bước, dỡ ô, nạp lại hồ sơ và đi ngược qua mốc. Sự kiện chỉ phát một lần. Kiểm tra độc lập lỗi tải, nơi hồi sinh và ngõ tắt trên tuyến đã chọn.
