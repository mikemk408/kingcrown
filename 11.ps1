# Create Core API Routes (Usage & YouTube)
Write-Host "Creating Core API routes..." -ForegroundColor Green

# Create directories
$dirs = @("app/api/youtube/push", "app/api/usage/check", "app/api/usage/process")
foreach ($dir in $dirs) {
    if (!(Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force
        Write-Host "Created: $dir" -ForegroundColor Yellow
    }
}

# YouTube Push API
$youtubePush = @'
import { createClient } from "@/lib/supabase/server"
import { uploadToYouTube } from "@/lib/youtube"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { projectId, accountId } = await request.json()

    const { data: project, error: projectError } = await supabase
      .from("videos")
      .select("*")
      .eq("id", projectId)
      .eq("user_id", user.id)
      .single()

    if (projectError || !project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 })
    }

    const { data: account, error: accountError } = await supabase
      .from("connected_accounts")
      .select("*")
      .eq("id", accountId)
      .eq("user_id", user.id)
      .eq("platform", "youtube")
      .single()

    if (accountError || !account) {
      return NextResponse.json({ error: "YouTube account not connected" }, { status: 404 })
    }

    const uploadResult = await uploadToYouTube(
      account.access_token,
      project.processed_url || project.source_url,
      project.title || "Untitled Video",
      project.metadata?.description || ""
    )

    await supabase
      .from("videos")
      .update({
        metadata: {
          ...project.metadata,
          youtube_video_id: uploadResult.id,
          youtube_url: `https://youtube.com/watch?v=${uploadResult.id}`,
          uploaded_at: new Date().toISOString()
        },
        status: "completed"
      })
      .eq("id", projectId)

    return NextResponse.json({ 
      success: true, 
      videoId: uploadResult.id,
      url: `https://youtube.com/watch?v=${uploadResult.id}`
    })
  } catch (error: any) {
    console.error("[YOUTUBE_PUSH] Error:", error)
    return NextResponse.json({ error: error.message || "Upload failed" }, { status: 500 })
  }
}
'@

# Usage Check API
$usageCheck = @'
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
'@

# Usage Process API
$usageProcess = @'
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
'@

# Write files
$youtubePush | Out-File -FilePath "app/api/youtube/push/route.ts" -Encoding utf8
$usageCheck | Out-File -FilePath "app/api/usage/check/route.ts" -Encoding utf8
$usageProcess | Out-File -FilePath "app/api/usage/process/route.ts" -Encoding utf8

Write-Host "Core APIs created successfully!" -ForegroundColor Green
Write-Host "Files created:" -ForegroundColor Cyan
Write-Host "  - app/api/youtube/push/route.ts"
Write-Host "  - app/api/usage/check/route.ts"
Write-Host "  - app/api/usage/process/route.ts"