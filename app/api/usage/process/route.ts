import { createClient } from "@/lib/supabase/server"
import { deductMinutes } from "@/lib/usage"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { projectId, estimatedMinutes, description, projectType } = await request.json()

    if (!projectId || !estimatedMinutes || estimatedMinutes <= 0) {
      return NextResponse.json({ error: "Invalid project data" }, { status: 400 })
    }

    const result = await deductMinutes(
      user.id, 
      estimatedMinutes, 
      projectId, 
      description || `${projectType} processing`
    )

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 })
    }

    await supabase
      .from("videos")
      .upsert({
        id: projectId,
        user_id: user.id,
        title: description,
        status: "processing",
        type: projectType?.toLowerCase()?.replace(" ", "_"),
        metadata: { 
          estimated_minutes: estimatedMinutes,
          started_at: new Date().toISOString()
        }
      })

    return NextResponse.json({ 
      success: true,
      projectId,
      minutesDeducted: estimatedMinutes
    })
  } catch (error: any) {
    console.error("[USAGE_PROCESS] Error:", error)
    return NextResponse.json({ error: "Processing failed" }, { status: 500 })
  }
}
