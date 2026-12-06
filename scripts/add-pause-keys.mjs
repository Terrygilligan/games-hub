// One-off: insert games.pause keys into all 6 locale files after the "actions" block.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dir = new URL('../src/i18n/locales/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')
const keys = {
  en: { pause: 'Pause', paused: 'Paused', resume: 'Resume', tapToResume: 'Tap to resume' },
  bg: { pause: 'Пауза', paused: 'На пауза', resume: 'Продължи', tapToResume: 'Докосни, за да продължиш' },
  de: { pause: 'Pause', paused: 'Pausiert', resume: 'Fortsetzen', tapToResume: 'Zum Fortsetzen tippen' },
  es: { pause: 'Pausar', paused: 'En pausa', resume: 'Reanudar', tapToResume: 'Toca para reanudar' },
  fr: { pause: 'Pause', paused: 'En pause', resume: 'Reprendre', tapToResume: 'Touchez pour reprendre' },
  nl: { pause: 'Pauze', paused: 'Gepauzeerd', resume: 'Hervatten', tapToResume: 'Tik om te hervatten' },
}

for (const [lang, k] of Object.entries(keys)) {
  const file = join(dir, `${lang}.json`)
  const src = readFileSync(file, 'utf8')
  if (src.includes('"pause":')) { console.log(`${lang}: already has pause keys`); continue }
  const block = `    "pause": {\n      "pause": ${JSON.stringify(k.pause)},\n      "paused": ${JSON.stringify(k.paused)},\n      "resume": ${JSON.stringify(k.resume)},\n      "tapToResume": ${JSON.stringify(k.tapToResume)}\n    },\n`
  // Insert right before "titles": inside games
  const idx = src.indexOf('"titles":')
  if (idx === -1) { console.log(`${lang}: no "titles" anchor`); continue }
  writeFileSync(file, src.slice(0, idx) + block + src.slice(idx))
  console.log(`${lang}: inserted`)
}
