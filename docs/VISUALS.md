# Từ ý tưởng đến khung hình • Stick V5

[Noon Café](../projects/noon-cafe) đặt cùng một quán vào 21 góc nhìn. Tại giây 5, chiếc bánh rời lòng bàn tay. Đến giây 26, máy theo bàn tay đỡ đĩa. Khi nhân vật chọn cứu bà ở giây 38, khán giả cần thấy chính bàn tay ấy buông đĩa. Chọn điểm nhìn theo thứ người xem cần hiểu ở từng khoảnh khắc.

## Mượn kỹ thuật từ Borrowed Light

![Sáu khung từ phim Borrowed Light](frames/borrowed-light.jpg)

Đọc hàng ngang. Ở giây 6, ánh vàng chạm má phía ngôi sao. Giây 37, ánh mắt và má hồng vẫn đọc được khi nền mờ. Giây 68,7, khoảng tối tách đốm sáng khỏi cửa sổ. Giây 95,3, lông mày và giọt nước mắt kể chuyện. Giây 108,3, các lớp kiến trúc cho thấy độ cao. Giây 169, tia đèn nối nhân vật với thành phố. Thử áp dụng một kỹ thuật phù hợp với vấn đề đang giải quyết.

![Các ví dụ V5 từ K1 đến K6 theo thứ tự hàng ngang](frames/studies.jpg)

Xem [mã chạy được](../projects/light-studies/study.tsx). Tập thử dùng K1 làm kênh chứa, từng cảnh nhập đúng hồ sơ k1 đến k6. Hình K4 và K5 phục vụ thử ánh sáng, không tái hiện tư liệu. Chỉ dựng thử bằng draft hoặc preview để tránh đưa thử nghiệm nhiều kênh vào lịch sử của K1.

- Host dùng finish="painted" mặc định. Figure giữ nét cũ và nhận cùng tùy chọn. Dùng smile từ −1 đến 1, blush từ 0 đến 1, browLift tính bằng đơn vị hình, look theo hướng nhân vật. Khi mood là surprised, miệng mở tròn. Truyền keyLight={{x:1200,y:420,radius:900,color:"#ffd269"}} cùng tọa độ thế giới với vật phát sáng. Đổi tọa độ theo từng frame. Đặt Penumbra ở chân và truyền source tương ứng.
- Plane dùng from, to, progress và depth. Nền xa thử 0.35, người và đạo cụ 1, vật sát ống kính 1.4. softness tính bằng px. frameSubject([x,y],zoom,[screenX,screenY],roll) trả về góc máy giữ điểm muốn nhìn tại vị trí màn hình đã chọn. Các lớp có thể chuyển động độc lập.
- SurfacePaint tạo gradient SVG, dùng id riêng rồi fill="url(#id)" cho kính glass, kim loại metal, giấy paper hoặc vải cloth. Air dùng time tính bằng giây và seed cố định để vẽ mưa, tuyết, bụi, sương hoặc bokeh. Grade bao cảnh trước phụ đề. Dùng amount nhỏ để nhuộm màu theo cảm xúc, saturation và contrast mặc định 1. Có thể đổi tất cả theo progress.
- Trong Skia, sau begin(cv), gọi performer(350,470,frame/fps,scale=1.6,arms="wave",mode="happy",light=.5). Bộ diễn hoạt trích từ Milo hỗ trợ đi, chạy, nắm, vẫy, nghiêng người, chớp mắt, màu áo và biểu tượng tùy chỉnh. Dùng coat=("448aff","1642b5") với hai màu RGB không kèm dấu thăng. badge nhận hàm vẽ ở giữa ngực.
- Khi render, qa.json → art so từng cảnh với sáu khung tham chiếu. Mỗi ảnh xám 96×54 bỏ vùng dưới, chia 32 ô. separation đo độ chênh giữa vùng nhiều và ít tương phản. edges là tỷ lệ điểm có cạnh mạnh. Công cụ gợi ý xem lại khi separation dưới 55% mức thấp nhất của mẫu hoặc edges trên 155% mức cao nhất. Cảnh thiếu mẫu có sampled=false. Đây là tín hiệu biên tập, không phải điểm chất lượng. Xem diễn xuất và nội dung bằng mắt. Giữ cảnh cách điệu nếu hiệu quả.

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