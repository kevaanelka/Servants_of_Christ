// Selah community board for Servants of Christ.
// Paste this whole file into Extensions > Apps Script of a new Google Sheet, then Deploy > New deployment > Web app
// (Execute as: Me, Who has access: Anyone). Copy the Web app URL into selah/config.js.

function sheet_(name, header) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(header); }
  return sh;
}
function clean_(n) { return String(n || '').replace(/[<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function doGet(e) {
  var p = e.parameter || {};
  if (p.action === 'board') {
    var rows = sheet_('scores', ['week', 'name', 'score', 'time']).getDataRange().getValues().slice(1);
    var best = {};
    rows.forEach(function (r) {
      if (String(r[0]) !== String(p.week)) return;
      var k = String(r[1]).toLowerCase();
      if (!best[k] || r[2] > best[k].score) best[k] = { name: r[1], score: Number(r[2]) };
    });
    var list = Object.keys(best).map(function (k) { return best[k]; }).sort(function (a, b) { return b.score - a.score; }).slice(0, 20);
    return json_({ board: list });
  }
  if (p.action === 'checkins') {
    var rows2 = sheet_('checkins', ['day', 'name', 'time']).getDataRange().getValues().slice(1);
    var seen = {}, names = [];
    rows2.forEach(function (r) {
      if (String(r[0]) !== String(p.day)) return;
      var k = String(r[1]).toLowerCase();
      if (!seen[k]) { seen[k] = 1; names.push(r[1]); }
    });
    return json_({ count: names.length, names: names.slice(-12).reverse() });
  }
  return json_({ ok: true });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var b = JSON.parse(e.postData.contents);
    var name = clean_(b.name);
    if (!name) return json_({ ok: false });
    if (b.action === 'score') {
      var score = Math.max(0, Math.min(9000, Math.round(Number(b.score) || 0)));
      sheet_('scores', ['week', 'name', 'score', 'time']).appendRow([b.week, name, score, new Date()]);
    } else if (b.action === 'checkin') {
      var sh = sheet_('checkins', ['day', 'name', 'time']);
      var rows = sh.getDataRange().getValues().slice(1);
      var dup = rows.some(function (r) { return String(r[0]) === String(b.day) && String(r[1]).toLowerCase() === name.toLowerCase(); });
      if (!dup) sh.appendRow([b.day, name, new Date()]);
    }
    return json_({ ok: true });
  } finally { lock.releaseLock(); }
}
