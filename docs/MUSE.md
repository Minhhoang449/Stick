# MUSE Long-form • Hướng dẫn sử dụng

**[Bắt đầu ở đây](../START-HERE.md) · [Cẩm nang đạo diễn](DIRECTING.md) · [Kiểm tra bản dựng](EDITING.md)**

Khi giao cả thư mục cho MUSE, dùng mục **Tự viết cảnh theo topic** bên dưới. Mở thư mục chứa `package.json` trên máy hiện tại. Các lệnh chạy từ thư mục gốc. Quy trình này chưa cần giọng đọc hay kết nối dịch vụ.

Mở [phim mẫu](../outputs/Borrowed-Light-720p.mp4) và [quy trình V5.1](V51.md). Sau khi clone repo, đọc [hướng dẫn bắt đầu](../START-HERE.md).

## Chạy thử cục bộ

Dùng Node 22.12 trở lên, FFmpeg 7 trở lên kèm ffprobe, Chrome hoặc Chromium, Python 3 cho các kiểm thử. Chạy `npm.cmd ci` từ thư mục repo khi cài mới. Biến `MUSE_BROWSER` có thể chỉ đến tệp thực thi trình duyệt.

```powershell
npm.cmd run muse -- channels
npm.cmd run check
npm.cmd test
node tests/long-smoke.mjs
python -m pip install -r engine/requirements.txt
npm.cmd run demo
```

Lệnh demo dựng lại phần hình Borrowed Light bằng CPU ở 640×360. Cài thư viện Skia trước theo [EDITING](EDITING.md). Nếu chỉ cần xem mẫu, mở [bản 720p](../outputs/Borrowed-Light-720p.mp4).

## Chọn kênh

| Mã | Kênh | Điểm xuất phát sáng tạo | Giọng tham chiếu |
|---|---|---|---|
| k1 | BentRule Stories | Hệ quả đời thường của một quy luật lạ | Chatty Porch |
| k2 | DayLog Survival | Thời gian, tài nguyên, quyết định sinh tồn | Dramatic Tophat |
| k3 | ParadoxLoop Stories | Nghịch lý, thói quen và xung đột nội tâm | Serene Bowl |
| k4 | EraDay Stories | Chi tiết đời thường và hài lịch sử | Learned Globe hoặc Wise Lighthouse |
| k5 | CaseTurn Stories | Manh mối và bước ngoặt có căn cứ | Firm Stamp |
| k6 | RuleList Stories | Hồi hộp ngôi thứ hai, PG-13 | Wise Lighthouse |

Hồ sơ `channels/k1.json` đến `k6.json` dùng tiếng Anh Mỹ, tổng hợp từ các trang 3, 6, 9, 12, 15, 18 trong bộ nhận diện và hai báo cáo ngách ngày 26/12/2026. Tên giọng là chỉ dẫn diễn xuất. Chúng chưa được ánh xạ thành ID giọng của nhà cung cấp. Màu và biểu cảm gợi ý có thể thay đổi theo ánh sáng, cảm xúc và chủ đề.

## Tự viết cảnh theo topic

Có thể dùng hoàn toàn ngoại tuyến. Tham khảo mỹ thuật trong `projects/borrowed-light` và kỹ thuật TSX trong `projects/light-studies`, tạo `projects/<id>/film.json` và tệp `<chapter-id>.tsx` cho từng chương. Mỗi tệp xuất mặc định một React component nhận `SceneProps` từ `../../engine/stage`. SVG, CSS, cách diễn, màu, đạo cụ và biểu cảm do tác giả chọn. Không dùng số ngẫu nhiên thay đổi theo lần chạy. Giữ mã cảnh độc lập để cache từng chương hoạt động đúng. Khi sửa helper bên ngoài thư mục dự án, assets, channels và engine, dùng `--force`.

```json
{
  "channel":"k3", "topic":"A room that remembers", "fps":30, "captions":true,
  "chapters":[{
    "id":"room", "title":"Return",
    "shots":[{"id":"clock","frames":180,"idea":"A clock rewinds while a coffee stain keeps growing.","custom":{"ink":"cyan"}}],
    "cues":[{"start":12,"end":115,"text":"You remember this room."}]
  }]
}
```

`frame` tính từ đầu chương. `frameInShot` và `progress` tính trong cảnh quay. `brand`, `chapter`, `shot`, `shots` và `fps` luôn có sẵn. Dùng `engine/motion.ts` nếu cần quán tính, nội suy, camera, thị sai, quỹ đạo hoặc giải khớp hai đoạn. Mỗi chương có thể tự xây chuyển cảnh theo trạng thái cuối chương trước. Tất cả khoảng frame dùng đầu bao gồm, cuối loại trừ.

## Phối âm khi có tệp được phép sử dụng

Đặt `tracks` ở cấp phim hoặc chương. Có thể lưu riêng mảng track toàn phim trong `audio/tracks.json`. Mốc `at`, `frames`, `fadeIn` và `fadeOut` tính bằng frame. Phân loại `voice`, `ambience`, `music`, `sfx`. Ví dụ dưới đây hạ nền khi có lời, giữ tiếng gõ độc lập.

```json
[
 {"kind":"ambience","file":"audio/room.wav","volume":0.35,"loop":true,"fadeOut":24},
 {"kind":"voice","file":"audio/line.wav","at":18},
 {"kind":"sfx","file":"audio/knock.wav","at":105}
]
```

## Xem kết quả và bộ nhớ

- `draft` 640×360, `preview` 1280×720, `final` 1920×1080. Tùy chọn `--jobs 3` thay cho số tiến trình tự tính. Chạy lại sau gián đoạn để dùng các chương đã hoàn tất.
- `out/<id>/<mode>/` chứa film.mp4, captions.srt, sheet.jpg và qa.json. Đặt `captions:false` để tắt chữ trên hình, vẫn có SRT. Cache hình trong `.muse/cache/` tách rời phối âm.
- `final` cập nhật lịch sử cục bộ trong `.muse/memory/`. Với bản nháp chỉ lưu khi có `--record`. Mỗi tập một bản ghi. Bản dựng lại không tự so sánh với phiên bản trước cùng mã tập.
- Danh sách `repetition` ghi tín hiệu từ trùng từ khóa, mã nguồn chương hoặc dấu vân tay độ sáng khung giữa cảnh. Đây là gợi ý biên tập, có thể cảnh báo nhầm hoặc bỏ sót. Dùng `callback` trong shot để ghi lý do lặp chủ ý. Không ép thay phong cách. Phần so sánh khác kênh chạy cục bộ.
- QA đo thời lượng, codec, FPS, mức âm, đoạn tối hoặc tĩnh kéo dài, lấy mẫu xuyên toàn bộ phim. Xem lại chuyển động, khuôn mặt có bị che, diễn xuất và độ chính xác của thông tin trước khi xuất bản.
- Dự án riêng, file dựng, bộ nhớ và API key đều nên giữ ngoài Git. Sao lưu `projects/` và `.muse/memory/` riêng.
