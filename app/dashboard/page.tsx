import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { DashboardClient } from "@/components/dashboard/dashboard-client"

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Obtener el servicio del usuario
  const { data: service } = await supabase
    .from("services")
    .select("*")
    .eq("user_id", user.id)
    .single()

  if (!service) {
    redirect("/auth/login")
  }

  // Obtener las preguntas del servicio
  const { data: questions } = await supabase
    .from("questions")
    .select("*")
    .eq("service_id", service.id)
    .order("position", { ascending: true })

  // Obtener los turnos del servicio
  const { data: appointments } = await supabase
    .from("appointments")
    .select("*")
    .eq("service_id", service.id)
    .order("created_at", { ascending: false })

  return (
    <DashboardClient
      user={user}
      service={service}
      initialQuestions={questions || []}
      appointments={appointments || []}
    />
  )
}
