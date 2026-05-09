"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { Loader2, CheckCircle2 } from "lucide-react"

interface Question {
  id: string
  title: string
  type: string
  required: boolean
  options: string[] | null
  position: number
}

interface Service {
  id: string
  name: string
  description: string | null
  slug: string
}

interface BookingFormProps {
  service: Service
  questions: Question[]
}

export function BookingForm({ service, questions }: BookingFormProps) {
  const [clientName, setClientName] = useState("")
  const [clientEmail, setClientEmail] = useState("")
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [multipleAnswers, setMultipleAnswers] = useState<Record<string, string[]>>({})
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const updateAnswer = (questionTitle: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionTitle]: value }))
  }

  const toggleMultipleAnswer = (questionTitle: string, option: string) => {
    setMultipleAnswers((prev) => {
      const current = prev[questionTitle] || []
      if (current.includes(option)) {
        return { ...prev, [questionTitle]: current.filter((o) => o !== option) }
      }
      return { ...prev, [questionTitle]: [...current, option] }
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    // Combinar respuestas simples y múltiples
    const finalAnswers: Record<string, string> = { ...answers }
    Object.entries(multipleAnswers).forEach(([key, values]) => {
      finalAnswers[key] = values.join(", ")
    })

    const { error: insertError } = await supabase.from("appointments").insert({
      service_id: service.id,
      client_name: clientName,
      client_email: clientEmail,
      answers: finalAnswers,
      status: "pending",
    })

    if (insertError) {
      setError("Hubo un error al enviar tu solicitud. Por favor intenta de nuevo.")
      setLoading(false)
    } else {
      setSubmitted(true)
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-500/20">
              <CheckCircle2 className="h-8 w-8 text-green-500" />
            </div>
            <CardTitle className="text-2xl font-bold">Solicitud Enviada</CardTitle>
            <CardDescription>
              Tu solicitud de turno ha sido recibida correctamente
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Nos pondremos en contacto contigo pronto para confirmar tu turno en{" "}
              <strong>{service.name}</strong>.
            </p>
            <Button variant="outline" onClick={() => router.push("/")}>
              Volver al inicio
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const renderQuestion = (question: Question) => {
    const { id, title, type, required, options } = question

    switch (type) {
      case "short_text":
        return (
          <Input
            value={answers[title] || ""}
            onChange={(e) => updateAnswer(title, e.target.value)}
            placeholder="Tu respuesta"
            required={required}
          />
        )

      case "long_text":
        return (
          <Textarea
            value={answers[title] || ""}
            onChange={(e) => updateAnswer(title, e.target.value)}
            placeholder="Tu respuesta"
            rows={4}
            required={required}
          />
        )

      case "email":
        return (
          <Input
            type="email"
            value={answers[title] || ""}
            onChange={(e) => updateAnswer(title, e.target.value)}
            placeholder="correo@ejemplo.com"
            required={required}
          />
        )

      case "phone":
        return (
          <Input
            type="tel"
            value={answers[title] || ""}
            onChange={(e) => updateAnswer(title, e.target.value)}
            placeholder="+54 11 1234-5678"
            required={required}
          />
        )

      case "number":
        return (
          <Input
            type="number"
            value={answers[title] || ""}
            onChange={(e) => updateAnswer(title, e.target.value)}
            placeholder="0"
            required={required}
          />
        )

      case "date":
        return (
          <Input
            type="date"
            value={answers[title] || ""}
            onChange={(e) => updateAnswer(title, e.target.value)}
            required={required}
          />
        )

      case "time":
        return (
          <Input
            type="time"
            value={answers[title] || ""}
            onChange={(e) => updateAnswer(title, e.target.value)}
            required={required}
          />
        )

      case "single_choice":
        return (
          <RadioGroup
            value={answers[title] || ""}
            onValueChange={(value) => updateAnswer(title, value)}
            className="space-y-2"
          >
            {(options || []).map((option, index) => (
              <div key={index} className="flex items-center space-x-2">
                <RadioGroupItem value={option} id={`${id}-${index}`} />
                <Label htmlFor={`${id}-${index}`} className="font-normal cursor-pointer">
                  {option}
                </Label>
              </div>
            ))}
          </RadioGroup>
        )

      case "multiple_choice":
        return (
          <div className="space-y-2">
            {(options || []).map((option, index) => (
              <div key={index} className="flex items-center space-x-2">
                <Checkbox
                  id={`${id}-${index}`}
                  checked={(multipleAnswers[title] || []).includes(option)}
                  onCheckedChange={() => toggleMultipleAnswer(title, option)}
                />
                <Label htmlFor={`${id}-${index}`} className="font-normal cursor-pointer">
                  {option}
                </Label>
              </div>
            ))}
          </div>
        )

      default:
        return (
          <Input
            value={answers[title] || ""}
            onChange={(e) => updateAnswer(title, e.target.value)}
            placeholder="Tu respuesta"
            required={required}
          />
        )
    }
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">{service.name}</CardTitle>
            {service.description && (
              <CardDescription>{service.description}</CardDescription>
            )}
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Campos obligatorios */}
              <div className="space-y-4 pb-6 border-b border-border">
                <div className="space-y-2">
                  <Label htmlFor="name">
                    Nombre completo <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="name"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Tu nombre"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">
                    Correo electrónico <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="tu@email.com"
                    required
                  />
                </div>
              </div>

              {/* Preguntas dinámicas */}
              {questions.length > 0 && (
                <div className="space-y-6">
                  {questions.map((question) => (
                    <div key={question.id} className="space-y-2">
                      <Label>
                        {question.title}
                        {question.required && (
                          <span className="text-destructive"> *</span>
                        )}
                      </Label>
                      {renderQuestion(question)}
                    </div>
                  ))}
                </div>
              )}

              {error && (
                <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                  {error}
                </div>
              )}

              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  "Solicitar Turno"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground mt-6">
          Powered by TurnosFácil
        </p>
      </div>
    </div>
  )
}
