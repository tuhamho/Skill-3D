---
name: game-optimization
description: "Đo và tối ưu tốc độ game, FPS, thời gian khung, CPU, GPU, RAM, tải cảnh và dung lượng phát hành. Dùng khi game giật, hao pin, nóng máy, tăng bộ nhớ, mở chậm hoặc cần so chi phí trước và sau thay đổi."
---

# Tối ưu hiệu năng game

## Lập phép thử có thể lặp lại

Chọn điểm nghẽn người chơi nhìn thấy. Đo trước khi sửa. Giữ cùng máy, nguồn điện, bản dựng, độ phân giải nội bộ và hệ số điểm ảnh, giới hạn tần số, góc máy, số NPC, seed và tuyến đi. Tách khởi động lạnh, nạp lại, bước vào vùng mới, chạy liên tục và khi đứng yên. Tắt ghi hình và công cụ đo nặng trong lượt lấy số chính. Đếm khung thực sự vẽ, loại khoảng ẩn tab và báo lượng mẫu. So cả đường dài và đoạn xấu nhất.

Dùng [budget.mjs](scripts/budget.mjs) khi đã có khoảng giữa các khung theo ms và ảnh chụp bộ nhớ sau mỗi lần trở về cùng cảnh. Các số byte truyền vào phải cùng định nghĩa. Đo bộ nhớ heap, số texture, buffer GPU và RAM tiến trình thành chuỗi riêng. Không cộng chồng các miền nhớ.

```js
import {budget, compare} from './scripts/budget.mjs'
const a=budget({intervals:[16,17,17,42], memory:[8000,8010,8040], bytes:51000})
const b=budget({intervals:[16,16,17,20], memory:[7900,7900,7910], bytes:48000})
console.log(compare(a,b))
```

Ví dụ ngắn chỉ minh họa định dạng. So nhiều lượt, ghi cả độ biến thiên. P95 từ ít mẫu rất nhạy với một khung. Xu hướng bộ nhớ tăng có thể do bộ đệm đang đầy dần. Chờ ổn định, kiểm tra đối tượng còn được giữ sau nhiều vòng trước khi kết luận rò rỉ.

Phân vị lấy theo thứ tự tăng dần, làm tròn lên vị trí n × p. FPS tính từ tổng thời gian, không lấy trung bình FPS từng khung. Mặc định `target` bằng 60, chỉ đếm khung chậm khi vượt 1000 / target thêm hơn 0,25 ms để giảm ảnh hưởng làm tròn. `worstIndex` tính từ 0. `bytesPerCycle` là độ dốc đường hồi quy theo số vòng, cần ít nhất ba điểm cách nhau một vòng. Chênh lệch là sau trừ trước. Dữ liệu không có trả về null. Với kết quả của auto-qa-fix, truyền riêng `report.runs[i].metrics[j].intervalsMs` vào intervals để đo nhịp trình duyệt.

## Tìm nguyên nhân bằng thử nghiệm đối chứng

- Hạ riêng độ phân giải nội bộ. Nếu cải thiện, đo độ phủ lá, lớp trong suốt, bóng, phản chiếu và hậu kỳ. Tắt từng nhóm. Xác nhận bằng công cụ đo GPU nếu có. Dùng truy vấn bất đồng bộ, bỏ số đo khi thiết bị báo disjoint.
- Giữ hình và tạm tách lần lượt AI, tìm đường, hoạt ảnh, vật lý và cập nhật vùng. So thời gian main thread, tác vụ dài, cấp phát và thu gom rác. Giảm công việc theo khoảng cách nhưng giữ va chạm, điểm mốc và tính đúng của thời gian. Xác nhận chi phí cập nhật ma trận sau khi gộp draw call.
- Với giật ở lần đầu, tách đọc tệp, giải nén, xử lý ảnh, tải lên GPU và biên dịch chương trình. Chuẩn bị tài nguyên dùng sắp tới trong khi còn ngân sách. Đếm các bản sao CPU còn sống. Texture RGBA8 tốn khoảng rộng × cao × 4 byte ở mức đầu, thêm gần một phần ba khi có chuỗi mip đầy đủ của ảnh vuông lớn. Đo theo định dạng thật trên GPU.
- Tìm tài sản trùng và phần tệp ít được dùng. So byte gói tải, byte sau giải nén và bộ nhớ hoạt động. Thử nén, giảm ảnh nhỏ, chia tải hoặc mức chi tiết trên bản sao. Mở lại gói phát hành, kiểm tra ngoại tuyến khi cần và so ảnh mắt, tóc, UI, bóng ở hai khoảng cách. Báo cả đánh đổi và giới hạn thiết bị đã thử.
