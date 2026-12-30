/**
 * ============================================================================
 * GOOGLE APPS SCRIPT — ĐỒNG BỘ THEO CẤU HÌNH DỰ ÁN D26 SIGNATURE & LIXI ROWANTO
 * Google Sheet ID: 18jrRLYGmE1sjCf634iYyrXo8EUnX0H4eNHaIqzUd6hg
 * Tab mặc định: Thangnq-lc01 (GID: 2022909255)
 *
 * Ghi 4 cột: Thời gian | Họ tên | SĐT | Thông tin đơn / Giải thưởng
 * + Tùy chọn tự động bắn thông báo đơn mới về Telegram (nếu điền Token & Chat ID)
 * ============================================================================
 */

var ROWANTO_SS_ID = '18jrRLYGmE1sjCf634iYyrXo8EUnX0H4eNHaIqzUd6hg';
var ROWANTO_TAB_NAME = 'Thangnq-lc01';
var ROWANTO_TAB_GID = 2022909255;

// Điền thông tin Telegram nếu muốn Apps Script bắn tin tự động về nhóm nhận đơn:
var TELEGRAM_BOT_TOKEN = '8947219302:AAFAFKlSny3vr99dtVGKUlE5iu60eplNliA';
var TELEGRAM_CHAT_ID = '1405325706';

function getTargetSheet_() {
  var ss = SpreadsheetApp.openById(ROWANTO_SS_ID);
  var sheet = ss.getSheetByName(ROWANTO_TAB_NAME);
  if (!sheet) {
    var allSheets = ss.getSheets();
    for (var i = 0; i < allSheets.length; i++) {
      if (allSheets[i].getSheetId() === ROWANTO_TAB_GID) {
        sheet = allSheets[i];
        break;
      }
    }
  }
  if (!sheet) {
    sheet = ss.insertSheet(ROWANTO_TAB_NAME);
  }
  return sheet;
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    var data = JSON.parse(raw);
    var sheet = getTargetSheet_();

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['Thời gian', 'Họ tên', 'SĐT', 'Giải thưởng']);
      sheet.getRange(1, 1, 1, 4).setFontWeight('bold').setBackground('#fce8b2');
      sheet.setFrozenRows(1);
    }

    var nowVN = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm:ss');
    var safePhone = data.phone ? "'" + String(data.phone).trim() : '';
    var col4 = String(
      data.prizeLabel ||
      ((data.productName || 'ROWANTO D11 MAX') + ' x' + (data.quantity || 1) + ' (' + (data.totalFormatted || '4.550.000đ') + ') | ĐC: ' + (data.address || ''))
    ).trim();

    sheet.appendRow([
      nowVN,
      String(data.name || '').trim(),
      safePhone,
      col4
    ]);

    if (TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID) {
      sendTelegramNotice_(nowVN, data, col4);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'ok', columns: 4, sheet: sheet.getName() }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  try {
    var sheet = getTargetSheet_();
    return ContentService
      .createTextOutput(JSON.stringify({
        status: 'ready',
        columns: 4,
        sheet: sheet.getName()
      }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function sendTelegramNotice_(timestampVN, data, summaryCol) {
  var lines = [
    '🧧 <b>ĐƠN HÀNG MỚI — ROWANTO D11 MAX (TẾT 2027)</b>',
    '━━━━━━━━━━━━━━━━━━',
    '⏰ <b>Thời gian:</b> ' + timestampVN,
    '👤 <b>Khách hàng:</b> ' + escapeHtml_(data.name || '-'),
    '📞 <b>SĐT/Zalo:</b> <code>' + escapeHtml_(data.phone || '-') + '</code>',
    '📦 <b>Chi tiết:</b> ' + escapeHtml_(summaryCol)
  ];

  var url = 'https://api.telegram.org/bot' + TELEGRAM_BOT_TOKEN + '/sendMessage';
  UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify({
      chat_id: TELEGRAM_CHAT_ID,
      text: lines.join('\n'),
      parse_mode: 'HTML',
      disable_web_page_preview: true
    }),
    muteHttpExceptions: true
  });
}

function escapeHtml_(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
