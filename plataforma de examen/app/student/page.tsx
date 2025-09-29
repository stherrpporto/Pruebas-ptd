"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { BookOpen, Clock, Calendar, ExternalLink, LogOut, AlertTriangle, User } from "lucide-react"
import { requireAuth, logout } from "@/lib/auth"
import { getAvailableExams, type Exam } from "@/lib/google-sheets"

export default function StudentDashboard() {
  const [exams, setExams] = useState<Exam[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [user, setUser] = useState<{ role: string; accessCode?: string } | null>(null)

  useEffect(() => {
    const currentUser = requireAuth(["student"])
    if (!currentUser) return

    setUser(currentUser)
    loadExams()
  }, [])

  const loadExams = async () => {
    try {
      const availableExams = await getAvailableExams()
      setExams(availableExams)
    } catch (error) {
      console.error("Error loading exams:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleStartExam = (exam: Exam) => {
    // Store exam info and redirect to secure exam viewer
    localStorage.setItem("currentExam", JSON.stringify(exam))
    window.location.href = `/student/exam/${exam.id}`
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("es-ES", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getTimeRemaining = (deadline: string) => {
    const now = new Date()
    const deadlineDate = new Date(deadline)
    const diff = deadlineDate.getTime() - now.getTime()

    if (diff <= 0) return "Vencido"

    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))

    if (days > 0) return `${days}d ${hours}h restantes`
    if (hours > 0) return `${hours}h ${minutes}m restantes`
    return `${minutes}m restantes`
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Cargando exámenes disponibles...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <BookOpen className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-semibold">Portal de Estudiante</h1>
              <p className="text-sm text-muted-foreground">Exámenes disponibles para presentar</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm">
              <User className="h-4 w-4" />
              <span className="font-mono">{user?.accessCode}</span>
            </div>
            <Button variant="outline" onClick={logout} className="flex items-center gap-2 bg-transparent">
              <LogOut className="h-4 w-4" />
              Salir
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>Importante:</strong> Durante la presentación del examen no podrás copiar texto, descargar
              archivos, cambiar de pestaña o minimizar la ventana. Cualquier violación cerrará automáticamente tu
              sesión.
            </AlertDescription>
          </Alert>

          <div>
            <h2 className="text-2xl font-semibold mb-2">Exámenes Disponibles</h2>
            <p className="text-muted-foreground">Selecciona un examen para comenzar a presentarlo</p>
          </div>

          <div className="grid gap-4">
            {exams.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No hay exámenes disponibles</h3>
                  <p className="text-muted-foreground text-center">
                    No hay exámenes activos en este momento. Consulta con tu coordinador para más información.
                  </p>
                </CardContent>
              </Card>
            ) : (
              exams.map((exam) => {
                const timeRemaining = getTimeRemaining(exam.deadline)
                const isExpired = timeRemaining === "Vencido"

                return (
                  <Card key={exam.id} className={isExpired ? "opacity-60" : ""}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <CardTitle className="text-lg">{exam.title}</CardTitle>
                          <CardDescription className="flex items-center gap-4 text-sm">
                            <span className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              {exam.duration} minutos
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              Hasta: {formatDate(exam.deadline)}
                            </span>
                          </CardDescription>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <Badge variant={isExpired ? "secondary" : "default"}>{timeRemaining}</Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <div className="text-sm text-muted-foreground">
                          <p>Haz clic en "Comenzar Examen" para acceder al documento</p>
                        </div>
                        <Button
                          onClick={() => handleStartExam(exam)}
                          disabled={isExpired}
                          className="flex items-center gap-2"
                        >
                          <ExternalLink className="h-4 w-4" />
                          {isExpired ? "Examen Vencido" : "Comenzar Examen"}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )
              })
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
