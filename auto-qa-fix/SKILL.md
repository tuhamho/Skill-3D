---
name: auto-qa-fix
description: "Tự chạy thử, thao tác, chụp ảnh, đọc lỗi, khoanh vùng, sửa mã khi được yêu cầu và kiểm tra hồi quy cho web, game và giao diện ứng dụng. Dùng khi muốn Codex tự tìm lỗi từ hành vi hoặc hình ảnh, kể cả lỗi chỉ xuất hiện khi chơi. Với yêu cầu chỉ kiểm tra hoặc giải thích thì không sửa."
---

# Tự kiểm tra và sửa lỗi

## Xác định điều có thể kiểm chứng

Bám theo thao tác và trải nghiệm người dùng nêu. Viết một tình huống ngắn có điểm bắt đầu, thao tác, dấu hiệu kết thúc, điều mong đợi và một trường hợp lân cận cần giữ. Đọc lệnh chạy, bộ kiểm thử, trạng thái thay đổi của dự án và cách tạo bản dựng. Nếu người dùng chỉ yêu cầu kiểm tra, kết thúc ở bằng chứng và nguyên nhân. Nếu họ yêu cầu tự sửa, tiếp tục qua bước sửa và thử lại trong phạm vi đó.

Chạy bản cục bộ hoặc môi trường thử đã được phép. Dùng hồ sơ tạm, tài khoản thử và dữ liệu có thể khôi phục. Tách các thao tác gửi thật, thanh toán, xóa, đăng công khai hay thay đổi dữ liệu thật ra khỏi vòng lặp. Không đưa ảnh chứa thông tin riêng, mã phiên hay tệp ghi hình vào kho mã. Khi lỗi chỉ xảy ra trong bản đóng gói, thử chính bản đó trước khi kết luận.

## Chạy và tự xem

- Với web hoặc game chạy trên trình duyệt, dùng bộ kiểm thử của dự án. Khi cần thu thập bằng chứng lặp lại, xem [cách chạy và định dạng kịch bản](references/kich-ban.md) và dùng [probe.cjs](scripts/probe.cjs). Công cụ chụp và đo. Codex đọc kết quả, xem ảnh, sửa mã rồi gọi lại công cụ.
- Với game gốc, dùng chế độ thử, ghi hình hoặc chụp khung của engine và công cụ điều khiển ứng dụng có sẵn. Lấy nhật ký của đúng lần chạy. Nếu chỉ có mã và không mở được giao diện, chạy phần kiểm chứng được và ghi rõ phần chưa quan sát.
- Giữ cùng bản lưu, kích thước, mật độ điểm ảnh, ngôn ngữ, thiết lập đồ họa, hạt giống và góc máy. Chờ tín hiệu sẵn sàng như khung đầu tiên đã vẽ hoặc nước cờ thực sự đã xảy ra. Khi lỗi phụ thuộc AI, ghi chính xác lịch sử. Tách lần AI tự chơi khỏi lần dựng lại để soi lỗi.
- Mở và **nhìn** ảnh trước thao tác, lúc có lỗi và sau khi kết thúc. Xem cả khung lẫn vùng cắt, tránh bỏ sót lỗi chữ, trạng thái nút, tràn màn hình, bàn tay xuyên vật hay màn hình trắng dù tiến trình kết thúc thành công. Đối với chuyển động nhanh, xem dải ảnh hoặc video và đo tọa độ theo từng bước mô phỏng. Chụp ảnh liên tiếp có thể làm chậm game.

## Sửa và kiểm tra lại

1. Tách lỗi sản phẩm, lỗi công cụ và lỗi môi trường. Ví dụ khi chạm sau động tác vuốt, ghi lần nhấn, nhả, hủy, phần tử nhận và sự kiện kích hoạt. Kiểm tra cả trường hợp bỏ sự kiện lẫn kích hoạt hai lần. Khi chỉ một kích thước bị, đối chiếu vùng hiển thị với vùng nhận chạm.
2. Tạo phép thử nhỏ **thất bại vì đúng nguyên nhân**. Xác định nguồn sai bằng một thay đổi có thể đảo ngược. Sửa mã nguồn nhỏ nhất giải quyết nguyên nhân, giữ các thay đổi sẵn có của người dùng. Dựng lại nếu trang đang dùng bản đã ghép. Không sửa tệp đầu ra thay cho nguồn khi có quy trình dựng.
3. Chạy lại kịch bản cũ trong thư mục mới. Đối chiếu kết quả, mở ảnh sau sửa. Thử thêm một biên và một luồng liên quan, ví dụ đảo thứ tự chọn nhân vật, vào lại màn hình, dùng phím rồi chạm, hoàn tác giữa lúc máy đang đi. Kiểm tra các bài thử liên quan của dự án. Đừng xóa kiểm tra, nới ngưỡng, đổi ảnh chuẩn hoặc ẩn nhật ký để đạt.
4. Nếu còn sai, dùng bằng chứng mới để đổi giả thuyết. Nếu cùng lỗi lặp lại mà không có thêm thông tin, thu nhỏ tình huống hoặc thêm điểm đo trước khi thử tiếp. Dừng khi đạt tiêu chí, gặp phụ thuộc thực sự không thể giải quyết trong phạm vi hoặc cần một quyết định của người dùng. Giữ bằng chứng lần lỗi và lần xác nhận. Báo ngắn điều đã tái hiện, thay đổi, đường dẫn ảnh trước và sau, kết quả và phần chưa kiểm tra.
