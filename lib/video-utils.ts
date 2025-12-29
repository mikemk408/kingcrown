import { createClient } from '@/lib/supabase/server'

export class VideoUtils {
  static async downloadFromStorage(filePath: string): Promise<Buffer> {
    const supabase = createClient()
    
    const { data, error } = await supabase.storage
      .from('videos')
      .download(filePath)

    if (error) {
      throw new Error(`Failed to download file: ${error.message}`)
    }

    return Buffer.from(await data.arrayBuffer())
  }

  static async uploadToStorage(buffer: Buffer, fileName: string, bucket: string = 'videos'): Promise<string> {
    const supabase = createClient()
    
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fileName, buffer, {
        contentType: this.getContentType(fileName),
        upsert: false
      })

    if (error) {
      throw new Error(`Failed to upload file: ${error.message}`)
    }

    return data.path
  }

  static async getPublicUrl(filePath: string, bucket: string = 'videos'): Promise<string> {
    const supabase = createClient()
    
    const { data } = supabase.storage
      .from(bucket)
      .getPublicUrl(filePath)

    return data.publicUrl
  }

  static getContentType(fileName: string): string {
    const ext = fileName.split('.').pop()?.toLowerCase()
    
    switch (ext) {
      case 'mp4': return 'video/mp4'
      case 'avi': return 'video/avi'
      case 'mov': return 'video/quicktime'
      case 'wmv': return 'video/x-ms-wmv'
      case 'flv': return 'video/x-flv'
      case 'wav': return 'audio/wav'
      case 'mp3': return 'audio/mpeg'
      case 'jpg':
      case 'jpeg': return 'image/jpeg'
      case 'png': return 'image/png'
      case 'gif': return 'image/gif'
      default: return 'application/octet-stream'
    }
  }

  static generateFileName(userId: string, type: string, extension: string): string {
    const timestamp = Date.now()
    const random = Math.random().toString(36).substring(7)
    return `${userId}/${type}_${timestamp}_${random}.${extension}`
  }

  static async updateVideoProgress(videoId: string, status: string, progress: number, filePath?: string, error?: string) {
    const supabase = createClient()
    
    const updateData: any = {
      status,
      progress,
      updated_at: new Date().toISOString()
    }

    if (filePath) updateData.processed_file_path = filePath
    if (error) updateData.error_message = error
    if (status === 'completed') updateData.completed_at = new Date().toISOString()

    const { error: dbError } = await supabase
      .from('videos')
      .update(updateData)
      .eq('id', videoId)

    if (dbError) {
      console.error('Failed to update video progress:', dbError)
      throw dbError
    }
  }
}