---
name: character-creator
description: "Dùng khi xây màn hình tùy chỉnh nhân vật 3D, đổi tóc, quần áo, màu và hình thể, lưu hoặc nâng phiên bản preset. Xử lý vật phẩm xung đột, phụ thuộc và vùng da cần che khi mặc nhiều lớp."
---

# Tùy chỉnh nhân vật và giữ lại lựa chọn

Tách lựa chọn của người chơi khỏi trạng thái hiển thị. Mỗi vật phẩm có ID bền vững, một ô trang bị và một node hiển thị. Một bộ đồ có thể che nhiều vùng cơ thể. Lưu ID, màu và giá trị morph. Không dùng chỉ số con của scene, đường dẫn tệp hay tên dịch trên giao diện làm khóa lưu.

## Tình huống thử đồ

Ví dụ áo choàng và mũ đều che gáy. Tóc tết xuyên mũ, còn hoa cài cần có áo. Dùng [preset.mjs](scripts/preset.mjs) trong ứng dụng JavaScript hỗ trợ `structuredClone`.

```js
import { wardrobe, applyPlan } from "./scripts/preset.mjs";
const closet = wardrobe({
  id:"base1", slots:["hair","hat","coat","pin"], required:["hair"],
  items:[
    {id:"short",slot:"hair",node:"Short"},
    {id:"braid",slot:"hair",node:"Braid",blocks:["hood"]},
    {id:"hood",slot:"hat",node:"Hood",hides:["Neck"]},
    {id:"cape",slot:"coat",node:"Cape",hides:["Neck","Back"]},
    {id:"rose",slot:"pin",node:"Rose",requires:["cape"]}
  ],
  aliases:{bob:"short"}, colors:{cloth:"#0044AA"}, morphs:{cheek:[0,1,0.3]}
});
const saved = {v:1,catalog:"base1",wear:{hair:"bob",hat:"hood",coat:"cape"}};
const current = closet.read(saved);
const preview = closet.edit(current,{hair:"braid"},"replace");
const look = closet.plan({...preview.preset, colors:{cloth:"#235588"}, morphs:{cheek:0.6}});
const serialized = closet.save(look.preset);
```

`read` nhận JSON hoặc đối tượng. Bản 1 đổi `bob` thành `short` qua `aliases`. Bản 2 chỉ nhận ID hiện hành. Mỗi morph khai báo giá trị nhỏ nhất, lớn nhất và mặc định theo thứ tự đó. Màu là mã sRGB sáu chữ số sau dấu thăng. Lệnh `save` kiểm tra lại và sắp khóa cho kết quả ổn định. Khi đổi cấu trúc cơ thể, tạo ID danh mục khác và viết phép chuyển riêng. Giữ bản cũ nếu không chuyển được.

### Quyết định khi có xung đột

Mặc định `edit` từ chối tổ hợp sai để người chơi vẫn thấy bộ trước. Dùng `replace` để xem trước việc tháo món cũ ở ô tùy chọn. `preview.removed` cho biết mũ nào bị tóc tết đẩy ra. Hiện thông báo trước khi xác nhận. Mũ đã tháo nhưng `look.visible.Neck` vẫn là false vì áo còn che gáy.

Khai báo `blocks` một chiều là đủ. Hai món cùng được yêu cầu mà xung đột, ô bắt buộc bị trống hoặc món phụ thiếu món chính đều gây lỗi. Muốn tháo cả áo lẫn hoa, truyền `{coat:null,pin:null}` trong một lần. Không tự chọn tóc khác để ép vừa mũ. Với tóc có biến thể đội mũ, tạo ID riêng và cho người chơi xem trước.

## Nối với nhân vật đang hiển thị

1. Khi tải, kiểm tra từng node tồn tại duy nhất, đúng skeleton và bind pose. Vùng cần che phải tách được thành node riêng hoặc có cơ chế mặt nạ tương ứng. Kiểm tra morph của thân có bản tương ứng trên áo. Nhân bản vật liệu theo nhân vật trước khi nhuộm để tránh đổi màu cả đội.
2. Liên kết các thuộc tính có thể đọc và ghi đồng bộ. Ví dụ sau dùng các node đã tra từ GLB, vật liệu đã tách và chỉ số morph lấy theo tên. Trong Three.js, dùng bộ chuyển cho màu để giữ đối tượng Color.

```js
function display(nodes, material, face) {
  const dye = {
    get hex() { return "#" + material.color.getHexString(); },
    set hex(value) { material.color.set(value); }
  };
  const visible = Object.fromEntries(Object.keys(look.visible)
    .map(key => [key,[nodes[key],"visible"]]));
  const index = face.morphTargetDictionary.cheek;
  return applyPlan(look, {
    visible, colors:{cloth:[dye,"hex"]},
    morphs:{cheek:[face.morphTargetInfluences,index]}
  });
}
```

3. `applyPlan` kiểm tra đủ liên kết trước khi ghi và thử khôi phục theo thứ tự ngược nếu setter lỗi. Liên kết phải là thuộc tính riêng, có thể hoàn tác. Nếu khôi phục cũng lỗi, dựng lại từ preset xác nhận gần nhất. Với tải bất đồng bộ, đánh số lần xem trước và bỏ kết quả cũ về muộn. Chỉ lưu `serialized` sau khi hiển thị thành công và người chơi xác nhận. Hủy thì áp lại `closet.plan(current)`.

## Thử trước khi bàn giao

Tải lại chuỗi đã lưu trong cảnh mới và so `closet.save(closet.read(serialized))` với chuỗi ban đầu. Đổi mũ, tháo áo và mặc lại theo hai thứ tự. Cố ý nhập sai ô, ID lạ, morph ngoài khoảng, bỏ một node và đổi hai nhân vật cạnh nhau. Kiểm tra dáng ngồi, xoay đầu và giơ tay ở hai đầu thanh trượt. Quy tắc danh mục chỉ biết xung đột đã khai báo. Vẫn cần quan sát mép cổ, tóc và vai khi chuyển động.
