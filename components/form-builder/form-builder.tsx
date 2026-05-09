"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { QuestionCard, type Question } from "./question-card"

const initialQuestions: Question[] = [
  {
    id: "1",
    title: "¿Modelo del vehículo?",
    type: "short_text",
    required: true,
  },
  {
    id: "2",
    title: "¿Cuál es el problema principal?",
    type: "multiple_choice",
    required: true,
    options: ["Motor", "Frenos", "Electricidad", "Carrocería", "Otro"],
  },
  {
    id: "3",
    title: "Describe el problema con más detalle",
    type: "paragraph",
    required: false,
  },
]

export function FormBuilder() {
  const [questions, setQuestions] = useState<Question[]>(initialQuestions)

  const addQuestion = () => {
    const newQuestion: Question = {
      id: Date.now().toString(),
      title: "",
      type: "short_text",
      required: false,
    }
    setQuestions([...questions, newQuestion])
  }

  const updateQuestion = (id: string, updates: Partial<Question>) => {
    setQuestions(
      questions.map((q) => (q.id === id ? { ...q, ...updates } : q))
    )
  }

  const deleteQuestion = (id: string) => {
    setQuestions(questions.filter((q) => q.id !== id))
  }

  const handleSave = () => {
    console.log("Guardando configuración:", questions)
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12">
        <header className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-semibold text-foreground mb-2 text-balance">
            Configuración del Servicio
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            Define qué información necesitas de tu cliente antes de confirmar el turno.
          </p>
        </header>

        <main className="space-y-4">
          {questions.map((question) => (
            <QuestionCard
              key={question.id}
              question={question}
              onUpdate={updateQuestion}
              onDelete={deleteQuestion}
            />
          ))}

          <button
            onClick={addQuestion}
            className="w-full py-4 border-2 border-dashed border-border rounded-xl text-muted-foreground hover:text-foreground hover:border-muted-foreground/50 transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="size-5" />
            <span>Agregar nueva pregunta</span>
          </button>
        </main>

        <footer className="mt-8 flex justify-end sticky bottom-4 sm:bottom-8">
          <Button 
            onClick={handleSave} 
            size="lg" 
            className="shadow-lg"
          >
            Guardar configuración
          </Button>
        </footer>
      </div>
    </div>
  )
}
