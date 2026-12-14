import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Check, Volume2 } from 'lucide-react'
import { useTranslation } from '../../../../i18n'
import { generatedAudioReady, speak, stopSpeaking, ttsSupported, voiceFor, voicesReady } from '../lexicon/speech'
import { useLearnedSet } from '../../services/learning'
import { BG_ALPHABET } from './alphabetData'

// Standalone alphabet learner — tap a Cyrillic letter, get the primer word +
// emoji, TTS reads it aloud. bg-only for v1; other scripts = more data files.
export default function AlphabetGame() {
  const { t, lang: uiLang } = useTranslation()
  const [sel, setSel] = useState<number | null>(null)
  const [voiceMissing, setVoiceMissing] = useState(false)
  const learned = useLearnedSet('alphabet')

  // Same zero-voice detection as LearnSelect: no engine (Android WebView), or
  // an engine that never populates voices (WebView2/DDG) after a grace period.
  useEffect(() => {
    let alive = true
    // Generated bg clips mean even voice-less devices get audio — the
    // manifest check clears the warning where SpeechSynthesis can't help.
    const applyMissing = (missing: boolean) => {
      if (!missing) {
        setVoiceMissing(false)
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
        stopSpeaking()
      }
    }
    const check = () => applyMissing(voicesReady() && !voiceFor('bg'))
    check()
    const timer = window.setTimeout(() => {
      applyMissing(!voicesReady() || !voiceFor('bg'))
    }, 1500)
    window.speechSynthesis.addEventListener('voiceschanged', check)
    return () => {
      alive = false
      window.clearTimeout(timer)
      window.speechSynthesis.removeEventListener('voiceschanged', check)
      stopSpeaking()
    }
  }, [])

  const pick = (i: number) => {
    setSel(i)
    speak(BG_ALPHABET[i].word, 'bg')
  }

  const letter = sel !== null ? BG_ALPHABET[sel] : null

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6 sm:px-8">
        <div className="mb-4 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
          >
            <ArrowLeft size={16} />
            {t('games.actions.backToHub')}
          </Link>
          {voiceMissing && (
            <p role="status" className="max-w-[50%] text-right text-xs text-amber-600 dark:text-amber-400">
              {t('games.learn.voiceMissing')}
            </p>
          )}
        </div>

        <h1 className="mb-1 flex items-center justify-center gap-3 text-center text-xl font-bold tracking-tight">
          {t('games.titles.alphabet.name')}
          <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 text-xs font-semibold text-sky-700 dark:text-sky-300">
            {t('games.alphabet.learnedCount', { done: learned.count, total: BG_ALPHABET.length })}
          </span>
        </h1>
        <p className="mb-6 text-center text-sm text-slate-500 dark:text-slate-400">
          {t('games.alphabet.hint')}
        </p>

        {letter && (
          <div className="mx-auto mb-6 w-full max-w-sm">
            <button
              type="button"
              onClick={() => speak(letter.word, 'bg')}
              aria-label={`${letter.upper} — ${letter.word}. ${t('games.learn.speak')}`}
              className="flex w-full flex-col items-center gap-2 rounded-2xl border border-sky-200 bg-sky-50 px-6 py-5 transition hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/40 dark:hover:bg-sky-950/70"
            >
              <span className="text-6xl" aria-hidden>{letter.emoji}</span>
              <span className="text-4xl font-black tracking-wide text-sky-700 dark:text-sky-300">
                {letter.upper}
                <span className="ml-2 text-3xl font-bold text-sky-500 dark:text-sky-400">{letter.lower}</span>
              </span>
              <span className="flex items-center gap-2 text-xl font-semibold">
                {letter.word}
                <Volume2 size={18} className="text-sky-600 dark:text-sky-400" />
              </span>
            </button>
            <button
              type="button"
              onClick={() => speak(letter.sentence, 'bg')}
              aria-label={`${letter.sentence} — ${t('games.learn.speak')}`}
              className="mt-2 w-full rounded-xl border border-sky-100 px-4 py-2.5 text-center transition hover:bg-sky-50 dark:border-sky-900 dark:hover:bg-slate-800/60"
            >
              <span className="flex items-center justify-center gap-2 text-base font-medium">
                {letter.sentence}
                <Volume2 size={14} className="text-sky-600 dark:text-sky-400" />
              </span>
              <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                {letter.sentenceGloss[uiLang] ?? letter.sentenceGloss.en}
              </span>
            </button>
            <label className="mt-2 flex cursor-pointer items-center justify-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                checked={learned.has(letter.upper)}
                onChange={() => learned.toggle(letter.upper)}
                className="h-4 w-4 accent-emerald-600"
              />
              {t('games.alphabet.markLearned')}
            </label>
          </div>
        )}

        <div className="grid grid-cols-5 gap-2 sm:grid-cols-6">
          {BG_ALPHABET.map((l, i) => (
            <button
              key={l.upper}
              type="button"
              onClick={() => pick(i)}
              aria-label={`${l.upper} ${l.lower} — ${l.word}`}
              className={`relative flex flex-col items-center rounded-xl border px-1 py-2.5 transition ${
                i === sel
                  ? 'border-sky-500 bg-sky-500/15 text-sky-700 dark:border-sky-400 dark:text-sky-300'
                  : learned.has(l.upper)
                    ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                    : 'border-slate-200 text-slate-700 hover:border-slate-400 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800'
              }`}
            >
              {learned.has(l.upper) && (
                <Check size={12} className="absolute right-1 top-1 text-emerald-600 dark:text-emerald-400" />
              )}
              <span className="text-xl font-bold leading-tight">{l.upper}</span>
              <span className="text-sm leading-tight text-slate-500 dark:text-slate-400">{l.lower}</span>
            </button>
          ))}
        </div>
      </main>
    </div>
  )
}
