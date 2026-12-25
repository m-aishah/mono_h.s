/** @OnlyCurrentDoc */

const HEADERS = ["Email", "City and country", "Joined"];
const SECRET_NAME = "SHEET_SECRET";

function setup() {
  const sheet = getSheet();
  sheet
    .getRange(1, 1, 1, HEADERS.length)
    .setValues([HEADERS])
    .setFontWeight("bold");
  sheet.setFrozenRows(1);
  sheet.setColumnWidths(1, HEADERS.length, 240);

  const properties = PropertiesService.getScriptProperties();
  if (!properties.getProperty(SECRET_NAME)) {
    properties.setProperty(
      SECRET_NAME,
      Utilities.getUuid() + Utilities.getUuid(),
    );
  }
  console.log(`${SECRET_NAME}: ${properties.getProperty(SECRET_NAME)}`);
}

function doGet() {
  const connected = getSheet().getRange(1, 1).getValue() === HEADERS[0];
  return ContentService.createTextOutput(
    connected ? "MONO waitlist is connected." : "Run setup first.",
  );
}

function doPost(event) {
  const { secret, action, email, place } = JSON.parse(event.postData.contents);
  const expected =
    PropertiesService.getScriptProperties().getProperty(SECRET_NAME);
  if (!expected || secret !== expected) return reply({ ok: false });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getSheet();
    const row = findRow(sheet, email);

    if (action === "join") {
      if (!row) sheet.appendRow([asText(email), "", new Date()]);
      return reply({
        ok: true,
        isNew: !row,
        total: countPeople(sheet),
        listUrl: SpreadsheetApp.getActiveSpreadsheet().getUrl(),
      });
    }
    if (action === "place" && row) {
      sheet.getRange(row, 2).setValue(asText(place));
      return reply({ ok: true });
    }
    return reply({ ok: false });
  } finally {
    SpreadsheetApp.flush();
    lock.releaseLock();
  }
}

function getSheet() {
  return SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
}

function findRow(sheet, email) {
  const index = readEmails(sheet).indexOf(clean(email));
  return index < 0 ? null : index + 1;
}

function countPeople(sheet) {
  return readEmails(sheet).filter((email) => email.includes("@")).length;
}

function readEmails(sheet) {
  return sheet
    .getRange(1, 1, sheet.getLastRow() || 1, 1)
    .getValues()
    .map(([value]) => clean(value));
}

function clean(value) {
  return String(value).trim().replace(/^'/, "").toLowerCase();
}

function asText(value) {
  return /^[=+\-@]/.test(value) ? `'${value}` : value;
}

function reply(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
