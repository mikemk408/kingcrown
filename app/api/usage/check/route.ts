import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { data: credits, error } = await supabase
      .from("user_credits")
      .select("*")
      .eq("user_id", user.id)
      .single()

    if (error) {
      const { data: newCredits, error: createError } = await supabase
        .from("user_credits")
        .insert({
          user_id: user.id,
          plan_type: "free",
          total_minutes_limit: 20,
          used_minutes: 0
        })
        .select()
        .single()

      if (createError) {
        return NextResponse.json({ error: "Failed to initialize user credits" }, { status: 500 })
      }

      return NextResponse.json({
        remaining_minutes: newCredits.total_minutes_limit - newCredits.used_minutes,
        minute_limit: newCredits.total_minutes_limit,
        plan_type: newCredits.plan_type,
        used_minutes: newCredits.used_minutes,
        renewal_date: newCredits.renewal_date
      })
    }

    return NextResponse.json({
      remaining_minutes: credits.total_minutes_limit - credits.used_minutes,
      minute_limit: credits.total_minutes_limit,
      plan_type: credits.plan_type,
      used_minutes: credits.used_minutes,
      renewal_date: credits.renewal_date
    })
  } catch (error: any) {
    console.error("[USAGE_CHECK] Error:", error)
    return NextResponse.json({ error: "Internal error" }, { status: 500 })
  }
}
