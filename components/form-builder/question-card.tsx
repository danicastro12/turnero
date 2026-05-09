"use client"

import { GripVertical, Trash2, Plus, X } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export type QuestionType = "short_text" | "paragraph" | "multiple_choice" | "checkbox"

export interface Question {
  id: string
  title: string
  type: QuestionType
  required: boolean
  options?: string[]
}

interface QuestionCardProps {
  question: Question
  onUpdate: (id: string, updates: Partial<Question>) => void
  onDelete: (id: string) => void
}

const questionTypes: { value: QuestionType; label: string }[] = [
  { value: "short_text", label: "Texto corto" },
  { value: "paragraph", label: "Párrafo" },
  { value: "multiple_choice", label: "Opción múltiple" },
  { value: "checkbox", label: "Casilla de verificación (Sí/No)" },
]

export function QuestionCard({ question, onUpdate, onDelete }: QuestionCardProps) {
  const addOption = () => {
    const currentOptions = question.options || []
    onUpdate(question.id, {
      options: [...currentOptions, `Opción ${currentOptions.length + 1}`],
    })
  }

  const updateOption = (index: number, value: string) => {
    const currentOptions = question.options || []
    const newOptions = [...currentOptions]
    newOptions[index] = value
    onUpdate(question.id, { options: newOptions })
  }

  const removeOption = (index: number) => {
    const currentOptions = question.options || []
    const newOptions = currentOptions.filter((_, i) => i !== index)
    onUpdate(question.id, { options: newOptions })
  }

  return (
    <Card className="py-4 px-0 gap-4">
      <div className="flex items-start gap-3 px-4">
        <div className="flex items-center pt-2 cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground transition-colors">
          <GripVertical className="size-5" />
        </div>

        <div className="flex-1 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <Input
              placeholder="Título de la pregunta"
              value={question.title}
              onChange={(e) => onUpdate(question.id, { title: e.target.value })}
              className="flex-1 bg-secondary/50 border-border"
            />
            <Select
              value={question.type}
              onValueChange={(value: QuestionType) => {
                const updates: Partial<Question> = { type: value }
                if (value === "multiple_choice" && !question.options) {
                  updates.options = ["Opción 1", "Opción 2"]
                }
                onUpdate(question.id, updates)
              }}
            >
              <SelectTrigger className="w-full sm:w-[200px] bg-secondary/50 border-border">
                <SelectValue placeholder="Tipo de respuesta" />
              </SelectTrigger>
              <SelectContent>
                {questionTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {question.type === "multiple_choice" && question.options && (
            <div className="flex flex-col gap-2 pl-1">
              <span className="text-xs text-muted-foreground">Opciones de respuesta</span>
              {question.options.map((option, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full border-2 border-muted-foreground/50 shrink-0" />
                  <Input
                    value={option}
                    onChange={(e) => updateOption(index, e.target.value)}
                    className="flex-1 h-8 text-sm bg-secondary/30 border-border"
                    placeholder={`Opción ${index + 1}`}
                  />
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => removeOption(index)}
                    className="text-muted-foreground hover:text-destructive shrink-0"
                    disabled={question.options!.length <= 1}
                  >
                    <X className="size-4" />
                  </Button>
                </div>
              ))}
              <Button
                variant="ghost"
                size="sm"
                onClick={addOption}
                className="w-fit text-muted-foreground hover:text-foreground mt-1"
              >
                <Plus className="size-4" />
                Agregar opción
              </Button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-4 pt-2">
          <div className="flex items-center gap-2">
            <Switch
              id={`required-${question.id}`}
              checked={question.required}
              onCheckedChange={(checked) => onUpdate(question.id, { required: checked })}
            />
            <Label
              htmlFor={`required-${question.id}`}
              className="text-sm text-muted-foreground whitespace-nowrap cursor-pointer"
            >
              Obligatorio
            </Label>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete(question.id)}
            className="text-destructive/70 hover:text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      </div>
    </Card>
  )
}
