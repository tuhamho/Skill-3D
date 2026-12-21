# Dựng một nhân vật nhận ra được khi xoay người

## Khóa hình dáng trước khi làm chi tiết

Chọn một ảnh chuẩn cho mỗi thông tin. Đo chiều cao đầu từ cằm đến đỉnh sọ, tách riêng tóc, tai và mũ. Đặt vạch ngang qua mắt, cằm, vai, khuỷu, eo, đầu gối và đế giày. Dùng cùng chiều cao đầu để đặt các vạch ở góc bên. Nếu phối cảnh hai ảnh khác nhau, giữ một bộ mốc và thử lại bằng camera gần góc ảnh gốc. Với một ảnh chính diện, phần sau đầu và độ nhô mũi vẫn cần suy ra.

Dựng khối sọ, hàm, cổ, lồng ngực, hông và tứ chi. So hình bóng khi nhìn thẳng, nhìn ngang và quay 45°. Kiểm tra cằm có bị nhọn khi nhìn nghiêng, gáy có đủ chỗ cho tóc, và bàn tay có chạm đúng vật ở tầm camera chơi. Khi người dùng muốn dáng nhỏ nhắn kiểu anime, dùng chính tỉ lệ trong ảnh. Chỉ phóng đại đầu và thu ngắn chi khi cần đúng phong cách chibi đó.

## Mặt và ánh sáng

- Đặt vòng lưới quanh mắt và miệng để mí có thể đóng. Cho lòng mắt, mống mắt và đường mi theo cùng độ cong. Xem ở góc gần thái dương để phát hiện đường mi nổi hoặc chìm. Tạo biểu cảm khi lưới cơ sở còn giữ nguyên thứ tự đỉnh.
- Thử một màu trung tính để phân biệt lỗi hình khối với lỗi ánh sáng. Sau đó cho mống mắt một viền tối, bóng mi trên, sắc sáng phía dưới và đốm phản chiếu cùng hướng ở hai mắt. Kiểm tra khi chớp và khi nhìn xuống.
- Nếu da và vải bóng nhựa, tắt từng lớp phản xạ để tìm nguồn. Kiểm tra quy ước sRGB của ảnh màu, dữ liệu tuyến tính cho độ nhám, pháp tuyến và việc chuyển màu hai lần. Với da, vải và tóc nhuộm, thử độ kim loại bằng 0, điều chỉnh độ nhám riêng, thêm sắc ấm ở má và rìa tai. Giữ điểm sáng mạnh cho vật cần sáng như mắt hoặc kim loại. Một màu sáng bị cháy cũng có thể do đèn hay phơi sáng.
- So cùng một khuôn mặt ở sân nắng và phòng trong nhà. Hạn chế tăng tương phản toàn cảnh để chữa riêng vùng mắt. Nếu dùng shader riêng, kiểm tra lại GLB bằng trình đọc phổ thông vì shader trong game có thể không đi kèm tệp.

## Tóc có độ dày

1. Dựng lớp tóc ôm sọ, đặt đường chân tóc trước và sau ở độ cao riêng. Chia thành mái, hai bên thái dương, tóc gáy, phần buộc và vài lọn rời có chủ ý.
2. Vẽ đường tâm từng lọn lớn. Mỗi mốc có độ rộng, bề dày và độ xoắn. Mở rộng sau chân tóc, thu dần về ngọn. Giữ tiết diện dẹt nhưng đủ dày để tóc còn hiện ở góc bên. Xen kẽ độ dài, tránh các chóp cùng nằm trên một vòng.
3. Đặt sắc tối ở chân và lớp khuất, sắc chuyển theo chiều mọc. Ngắt dải sáng giữa các lọn, chỉ giữ vài nét chính ở khoảng cách chơi. Dùng xương để ngọn theo sau chuyển động đầu một chút. Kiểm tra đặc biệt khi quay gấp và cúi xuống.

### Ví dụ dùng Blender

Trong script chạy bên trong Blender, thêm đường dẫn tuyệt đối tới thư mục `scripts` của skill vào `sys.path` rồi nhập hàm dưới đây. Các tọa độ mẫu minh họa một lọn độc lập trong hệ Blender Z hướng lên, mặt nhìn về −Y. Đổi theo kích thước đầu thực tế. Khi gắn armature, dùng tọa độ cục bộ ở tư thế nghỉ của armature.

```python
from tapered_lock import add_lock

# x, y, z, nửa rộng, nửa dày, góc xoắn tính bằng độ
profile = [
    (.015, -.010, 1.60, .015,  .006,   0),
    (.052, -.040, 1.56, .022,  .009,  10),
    (.071, -.040, 1.42, .012,  .006, -18),
    (.058, -.060, 1.38, .0007, .0004, -28),
]
lock = add_lock("Mai.01", profile, palette=("743C61", "D4769F", "FFBDD1"))
```

`front` là hướng mặt trước của tiết diện đầu. `sides` điều chỉnh số cạnh mỗi vòng, `steps` điều chỉnh độ mịn giữa hai mốc. Với nhiều lọn, truyền `material=lock.data.materials[0]` để dùng lại vật liệu đọc thuộc tính `Tint`. Nếu có sẵn xương phù hợp, thêm `rig=armature, bones=("Head", "Tip")` ngay khi gọi hàm. Trọng số chuyển theo chiều dài lọn, cần chỉnh nếu khớp đặt lệch. Kiểm tra chỗ uốn gắt vì hai vòng liền nhau có thể xuyên nhau. Hàm tạo mesh trong cảnh hiện tại và để bước lưu cho người dựng.

## Trang phục và biến thể

Dựng áo theo các mặt cắt vai, ngực, eo và hông. Theo dõi khoảng hở với thân khi thở và xoay người. Thêm nếp lớn từ điểm kéo căng, viền và nơ ở vùng dễ nhìn. Ưu tiên hình dáng của cổ, tay áo, gấu và giày trước hoa văn nhỏ. Chuyển nét trang trí rất mảnh sang màu đỉnh hoặc ảnh khi bị nhấp nháy từ xa.

Trong Làng Anh Đào, Hana có hai đuôi tóc và tay áo xòe. Luna nhận ra nhờ tai cáo, bím và đuôi. Sora có mũ cùng cổ áo thủy thủ. Có thể giữ chung vị trí khớp chính và thay riêng hình cắt tóc, phụ kiện, tỉ lệ mặt, màu mắt và đường may. Các ví dụ này minh họa cách phân biệt nhân vật, không ấn định mẫu cho dự án mới.
