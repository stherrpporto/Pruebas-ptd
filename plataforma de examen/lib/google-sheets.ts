// Google Sheets integration utilities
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

// Mock data for development - replace with actual Google Sheets API calls
const mockExams: Exam[] = [
  {
    id: "1",
    title: "Examen de Matemáticas - Unidad 1",
    duration: 90,
    deadline: "2024-12-31T23:59:59Z",
    driveLink: "https://drive.google.com/file/d/example1",
    isActive: true,
    createdAt: "2024-01-15T10:00:00Z",
  },
  {
    id: "2",
    title: "Evaluación de Historia - Siglo XX",
    duration: 120,
    deadline: "2024-12-25T18:00:00Z",
    driveLink: "https://drive.google.com/file/d/example2",
    isActive: true,
    createdAt: "2024-01-16T14:30:00Z",
  },
]

const mockAccessCodes: AccessCode[] = [
  { code: "ABC123", isActive: true, createdAt: "2024-01-15T09:00:00Z" },
  { code: "XYZ789", isActive: true, createdAt: "2024-01-16T11:00:00Z" },
  { code: "DEF456", isActive: false, createdAt: "2024-01-14T16:00:00Z" },
]

export async function getExams(): Promise<Exam[]> {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 500))
  return mockExams.filter((exam) => exam.isActive)
}

export async function getAvailableExams(): Promise<Exam[]> {
  const exams = await getExams()
  const now = new Date()

  return exams.filter((exam) => new Date(exam.deadline) > now)
}

export async function createExam(exam: Omit<Exam, "id" | "createdAt">): Promise<Exam> {
  const newExam: Exam = {
    ...exam,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  }

  mockExams.push(newExam)
  return newExam
}

export async function updateExam(id: string, updates: Partial<Exam>): Promise<Exam | null> {
  const examIndex = mockExams.findIndex((exam) => exam.id === id)
  if (examIndex === -1) return null

  mockExams[examIndex] = { ...mockExams[examIndex], ...updates }
  return mockExams[examIndex]
}

export async function deleteExam(id: string): Promise<boolean> {
  const examIndex = mockExams.findIndex((exam) => exam.id === id)
  if (examIndex === -1) return false

  mockExams.splice(examIndex, 1)
  return true
}

export async function getAccessCodes(): Promise<AccessCode[]> {
  await new Promise((resolve) => setTimeout(resolve, 300))
  return mockAccessCodes
}

export async function generateAccessCode(length: 3 | 4 | 6 = 4): Promise<string> {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
  let code = ""

  for (let i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }

  // Check if code already exists
  const existingCodes = await getAccessCodes()
  if (existingCodes.some((ac) => ac.code === code)) {
    return generateAccessCode(length) // Regenerate if duplicate
  }

  const newAccessCode: AccessCode = {
    code,
    isActive: true,
    createdAt: new Date().toISOString(),
  }

  mockAccessCodes.push(newAccessCode)
  return code
}

export async function deactivateAccessCode(code: string): Promise<boolean> {
  const codeIndex = mockAccessCodes.findIndex((ac) => ac.code === code)
  if (codeIndex === -1) return false

  mockAccessCodes[codeIndex].isActive = false
  return true
}

export async function validateAccessCode(code: string): Promise<boolean> {
  const accessCode = mockAccessCodes.find((ac) => ac.code === code)
  return accessCode?.isActive || false
}
