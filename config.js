/* ==========================================================================
   CẤU HÌNH KẾT NỐI DỮ LIỆU & PIXEL — ROWANTO D11 MAX (TẾT 2027)
   Hướng dẫn chi tiết xem trong file: HUONG-DAN-CAU-HINH.md
   ========================================================================== */

window.ROWANTO_CONFIG = {
  // 1. GOOGLE SHEETS — Đồng bộ cùng link Web App với dự án D26 Signature & lixidt09
  // Đổ trực tiếp về Google Sheet ROWANTO (ID: 18jrRLYGmE1sjCf634iYyrXo8EUnX0H4eNHaIqzUd6hg • Tab: Thangnq-lc01)
  googleSheetWebAppUrl: "https://script.google.com/macros/s/AKfycbzO13i1Yb56Jx6r8cI7qicb0CtJkwLOrl98v8T91iebsX4bFXAnUqkdpuqb6BsvoyWwMA/exec",

  // 2. TELEGRAM THÔNG BÁO ĐƠN HÀNG TỨC THÌ
  // Khuyên dùng: Điền Bot Token & Chat ID trong google-apps-script.gs để bảo mật token.
  // Nếu muốn test/gửi trực tiếp từ trình duyệt ngay không cần Apps Script, bật directSend: true
  telegram: {
    directSend: true,
    botToken: "8947219302:AAFAFKlSny3vr99dtVGKUlE5iu60eplNliA",
    chatId: "1405325706"
  },

  // 3. GẮN PIXEL QUẢNG CÁO (Có thể điền 1 hoặc nhiều ID cách nhau dấu phẩy trong mảng)
  pixels: {
    // Facebook / Meta Pixel ID — Ví dụ: ["123456789012345"]
    facebookPixelIds: [],

    // TikTok Pixel ID — Ví dụ: ["CXXXXXXXXXXXXXXXXXXX"]
    tiktokPixelIds: [],

    // Google Analytics 4 / Google Ads Tag — Ví dụ: "G-XXXXXXXXXX" hoặc "AW-XXXXXXXXX"
    googleTagId: "",
    // Conversion label Google Ads khi đặt hàng thành công (tùy chọn) — Ví dụ: "AW-XXXXXXXXX/AbCdEfGhIjK"
    googleAdsConversionSendTo: ""
  },

  // 4. THÔNG TIN SẢN PHẨM & SỰ KIỆN ĐO LƯỜNG
  product: {
    id: "ROWANTO-D11-MAX",
    name: "Máy kéo giãn cơ lưng ROWANTO D11 MAX",
    unitPrice: 4550000,
    originalPrice: 5500000,
    currency: "VND",
    // Bật bắn thêm sự kiện Purchase / CompletePayment ngoài sự kiện Lead khi đặt form
    firePurchaseOnSubmit: true
  },

  // Bật true khi cần xem log chi tiết trong F12 -> Console lúc test cấu hình
  debug: false
};
