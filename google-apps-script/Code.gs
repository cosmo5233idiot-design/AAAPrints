const SPREADSHEET_ID = "1q9edBU57mmP3VMOnuoAxPHzDr3X0Ai04bl-SbUu1FIU";
const SHEET_NAME = "Quote requests";
const HEADERS = [
  "Received",
  "Name",
  "Email",
  "Design option",
  "Project details",
];

function doPost(event) {
  let response = {
    type: "aaa-prints-quote",
    status: "error",
    message: "We couldn't save your request. Please try again.",
  };

  try {
    const fields = event && event.parameter ? event.parameter : {};
    if (fields.website) {
      throw new Error("Spam submission rejected.");
    }

    const name = cleanField(fields.name, 120);
    const email = cleanField(fields.email, 254);
    const designOption = cleanField(fields["design-option"], 80);
    const message = cleanField(fields.message, 5000);

    if (!name || !email || !message) {
      throw new Error("A required field is missing.");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("The email address is invalid.");
    }
    if (
      designOption !== "I have a 3D file" &&
      designOption !== "Please create the design"
    ) {
      throw new Error("The design option is invalid.");
    }

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
      let sheet = spreadsheet.getSheetByName(SHEET_NAME);
      if (!sheet) {
        sheet = spreadsheet.insertSheet(SHEET_NAME);
      }
      if (sheet.getLastRow() === 0) {
        sheet.appendRow(HEADERS);
        sheet.setFrozenRows(1);
      }
      sheet.appendRow([
        new Date(),
        safeCell(name),
        safeCell(email),
        safeCell(designOption),
        safeCell(message),
      ]);
    } finally {
      lock.releaseLock();
    }

    response = {
      type: "aaa-prints-quote",
      status: "success",
    };
  } catch (error) {
    console.error(error);
    if (
      error.message === "A required field is missing." ||
      error.message === "The email address is invalid." ||
      error.message === "The design option is invalid."
    ) {
      response.message = error.message;
    } else {
      response.message = "We couldn't save your request. Please try again later.";
    }
  }

  const message = JSON.stringify(response);
  return HtmlService.createHtmlOutput(
    "<!doctype html><html><body><script>" +
      "window.parent.postMessage(" + message + ", '*');" +
      "</script></body></html>"
  ).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function cleanField(value, maxLength) {
  return String(value || "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLength);
}

function safeCell(value) {
  return /^[\s]*[=+\-@]/.test(value) ? "'" + value : value;
}
