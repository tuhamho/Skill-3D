---
name: canh-game-threejs
description: "Dựng hoặc nâng cấp bản đồ khám phá 3D phong cách hoạt hình trong Three.js, từ đường đi, nhà, cây, cỏ, hồ đến nội thất. Dùng khi cần làm môi trường đồng bộ với nhân vật, xử lý vật che camera, giảm giật lúc di chuyển và kiểm chứng hiệu năng cảnh WebGL."
---

# Dựng bản đồ quanh người chơi

## Bắt đầu ở tầm mắt khi chơi

Đặt nhân vật thật cạnh cửa, ghế, hàng rào và bậc thềm để chốt tỉ lệ. Chọn một tuyến đi đại diện. Chụp lại lúc xuất phát, khi tới đích và lúc xoay nhìn về sau. Ghi độ phân giải thật, chất lượng, số nhân vật và thời gian khung hình trước khi thay đổi. Xem [Cách đo và tìm điểm nghẽn](references/do-hieu-nang.md) nếu có vấn đề hiệu năng.

1. **Điểm đến.** Chốt đường đi, vùng va chạm, chỗ tương tác và khoảng xoay máy. Dùng cùng mốc tọa độ cho cửa, chỉ dẫn và tìm đường. Biển hiệu, ánh sáng và đường dẫn mắt phải giúp người chơi biết đi đâu từ xa.
2. **Chất liệu chung.** Đặt nhà và cây dưới ánh sáng dùng cho nhân vật. So vùng sáng nhất, sắc bóng râm, độ nét cạnh và tỉ lệ hoa văn. Dùng màu chủ đạo của từng khu để phân biệt nơi chốn. Giữ tương phản mạnh ở đường vào và vật có thể tương tác.
3. **Khoảng cách.** Dành hình học cho chỗ tạo hình bóng hoặc thị sai khi đi ngang. Có thể đưa chi tiết bề mặt lặp vào ảnh vật liệu và dùng toàn cảnh cho đường chân trời ngoài vùng đi được. Xem [Từng lớp cảnh và tuyến thử](references/lop-canh.md) khi dựng kiến trúc, cây cỏ, nước hoặc phòng.
4. **Tối ưu có đối chiếu.** Đo riêng lúc đứng, chạy, xoay, vào phòng và thao tác cận cảnh. Thử từng thay đổi trên cùng tuyến. Giữ những thay đổi cải thiện số đo mà vẫn đọc được mặt, đường đi và điểm tương tác. Thử cả lần tải lạnh và lượt chơi tiếp theo.

## Nghiệm thu

Đi thủ công và thử dẫn đường tự động nếu có. Quay ngược lại qua cửa, đổi nhân vật, xem ở camera thấp và cao, thử trên màn hẹp, kiểm tra lưu và quay lại. Vật bị ẩn để nhường camera vẫn phải có va chạm và trạng thái đúng. Với game ngoại tuyến, mở chính gói phát hành khi ngắt mạng. Ghi rõ khu nào có nội thất, khu nào chỉ trang trí và thiết bị thật đã thử. Phân biệt tốc độ quan sát được với mục tiêu.
