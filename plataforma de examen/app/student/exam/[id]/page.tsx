"use client"

import { useEffect, useState, useRef } from "react"
import { useParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Clock, AlertTriangle, ExternalLink, ArrowLeft, Shield, Eye } from "lucide-react"
import { requireAuth, logout } from "@/lib/auth"
import { deactivateAccessCode, type Exam } from "@/lib/google-sheets"
import { SecurityMonitor, disableTextSelection, restrictCursor, type SecurityViolation } from "@/lib/security"

export default function ExamViewer() {
  const params = useParams()
  const [exam, setExam] = useState<Exam | null>(null)
  const [timeRemaining, setTimeRemaining] = useState<number>(0)
  const [isActive, setIsActive] = useState(true)
  const [violations, setViolations] = useState<SecurityViolation[]>([])
  const [securityMonitor, setSecurityMonitor] = useState<SecurityMonitor | null>(null)
  const [user, setUser] = useState<{ role: string; accessCode?: string } | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const startTimeRef = useRef<Date | null>(null)

  useEffect(() => {
    const currentUser = requireAuth(["student"])
    if (!currentUser) return

    setUser(currentUser)

    // Load exam data
    const examData = localStorage.getItem("currentExam")
    if (!examData) {
      window.location.href = "/student"
      return
    }

    const parsedExam: Exam = JSON.parse(examData)
    setExam(parsedExam)
    startTimeRef.current = new Date()
    setTimeRemaining(parsedExam.duration * 60) // Convert minutes to seconds

    // Apply security restrictions
    disableTextSelection()
    restrictCursor()

    // Initialize security monitor
    const monitor = new SecurityMonitor(
      (violation) => {
        setViolations((prev) => [...prev, violation])
      },
      () => {
        handleSecurityViolation()
      },
    )
    setSecurityMonitor(monitor)

    // Start timer
    intervalRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          handleTimeUp()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    // Cleanup
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
      if (monitor) monitor.destroy()
    }
  }, [])

  const handleSecurityViolation = async () => {
    setIsActive(false)

    // Deactivate the user's access code
    if (user?.accessCode) {
      try {
        await deactivateAccessCode(user.accessCode)
      } catch (error) {
        console.error("Error deactivating access code:", error)
      }
    }

    // Show violation message and logout
    setTimeout(() => {
      alert("Sesión cerrada por violación de seguridad. Tu código de acceso ha sido desactivado.")
      logout()
    }, 1000)
  }

  const handleTimeUp = () => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    if (securityMonitor) securityMonitor.destroy()
    alert("Tiempo agotado. El examen ha finalizado.")
    window.location.href = "/student"
  }

  const handleFinishExam = () => {
    if (confirm("¿Estás seguro de que quieres finalizar el examen?")) {
      if (intervalRef.current) clearInterval(intervalRef.current)
      if (securityMonitor) securityMonitor.destroy()
      localStorage.removeItem("currentExam")
      window.location.href = "/student"
    }
  }

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
    }
    return `${minutes}:${secs.toString().padStart(2, "0")}`
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high":
        return "text-destructive"
      case "medium":
        return "text-warning"
      default:
        return "text-muted-foreground"
    }
  }

  if (!exam) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Cargando examen...</p>
        </div>
      </div>
    )
  }

  if (!isActive) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <Shield className="h-5 w-5" />
              Sesión Terminada por Violación de Seguridad
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Tu sesión ha sido cerrada automáticamente por violación de las reglas de seguridad. Tu código de acceso
                ha sido desactivado y deberás solicitar uno nuevo al coordinador.
              </AlertDescription>
            </Alert>
            <div className="space-y-2">
              <h4 className="font-medium">Violaciones detectadas:</h4>
              <div className="max-h-40 overflow-y-auto space-y-1">
                {violations.map((violation, index) => (
                  <div key={index} className="text-sm p-2 bg-muted rounded">
                    <div className="flex items-center justify-between">
                      <span className={getSeverityColor(violation.severity)}>{violation.description}</span>
                      <Badge variant={violation.severity === "high" ? "destructive" : "secondary"} className="text-xs">
                        {violation.severity}
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">{violation.timestamp.toLocaleTimeString()}</div>
                  </div>
                ))}
              </div>
            </div>
            <Button onClick={logout} className="w-full">
              Volver al Inicio
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Fixed header with timer and controls */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-card/95 backdrop-blur">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" onClick={() => (window.location.href = "/student")}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="font-semibold text-sm">{exam.title}</h1>
              <p className="text-xs text-muted-foreground">Modo de examen seguro activo</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant={timeRemaining < 300 ? "destructive" : "default"} className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {formatTime(timeRemaining)}
            </Badge>
            <Button variant="outline" size="sm" onClick={handleFinishExam}>
              Finalizar Examen
            </Button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="pt-20 pb-8">
        <div className="container mx-auto px-4">
          <div className="space-y-6">
            <Alert>
              <Shield className="h-4 w-4" />
              <AlertDescription>
                <strong>Modo seguro activado:</strong> Sistema de monitoreo activo. No puedes copiar, descargar, cambiar
                de pestaña, usar atajos de teclado o herramientas de desarrollador. Cualquier violación cerrará tu
                sesión automáticamente.
              </AlertDescription>
            </Alert>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Documento del Examen</span>
                  <Badge variant="outline">Duración: {exam.duration} min</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-muted-foreground">
                    Haz clic en el botón de abajo para abrir el documento del examen en Google Drive. El documento se
                    abrirá en una nueva pestaña con restricciones de seguridad aplicadas.
                  </p>
                  <div className="flex justify-center">
                    <Button
                      onClick={() => window.open(exam.driveLink, "_blank", "noopener,noreferrer")}
                      className="flex items-center gap-2"
                      size="lg"
                    >
                      <ExternalLink className="h-5 w-5" />
                      Abrir Documento del Examen
                    </Button>
                  </div>
                  <div className="text-center text-sm text-muted-foreground">
                    <p>El documento se abrirá en Google Drive con restricciones de descarga y copia</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Security monitoring dashboard */}
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Eye className="h-4 w-4" />
                    Estado de Seguridad
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span>Sesión activa</span>
                      <Badge variant="default">✓ Activa</Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span>Monitoreo de seguridad</span>
                      <Badge variant="default">✓ Habilitado</Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span>Restricciones aplicadas</span>
                      <Badge variant="default">✓ Todas</Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span>Código de acceso</span>
                      <Badge variant="outline" className="font-mono">
                        {user?.accessCode}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4" />
                    Registro de Actividad
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Violaciones detectadas</span>
                      <Badge variant={violations.length > 0 ? "destructive" : "default"}>
                        {violations.length} violaciones
                      </Badge>
                    </div>
                    {violations.length > 0 && (
                      <div className="max-h-24 overflow-y-auto space-y-1">
                        {violations.slice(-3).map((violation, index) => (
                          <div key={index} className="text-xs p-1 bg-muted rounded">
                            <div className={getSeverityColor(violation.severity)}>{violation.description}</div>
                            <div className="text-muted-foreground">{violation.timestamp.toLocaleTimeString()}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Instructions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Instrucciones Importantes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>• Mantén esta pestaña activa durante todo el examen</p>
                  <p>• No cambies de pestaña, minimices la ventana o uses Alt+Tab</p>
                  <p>• No uses atajos de teclado como Ctrl+C, Ctrl+V, F12, etc.</p>
                  <p>• No hagas clic derecho ni intentes imprimir</p>
                  <p>• El sistema detectará automáticamente cualquier violación</p>
                  <p>• Tu código de acceso será desactivado si violas las reglas</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
