# MUSE • Làm một tập bằng từng việc nhỏ

Xem [phim mẫu chính](../outputs/Borrowed-Light-720p.mp4) và dùng [quy trình V5.1](V51.md) để duyệt từng bước.

Mỗi lượt chỉ cần mở hồ sơ đúng kênh, brief và tệp của chương đang làm. Sau mỗi lượt, ghi vào `projects/<id>/NEXT.md` tên cảnh vừa sửa, điều đã thấy và việc tiếp theo. Khi mất ngữ cảnh, đọc tệp đó rồi chạy `node muse/cli.mjs next <id>`. Thay <id> bằng tên dự án thật.

## 1 · Khởi tạo một lần

Từ thư mục có package.json, dùng Node 22.12+, FFmpeg 7+, ffprobe, Chrome hoặc Chromium. Cài gói bằng `npm ci` khi chưa có node_modules. Trên Windows có thể dùng npm.cmd. Chọn mã tập mới viết thường, bắt đầu bằng chữ, chỉ dùng chữ a-z, số và dấu gạch ngang.

```sh
node muse/cli.mjs channels
node muse/cli.mjs begin kettle k1 "What if a kettle could borrow a minute?" --seconds 180
node muse/cli.mjs next kettle
```

Thay kettle, k1, câu hỏi và số giây. Nếu đã có thư mục tập, mở lại nó. Lệnh begin tạo brief.json, direction.json, NEXT.md, film.json và opening.tsx. Mẫu thử có 4 giây, hai góc máy, một vật bằng kim loại. 180 giây là mục tiêu của toàn tập trong brief. Khi tiếp tục một phim tự viết sẵn, dùng check và render trực tiếp.

## 2 · Chọn chuyện trước khi vẽ

Đọc brief.json, NEXT.md và channels/k1.json tương ứng. Điền premise, setting, prop, action và ending trong direction.json. Viết ngắn trong NEXT.md về nhân vật muốn gì, vật gì thay đổi ngay trước mắt, lựa chọn khó nhất và hình ảnh cuối. Thêm nguồn kiểm chứng cho sự kiện có thật. Nếu thông tin còn thiếu, ghi rõ phần cần kiểm chứng. Để người xem hiểu ngay cả khi tắt tiếng. Chọn thứ tự, số chương và phong cách theo đề tài.

Ví dụ với ấm nước, thử mở bằng cảnh hơi nước chảy ngược vào vòi trong lúc kim đồng hồ nhảy mất một phút. Cảnh kế nhìn thấy cô con gái trễ xe. Về sau, cô phải quyết định có dùng phút cuối để pha trà cho mẹ. Hãy sáng tác tình huống riêng cho đề tài người dùng giao.

## 3 · Làm cho cảnh đầu tiên thuộc về tập mới

Mở film.json. Chỉnh một phần tử trong chapters[0].shots mỗi lần. Dùng dấu ngoặc kép và số thập phân kiểu 1.2. Giữ đủ trường mà opening.tsx sử dụng. Xem bảng dưới rồi dựng thử ngay.

| Trường | Ví dụ | Tác động nhìn thấy |
|---|---|---|
| id, idea | "steam", "Steam reverses" | Mã riêng trong chương và ghi chú đạo diễn. Hình do mã cảnh vẽ. |
| frames | 72 | 72/30 = 2,4 giây. Đặt điểm cắt khi khán giả nhận ra điều mới. |
| actor | [610,937,1.62] | Chân ở x=610, y=937, tỉ lệ 1,62. x tăng sang phải, y tăng xuống dưới. |
| from, to | [960,540,1], [650,340,2.2] | Tâm máy đầu và cuối cùng độ phóng. Có thể thêm số thứ tư để xoay theo độ. |
| target, destination | [970,490], [1210,275] | Tâm vật đầu và cuối. Mắt và ánh sáng đi theo vật. |
| path | "M-90 -55H90V55H-90Z" | Đường bao SVG quanh gốc của vật. Muốn hình phức tạp, sửa nhóm PROP. |
| mood | happy, neutral, surprised, worried, sad, sly | Chọn một chuỗi cho nét mặt. |
| pose | offer, brace, think, recoil, relief, float | Chọn một chuỗi cho tư thế khởi đầu. |
| weather | dust, rain, fog, snow, bokeh | Hiệu ứng không khí. Bỏ Air trong TSX nếu không phù hợp. |
| background, floor, light | "#172554", "#56384a", "#ffd786" | Màu nền, mặt đất và nguồn sáng. |
| camera, beat | "portrait", "reveal" | Nhãn cho người dựng. Đổi from và to để máy thực sự di chuyển. |

Mở opening.tsx. Tìm **SET** để thay dãy cửa bằng địa điểm riêng. Tìm **PROP** để vẽ vật. Chẳng hạn, để thay hình thử bằng ấm nước, thay thẻ path bên trong nhóm PROP bằng ba nét sau, rồi bỏ trường path cũ nếu mã không còn dùng nó.

```tsx
<path d="M-70 0L-135 -54L-117 -61L-53 -38" stroke="#eee4cd" strokeWidth="16" fill="none"/>
<path d="M-44 -21C-66 -135 73 -135 42 -21" stroke="#422e32" strokeWidth="13" fill="none"/>
<ellipse rx="83" ry="63" fill="url(#propPaint)" stroke="#301d31" strokeWidth="8"/>
```

Dùng `shot.id` để phân nhánh hành động và địa điểm. Ví dụ `{shot.id === "steam" && <circle cx={-121} cy={-110+progress*50} r={11} fill="white"/>}`. Nếu vật phải gắn vào tay, dùng grip hoặc holdR theo [VISUALS.md](VISUALS.md). Để đổi vật liệu, đổi kind trong SurfacePaint thành glass, cloth, metal hoặc paper.

## 4 · Dựng, xem, sửa

```sh
node muse/cli.mjs check kettle
node muse/cli.mjs render kettle --mode draft --jobs 2
node muse/cli.mjs next kettle
```

Mở out/kettle/draft/film.mp4, sheet.jpg và review.md. So với [phim mẫu](../outputs/Borrowed-Light-720p.mp4). Khi xem nhỏ còn nhận ra hướng mắt và điểm chạm không? Ánh sáng phát ra từ đâu? Tiền cảnh có che hành động? Đổi một chi tiết có thể kiểm tra, chạy lại đúng lệnh draft và xem cả điểm nối. Nếu chỉ có quyền đọc mã, báo phần cần chạy trên máy dựng.

| Dấu hiệu | Việc tiếp theo |
|---|---|
| Project exists | Mở NEXT.md của tập ấy hoặc chọn mã khác cho tập mới. |
| Missing scene | Đặt tên TSX trùng id chương, ví dụ chapter id "return" cần return.tsx. |
| Invalid or overlapping captions | Sửa start và end của cues theo frame trong chương, đầu gồm, cuối loại trừ. |
| Hình chưa đổi | Kiểm tra đúng shot.id và đúng thư mục draft. Khi sửa tệp phụ ngoài cache, dùng --force. |
| Máy thiếu bộ nhớ | Dùng --mode draft --jobs 1. |
| Nhiều cảnh giống nhau | Xem lại khung thật. Thử góc nhìn của người khác, hoặc đưa vật gây ra thay đổi vào cận cảnh. |
| Cảnh lặng có chủ đích | Ghi holdReason. Dùng callback cho hình trở lại có ý nghĩa mới. |

## 5 · Mở rộng câu chuyện

Khi đã thay hình thử và kiểm tra hành động, đặt practice thành false. Thêm shot bằng cách sao chép một đối tượng đầy đủ rồi đổi id, khung hình, hành động, góc máy và thời lượng. Đổi cách vẽ theo topic, kể cả viết lại toàn bộ Scene. Muốn thêm chương, tạo phần tử trong chapters và TSX trùng tên id. Trạng thái đạo cụ và hướng nhìn phải nối tiếp được. Phụ đề en-US ở cues, ví dụ `[{"start":4,"end":63,"text":"The minute was gone."}]`. Giữ speech false khi chỉ dựng hình. Chạy next để so thời lượng đã viết với brief.

Xem toàn bộ bản nháp rồi chạy `node muse/cli.mjs render kettle --mode final`. Bàn giao film.mp4, phụ đề nếu có và những gì thực sự đã kiểm tra. Mọi thủ pháp tạo hình đều có thể thay thế. Nếu cần đào sâu, chỉ mở mục tương ứng trong [DIRECTING.md](DIRECTING.md).