# Stick V5.1 · Bắt đầu ở thư mục chứa package.json

**Câu lệnh giao việc cho MUSE**

> Làm phim kênh K1 về chiếc ấm lấy mất một phút mỗi lần đun, dài khoảng 3 phút. Đọc SKILL.md, xem outputs/Borrowed-Light-720p.mp4 làm mẫu mỹ thuật rồi thực hiện từng bước trong docs/V51.md. Dùng begin để dựng cảnh thử, tự thay đạo cụ, bối cảnh và hành động cho đúng đề tài. Dùng next khi cần biết bước tiếp. Dựng phim bằng CPU và kiểm tra bản thật. Tự chọn cách kể, nhịp phim và màu sắc. Giữ giọng đọc và kết nối dịch vụ ở trạng thái tắt.

Thay tên kênh, đề tài và số phút. Dùng [hướng dẫn theo bước](docs/V51.md) cho dự án mới. Đối với tập đang làm, mở NEXT.md và film.json của tập ấy.

| Chọn một kênh | Mấu chốt của tập |
|---|---|
| [K1 BentRule](channels/k1.json) | Ai chịu hậu quả đầu tiên khi thế giới đổi luật? |
| [K2 DayLog](channels/k2.json) | Hôm nay nhân vật mất lựa chọn nào? |
| [K3 ParadoxLoop](channels/k3.json) | Người xem đang tin vào giả định nào? |
| [K4 EraDay](channels/k4.json) | Một việc thường ngày diễn ra ra sao ở thời kỳ này? |
| [K5 CaseTurn](channels/k5.json) | Manh mối nào có căn cứ và làm đổi giả thuyết? |
| [K6 RuleList](channels/k6.json) | Tại sao người trực lại muốn phá luật? |

## Xem hình trước khi dựng

[Borrowed Light](outputs/Borrowed-Light-720p.mp4) cho thấy cách đặt ánh sáng, hướng mắt và tách lớp. [Sáu cảnh V5](docs/frames/studies.jpg) minh họa các cách biến đổi. Mỗi kênh có thể dùng hình thức mới cho từng tập.

Muốn thử bộ vẽ, chạy `npm ci` nếu chưa cài rồi `node muse/cli.mjs render light-studies --mode draft`. Cần Node 22.12+, Chrome hoặc Chromium, FFmpeg 7+ và ffprobe. Dùng `npm.cmd` trong PowerShell nếu cần.

Tra cứu thêm theo nhu cầu trong [tạo hình](docs/VISUALS.md), [đạo diễn](docs/DIRECTING.md), [dựng CPU](docs/EDITING.md) và [định dạng tập](docs/MUSE.md).