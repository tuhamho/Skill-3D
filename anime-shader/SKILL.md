---
name: anime-shader
description: "Dùng khi thiết kế hoặc sửa vật liệu da, tóc và vải mờ cho nhân vật anime 3D trong Blender, cân tông sáng tối, xử lý bề mặt bóng nhựa và chọn cách giữ màu khi đưa sang game."
---

# Cân màu da, tóc và vải dưới cùng ánh sáng

Đặt các mẫu cạnh nhau dưới cùng nguồn sáng rộng và một nền trung tính. Khóa độ phơi sáng, phép biến đổi màu hiển thị và camera khi so sánh. Nhìn vùng trán, sống lọn tóc và đỉnh nếp áo. Nếu cả ba đều lóe trắng, kiểm tra cường độ đèn, bản đồ độ nhám và cách đọc dữ liệu màu trước khi sửa từng vật liệu.

## Chọn đầu ra trước khi dựng nút

**Cần vật liệu dễ chuyển sang game.** Dùng Principled với màu nền cố định, metallic bằng 0, điều chỉnh roughness và phản xạ riêng. Màu nền đầu vào dạng `#RRGGBB` theo sRGB. [matte_tones.py](scripts/matte_tones.py) giải mã sang RGB tuyến tính một lần. Ảnh màu nền thường dùng sRGB, bản đồ nhám và pháp tuyến dùng dữ liệu phi màu. Không giải mã lần nữa với số tuyến tính đã lấy từ nút Blender.

**Cần mảng sáng tối rõ trong Blender.** Bật `bands=True`. Công cụ lấy pháp tuyến thế giới N và hướng từ bề mặt về nguồn sáng L đã chuẩn hóa, tính `s = (N·L + 1)/2` rồi tra ba màu qua Color Ramp dạng bậc. Hai ngưỡng mặc định là 0,39 và 0,84. Hạ ngưỡng thứ hai để mở rộng vùng sáng. Đây là hướng quy ước cố định, di chuyển đèn không tự cập nhật L. Principled vẫn nhận ánh sáng thật, nên vùng tối có thể tối thêm.

## Thử ba chất liệu

Chạy Python trong Blender từ thư mục skill. Mỗi lần gọi trả về vật liệu mới. Thay đúng slot trên bản sao mesh nếu vật liệu cũ có người dùng chung. Ví dụ tạo ba mẫu độc lập rồi in tông tóc để so với trình hiển thị đích.

```python
from runpy import run_path
palette = run_path("scripts/matte_tones.py")
make = palette["make_material"]
skin = make("skin", "#EAB694")
hair = make("hair", "#38314A", bands=True, direction=(-.4, -.7, .8),
            breaks=(.40, .88))
cloth = make("cloth", "#6078A1", roughness=.84)
print(palette["tones"]("hair", "#38314A"))
```

Với đối tượng tóc mới chưa có slot, dùng `obj.data.materials.append(hair)`. Với váy có viền riêng, gán `obj.data.materials[0] = cloth` sau khi xác nhận slot 0 là vải chính. Khi sửa mẫu có sẵn, bảo toàn đường nối ảnh, UV, alpha, pháp tuyến và mặt nạ bằng cách chỉnh nút trên bản sao thay vì thay toàn bộ vật liệu.

| Chất liệu | Nhám mặc định | Specular IOR Level | Quan sát ở góc xiên |
| --- | ---: | ---: | --- |
| Da | 0,68 | 0,26 | Vùng tối hơi ấm. Khi mặt phẳng lì, kiểm tra pháp tuyến má trước khi tăng độ bóng. |
| Tóc | 0,56 | 0,32 | Vệt sáng nên đi theo khối lọn. Nếu sáng thành đốm rời, xem pháp tuyến và độ liền tiết diện. |
| Vải | 0,89 | 0,19 | Nếp vẫn đọc được nhờ sáng tối. Với lụa, thử giảm độ nhám trên mẫu riêng. |

## Đối chiếu kết quả

1. So màu xám `#808080` với giá trị tuyến tính xấp xỉ 0,21586 ở cả ba kênh. Nếu thấy 0,5 trong đầu vào tuyến tính, kiểm tra bước giải mã. Với màu rất tối, thu hẹp vùng sáng nếu tóc bị bạc.
2. Xoay vật thể, sau đó xoay riêng đèn. Nếu ranh giới màu chạy sai phía, kiểm tra dấu của L và hệ trục trước khi chỉnh ngưỡng. Bậc màu dễ rung ở xa, hãy thử chuyển tiếp mềm tại nơi render cuối.
3. Với GLB, kiểm tra màu nền, roughness và metallic sau khi nạp lại. Đồ thị pháp tuyến và Color Ramp không tự chuyển thành shader chạy trong game. Dùng `bands=False` cho bản PBR đơn giản hoặc chuyển ba tông tuyến tính, hai ngưỡng và phép tích vô hướng sang shader đích. Chỉ nung màu vào ảnh khi chấp nhận hướng sáng bám vào UV. Đối chiếu cả trong bóng râm lẫn ngoài sáng và ghi rõ phần nào chưa được thử ở runtime.
