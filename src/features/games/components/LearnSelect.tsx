// Shared learn-language picker: label + select + amber voice-missing hint.
// Hint fires when TTS can't work — no speech engine (Android WebView), an
// engine with zero voices after a grace period (WebView2/DDG), or no voice
// matching the learn lang. `voiceschanged` re-checks so a late-arriving
// voice list clears it. Extracted from MemoryGame for every learn surface.
import { useEffect, useState } from 'react'
import { useTranslation } from '../../../i18n'
import type { Lang } from '../../../i18n'
import { generatedAudioReady, ttsSupported, voiceFor, voicesReady } from '../games/lexicon/speech'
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

  useEffect(() => {
    if (!learn) {
      setVoiceMissing(false)
      return
    }
    let alive = true
    // Pre-rendered Learn clips cover bg even with no matching voice or engine.
    const applyMissing = (missing: boolean) => {
      if (!missing || learn !== 'bg') {
        setVoiceMissing(missing)
        return
      }
      void generatedAudioReady('bg').then((ok) => {
        if (alive) setVoiceMissing(!ok)
      })
    }
    if (!ttsSupported) {
      applyMissing(true)
      return () => {
        alive = false
      }
    }
    const check = () => applyMissing(voicesReady() && !voiceFor(learn))
    check()
    const timer = window.setTimeout(() => {
      applyMissing(!voicesReady() || !voiceFor(learn))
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
      {voiceMissing && (
        <p role="status" className="text-right text-amber-600 dark:text-amber-400">
          {t(hintKey)}
        </p>
      )}
    </div>
  )
}
