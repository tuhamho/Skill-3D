---
name: nhan-vat-game-3d
description: "Dựng, tối ưu hoặc đưa nhân vật anime và chibi vào game từ ảnh, mẫu Blender hoặc GLB, gồm tạo nhân vật theo phong cách Yuki của Làng Anh Đào. Dùng khi cần giữ nét mặt, dựng tóc và trang phục theo dáng, sửa vật liệu nhìn như nhựa, gắn xương, khử trượt chân hoặc kiểm tra hoạt ảnh sau khi xuất GLB. Tập trung vào nhân vật có thể điều khiển trong game."
---

# Từ mẫu nhân vật đến nhân vật chơi được

Chọn phần người dùng cần. Một yêu cầu sửa mắt không đòi dựng lại cơ thể. Khi người dùng chỉ hỏi phương pháp, giải thích bằng ví dụ phù hợp. Giữ nguyên dữ liệu gốc, danh tính nhân vật, tên xương và các liên kết mà game đang dùng.

## Chọn điểm xuất phát

Khi được yêu cầu tạo nhân vật như Yuki của Làng Anh Đào, đọc [Phong cách Yuki](references/phong-cach-yuki.md). Chọn giữa làm biến thể từ mẫu được phép dùng và thiết kế người mới có cùng phong cách. Nếu chưa có mẫu, có thể dùng các tỉ lệ và đặc điểm trong tài liệu để định hướng.

- **Ảnh hoặc bản vẽ.** Nhận diện đặc điểm tạo nên nhân vật ở cự ly chơi. Ghi phần quan sát được và phần suy ra, nhất là độ sâu mặt, ngôi tóc và mặt sau. Đọc [Dựng hình, tóc và vật liệu](references/dung-hinh.md). Có thể dùng Anime Character Studio khi đã có sẵn và cần dựng mặt trong Blender.
- **GLB hoặc tệp Blender.** Kiểm tra tư thế nghỉ, trục, chiều cao, ảnh, xương, biểu cảm và chuyển động trước khi sửa. Thử giảm lưới trên một bản riêng, chụp cùng góc để so. Xem [Gắn xương và thử chuyển động](references/rig-va-chuyen-dong.md).
- **Một nhóm nhân vật.** Tách phần dùng chung như tên khớp và bộ chuyển động khỏi tỉ lệ khuôn mặt, đường viền tóc, hình tay áo, trang phục và phụ kiện riêng. Đặt các nhân vật cạnh nhau dưới cùng ánh sáng, thu nhỏ về cỡ trong game để thử phân biệt.

## Công cụ kèm theo

Các đường dẫn dưới đây tính từ thư mục skill. Dùng đường dẫn tuyệt đối khi đang đứng trong dự án. Đặt đường dẫn GLB trước các tùy chọn. Dùng Python 3.10+ với thư viện chuẩn.

```sh
python -B -X utf8 scripts/inspect_glb.py source.glb
python -B -X utf8 scripts/inspect_glb.py actor.glb --offline --weights --clips Idle Walk Run
```

Mỗi tệp trả một dòng JSON. Lệnh trả mã 1 nếu có vấn đề. Chỉ yêu cầu tên clip mà game thật sự gọi. `--skin` cần ít nhất một mesh gắn với bộ xương. `--weights` kiểm tra thêm chỉ số khớp và tổng trọng số từng đỉnh trên phần có skin. Với dữ liệu nén Draco, Meshopt, sparse hoặc ngoài tệp, hãy giải mã trước khi đo trọng số. `--offline` phát hiện URI ngoài trong danh sách ảnh và bộ đệm.

Số tam giác được cộng theo từng primitive trong định nghĩa mesh, trước khi nhân bản và chọn mức chi tiết. `morph_targets` cộng theo mesh nên cùng một biểu cảm có thể được tính nhiều lần. Công cụ không phát hiện được chân trượt, tay áo xuyên thân hay khuôn mặt sai. Xem lại mô hình trong phần mềm đích.

Khi dựng tóc, [tapered_lock.py](scripts/tapered_lock.py) tạo lọn cong có tiết diện, màu đỉnh, UV và trọng số xương tùy chọn. Ví dụ ở phần dựng hình. Đây là một công cụ dựng từng phần. Phải đặt đường cong theo hộp sọ và chỉnh kiểu tóc của mẫu.

## Tiêu chí bàn giao

1. Kiểm tra chính diện, nghiêng, sau lưng và góc ba phần tư, cả cận mặt lẫn camera người chơi. Đối chiếu đường chân tóc, trục mắt, cằm, vai, bàn chân và bóng chân.
2. Chạy những chuyển động sẽ dùng. Thử chuyển trạng thái giữa chừng, kiểm tra tiếp đất, tì gót, tóc và váy. Khi có góc nhìn khác lúc ngồi, kiểm tra riêng điểm nối tay áo và vùng bị camera cắt.
3. Mở lại bản đã lưu trong phiên sạch. Nạp GLB bằng chính bộ tải của game, thử các hành động và thao tác chọn nhân vật. Ghi rõ thông số đã đo, sai lệch còn thấy và phần chưa kiểm tra. Chỉ tạo các định dạng người dùng cần.
