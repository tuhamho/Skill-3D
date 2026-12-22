---
name: auto-rig-3d
description: "Dùng khi cần biến GLB nhân vật người đứng dang tay, chưa có skin, thành GLB có xương và trọng số trong Blender. Tự đặt mốc theo tỉ lệ hoặc nhận mốc chỉnh tay, gập thử các chi và kiểm tra sau khi nhập lại."
---

# Gắn xương cho nhân vật tĩnh trong Blender

Đầu tiên xác định bộ chuyển động đích cần những tên xương và tư thế nghỉ nào. [rig_glb.py](scripts/rig_glb.py) dựng một bộ 19 xương biến dạng từ Hips, không tạo tay điều khiển IK, ngón tay, clip hay xương root riêng. Nếu đã có skin, kiểm tra và sửa trên rig hiện tại. Gắn lại từ đầu có thể làm mất liên kết với hoạt ảnh.

## Đặt mẫu đúng trước khi chạy

Trong hệ tọa độ Blender sau nhập, nhân vật đứng dọc +Z, nhìn về −Y, tay trái nhân vật ở +X. Hai tay dang ngang kiểu chữ T. Kiểm tra mặt trước và bên hông. Tách bệ đứng, kiếm, cánh, tóc vươn quá đầu và các vật rời làm lệch hộp bao. Với dáng A rõ, đưa về tư thế phù hợp hoặc dựng mốc thủ công và kiểm tra riêng chỗ tay gần sườn. Tỉ số chiều rộng trên chiều cao chỉ là phép lọc thô.

Dùng bản GLB 2.0 tự chứa, lưới tam giác. Công cụ từ chối skin, clip, morph và URI ngoài. Chạy ở phiên nền riêng vì mỗi lần nhập sẽ xóa cảnh hiện hành trong phiên đó. Từ thư mục skill, dùng Blender có tiện ích glTF, đã thử trên 5.1.2.

```sh
blender --background --factory-startup --disable-autoexec --python-exit-code 7 --python scripts/rig_glb.py -- mannequin.glb mannequin-skin.glb
```

Chọn tên đích mới. Script không ghi đè. Chỉ nhận bản có mã thoát 0 và dòng `RIG_OK`. Nếu kiểm tra sau xuất thất bại, tệp đích có thể đã được tạo. Giữ riêng tệp này để chẩn đoán.

## Khi khuỷu gập sai chỗ

Hãy nhìn tâm khớp giữa hai vòng cạnh, không đặt mốc ở bề mặt da. Tọa độ mốc bằng tọa độ thế giới trừ gốc rồi chia cho chiều cao toàn mẫu. Gốc nằm ở tâm đáy hộp bao. Ví dụ chiều cao 2 m, khuỷu trái cao 1,56 m, lệch trái 0,52 m và lùi 0,02 m. Tạo `joints.json` rồi thêm `--joints joints.json` sau tên đích.

```json
{"elbow.L":[0.26,0.01,0.78],"elbow.R":[-0.26,0.01,0.78],"knee.L":[0.055,-0.018,0.26]}
```

Chỉ thay các mốc cần chỉnh. Trục thân có `hips, waist, chest, neck, head, crown`. Hai bên dùng `shoulder, elbow, wrist, tips, hip, knee, ankle, toe` kèm `.L` hoặc `.R`. Chú ý `hip.L` là gốc đùi, `hips` là gốc bộ xương. Với đầu lớn, chỉnh cả vai, ngực, cổ và đỉnh đầu trước khi thử.

Script đưa đỉnh về không gian armature, tạo nhóm theo khoảng cách tới đoạn xương, giảm ảnh hưởng chéo trái phải và chuẩn hóa tối đa bốn trọng số. Cách này không biết biên giải phẫu. Nếu nách hút vào ngực, kiểm tra mốc trước, sau đó khóa nhóm thân và sơn lại mặt trong bắp tay. Chuyển trọng số áo từ thân theo bề mặt gần nhất nếu áo dày. Gắn vật cứng vào một xương phù hợp. Vùng khuỷu thiếu vòng cạnh cần bổ sung hình học trước khi kỳ vọng nếp gập tròn.

## Đọc kết quả và đưa vào game

- So `before` với `reloaded`. Kiểm tra tổng trọng số sai dưới 0,0001, tư thế nghỉ, gập độc lập Forearm và Shin hai bên 35° rồi trả về nghỉ. `travel` là quãng dịch chuyển lớn nhất theo chiều cao mẫu trên vùng chi thử, phải vượt 0,025. `leak` đo ở bàn tay hoặc bàn chân đối diện, phải dưới 0,002. Đây là ngưỡng sàng lọc của công cụ.
- Số đỉnh có thể tăng khi xuất do tách UV hoặc pháp tuyến. Đối chiếu đường bao, tỷ lệ, số phần lưới, vật liệu và khớp trong trình tải đích. Không dùng số đỉnh làm định danh giữa hai lần xuất.
- Ánh xạ Hips → Spine → Chest → Neck → Head, từ Chest qua Clavicle → UpperArm → Forearm → Hand và từ Hips qua Thigh → Shin → Foot. Kiểm tra trục xoay cục bộ khi chuyển clip. Thử giơ tay, ngồi xổm và xoay cổ tay ở góc nhìn chơi. Phép đo dịch chuyển vẫn có thể bỏ sót xoắn da, xẹp khớp và xuyên áo.
