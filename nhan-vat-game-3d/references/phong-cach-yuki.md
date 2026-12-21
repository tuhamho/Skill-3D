# Dựng nhân vật theo phong cách Yuki

Yuki của Làng Anh Đào bắt đầu từ một GLB tĩnh do người dùng cung cấp. Gương mặt, tóc và phần lớn trang phục đã có trong tệp. Dự án làm lại lưới ở mức phù hợp với game, thêm bàn tay, gắn xương và diễn hoạt. Tách rõ hai yêu cầu sau để chọn cách dựng.

## Giữ đúng Yuki hoặc làm một biến thể của mẫu có sẵn

Nếu người dùng đã cung cấp mẫu trong dự án, tìm `Yuki.blend`, `Yuki.glb` và `Yuki-3D.jpg` trong thư mục bàn giao hoặc `studio/production` và `docs` của bản nguồn. Chỉ dùng tài sản được phép dùng cho việc đang làm.

- Với phiên bản có thể chơi, ưu tiên bản đã gắn xương. Tạo bản làm việc riêng và giữ bản gốc. So ảnh chính diện, bên, sau và ba phần tư khi chạy.
- Với GLB tĩnh, kiểm tra tư thế nghỉ. Trên mẫu nguồn của Yuki, mặt, tóc, cơ thể và vải dùng chung ảnh màu. Giữ bản sao UV theo góc mặt. Tách vùng váy và chân để truyền trọng số. Đừng đổi màu toàn bộ vật liệu nếu chỉ muốn đổi tóc. Dùng mặt nạ theo vùng UV hoặc nhóm mặt đã kiểm tra.
- Mẫu trong game có mesh `YukiDress` và `YukiHands`. Kiểm tra phần đầu tay cũ còn nhô ra sau khi lắp tay mới. Bàn tay khi ngồi đánh cờ được điều khiển trong engine. Chớp mắt của Yuki dùng shader trong game. Xuất riêng GLB không tự mang theo hai hiệu ứng này.
- Nếu có bộ nguồn Làng Anh Đào, tham khảo `studio/yuki.py` cho rig, `studio/motion.py` cho chuyển động, `performers.js` cho vật liệu và chớp mắt. Các tọa độ cắt và tên mesh trong mã đó chỉ dành cho đúng mẫu gốc.

## Thiết kế một nhân vật mới có cùng nét tạo hình

Dùng dáng và sắc độ của Yuki làm chuẩn. Xác định những gì người dùng muốn giữ và những gì làm nên nhân vật mới. Nếu chỉ có mô tả, làm rõ phần được sáng tạo, tránh hứa khôi phục chính xác phần không thấy được.

1. **Dáng.** Dựng khối đầu tròn, hàm gọn, vai nhỏ và chân thon. Từ ảnh chính diện, phần đỉnh tóc đến cằm chiếm khoảng một phần sáu chiều cao toàn thân. Đặt mắt ở nửa dưới khuôn mặt. Xoay nghiêng để giữ độ sâu trán và sau sọ.
2. **Mặt.** Mắt lớn màu chàm gần đen, viền mi trên rõ, vùng phản sáng nhỏ. Giữ chuyển sắc mềm ở mí dưới, má hồng rất nhẹ, mũi và miệng nhỏ. Tránh viền đen dày quanh cả khuôn mặt. Thử mặt khi đầu rộng khoảng 80–120 pixel trong game.
3. **Tóc.** Lấy khối tóc bạc ngả tím chạm vai, mái bằng hơi cong theo trán, hai lọn ôm má, đường ngọn lệch nhẹ ở gáy. Bắt đầu từ vòm tóc kín, thêm mảng mái rồi mới thêm sợi con. Cho một phần tóc tách khỏi vai khi xoay đầu.
4. **Vải.** Giữ bảng màu sáng, ít bão hòa, có mảng đậm nhỏ để dẫn mắt. Ở mẫu Yuki, nơ nâu sẫm và hàng cúc neo ánh nhìn giữa áo trắng. Tay phồng bo hồng, váy phủ lệch để lộ lớp bèo trắng, tất tối và giày nâu tạo nhịp sáng tối. Với nhân vật mới, có thể thay nơ bằng trâm, đổi kiểu váy hoặc tông tóc mà vẫn giữ cấu trúc đậm nhạt.
5. **Thử dáng.** Kiểm tra đứng thả tay, vẫy, đi, chạy, nhảy và ngồi nếu có. Nhìn riêng phần nối tóc với vai, cổ tay với bo áo, và vạt váy phía trước khi gối nâng. Khi cần dựng từ ảnh bằng Blender, có thể dùng thêm Anime Character Studio. Dùng Gait Motion khi cần chuyển một chu kỳ bước sang rig mới.

### Mốc đo trên bản Yuki của game

Các mốc dưới đây lấy từ tư thế nghỉ chữ T trong GLB đã gắn xương, Y hướng lên. H là khoảng từ đế giày đến đỉnh tóc, khoảng 1,714 đơn vị ở bản này. Đây là mốc dựng hình tương đối của một mẫu, không mô tả chiều cao của người thật.

| Mốc | Tỉ lệ theo H |
| --- | --- |
| Tâm xoay đầu tính từ sàn | 82,4% |
| Khớp vai tính từ sàn | 76,6% |
| Khoảng giữa hai khớp vai | 15,5% |
| Khớp hông giữa tính từ sàn | 54,6% |
| Khớp gối tính từ sàn | 29,9% |
| Khớp mắt cá tính từ sàn | 5,3% |

Mốc tâm xoay đầu khác điểm cằm. Dùng tỉ lệ như khởi điểm khi dựng dáng mềm tương tự. Nếu mẫu mới có tỉ lệ khác, đặt xương theo khớp thật của mẫu đó.

### Lệnh mẫu

**Từ ảnh.** Dùng `$anime-character-studio` và `$nhan-vat-game-3d` để dựng một nhân vật mới theo phong cách Yuki từ ảnh kèm theo. Giữ dáng nhỏ nhắn, nét mặt mềm và chất vải mờ. Đổi mái tóc và trang phục theo ảnh. Cho xem bốn góc, sau đó xuất Blender và GLB có chuyển động.

**Từ tệp.** Dùng `$nhan-vat-game-3d` để tạo biến thể trên bản sao của Yuki.blend. Giữ mặt, xương và các chuyển động sẵn có. Chỉ đổi phần tóc và áo theo mô tả. Kiểm tra lại khi vẫy tay và chạy.
