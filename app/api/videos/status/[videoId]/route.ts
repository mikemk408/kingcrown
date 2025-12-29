import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"
import { VideoQueue } from "@/lib/video_queue"

export async function GET(
  request: NextRequest,
  { params }: { params: { videoId: string } }
) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get video from database
    const { data: video, error: videoError } = await supabase
      .from('videos')
      .select('*')
      .eq('id', params.videoId)
      .eq('user_id', user.id)
      .single()

    if (videoError || !video) {
      return NextResponse.json({ error: "Video not found" }, { status: 404 })
    }

    // Get job status from CROWNREDIS if job exists
    let jobStatus = null
    if (video.job_id) {
      jobStatus = await VideoQueue.getJob(video.job_id)
    }

    // Get download URL if completed
    let downloadUrl = null
    if (video.status === 'completed' && video.processed_file_path) {
      const { data: { publicUrl } } = supabase.storage
        .from('videos')
        .getPublicUrl(video.processed_file_path)
      downloadUrl = publicUrl
    }

    return NextResponse.json({
      videoId: video.id,
      status: video.status,
      progress: video.progress || (jobStatus?.progress ?? 0),
      downloadUrl,
      fileName: video.file_name,
      targetLanguage: video.target_language,
      estimatedMinutes: video.estimated_minutes,
      createdAt: video.created_at,
      completedAt: video.completed_at,
      error: video.error_message || jobStatus?.error,
    })

  } catch (error) {
    console.error('Status error:', error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
