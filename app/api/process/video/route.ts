// app/api/process/video/route.ts (or .js)
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { inngest } from '@/lib/inngest'
import { v4 as uuidv4 } from 'uuid'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()
    const videoFile = formData.get('video') as File
    const targetLanguage = formData.get('targetLanguage') as string
    const voiceOption = formData.get('voiceOption') as string
    const projectId = formData.get('projectId') as string

    if (!videoFile || !projectId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Step 1: Upload original video to Supabase Storage
    const videoBuffer = Buffer.from(await videoFile.arrayBuffer())
    const fileName = `${user.id}/${projectId}/original-${Date.now()}.mp4`
    
    const { error: uploadError } = await supabase.storage
      .from('original-videos')
      .upload(fileName, videoBuffer, {
        contentType: 'video/mp4',
        upsert: false
      })

    if (uploadError) {
      console.error('Upload error:', uploadError)
      return NextResponse.json({ error: 'Failed to upload video' }, { status: 500 })
    }

    // Step 2: Get public URL for processing
    const { data: urlData } = supabase.storage
      .from('original-videos')
      .getPublicUrl(fileName)

    // Step 3: Update project status to 'processing'
    await supabase
      .from('projects')
      .update({
        status: 'processing',
        original_storage_path: fileName,
        updated_at: new Date().toISOString()
      })
      .eq('id', projectId)
      .eq('user_id', user.id)

    // Step 4: Trigger background job
    await inngest.send({
      name: 'video/process',
      data: {
        userId: user.id,
        projectId,
        videoUrl: urlData.publicUrl,
        storagePath: fileName,
        targetLanguage,
        voiceOption
      }
    })

    console.log('Background job triggered for project:', projectId)
    
    return NextResponse.json({ 
      success: true, 
      message: 'Video processing started',
      projectId,
      status: 'processing'
    })

  } catch (error: any) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}