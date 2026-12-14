// One-off: add games.wordsearch.instructionsLearn to all 7 locale files —
// the learner-mode instruction line (tap a clue to peek at the answer).
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dir = new URL('../src/i18n/locales/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')

const per = {
  en: 'Drag to mark the word each clue points to — tap a clue to peek at the answer.',
  'en-us': 'Drag to mark the word each clue points to — tap a clue to peek at the answer.',
  bg: 'Влачи по решетката, за да отбележиш думата към всяка подсказка — докосни подсказка, за да надникнеш в отговора.',
  de: 'Ziehe über das Gitter, um das Wort zu jedem Hinweis zu markieren — tippe auf einen Hinweis, um die Antwort kurz zu sehen.',
  es: 'Arrastra por la cuadrícula para marcar la palabra de cada pista — toca una pista para ver la respuesta un momento.',
  fr: 'Fais glisser sur la grille pour marquer le mot de chaque indice — touche un indice pour apercevoir la réponse.',
  nl: 'Sleep over het raster om het woord bij elke hint te markeren — tik op een hint om het antwoord even te zien.',
}

for (const [lang, text] of Object.entries(per)) {
  const file = join(dir, `${lang}.json`)
  const src = readFileSync(file, 'utf8')
  if (src.includes('"instructionsLearn"')) {
    console.log(`${lang}: already patched`)
    continue
  }
  const anchor = '"learnComingSoon"'
  const i = src.indexOf(anchor)
  if (i === -1) {
    console.log(`${lang}: no learnComingSoon anchor — skipped`)
    continue
  }
  writeFileSync(
    file,
    src.slice(0, i) + `"instructionsLearn": ${JSON.stringify(text)},\n      ` + src.slice(i),
  )
  console.log(`${lang}: inserted`)
}
