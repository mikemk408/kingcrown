import { Redis } from '@upstash/redis'

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
})

export interface VideoJob {
  id: string
  userId: string
  videoId: string
  type: 'translation' | 'talking_selfie'
  status: 'queued' | 'processing' | 'completed' | 'failed'
  progress: number
  data: {
    originalFilePath?: string
    targetLanguage?: string
    useVoiceCloning?: boolean
    estimatedMinutes: number
  }
  createdAt: string
  error?: string
}

export class VideoQueue {
  static async addJob(jobData: Omit<VideoJob, 'id' | 'status' | 'progress' | 'createdAt'>): Promise<string> {
    const jobId = `job_${Date.now()}_${Math.random().toString(36).substring(7)}`

    const job: VideoJob = {
      ...jobData,
      id: jobId,
      status: 'queued',
      progress: 0,
      createdAt: new Date().toISOString(),
    }

    await redis.hset(`job:${jobId}`, job)
    await redis.lpush('video_queue', jobId)

    console.log(`? Added job ${jobId} to CROWNREDIS`)
    return jobId
  }

  static async getJob(jobId: string): Promise<VideoJob | null> {
    const job = await redis.hgetall(`job:${jobId}`)
    return job && Object.keys(job).length > 0 ? job as VideoJob : null
  }

  static async updateJob(jobId: string, updates: Partial<VideoJob>): Promise<void> {
    await redis.hset(`job:${jobId}`, updates)
  }
}
