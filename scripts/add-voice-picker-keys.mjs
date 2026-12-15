// Adds games.learn.{voice,voiceAuto} to all 7 locales — voice picker labels
// for the LearnSelect OS-voice select. String-surgery patcher (see
// add-wordsearch-keys.mjs for the pattern).
import { readFileSync, writeFileSync } from 'node:fs'

const KEYS = {
  en: ['Voice', 'Auto'],
  'en-us': ['Voice', 'Auto'],
  bg: ['Глас', 'Авто'],
  de: ['Stimme', 'Auto'],
  es: ['Voz', 'Auto'],
  fr: ['Voix', 'Auto'],
  nl: ['Stem', 'Automatisch'],
}

for (const [locale, [voice, auto]] of Object.entries(KEYS)) {
  const path = `src/i18n/locales/${locale}.json`
  const src = readFileSync(path, 'utf8')
  if (src.includes('"voiceAuto"')) {
    console.log(locale, 'already patched')
    continue
  }
  // Anchor: voiceMissing + speak are adjacent only inside games.learn.
  const re = /(      "voiceMissing": "[^"]*",\n      "speak": "[^"]*",\n)/
  const m = src.match(re)
  if (!m) {
    console.error(locale, 'ANCHOR NOT FOUND')
    process.exit(1)
  }
  const out = src.replace(
    re,
    m[1] + `      "voice": "${voice}",\n      "voiceAuto": "${auto}",\n`,
  )
  writeFileSync(path, out)
  console.log(locale, 'OK')
}
