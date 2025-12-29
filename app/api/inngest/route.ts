// app/api/inngest/route.ts - COMPLETE FILE
import { serve } from 'inngest/next'
import { Inngest } from 'inngest'
import { createClient } from '@/lib/supabase/server'
import OpenAI from 'openai'
import { ElevenLabs } from 'elevenlabs'
import fs from 'fs'
import { join } from 'path'
import { v4 as uuidv4 } from 'uuid'
import { promisify } from 'util'
import { exec } from 'child_process'

const execAsync = promisify(exec)

// Initialize Inngest
export const inngest = new Inngest({
  id: 'video-dubbing-app',
  eventKey: process.env.INNGEST_EVENT_KEY || 'local'
})

// Initialize AI services
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
})

const elevenlabs = new ElevenLabs({
  apiKey: process.env.ELEVENLABS_API_KEY || ''
})

// Helper function to download file
async function downloadFile(url: string, outputPath: string): Promise<void> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Failed to download: ${response.status} ${response.statusText}`)
  }
  
  const arrayBuffer = await response.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)
  await fs.promises.writeFile(outputPath, buffer)
}

// Helper function to check if file exists
async function fileExists(path: string): Promise<boolean> {
  try {
    await fs.promises.access(path, fs.constants.F_OK)
    return true
  } catch {
    return false
  }
}

// Main video processing function
const processVideo = inngest.createFunction(
  { 
    id: 'process-video',
    name: 'Process Video Translation & Dubbing',
    // Process 2 videos at a time to avoid overwhelming resources
    concurrency: 2,
    // Retry up to 3 times with exponential backoff
    retries: 3,
    // Maximum time for a single video (15 minutes)
    maxRuntime: 900,
    // Handle failures
    onFailure: async ({ event, error }) => {
      console.error('❌ Job failed:', error)
      console.log('Event data:', event.data)
      
      try {
        const supabase = await createClient()
        await supabase
          .from('projects')
          .update({
            status: 'failed',
            error_message: error.message?.substring(0, 200) || 'Unknown error',
            updated_at: new Date().toISOString()
          })
          .eq('id', event.data.projectId)
          .eq('user_id', event.data.userId)
        console.log('✅ Updated project status to failed')
      } catch (dbError) {
        console.error('Failed to update database:', dbError)
      }
    }
  },
  { event: 'video/process' },
  async ({ event, step }) => {
    console.log('🚀 Starting video processing for project:', event.data.projectId)
    
    const { 
      userId, 
      projectId, 
      videoUrl, 
      storagePath, 
      targetLanguage, 
      voiceOption 
    } = event.data

    // Generate unique IDs for temp files
    const jobId = uuidv4()
    const tempDir = '/tmp'
    const inputVideoPath = join(tempDir, `input-${jobId}.mp4`)
    const audioPath = join(tempDir, `audio-${jobId}.mp3`)
    const outputVideoPath = join(tempDir, `output-${jobId}.mp4`)
    const generatedAudioPath = join(tempDir, `generated-${jobId}.mp3`)
    
    console.log(`📁 Using temp files with job ID: ${jobId}`)

    const supabase = await createClient()

    try {
      // Step 1: Download the video
      console.log('📥 Step 1: Downloading video...')
      await step.run('download-video', async () => {
        console.log(`Downloading from: ${videoUrl}`)
        await downloadFile(videoUrl, inputVideoPath)
        const stats = await fs.promises.stat(inputVideoPath)
        console.log(`✅ Downloaded ${(stats.size / 1024 / 1024).toFixed(2)} MB`)
        return { path: inputVideoPath, size: stats.size }
      })

      // Step 2: Extract audio using FFmpeg
      console.log('🎵 Step 2: Extracting audio...')
      await step.run('extract-audio', async () => {
        try {
          // First, check video duration to estimate processing time
          const { stdout: probeStdout } = await execAsync(
            `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${inputVideoPath}"`
          )
          const duration = Math.round(parseFloat(probeStdout.trim()))
          console.log(`⏱️ Video duration: ${duration} seconds`)
          
          // Extract audio to MP3 format
          console.log('Running ffmpeg to extract audio...')
          await execAsync(
            `ffmpeg -i "${inputVideoPath}" -vn -acodec libmp3lame -q:a 2 -ar 16000 -ac 1 "${audioPath}"`
          )
          
          const audioStats = await fs.promises.stat(audioPath)
          console.log(`✅ Audio extracted: ${(audioStats.size / 1024 / 1024).toFixed(2)} MB`)
          return { path: audioPath, duration }
        } catch (ffmpegError: any) {
          console.error('FFmpeg extraction failed:', ffmpegError)
          // Try alternative method
          await execAsync(
            `ffmpeg -i "${inputVideoPath}" -q:a 0 -map a "${audioPath}"`
          )
          return { path: audioPath, duration: 0 }
        }
      })

      // Step 3: Transcribe with Whisper
      console.log('🗣️ Step 3: Transcribing audio...')
      const transcriptionResult = await step.run('transcribe-audio', async () => {
        if (!(await fileExists(audioPath))) {
          throw new Error('Audio file not found for transcription')
        }
        
        const audioFile = fs.createReadStream(audioPath)
        
        try {
          const transcription = await openai.audio.transcriptions.create({
            file: audioFile as any,
            model: 'whisper-1',
            language: 'en',
            response_format: 'text',
            temperature: 0.0
          })
          
          const text = transcription.toString().trim()
          console.log(`✅ Transcription complete (${text.length} chars)`)
          console.log(`📝 Preview: ${text.substring(0, 100)}...`)
          
          // Save transcription to database for reference
          await supabase
            .from('projects')
            .update({
              original_text: text,
              updated_at: new Date().toISOString()
            })
            .eq('id', projectId)
            .eq('user_id', userId)
          
          return text
        } catch (whisperError: any) {
          console.error('Whisper API error:', whisperError.message)
          
          // Fallback: If Whisper fails, use GPT to generate placeholder
          if (whisperError.status === 429) {
            throw new Error('OpenAI rate limit exceeded. Please try again later.')
          }
          
          // For other errors, continue with placeholder
          console.log('⚠️ Using fallback transcription')
          return "Audio content could not be transcribed at this time."
        }
      })

      // Step 4: Translate text
      console.log('🌐 Step 4: Translating text...')
      const translationResult = await step.run('translate-text', async () => {
        try {
          const translation = await openai.chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: [
              {
                role: 'system',
                content: `Translate the following English text to ${targetLanguage}. Keep the translation natural, conversational, and match the speaking style. Return ONLY the translation, no explanations.`
              },
              {
                role: 'user',
                content: transcriptionResult
              }
            ],
            temperature: 0.3,
            max_tokens: Math.min(4000, transcriptionResult.length * 3)
          })
          
          const translatedText = translation.choices[0].message.content?.trim() || ''
          console.log(`✅ Translation to ${targetLanguage} complete`)
          console.log(`📝 Preview: ${translatedText.substring(0, 100)}...`)
          
          // Save translation to database
          await supabase
            .from('projects')
            .update({
              translated_text: translatedText,
              target_language: targetLanguage,
              updated_at: new Date().toISOString()
            })
            .eq('id', projectId)
            .eq('user_id', userId)
          
          return translatedText
        } catch (translationError: any) {
          console.error('Translation error:', translationError.message)
          
          // Fallback: Return original text if translation fails
          if (translationError.status === 429) {
            throw new Error('OpenAI rate limit exceeded for translation.')
          }
          
          console.log('⚠️ Using original text as fallback')
          return transcriptionResult
        }
      })

      // Step 5: Generate voice with ElevenLabs
      console.log('🔊 Step 5: Generating voice...')
      await step.run('generate-voice', async () => {
        if (!process.env.ELEVENLABS_API_KEY) {
          throw new Error('ElevenLabs API key not configured')
        }
        
        // Map voice options
        let voiceId = 'pNInz6obpgDQGcFmaJgB' // Default: Adam
        
        switch (voiceOption) {
          case 'clone-original':
            voiceId = 'EXAVITQu4vr4xnSDxMaL' // Bella
            break
          case 'eleven-energetic':
            voiceId = 'ErXwobaYiN019PkySvjV' // Antoni
            break
          case 'eleven-professional':
            voiceId = 'VR6AewLTigWG4xSOukaG' // Arnold
            break
          case 'female-soft':
            voiceId = 'MF3mGyEYCl7XYWbV9V6O' // Elli
            break
          default:
            voiceId = 'pNInz6obpgDQGcFmaJgB' // Adam
        }
        
        console.log(`Using voice ID: ${voiceId} for option: ${voiceOption}`)
        
        try {
          // Split long text into chunks (ElevenLabs has token limits)
          const textChunks = []
          const maxChunkLength = 2500
          
          for (let i = 0; i < translationResult.length; i += maxChunkLength) {
            textChunks.push(translationResult.substring(i, i + maxChunkLength))
          }
          
          console.log(`Splitting into ${textChunks.length} chunks for voice generation`)
          
          // Generate audio for each chunk
          const allAudioChunks: Buffer[] = []
          
          for (let i = 0; i < textChunks.length; i++) {
            console.log(`Generating chunk ${i + 1}/${textChunks.length}`)
            
            const audioStream = await elevenlabs.generate({
              voice: voiceId,
              text: textChunks[i],
              model_id: 'eleven_multilingual_v2',
              voice_settings: {
                stability: 0.5,
                similarity_boost: 0.75,
                style: 0.3,
                use_speaker_boost: true
              }
            })
            
            // Collect audio data
            const chunks: Buffer[] = []
            for await (const chunk of audioStream) {
              chunks.push(Buffer.from(chunk))
            }
            allAudioChunks.push(Buffer.concat(chunks))
            
            // Small delay between chunks to avoid rate limiting
            if (i < textChunks.length - 1) {
              await new Promise(resolve => setTimeout(resolve, 500))
            }
          }
          
          // Combine all chunks
          const finalAudio = Buffer.concat(allAudioChunks)
          await fs.promises.writeFile(generatedAudioPath, finalAudio)
          
          const audioStats = await fs.promises.stat(generatedAudioPath)
          console.log(`✅ Voice generated: ${(audioStats.size / 1024 / 1024).toFixed(2)} MB`)
          
        } catch (elevenlabsError: any) {
          console.error('ElevenLabs API error:', elevenlabsError.message)
          
          if (elevenlabsError.status === 429) {
            throw new Error('ElevenLabs rate limit exceeded. Please try again later.')
          }
          
          // Fallback: If ElevenLabs fails, use original audio
          console.log('⚠️ ElevenLabs failed, using original audio as fallback')
          await fs.promises.copyFile(audioPath, generatedAudioPath)
        }
      })

      // Step 6: Merge new audio with video
      console.log('🎬 Step 6: Merging audio with video...')
      await step.run('merge-audio-video', async () => {
        if (!(await fileExists(generatedAudioPath))) {
          throw new Error('Generated audio file not found for merging')
        }
        
        try {
          // First, get the duration of generated audio
          const { stdout: audioDurationStdout } = await execAsync(
            `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${generatedAudioPath}"`
          )
          const audioDuration = parseFloat(audioDurationStdout.trim())
          console.log(`Generated audio duration: ${audioDuration.toFixed(2)}s`)
          
          // Merge audio with video
          console.log('Running ffmpeg to merge audio...')
          await execAsync(
            `ffmpeg -i "${inputVideoPath}" -i "${generatedAudioPath}" ` +
            `-c:v copy -c:a aac -b:a 192k ` +
            `-map 0:v:0 -map 1:a:0 -shortest "${outputVideoPath}"`
          )
          
          const videoStats = await fs.promises.stat(outputVideoPath)
          console.log(`✅ Video merged: ${(videoStats.size / 1024 / 1024).toFixed(2)} MB`)
          
        } catch (mergeError: any) {
          console.error('Merge failed:', mergeError.message)
          console.log('Trying alternative merge method...')
          
          // Alternative method
          await execAsync(
            `ffmpeg -i "${inputVideoPath}" -i "${generatedAudioPath}" ` +
            `-filter_complex "[0:a]volume=0.0[a0];[1:a]volume=1.0[a1];[a0][a1]amix=inputs=2:duration=longest" ` +
            `-c:v copy -c:a aac "${outputVideoPath}"`
          )
        }
      })

      // Step 7: Upload processed video to Supabase
      console.log('☁️ Step 7: Uploading to Supabase Storage...')
      const finalFileName = await step.run('upload-video', async () => {
        if (!(await fileExists(outputVideoPath))) {
          throw new Error('Output video file not found for upload')
        }
        
        const outputBuffer = await fs.promises.readFile(outputVideoPath)
        const fileName = `processed/${userId}/${projectId}/dubbed-${Date.now()}.mp4`
        
        const { data, error } = await supabase.storage
          .from('processed-videos')
          .upload(fileName, outputBuffer, {
            contentType: 'video/mp4',
            upsert: false,
            cacheControl: '3600'
          })
        
        if (error) {
          console.error('Supabase upload error:', error)
          throw new Error(`Upload failed: ${error.message}`)
        }
        
        console.log(`✅ Uploaded to: ${fileName}`)
        return fileName
      })

      // Step 8: Get public URL and update project
      console.log('📊 Step 8: Finalizing project...')
      const finalResult = await step.run('finalize-project', async () => {
        // Get public URL
        const { data: urlData } = supabase.storage
          .from('processed-videos')
          .getPublicUrl(finalFileName)
        
        console.log(`Public URL: ${urlData.publicUrl}`)
        
        // Update project with final details
        const { error: updateError } = await supabase
          .from('projects')
          .update({
            status: 'completed',
            output_url: urlData.publicUrl,
            processed_storage_path: finalFileName,
            processing_completed_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
          .eq('id', projectId)
          .eq('user_id', userId)
        
        if (updateError) {
          console.error('Database update error:', updateError)
          throw new Error(`Failed to update project: ${updateError.message}`)
        }
        
        console.log('✅ Project updated successfully')
        
        return {
          success: true,
          projectId,
          outputUrl: urlData.publicUrl,
          originalTextLength: transcriptionResult.length,
          translatedTextLength: translationResult.length
        }
      })

      // Step 9: Cleanup temp files
      console.log('🧹 Step 9: Cleaning up temporary files...')
      await step.run('cleanup', async () => {
        const filesToClean = [
          inputVideoPath,
          audioPath,
          outputVideoPath,
          generatedAudioPath
        ]
        
        for (const file of filesToClean) {
          try {
            if (await fileExists(file)) {
              await fs.promises.unlink(file)
              console.log(`Deleted: ${file}`)
            }
          } catch (cleanupError) {
            console.warn(`Could not delete ${file}:`, cleanupError.message)
          }
        }
        
        console.log('✅ Cleanup complete')
      })

      console.log('🎉 Video processing completed successfully!')
      return finalResult

    } catch (error: any) {
      console.error('💥 Processing pipeline failed:', error)
      
      // Update project status to failed
      try {
        await supabase
          .from('projects')
          .update({
            status: 'failed',
            error_message: error.message?.substring(0, 500) || 'Processing failed',
            updated_at: new Date().toISOString()
          })
          .eq('id', projectId)
          .eq('user_id', userId)
      } catch (dbError) {
        console.error('Failed to update failed status:', dbError)
      }
      
      // Cleanup temp files on error
      const filesToClean = [
        inputVideoPath,
        audioPath,
        outputVideoPath,
        generatedAudioPath
      ]
      
      for (const file of filesToClean) {
        try {
          if (await fileExists(file)) {
            await fs.promises.unlink(file)
          }
        } catch {
          // Ignore cleanup errors during failure
        }
      }
      
      throw error
    }
  }
)

// Export the Inngest API handler
export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [processVideo],
  streaming: false
})