"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BookOpen, Shield, Users } from "lucide-react"

export default function HomePage() {
  const [adminPassword, setAdminPassword] = useState("")
  const [studentCode, setStudentCode] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Simulate authentication
    setTimeout(() => {
      if (adminPassword === "admin123") {
        localStorage.setItem("userRole", "admin")
        window.location.href = "/admin"
      } else {
        alert("Contraseña incorrecta")
      }
      setIsLoading(false)
    }, 1000)
  }

  const handleStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Simulate code validation
    setTimeout(() => {
      if (studentCode.length >= 3) {
        localStorage.setItem("userRole", "student")
        localStorage.setItem("accessCode", studentCode)
        window.location.href = "/student"
      } else {
        alert("Código de acceso inválido")
      }
      setIsLoading(false)
    }, 1000)
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="p-3 bg-primary/10 rounded-full">
              <BookOpen className="h-8 w-8 text-primary" />
            </div>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-balance">Plataforma de Exámenes</h1>
            <p className="text-muted-foreground text-pretty">
              Sistema seguro para la gestión y presentación de exámenes estudiantiles
            </p>
          </div>
        </div>

        <Tabs defaultValue="student" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="student" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Estudiante
            </TabsTrigger>
            <TabsTrigger value="admin" className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Administrador
            </TabsTrigger>
          </TabsList>

          <TabsContent value="student">
            <Card>
              <CardHeader>
                <CardTitle>Acceso de Estudiante</CardTitle>
                <CardDescription>Ingresa el código de acceso proporcionado por tu coordinador</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleStudentLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="studentCode">Código de Acceso</Label>
                    <Input
                      id="studentCode"
                      type="text"
                      placeholder="Ingresa tu código"
                      value={studentCode}
                      onChange={(e) => setStudentCode(e.target.value.toUpperCase())}
                      className="text-center text-lg tracking-widest"
                      maxLength={6}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={isLoading || studentCode.length < 3}>
                    {isLoading ? "Verificando..." : "Ingresar"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="admin">
            <Card>
              <CardHeader>
                <CardTitle>Acceso de Administrador</CardTitle>
                <CardDescription>Ingresa la contraseña de coordinador para gestionar exámenes</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAdminLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="adminPassword">Contraseña</Label>
                    <Input
                      id="adminPassword"
                      type="password"
                      placeholder="Contraseña de administrador"
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={isLoading || !adminPassword}>
                    {isLoading ? "Verificando..." : "Ingresar"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="text-center text-sm text-muted-foreground">
          <p>Sistema de exámenes seguro con restricciones de acceso</p>
        </div>
      </div>
    </div>
  )
}
