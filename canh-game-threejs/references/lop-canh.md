# Xây từng lớp và kiểm tra trong lúc đi

| Khu vực | Dành hình học cho | Có thể đơn giản hóa | Cách thử |
| --- | --- | --- | --- |
| Nhà và cửa | Mái đua, nẹp, bậc, khung cửa, hiên, biển | Họa tiết tường, vân gỗ, ô cửa xa | Đi chéo sát tường, thử hai mép cửa, xem từ phía quay về. |
| Cây và vườn | Thân thuôn, nhánh chính, các khối tán lệch nhau, cụm hoa sát đường | Bó lá cắt theo alpha, cỏ cụm và lớp cỏ nền | Xoay ngang và nhìn từ dưới lên, tìm mép vuông, lớp phẳng, nhấp nháy hoặc tán che lối. |
| Đường và cầu | Gờ, đầu cầu, lan can, cọc và chỗ đổi cao độ | Đá lát, vệt đất, bóng tiếp xúc tĩnh | Chạy chéo lên dốc và nhảy ở mép. So chiều cao chân với mặt cầu khi đi hai chiều. |
| Nước và bến | Mép bờ, thuyền, cầu tàu và gợn gần | Ánh phản chiếu xa, dãy núi ngoài vùng khám phá | Kiểm tra đường nối bầu trời, mặt nước xuyên sàn và vật nổi khi đổi góc. |
| Nội thất | Cửa, bàn, ghế, vật có thể chạm ở tầm mắt | Sách và đồ trang trí lặp, ánh sáng nền tĩnh | Tới ghế bằng đường thật, đổi giữa camera đi lại và ngồi, kiểm tra góc gần cửa sổ. |

## Đặt cây cỏ có chủ đích

Từ dữ liệu đường và nhà, tính vùng cấm ở cửa, chân bậc, vị trí sinh nhân vật và vật sưu tầm. Dùng hạt giống cố định để đặt cụm. Thay đổi kích thước, hướng và sắc độ giữa các cụm, giảm mật độ tại rìa đường. Khi đổi mức chi tiết, dùng cùng vị trí gốc. Giữ vài cây mốc có hình dáng riêng.

Tạo độ sâu tán bằng nhiều lớp kích thước và hướng khác nhau. Với lá dùng ảnh cắt nền, so thử alpha test, làm mịn biên khi có MSAA và vật liệu trong suốt. Đếm số lớp phủ lên cùng vùng màn hình. Lớp trong suốt rộng có thể tốn thời gian ngay cả khi ít tam giác. Đưa gió về 0 ở chân cỏ và gốc cành. Mở rộng biên kiểm tra camera theo biên độ gió.

## Bóng và camera

Giữ bóng tiếp đất của nhân vật dưới nhiều góc. Nếu ánh sáng cố định, tính trước phần bóng của cảnh tĩnh. Khi tính bóng tĩnh, dùng đầy đủ vật cản thích hợp kể cả các vật tạm ẩn do camera. Chỉ cập nhật bóng động ở nơi có nhân vật di chuyển hoặc vật thay đổi.

Kiểm tra đoạn từ điểm nhìn đến vai hoặc đầu nhân vật khi đi sau nhà, dưới mái và tán. Điều chỉnh khoảng camera hoặc làm mờ vật cản theo nhóm. Chừa khoảng trễ trước khi hiện lại để không nhấp nháy ở rìa. Đo việc đọc biển hiệu và nút tương tác khi camera thấp.

## Ví dụ tuyến thử

Trong Làng Anh Đào có thể đi từ cổng đến hội quán, qua cầu sang đảo Cối Xay, quay về bến rồi ngồi chơi cờ. Mỗi đoạn kiểm tra một lỗi khác nhau. Cổng cho biết đích có dễ nhận ra. Cầu cho biết mặt sàn và va chạm có khớp. Từ bến nhìn ngược lại sẽ thấy lỗi chuyển mức chi tiết. Ngồi cạnh bàn cho biết renderer cảnh ngoài có còn chạy ngầm và tài nguyên có tăng sau mỗi lượt vào ra hay không. Thay các mốc bằng địa điểm tương đương trong dự án đang làm.
