// Google Apps Script code for Google Sheets integration
// This code should be deployed as a Google Apps Script web app

// Declare variables
const SpreadsheetApp = SpreadsheetApp
const ContentService = ContentService
const Utilities = Utilities

// Spreadsheet configuration
const SPREADSHEET_ID = "YOUR_SPREADSHEET_ID_HERE" // Replace with your Google Sheets ID
const EXAMS_SHEET_NAME = "Exams"
const ACCESS_CODES_SHEET_NAME = "AccessCodes"
const ADMIN_PASSWORD = "admin123" // Change this to a secure password

// Initialize spreadsheet structure
function initializeSpreadsheet() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID)

  // Create Exams sheet
  let examsSheet = ss.getSheetByName(EXAMS_SHEET_NAME)
  if (!examsSheet) {
    examsSheet = ss.insertSheet(EXAMS_SHEET_NAME)
    examsSheet
      .getRange(1, 1, 1, 7)
      .setValues([["ID", "Title", "Duration", "Deadline", "DriveLink", "IsActive", "CreatedAt"]])
    examsSheet.getRange(1, 1, 1, 7).setFontWeight("bold")
  }

  // Create AccessCodes sheet
  let codesSheet = ss.getSheetByName(ACCESS_CODES_SHEET_NAME)
  if (!codesSheet) {
    codesSheet = ss.insertSheet(ACCESS_CODES_SHEET_NAME)
    codesSheet.getRange(1, 1, 1, 4).setValues([["Code", "IsActive", "CreatedAt", "LastUsed"]])
    codesSheet.getRange(1, 1, 1, 4).setFontWeight("bold")
  }

  return { examsSheet, codesSheet }
}

// Main function to handle web app requests
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents)
    const action = data.action

    switch (action) {
      case "getExams":
        return ContentService.createTextOutput(JSON.stringify(getExams()))
      case "createExam":
        return ContentService.createTextOutput(JSON.stringify(createExam(data.exam)))
      case "updateExam":
        return ContentService.createTextOutput(JSON.stringify(updateExam(data.id, data.updates)))
      case "deleteExam":
        return ContentService.createTextOutput(JSON.stringify(deleteExam(data.id)))
      case "getAccessCodes":
        return ContentService.createTextOutput(JSON.stringify(getAccessCodes()))
      case "generateAccessCode":
        return ContentService.createTextOutput(JSON.stringify(generateAccessCode(data.length)))
      case "deactivateAccessCode":
        return ContentService.createTextOutput(JSON.stringify(deactivateAccessCode(data.code)))
      case "validateAccessCode":
        return ContentService.createTextOutput(JSON.stringify(validateAccessCode(data.code)))
      case "validateAdminPassword":
        return ContentService.createTextOutput(JSON.stringify(validateAdminPassword(data.password)))
      default:
        throw new Error("Invalid action")
    }
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ error: error.message }))
  }
}

// Exam management functions
function getExams() {
  const { examsSheet } = initializeSpreadsheet()
  const data = examsSheet.getDataRange().getValues()
  const headers = data[0]
  const rows = data.slice(1)

  return rows
    .map((row) => {
      const exam = {}
      headers.forEach((header, index) => {
        exam[header] = row[index]
      })
      return exam
    })
    .filter((exam) => exam.IsActive)
}

function createExam(examData) {
  const { examsSheet } = initializeSpreadsheet()
  const id = Utilities.getUuid()
  const createdAt = new Date().toISOString()

  const newRow = [id, examData.title, examData.duration, examData.deadline, examData.driveLink, true, createdAt]

  examsSheet.appendRow(newRow)

  return {
    id,
    title: examData.title,
    duration: examData.duration,
    deadline: examData.deadline,
    driveLink: examData.driveLink,
    isActive: true,
    createdAt,
  }
}

function updateExam(examId, updates) {
  const { examsSheet } = initializeSpreadsheet()
  const data = examsSheet.getDataRange().getValues()
  const headers = data[0]

  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === examId) {
      // ID is in first column
      // Update specified fields
      Object.keys(updates).forEach((key) => {
        const columnIndex = headers.indexOf(key)
        if (columnIndex !== -1) {
          examsSheet.getRange(i + 1, columnIndex + 1).setValue(updates[key])
        }
      })

      // Return updated exam
      const updatedRow = examsSheet.getRange(i + 1, 1, 1, headers.length).getValues()[0]
      const updatedExam = {}
      headers.forEach((header, index) => {
        updatedExam[header] = updatedRow[index]
      })
      return updatedExam
    }
  }

  return null
}

function deleteExam(examId) {
  const { examsSheet } = initializeSpreadsheet()
  const data = examsSheet.getDataRange().getValues()

  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === examId) {
      examsSheet.deleteRow(i + 1)
      return true
    }
  }

  return false
}

// Access code management functions
function getAccessCodes() {
  const { codesSheet } = initializeSpreadsheet()
  const data = codesSheet.getDataRange().getValues()
  const headers = data[0]
  const rows = data.slice(1)

  return rows.map((row) => {
    const code = {}
    headers.forEach((header, index) => {
      code[header] = row[index]
    })
    return code
  })
}

function generateAccessCode(length = 4) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
  let code = ""

  for (let i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }

  // Check if code already exists
  const existingCodes = getAccessCodes()
  if (existingCodes.some((ac) => ac.Code === code)) {
    return generateAccessCode(length) // Regenerate if duplicate
  }

  // Add to sheet
  const { codesSheet } = initializeSpreadsheet()
  const createdAt = new Date().toISOString()

  codesSheet.appendRow([code, true, createdAt, ""])

  return {
    code,
    isActive: true,
    createdAt,
    lastUsed: null,
  }
}

function deactivateAccessCode(code) {
  const { codesSheet } = initializeSpreadsheet()
  const data = codesSheet.getDataRange().getValues()

  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === code) {
      // Code is in first column
      codesSheet.getRange(i + 1, 2).setValue(false) // IsActive is in second column
      return true
    }
  }

  return false
}

function validateAccessCode(code) {
  const { codesSheet } = initializeSpreadsheet()
  const data = codesSheet.getDataRange().getValues()

  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === code && data[i][1] === true) {
      // Code exists and is active
      // Update last used timestamp
      codesSheet.getRange(i + 1, 4).setValue(new Date().toISOString())
      return true
    }
  }

  return false
}

function validateAdminPassword(password) {
  return password === ADMIN_PASSWORD
}

// Utility function to get available exams (not expired)
function getAvailableExams() {
  const exams = getExams()
  const now = new Date()

  return exams.filter((exam) => new Date(exam.Deadline) > now)
}
