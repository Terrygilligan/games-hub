import { useState } from 'react'
import { Sparkles, X } from 'lucide-react'
import { useTranslation } from '../../../i18n'
import { WHATS_NEW, markWhatsNewSeen, whatsNewActive, whatsNewSeen } from '../whatsNew'

/** One-shot release strip on the hub — shows once per WHATS_NEW.id, expires at `until`. */
export default function WhatsNewBanner() {
  const { t } = useTranslation()
  const [dismissed, setDismissed] = useState(() => whatsNewSeen())
  if (dismissed || !whatsNewActive()) return null
  return (
    <div
      role="region"
      aria-label={t('games.whatsNew.title')}
      className="mx-auto mb-8 flex max-w-2xl items-start gap-3 rounded-2xl border border-sky-500/30 bg-sky-500/10 px-4 py-3 text-left"
    >
      <Sparkles size={18} className="mt-0.5 shrink-0 text-sky-600 dark:text-sky-400" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-sky-800 dark:text-sky-200">
          {t('games.whatsNew.title')}
        </p>
        <p className="mt-0.5 text-sm text-sky-700 dark:text-sky-300">{t(WHATS_NEW.bodyKey)}</p>
      </div>
      <button
        type="button"
        onClick={() => {
          markWhatsNewSeen()
          setDismissed(true)
        }}
        aria-label={t('games.whatsNew.dismiss')}
        className="shrink-0 rounded-lg p-1.5 text-sky-600 transition hover:bg-sky-500/15 dark:text-sky-400"
      >
        <X size={16} />
      </button>
    </div>
  )
}
