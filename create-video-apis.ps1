# Create Video API Routes
Write-Host "Creating Video API routes..." -ForegroundColor Green

# Create directories
$dirs = @("app/api/videos/upload", "app/api/videos/process")
foreach ($dir in $dirs) {
    if (!(Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force
        Write-Host "Created: $dir" -ForegroundColor Yellow
    }
}

# Video Upload API
$videoUpload = @'
import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const formData = await request.formData()
    const file = formData.get("file") as File
    const projectType = formData.get("projectType") as string
    const targetLanguage = formData.get("targetLanguage") as string

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    const fileName = `${user.id}/${Date.now()}-${file.name}`
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("videos")
      .upload(fileName, file)

    if (uploadError) {
      console.error("[VIDEO_UPLOAD] Storage error:", uploadError)
      return NextResponse.json({ error: "Upload failed" }, { status: 500 })
    }

    const fileSizeInMB = file.size / (1024 * 1024)
    const estimatedMinutes = Math.max(1, Math.ceil(fileSizeInMB / 10))

    const { data: video, error: videoError } = await supabase
      .from("videos")
      .insert({
        user_id: user.id,
        title: file.name.replace(/\.[^/.]+$/, ""),
        source_url: uploadData.path,
        status: "uploaded",
        type: projectType?.toLowerCase() || "translation",
        metadata: {
          file_size: file.size,
          file_name: file.name,
          estimated_minutes: estimatedMinutes,
          target_language: targetLanguage,
          uploaded_at: new Date().toISOString()
        }
      })
      .select()
      .single()

    if (videoError) {
      console.error("[VIDEO_UPLOAD] Database error:", videoError)
      return NextResponse.json({ error: "Failed to create video record" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      projectId: video.id,
      fileName: file.name,
      estimatedMinutes,
      uploadPath: uploadData.path
    })
  } catch (error: any) {
    console.error("[VIDEO_UPLOAD] Error:", error)
    return NextResponse.json({ error: "Upload failed" }, { status: 500 })
  }
}
'@

# Video Process API
$videoProcess = @'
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
    const { projectId, targetLanguage, voiceType = "auto" } = await request.json()

    const { data: project, error: projectError } = await supabase
      .from("videos")
      .