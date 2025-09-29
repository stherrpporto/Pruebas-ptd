// Access code validation utilities
export interface CodeValidationResult {
  isValid: boolean
  reason?: string
  code?: string
}

export function validateCodeFormat(code: string): CodeValidationResult {
  // Remove whitespace and convert to uppercase
  const cleanCode = code.trim().toUpperCase()

  // Check length
  if (![3, 4, 6].includes(cleanCode.length)) {
    return {
      isValid: false,
      reason: "El código debe tener 3, 4 o 6 caracteres",
    }
  }

  // Check characters (only alphanumeric)
  const validChars = /^[A-Z0-9]+$/
  if (!validChars.test(cleanCode)) {
    return {
      isValid: false,
      reason: "El código solo puede contener letras y números",
    }
  }

  // Avoid confusing characters
  const confusingChars = /[0O1IL]/
  if (confusingChars.test(cleanCode)) {
    return {
      isValid: false,
      reason: "El código contiene caracteres que pueden causar confusión (0, O, 1, I, L)",
    }
  }

  return {
    isValid: true,
    code: cleanCode,
  }
}

export function generateSecureCode(length: 3 | 4 | 6): string {
  // Use characters that are less likely to be confused
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"
  let code = ""

  for (let i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }

  return code
}

export function isCodeExpired(createdAt: string, expirationHours = 24 * 7): boolean {
  const created = new Date(createdAt)
  const now = new Date()
  const hoursDiff = (now.getTime() - created.getTime()) / (1000 * 60 * 60)

  return hoursDiff > expirationHours
}

export function getCodeStrength(code: string): "weak" | "medium" | "strong" {
  if (code.length <= 3) return "weak"
  if (code.length === 4) return "medium"
  return "strong"
}

export function formatCodeForDisplay(code: string): string {
  // Add spaces for better readability
  if (code.length === 6) {
    return `${code.slice(0, 3)} ${code.slice(3)}`
  }
  return code
}

export function sanitizeCodeInput(input: string): string {
  return input
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "") // Remove non-alphanumeric characters
    .replace(/[0O]/g, "Q") // Replace confusing characters
    .replace(/[1IL]/g, "J")
}
