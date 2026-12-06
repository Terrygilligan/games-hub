// One-off: insert games.whatsNew block + games.hub.newBadge into all 6 locale files.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dir = new URL('../src/i18n/locales/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')

const keys = {
  en: {
    badge: 'NEW',
    title: "What's new",
    body: 'Pause is live on every timed game — tap the pause button (top right) mid-game. The board stays hidden until you resume.',
    dismiss: 'Dismiss',
  },
  bg: {
    badge: 'НОВО',
    title: 'Новото',
    body: 'Пауза вече е налична във всички игри на време — докосни бутона за пауза (горе вдясно) по време на игра. Дъската остава скрита, докато продължиш.',
    dismiss: 'Затвори',
  },
  de: {
    badge: 'NEU',
    title: 'Neu',
    body: 'Pause gibt es jetzt in allen Spielen gegen die Zeit — tippe während des Spiels auf die Pausentaste (oben rechts). Das Spielfeld bleibt verborgen, bis du weiterspielst.',
    dismiss: 'Schließen',
  },
  es: {
    badge: 'NUEVO',
    title: 'Novedades',
    body: 'Ya puedes pausar todos los juegos contrarreloj: toca el botón de pausa (arriba a la derecha) durante la partida. El tablero queda oculto hasta que reanudes.',
    dismiss: 'Cerrar',
  },
  fr: {
    badge: 'NOUVEAU',
    title: 'Nouveautés',
    body: 'La pause est disponible dans tous les jeux chronométrés — touchez le bouton pause (en haut à droite) pendant la partie. Le plateau reste masqué jusqu’à la reprise.',
    dismiss: 'Fermer',
  },
  nl: {
    badge: 'NIEUW',
    title: 'Nieuw',
    body: 'Je kunt nu elk spel op tijd pauzeren — tik op de pauzeknop (rechtsboven) tijdens het spel. Het bord blijft verborgen tot je hervat.',
    dismiss: 'Sluiten',
  },
}

for (const [lang, k] of Object.entries(keys)) {
  const file = join(dir, `${lang}.json`)
  const src = readFileSync(file, 'utf8')
  if (src.includes('"whatsNew"')) { console.log(`${lang}: already has whatsNew`); continue }

  // 1) newBadge inside "hub" block — after "empty" line
  const emptyIdx = src.indexOf('"empty":')
  if (emptyIdx === -1) { console.log(`${lang}: no "empty" anchor`); continue }
  const lineEnd = src.indexOf('\n', emptyIdx)
  let out = src.slice(0, lineEnd) + `,\n      "newBadge": ${JSON.stringify(k.badge)}` + src.slice(lineEnd)
  // remove the trailing comma we just duplicated if original line already had one
  out = out.replace(`"newBadge": ${JSON.stringify(k.badge)},,`, `"newBadge": ${JSON.stringify(k.badge)},`)

  // 2) whatsNew block before "titles"
  const idx = out.indexOf('"titles":')
  if (idx === -1) { console.log(`${lang}: no "titles" anchor`); continue }
  const block = `    "whatsNew": {\n      "title": ${JSON.stringify(k.title)},\n      "pause": ${JSON.stringify(k.body)},\n      "dismiss": ${JSON.stringify(k.dismiss)}\n    },\n`
  out = out.slice(0, idx) + block + out.slice(idx)

  writeFileSync(file, out)
  JSON.parse(out) // validate
  console.log(`${lang}: inserted`)
}
