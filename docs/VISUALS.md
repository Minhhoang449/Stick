# Từ ý tưởng đến khung hình • Stick V4

[Noon Café](../projects/noon-cafe) đặt cùng một quán vào 21 góc nhìn. Tại giây 5, chiếc bánh rời lòng bàn tay. Đến giây 26, máy theo bàn tay đỡ đĩa. Khi nhân vật chọn cứu bà ở giây 38, khán giả cần thấy chính bàn tay ấy buông đĩa. Chọn điểm nhìn theo thứ người xem cần hiểu ở từng khoảnh khắc.

## Dùng bộ vẽ trong Remotion

Đọc [hình thể và ánh sáng](../references/visual-grammar.md), [kit gốc](../assets/template/kit.tsx), [Three Doors](../assets/template/Film.tsx) và [các góc máy của Lost Phone](../assets/examples/lost-phone-16x9/Film.tsx). Các ví dụ gốc dùng sân khấu 2560×1440, phụ thuộc âm thanh riêng và có hướng dẫn Shorts. Ở đây lấy kỹ thuật diễn, phối cảnh và căn thời gian. Dùng sân khấu 1920×1080 của V4, chạy từ thư mục gốc bằng CLI trong START-HERE.md.

Ví dụ dưới đây dùng được trong một chương TSX. Đặt máy gần hơn để thấy vật rời tay, giữ tay và vật cùng điểm neo đến lúc thả. Mỗi tập tự quyết định dùng nét vẽ khác, thêm khớp, đổi chất liệu hoặc kể xuyên suốt một cú máy.

```tsx
import React from "react";
import {Host, Light, FloorShadow, ShotCamera, grip, ease, ramp} from "../../engine/stage";
import type {SceneProps} from "../../engine/stage";

export default function Scene({brand,frame,progress}:SceneProps) {
  const lift = ease(ramp(progress, .26, .8));
  return <svg width="1920" height="1080">
    <rect width="1920" height="1080" fill="#362436"/>
    <ShotCamera from={[960,540,1]} to={[970,440,2.3]} progress={progress}>
      <Light id="window" x={1080} y={360} r={570} color="#ffb971"/>
      <FloorShadow x={720} y={953}/>
      <Host brand={brand} frame={frame} x={720} y={950} s={1.7}
        airborne mood={lift>.1?"surprised":"happy"} look={[9,-8*lift]}
        {...grip(146,-272)}/>
      <ellipse cx={720+146*1.7} cy={950-272*1.7-27-160*lift}
        rx={105} ry={13} fill="#c2ffff" stroke="#201927" strokeWidth={5}/>
    </ShotCamera>
  </svg>;
}
```

- `Host` đọc mã k1 đến k6 từ brand.id. K1 áo cobalt và tia chớp, K2 đèn đội đầu, K3 tam giác cyan, K4 khăn và giấy cuộn, K5 mũ và hồ sơ, K6 thẻ ca trực. Thay phụ kiện qua badge, headwear, scarf hoặc dùng Figure cho vai khác. Chọn pose offer, brace, float, think, recoil, relief hay tự đặt góc khớp. Dùng blink, headTilt, look, sweat và mood theo phản ứng.
- `grip` nhận vị trí trong hệ tọa độ nhân vật, gốc ở chân, trước khi áp tỉ lệ và hướng mặt. Với tay phải, vai ở (40, −272) khi đứng yên. Tầm tối đa 120. Bước gần lại nếu tay hụt. Vật cầm liên tục có thể truyền qua holdR. Khi dịch chuyển, đổi bóng theo khoảng cách đến sàn. Dùng airborne để tắt bóng mặc định nếu tự vẽ bóng.
- `ShotCamera` chuyển từ [x, y, zoom, góc xoay] đầu đến cuối. Đặt các vật trong cùng nhóm, tách lớp xa bằng parallax, cho vật tiền cảnh đi nhanh hơn. Có thể tính x,y theo quỹ đạo vật từng frame. Đặt phụ đề ngoài nhóm máy quay. Đổi tên camera trong JSON chỉ giúp ghi chú ý định.
- `Light` vẽ quầng sáng theo nguồn. Tạo riêng bóng đổ, vùng phản sáng trên mắt và bóng tiếp xúc. Kiểm tra ở kích thước nhỏ. Giảm độ sáng nền khi thiếu tách bạch.

## Vẽ bằng Skia

Xem [studio.py](../engine/studio.py) và [art.py](../projects/noon-cafe/art.py). Gọi begin một lần mỗi frame. Các tọa độ dùng mặt phẳng 960×540. track nội suy từ trường from tới to của shot. joint giải khuỷu và bàn tay. Cùng một thời gian toàn chương giúp giữ vị trí bánh và hai tay xuyên các điểm cắt. Cảnh chọn góc riêng hoặc triển khai cách vẽ tùy ý. Đặt renderer là skia trong film.json.

## Vòng kiểm tra

Dựng draft rồi mở phim, sheet.jpg, review.md và qa.json. Xem khung ngay trước, đúng lúc và ngay sau tiếp xúc. Kiểm tra lại ở tốc độ thật trước khi duyệt. Với nhịp đều có chủ đích hoặc motif quay lại, ghi holdReason hoặc callback. Nếu hai hình giống nhau dù nhãn góc máy đổi, thử đổi tiêu điểm, vật tiền cảnh hay hướng nhìn trước khi tăng tốc cắt. Phép so đường biên không đánh giá được biểu cảm hay khớp tay. Xem [cẩm nang](DIRECTING.md) để ghi nhận bản sửa.