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
