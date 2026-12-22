---
name: anime-clothing
description: "Dùng khi dựng, chỉnh hoặc kiểm tra trang phục anime 3D trong Blender, từ nếp váy, tay áo, viền ren đến điểm gắn nơ và phụ kiện, nhất là khi vải xuyên cơ thể hoặc biến dạng lúc nhân vật cử động."
---

# Để nếp vải đi theo chỗ chịu lực

Tìm đường may và nơi giữ vải trước khi thêm chi tiết. Cạp giữ váy, vai kéo tay áo, khuỷu tay gập tạo nếp nén phía trong và kéo căng phía ngoài. Trên trang phục rộng, dành hình khối lớn cho độ rủ, nếp nhỏ cho vùng chịu lực. Dành lưới cho chi tiết thay đổi đường bao khi nhìn từ camera chơi.

## Thử phom trên cơ thể

Đo bán kính ngang và trước sau ở cạp hoặc bắp tay. Chọn bán kính có khoảng hở cho lớp áo bên dưới. `aspect` là bán kính theo Y chia cho bán kính theo X. `top` và `hem` đều là bán kính theo X, không phải đường kính. Ở chân nếp lõm sâu nhất, bán kính ngang của tiết diện gấu còn `hem - depth`. Kiểm tra cả vòng đùi khi bước dài.

[pleated_shell.py](scripts/pleated_shell.py) tạo ống tứ giác hở hai đầu, gốc giữa vòng trên và trục dọc theo −Z. Chạy trong Python của Blender từ thư mục skill. Ví dụ dùng đơn vị mét, tạo hai mảnh để chỉnh vị trí riêng.

```python
from runpy import run_path
cut = run_path("scripts/pleated_shell.py")["build_garment"]
skirt = cut("skirt", name="Vay", top=.155, hem=.34, length=.42,
            depth=.016, folds=12, samples=8, rows=14, lace=.021)
sleeve = cut("sleeve", name="TayTrai", top=.062, hem=.047,
             length=.26, folds=6, depth=.004, aspect=.96)
sleeve.location = (.23, 0, .39)
```

Xoay tay áo sao cho −Z đi từ vai đến khuỷu trong tư thế nghỉ. Thêm vòng đỉnh quanh khớp gập, chỉnh phần nách theo thân rồi chuyển trọng số từ vùng cánh tay tương ứng. Khi tay gần ngực, giới hạn bề mặt nguồn để tránh lấy nhầm trọng số thân. Với váy, thử ghim cạp theo chậu và pha dần xuống các xương vạt. Nếu dùng mô phỏng Cloth, chọn nhóm `Pin` để ghim. Vòng trên có trọng số 1, vòng kế 0,45. Công cụ chưa thêm bộ mô phỏng hoặc gắn xương.

## Xử lý viền và đồ đính

- `lace` là chiều dài lớn nhất của dải viền lượn sóng nối liền gấu. Slot 0 dành cho thân, slot 1 chỉ có khi tạo viền. Dải này đặc. Để có lỗ ren, dùng họa tiết cắt theo alpha nếu bộ hiển thị hỗ trợ, hoặc dựng lỗ thật cho cảnh rất gần. Quan sát cả mặt trong và bóng đổ.
- `FabricUV` có đường nối phía sau (+Y). U quấn một vòng, V giảm từ cạp xuống gấu, mỗi hàng dùng cùng khoảng V. Khi ren bị kéo dài, điều chỉnh tỉ lệ đảo UV của viền theo bề rộng thật. Hạn chế thêm bề dày vào toàn bộ váy nếu chỉ nhìn thấy mép.
- Nhóm `Front` đánh dấu một đỉnh gần giữa mặt trước (−Y) để đặt nơ. Dùng hướng pháp tuyến và hai đỉnh lân cận để định hướng. Nơ cứng có thể theo xương chậu, tua rủ cần khớp riêng. Nhóm đánh dấu tự nó không giữ phụ kiện khi vải chuyển động.

## Chẩn đoán bằng ba tư thế

| Tư thế | Dấu hiệu | Chỗ cần sửa trước |
| --- | --- | --- |
| Nâng tay và gập khuỷu | Nách kéo theo ngực hoặc cổ tay áo bẹp | Tách vùng truyền trọng số, chỉnh vòng đỉnh phía trong khớp. |
| Bước rộng, xoay hông | Đùi lộ qua rãnh váy | Kiểm tra mặt trong ở đáy nếp, tăng khoảng hở hoặc san trọng số vạt. |
| Ngồi rồi đứng dậy | Ren tách thân, nơ nổi | So đường nối đỉnh, thứ tự modifier và xương mà phụ kiện đang theo. |

Kiểm tra một vòng UV bằng họa tiết ô vuông. Với `n = folds × samples`, phải có đúng hai vòng biên tổng cộng `2 × n` cạnh, kể cả khi có ren. Số tứ giác là `n × rows` cộng thêm `n` nếu có viền. Khi xuất game, mở lại tư thế gập để xác nhận phần biến dạng đã được chuyển sang loại chuyển động mà bộ tải hỗ trợ.
