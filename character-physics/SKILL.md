---
name: character-physics
description: "Dùng khi tóc, vạt áo, khăn hoặc phụ kiện của nhân vật 3D cần đung đưa theo chuyển động và va chạm với cơ thể trong game. Hỗ trợ mô phỏng theo bước cố định, xử lý dịch chuyển tức thời và kiểm tra xuyên, giãn, rung."
---

# Tóc, vải và phụ kiện khi nhân vật chuyển động

Bắt đầu bằng chuyển động dễ nhìn thấy nhất. Tạm tắt gió, cho nhân vật quay đầu rồi dừng, chạy rồi đứng lại. Xem phần nào phải đi cùng xương, phần nào được trễ và bề mặt nào cần chặn. Dùng [secondary.mjs](scripts/secondary.mjs) trực tiếp trong mô-đun JavaScript, không cần thư viện vật lý.

| Chi tiết | Cách bố trí | Va chạm cần thử trước |
|---|---|---|
| Tóc đuôi ngựa | Chuỗi từ dây buộc đến ngọn. Đặt thêm liên kết cách một điểm để giảm gập nếu cần | Cầu sau gáy và đoạn có bán kính chạy dọc lưng |
| Vạt áo choàng | Lưới thưa neo cả hàng vai, có cạnh dọc, ngang, chéo và ràng buộc uốn | Hai bắp tay và hai đùi khi ngồi |
| Mặt dây chuyền | Neo ở cổ, một điểm tự do ở tâm mặt dây. Giữ nguyên hình khối vật cứng | Cầu hoặc capsule vùng ngực |

## Gắn vào vòng lặp

Dùng mét, giây, cùng một hệ tọa độ cho neo, hạt và vật cản. Ví dụ sau dùng Y hướng lên. Cập nhật animation, IK và ma trận thế giới trước khi đọc neo. Lưu tư thế cơ sở trước khi ghi chuyển động phụ để tránh lấy kết quả khung trước làm đầu vào cho chính nó.

```js
import { secondary, cloth } from "./scripts/secondary.mjs";

const back = {a:[0,1.18,0], b:[0,1.52,0], r:0.13};
const hair = secondary({
  points:[[0,1.65,0.16],[0,1.54,0.16],[0,1.43,0.16],[0,1.32,0.16]],
  colliders:[back], radius:0.012, damping:5
});
const patch = cloth(7, 9, 0.04, [-0.12,1.5,0.16]);
const cape = secondary({...patch, colliders:[back], radius:0.007});
const charm = secondary({
  points:[[0,1.48,-0.16],[0,1.32,-0.16]], colliders:[back]
});
function update(dt, tie, shoulders, neck, currentBack) {
  const shapes = [currentBack];
  return [
    hair.advance(dt,[tie],shapes,[0.5,0,0]),
    cape.advance(dt,shoulders,shapes),
    charm.advance(dt,[neck],shapes)
  ];
}
```

Truyền mảng `[x,y,z]` cho từng neo theo thứ tự `pins`. Ví dụ áo cần bảy neo từ trái sang phải. Đổi `currentBack` theo hai đầu xương mỗi khung. Bỏ `b` để dùng cầu. Duy trì thứ tự và số vật cản để nội suy đúng. Khi thay trang phục hoặc đổi số neo, dựng lại mô phỏng từ tư thế mới. Gió là gia tốc bổ sung. Nếu game dùng Z hướng lên, đổi trọng lực và xoay cả lưới nghỉ.

- **Tóc**. Từ hai điểm kề nhau trong `points` trả về, lấy hướng đã chuẩn hóa. Đưa hướng về không gian cha bằng nghịch đảo phép quay thế giới của cha. Tạo quaternion xoay hướng nghỉ sang hướng mới, nhân với quaternion nghỉ và cập nhật ma trận từ gốc xuống ngọn. Giữ độ xoắn từ hoạt ảnh gốc. Bỏ qua đoạn có độ dài gần 0.
- **Vải**. Với lưới trực tiếp, chỉ số là hàng nhân số cột cộng cột. Đưa điểm thế giới qua nghịch đảo ma trận mesh, cập nhật thuộc tính vị trí, pháp tuyến và vùng bao. Với áo nhiều đỉnh, nội suy theo ô lưới thưa hoặc điều khiển dãy xương. Tránh áp skin lần hai lên điểm đã ở tư thế cuối.
- **Vật cứng**. Đặt tâm ở điểm cuối, hướng trục treo theo dây, giữ nguyên tỉ lệ. Tính cả bán kính vật khi chọn `radius`.

## Chẩn đoán bằng số đo

Mặc định bước 1/120 giây, 8 vòng chiếu ràng buộc, tối đa 12 bước mỗi khung. `links` chứa `[i,j,k]` với k từ 0 đến 1 là phần sai số sửa mỗi vòng. Đổi số vòng cũng đổi độ cứng cảm nhận. `damping` hãm vận tốc theo thời gian. Khi neo nhảy quá `teleport` hoặc khoảng nghỉ vượt hai lần ngân sách bước, bộ giải dời chuỗi theo neo đầu và xóa vận tốc. Xem `reset` và số giây `dropped` nếu chuyển cảnh bị giật.

1. Vẽ điểm và capsule khi quay nhanh. `penetration` là độ xuyên dư lớn nhất của hạt tự do tính bằng mét. `contacts` đếm lần hiệu chỉnh, có thể nhiều lần cho một điểm. Nếu xuyên giữa hai hạt, thêm hạt hoặc giảm bước. Đây là va chạm rời rạc theo điểm, chưa có tự va chạm, va chạm tam giác hay quét liên tục.
2. Theo dõi `stretch`, sai lệch tương đối lớn nhất của độ dài liên kết. Nếu lớn dù tăng số vòng, kiểm tra neo bị đặt trong vật cản hoặc hai neo bị kéo xa hơn chiều dài nghỉ. Đừng tăng giảm chấn để chữa sai hình học.
3. So ở 30, 60, 120 Hz với cùng chuyển động theo giây. Thử đứng yên, đổi hướng, tạm dừng, dịch chuyển và đổi đồ. Ở xa, giảm mật độ lưới sau khi đo chi phí, khởi tạo lại ở tư thế hiện tại khi bật lại.
