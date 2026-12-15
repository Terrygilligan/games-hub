// Browser-native Web Speech API wrapper — module-local, no deps.
// Voices load async on some platforms, so we cache and refresh on
// `voiceschanged`. Speech only ever runs inside user-gesture handlers.
export const ttsSupported =
  typeof window !== 'undefined' && 'speechSynthesis' in window

let cachedVoices: SpeechSynthesisVoice[] = []

// One pinned voice per lang for the whole session — see voiceFor.
const pickedVoices = new Map<string, SpeechSynthesisVoice | null>()

const refreshVoices = () => {
  cachedVoices = ttsSupported ? window.speechSynthesis.getVoices() : []
  pickedVoices.clear()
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

// Deterministic per-lang pick: getVoices() ordering is platform-defined and
// the list can arrive empty early in a session, which is how two different
// voices crept into one game. Rank candidates (exact tag → OS default →
// region preference → alphabetical) and memoize so every utterance uses the
// same voice; memo clears on voiceschanged.
const PREFERRED_REGION: Record<string, string> = { en: 'en-gb' }

const rankVoice = (v: SpeechSynthesisVoice, target: string): number => {
  const l = normLang(v.lang)
  if (l === target) return 0
  if (v.default) return 1
  if (l === PREFERRED_REGION[target]) return 2
  return 3
}

const candidates = (target: string): SpeechSynthesisVoice[] =>
  allVoices()
    .filter((v) => normLang(v.lang).startsWith(target))
    .sort(
      (a, b) =>
        rankVoice(a, target) - rankVoice(b, target) ||
        a.name.localeCompare(b.name) ||
        a.voiceURI.localeCompare(b.voiceURI),
    )

// Every voice matching the lang, in pick order — the voice picker lists
// these so the user can override the ranked choice.
export const voiceChoices = (lang: string): SpeechSynthesisVoice[] =>
  ttsSupported ? candidates(normLang(lang)) : []

// User-pinned voice (voiceURI) per lang — set from the LearnSelect picker.
const VOICE_PREF_PREFIX = 'games-hub.tts.voice.'

export const getVoicePref = (lang: string): string | null => {
  try {
    return localStorage.getItem(VOICE_PREF_PREFIX + normLang(lang))
  } catch {
    return null
  }
}

export const setVoicePref = (lang: string, voiceURI: string | null) => {
  const target = normLang(lang)
  try {
    if (voiceURI) localStorage.setItem(VOICE_PREF_PREFIX + target, voiceURI)
    else localStorage.removeItem(VOICE_PREF_PREFIX + target)
  } catch {
    // storage unavailable — pref won't persist
  }
  pickedVoices.delete(target)
}

export const voiceFor = (lang: string): SpeechSynthesisVoice | undefined => {
  if (!ttsSupported) return undefined
  const target = normLang(lang)
  if (pickedVoices.has(target)) return pickedVoices.get(target) ?? undefined
  const cands = candidates(target)
  const pref = getVoicePref(target)
  const pick = (pref && cands.find((v) => v.voiceURI === pref)) || cands[0]
  pickedVoices.set(target, pick ?? null)
  return pick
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

// Native-TTS path (skips ElevenLabs clips) — exported for the voice picker's
// preview button so it samples the actual OS voice being selected.
export const speakNative = (text: string, lang: string) => {
  if (!ttsSupported) return
  const utter = () => {
    window.speechSynthesis.cancel()
    // Chrome can leave the queue stuck paused after cancel()
    window.speechSynthesis.resume()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = lang
    const voice = voiceFor(lang)
    if (voice) u.voice = voice
    window.speechSynthesis.speak(u)
  }
  if (allVoices().length) {
    utter()
    return
  }
  // Voice list still loading — defer once so the utterance gets the pinned
  // voice instead of the engine default (another male↔female flip source).
  let fired = false
  const go = () => {
    if (fired) return
    fired = true
    window.speechSynthesis.removeEventListener('voiceschanged', go)
    utter()
  }
  window.speechSynthesis.addEventListener('voiceschanged', go)
  window.setTimeout(go, 1500)
}

export function speak(text: string, lang: string) {
  const l = normLang(lang)
  void audioManifest(l).then((m) => {
    const trimmed = text.trim()
    const file = m && (m[text] ?? m[trimmed] ?? m[trimmed.toLowerCase()])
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
