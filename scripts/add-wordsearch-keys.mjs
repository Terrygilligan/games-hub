// One-off: insert games.wordsearch.*, titles.word-search, and learn.practice*
// keys into all 7 locale files. String surgery preserves existing formatting —
// run once, verify with git diff.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dir = new URL('../src/i18n/locales/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')

const en = {
  name: 'Word Search',
  description:
    "Find the hidden words in the letter grid — or hunt your target language's words from clues in yours.",
  practiceBadge: 'Practice',
  practiceDesc: 'Relaxed vocabulary practice — find your learning words hidden in the grid.',
  ws: {
    classic: 'Classic 10×10',
    expert: 'Expert 12×12',
    instructions:
      'Drag across the grid to mark each hidden word — or tap its first and last letter.',
    found: 'Found {found}/{total}',
    time: 'Time',
    best: 'Best',
    newPuzzle: 'New puzzle',
    victory: 'Puzzle complete!',
    finalScore: 'Final score',
    newBest: 'New personal best!',
    playAgain: 'Play again',
    submitScore: 'Submit score',
    submitting: 'Submitting…',
    highScores: 'High scores',
    learnComingSoon: "Learning mode isn't available for this language yet — coming soon.",
  },
}

const per = {
  en,
  'en-us': en,
  bg: {
    name: 'Търсене на думи',
    description:
      'Намери скритите думи в буквената решетка — или търси думите на езика, който учиш, по подсказки на твоя език.',
    practiceBadge: 'Практика',
    practiceDesc: 'Спокойна практика на речника — намери думите, които учиш, скрити в решетката.',
    ws: {
      classic: 'Класика 10×10',
      expert: 'Експерт 12×12',
      instructions:
        'Влачи по решетката, за да отбележиш всяка скрита дума — или докосни първата и последната ѝ буква.',
      found: 'Намерени {found}/{total}',
      time: 'Време',
      best: 'Рекорд',
      newPuzzle: 'Нов пъзел',
      victory: 'Пъзелът е завършен!',
      finalScore: 'Краен резултат',
      newBest: 'Нов личен рекорд!',
      playAgain: 'Играй отново',
      submitScore: 'Изпрати резултат',
      submitting: 'Изпращане…',
      highScores: 'Класация',
      learnComingSoon: 'Режимът за учене още не е наличен на този език — очаквайте скоро.',
    },
  },
  de: {
    name: 'Wortsuche',
    description:
      'Finde die versteckten Wörter im Buchstabengitter — oder suche die Wörter deiner Lernsprache anhand von Hinweisen in deiner Sprache.',
    practiceBadge: 'Übung',
    practiceDesc: 'Entspannte Vokabelübung — finde deine Lernwörter im Gitter.',
    ws: {
      classic: 'Klassisch 10×10',
      expert: 'Experte 12×12',
      instructions:
        'Ziehe über das Gitter, um jedes versteckte Wort zu markieren — oder tippe den ersten und letzten Buchstaben an.',
      found: 'Gefunden {found}/{total}',
      time: 'Zeit',
      best: 'Rekord',
      newPuzzle: 'Neues Rätsel',
      victory: 'Rätsel gelöst!',
      finalScore: 'Endstand',
      newBest: 'Neuer persönlicher Rekord!',
      playAgain: 'Nochmal spielen',
      submitScore: 'Punktestand einreichen',
      submitting: 'Wird eingereicht…',
      highScores: 'Bestenliste',
      learnComingSoon: 'Der Lernmodus ist für diese Sprache noch nicht verfügbar — demnächst.',
    },
  },
  es: {
    name: 'Sopa de letras',
    description:
      'Encuentra las palabras ocultas en la cuadrícula de letras — o busca las palabras de tu idioma de aprendizaje a partir de pistas en el tuyo.',
    practiceBadge: 'Práctica',
    practiceDesc:
      'Práctica de vocabulario relajada: encuentra tus palabras de aprendizaje ocultas en la cuadrícula.',
    ws: {
      classic: 'Clásico 10×10',
      expert: 'Experto 12×12',
      instructions:
        'Arrastra por la cuadrícula para marcar cada palabra oculta, o toca su primera y última letra.',
      found: 'Encontradas {found}/{total}',
      time: 'Tiempo',
      best: 'Récord',
      newPuzzle: 'Nuevo puzle',
      victory: '¡Puzle completado!',
      finalScore: 'Puntuación final',
      newBest: '¡Nuevo récord personal!',
      playAgain: 'Jugar de nuevo',
      submitScore: 'Enviar puntuación',
      submitting: 'Enviando…',
      highScores: 'Clasificación',
      learnComingSoon: 'El modo de aprendizaje aún no está disponible para este idioma — próximamente.',
    },
  },
  fr: {
    name: 'Mots cachés',
    description:
      'Trouve les mots cachés dans la grille de lettres — ou repère les mots de ta langue cible grâce à des indices dans la tienne.',
    practiceBadge: 'Pratique',
    practiceDesc: 'Pratique de vocabulaire détendue — trouve tes mots d’apprentissage cachés dans la grille.',
    ws: {
      classic: 'Classique 10×10',
      expert: 'Expert 12×12',
      instructions:
        'Fais glisser sur la grille pour marquer chaque mot caché — ou touche sa première et sa dernière lettre.',
      found: 'Trouvés {found}/{total}',
      time: 'Temps',
      best: 'Record',
      newPuzzle: 'Nouvelle grille',
      victory: 'Grille terminée !',
      finalScore: 'Score final',
      newBest: 'Nouveau record personnel !',
      playAgain: 'Rejouer',
      submitScore: 'Envoyer le score',
      submitting: 'Envoi…',
      highScores: 'Classement',
      learnComingSoon:
        "Le mode apprentissage n'est pas encore disponible pour cette langue — bientôt disponible.",
    },
  },
  nl: {
    name: 'Woordzoeker',
    description:
      'Vind de verborgen woorden in het letterraster — of zoek de woorden van je leertaal aan de hand van hints in je eigen taal.',
    practiceBadge: 'Oefenen',
    practiceDesc: 'Ontspannen woordenoefening — vind je leerwoorden verborgen in het raster.',
    ws: {
      classic: 'Klassiek 10×10',
      expert: 'Expert 12×12',
      instructions:
        'Sleep over het raster om elk verborgen woord te markeren — of tik op de eerste en laatste letter.',
      found: 'Gevonden {found}/{total}',
      time: 'Tijd',
      best: 'Record',
      newPuzzle: 'Nieuwe puzzel',
      victory: 'Puzzel voltooid!',
      finalScore: 'Eindscore',
      newBest: 'Nieuw persoonlijk record!',
      playAgain: 'Opnieuw spelen',
      submitScore: 'Score indienen',
      submitting: 'Indienen…',
      highScores: 'Ranglijst',
      learnComingSoon: 'De leermodus is voor deze taal nog niet beschikbaar — binnenkort.',
    },
  },
}

for (const [lang, k] of Object.entries(per)) {
  const file = join(dir, `${lang}.json`)
  let src = readFileSync(file, 'utf8')
  if (src.includes('"wordsearch":')) {
    console.log(`${lang}: already patched`)
    continue
  }

  const learnAnchor = '"learn": {'
  const li = src.indexOf(learnAnchor)
  if (li === -1) {
    console.log(`${lang}: no learn anchor — skipped`)
    continue
  }
  src =
    src.slice(0, li + learnAnchor.length) +
    `\n      "practiceBadge": ${JSON.stringify(k.practiceBadge)},\n      "practiceDesc": ${JSON.stringify(k.practiceDesc)},` +
    src.slice(li + learnAnchor.length)

  const tAnchor = '"sudoku": { "name"'
  const ti = src.indexOf(tAnchor)
  if (ti === -1) {
    console.log(`${lang}: no sudoku title anchor — skipped`)
    continue
  }
  src =
    src.slice(0, ti) +
    `"word-search": { "name": ${JSON.stringify(k.name)}, "description": ${JSON.stringify(k.description)} },\n      ` +
    src.slice(ti)

  const dAnchor = '"dictionary": {'
  const di = src.indexOf(dAnchor)
  if (di === -1) {
    console.log(`${lang}: no dictionary anchor — skipped`)
    continue
  }
  const block =
    '    "wordsearch": {\n' +
    Object.entries(k.ws)
      .map(([key, val]) => `      "${key}": ${JSON.stringify(val)}`)
      .join(',\n') +
    '\n    },\n'
  src = src.slice(0, di) + block + src.slice(di)

  writeFileSync(file, src)
  console.log(`${lang}: inserted`)
}
