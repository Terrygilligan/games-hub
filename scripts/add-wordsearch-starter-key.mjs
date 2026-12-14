// One-off: add games.wordsearch.starter (the learner-only easy board label)
// to all 7 locale files — inserted at the top of the wordsearch block.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dir = new URL('../src/i18n/locales/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')

const per = {
  en: 'Easy 8×8',
  'en-us': 'Easy 8×8',
  bg: 'Лесна 8×8',
  de: 'Leicht 8×8',
  es: 'Fácil 8×8',
  fr: 'Facile 8×8',
  nl: 'Makkelijk 8×8',
}

for (const [lang, text] of Object.entries(per)) {
  const file = join(dir, `${lang}.json`)
  const src = readFileSync(file, 'utf8')
  if (src.includes('"starter"')) {
    console.log(`${lang}: already patched`)
    continue
  }
  const anchor = '"wordsearch": {'
  const i = src.indexOf(anchor)
  if (i === -1) {
    console.log(`${lang}: no wordsearch anchor — skipped`)
    continue
  }
  writeFileSync(
    file,
    src.slice(0, i + anchor.length) +
      `\n      "starter": ${JSON.stringify(text)},` +
      src.slice(i + anchor.length),
  )
  console.log(`${lang}: inserted`)
}
