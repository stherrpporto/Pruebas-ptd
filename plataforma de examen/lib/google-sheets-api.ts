// Updated Google Sheets integration with real API calls
// This replaces the mock implementation in google-sheets.ts

export interface Exam {
  id: string
  title: string
  duration: number // in minutes
  deadline: string // ISO date string
  driveLink: string
  isActive: boolean
  createdAt: string
}

export interface AccessCode {
  code: string
  isActive: boolean
  createdAt: string
  lastUsed?: string
}

// Configuration - replace with your Google Apps Script web app URL
const GOOGLE_APPS_SCRIPT_URL = "https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec"

// Helper function to make requests to Google Apps Script
async function makeGoogleSheetsRequest(action: string, data: any = {}) {
  try {
    const response = await fetch(GOOGLE_APPS_SCRIPT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        action,
        ...data,
      }),
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const result = await response.json()

    if (result.error) {
      throw new Error(result.error)
    }

    return result
  } catch (error) {
    console.error("Google Sheets API error:", error)
    throw error
  }
}

// Exam management functions
export async function getExams(): Promise<Exam[]> {
  const result = await makeGoogleSheetsRequest("getExams")
  return result.map((exam: any) => ({
    id: exam.ID,
    title: exam.Title,
    duration: exam.Duration,
    deadline: exam.Deadline,
    driveLink: exam.DriveLink,
    isActive: exam.IsActive,
    createdAt: exam.CreatedAt,
  }))
}

export async function getAvailableExams(): Promise<Exam[]> {
  const exams = await getExams()
  const now = new Date()
  return exams.filter((exam) => new Date(exam.deadline) > now)
}

export async function createExam(exam: Omit<Exam, "id" | "createdAt">): Promise<Exam> {
  const result = await makeGoogleSheetsRequest("createExam", { exam })
  return {
    id: result.id,
    title: result.title,
    duration: result.duration,
    deadline: result.deadline,
    driveLink: result.driveLink,
    isActive: result.isActive,
    createdAt: result.createdAt,
  }
}

export async function updateExam(id: string, updates: Partial<Exam>): Promise<Exam | null> {
  const result = await makeGoogleSheetsRequest("updateExam", { id, updates })

  if (!result) return null

  return {
    id: result.ID,
    title: result.Title,
    duration: result.Duration,
    deadline: result.Deadline,
    driveLink: result.DriveLink,
    isActive: result.IsActive,
    createdAt: result.CreatedAt,
  }
}

export async function deleteExam(id: string): Promise<boolean> {
  const result = await makeGoogleSheetsRequest("deleteExam", { id })
  return result
}

// Access code management functions
export async function getAccessCodes(): Promise<AccessCode[]> {
  const result = await makeGoogleSheetsRequest("getAccessCodes")
  return result.map((code: any) => ({
    code: code.Code,
    isActive: code.IsActive,
    createdAt: code.CreatedAt,
    lastUsed: code.LastUsed || undefined,
  }))
}

export async function generateAccessCode(length: 3 | 4 | 6 = 4): Promise<string> {
  const result = await makeGoogleSheetsRequest("generateAccessCode", { length })
  return result.code
}

export async function deactivateAccessCode(code: string): Promise<boolean> {
  const result = await makeGoogleSheetsRequest("deactivateAccessCode", { code })
  return result
}

export async function validateAccessCode(code: string): Promise<boolean> {
  const result = await makeGoogleSheetsRequest("validateAccessCode", { code })
  return result
}

export async function validateAdminPassword(password: string): Promise<boolean> {
  const result = await makeGoogleSheetsRequest("validateAdminPassword", { password })
  return result
}
