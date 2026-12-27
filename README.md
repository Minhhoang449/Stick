# MUSE Long-form V5.1

**[Phim mẫu chính · Borrowed Light — BentRule Stories · 720p, 3 phút](outputs/Borrowed-Light-720p.mp4)**

[Quy trình V5.1 cho MUSE](docs/V51.md) · [Mã nguồn phim mẫu](projects/borrowed-light)

![Ánh sáng, điểm chạm và chiều sâu trong Borrowed Light](docs/frames/borrowed-light.jpg)

**[Bắt đầu với MUSE](START-HERE.md) · [Cẩm nang đạo diễn cho sáu kênh](docs/DIRECTING.md)**

[MUSE từng bước](docs/QUICK.md) · [Thử sáu kênh](projects/light-studies) · [Khung hình Borrowed Light](docs/frames/borrowed-light.jpg)

![Sáu cảnh minh họa được dựng bằng CPU](docs/frames/studies.jpg)

[Bộ diễn viên và camera](engine/actors.tsx) · [Mẫu gốc và kỹ thuật tích hợp](docs/VISUALS.md)

Đọc hồ sơ đúng kênh và thiết kế cách kể riêng cho chủ đề. Sau mỗi lần dựng, dùng `review.md` để tìm mốc cần xem lại trong video. Ghi quyết định sửa ở nhật ký riêng.

Bộ dựng phim 2D dài cho sáu kênh. Mỗi topic có thể có một cách kể chuyện, nhịp và mã hoạt hình riêng. Hệ thống dùng chung các phép chuyển động, timeline, cache theo chương, phối âm và kiểm tra trùng lặp.

**[Dựng bằng CPU và kiểm tra hình](docs/EDITING.md)** · **[Hướng dẫn tiếng Việt](docs/MUSE.md)** · [Skill cho video dài](skills/muse-longform/SKILL.md) · [Phim thử hai chương](projects/lighthouse) · [Hồ sơ kênh](channels)

```powershell
git clone https://github.com/Minhhoang449/Stick.git
Set-Location Stick
npm.cmd ci
npm.cmd test
node muse/cli.mjs check borrowed-light
```

Repo Long-form giữ phần sản xuất phim dài, bốn dự án minh họa và giấy phép MIT. Mã gốc từ [SandeshYaar/stick-figure-shorts](https://github.com/SandeshYaar/stick-figure-shorts). Dự án [Borrowed Light](projects/borrowed-light) dài 3 phút có thể dựng phần hình bằng CPU. Bản MP4 tham chiếu có âm thanh. Mã dự án không kèm các track âm thanh rời. Xem [hướng dẫn hiệu ứng và nhạc tùy chọn](docs/EDITING.md) để phối âm trên máy dựng. Bản Lighthouse dùng để thử hình, không kèm giọng đọc. Không cần thiết lập MUSE hay TTS.
