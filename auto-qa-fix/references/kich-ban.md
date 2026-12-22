# Thu thập bằng chứng cục bộ

Chạy Node.js từ thư mục dự án đã có `playwright`, `playwright-core` hoặc `@playwright/test`. Có thể trỏ `QA_NODE_ROOT` đến thư mục dự án có các gói này. Mặc định dùng Chrome đã cài. Đặt `channel` thành `msedge` hoặc `bundled` nếu dùng Edge hoặc Chromium của Playwright. Dùng đường dẫn tuyệt đối tới script khi đã cài skill.

```sh
node /path/to/auto-qa-fix/scripts/probe.cjs plan.json checks/before
node /path/to/auto-qa-fix/scripts/probe.cjs plan.json checks/after
```

Thay các tên phần tử dưới đây bằng giao diện thật. Đường dẫn tệp tính từ kịch bản. Thư mục kết quả tính từ nơi chạy và phải là tên mới để giữ bằng chứng.

```json
{
  "target": "dist/index.html",
  "profiles": [
    {"name":"pc","width":1280,"height":800},
    {"name":"phone","width":360,"height":760,"touch":true}
  ],
  "steps": [
    {"do":"wait","selector":"#outfits"},
    {"do":"shot","name":"open"},
    {"do":"click","selector":"#hana"},
    {"do":"wait","selector":"#hana[aria-pressed=true]"},
    {"do":"text","selector":"#name","includes":"Hana"},
    {"do":"fits","selector":"main","vertical":true},
    {"do":"shot","name":"chosen","caption":"Sau khi chọn Hana"},
    {"do":"frames","count":60}
  ]
}
```

Mỗi cấu hình dùng phiên mới. Mỗi lỗi thao tác dừng cấu hình đó, thử chụp màn hình lỗi và tiếp tục cấu hình tiếp theo. Mở `index.html` cùng `report.json`. Mã thoát khác 0 khi có lỗi. Cảnh báo cần xem riêng. Không có lỗi tự động vẫn có thể có lỗi hình ảnh. Trang tệp chạy ngoại tuyến. Với máy chủ cục bộ dùng `http://127.0.0.1:PORT/...` hoặc localhost, cho phép tài nguyên cùng nguồn. Dùng máy chủ thử không ghi vào dữ liệu thật. Kiểm tra dữ liệu trên màn hình trước khi bật ghi hình.

## Thao tác

Thêm `vertical: true` cho `fits` để bắt cả tràn dọc và nút ngoài khung. Dùng cho hộp thoại cần hiện trọn, bỏ khi vùng được phép cuộn. Đặt `caption` cho ảnh nếu cần chú thích tiếng Việt. Trong `exercise`, thêm số đo bằng `item.metrics.push({kind:'Cổ tay', summary:'Góc lệch 6°', ok:true})` với giá trị tính từ mỗi lượt. `ok:false` đánh dấu lượt thất bại. Đưa chi tiết số liệu vào cùng đối tượng để lưu trong JSON. Chỉ dùng dữ liệu tuần tự hóa được và không có thông tin cá nhân.

- `wait` nhận selector và state của Playwright, mặc định visible. Đặt `timeout` ở gốc theo mili giây. Dùng dấu hiệu kết thúc thật trước `text` (chứa chuỗi), `attr` (name và value chính xác) hoặc `fits` (có kích thước, nằm ngang trong màn hình, không tràn chiều ngang). Phép đo này không phát hiện mọi lớp phủ.
- `click`, `tap`, `select` dùng selector. Với select truyền value. Dùng tap riêng trên profile có touch. `press` và `hold` nhận key, hold nhận thêm ms. `drag` nhận selector, from và to là cặp [x,y] tương đối 0..1, dùng chuột. Dùng `pause` có ms để lấy mẫu thời gian xác định.
- `shot` nhận name và tùy chọn selector để giới hạn vùng. `burst` thêm count 2–60 và gapMs. Mốc ms tính trước khi chụp, capturedMs sau khi chụp. Các ảnh là mẫu rời rạc. Đặt `video: true` ở gốc khi đã có FFmpeg tương thích của Playwright. Xem video trong báo cáo. Chạy lượt đo tốc độ riêng khi không ghi hình.
- `frames` lưu các khoảng requestAnimationFrame, p95, FPS và tùy chọn maxP95 theo ms. Đây là nhịp gọi của trình duyệt. Khi game chủ động bỏ khung, đo riêng sau lần vẽ cuối của mỗi khung game.
- Muốn so ảnh tĩnh, thêm `maxDiff` từ 0 tới 1 cho ảnh cần so và truyền `--baseline checks/approved`. Tên profile, thứ tự và tên ảnh phải khớp. Tolerance theo từng kênh màu, trường `tolerance` mặc định 12 trên 255. Điểm ảnh có kênh chênh vượt ngưỡng được đánh dấu hồng. Chọn ngưỡng sau khi đo độ nhiễu. Ảnh đầu vào bị lỗi chỉ dùng để xem thay đổi. Không lấy đó làm chuẩn duyệt.
- Khi cần chờ sự kiện trong game, nạp mô-đun từ mã kiểm thử do mình kiểm soát. `await run(plan, out, {dir, exercise: async ({page,profile,act,shot,item}) => { ... }})` thay danh sách steps bằng hàm cho mỗi profile. Dùng `await page.waitForFunction(...)`, `await act({do:'shot',name:'turn'})` hoặc `await shot('turn')` và các khẳng định của Node. Kiểm tra `report.ok` sau khi run trả về. Không dùng mã tùy ý đọc từ kịch bản bên ngoài.
