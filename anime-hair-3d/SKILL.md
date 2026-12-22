---
name: anime-hair-3d
description: "Dùng khi tạo lọn tóc có tiết diện, bím tết ba nhánh hoặc đuôi ngựa anime 3D trong Blender, sửa lọn bị vặn, thêm dao động có độ trễ hoặc chuẩn bị chuyển động tóc cho game."
---

# Dựng tóc theo đường đi của lọn

Nhìn bóng đen của cả đầu từ trước, bên và sau. Xác định ngôi, chân mái, điểm buộc, hướng rơi và khoảng hở với vai trước khi chia sợi. Mái ôm trán cần mặt rộng bắt sáng. Bím cần đọc được chỗ luồn trên dưới. Đuôi ngựa cần gom sát dây buộc rồi bung dần. Khi tóc đã có kiểu rõ, giữ đường bao và sửa đúng lọn bị lỗi.

## Từ đường dẫn đến tiết diện

[Dùng hair_paths.py trong Blender](scripts/hair_paths.py) với dãy điểm 3D từ chân tới ngọn, cùng hệ tọa độ cục bộ. Công cụ chia theo chiều dài đường gấp khúc và xoay tiết diện theo thay đổi của tiếp tuyến. Bổ sung điểm uốn trước nếu đường còn góc gãy. Hai điểm trùng hoặc chiều đi đảo đột ngột sẽ bị từ chối. Bán kính tính theo đơn vị cảnh.

| Kiểu | Hình tạo ra | Cách chỉnh |
| --- | --- | --- |
| `lock` | Một lọn dẹt thu nhỏ dần | Xoay cả cụm quanh trục lọn để mặt rộng hứng sáng, đặt chân chìm trong khối tóc. |
| `braid` | Ba nhánh lệch pha, dao động ngang một lần và theo chiều sâu hai lần mỗi vòng | Tăng `turns` để tết dày hơn, dùng ít nhất 20 đoạn mỗi vòng. Khi bím ngắn hoặc quá dày, giảm số vòng hay bán kính để tránh xuyên nhau. |
| `pony` | Năm lọn bung từ điểm buộc, ngọn lệch pha | Đặt gốc ở dây buộc. Cho đường dẫn lùi khỏi gáy trước khi rơi xuống. |

Ví dụ dưới đây chạy từ thư mục skill trong Blender. Với cảnh dùng mét, bán kính 0,021 m là tham số của đường tết, bề rộng thực còn phụ thuộc tiết diện nhánh.

```python
from runpy import run_path
hair = run_path("scripts/hair_paths.py")
guide = [(0, 0, 0), (0, .06, -.09), (.02, .085, -.25), (.03, .07, -.48)]
braid = hair["build_hair"](guide, style="braid", radius=.021,
                           turns=2.5, segments=80, sides=8)
for f in range(1, 49):
    hair["swing"](braid, (f - 1) / 24, hz=1.2, damping=1.8,
                  amplitude=.65, frame=f)
```

## Gắn và làm tóc chuyển động

Gắn gốc vào xương đầu hoặc điểm buộc, đặt trục X cục bộ theo hướng muốn tóc đung đưa. `StrandUV` chạy ngang chu vi ở U và dọc chân đến ngọn ở V. Các nhánh dùng chung miền UV, hai nắp cũng dùng lại miền này. Gán vật liệu tóc vào mesh mới, kiểm tra vệt sáng ở chỗ nối U. Nếu cần vẽ hoa văn riêng từng nhánh, tách các đảo trước khi vẽ.

`swing` đặt hai trọng số `SwingSin` và `SwingCos` theo thời gian tính bằng giây. Bỏ `frame` để thử một tư thế. Tốc độ `hz` tính theo chu kỳ mỗi giây. `damping=0` duy trì biên độ, còn giá trị dương làm tắt dần sau cú quay đầu. Độ lệch ngang tăng theo bình phương khoảng cách tương đối từ gốc. Ngọn trễ pha nên lúc thời gian bằng 0 tóc có thể đã lệch.

Nếu bộ tải kẹp trọng số âm, thử trên thiết bị đích rồi tách mỗi hướng thành hai morph dương đối nhau hoặc dùng chuỗi xương. Với chuỗi xương, đặt khớp dọc tim lọn, pha trọng số giữa hai khớp kề và để gốc đi cùng đầu. Tránh áp cả hai cách lên cùng một chuyển động. Phép dịch ngang mẫu không bảo toàn tuyệt đối chiều dài và không tính va chạm.

## Thử cú quay đầu

- Dừng ở lúc đổi hướng. Gốc phải giữ nguyên, ngọn còn quán tính. Kiểm tra tóc xuyên cổ, vai, tai và mặt trong tư thế cúi. Giảm biên độ trước khi tăng độ cứng toàn bộ.
- Nhìn dọc đường tết để tìm nhánh xoắn gắt, đổi bên sai hoặc mặt bị lật. Mỗi nhánh có `segments × sides + 2` đa giác kể cả hai nắp. Đếm lại tam giác sau khi chuyển nắp thành tam giác.
- So ở cỡ chơi. Giảm số cạnh tiết diện trước nếu bóng đen vẫn mượt. Giữ đủ mẫu ở chỗ giao nhau và so lại chuyển động ở cùng thời điểm giữa hai tốc độ khung hình.
