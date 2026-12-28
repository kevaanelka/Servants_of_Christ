// Selah community board for Servants of Christ. Ranks everyone by total XP from every game.
// Paste this whole file into Extensions > Apps Script of a new Google Sheet, then Deploy > New deployment > Web app
// (Execute as: Me, Who has access: Anyone). Copy the Web app URL into selah/config.js.
// UPDATING an existing deployment: paste this over the old code, then Deploy > Manage deployments > pencil > Version: New version > Deploy (the URL stays the same).

function sheet_(name, header) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(header); }
  return sh;
}
function clean_(n) { return String(n || '').replace(/[<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20); }
var BAD_EXACT = ['fuck','shit','bitch','asshole','cunt','dick','pussy','porn','rape','fag','anjing','babi','bangsat','kontol','memek','ngentot','bajingan','jancok','goblok','tolol','sex','nazi'];
var BAD_PART = ['fuck','shit','bitch','nigg','kontol','ngentot','bangsat','bajingan','memek','jancok'];
function badName_(n) {
  var t = String(n).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  var squashed = t.replace(/ /g, '');
  var words = t.split(' ');
  for (var i = 0; i < words.length; i++) if (BAD_EXACT.indexOf(words[i]) >= 0) return true;
  for (var j = 0; j < BAD_PART.length; j++) if (squashed.indexOf(BAD_PART[j]) >= 0) return true;
  return false;
}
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
  if (p.action === 'xpboard') {
    var xrows = sheet_('xp', ['name', 'xp', 'time']).getDataRange().getValues().slice(1);
    var xl = xrows.map(function (r) { return { name: r[0], xp: Number(r[1]) || 0 }; })
      .sort(function (a, b) { return b.xp - a.xp; }).slice(0, 20);
    return json_({ board: xl });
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
    if (b.action === 'report') {
      sheet_('reports', ['time', 'name', 'where', 'message']).appendRow([new Date(), name, String(b.ctx || '').slice(0, 80), String(b.msg || '').slice(0, 500)]);
      return json_({ ok: true });
    }
    if (b.action === 'suggest') {
      sheet_('suggestions', ['time', 'name', 'question', 'answer']).appendRow([new Date(), name, String(b.q || '').slice(0, 200), String(b.a || '').slice(0, 60)]);
      return json_({ ok: true });
    }
    if (!name || badName_(name)) return json_({ ok: false });
    if (b.action === 'xpsync') {
      // adds this device's new XP to the name's running total, so progress continues across devices
      var d = Math.max(0, Math.min(100000, Math.round(Number(b.delta) || 0)));
      var ys = sheet_('xp', ['name', 'xp', 'time']);
      var yr = ys.getDataRange().getValues();
      var total = d, row = -1;
      for (var k = 1; k < yr.length; k++) {
        if (String(yr[k][0]).toLowerCase() === name.toLowerCase()) { row = k + 1; total = (Number(yr[k][1]) || 0) + d; break; }
      }
      total = Math.min(total, 1000000);
      if (row > 0) { if (d > 0) ys.getRange(row, 2, 1, 2).setValues([[total, new Date()]]); }
      else ys.appendRow([name, total, new Date()]);
      return json_({ ok: true, total: total });
    }
    if (b.action === 'xp') {
      var xp = Math.max(0, Math.min(1000000, Math.round(Number(b.xp) || 0)));
      var xs = sheet_('xp', ['name', 'xp', 'time']);
      var xr = xs.getDataRange().getValues();
      var found = false;
      for (var i = 1; i < xr.length; i++) {
        if (String(xr[i][0]).toLowerCase() === name.toLowerCase()) {
          if (xp > Number(xr[i][1])) { xs.getRange(i + 1, 2, 1, 2).setValues([[xp, new Date()]]); }
          found = true; break;
        }
      }
      if (!found) xs.appendRow([name, xp, new Date()]);
    } else if (b.action === 'score') {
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
