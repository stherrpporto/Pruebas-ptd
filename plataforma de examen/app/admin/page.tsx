"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { BookOpen, Plus, Edit, Trash2, Key, Clock, Calendar, ExternalLink, LogOut } from "lucide-react"
import { requireAuth, logout } from "@/lib/auth"
import {
  getExams,
  createExam,
  updateExam,
  deleteExam,
  getAccessCodes,
  generateAccessCode,
  deactivateAccessCode,
  type Exam,
  type AccessCode,
} from "@/lib/google-sheets"
import { AccessCodeGenerator } from "@/components/access-code-generator"

export default function AdminDashboard() {
  const [exams, setExams] = useState<Exam[]>([])
  const [accessCodes, setAccessCodes] = useState<AccessCode[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [editingExam, setEditingExam] = useState<Exam | null>(null)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)

  // Form states
  const [examForm, setExamForm] = useState({
    title: "",
    duration: "",
    deadline: "",
    driveLink: "",
  })

  useEffect(() => {
    const user = requireAuth(["admin"])
    if (!user) return

    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [examsData, codesData] = await Promise.all([getExams(), getAccessCodes()])
      setExams(examsData)
      setAccessCodes(codesData)
    } catch (error) {
      console.error("Error loading data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const newExam = await createExam({
        title: examForm.title,
        duration: Number.parseInt(examForm.duration),
        deadline: new Date(examForm.deadline).toISOString(),
        driveLink: examForm.driveLink,
        isActive: true,
      })

      setExams([...exams, newExam])
      setExamForm({ title: "", duration: "", deadline: "", driveLink: "" })
      setIsCreateDialogOpen(false)
    } catch (error) {
      console.error("Error creating exam:", error)
    }
  }

  const handleUpdateExam = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingExam) return

    try {
      const updatedExam = await updateExam(editingExam.id, {
        title: examForm.title,
        duration: Number.parseInt(examForm.duration),
        deadline: new Date(examForm.deadline).toISOString(),
        driveLink: examForm.driveLink,
      })

      if (updatedExam) {
        setExams(exams.map((exam) => (exam.id === editingExam.id ? updatedExam : exam)))
        setEditingExam(null)
        setExamForm({ title: "", duration: "", deadline: "", driveLink: "" })
      }
    } catch (error) {
      console.error("Error updating exam:", error)
    }
  }

  const handleDeleteExam = async (examId: string) => {
    try {
      await deleteExam(examId)
      setExams(exams.filter((exam) => exam.id !== examId))
    } catch (error) {
      console.error("Error deleting exam:", error)
    }
  }

  const handleGenerateCode = async (length: 3 | 4 | 6) => {
    try {
      const newCode = await generateAccessCode(length)
      const updatedCodes = await getAccessCodes()
      setAccessCodes(updatedCodes)
    } catch (error) {
      console.error("Error generating code:", error)
    }
  }

  const handleDeactivateCode = async (code: string) => {
    try {
      await deactivateAccessCode(code)
      setAccessCodes(accessCodes.map((ac) => (ac.code === code ? { ...ac, isActive: false } : ac)))
    } catch (error) {
      console.error("Error deactivating code:", error)
    }
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedCode(text)
      setTimeout(() => setCopiedCode(null), 2000)
    } catch (error) {
      console.error("Error copying to clipboard:", error)
    }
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

  const openEditDialog = (exam: Exam) => {
    setEditingExam(exam)
    setExamForm({
      title: exam.title,
      duration: exam.duration.toString(),
      deadline: new Date(exam.deadline).toISOString().slice(0, 16),
      driveLink: exam.driveLink,
    })
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Cargando panel de administración...</p>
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
              <h1 className="text-xl font-semibold">Panel de Administración</h1>
              <p className="text-sm text-muted-foreground">Gestión de exámenes y códigos de acceso</p>
            </div>
          </div>
          <Button variant="outline" onClick={logout} className="flex items-center gap-2 bg-transparent">
            <LogOut className="h-4 w-4" />
            Cerrar Sesión
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="exams" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 max-w-md">
            <TabsTrigger value="exams" className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              Exámenes
            </TabsTrigger>
            <TabsTrigger value="codes" className="flex items-center gap-2">
              <Key className="h-4 w-4" />
              Códigos de Acceso
            </TabsTrigger>
          </TabsList>

          <TabsContent value="exams" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-semibold">Gestión de Exámenes</h2>
                <p className="text-muted-foreground">Crear, editar y eliminar exámenes disponibles</p>
              </div>
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    Nuevo Examen
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Crear Nuevo Examen</DialogTitle>
                    <DialogDescription>Completa la información del examen que deseas publicar</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleCreateExam} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="title">Título del Examen</Label>
                      <Input
                        id="title"
                        value={examForm.title}
                        onChange={(e) => setExamForm({ ...examForm, title: e.target.value })}
                        placeholder="Ej: Examen de Matemáticas - Unidad 1"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="duration">Duración (minutos)</Label>
                      <Input
                        id="duration"
                        type="number"
                        value={examForm.duration}
                        onChange={(e) => setExamForm({ ...examForm, duration: e.target.value })}
                        placeholder="90"
                        min="1"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="deadline">Fecha Límite</Label>
                      <Input
                        id="deadline"
                        type="datetime-local"
                        value={examForm.deadline}
                        onChange={(e) => setExamForm({ ...examForm, deadline: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="driveLink">Enlace de Google Drive</Label>
                      <Input
                        id="driveLink"
                        type="url"
                        value={examForm.driveLink}
                        onChange={(e) => setExamForm({ ...examForm, driveLink: e.target.value })}
                        placeholder="https://drive.google.com/file/d/..."
                        required
                      />
                    </div>
                    <DialogFooter>
                      <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                        Cancelar
                      </Button>
                      <Button type="submit">Crear Examen</Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid gap-4">
              {exams.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">No hay exámenes publicados</h3>
                    <p className="text-muted-foreground text-center mb-4">
                      Comienza creando tu primer examen para que los estudiantes puedan acceder
                    </p>
                    <Button onClick={() => setIsCreateDialogOpen(true)} className="flex items-center gap-2">
                      <Plus className="h-4 w-4" />
                      Crear Primer Examen
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                exams.map((exam) => (
                  <Card key={exam.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <CardTitle className="text-lg">{exam.title}</CardTitle>
                          <CardDescription className="flex items-center gap-4 text-sm">
                            <span className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              {exam.duration} min
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              {formatDate(exam.deadline)}
                            </span>
                          </CardDescription>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={new Date(exam.deadline) > new Date() ? "default" : "secondary"}>
                            {new Date(exam.deadline) > new Date() ? "Disponible" : "Vencido"}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => window.open(exam.driveLink, "_blank")}
                            className="flex items-center gap-2"
                          >
                            <ExternalLink className="h-4 w-4" />
                            Ver en Drive
                          </Button>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm" onClick={() => openEditDialog(exam)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="outline" size="sm">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>¿Eliminar examen?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Esta acción no se puede deshacer. El examen "{exam.title}" será eliminado
                                  permanentemente.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDeleteExam(exam.id)}>
                                  Eliminar
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="codes" className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold mb-2">Códigos de Acceso</h2>
              <p className="text-muted-foreground">Generar y gestionar códigos para estudiantes</p>
            </div>

            <AccessCodeGenerator accessCodes={accessCodes} onCodesUpdate={setAccessCodes} />
          </TabsContent>
        </Tabs>

        {/* Edit Exam Dialog */}
        <Dialog open={!!editingExam} onOpenChange={() => setEditingExam(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Editar Examen</DialogTitle>
              <DialogDescription>Modifica la información del examen</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleUpdateExam} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit-title">Título del Examen</Label>
                <Input
                  id="edit-title"
                  value={examForm.title}
                  onChange={(e) => setExamForm({ ...examForm, title: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-duration">Duración (minutos)</Label>
                <Input
                  id="edit-duration"
                  type="number"
                  value={examForm.duration}
                  onChange={(e) => setExamForm({ ...examForm, duration: e.target.value })}
                  min="1"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-deadline">Fecha Límite</Label>
                <Input
                  id="edit-deadline"
                  type="datetime-local"
                  value={examForm.deadline}
                  onChange={(e) => setExamForm({ ...examForm, deadline: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-driveLink">Enlace de Google Drive</Label>
                <Input
                  id="edit-driveLink"
                  type="url"
                  value={examForm.driveLink}
                  onChange={(e) => setExamForm({ ...examForm, driveLink: e.target.value })}
                  required
                />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setEditingExam(null)}>
                  Cancelar
                </Button>
                <Button type="submit">Guardar Cambios</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  )
}
