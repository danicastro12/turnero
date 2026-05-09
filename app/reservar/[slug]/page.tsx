import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { BookingForm } from "@/components/booking/booking-form"

interface PageProps {
  params: Promise<{ slug: string }>
}

export default async function BookingPage({ params }: PageProps) {
  const { slug } = await params
  const supabase = await createClient()

  // Obtener el servicio por slug
  const { data: service } = await supabase
    .from("services")
    .select("*")
    .eq("slug", slug)
    .single()

  if (!service) {
    notFound()
  }

  // Obtener las preguntas del servicio
  const { data: questions } = await supabase
    .from("questions")
    .select("*")
    .eq("service_id", service.id)
    .order("position", { ascending: true })

  return (
    <BookingForm 
      service={service} 
      questions={questions || []} 
    />
  )
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: service } = await supabase
    .from("services")
    .select("name, description")
    .eq("slug", slug)
    .single()

  if (!service) {
    return { title: "Servicio no encontrado" }
  }

  return {
    title: `Reservar turno - ${service.name}`,
    description: service.description || `Reserva tu turno en ${service.name}`,
  }
}
