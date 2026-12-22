---
name: anime-face-3d
description: "Dùng khi dựng hoặc sửa mắt, mống mắt, mi, lông mày, miệng và biểu cảm khuôn mặt anime 3D trong Blender, nhất là khi chớp mắt bị hở, mắt lác hoặc cười làm méo khẩu hình trong game."
---

# Giữ nét mặt khi nhân vật chuyển biểu cảm

Bắt đầu bằng ảnh chính diện ở tư thế nghỉ và một góc ba phần tư. Đánh dấu hai khóe từng mắt, tâm đồng tử, chân mày, khóe môi và cằm. Lấy khoảng cách hai tâm mắt làm thước đo. Khi chỉ có một ảnh, ghi rõ độ lồi của mắt và vị trí môi nhìn nghiêng là ước lượng. Giữ tên các shape key đã được game gọi.

## Chọn cách đặt mắt

Với đầu có hốc mắt thật, đặt tâm xoay nhãn cầu ở trong hốc, thử nhìn lên xuống rồi để mí bám mặt cầu. Khi nhìn gần, kiểm tra mí dưới lẫn phần trắng sát sống mũi. Trên đầu cách điệu ít chiều sâu, có thể trải các lớp màu lên một mặt cong. Nét mi trên đậm hơn mi dưới, viền mống mắt tối, nửa dưới sáng hơn, hai đốm sáng cùng phía theo nguồn sáng. Tránh lật cả phản quang theo phép đối xứng.

[Dựng cụm mặt bằng face_patch.py](scripts/face_patch.py) tạo một mesh gồm các lớp rời có độ sâu khác nhau. Gốc ở giữa mắt, nhân vật nhìn về −Y, +Z hướng lên. `span` là khoảng cách tâm hai mắt lúc nhìn thẳng, theo đơn vị cảnh. `curvature` điều chỉnh độ ôm theo chiều ngang. `gaze` dịch cả cặp mắt theo X và Z trong khoảng −1 đến 1 khi tạo. Màu `iris` là RGB tuyến tính. Mở Blender ở thư mục skill rồi chạy đoạn sau trong Python, hoặc thay đường dẫn bằng đường dẫn đến script trong dự án.

```python
from runpy import run_path
face = run_path("scripts/face_patch.py")["build_face"](
    span=.064, gaze=(.25, -.1), iris=(.08, .36, .48), curvature=.23)
keys = face.data.shape_keys.key_blocks
keys["Smile"].value = .65
keys["JawOpen"].value = .28
for frame, amount in [(1, 0), (4, 1), (5, 1), (9, 0)]:
    for side in ("L", "R"):
        key = keys["Blink." + side]
        key.value = amount
        key.keyframe_insert(data_path="value", frame=frame)
```

Ví dụ mô phỏng một lần chớp ở 30 hình/giây. `Blink.L` là mắt trái của nhân vật ở phía +X. Cho `BrowUp` lên nhẹ trước lúc mở miệng nếu muốn nét bất ngờ. `Smile` nâng khóe môi, `JawOpen` mở khoảng tối ở giữa. Với lời thoại, cần thêm thế môi tròn, môi khép và chuyển động hàm phù hợp âm thanh. Đoạn mẫu chưa có răng, lưỡi hay xương hàm.

Cụm mặt mới tạo mở cả hai mắt, miệng khép và các khóa biểu cảm có giá trị 0. Nếu mở tệp cũ thấy mắt tự nhắm, kiểm tra giá trị mặc định của từng khóa và các đường hoạt ảnh trước khi sửa lưới. Khi đó, thử trên bản sao chưa có hoạt ảnh, đặt lại các khóa biểu cảm về 0 rồi chớp từng bên.

## Ghép vào đầu và kiểm tra ở trạng thái khó

1. Đặt gốc vào trung điểm mắt, xoay theo mặt rồi gắn cả cụm vào xương đầu, giữ nguyên ma trận thế giới khi gắn. Thử xoay đầu 45°. Nếu lớp mắt nổi ở góc nghiêng, chỉnh độ cong hoặc chiếu lên bề mặt đích với khoảng cách riêng từng lớp. Chiếu mọi lớp cùng một độ sâu dễ gây nhấp nháy. Giữ cùng thứ tự đỉnh giữa Basis và các khóa.
2. Thử nhắm từng bên ở mức 0, 0.5 và 1. Công cụ co màu mắt xuống còn 1,4% sau nét mi để tránh tam giác diện tích bằng không. Nếu lóe màu khi quay nghiêng, kiểm tra mi có che mắt theo hướng camera và giảm khoảng cách lớp. Mặt nhìn nghiêng hẳn có thể cần mí có bề dày.
3. Phối `Smile=1` với `JawOpen=1` rồi hạ từng kênh. Kiểm tra khóe môi liền, mi dưới không đi theo hàm, lông mày không xuyên tóc. Khi xuất morph target, nạp lại bằng bộ tải đích, đối chiếu tên và thử nháy trái trong khi nói. Kiểm tra lần cuối ở cỡ nhân vật trong game vì đốm sáng nhỏ có thể biến mất.
