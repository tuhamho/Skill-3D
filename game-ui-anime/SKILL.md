---
name: game-ui-anime
description: "Thiết kế hoặc sửa HUD, trình chọn nhân vật, menu, hộp thoại và trạng thái điều khiển theo phong cách anime cho game. Dùng khi UI che nhân vật, khó đọc, rối, tràn màn hình hoặc nhận thao tác sai khi chạm và dùng bàn phím."
---

# Giao diện game anime

## Bắt đầu từ cảnh thật

Chụp khung game sáng và tối ở cùng góc máy. Đánh dấu vùng cần thấy trong từng trạng thái. Khi khám phá là khuôn mặt, chân và hướng đi. Khi chơi cờ là 64 ô, tay với quân, đồng hồ và đối thủ. Khi sửa nhân vật là tóc, mắt hoặc đường viền áo đang chọn. Dành vùng ít tương phản cho thông tin phụ. Đặt nút chính gần vùng ngón cái chạm tới nhưng ngoài đường kéo camera. Với màn hẹp, chuyển HUD sang hai dải ngắn hoặc thu thông tin phụ vào ngăn mở được.

## Chọn hình thức

Lấy hai sắc trung tính và một màu nhấn từ trang phục. Dùng nền đặc đủ sáng dưới chữ nhỏ. Tách nhãn, giá trị và hành động bằng cỡ chữ và khoảng cách. Dùng một họa tiết lặp như nơ, ngôi sao hay hoa cánh tròn ở mép khung. Tránh viền lồng nhiều lớp, ánh sáng chạy liên tục và hiệu ứng làm mờ tốn chi phí trên toàn khung. Thử chủ động với tên tiếng Việt dài, dấu hỏi và ngã, cụm nhiều dòng và cỡ chữ lớn. Cho người chơi phân biệt lựa chọn bằng chữ hoặc dấu đánh dấu ngay cả khi mất màu.

Mở [mẫu chọn nhân vật ngoại tuyến](assets/selector.html) bằng trình duyệt. Mẫu minh họa lựa chọn tạm, xác nhận, hủy, phím mũi tên, Escape, trả tiêu điểm và bố cục tự co. Thay biểu tượng bằng chân dung dự án nếu đã có. Khi dùng engine gốc, giữ nguyên các trạng thái và thứ tự thao tác, chuyển đơn vị theo tỉ lệ UI của engine.

## Nối với trò chơi

1. Để engine giữ nhân vật đã chọn. Khi mở, sao chép thành lựa chọn tạm. Đổi mục chỉ thay phần xem trước. Xác nhận một lần khi tài nguyên sẵn sàng. Nếu tải chậm, đánh số yêu cầu để bỏ kết quả cũ. Nếu lỗi, giữ lựa chọn đang dùng và hiện thử lại.
2. Khi hiện hộp thoại, giải phóng các phím di chuyển đang giữ, ngừng quay camera và chặn thao tác đi xuyên xuống game. Khi đóng, bỏ qua sự kiện nhả đã mở hộp, khôi phục tiêu điểm và chỉ bật lại điều khiển ở trạng thái cho phép. Dừng sự kiện DOM không ngăn được bộ đọc phím toàn cục của engine, vì vậy cần kiểm tra trạng thái ở cả hai nơi.
3. Dùng nút và nhóm lựa chọn chuẩn. Với tay cầm, lập bảng hướng di chuyển tiêu điểm theo bố cục thực và xử lý lặp khi giữ. Đặt vùng bấm rộng khoảng 44–48 đơn vị giao diện rồi thử trên thiết bị. Tách ảnh trang trí khỏi vùng bấm. Tôn trọng vùng an toàn màn hình và tùy chọn giảm chuyển động.
4. Thử mở, đổi, hủy, mở lại, xác nhận và thoát bằng chuột, chạm và bàn phím. Thử ngang thấp, dọc hẹp, phóng chữ, tải thất bại và chuyển nhanh. Đối chiếu ảnh lúc bình thường, có tiêu điểm, bấm, bị khóa và đang tải. Kiểm tra số lần gọi hành động và vị trí nhân vật trước sau để phát hiện rò thao tác.
