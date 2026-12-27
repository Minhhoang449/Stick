# MUSE Long-form V3

**[Bắt đầu với MUSE](START-HERE.md) · [Cẩm nang đạo diễn cho sáu kênh](docs/DIRECTING.md)**

Đọc hồ sơ đúng kênh và thiết kế cách kể riêng cho chủ đề. Sau mỗi lần dựng, dùng `review.md` để tìm mốc cần xem lại trong video. Ghi quyết định sửa ở nhật ký riêng.

Bộ dựng phim 2D dài cho sáu kênh. Mỗi topic có thể có một cách kể chuyện, nhịp và mã hoạt hình riêng. Hệ thống dùng chung các phép chuyển động, timeline, cache theo chương, phối âm và kiểm tra trùng lặp.

**[V2 · Biên tập, đồng bộ và render GPU](docs/EDITING.md)** · **[Hướng dẫn tiếng Việt](docs/MUSE.md)** · [Skill cho video dài](skills/muse-longform/SKILL.md) · [Phim thử hai chương](projects/lighthouse) · [Hồ sơ kênh](channels)

```powershell
git clone https://github.com/Minhhoang449/Stick.git
Set-Location Stick
npm.cmd ci
npm.cmd test
npm.cmd run demo
```

Repo Long-form giữ phần sản xuất phim dài, hai dự án minh họa và giấy phép MIT. Mã gốc từ [SandeshYaar/stick-figure-shorts](https://github.com/SandeshYaar/stick-figure-shorts). Dự án [Borrowed Light](projects/borrowed-light) dài 3 phút có thể dựng phần hình bằng GPU. Repo không kèm tệp âm thanh. Xem [hướng dẫn hiệu ứng và nhạc tùy chọn](docs/EDITING.md) để phối âm trên máy dựng. Bản Lighthouse dùng để thử hình, không kèm giọng đọc. Không cần thiết lập MUSE hay TTS.
