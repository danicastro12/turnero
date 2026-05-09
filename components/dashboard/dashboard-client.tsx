"use client"

import { useState } from "react"
import { User } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  GripVertical,
  Trash2,
  Plus,
  LogOut,
  Settings,
  Calendar,
  Copy,
  Check,
  Loader2,
  X,
} from "lucide-react"

interface Question {
  id: string
  service_id: string
  title: string
  type: string
  required: boolean
  options: string[] | null
  position: number
}

interface Service {
  id: string
  user_id: string
  name: string
  description: string | null
  slug: string
}

interface Appointment {
  id: string
  service_id: string
  client_name: string
  client_email: string
  answers: Record<string, string>
  status: string
  scheduled_at: string | null
  created_at: string
}

interface DashboardClientProps {
  user: User
  service: Service
  initialQuestions: Question[]
  appointments: Appointment[]
}

const questionTypes = [
  { value: "short_text", label: "Texto corto" },
  { value: "long_text", label: "Párrafo" },
  { value: "multiple_choice", label: "Opción múltiple" },
  { value: "single_choice", label: "Selección única" },
  { value: "date", label: "Fecha" },
  { value: "time", label: "Hora" },
  { value: "number", label: "Número" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Teléfono" },
]

export function DashboardClient({
  user,
  service,
  initialQuestions,
  appointments,
}: DashboardClientProps) {
  const [questions, setQuestions] = useState<Question[]>(initialQuestions)
  const [serviceName, setServiceName] = useState(service.name)
  const [serviceDescription, setServiceDescription] = useState(service.description || "")
  const [saving, setSaving] = useState(false)
  const [copied, setCopied] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const bookingUrl = typeof window !== "undefined" 
    ? `${window.location.origin}/reservar/${service.slug}` 
    : `/reservar/${service.slug}`

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push("/auth/login")
    router.refresh()
  }

  const copyLink = () => {
    navigator.clipboard.writeText(bookingUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const addQuestion = () => {
    const newQuestion: Question = {
      id: `temp-${Date.now()}`,
      service_id: service.id,
      title: "",
      type: "short_text",
      required: false,
      options: null,
      position: questions.length,
    }
    setQuestions([...questions, newQuestion])
  }

  const updateQuestion = (index: number, updates: Partial<Question>) => {
    const updated = [...questions]
    updated[index] = { ...updated[index], ...updates }
    setQuestions(updated)
  }

  const removeQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index))
  }

  const addOption = (questionIndex: number) => {
    const question = questions[questionIndex]
    const currentOptions = question.options || []
    updateQuestion(questionIndex, { options: [...currentOptions, ""] })
  }

  const updateOption = (questionIndex: number, optionIndex: number, value: string) => {
    const question = questions[questionIndex]
    const options = [...(question.options || [])]
    options[optionIndex] = value
    updateQuestion(questionIndex, { options })
  }

  const removeOption = (questionIndex: number, optionIndex: number) => {
    const question = questions[questionIndex]
    const options = (question.options || []).filter((_, i) => i !== optionIndex)
    updateQuestion(questionIndex, { options })
  }

  const saveChanges = async () => {
    setSaving(true)

    // Actualizar servicio
    await supabase
      .from("services")
      .update({ name: serviceName, description: serviceDescription })
      .eq("id", service.id)

    // Eliminar preguntas existentes y crear nuevas
    await supabase.from("questions").delete().eq("service_id", service.id)

    // Insertar preguntas actualizadas
    const questionsToInsert = questions.map((q, index) => ({
      service_id: service.id,
      title: q.title,
      type: q.type,
      required: q.required,
      options: q.options,
      position: index,
    }))

    if (questionsToInsert.length > 0) {
      await supabase.from("questions").insert(questionsToInsert)
    }

    setSaving(false)
    router.refresh()
  }

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
      confirmed: "bg-green-500/20 text-green-400 border-green-500/30",
      cancelled: "bg-red-500/20 text-red-400 border-red-500/30",
      completed: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    }
    const labels: Record<string, string> = {
      pending: "Pendiente",
      confirmed: "Confirmado",
      cancelled: "Cancelado",
      completed: "Completado",
    }
    return (
      <Badge variant="outline" className={styles[status]}>
        {labels[status]}
      </Badge>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-foreground">TurnosFácil</h1>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4 mr-2" />
            Cerrar sesión
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Link de reserva */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-lg">Tu enlace de reservas</CardTitle>
            <CardDescription>Comparte este enlace con tus clientes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Input value={bookingUrl} readOnly className="font-mono text-sm" />
              <Button variant="secondary" onClick={copyLink}>
                {copied ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="formulario" className="space-y-6">
          <TabsList>
            <TabsTrigger value="formulario" className="gap-2">
              <Settings className="h-4 w-4" />
              Formulario
            </TabsTrigger>
            <TabsTrigger value="turnos" className="gap-2">
              <Calendar className="h-4 w-4" />
              Turnos ({appointments.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="formulario" className="space-y-6">
            {/* Configuración del servicio */}
            <Card>
              <CardHeader>
                <CardTitle>Configuración del Servicio</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Nombre del servicio</Label>
                  <Input
                    value={serviceName}
                    onChange={(e) => setServiceName(e.target.value)}
                    placeholder="Ej: Consulta médica"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Descripción (opcional)</Label>
                  <Textarea
                    value={serviceDescription}
                    onChange={(e) => setServiceDescription(e.target.value)}
                    placeholder="Describe tu servicio..."
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Preguntas */}
            <Card>
              <CardHeader>
                <CardTitle>Preguntas del Formulario</CardTitle>
                <CardDescription>
                  Configura las preguntas que verán tus clientes al reservar
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {questions.map((question, index) => (
                  <div
                    key={question.id}
                    className="border border-border rounded-lg p-4 space-y-4 bg-card"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-2 cursor-grab text-muted-foreground">
                        <GripVertical className="h-5 w-5" />
                      </div>
                      <div className="flex-1 space-y-4">
                        <Input
                          value={question.title}
                          onChange={(e) =>
                            updateQuestion(index, { title: e.target.value })
                          }
                          placeholder="Escribe tu pregunta..."
                          className="font-medium"
                        />
                        <div className="flex flex-wrap items-center gap-4">
                          <Select
                            value={question.type}
                            onValueChange={(value) =>
                              updateQuestion(index, { type: value, options: value.includes("choice") ? [] : null })
                            }
                          >
                            <SelectTrigger className="w-48">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {questionTypes.map((type) => (
                                <SelectItem key={type.value} value={type.value}>
                                  {type.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={question.required}
                              onCheckedChange={(checked) =>
                                updateQuestion(index, { required: checked })
                              }
                            />
                            <Label className="text-sm">Obligatorio</Label>
                          </div>
                        </div>

                        {/* Opciones para preguntas de selección */}
                        {(question.type === "multiple_choice" ||
                          question.type === "single_choice") && (
                          <div className="space-y-2 pl-4 border-l-2 border-border">
                            {(question.options || []).map((option, optIndex) => (
                              <div key={optIndex} className="flex items-center gap-2">
                                <Input
                                  value={option}
                                  onChange={(e) =>
                                    updateOption(index, optIndex, e.target.value)
                                  }
                                  placeholder={`Opción ${optIndex + 1}`}
                                  className="flex-1"
                                />
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => removeOption(index, optIndex)}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            ))}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => addOption(index)}
                            >
                              <Plus className="h-4 w-4 mr-2" />
                              Agregar opción
                            </Button>
                          </div>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeQuestion(index)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-5 w-5" />
                      </Button>
                    </div>
                  </div>
                ))}

                <button
                  onClick={addQuestion}
                  className="w-full border-2 border-dashed border-border rounded-lg p-4 text-muted-foreground hover:border-foreground hover:text-foreground transition-colors flex items-center justify-center gap-2"
                >
                  <Plus className="h-5 w-5" />
                  Agregar pregunta
                </button>
              </CardContent>
            </Card>

            <div className="flex justify-end">
              <Button onClick={saveChanges} disabled={saving} size="lg">
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  "Guardar cambios"
                )}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="turnos" className="space-y-4">
            {appointments.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-medium mb-2">No hay turnos aún</h3>
                  <p className="text-muted-foreground">
                    Comparte tu enlace de reservas para recibir turnos
                  </p>
                </CardContent>
              </Card>
            ) : (
              appointments.map((appointment) => (
                <Card key={appointment.id}>
                  <CardContent className="py-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-medium">{appointment.client_name}</h3>
                          {getStatusBadge(appointment.status)}
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">
                          {appointment.client_email}
                        </p>
                        <div className="space-y-1">
                          {Object.entries(appointment.answers).map(([key, value]) => (
                            <p key={key} className="text-sm">
                              <span className="text-muted-foreground">{key}:</span>{" "}
                              {value}
                            </p>
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {new Date(appointment.created_at).toLocaleDateString("es-ES", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
