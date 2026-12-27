# Dựng và kiểm tra phim dài • V5.1

Xem [cẩm nang đạo diễn, mục 6](DIRECTING.md) để phân tích và sửa bản dựng. Từ lần render mới, `out/<id>/<mode>/review.md` ghi thời gian toàn phim, mã cảnh, khoảng frame trong chương và tín hiệu cần xem lại. Chép quyết định vào nhật ký riêng vì bảng này được tạo lại sau mỗi lần dựng.

Chạy từ thư mục gốc. Có thể dựng hoàn toàn ngoại tuyến. Việc nối tài khoản MUSE và thu giọng cho kênh được để riêng. Với tập thử, các mốc hành động được đặt tay theo hình và nhạc.

## Dựng thử bằng CPU

Từ thư mục gốc, cài Node 22.12+, Python 3.10–3.12, FFmpeg 7+ có libx264 và ffprobe. Remotion dùng Chrome hoặc Chromium. Phim Skia dùng Python và FFmpeg trực tiếp.

```sh
npm ci
npm run check
npm test
python -m pip install -r engine/requirements.txt
node muse/cli.mjs check borrowed-light
node muse/cli.mjs render borrowed-light --mode draft
```

Chọn Python trong môi trường riêng bằng MUSE_CINEMA_PYTHON nếu cần. Xem ngay [bản 720p có âm thanh](../outputs/Borrowed-Light-720p.mp4). Bản dựng thử từ mã mặc định chỉ có hình. Renderer `skia` dùng art.py cục bộ đã kiểm tra. Renderer mặc định dùng các chương TSX. Cả hai xuất H.264 bằng CPU.

Xem film.mp4, sheet.jpg, review.md, qa.json trong out/borrowed-light/draft. Dùng preview cho 720p, final cho 1080p. Cảnh báo bốn thời lượng bằng nhau hoặc độ tương đồng đường biên giữa hai hình là gợi ý để xem lại. Bộ so bố cục dùng mẫu giữa cảnh từ luồng 2 Hz. Bộ đo mỹ thuật đối chiếu ba thời điểm trong cảnh với sáu khung lấy trực tiếp từ phim mẫu. Xem [quy trình kiểm tra](V51.md). Xem video để kiểm chứng từng quyết định thay đổi cỡ cảnh.

- Mã của tập thử ở `projects/borrowed-light/`. Bản GitHub dựng được khi không có âm thanh. Xem mục âm thanh tùy chọn bên dưới. Bản xuất nằm ở `out/borrowed-light/final/`.
- Dùng `--mode draft`, `--mode preview` hoặc `--mode final`. Đổi mã nguồn art.py sẽ làm mới mọi chương dùng chung mã đó. Khi chỉnh dữ liệu của riêng một chương, các chương còn lại dùng lại cache. Dùng `--force` nếu cập nhật driver hoặc thư viện.

## Biên tập theo câu chuyện

Các tín hiệu sau là gợi ý. Tác giả có thể chọn cách kể khác và chủ ý giữ một cảnh lặng.

1. Trong 30 giây đầu, đánh dấu `beat` bằng `question`, `stakes` và `reveal` cho những cảnh liên quan. Báo cáo ghi mốc đầu tiên của từng loại. Ví dụ ngôi sao rơi, cậu bé bắt được nó, rồi cả thành phố tắt điện.
2. Mỗi shot có thể có `energy` từ 0 đến 1, `camera`, `weight`, `holdReason`. Mặc định giữ đúng số frame tác giả đặt. Nếu muốn tự phân bổ lại, đặt `pace: "adaptive"` ở chương. Dùng `cutAt` trong shot để khóa điểm cắt theo frame cục bộ. Các khoảng giữa hai điểm khóa chia theo năng lượng và trọng số. Đặt khóa trước khi căn hành động với âm thanh.
3. Các chuỗi góc máy giống nhau, đoạn ít thay đổi hoặc cảnh dài có thể xuất hiện trong `edit.issue`. Hãy kiểm tra mục đích của cảnh trước khi thay đổi.
4. Đặt `beat: "climax"` tại bước ngoặt và `beat: "release"` ở đoạn giải tỏa. Nhịp tự động có thể rút ngắn cao trào và kéo dài đoạn thở.
5. Dùng cùng một mã cho `opens` và `closes` để đánh dấu câu hỏi và lời giải. `edit.windows` xem các cửa sổ 30 giây, cách nhau 15 giây. Đây là phép kiểm tra cấu trúc, không phải tỷ lệ giữ chân người xem trên YouTube.
6. `qa.json` chứa `visual.shots`, `visual.flags`, `pictureChecks`, `graphics`. Bộ kiểm tra dùng mẫu 2 lần/giây để đo độ sáng, tương phản, mức thay đổi khung hình. FFmpeg rà thêm cảnh đen và hình đứng. Vẫn cần xem diễn xuất và bố cục ở độ phân giải đầy đủ.
7. Khi có dữ liệu lời thoại thật, dùng lệnh conform bên dưới. Tránh suy ra thời gian từng từ bằng cách chia đều phụ đề.

## Nhập timestamp ngoại tuyến

Ví dụ tệp `projects/my-film/alignment.json` theo đơn vị giây.

```json
[{"words":[{"w":"Go,","s":0.11,"e":0.4},{"w":"go!","s":1.05,"e":1.3}]}]
```

Trong một chương dài đủ số frame, đặt các hành động như sau.

```json
"actions": [
  {"id":"spark","word":"go","occurrence":2,"offset":-1},
  {"id":"release","index":0,"edge":"end"},
  {"id":"flash","frame":55}
]
```

```powershell
node muse/cli.mjs conform my-film chapter-id alignment.json --lead 9
```

Lệnh này đọc JSON trong thư mục phim, ghi lại words, cues và events của chương, không gọi dịch vụ ngoài. Sao lưu phụ đề thủ công trước khi nhập. Với 30 fps, spark ở frame 40, release ở 20, flash ở 55. `index` bắt đầu từ 0, `occurrence` từ 1. `edge: "end"` chọn frame cuối còn thuộc từ đó. Sự kiện không tìm thấy từ sẽ báo lỗi trước khi ghi. Độ chính xác phụ thuộc dữ liệu đầu vào và độ phân giải 1 frame.

Trong TSX, lấy `props.frame - props.events.spark` để điều khiển động tác trước, đúng và sau từ khóa. Trong art.py, dùng `data['chapter']['events']['spark']`. Chuyển động phải thực sự tham chiếu các mốc này để tự căn lại.

## Âm thanh tùy chọn cho Borrowed Light

Bản mặc định không có giọng, nhạc hay hiệu ứng. Để tự tạo hiệu ứng, chạy `.\.muse\cinema\Scripts\python.exe projects/borrowed-light/foley.py` từ thư mục gốc sau khi cài thư viện Python. Lệnh này tạo hoặc ghi lại `projects/borrowed-light/audio/foley.wav`. Giữ bản sao trước nếu đã chỉnh tay.

Đặt cấu hình dưới đây vào `projects/borrowed-light/audio/tracks.json` trên máy dựng. Chỉ giữ các mục tương ứng với tệp có thật. Nếu chỉ có hiệu ứng thì bỏ mục nhạc. Chỉ dùng nhạc được phép sử dụng. Renderer đọc thêm cấu hình này khi kiểm tra và dựng phim.

```json
[
  {
    "kind": "music",
    "file": "audio/score.wav",
    "volume": 0.78,
    "fadeOut": 70
  },
  {
    "kind": "sfx",
    "file": "audio/foley.wav",
    "volume": 0.19
  }
]
```
