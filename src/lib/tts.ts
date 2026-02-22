type TTSCallback = () => void

class TTSEngine {
  private synth: SpeechSynthesis
  private utterance: SpeechSynthesisUtterance | null = null
  private voices: SpeechSynthesisVoice[] = []
  private preferredGender: 'male' | 'female' = 'female'
  private rate = 1.0
  onEnd: TTSCallback | null = null
  onBoundary: ((charIndex: number) => void) | null = null

  constructor() {
    this.synth = window.speechSynthesis
    this.loadVoices()
  }

  private loadVoices() {
    this.voices = this.synth.getVoices()
    if (!this.voices.length) {
      this.synth.addEventListener('voiceschanged', () => {
        this.voices = this.synth.getVoices()
      }, { once: true })
    }
  }

  private getVoice(): SpeechSynthesisVoice | undefined {
    if (!this.voices.length) this.voices = this.synth.getVoices()
    const lang = 'en'
    const genderTerms = this.preferredGender === 'female'
      ? ['female', 'woman', 'zira', 'samantha', 'karen', 'moira', 'fiona']
      : ['male', 'man', 'david', 'daniel', 'james', 'alex', 'mark']

    // Try to find a voice matching gender preference
    const match = this.voices.find((v) =>
      v.lang.startsWith(lang) && genderTerms.some((t) => v.name.toLowerCase().includes(t))
    )
    // Fallback to any english voice
    return match ?? this.voices.find((v) => v.lang.startsWith(lang)) ?? this.voices[0]
  }

  speak(text: string) {
    this.stop()
    this.utterance = new SpeechSynthesisUtterance(text)
    const voice = this.getVoice()
    if (voice) this.utterance.voice = voice
    this.utterance.rate = this.rate
    this.utterance.pitch = 1
    this.utterance.onend = () => this.onEnd?.()
    this.utterance.onboundary = (e) => this.onBoundary?.(e.charIndex)
    this.synth.speak(this.utterance)
  }

  pause() {
    this.synth.pause()
  }

  resume() {
    this.synth.resume()
  }

  stop() {
    this.synth.cancel()
    this.utterance = null
  }

  setVoice(gender: 'male' | 'female') {
    this.preferredGender = gender
  }

  setRate(speed: number) {
    this.rate = speed
    if (this.utterance) this.utterance.rate = speed
  }

  get speaking() {
    return this.synth.speaking
  }

  get paused() {
    return this.synth.paused
  }
}

export const tts = new TTSEngine()
