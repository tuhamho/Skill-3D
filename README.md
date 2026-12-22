# Skill 3D

Bộ skill tiếng Việt cho Codex, đúc kết từ quá trình làm game **Làng Anh Đào**. Mỗi thư mục có thể dùng riêng. Nếu muốn tạo nhân vật giống Yuki, hãy bắt đầu từ [cách dựng theo phong cách Yuki](nhan-vat-game-3d/references/phong-cach-yuki.md).

| Bạn muốn làm gì? | Skill | Công cụ đi kèm |
| --- | --- | --- |
| Dựng nhân vật anime, xử lý tóc và vải, gắn xương, kiểm tra chuyển động | [`$nhan-vat-game-3d`](nhan-vat-game-3d/SKILL.md) | [Kiểm tra GLB](nhan-vat-game-3d/scripts/inspect_glb.py) và [tạo lọn tóc trong Blender](nhan-vat-game-3d/scripts/tapered_lock.py) |
| Sửa gốc ngón cái, cổ tay, tầm với hoặc tư thế cầm vật | [`$tay-cam-vat-3d`](tay-cam-vat-3d/SKILL.md) | [Tính vị trí khuỷu, cổ tay và đo điểm kẹp](tay-cam-vat-3d/scripts/grip.mjs) |
| Dựng cảnh Three.js, giữ rõ đường đi và tìm đoạn giật khi xoay máy | [`$canh-game-threejs`](canh-game-threejs/SKILL.md) | [Đo thời gian khung hình](canh-game-threejs/scripts/frame_probe.mjs) |

## Tự kiểm tra và sửa lỗi

| Skill | Cách dùng | Công cụ |
| --- | --- | --- |
| [`$auto-qa-fix`](auto-qa-fix/SKILL.md) | Chạy thử, chụp ảnh, tìm lỗi, sửa mã theo yêu cầu rồi chạy lại | [Kịch bản và hướng dẫn](auto-qa-fix/references/kich-ban.md) |
| [`$game-animation-qa`](game-animation-qa/SKILL.md) | Đo cổ tay, độ giãn, trượt chân, xuyên vật và khung thiếu | [Phân tích chuyển động](game-animation-qa/scripts/inspect.mjs) |
| [`$game-optimization`](game-optimization/SKILL.md) | So thời gian khung, số khung chậm liên tiếp, bộ nhớ và dung lượng | [So hai lần đo](game-optimization/scripts/budget.mjs) |

> Dùng `$auto-qa-fix` chạy thử lượt đi của máy trên bản cục bộ. Chụp lúc Hana cầm quân ở ô xa và khi thu tay, xác định nguyên nhân ngón tay bị lệch, sửa rồi chạy lại cùng nước đi. Cho xem ảnh trước và sau.

Codex thực hiện vòng kiểm tra trong phiên làm việc. Công cụ chụp web cần Node.js, Playwright hoặc playwright-core và Chrome, Edge hoặc Chromium phù hợp. Các ảnh, video và báo cáo chỉ lưu cục bộ. Với chuyển động 3D, kết hợp ảnh và số đo lấy từ engine.

## Cài trên máy khác

1. Dùng tài khoản có quyền đọc kho này. Chọn **Code → Download ZIP** rồi giải nén.
2. Chép nguyên thư mục của từng skill cần dùng vào thư mục skill của Codex. Đường dẫn mặc định trên Windows là `%USERPROFILE%\.codex\skills\` và trên macOS hoặc Linux là `~/.codex/skills/`. Nếu đã đặt `CODEX_HOME`, dùng thư mục `skills` bên trong đó. Giữ bản sao nếu bạn đã tự chỉnh sửa skill cũ.
3. Kiểm tra đường dẫn có dạng `skills/nhan-vat-game-3d/SKILL.md`. Mở lại Codex rồi gõ `$` để chọn skill.

## Lệnh mẫu

**Từ ảnh hoặc ý tưởng mới**

> Dùng `$nhan-vat-game-3d` dựng một nhân vật mới cùng phong cách Yuki. Giữ dáng nhỏ nhắn, mắt chàm, tóc có độ dày và vải mờ. Thay bằng tóc bob màu hạt dẻ và áo choàng xanh nhạt. Cho xem chính diện, nghiêng, sau lưng và góc ba phần tư. Xuất .blend và .glb có thể đứng, đi, chạy và vẫy tay.

**Khi đã có Yuki.blend**

> Dùng `$nhan-vat-game-3d` tạo một biến thể trên bản sao Yuki.blend. Giữ nguyên mặt, xương và chuyển động. Đổi tóc và trang phục theo ảnh đính kèm. Kiểm tra vạt váy khi chạy, tóc khi quay đầu và tay áo khi vẫy.

**Khi cầm quân cờ**

> Dùng `$tay-cam-vat-3d` kiểm tra lúc nhân vật nhấc quân ở góc xa nhất. Đo cả hai đoạn tay, góc giữa bàn tay và cẳng tay, cùng vị trí hai đệm ngón trên quân cờ khi nhấc, mang và thả.

**Khi dựng cảnh**

> Dùng `$canh-game-threejs` nâng cấp cây, mặt đường và nhà theo phong cách nhân vật. So cùng một tuyến chạy trước và sau khi sửa, gồm cả lúc quay nhanh và vào nhà.

## Phạm vi

Yuki gốc được phát triển từ một GLB tĩnh có sẵn. Bộ skill hướng dẫn cách dựng mới hoặc chỉnh mẫu, kèm công cụ cho từng phần. Một ảnh chính diện vẫn cần người dựng suy ra chiều sâu và phần sau nhân vật. Để giữ đúng Yuki, hãy cung cấp bản mẫu của bạn. Kho này chỉ chứa hướng dẫn, mã và bài kiểm tra, không kèm mô hình, ảnh hoặc bản game.

Có thể kết hợp [Anime Character Studio](https://github.com/ycwdjb599-hub/anime-character-studio) khi dựng từ ảnh và [Gait Motion](https://github.com/na-bey/gait-motion) khi làm bước đi. Hai dự án này được cài riêng.

## Kiểm tra công cụ

Chạy từ thư mục gốc của kho. Các bài thử dùng dữ liệu tự tạo, không cần tài sản của game. Dùng Python 3.10 trở lên cho phần GLB và Node.js cho hai mô-đun JavaScript.

```sh
python -B tests/test_glb.py
node tests/test_ik.mjs
node tests/test_frames.mjs
node tests/test_motion_budget.mjs
node tests/test_qa.cjs
```

Để thử tạo lọn tóc, dùng Blender ở chế độ nền. Bài thử mở cảnh trống, gắn xương, thử uốn tóc, xuất GLB và mở lại tệp Blender trong thư mục tạm.

```sh
blender --background --factory-startup --python-exit-code 1 --python tests/test_blender.py
```

Với mẫu riêng, thay tên tệp và danh sách chuyển động cho khớp với game của bạn.

```sh
python -B -X utf8 nhan-vat-game-3d/scripts/inspect_glb.py actor.glb --offline --weights --clips Idle Walk Run
```

Các phép đo giúp phát hiện sai sót trong dữ liệu. Luôn xem lại nhân vật ở góc máy thật của game khi xoay, chạy và cầm vật.
