// One-off: insert alien-shooter i18n keys into all 6 locale files.
// Adds: games.titles["alien-shooter"], games.aliens.*, games.audio.{mute,unmute}
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dir = new URL('../src/i18n/locales/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')

const T = {
  en: {
    title: { name: 'Alien Shooter', description: 'Blast the descending swarm before it reaches your ship.' },
    audio: { mute: 'Mute sound', unmute: 'Unmute sound' },
    game: {
      score: 'Score', wave: 'Wave', lives: 'Lives', best: 'Best', newGame: 'New game',
      instructions: 'Shoot down the alien formation before it descends onto your ship. It fires back — and gets faster as it thins out. Three lives.',
      tapToStart: 'Tap to start',
      controlsDesktop: 'Move: ← → or mouse · Fire: Space or hold to auto-fire',
      controlsTouch: 'Drag to move · hold to auto-fire',
      gameOver: 'Game over', finalScore: 'Final score', newBest: 'New personal best!',
      playAgain: 'Play again', submitScore: 'Submit score', submitting: 'Submitting…',
      highScores: 'High scores',
    },
  },
  bg: {
    title: { name: 'Извънземен стрелец', description: 'Разбий спускащия се рой, преди да достигне кораба ти.' },
    audio: { mute: 'Изключи звука', unmute: 'Включи звука' },
    game: {
      score: 'Точки', wave: 'Вълна', lives: 'Животи', best: 'Рекорд', newGame: 'Нова игра',
      instructions: 'Свали извънземната формация, преди да се спусне върху кораба ти. Тя стреля в отговор — и ускорява, когато оредява. Три живота.',
      tapToStart: 'Докосни за старт',
      controlsDesktop: 'Движение: ← → или мишка · Стрелба: Space или задръж за автоматичен огън',
      controlsTouch: 'Влачи за движение · задръж за автоматичен огън',
      gameOver: 'Край на играта', finalScore: 'Краен резултат', newBest: 'Нов личен рекорд!',
      playAgain: 'Играй пак', submitScore: 'Изпрати резултат', submitting: 'Изпращане…',
      highScores: 'Рекорди',
    },
  },
  de: {
    title: { name: 'Alien-Shooter', description: 'Zerschieße den herabsteigenden Schwarm, bevor er dein Schiff erreicht.' },
    audio: { mute: 'Ton aus', unmute: 'Ton an' },
    game: {
      score: 'Punkte', wave: 'Welle', lives: 'Leben', best: 'Rekord', newGame: 'Neues Spiel',
      instructions: 'Schieße die Alien-Formation ab, bevor sie auf dein Schiff herabsteigt. Sie schießt zurück — und wird schneller, je dünner sie wird. Drei Leben.',
      tapToStart: 'Tippen zum Starten',
      controlsDesktop: 'Bewegen: ← → oder Maus · Feuern: Leertaste oder halten für Dauerfeuer',
      controlsTouch: 'Ziehen zum Bewegen · halten für Dauerfeuer',
      gameOver: 'Spiel vorbei', finalScore: 'Endstand', newBest: 'Neuer Rekord!',
      playAgain: 'Nochmal spielen', submitScore: 'Punkte senden', submitting: 'Senden…',
      highScores: 'Bestenliste',
    },
  },
  es: {
    title: { name: 'Disparos alienígenas', description: 'Destruye el enjambre descendente antes de que llegue a tu nave.' },
    audio: { mute: 'Silenciar', unmute: 'Activar sonido' },
    game: {
      score: 'Puntos', wave: 'Oleada', lives: 'Vidas', best: 'Récord', newGame: 'Nueva partida',
      instructions: 'Derriba la formación alienígena antes de que descienda sobre tu nave. Devuelve el fuego — y se acelera al diezmarse. Tres vidas.',
      tapToStart: 'Toca para empezar',
      controlsDesktop: 'Mover: ← → o ratón · Disparar: Espacio o mantén para fuego continuo',
      controlsTouch: 'Arrastra para moverte · mantén para fuego continuo',
      gameOver: 'Fin de la partida', finalScore: 'Puntuación final', newBest: '¡Nuevo récord personal!',
      playAgain: 'Jugar otra vez', submitScore: 'Enviar puntuación', submitting: 'Enviando…',
      highScores: 'Mejores puntuaciones',
    },
  },
  fr: {
    title: { name: 'Tir alien', description: 'Détruisez l’essaim qui descend avant qu’il n’atteigne votre vaisseau.' },
    audio: { mute: 'Couper le son', unmute: 'Activer le son' },
    game: {
      score: 'Score', wave: 'Vague', lives: 'Vies', best: 'Record', newGame: 'Nouvelle partie',
      instructions: 'Abattez la formation alien avant qu’elle ne descende sur votre vaisseau. Elle riposte — et accélère à mesure qu’elle s’éclaircit. Trois vies.',
      tapToStart: 'Touchez pour commencer',
      controlsDesktop: 'Déplacer : ← → ou souris · Tirer : Espace ou maintenir pour tir continu',
      controlsTouch: 'Glissez pour bouger · maintenez pour tir continu',
      gameOver: 'Partie terminée', finalScore: 'Score final', newBest: 'Nouveau record personnel !',
      playAgain: 'Rejouer', submitScore: 'Envoyer le score', submitting: 'Envoi…',
      highScores: 'Meilleurs scores',
    },
  },
  nl: {
    title: { name: 'Alien Shooter', description: 'Schiet de dalende zwerm neer voordat hij je schip bereikt.' },
    audio: { mute: 'Geluid uit', unmute: 'Geluid aan' },
    game: {
      score: 'Score', wave: 'Golf', lives: 'Levens', best: 'Record', newGame: 'Nieuw spel',
      instructions: 'Schiet de alienformatie neer voordat ze op je schip dalen. Ze vuren terug — en worden sneller naarmate ze uitdunnen. Drie levens.',
      tapToStart: 'Tik om te starten',
      controlsDesktop: 'Bewegen: ← → of muis · Vuren: Spatie of inhouden voor automatisch vuur',
      controlsTouch: 'Sleep om te bewegen · houden voor automatisch vuur',
      gameOver: 'Spel voorbij', finalScore: 'Eindscore', newBest: 'Nieuw persoonlijk record!',
      playAgain: 'Opnieuw spelen', submitScore: 'Score versturen', submitting: 'Versturen…',
      highScores: 'Highscores',
    },
  },
}

const gameBlock = (g) => {
  const entries = Object.entries(g)
    .map(([k, v]) => `      ${JSON.stringify(k)}: ${JSON.stringify(v)}`)
    .join(',\n')
  return `    "aliens": {\n${entries}\n    },\n`
}

for (const [lang, k] of Object.entries(T)) {
  const file = join(dir, `${lang}.json`)
  let src = readFileSync(file, 'utf8')
  if (src.includes('"aliens"')) { console.log(`${lang}: already has aliens keys`); continue }

  // 1) title entry — after the "aim" title line inside games.titles
  const aimIdx = src.indexOf('"aim": {')
  if (aimIdx === -1) { console.log(`${lang}: no aim title anchor`); continue }
  const lineEnd = src.indexOf('\n', aimIdx)
  src =
    src.slice(0, lineEnd) +
    `,\n      "alien-shooter": ${JSON.stringify(k.title)}` +
    src.slice(lineEnd)

  // 2) games.audio + games.aliens blocks — before "titles"
  const tIdx = src.indexOf('"titles":')
  if (tIdx === -1) { console.log(`${lang}: no titles anchor`); continue }
  const blocks =
    `    "audio": {\n      "mute": ${JSON.stringify(k.audio.mute)},\n      "unmute": ${JSON.stringify(k.audio.unmute)}\n    },\n` +
    gameBlock(k.game)
  src = src.slice(0, tIdx) + blocks + src.slice(tIdx)

  JSON.parse(src) // validate
  writeFileSync(file, src)
  console.log(`${lang}: inserted`)
}
