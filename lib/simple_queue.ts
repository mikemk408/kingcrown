import { Redis } from '@upstash/redis'

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
})

export async function addToQueue(videoId: string, jobData: any) {
  await redis.lpush('video_queue', JSON.stringify({
    videoId,
    jobData,
    timestamp: Date.now()
  }))
  return videoId
}

export async function getNextJob() {
  const job = await redis.rpop('video_queue')
  return job ? JSON.parse(job) : null
}