import { Redis } from '@upstash/redis'

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
})

export interface VideoProcessingJob {
  id: string
  userId: string
  videoId: string
  type: 'translation' | 'talking_selfie'
  status: 'queued' | 'processing' | 'completed' | 'failed'
  progress: number
  data: any
  createdAt: string
  completedAt?: string
  error?: string
}

export class VideoQueue {
  private static readonly QUEUE_KEY = 'video:processing:queue'
  private static readonly JOBS_KEY = 'video:processing:jobs'

  static async addJob(job: Omit<VideoProcessingJob, 'id' | 'status' | 'progress' | 'createdAt'>): Promise<string> {
    const jobId = `job_${Date.now()}_${Math.random().toString(36).substring(7)}`
    
    const fullJob: VideoProcessingJob = {
      ...job,
      id: jobId,
      status: 'queued',
      progress: 0,
      createdAt: new Date().toISOString(),
    }

    // Store job data
    await redis.hset(`${this.JOBS_KEY}:${jobId}`, fullJob)
    
    // Add to processing queue
    await redis.lpush(this.QUEUE_KEY, jobId)
    
    return jobId
  }

  static async getJob(jobId: string): Promise<VideoProcessingJob | null> {
    const job = await redis.hgetall(`${this.JOBS_KEY}:${jobId}`)
    return job && Object.keys(job).length > 0 ? job as VideoProcessingJob : null
  }

  static async updateJob(jobId: string, updates: Partial<VideoProcessingJob>): Promise<void> {
    await redis.hset(`${this.JOBS_KEY}:${jobId}`, {
      ...updates,
      updatedAt: new Date().toISOString(),
    })
  }

  static async getNextJob(): Promise<string | null> {
    return await redis.rpop(this.QUEUE_KEY)
  }

  static async getJobsByUser(userId: string): Promise<VideoProcessingJob[]> {
    const allJobKeys = await redis.keys(`${this.JOBS_KEY}:*`)
    const jobs = []
    
    for (const key of allJobKeys) {
      const job = await redis.hgetall(key)
      if (job && job.userId === userId) {
        jobs.push(job as VideoProcessingJob)
      }
    }
    
    return jobs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }
}