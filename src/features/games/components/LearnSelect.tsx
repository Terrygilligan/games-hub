// Shared learn-language picker: label + select + amber voice-missing hint.
// Hint fires when TTS can't work — no speech engine (Android WebView), an
// engine with zero voices after a grace period (WebView2/DDG), or no voice
// matching the learn lang. `voiceschanged` re-checks so a late-arriving
// voice list clears it. Extracted from MemoryGame for every learn surface.
import { useEffect, useState } from 'react'
import { Volume2 } from 'lucide-react'
import { useTranslation } from '../../../i18n'
import type { Lang } from '../../../i18n'
import {
  generatedAudioReady,
  getVoicePref,
  setVoicePref,
  speakNative,
  ttsSupported,
  voiceChoices,
  voiceFor,
  voicesReady,
} from '../games/lexicon/speech'
import { learnLabel } from '../services/learning'

interface LearnSelectProps {
  id?: string
  learn: Lang | null // effective learn lang (already filtered vs UI lang)
  options: Lang[]
  onChange: (l: Lang | null) => void
  labelKey?: string
  offKey?: string
  hintKey?: string
}

export default function LearnSelect({
  id,
  learn,
  options,
  onChange,
  labelKey = 'games.learn.label',
  offKey = 'games.learn.off',
  hintKey = 'games.learn.voiceMissing',
}: LearnSelectProps) {
  const { t } = useTranslation()
  const [voiceMissing, setVoiceMissing] = useState(false)
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [voiceURI, setVoiceURI] = useState('')

  useEffect(() => {
    if (!learn) {
      setVoiceMissing(false)
      setVoices([])
      return
    }
    let alive = true
    // Pre-rendered clips can cover a learn lang even with no matching voice.
    const applyMissing = (missing: boolean) => {
      if (!missing) {
        setVoiceMissing(false)
        return
      }
      void generatedAudioReady(learn).then((ok) => {
        if (alive) setVoiceMissing(!ok)
      })
    }
    if (!ttsSupported) {
      applyMissing(true)
      return () => {
        alive = false
      }
    }
    const check = () => {
      applyMissing(voicesReady() && !voiceFor(learn))
      setVoices(voiceChoices(learn))
    }
    check()
    setVoiceURI(getVoicePref(learn) ?? '')
    const timer = window.setTimeout(() => {
      applyMissing(!voicesReady() || !voiceFor(learn))
      setVoices(voiceChoices(learn))
    }, 1500)
    window.speechSynthesis.addEventListener('voiceschanged', check)
    return () => {
      alive = false
      window.clearTimeout(timer)
      window.speechSynthesis.removeEventListener('voiceschanged', check)
    }
  }, [learn])

  return (
    <div className="flex flex-col items-end gap-1 text-xs">
      <div className="flex items-center gap-2">
        <label htmlFor={id} className="font-medium text-slate-500 dark:text-slate-400">
          {t(labelKey)}
        </label>
        <select
          id={id}
          value={learn ?? ''}
          onChange={(e) => onChange(e.target.value === '' ? null : (e.target.value as Lang))}
          className="h-8 rounded-lg border border-slate-300 bg-white px-1.5 font-semibold text-slate-700 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
        >
          <option value="">{t(offKey)}</option>
          {options.map((l) => (
            <option key={l} value={l}>
              {learnLabel(l)}
            </option>
          ))}
        </select>
      </div>
      {learn && voices.length > 1 && (
        <div className="flex items-center gap-2">
          <label
            htmlFor={id ? `${id}-voice` : undefined}
            className="font-medium text-slate-500 dark:text-slate-400"
          >
            {t('games.learn.voice')}
          </label>
          <select
            id={id ? `${id}-voice` : undefined}
            value={voiceURI}
            onChange={(e) => {
              setVoiceURI(e.target.value)
              setVoicePref(learn, e.target.value || null)
            }}
            className="h-8 max-w-44 truncate rounded-lg border border-slate-300 bg-white px-1.5 text-slate-700 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="">{t('games.learn.voiceAuto')}</option>
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => speakNative(learnLabel(learn), learn)}
            aria-label={t('games.learn.speak')}
            title={t('games.learn.speak')}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-sky-600 transition hover:bg-sky-500/10 dark:text-sky-400"
          >
            <Volume2 size={15} />
          </button>
        </div>
      )}
      {voiceMissing && (
        <p role="status" className="text-right text-amber-600 dark:text-amber-400">
          {t(hintKey)}
        </p>
      )}
    </div>
  )
}
