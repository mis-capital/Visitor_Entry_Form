var FOLDER_ID = "1g4bsFcGvkbOJkb82u07WpuqC-5sekdgc";

/* =====================================================================
 * API ENTRY POINTS (new) — used by the Vercel-hosted form
 * ===================================================================== */

// GET  ?action=options  → dropdown/radio options (JSON)
// GET  (no action)      → old Apps Script form page (kept as fallback)
function doGet(e) {
  var action = e && e.parameter ? e.parameter.action : null;

  if (action === 'options') {
    try {
      return jsonOut(getDropdownOptions());
    } catch (err) {
      return jsonOut({ status: "error", message: err.toString() });
    }
  }

  // Fallback: old form still opens from the Apps Script URL
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle("Visitor Entry Form")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// POST body: { action: "submit" | "onFormSubmit", data: {...} }
function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents);

    if (body.action === 'submit') {
      return jsonOut(processFormSubmission(body.data));
    }

    if (body.action === 'onFormSubmit') {
      onFormSubmit();
      return jsonOut({ status: "success" });
    }

    return jsonOut({ status: "error", message: "Unknown action" });
  } catch (err) {
    Logger.log(err);
    return jsonOut({ status: "error", message: err.toString() });
  }
}

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/* =====================================================================
 * EXISTING LOGIC — UNCHANGED (same sheet, same columns, same order)
 * ===================================================================== */

function getDropdownOptions() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const purposeSheet = ss.getSheetByName("Purpose");
  const postSheet = ss.getSheetByName("Interview_Post");

  const purposeValues = purposeSheet.getRange("A2:A" + purposeSheet.getLastRow()).getValues().flat().filter(String);
  const postValues = postSheet.getRange("A2:A" + postSheet.getLastRow()).getValues().flat().filter(String);

  return {
    purposes: purposeValues,
    interviewPosts: postValues
  };
}

function processFormSubmission(formData) {
  try {
    var timestamp = new Date().toLocaleString();
    var imageBlob = saveImageToDrive(formData.image, formData.name);
    saveDataToSheet(formData, timestamp, imageBlob);
    return { status: "success", message: "Saved successfully", timestamp };
  } catch (error) {
    Logger.log(error);
    return { status: "error", message: error.toString() };
  }
}

function saveImageToDrive(imageDataUrl, userName) {
  var folder = DriveApp.getFolderById(FOLDER_ID);
  var blob = convertBase64ToBlob(imageDataUrl);
  var fileName = userName.replace(/\s+/g, '_') + '_' + new Date().getTime() + '.jpg';
  var file = folder.createFile(blob.setName(fileName));
  return file;
}

function convertBase64ToBlob(imageDataUrl) {
  var base64Data = imageDataUrl.split(',')[1];
  return Utilities.newBlob(Utilities.base64Decode(base64Data), 'image/jpeg', 'image.jpg');
}

function saveDataToSheet(formData, timestamp, imageFile) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Check-In');

  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      "Entry No","Timestamp", "Company", "Name", "Phone", "Alternate Phone",
      "Purpose", "Interview Post", "Address", "Check In Time ","Check Out Time", "Image URL","Whom to Meet"
    ]);
  }
  if(formData.whom === 'Other'){
    var whomToMeet = formData.otherWhomToMeet
  }else{
    var whomToMeet = formData.whom
  }
  let purpose = formData.purpose + "-" +formData.interviewPost;
  sheet.appendRow([
    "",
    timestamp,
    formData.company,
    formData.name,
    formData.phone,
    formData.altPhone,
    purpose,
    formData.address,
    "",
    "",
    imageFile.getUrl(),
    whomToMeet

  ]);
}

function onFormSubmit() {
  checkOutForm();
}
