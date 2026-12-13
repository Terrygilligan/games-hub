import { useSyncExternalStore } from 'react'

// First-visit storage consent. Everything Games Hub remembers — learned marks,
// game progress, language, prefs — lives in localStorage on the user's device;
// nothing is sent anywhere. Until the user says yes, installStorageGuard makes
// localStorage behave like it's empty: reads return null, writes no-op, so a
// declined visit truly stores nothing.
//
// The consent flag itself is the one exempt write (it's the thing the consent
// is ABOUT). A "no" answer goes to sessionStorage only — so we can't remember
// the refusal and the prompt returns next visit, as promised in the copy.

const CONSENT_KEY = 'games-hub.storage-consent'
const DECLINE_KEY = 'games-hub.storage-consent-declined'
export const CONSENT_EVENT = 'games-hub:storage-consent'

export type StorageConsent = 'yes' | 'no' | 'ask'

const readFlag = (): StorageConsent => {
  try {
    if (localStorage.getItem(CONSENT_KEY) === 'yes') return 'yes'
    if (sessionStorage.getItem(DECLINE_KEY) === 'no') return 'no'
  } catch {
    // storage itself unavailable (rare private modes) — treat as ask
  }
  return 'ask'
}

let consent: StorageConsent = readFlag()

export const getStorageConsent = (): StorageConsent => consent

const notify = () => window.dispatchEvent(new Event(CONSENT_EVENT))

export function grantStorageConsent() {
  consent = 'yes'
  try {
    localStorage.setItem(CONSENT_KEY, 'yes')
  } catch {
    /* no storage available — consent lives for this page only */
  }
  notify()
}

export function declineStorageConsent() {
  consent = 'no'
  try {
    sessionStorage.setItem(DECLINE_KEY, 'no')
  } catch {
    /* sessionStorage also unavailable — prompt simply returns next visit */
  }
  notify()
}

/** React hook — re-renders when consent changes. */
export function useStorageConsent(): StorageConsent {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener(CONSENT_EVENT, cb)
      return () => window.removeEventListener(CONSENT_EVENT, cb)
    },
    () => consent,
  )
}

let installed = false

/**
 * Call once at bootstrap (main.tsx, before first render). Wraps the Storage
 * prototype so app code needs no changes: while consent !== 'yes', localStorage
 * looks empty and swallows writes. The consent key itself bypasses the gate so
 * grantStorageConsent() can persist the yes. sessionStorage is untouched.
 */
export function installStorageGuard() {
  if (installed) return
  installed = true

  const origGet = Storage.prototype.getItem
  const origSet = Storage.prototype.setItem
  const origRemove = Storage.prototype.removeItem
  const origClear = Storage.prototype.clear
  const origKey = Storage.prototype.key

  Storage.prototype.getItem = function (k: string) {
    if (consent === 'yes' || this !== localStorage || k === CONSENT_KEY) {
      return origGet.call(this, k)
    }
    return null
  }
  Storage.prototype.setItem = function (k: string, v: string) {
    if (consent === 'yes' || this !== localStorage || k === CONSENT_KEY) {
      origSet.call(this, k, v)
    }
  }
  Storage.prototype.removeItem = function (k: string) {
    if (consent === 'yes' || this !== localStorage || k === CONSENT_KEY) {
      origRemove.call(this, k)
    }
  }
  Storage.prototype.clear = function () {
    if (consent === 'yes' || this !== localStorage) origClear.call(this)
  }
  Storage.prototype.key = function (i: number) {
    if (consent === 'yes' || this !== localStorage) return origKey.call(this, i)
    return null
  }
}
