const BACKEND_URL = 'http://127.0.0.1:8000'

export interface AudioQuality {
  average_energy: number
  silence_ratio: number
  pitch_std: number
  recording_quality: string
}

export interface NotationResult {
  notation?: string
  error?: string
}

export async function generateNotation(audioBlob: Blob): Promise<NotationResult> {
  try {
    const formData = new FormData()
    formData.append('file', audioBlob, 'audio.wav')

    const response = await fetch(`${BACKEND_URL}/generate-notation`, {
      method: 'POST',
      body: formData,
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Error generating notation:', error)
    return { error: 'Failed to process audio. Please try again.' }
  }
}

export async function analyzeAudioQuality(audioBlob: Blob): Promise<AudioQuality | null> {
  try {
    const formData = new FormData()
    formData.append('file', audioBlob, 'audio.wav')

    const response = await fetch(`${BACKEND_URL}/analyze-quality`, {
      method: 'POST',
      body: formData,
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const result = await response.json()
    
    // Enhanced quality metrics
    return {
      average_energy: result.energy || 0,
      silence_ratio: result.silence_ratio || 1,
      pitch_std: result.pitch_confidence || 0,
      recording_quality: result.has_music ? 'good' : 'poor'
    }
  } catch (error) {
    console.error('Error analyzing audio quality:', error)
    return null
  }
}