/*
  Google Apps Script untuk Arabiyyah Adventure V30.
  Tempel seluruh kode ini ke Extensions > Apps Script pada Google Sheets.
  Deploy sebagai Web app:
  - Execute as: Me
  - Who has access: Anyone
*/

const SHEETS = {
  scores: 'scores',
  students: 'students',
  customQuestions: 'custom_questions',
  settings: 'settings',
  logs: 'logs'
};

const HEADERS = {
  scores: [
    'timestamp', 'schoolId', 'id', 'studentId', 'name', 'classLevel', 'absent',
    'school', 'major', 'levelId', 'levelTitle', 'levelArabic', 'qawaid', 'mode',
    'modeLabel', 'passScore', 'remedialFocus', 'score', 'maxScore', 'percent',
    'stars', 'accuracy', 'correct', 'wrong', 'livesLeft', 'duration',
    'weakCategory', 'status', 'predicate', 'isoDate', 'categoryStats', 'wrongDetails'
  ],
  students: [
    'timestamp', 'schoolId', 'id', 'name', 'classLevel', 'absent', 'school',
    'major', 'avatar', 'createdAt', 'updatedAt'
  ],
  customQuestions: [
    'timestamp', 'schoolId', 'id', 'levelId', 'category', 'prompt', 'answer',
    'options', 'tokens', 'createdAt', 'updatedAt'
  ],
  settings: [
    'timestamp', 'schoolId', 'key', 'value'
  ],
  logs: [
    'timestamp', 'schoolId', 'type', 'message'
  ]
};

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, message: 'Arabiyyah Adventure Google Sheets API aktif.' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const body = parseBody_(e);
    const type = String(body.type || '').trim();
    const schoolId = String(body.schoolId || 'arabiyyah-adventure').trim();

    setupAllSheets_();

    if (type === 'score') {
      appendScore_(body.score || {}, schoolId);
    } else if (type === 'bulkScores') {
      const scores = Array.isArray(body.scores) ? body.scores : [];
      scores.forEach(score => appendScore_(score, schoolId));
    } else if (type === 'student') {
      appendStudent_(body.student || {}, schoolId);
    } else if (type === 'bulkStudents') {
      const students = Array.isArray(body.students) ? body.students : [];
      students.forEach(student => appendStudent_(student, schoolId));
    } else if (type === 'customQuestion') {
      appendCustomQuestion_(body.customQuestion || {}, schoolId);
    } else if (type === 'bulkCustomQuestions') {
      const questions = Array.isArray(body.customQuestions) ? body.customQuestions : [];
      questions.forEach(question => appendCustomQuestion_(question, schoolId));
    } else if (type === 'schoolName') {
      appendSetting_(schoolId, 'schoolName', body.schoolName || '');
    } else {
      appendLog_(schoolId, type || 'unknown', 'Payload diterima, tetapi type tidak dikenali.');
    }

    return json_({ ok: true, type, schoolId });
  } catch (error) {
    return json_({ ok: false, error: String(error) });
  } finally {
    lock.releaseLock();
  }
}

function parseBody_(e) {
  const raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
  return JSON.parse(raw);
}

function json_(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function getSheet_(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
  }

  return sheet;
}

function setupAllSheets_() {
  getSheet_(SHEETS.scores, HEADERS.scores);
  getSheet_(SHEETS.students, HEADERS.students);
  getSheet_(SHEETS.customQuestions, HEADERS.customQuestions);
  getSheet_(SHEETS.settings, HEADERS.settings);
  getSheet_(SHEETS.logs, HEADERS.logs);
}

function appendScore_(score, schoolId) {
  const sheet = getSheet_(SHEETS.scores, HEADERS.scores);
  sheet.appendRow([
    new Date(),
    schoolId,
    value_(score.id),
    value_(score.studentId),
    value_(score.name),
    value_(score.classLevel),
    value_(score.absent),
    value_(score.school),
    value_(score.major),
    value_(score.levelId),
    value_(score.levelTitle),
    value_(score.levelArabic),
    value_(score.qawaid),
    value_(score.mode),
    value_(score.modeLabel),
    number_(score.passScore),
    value_(score.remedialFocus),
    number_(score.score),
    number_(score.maxScore),
    number_(score.percent),
    number_(score.stars),
    number_(score.accuracy),
    number_(score.correct),
    number_(score.wrong),
    number_(score.livesLeft),
    number_(score.duration),
    value_(score.weakCategory),
    value_(score.status),
    value_(score.predicate),
    value_(score.isoDate),
    toText_(score.categoryStats),
    toText_(score.wrongDetails)
  ]);
}

function appendStudent_(student, schoolId) {
  const sheet = getSheet_(SHEETS.students, HEADERS.students);
  sheet.appendRow([
    new Date(),
    schoolId,
    value_(student.id),
    value_(student.name),
    value_(student.classLevel),
    value_(student.absent),
    value_(student.school),
    value_(student.major),
    value_(student.avatar),
    value_(student.createdAt),
    value_(student.updatedAt)
  ]);
}

function appendCustomQuestion_(question, schoolId) {
  const sheet = getSheet_(SHEETS.customQuestions, HEADERS.customQuestions);
  sheet.appendRow([
    new Date(),
    schoolId,
    value_(question.id),
    value_(question.levelId),
    value_(question.category),
    value_(question.prompt),
    value_(question.answer),
    toText_(question.options),
    toText_(question.tokens),
    value_(question.createdAt),
    value_(question.updatedAt)
  ]);
}

function appendSetting_(schoolId, key, value) {
  const sheet = getSheet_(SHEETS.settings, HEADERS.settings);
  sheet.appendRow([new Date(), schoolId, key, value]);
}

function appendLog_(schoolId, type, message) {
  const sheet = getSheet_(SHEETS.logs, HEADERS.logs);
  sheet.appendRow([new Date(), schoolId, type, message]);
}

function value_(input) {
  return input === undefined || input === null ? '' : input;
}

function number_(input) {
  const n = Number(input);
  return Number.isFinite(n) ? n : 0;
}

function toText_(input) {
  if (input === undefined || input === null) return '';
  if (typeof input === 'string') return input;
  return JSON.stringify(input);
}
