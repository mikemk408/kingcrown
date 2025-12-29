import OpenAI from 'openai'
import FormData from 'form-data'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
})

export class AIServices {
  static async cloneVoice(audioBuffer: Buffer, name: string): Promise<string> {
    const formData = new FormData()
    formData.append('files', audioBuffer, 'voice_sample.wav', {
      contentType: 'audio/wav'
    })
    formData.append('name', name)
    formData.append('description', `Cloned voice for ${name}`)

    const response = await fetch('https://api.elevenlabs.io/v1/voices/add', {
      method: 'POST',
      headers: {
        'xi-api-key': process.env.ELEVENLABS_API_KEY!,
        ...formData.getHeaders(),
      },
      body: formData,
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`ElevenLabs API error: ${response.statusText} - ${error}`)
    }

    const data = await response.json()
    return data.voice_id
  }

  static async generateSpeech(text: string, voiceId: string): Promise<Buffer> {
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: 'POST',
      headers: {
        'xi-api-key': process.env.ELEVENLABS_API_KEY!,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
        },
      }),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`ElevenLabs TTS error: ${response.statusText} - ${error}`)
    }

    return Buffer.from(await response.arrayBuffer())
  }

  static async getVoices() {
    const response = await fetch('https://api.elevenlabs.io/v1/voices', {
      headers: {
        'xi-api-key': process.env.ELEVENLABS_API_KEY!,
      },
    })

    if (!response.ok) {
      throw new Error(`ElevenLabs API error: ${response.statusText}`)
    }

    return response.json()
  }

  static async transcribeAudio(audioBuffer: Buffer): Promise<string> {
    const file = new File([audioBuffer], 'audio.wav', { type: 'audio/wav' })

    const transcription = await openai.audio.transcriptions.create({
      file: file,
      model: 'whisper-1',
    })

    return transcription.text
  }

  static async translateText(text: string, targetLanguage: string): Promise<string> {
    const response = await fetch('https://api-free.deepl.com/v2/translate', {
      method: 'POST',
      headers: {
        'Authorization': `DeepL-Auth-Key ${process.env.DEEPL_API_KEY}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        text,
        target_lang: targetLanguage.toUpperCase(),
      }),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`DeepL API error: ${response.statusText} - ${error}`)
    }

    const data = await response.json()
    return data.translations[0].text
  }

  static async createTalkingSelfie(imageUrl: string, audioUrl: string) {
    const response = await fetch('https://api.replicate.com/v1/predictions', {
      method: 'POST',
      headers: {
        'Authorization': `Token ${process.env.REPLICATE_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        version: "cjwbw/sadtalker:3aa3dac9353cc4d6bd62a8f95957bd844003b401ca4e4a9b33baa574c549d376",
        input: {
          source_image: imageUrl,
          driven_audio: audioUrl,
          enhancer: 'gfpgan',
          preprocess: 'crop',
        }
      })
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`Replicate API error: ${response.statusText} - ${error}`)
    }

    return response.json()
  }

  static async getReplicateStatus(predictionId: string) {
    const response = await fetch(`https://api.replicate.com/v1/predictions/${predictionId}`, {
      headers: {
        'Authorization': `Token ${process.env.REPLICATE_API_TOKEN}`,
      },
    })

    if (!response.ok) {
      throw new Error(`Replicate API error: ${response.statusText}`)
    }

    return response.json()
  }
}