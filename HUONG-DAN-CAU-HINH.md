# Hướng dẫn cấu hình Google Sheet, Telegram & Gắn Pixel — ROWANTO D11 MAX

Toàn bộ cấu hình nằm gọn trong 1 file duy nhất: **`config.js`**.

---

## 1. Cấu hình đổ đơn về Google Sheets + Telegram (Đã đồng bộ sẵn theo dự án D26 Signature)

Trang đã được cấu hình sẵn kết nối về cùng hệ thống Google Sheet ROWANTO (`Thangnq-lc01`) và Telegram nhận đơn như dự án D26 Signature (`d26.rowanto.online`).

Nếu bạn muốn tách sang Google Sheet riêng cho **ROWANTO D11 MAX**:
1. Tạo một file **Google Sheets** mới (ví dụ: *Đơn hàng ROWANTO D11 MAX Tết 2027*).
2. Trên thanh menu Google Sheets, chọn **Tiện ích mở rộng (Extensions) → Apps Script**.
3. Xóa code mặc định, copy toàn bộ nội dung file **`google-apps-script.gs`** dán vào rồi nhấn **Lưu (Ctrl + S)**.
4. Cập nhật `ROWANTO_SS_ID`, `ROWANTO_TAB_NAME`, `TELEGRAM_BOT_TOKEN` và `TELEGRAM_CHAT_ID` ở đầu file Apps Script (nếu đổi nhóm nhận đơn).
5. Nhấn **Triển khai (Deploy) → Tùy chọn triển khai mới (New deployment)**:
   - Chọn loại: **Ứng dụng web (Web app)**
   - Thực thi dưới tên: **Tôi (Me)**
   - Người có quyền truy cập: **Bất kỳ ai (Anyone)**
   - Nhấn **Triển khai**, cấp quyền, sau đó copy link dạng `https://script.google.com/macros/s/.../exec`.
6. Mở file **`config.js`** và dán link vừa copy vào `googleSheetWebAppUrl`.

> **Lưu ý về Telegram:** Hiện `telegram.directSend: true` đang bật để bắn đơn tức thì về Telegram giống dự án D26 Signature. Khi muốn giấu Bot Token hoàn toàn ở phía Apps Script, bạn chỉ cần đặt `directSend: false`.

---

## 2. Gắn Pixel quảng cáo (Meta/Facebook, TikTok, Google Ads/GA4)

Mở file **`config.js`** và điền ID của bạn vào mục `pixels`:

```js
pixels: {
  facebookPixelIds: ["123456789012345"],   // Hỗ trợ gắn nhiều Pixel ID cùng lúc
  tiktokPixelIds: ["CXXXXXXXXXXXXXXXXXXX"], // Hỗ trợ gắn nhiều TikTok Pixel ID
  googleTagId: "G-XXXXXXXXXX",              // Hoặc "AW-XXXXXXXXX"
  googleAdsConversionSendTo: ""             // Ví dụ: "AW-XXXXXXXXX/AbCdEf..."
}
```

### Các sự kiện (Events) đã tự động gắn sẵn:
| Hành động của khách | Meta (Facebook) Pixel | TikTok Pixel | Google Tag (GA4 / Ads) |
|---|---|---|---|
| Vào trang landing page | `PageView`, `ViewContent` (`4.550.000đ`) | `PageView`, `ViewContent` | `page_view`, `view_item` |
| Bấm nút `ĐẶT NGAY` / chạm vào form | `InitiateCheckout` | `InitiateCheckout` | `begin_checkout` |
| Bấm gọi Hotline `0899.715.513` | `Contact` | `Contact` | `contact` |
| Gửi form đặt hàng thành công | `Lead` + `Purchase` (kèm `eventID` chống trùng) | `SubmitForm` + `CompletePayment` | `generate_lead` + `purchase` + Ads Conversion |

### Tự động bắt nguồn quảng cáo (UTM & Click ID)
Landing page tự động ghi nhận `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `fbclid`, `ttclid`, `gclid` từ link quảng cáo và gửi kèm về **Google Sheets + Telegram** trong mỗi đơn hàng.

---

## 3. Cách kiểm tra nhanh sau khi điền ID
1. Đổi `debug: true` trong **`config.js`**.
2. Mở landing page → nhấn **F12 → Console** để xem log khởi tạo Pixel, UTM và gói dữ liệu gửi đơn.
3. Dùng tiện ích **Meta Pixel Helper** / **TikTok Pixel Helper** trên Chrome để xác nhận sự kiện sáng xanh.
