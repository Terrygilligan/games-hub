// Browser-native Web Speech API wrapper — module-local, no deps.
// Voices load async on some platforms, so we cache and refresh on
// `voiceschanged`. Speech only ever runs inside user-gesture handlers.
export const ttsSupported =
  typeof window !== 'undefined' && 'speechSynthesis' in window

let cachedVoices: SpeechSynthesisVoice[] = []

const refreshVoices = () => {
  cachedVoices = ttsSupported ? window.speechSynthesis.getVoices() : []
}
if (ttsSupported) {
  refreshVoices()
  window.speechSynthesis.onvoiceschanged = refreshVoices
}

const normLang = (s: string) => s.toLowerCase().replace('_', '-')

const allVoices = () =>
  cachedVoices.length ? cachedVoices : window.speechSynthesis.getVoices()

// True once getVoices() has populated (async on some platforms). A false
// result means "still loading or none", so callers shouldn't warn yet.
export const voicesReady = () =>
  ttsSupported && (cachedVoices.length > 0 || window.speechSynthesis.getVoices().length > 0)

export const voiceFor = (lang: string): SpeechSynthesisVoice | undefined => {
  if (!ttsSupported) return undefined
  const target = normLang(lang)
  return allVoices().find((v) => normLang(v.lang).startsWith(target))
}

// Pre-rendered ElevenLabs clips for the Learn pages — generated offline by
// scripts/elevenlabs-tts.mjs into /audio/<lang>/, keyed by the exact string.
// Checked before SpeechSynthesis so every device gets the same native voice;
// anything absent from the manifest still uses TTS. One manifest per lang.
const manifests = new Map<string, Promise<Record<string, string> | null>>()

const audioManifest = (lang: string) => {
  const l = normLang(lang)
  let p = manifests.get(l)
  if (!p) {
    p = fetch(`${import.meta.env.BASE_URL}audio/${l}/manifest.json`)
      .then((r) => (r.ok ? (r.json() as Promise<Record<string, string>>) : null))
      .catch(() => null)
    manifests.set(l, p)
  }
  return p
}

// Resolves true when pre-rendered clips exist for a lang — voice-missing
// hints consult this so generated audio silences the warning on devices
// with no matching TTS voice (or no speech engine at all).
export const generatedAudioReady = (lang: string): Promise<boolean> =>
  audioManifest(lang).then((m) => !!m && Object.keys(m).length > 0)

let audioEl: HTMLAudioElement | null = null

const playClip = (lang: string, file: string, onError: () => void) => {
  if (ttsSupported) window.speechSynthesis.cancel()
  audioEl ??= new Audio()
  audioEl.onerror = onError
  audioEl.src = `${import.meta.env.BASE_URL}audio/${lang}/${file}`
  audioEl.currentTime = 0
  void audioEl.play().catch(onError)
}

const speakNative = (text: string, lang: string) => {
  if (!ttsSupported) return
  window.speechSynthesis.cancel()
  // Chrome can leave the queue stuck paused after cancel()
  window.speechSynthesis.resume()
  const utter = new SpeechSynthesisUtterance(text)
  utter.lang = lang
  const voice = voiceFor(lang)
  if (voice) utter.voice = voice
  window.speechSynthesis.speak(utter)
}

export function speak(text: string, lang: string) {
  const l = normLang(lang)
  void audioManifest(l).then((m) => {
    const file = m?.[text]
    if (file) playClip(l, file, () => speakNative(text, lang))
    else speakNative(text, lang)
  })
}

// Waits for any in-flight utterance (e.g. a spoken answer) to finish before
// speaking — unlike speak(), never cancels mid-word. Returns a cancel handle
// so callers can drop a deferred speak on unmount/state change.
export function speakWhenIdle(text: string, lang: string): () => void {
  if (!ttsSupported) return () => {}
  let cancelled = false
  const tick = () => {
    if (cancelled) return
    if (
      window.speechSynthesis.speaking ||
      window.speechSynthesis.pending ||
      (audioEl && !audioEl.paused && !audioEl.ended)
    ) {
      window.setTimeout(tick, 120)
      return
    }
    speak(text, lang)
  }
  tick()
  return () => {
    cancelled = true
  }
}

export function stopSpeaking() {
  if (ttsSupported) window.speechSynthesis.cancel()
  if (audioEl) {
    audioEl.pause()
    audioEl.currentTime = 0
  }
}
