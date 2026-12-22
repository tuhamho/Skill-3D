# Skill 3D

20 skill tiếng Việt cho Codex, đúc kết từ quá trình làm game **Làng Anh Đào**. Mỗi thư mục dùng được riêng. Nếu muốn tạo nhân vật giống Yuki, hãy bắt đầu từ [cách dựng theo phong cách Yuki](nhan-vat-game-3d/references/phong-cach-yuki.md). Nếu cần tìm lỗi đang xảy ra trong game, thử [tự kiểm tra và sửa lỗi](auto-qa-fix/SKILL.md).

## Bắt đầu với nhân vật và cảnh

| Bạn muốn làm gì? | Skill | Công cụ đi kèm |
| --- | --- | --- |
| Dựng nhân vật anime, xử lý tóc và vải, gắn xương, kiểm tra chuyển động | [`$nhan-vat-game-3d`](nhan-vat-game-3d/SKILL.md) | [Kiểm tra GLB](nhan-vat-game-3d/scripts/inspect_glb.py) và [tạo lọn tóc trong Blender](nhan-vat-game-3d/scripts/tapered_lock.py) |
| Sửa gốc ngón cái, cổ tay, tầm với hoặc tư thế cầm vật | [`$tay-cam-vat-3d`](tay-cam-vat-3d/SKILL.md) | [Tính vị trí khuỷu, cổ tay và đo điểm kẹp](tay-cam-vat-3d/scripts/grip.mjs) |
| Dựng cảnh Three.js, giữ rõ đường đi và tìm đoạn giật khi xoay máy | [`$canh-game-threejs`](canh-game-threejs/SKILL.md) | [Đo thời gian khung hình](canh-game-threejs/scripts/frame_probe.mjs) |

## Tạo hình và tùy chỉnh nhân vật

| Skill | Khi nên dùng | Công cụ minh họa |
| --- | --- | --- |
| [`$anime-face-3d`](anime-face-3d/SKILL.md) | Dựng mắt, mi, mày, miệng và phối biểu cảm | [Cụm mặt cong, chớp mắt, cười và mở miệng](anime-face-3d/scripts/face_patch.py) |
| [`$anime-hair-3d`](anime-hair-3d/SKILL.md) | Dựng tóc theo lớp, tết tóc, buộc đuôi ngựa | [Lọn tóc có UV và điều khiển dao động](anime-hair-3d/scripts/hair_paths.py) |
| [`$anime-clothing`](anime-clothing/SKILL.md) | Tạo váy xếp nếp, tay áo, ren và phụ kiện | [Lưới vải có đường nối và nhóm đỉnh neo](anime-clothing/scripts/pleated_shell.py) |
| [`$anime-shader`](anime-shader/SKILL.md) | Giảm độ bóng nhựa của da, tóc, vải | [Vật liệu mờ và ba dải màu](anime-shader/scripts/matte_tones.py) |
| [`$auto-rig-3d`](auto-rig-3d/SKILL.md) | Gắn xương ban đầu cho GLB tĩnh dạng người dang tay chữ T | [Bộ 19 xương, trọng số và phép thử gập chi](auto-rig-3d/scripts/rig_glb.py) |
| [`$character-physics`](character-physics/SKILL.md) | Thêm độ trễ tóc, vải, dây treo và va chạm với cơ thể | [Chuỗi điểm và lưới vải](character-physics/scripts/secondary.mjs) |
| [`$character-creator`](character-creator/SKILL.md) | Thử đồ, đổi tóc, màu mắt và hình thể, lưu lựa chọn | [Danh mục, xung đột và khôi phục lựa chọn](character-creator/scripts/preset.mjs) |

Khi dựng mới, gắn xương lên cơ thể tĩnh trước khi thêm biểu cảm. Công cụ tự gắn xương từ chối mẫu có sẵn skin, morph hoặc clip. Với nhân vật đã có xương, giữ bộ xương cũ và kiểm tra lại sau khi đổi trang phục. Xem ảnh sau biến dạng để quyết định chỗ cần sơn lại trọng số.

## Thế giới, camera và tương tác

| Skill | Khi nên dùng | Công cụ minh họa |
| --- | --- | --- |
| [`$open-world-3d`](open-world-3d/SKILL.md) | Tải vùng quanh người chơi, di chuyển và khám phá | [Quét va chạm và lưu mốc](open-world-3d/scripts/world.mjs) |
| [`$fantasy-architecture`](fantasy-architecture/SKILL.md) | Dựng nhà, mái, cửa trượt và đồ đạc | [Mặt bằng và vật cản](fantasy-architecture/scripts/cottage.mjs) |
| [`$nature-3d`](nature-3d/SKILL.md) | Phủ cây cỏ, tạo gió, sóng nước liền giữa vùng | [Rải theo tọa độ và lấy mẫu bề mặt](nature-3d/scripts/meadow.mjs) |
| [`$cinematic-lighting`](cinematic-lighting/SKILL.md) | Cân sáng ngày đêm, hạn chế rung bóng | [Chu kỳ sáng và vùng đổ bóng](cinematic-lighting/scripts/daylight.mjs) |
| [`$game-camera`](game-camera/SKILL.md) | Đổi góc nhìn, thu gần khi vướng tường | [Vị trí, điểm nhìn và chuyển cảnh](game-camera/scripts/camera.mjs) |
| [`$npc-behavior`](npc-behavior/SKILL.md) | Lập lịch, đối thoại, tìm lại đường khi bị kẹt | [Quyết định theo thời gian và khoảng cách](npc-behavior/scripts/routine.mjs) |
| [`$game-ui-anime`](game-ui-anime/SKILL.md) | Làm HUD, hộp thoại và điều khiển cho màn hình hẹp | [Mẫu chọn nhân vật mở được ngoại tuyến](game-ui-anime/assets/selector.html) |

Các mô-đun thế giới trả về dữ liệu để nối vào engine. Tọa độ theo mét với Y hướng lên, góc theo radian. Trong Blender, Z hướng lên. Kiểm tra chuyển trục tại bước xuất hoặc nhập để tránh xoay hai lần. Ví dụ đặt nhân vật ở (x, y, z) trong Blender, phép đổi sang chuẩn glTF thường cho (x, z, −y).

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

Chạy từ thư mục gốc của kho. Các bài thử dùng dữ liệu tự tạo, không cần tài sản của game. Dùng Python 3.10 trở lên cho phần GLB. Các mô-đun JavaScript đã được thử bằng Node.js 24. Với ví dụ trong từng skill, chạy từ chính thư mục skill hoặc điều chỉnh đường dẫn import.

```sh
python -B tests/test_glb.py
node --test tests/test_*.mjs
```

Hai bài thử giao diện cần Playwright và trình duyệt. Nếu thư viện được cài ở dự án khác, đặt `QA_NODE_ROOT` trỏ tới thư mục chứa package.json của dự án đó. Mặc định dùng Chrome. Đặt `QA_BROWSER=msedge` để thử Edge, hoặc `bundled` để dùng Chromium đi kèm Playwright. Tùy chọn video riêng của công cụ chụp cần FFmpeg tương thích với Playwright.

```sh
node tests/test_qa.cjs
node tests/test_ui.cjs
```

Dùng Blender ở chế độ nền riêng, đã thử trên 5.1.2 có hỗ trợ glTF. Ba bài thử lần lượt kiểm tra uốn tóc và mở lại cảnh, biểu cảm và vật liệu, gắn xương và nạp lại GLB. Mỗi bài dùng một phiên mới.

```sh
blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python tests/test_blender.py
blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python tests/test_visual_blender.py
blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python tests/test_rig_blender.py
```

Với mẫu riêng, thay tên tệp và danh sách chuyển động cho khớp với game của bạn.

```sh
python -B -X utf8 nhan-vat-game-3d/scripts/inspect_glb.py actor.glb --offline --weights --clips Idle Walk Run
```

Các phép đo giúp phát hiện sai sót trong dữ liệu. Luôn xem lại nhân vật ở góc máy thật của game khi xoay, chạy và cầm vật.
