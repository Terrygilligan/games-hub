import { HardDriveDownload } from 'lucide-react'
import { useTranslation } from '../i18n'
import {
  declineStorageConsent,
  grantStorageConsent,
  useStorageConsent,
} from '../lib/storageConsent'

// First-visit overlay: asks whether the app may remember things on this
// device (localStorage). Explains the deal honestly — we keep nothing
// server-side; declining means every visit starts fresh.
export default function StorageConsentGate() {
  const { t } = useTranslation()
  const consent = useStorageConsent()
  if (consent !== 'ask') return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t('games.storage.title')}
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900">
        <div className="mb-3 flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400">
            <HardDriveDownload size={18} />
          </span>
          <h2 className="text-lg font-bold tracking-tight">{t('games.storage.title')}</h2>
        </div>
        <p className="mb-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {t('games.storage.body')}
        </p>
        <p className="mb-5 text-xs leading-relaxed text-slate-400 dark:text-slate-500">
          {t('games.storage.note')}
        </p>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={grantStorageConsent}
            className="w-full rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-500"
          >
            {t('games.storage.allow')}
          </button>
          <button
            type="button"
            onClick={declineStorageConsent}
            className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {t('games.storage.deny')}
          </button>
        </div>
      </div>
    </div>
  )
}
