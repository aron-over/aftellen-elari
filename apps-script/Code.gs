/**
 * Elari birthday calendar — private data source
 *
 * Paste this into Apps Script (see README.md), then Deploy.
 *
 * It reads the tab TAB of the Sheet SHEET_ID and finds the columns by their heading in row 1:
 *   NAME_COL      full name (the screen only shows the first word, the first name)
 *   BIRTHDAY_COL  day and month only, e.g. 14-03 — never the year
 *   NICK_COL      optional: the name to show when it is not the first word (e.g. "Pieter Bas")
 *
 * The screen only ever gets the first names of people whose birthday falls in the
 * next DAYS_AHEAD days, and only when it sends the right KEY.
 */

var KEY = 'PUT-YOUR-SECRET-KEY-HERE';   // the same secret as in the PiSignage address after #key=
var DAYS_AHEAD = 31;
var DAYS_BACK = 2;    // also the last 2 days, so on Monday the screen can still congratulate the weekend birthdays
var SHEET_ID = '';   // the ID from the Sheet's address (between /d/ and /edit). Empty = the Sheet this script belongs to.
var TAB = 'Teams';   // tab name; if it does not exist, the first tab is used
var NAME_COL = 'Naam';
var BIRTHDAY_COL = 'Verjaardag';
var NICK_COL = 'Roepnaam';

function doGet(e) {
  var key = e && e.parameter && e.parameter.key;
  if (KEY.indexOf('PUT-') === 0 || key !== KEY) return out({ error: 'unauthorized' });

  var ss = SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
  var tz = ss.getSpreadsheetTimeZone();
  var now = new Date();
  var y = +Utilities.formatDate(now, tz, 'yyyy');
  var today = Date.UTC(y, +Utilities.formatDate(now, tz, 'M') - 1, +Utilities.formatDate(now, tz, 'd'));

  var rows = (ss.getSheetByName(TAB) || ss.getSheets()[0]).getDataRange().getValues();
  var head = rows[0].map(function (h) { return String(h).toLowerCase(); });
  function col(title, fallback) {
    for (var i = 0; i < head.length; i++) if (head[i].indexOf(title.toLowerCase()) === 0) return i;
    return fallback;
  }
  var cName = col(NAME_COL, 0), cBirthday = col(BIRTHDAY_COL, 1), cNick = col(NICK_COL, -1);

  // Name on screen: the nickname, or else the first name. When two people share a first name,
  // the first letter of the last name is added (e.g. "Helen T." and "Helen C.").
  function words(row) { return String(row[cName] || '').trim().split(/\s+/).filter(Boolean); }
  function nickOf(row) { return cNick >= 0 ? String(row[cNick] || '').trim() : ''; }
  var count = {};
  rows.slice(1).forEach(function (row) {
    var w = words(row);
    if (!nickOf(row) && w.length) count[w[0].toLowerCase()] = (count[w[0].toLowerCase()] || 0) + 1;
  });

  var list = [];
  rows.slice(1).forEach(function (row) {
    var w = words(row), nick = nickOf(row);
    var name = nick || w[0] || '';
    if (!nick && w.length > 1 && count[w[0].toLowerCase()] > 1) name += ' ' + w[w.length - 1].charAt(0).toUpperCase() + '.';
    var dm = dayMonth(row[cBirthday], tz);
    if (!name || !dm) return;
    for (var k = -1; k < 2; k++) {
      var day = (dm[1] === 2 && dm[0] === 29 && !isLeap(y + k)) ? 28 : dm[0];
      var diff = Math.round((Date.UTC(y + k, dm[1] - 1, day) - today) / 864e5);
      if (diff >= -DAYS_BACK) {
        if (diff <= DAYS_AHEAD) list.push({ name: name, day: dm[0], month: dm[1] });
        break;
      }
    }
  });
  return out({ birthdays: list });
}

// Accepts a real date cell or text like 14-03, 14/03, 14.03 or 14-03-1990 (the year is ignored)
function dayMonth(v, tz) {
  if (v && typeof v.getTime === 'function') return [+Utilities.formatDate(v, tz, 'd'), +Utilities.formatDate(v, tz, 'M')];
  var m = String(v || '').trim().replace(/^'/, '').match(/^(\d{1,2})[-\/. ](\d{1,2})/);
  if (!m) return null;
  var d = +m[1], mo = +m[2];
  return (mo >= 1 && mo <= 12 && d >= 1 && d <= 31) ? [d, mo] : null;
}

// Check in the Apps Script editor: choose "test" at the top, click Run, then look at the log below
function test() {
  var r = JSON.parse(doGet({ parameter: { key: KEY } }).getContent());
  Logger.log(r.error ? 'Key not set' : r.birthdays.length + ' birthdays from ' + DAYS_BACK + ' days ago to ' + DAYS_AHEAD + ' days ahead');
}

function isLeap(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }

function out(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
