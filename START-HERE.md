# MUSE • Bắt đầu từ đây

Đây là bộ sản xuất phim hoạt hình người que 2D dài, khung ngang 16:9. Mở thư mục chứa `package.json` làm thư mục gốc. Người dùng có thể giao việc bằng tiếng Việt. Tác phẩm cho sáu kênh mặc định dùng tiếng Anh Mỹ.

## Lời giao việc có thể dán vào MUSE

> Hãy đọc START-HERE.md, skills/muse-longform/SKILL.md, docs/DIRECTING.md và hồ sơ đúng kênh. Với kênh [k1–k6], hãy làm phim về [chủ đề], dài khoảng [số phút]. Tự chọn góc nhìn, cấu trúc, diễn xuất và ngôn ngữ hình ảnh riêng cho tập này. Đừng bê cảnh mẫu sang phim mới. Làm trực tiếp trong dự án mới, chưa tạo giọng đọc, chưa gọi dịch vụ MUSE hoặc API ngoài. Nếu có môi trường dựng, hãy xem bản nháp, sửa những điểm yếu thấy được, dựng lại và báo rõ các đoạn đã kiểm tra. Nếu chỉ đọc được tài liệu, hãy bàn giao kịch bản, kế hoạch cảnh và mã khả thi, ghi rõ phần chưa chạy.

Thay phần trong ngoặc vuông theo tập. Ví dụ “K2, bảy đêm trong nhà ga nổi chỉ còn một cục pin, khoảng 9 phút”. Những quyết định sáng tạo còn lại thuộc về đạo diễn.

Để dựng phim, hãy đọc [Kỹ thuật tạo hình V4](docs/VISUALS.md), làm một đoạn có hành động trên timeline thật, xem lại hình rồi phát triển phần còn lại. [Noon Café](projects/noon-cafe) có 21 cảnh thay đổi cỡ hình trong một quán.

## Chọn đúng tài liệu

1. Đọc [vai trò đạo diễn](skills/muse-longform/SKILL.md) và [cẩm nang](docs/DIRECTING.md). Chọn hồ sơ dựa vào brief.
2. [K1 BentRule](channels/k1.json) · [K2 DayLog](channels/k2.json) · [K3 ParadoxLoop](channels/k3.json) · [K4 EraDay](channels/k4.json) · [K5 CaseTurn](channels/k5.json) · [K6 RuleList](channels/k6.json).
3. [Thao tác và định dạng](docs/MUSE.md) · [nhịp phim, QA và CPU](docs/EDITING.md). Đọc mục tự viết cảnh khi chính MUSE đang làm việc trong repo. Việc thiết lập dịch vụ và giọng nói để sau.
4. [Lighthouse](projects/lighthouse/film.json) minh họa React/Remotion. [Borrowed Light](projects/borrowed-light/film.json) minh họa phim hoạt hình 3 phút. Chỉ tham khảo kỹ thuật, không dùng hai phim làm kịch bản mặc định.

## Khi có máy chạy mã

Chạy từ thư mục gốc với Node 22.12+, Python 3, FFmpeg 7+, ffprobe và Chrome/Chromium. Cài thư viện từ lockfile một lần nếu máy chưa có. Việc cài có thể cần mạng. Trên Windows có thể dùng `npm.cmd` thay cho `npm`.

```sh
npm ci
npm run check
npm test
node muse/cli.mjs channels
node muse/cli.mjs check lighthouse
node muse/cli.mjs render lighthouse --mode draft
```

Với tập mới, thay mã mẫu và chủ đề trước khi chạy. Lệnh `new` chỉ tạo brief. Đọc brief, đặt nguồn tư liệu trong `sources` khi cần, viết `film.json` và các cảnh theo tài liệu. Khi chưa dùng giọng đọc, đặt `"speech": false`, chỉ khai báo các track có thật. Không dùng `direct`, `tts`, `voice` hay script tạo giọng mẫu trong quy trình hiện tại. Không tự xuất bản hay gửi dữ liệu đi.

```sh
node muse/cli.mjs new floating-station k2 "Seven nights in a floating station" --seconds 540
```

Sau khi có mã, chạy `check`, dựng nháp và làm vòng xem lại trong cẩm nang. Đối chiếu `out/<id>/<mode>/review.md` với chính video. Phim Skia dùng Python theo [hướng dẫn CPU](docs/EDITING.md). Nếu chưa có máy dựng, giữ nguyên các tệp để bàn giao.

Repo Long-form không mang theo môi trường Python, thư viện Node, tài khoản, bộ nhớ dự án khác hay giọng mẫu. Lịch sử so sánh giữa các tập sẽ tích lũy trên máy dựng khi xuất bản final. Giữ lại thư mục `.muse/memory/` riêng cho các lần sau.
