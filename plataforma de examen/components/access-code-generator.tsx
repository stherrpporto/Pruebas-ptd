"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Copy, Check, Key, Plus, Trash2 } from "lucide-react"
import { generateAccessCode, deactivateAccessCode, type AccessCode } from "@/lib/google-sheets"

interface AccessCodeGeneratorProps {
  accessCodes: AccessCode[]
  onCodesUpdate: (codes: AccessCode[]) => void
}

export function AccessCodeGenerator({ accessCodes, onCodesUpdate }: AccessCodeGeneratorProps) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const [batchSize, setBatchSize] = useState("1")
  const [codeLength, setCodeLength] = useState<3 | 4 | 6>(4)

  const handleGenerateCode = async (length: 3 | 4 | 6) => {
    setIsGenerating(true)
    try {
      await generateAccessCode(length)
      // Refresh codes list - this would typically come from parent component
      window.location.reload()
    } catch (error) {
      console.error("Error generating code:", error)
      alert("Error al generar código de acceso")
    } finally {
      setIsGenerating(false)
    }
  }

  const handleBatchGenerate = async () => {
    const count = Number.parseInt(batchSize)
    if (count < 1 || count > 50) {
      alert("El número de códigos debe estar entre 1 y 50")
      return
    }

    setIsGenerating(true)
    try {
      const promises = Array.from({ length: count }, () => generateAccessCode(codeLength))
      await Promise.all(promises)
      window.location.reload()
    } catch (error) {
      console.error("Error generating batch codes:", error)
      alert("Error al generar códigos en lote")
    } finally {
      setIsGenerating(false)
    }
  }

  const handleDeactivateCode = async (code: string) => {
    try {
      await deactivateAccessCode(code)
      onCodesUpdate(accessCodes.map((ac) => (ac.code === code ? { ...ac, isActive: false } : ac)))
    } catch (error) {
      console.error("Error deactivating code:", error)
      alert("Error al desactivar código")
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

  const activeCodesCount = accessCodes.filter((code) => code.isActive).length
  const totalCodesCount = accessCodes.length

  return (
    <div className="space-y-6">
      {/* Statistics */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Códigos Activos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{activeCodesCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total de Códigos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCodesCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Códigos Inactivos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-muted-foreground">{totalCodesCount - activeCodesCount}</div>
          </CardContent>
        </Card>
      </div>

      {/* Code Generation */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-5 w-5" />
            Generador de Códigos
          </CardTitle>
          <CardDescription>Genera códigos de acceso individuales o en lote para estudiantes</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Single code generation */}
            <div className="space-y-3">
              <Label>Generar Código Individual</Label>
              <div className="flex gap-2">
                <Select onValueChange={(value) => handleGenerateCode(Number.parseInt(value) as 3 | 4 | 6)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar longitud" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="3">3 caracteres</SelectItem>
                    <SelectItem value="4">4 caracteres</SelectItem>
                    <SelectItem value="6">6 caracteres</SelectItem>
                  </SelectContent>
                </Select>
                <Button disabled={isGenerating} className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  {isGenerating ? "Generando..." : "Generar"}
                </Button>
              </div>
            </div>

            {/* Batch generation */}
            <div className="space-y-3">
              <Label>Generar Códigos en Lote</Label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  min="1"
                  max="50"
                  value={batchSize}
                  onChange={(e) => setBatchSize(e.target.value)}
                  placeholder="Cantidad"
                  className="w-20"
                />
                <Select onValueChange={(value) => setCodeLength(Number.parseInt(value) as 3 | 4 | 6)}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Longitud" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="3">3 chars</SelectItem>
                    <SelectItem value="4">4 chars</SelectItem>
                    <SelectItem value="6">6 chars</SelectItem>
                  </SelectContent>
                </Select>
                <Button onClick={handleBatchGenerate} disabled={isGenerating} className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Generar Lote
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Codes List */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {accessCodes
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .map((accessCode) => (
            <Card key={accessCode.code} className={!accessCode.isActive ? "opacity-60" : ""}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="font-mono text-lg font-semibold tracking-wider">{accessCode.code}</div>
                  <Badge variant={accessCode.isActive ? "default" : "secondary"}>
                    {accessCode.isActive ? "Activo" : "Inactivo"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>Creado: {formatDate(accessCode.createdAt)}</p>
                  {accessCode.lastUsed && <p>Último uso: {formatDate(accessCode.lastUsed)}</p>}
                  <p>Longitud: {accessCode.code.length} caracteres</p>
                </div>
                <div className="flex items-center gap-2 mt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(accessCode.code)}
                    className="flex items-center gap-2"
                  >
                    {copiedCode === accessCode.code ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    {copiedCode === accessCode.code ? "Copiado" : "Copiar"}
                  </Button>
                  {accessCode.isActive && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeactivateCode(accessCode.code)}
                      className="flex items-center gap-2"
                    >
                      <Trash2 className="h-4 w-4" />
                      Desactivar
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
      </div>

      {accessCodes.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Key className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No hay códigos generados</h3>
            <p className="text-muted-foreground text-center mb-4">
              Genera códigos de acceso para que los estudiantes puedan ingresar al sistema
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
