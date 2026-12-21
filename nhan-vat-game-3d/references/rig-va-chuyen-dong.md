# Từ GLB tĩnh đến nhân vật chuyển động

## Giữ phần đã đẹp

1. Lưu bản gốc riêng. Ghi số mesh, tam giác, vật liệu, tên clip, xương, biểu cảm, ảnh ngoài và chiều cao đo theo trục thực. Nếu đã có rig hoạt động tốt, giữ bind pose và chỉ sửa phần liên quan.
2. Kiểm tra hai phía đường nối UV. Một vị trí có thể có nhiều bản sao đỉnh do UV hoặc pháp tuyến khác nhau. Có thể tính láng và truyền trọng số trên lưới hình học liền, giữ UV theo góc mặt rồi tách lại khi xuất. Tránh hàn hai lớp khác nhau như mi mắt với mắt hoặc váy với đùi.
3. Thử giảm lưới theo vùng. Bảo vệ viền mắt, khóe miệng, đường gãy tóc, đầu ngón, mép áo và khớp gập. So góc nghiêng cạnh bản gốc với cùng camera. Nếu đã có morph, sự thay đổi thứ tự hay số đỉnh đòi chuyển lại phần biến dạng tương ứng. Kiểm tra chớp mắt sau khi xuất.
4. Đo cả chi phí nhân bản, skinning, số lượt vẽ và độ phân giải ảnh. Ví dụ ở Làng Anh Đào, bản Yuki nguồn có 493.102 tam giác và không có xương. Bản dùng trong game có 87.728 tam giác gồm cả phần tay, 24 xương và 5 clip. Đây là kết quả riêng của mẫu đó.

## Xương và trọng số

- Đặt gốc điều khiển trên mặt đất, hông ở tâm xoay. Đặt vai, khuỷu, cổ tay, háng, gối, mắt cá theo khớp của mẫu. Dựng xương phụ ở phần cần độ trễ. Xác định tư thế gốc chữ T hoặc tay xuôi, trục quanh xương và phía trái phải theo nhân vật.
- Khi chuyển từ Blender Z hướng lên sang game Y hướng lên, kiểm tra thiết lập bộ xuất. Chỉ đổi trục một lần. Dùng một tư thế thử giơ tay trái và bước chân phải để phát hiện đảo bên.
- Với chân ẩn sau váy liền, thử tách thành phần liên thông dưới một lát cắt ngang phía dưới hông. Lấy mẫu ở mỗi cổ chân và vạt váy, kiểm tra ba vùng có thực sự tách biệt. Nếu cùng thành phần, đánh dấu thủ công theo mặt hoặc theo nhóm đỉnh. Tạo trọng số riêng cho vạt trước và sau, chuyển dần lên hông. Nếu gấu bị chân bên kia kéo, xem màu trọng số khi nâng từng gối.
- Làm mượt riêng từng vùng quanh khớp. Kiểm tra tổng trọng số, loại ảnh hưởng vô nghĩa, sau đó chuẩn hóa lại. Khi giới hạn bốn khớp mỗi đỉnh theo đích xuất, giữ các trọng số lớn nhất rồi chuẩn hóa. Nếu lượng tử hóa, bù chênh lệch làm tròn vào phần lớn nhất và kiểm tra lại.
- Đối chiếu cách đặt xương khi chuyển chuyển động giữa hai rig. Xác định hiệu chỉnh từ tư thế nghỉ nguồn sang đích, tính hướng trong không gian chung rồi đổi về hệ của xương cha. Chép trực tiếp góc cục bộ từ tay chữ T sang tay xuôi dễ khiến vai bật ngang.

## Đo chuyển động trong game

Với clip đi tại chỗ, tính pha bằng quãng đường nhân vật thực sự đi sau va chạm chia cho quãng đường một chu kỳ. Dùng cùng pha khi trộn đi và chạy nếu gót cùng chân chạm đất ở cùng pha. Với clip đã mang chuyển động gốc, chọn một nơi điều khiển dịch chuyển để tránh cộng hai lần. Có thể dùng Gait Motion nếu cần tạo chu kỳ cho rig mới.

Đo các đỉnh đế giày **sau biến dạng** ở cùng hệ tọa độ với mặt đường. Lấy mẫu cả giữa hai khóa. Khi đế tiếp đất, theo dõi cùng đỉnh qua hai khung liên tiếp, chuyển từ gót qua mũi khi bàn chân lăn. So vị trí ngang trong thế giới với mặt sàn, trừ chuyển động sàn nếu đứng trên bệ di động. Trong chu kỳ đi thường luôn có ít nhất một chân tì sàn. Pha cả hai chân rời đất có thể đúng khi chạy.

| Dấu hiệu | Cách tìm nguyên nhân |
| --- | --- |
| Đế lún dù xương cổ chân đúng | Đo vị trí thấp nhất ở đế thật theo góc gập bàn chân. Chỉnh độ cao hông và gối theo điểm tì. |
| Chân trượt khi tông vào tường | So tốc độ phát clip với quãng đường sau va chạm, kể cả khi quãng đường về 0. |
| Tóc hoặc tay áo giật ở vòng lặp | So vị trí lẫn vận tốc ngay trước và sau biên. Nếu tự nội suy quaternion, kiểm tra dấu giữa hai khóa kế tiếp. |
| GLB đứng im dù có clip | Xem tên track có trỏ đúng node, trọng số các action, tốc độ mixer và lời gọi cập nhật. |
| Sau khi thay nhân vật, camera hoặc lưu ván bị lệch | Dùng mốc ở mắt và vai, giữ ID cũ độc lập với thứ tự trong danh sách. |

Kiểm tra chuyển động lặp ở hai đầu chu kỳ. Với thao tác một lần, kiểm tra cách chuyển vào và ra thay vì ép hai đầu giống nhau. Mở lại bản Blender để kiểm tra ảnh đóng gói, modifier, action và biểu cảm nếu được yêu cầu. So lại GLB trong renderer của sản phẩm.
