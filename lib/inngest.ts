// lib/inngest.ts 
import { Inngest } from 'inngest'

export const inngest = new Inngest({
  id: 'video-dubbing-app',
  // No eventKey needed for Vercel + Inngest integration
})