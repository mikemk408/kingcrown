import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"
import { hasEnoughMinutes } from "@/lib/usage"
import { VideoQueue } from "@/lib/video_queue"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get("video") as File
    const projectType = formData.get("projectType") as string || "translation"
    const targetLanguage = formData.get("targetLanguage") as string
    const useVoiceCloning = formData.get("useVoiceCloning") === "true"

    if (!file) {
      return NextResponse.json({ error: "No video file provided" }, { status: 400 })
    }

    if (projectType === "translation" && !targetLanguage) {
      return NextResponse.json({ error: "Target language required" }, { status: 400 })
    }

    if (!file.type.startsWith('video/') && !file.type.startsWith('image/') && !file.type.startsWith('audio/')) {
      return NextResponse.json({ error: "Invalid file type" }, { status: 400 })
    }

    if (file.size > 100 * 1024 * 1024) {
      return NextResponse.json({ error: "File too large (max 100MB)" }, { status: 400 })
    }

    const estimatedMinutes = projectType === "translation" 
      ? Math.ceil(file.size / (1024 * 1024)) 
      : 3

    const hasCredits = await hasEnoughMinutes(user.id, estimatedMinutes)
    if (!hasCredits) {
      return NextResponse.json({ 
        error: "Insufficient credits",
        required: estimatedMinutes 
      }, { status: 402 })
    }

    const fileName = `${projectType}/${user.id}/${Date.now()}_${file.name}`
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('videos')
      .upload(fileName, await file.arrayBuffer(), {
        contentType: file.type,
      })

    if (uploadError) {
      return NextResponse.json({ error: "Upload failed" }, { status: 500 })
    }

    const { data: video, error: dbError } = await supabase
      .from('videos')
      .insert({
        user_id: user.id,
        original_file_path: uploadData.path,
        file_name: file.name,
        file_size: file.size,
        target_language: targetLanguage,
        video_type: projectType,
        status: 'uploaded',
        estimated_minutes: estimatedMinutes,
        use_voice_cloning: useVoiceCloning
      })
      .select()
      .single()

    if (dbError) {
      await supabase.storage.from('videos').remove([uploadData.path])
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }

    const jobId = await VideoQueue.addJob({
      userId: user.id,
      videoId: video.id,
      type: projectType as 'translation' | 'talking_selfie',
      data: {
        originalFilePath: uploadData.path,
        targetLanguage,
        useVoiceCloning,
        estimatedMinutes,
      },
    })

    await supabase
      .from('videos')
      .update({ status: 'queued', job_id: jobId })
      .eq('id', video.id)

    return NextResponse.json({
      success: true,
      videoId: video.id,
      jobId,
      fileName,
    })
  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
