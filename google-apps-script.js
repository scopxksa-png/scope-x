/**
 * Scope X — Google Sheets Form Submissions Receiver (Google Apps Script)
 *
 * الشيت المربوط جاهز على حسابك (scopx.ksa@gmail.com):
 * https://docs.google.com/spreadsheets/d/14KHVcprtEO5g7SYw8CJ10083kKu-1TpC01GEs17-NsI/edit
 *
 * خطوات التفعيل (دقيقة واحدة فقط):
 * 1. افتح رابط الشيت أعلاه -> من القائمة العلوية اختر Extensions (الإضافات) -> Apps Script.
 * 2. امسح أي كود موجود والصق هذا الكود بالكامل، ثم اضغط Save (حفظ).
 * 3. اضغط Deploy (نشر) -> New deployment (نشر جديد).
 * 4. اختر النوع: Web app.
 *    - Execute as: Me (scopx.ksa@gmail.com)
 *    - Who has access: Anyone (أي شخص)
 * 5. اضغط Deploy وانسخ رابط الـ Web App URL، وضعه في ملف public/config.js في خانة googleSheetsWebAppUrl.
 */

const SPREADSHEET_ID = '14KHVcprtEO5g7SYw8CJ10083kKu-1TpC01GEs17-NsI';
const SHEET_NAME = 'Submissions';

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(10000);

  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.appendRow(['التاريخ والوقت', 'الاسم', 'رقم التليفون', 'المكان', 'تفاصيل الطلب', 'حالة المتابعة']);
    }

    let params = e.parameter || {};
    if (e.postData && e.postData.contents && e.postData.type === 'application/json') {
      try {
        const jsonData = JSON.parse(e.postData.contents);
        params = Object.assign({}, params, jsonData);
      } catch ( ignore ) {}
    }

    const timestamp = Utilities.formatDate(new Date(), 'Asia/Riyadh', 'yyyy-MM-dd HH:mm:ss');
    const name = (params.name || '').toString().trim();
    const phone = (params.phone || '').toString().trim();
    const location = (params.location || 'جدة').toString().trim();
    const details = (params.details || 'لا توجد تفاصيل إضافية').toString().trim();
    const status = 'جديد';

    sheet.appendRow([timestamp, name, "'" + phone, location, details, status]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, timestamp: timestamp }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
