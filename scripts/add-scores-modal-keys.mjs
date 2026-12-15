// One-off: add shared modal labels (newBest/playAgain/highScores) to
// games.scores ×7 — values copied verbatim from games.snake per locale.
import { readFileSync, writeFileSync } from 'node:fs'

const LOCALES = ['en', 'en-us', 'bg', 'de', 'es', 'fr', 'nl']

for (const loc of LOCALES) {
  const file = `src/i18n/locales/${loc}.json`
  const src = readFileSync(file, 'utf8')
  const j = JSON.parse(src)
  const s = j.games.snake
  const anchor = '    "scores": {'
  const idx = src.indexOf(anchor)
  if (idx === -1) throw new Error(`anchor missing in ${loc}`)
  const insert =
    `\n      "newBest": ${JSON.stringify(s.newBest)},` +
    `\n      "playAgain": ${JSON.stringify(s.playAgain)},` +
    `\n      "highScores": ${JSON.stringify(s.highScores)},`
  writeFileSync(file, src.slice(0, idx + anchor.length) + insert + src.slice(idx + anchor.length))
  console.log(loc, 'ok')
}
