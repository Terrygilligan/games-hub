// Adds alphabet + learn-section keys to all 7 locale dicts, preserving each
// file's native formatting (compact titles one-liners; expanded games blocks).
// Replaces add-alphabet-keys.mjs which rewrote whole files with JSON.stringify.
// Run: node scripts/add-learn-keys.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const locales = ['en', 'en-us', 'bg', 'de', 'es', 'fr', 'nl'];

const T = {
  'en': {
    title: { name: 'Bulgarian Alphabet', description: 'Tap each Cyrillic letter to see and hear its primer word.' },
    hint: 'Tap a letter to see and hear its word.',
    markLearned: 'I know this letter',
    learnedCount: '{done} of {total} learned',
    sectionTitle: 'Learn Bulgarian',
    locked: 'Locked',
    learnMore: 'Learn {n} more to unlock',
    smallWords: 'Small Words',
    smallWordsDesc: 'Pronouns, prepositions and conjunctions — the glue words.',
    phrases: 'Phrases',
    phrasesDesc: 'Everyday survival phrases, theme by theme.',
    verbs: 'Verbs',
    verbsDesc: 'Conjugation tables for the most-used verbs.',
    comingSoon: 'Coming soon',
    pronouns: 'Pronouns',
    prepositions: 'Prepositions',
    conjunctions: 'Conjunctions',
    tapToHear: 'Tap a row to hear it.',
    greetings: 'Greetings',
    essentials: 'Essentials',
    food: 'Food & drink',
    directions: 'Getting around',
    shopping: 'Shopping',
    emergency: 'Emergency',
    tapToReveal: 'Tap a phrase to reveal it — tap again to hide.',
    verbsHint: 'Tap a verb to open its present-tense table — tap a row to hear it.',
    storageTitle: 'Keep your progress on this device?',
    storageBody: "Games Hub remembers learned words, game progress and your language — saved only on this laptop or phone. Nothing is sent to us or stored on our servers, so it's private and safe to say yes. If you don't allow it, nothing is kept: every visit starts fresh and leaving a game loses your place.",
    storageAllow: 'Save on this device',
    storageDeny: 'Continue without saving',
    storageNote: "If you continue without saving, we can't remember that choice — we'll ask again next visit.",
    takeQuiz: 'Take the quiz',
    passedBadge: 'Passed',
    passQuiz: 'Pass the {topic} quiz to unlock',
    questionOf: 'Question {n} of {total}',
    whichMeaning: 'What does this mean?',
    whichLetter: 'Which letter does this word start with?',
    conjugateWith: 'Conjugate {verb} with {person}',
    quizPassed: 'Passed!',
    quizFailed: 'Not yet — keep going',
    quizPassNext: 'Unlocked: {topic}!',
    quizPassDone: 'All topics complete — well done!',
    quizFail: 'Almost — review and try again.',
    tryAgain: 'Try again',
    retest: 'Retest',
    quizContinue: 'Continue',
    closeQuiz: 'Close',
  },
  'en-us': {
    title: { name: 'Bulgarian Alphabet', description: 'Tap each Cyrillic letter to hear its word.' },
    hint: 'Tap a letter to see and hear its word.',
    markLearned: 'I know this letter',
    learnedCount: '{done} of {total} learned',
    sectionTitle: 'Learn Bulgarian',
    locked: 'Locked',
    learnMore: 'Learn {n} more to unlock',
    smallWords: 'Small Words',
    smallWordsDesc: 'Pronouns, prepositions and conjunctions — the glue words.',
    phrases: 'Phrases',
    phrasesDesc: 'Everyday survival phrases, theme by theme.',
    verbs: 'Verbs',
    verbsDesc: 'Conjugation tables for the most-used verbs.',
    comingSoon: 'Coming soon',
    pronouns: 'Pronouns',
    prepositions: 'Prepositions',
    conjunctions: 'Conjunctions',
    tapToHear: 'Tap a row to hear it.',
    greetings: 'Greetings',
    essentials: 'Essentials',
    food: 'Food & drink',
    directions: 'Getting around',
    shopping: 'Shopping',
    emergency: 'Emergency',
    tapToReveal: 'Tap a phrase to reveal it — tap again to hide.',
    verbsHint: 'Tap a verb to open its present-tense table — tap a row to hear it.',
    storageTitle: 'Keep your progress on this device?',
    storageBody: "Games Hub remembers learned words, game progress and your language — saved only on this laptop or phone. Nothing is sent to us or stored on our servers, so it's private and safe to say yes. If you don't allow it, nothing is kept: every visit starts fresh and leaving a game loses your place.",
    storageAllow: 'Save on this device',
    storageDeny: 'Continue without saving',
    storageNote: "If you continue without saving, we can't remember that choice — we'll ask again next visit.",
    takeQuiz: 'Take the quiz',
    passedBadge: 'Passed',
    passQuiz: 'Pass the {topic} quiz to unlock',
    questionOf: 'Question {n} of {total}',
    whichMeaning: 'What does this mean?',
    whichLetter: 'Which letter does this word start with?',
    conjugateWith: 'Conjugate {verb} with {person}',
    quizPassed: 'Passed!',
    quizFailed: 'Not yet — keep going',
    quizPassNext: 'Unlocked: {topic}!',
    quizPassDone: 'All topics complete — well done!',
    quizFail: 'Almost — review and try again.',
    tryAgain: 'Try again',
    retest: 'Retest',
    quizContinue: 'Continue',
    closeQuiz: 'Close',
  },
  'bg': {
    title: { name: 'Българска азбука', description: 'Докосни всяка кирилска буква, за да чуеш думата ѝ.' },
    hint: 'Докосни буква, за да видиш и чуеш думата ѝ.',
    markLearned: 'Знам тази буква',
    learnedCount: '{done} от {total} научени',
    sectionTitle: 'Учи български',
    locked: 'Заключено',
    learnMore: 'Научи още {n}, за да отключиш',
    smallWords: 'Малки думи',
    smallWordsDesc: 'Местоимения, предлози и съюзи — свързващите думи.',
    phrases: 'Фрази',
    phrasesDesc: 'Ежедневни фрази за оцеляване, тема по тема.',
    verbs: 'Глаголи',
    verbsDesc: 'Списания на най-употребяваните глаголи.',
    comingSoon: 'Очаквайте скоро',
    pronouns: 'Местоимения',
    prepositions: 'Предлози',
    conjunctions: 'Съюзи',
    tapToHear: 'Докосни ред, за да го чуеш.',
    greetings: 'Поздрави',
    essentials: 'Основни',
    food: 'Храна и напитки',
    directions: 'Ориентиране',
    shopping: 'Пазаруване',
    emergency: 'Спешни случаи',
    tapToReveal: 'Докосни фраза, за да я откриеш — пак, за да я скриеш.',
    verbsHint: 'Докосни глагол, за да видиш спрежението му — докосни ред, за да го чуеш.',
    storageTitle: 'Запазване на напредъка на това устройство?',
    storageBody: 'Games Hub пази научените думи, прогреса в игрите и избрания език — само на този лаптоп или телефон. Нищо не се изпраща до нас и не се съхранява на нашите сървъри, така че е лично и безопасно да се съгласите. Ако не разрешите, нищо не се пази: всяко посещение започва отначало и излизането от игра губи мястото ви.',
    storageAllow: 'Запазвай на това устройство',
    storageDeny: 'Продължи без запазване',
    storageNote: 'Ако продължите без запазване, не можем да запомним избора ви — ще попитаме отново при следващото посещение.',
    takeQuiz: 'Пробвай теста',
    passedBadge: 'Преминато',
    passQuiz: 'Мини теста „{topic}“, за да отключиш',
    questionOf: 'Въпрос {n} от {total}',
    whichMeaning: 'Какво означава това?',
    whichLetter: 'С коя буква започва тази дума?',
    conjugateWith: 'Спрегни {verb} с {person}',
    quizPassed: 'Преминато!',
    quizFailed: 'Още не — продължавай',
    quizPassNext: 'Отключено: {topic}!',
    quizPassDone: 'Всички теми завършени — браво!',
    quizFail: 'Почти — прегледай и опитай пак.',
    tryAgain: 'Опитай пак',
    retest: 'Пак на тест',
    quizContinue: 'Продължи',
    closeQuiz: 'Затвори',
  },
  'de': {
    title: { name: 'Bulgarisches Alphabet', description: 'Tippe auf einen kyrillischen Buchstaben, um das Wort zu hören.' },
    hint: 'Tippe auf einen Buchstaben, um sein Wort zu sehen und zu hören.',
    markLearned: 'Ich kenne diesen Buchstaben',
    learnedCount: '{done} von {total} gelernt',
    sectionTitle: 'Bulgarisch lernen',
    locked: 'Gesperrt',
    learnMore: 'Noch {n} lernen zum Freischalten',
    smallWords: 'Kleine Wörter',
    smallWordsDesc: 'Pronomen, Präpositionen und Konjunktionen — die Bindewörter.',
    phrases: 'Redewendungen',
    phrasesDesc: 'Alltags-Survival-Sätze, Thema für Thema.',
    verbs: 'Verben',
    verbsDesc: 'Konjugationstabellen der meistgenutzten Verben.',
    comingSoon: 'Demnächst',
    pronouns: 'Pronomen',
    prepositions: 'Präpositionen',
    conjunctions: 'Konjunktionen',
    tapToHear: 'Tippe auf eine Zeile, um sie zu hören.',
    greetings: 'Begrüßungen',
    essentials: 'Grundlagen',
    food: 'Essen & Trinken',
    directions: 'Unterwegs',
    shopping: 'Einkaufen',
    emergency: 'Notfall',
    tapToReveal: 'Tippe auf einen Satz, um die Übersetzung zu sehen.',
    verbsHint: 'Tippe auf ein Verb für die Präsenstabelle — Zeile tippen zum Anhören.',
    storageTitle: 'Fortschritt auf diesem Gerät speichern?',
    storageBody: 'Games Hub merkt sich gelernte Wörter, Spielfortschritt und deine Sprachwahl — nur auf diesem Laptop oder Handy. Nichts wird an uns gesendet oder auf unseren Servern gespeichert — es ist privat und sicher, ja zu sagen. Wenn du es nicht erlaubst, wird nichts behalten: Jeder Besuch beginnt neu und das Verlassen eines Spiels verliert deinen Platz.',
    storageAllow: 'Auf diesem Gerät speichern',
    storageDeny: 'Ohne Speichern fortfahren',
    storageNote: 'Ohne Speichern können wir uns deine Wahl nicht merken — wir fragen beim nächsten Besuch wieder.',
    takeQuiz: 'Quiz starten',
    passedBadge: 'Bestanden',
    passQuiz: 'Bestehe das „{topic}“-Quiz zum Freischalten',
    questionOf: 'Frage {n} von {total}',
    whichMeaning: 'Was bedeutet das?',
    whichLetter: 'Mit welchem Buchstaben beginnt dieses Wort?',
    conjugateWith: 'Konjugiere {verb} mit {person}',
    quizPassed: 'Bestanden!',
    quizFailed: 'Noch nicht — weiterüben',
    quizPassNext: 'Freigeschaltet: {topic}!',
    quizPassDone: 'Alle Themen geschafft — gut gemacht!',
    quizFail: 'Fast — wiederholen und nochmal versuchen.',
    tryAgain: 'Nochmal versuchen',
    retest: 'Erneut testen',
    quizContinue: 'Weiter',
    closeQuiz: 'Schließen',
  },
  'es': {
    title: { name: 'Alfabeto búlgaro', description: 'Toca cada letra cirílica para escuchar su palabra.' },
    hint: 'Toca una letra para ver y escuchar su palabra.',
    markLearned: 'Conozco esta letra',
    learnedCount: '{done} de {total} aprendidas',
    sectionTitle: 'Aprender búlgaro',
    locked: 'Bloqueado',
    learnMore: 'Aprende {n} más para desbloquear',
    smallWords: 'Palabras pequeñas',
    smallWordsDesc: 'Pronombres, preposiciones y conjunciones — las palabras de unión.',
    phrases: 'Frases',
    phrasesDesc: 'Frases cotidianas de supervivencia, tema a tema.',
    verbs: 'Verbos',
    verbsDesc: 'Tablas de conjugación de los verbos más usados.',
    comingSoon: 'Próximamente',
    pronouns: 'Pronombres',
    prepositions: 'Preposiciones',
    conjunctions: 'Conjunciones',
    tapToHear: 'Toca una fila para escucharla.',
    greetings: 'Saludos',
    essentials: 'Esenciales',
    food: 'Comida y bebida',
    directions: 'Cómo moverse',
    shopping: 'Compras',
    emergency: 'Emergencias',
    tapToReveal: 'Toca una frase para ver la traducción.',
    verbsHint: 'Toca un verbo para ver su tabla de presente — toca una fila para escucharla.',
    storageTitle: '¿Guardar tu progreso en este dispositivo?',
    storageBody: 'Games Hub recuerda palabras aprendidas, el progreso de los juegos y tu idioma — solo en este portátil o móvil. Nada se envía ni se guarda en nuestros servidores, así que es privado y seguro aceptar. Si no lo permites, nada se conserva: cada visita empieza de cero y salir de un juego pierde tu posición.',
    storageAllow: 'Guardar en este dispositivo',
    storageDeny: 'Continuar sin guardar',
    storageNote: 'Si continúas sin guardar, no podemos recordar tu elección — volveremos a preguntar en la próxima visita.',
    takeQuiz: 'Hacer el quiz',
    passedBadge: 'Superado',
    passQuiz: 'Supera el quiz de {topic} para desbloquear',
    questionOf: 'Pregunta {n} de {total}',
    whichMeaning: '¿Qué significa esto?',
    whichLetter: '¿Con qué letra empieza esta palabra?',
    conjugateWith: 'Conjuga {verb} con {person}',
    quizPassed: '¡Superado!',
    quizFailed: 'Aún no — sigue así',
    quizPassNext: 'Desbloqueado: ¡{topic}!',
    quizPassDone: 'Todos los temas completos — ¡bien hecho!',
    quizFail: 'Casi — repasa e inténtalo de nuevo.',
    tryAgain: 'Intentar de nuevo',
    retest: 'Repetir el quiz',
    quizContinue: 'Continuar',
    closeQuiz: 'Cerrar',
  },
  'fr': {
    title: { name: 'Alphabet bulgare', description: 'Touchez chaque lettre cyrillique pour entendre son mot.' },
    hint: 'Touchez une lettre pour voir et entendre son mot.',
    markLearned: 'Je connais cette lettre',
    learnedCount: '{done} sur {total} apprises',
    sectionTitle: 'Apprendre le bulgare',
    locked: 'Verrouillé',
    learnMore: 'Apprenez-en {n} de plus pour débloquer',
    smallWords: 'Petits mots',
    smallWordsDesc: 'Pronoms, prépositions et conjonctions — les mots de liaison.',
    phrases: 'Phrases',
    phrasesDesc: 'Phrases de survie du quotidien, thème par thème.',
    verbs: 'Verbes',
    verbsDesc: 'Tableaux de conjugaison des verbes les plus utilisés.',
    comingSoon: 'Bientôt disponible',
    pronouns: 'Pronoms',
    prepositions: 'Prépositions',
    conjunctions: 'Conjonctions',
    tapToHear: 'Touchez une ligne pour l\'entendre.',
    greetings: 'Salutations',
    essentials: 'Essentiel',
    food: 'Cuisine et boissons',
    directions: 'Se déplacer',
    shopping: 'Achats',
    emergency: 'Urgences',
    tapToReveal: 'Touchez une phrase pour voir la traduction.',
    verbsHint: 'Touchez un verbe pour voir sa conjugaison au présent — touchez une ligne pour l\'entendre.',
    storageTitle: 'Conserver votre progression sur cet appareil ?',
    storageBody: "Games Hub retient les mots appris, la progression des jeux et votre langue — uniquement sur cet ordinateur ou téléphone. Rien n'est envoyé ni stocké sur nos serveurs : il est donc privé et sûr d'accepter. Si vous refusez, rien n'est conservé : chaque visite repart de zéro et quitter un jeu perd votre place.",
    storageAllow: 'Enregistrer sur cet appareil',
    storageDeny: 'Continuer sans enregistrer',
    storageNote: 'Sans enregistrement, nous ne pouvons pas mémoriser votre choix — nous redemanderons à la prochaine visite.',
    takeQuiz: 'Passer le quiz',
    passedBadge: 'Réussi',
    passQuiz: 'Réussissez le quiz « {topic} » pour débloquer',
    questionOf: 'Question {n} sur {total}',
    whichMeaning: 'Que signifie ceci ?',
    whichLetter: 'Par quelle lettre ce mot commence-t-il ?',
    conjugateWith: 'Conjuguez {verb} avec {person}',
    quizPassed: 'Réussi !',
    quizFailed: 'Pas encore — continuez',
    quizPassNext: 'Débloqué : {topic} !',
    quizPassDone: 'Tous les sujets terminés — bravo !',
    quizFail: 'Presque — révisez et réessayez.',
    tryAgain: 'Réessayer',
    retest: 'Repasser le quiz',
    quizContinue: 'Continuer',
    closeQuiz: 'Fermer',
  },
  'nl': {
    title: { name: 'Bulgaars alfabet', description: 'Tik op een cyrillische letter om het woord te horen.' },
    hint: 'Tik op een letter om het woord te zien en te horen.',
    markLearned: 'Ik ken deze letter',
    learnedCount: '{done} van {total} geleerd',
    sectionTitle: 'Leer Bulgaars',
    locked: 'Vergrendeld',
    learnMore: 'Nog {n} leren om te ontgrendelen',
    smallWords: 'Kleine woorden',
    smallWordsDesc: 'Voornaamwoorden, voorzetsels en voegwoorden — de lijmwoorden.',
    phrases: 'Zinnen',
    phrasesDesc: 'Alledaagse overlevingszinnen, thema voor thema.',
    verbs: 'Werkwoorden',
    verbsDesc: 'Vervoegingstabellen van de meest gebruikte werkwoorden.',
    comingSoon: 'Binnenkort',
    pronouns: 'Voornaamwoorden',
    prepositions: 'Voorzetsels',
    conjunctions: 'Voegwoorden',
    tapToHear: 'Tik op een rij om hem te horen.',
    greetings: 'Begroetingen',
    essentials: 'Basisdingen',
    food: 'Eten & drinken',
    directions: 'Onderweg',
    shopping: 'Winkelen',
    emergency: 'Noodgeval',
    tapToReveal: 'Tik op een zin om de vertaling te zien.',
    verbsHint: 'Tik op een werkwoord voor de vervoegingstabel — tik op een rij om hem te horen.',
    storageTitle: 'Voortgang op dit apparaat bewaren?',
    storageBody: 'Games Hub onthoudt geleerde woorden, spelvoortgang en je taalkeuze — alleen op deze laptop of telefoon. Er wordt niets naar ons verstuurd of op onze servers opgeslagen, dus het is privé en veilig om ja te zeggen. Sta je het niet toe, dan wordt niets bewaard: elk bezoek begint opnieuw en een spel verlaten verliest je plek.',
    storageAllow: 'Bewaar op dit apparaat',
    storageDeny: 'Doorgaan zonder opslaan',
    storageNote: 'Zonder opslaan kunnen we je keuze niet onthouden — we vragen het bij je volgende bezoek opnieuw.',
    takeQuiz: 'Doe de quiz',
    passedBadge: 'Gehaald',
    passQuiz: 'Haal de {topic}-quiz om te ontgrendelen',
    questionOf: 'Vraag {n} van {total}',
    whichMeaning: 'Wat betekent dit?',
    whichLetter: 'Met welke letter begint dit woord?',
    conjugateWith: 'Vervoeg {verb} met {person}',
    quizPassed: 'Gehaald!',
    quizFailed: 'Nog niet — doorgaan',
    quizPassNext: 'Ontgrendeld: {topic}!',
    quizPassDone: 'Alle onderwerpen voltooid — goed gedaan!',
    quizFail: 'Bijna — oefen en probeer opnieuw.',
    tryAgain: 'Opnieuw proberen',
    retest: 'Quiz opnieuw doen',
    quizContinue: 'Verder',
    closeQuiz: 'Sluiten',
  },
};

const esc = (s) => JSON.stringify(s);

for (const loc of locales) {
  const p = path.join(root, 'src/i18n/locales', `${loc}.json`);
  let txt = fs.readFileSync(p, 'utf8');
  const v = T[loc];

  // 1) titles: append compact one-liner after the last titles entry
  //    (alien-shooter line has no trailing comma)
  const titleLine = `      "alphabet": { "name": ${esc(v.title.name)}, "description": ${esc(v.title.description)} }`;
  if (!txt.includes('"alphabet"')) {
    const m = txt.match(/^( {6}"alien-shooter": \{[^\n]*\})\n( {4}\},)/m);
    if (!m) throw new Error(`${loc}: titles tail not found`);
    txt = txt.replace(m[0], `${m[1]},\n${titleLine}\n${m[2]}`);
  }

  // 2) games.alphabet block — insert right after the games.learn block
  if (!txt.includes('"markLearned"')) {
    const m2 = txt.match(/^( {4}"learn": \{\n(?: {6}.*\n)+? {4}\},\n)( {4}"memory": \{)/m);
    if (!m2) throw new Error(`${loc}: learn block not found`);
    const block =
      `    "alphabet": {\n` +
      `      "hint": ${esc(v.hint)},\n` +
      `      "markLearned": ${esc(v.markLearned)},\n` +
      `      "learnedCount": ${esc(v.learnedCount)}\n` +
      `    },\n`;
    txt = txt.replace(m2[0], m2[1] + block + m2[2]);
  }

  // 3) extend games.learn with gate + section keys (insert before closing of learn block)
  if (!txt.includes('"learnMore"')) {
    const m3 = txt.match(/( {4}"learn": \{\n(?: {6}.*\n)*?)( {4}\},\n)/m);
    if (!m3) throw new Error(`${loc}: learn block close not found`);
    const add =
      `      "sectionTitle": ${esc(v.sectionTitle)},\n` +
      `      "locked": ${esc(v.locked)},\n` +
      `      "learnMore": ${esc(v.learnMore)},\n` +
      `      "smallWords": ${esc(v.smallWords)},\n` +
      `      "smallWordsDesc": ${esc(v.smallWordsDesc)},\n` +
      `      "phrases": ${esc(v.phrases)},\n` +
      `      "phrasesDesc": ${esc(v.phrasesDesc)},\n` +
      `      "verbs": ${esc(v.verbs)},\n` +
      `      "verbsDesc": ${esc(v.verbsDesc)},\n` +
      `      "comingSoon": ${esc(v.comingSoon)}\n`;
    // append comma to the last existing learn entry before adding ours
    const head = m3[1].replace(/([^,\n])\n$/, '$1,\n');
    txt = txt.replace(m3[0], head + add + m3[2]);
  }

  // 4) group-title keys for the small-words page (inside the learn block)
  if (!txt.includes('"tapToHear"')) {
    const m4 = txt.match(/( {4}"learn": \{\n(?: {6}.*\n)*?)( {4}\},\n)/m);
    if (!m4) throw new Error(`${loc}: learn block close not found (step4)`);
    const add4 =
      `      "pronouns": ${esc(v.pronouns)},\n` +
      `      "prepositions": ${esc(v.prepositions)},\n` +
      `      "conjunctions": ${esc(v.conjunctions)},\n` +
      `      "tapToHear": ${esc(v.tapToHear)}\n`;
    const head4 = m4[1].replace(/([^,\n])\n$/, '$1,\n');
    txt = txt.replace(m4[0], head4 + add4 + m4[2]);
  }

  // 5) theme-title keys for the phrases page (inside the learn block)
  if (!txt.includes('"tapToReveal"')) {
    const m5 = txt.match(/( {4}"learn": \{\n(?: {6}.*\n)*?)( {4}\},\n)/m);
    if (!m5) throw new Error(`${loc}: learn block close not found (step5)`);
    const add5 =
      `      "greetings": ${esc(v.greetings)},\n` +
      `      "essentials": ${esc(v.essentials)},\n` +
      `      "food": ${esc(v.food)},\n` +
      `      "directions": ${esc(v.directions)},\n` +
      `      "shopping": ${esc(v.shopping)},\n` +
      `      "emergency": ${esc(v.emergency)},\n` +
      `      "tapToReveal": ${esc(v.tapToReveal)}\n`;
    const head5 = m5[1].replace(/([^,\n])\n$/, '$1,\n');
    txt = txt.replace(m5[0], head5 + add5 + m5[2]);
  }

  // 6) hint key for the verbs page (inside the learn block)
  if (!txt.includes('"verbsHint"')) {
    const m6 = txt.match(/( {4}"learn": \{\n(?: {6}.*\n)*?)( {4}\},\n)/m);
    if (!m6) throw new Error(`${loc}: learn block close not found (step6)`);
    const add6 = `      "verbsHint": ${esc(v.verbsHint)}\n`;
    const head6 = m6[1].replace(/([^,\n])\n$/, '$1,\n');
    txt = txt.replace(m6[0], head6 + add6 + m6[2]);
  }

  // 7) games.storage block for the first-visit consent gate (after learn block)
  if (!txt.includes('"storageTitle"')) {
    const m7 = txt.match(/( {4}"learn": \{\n(?: {6}.*\n)*? {4}\},\n)/m);
    if (!m7) throw new Error(`${loc}: learn block not found (step7)`);
    const block7 =
      `    "storage": {\n` +
      `      "title": ${esc(v.storageTitle)},\n` +
      `      "body": ${esc(v.storageBody)},\n` +
      `      "allow": ${esc(v.storageAllow)},\n` +
      `      "deny": ${esc(v.storageDeny)},\n` +
      `      "note": ${esc(v.storageNote)}\n` +
      `    },\n`;
    txt = txt.replace(m7[0], m7[1] + block7);
  }

  // 8) quiz-gate keys for the Learn track (inside the learn block)
  if (!txt.includes('"takeQuiz"')) {
    const m8 = txt.match(/( {4}"learn": \{\n(?: {6}.*\n)*?)( {4}\},\n)/m);
    if (!m8) throw new Error(`${loc}: learn block close not found (step8)`);
    const add8 =
      `      "takeQuiz": ${esc(v.takeQuiz)},\n` +
      `      "passedBadge": ${esc(v.passedBadge)},\n` +
      `      "passQuiz": ${esc(v.passQuiz)},\n` +
      `      "questionOf": ${esc(v.questionOf)},\n` +
      `      "whichMeaning": ${esc(v.whichMeaning)},\n` +
      `      "whichLetter": ${esc(v.whichLetter)},\n` +
      `      "conjugateWith": ${esc(v.conjugateWith)},\n` +
      `      "quizPassed": ${esc(v.quizPassed)},\n` +
      `      "quizFailed": ${esc(v.quizFailed)},\n` +
      `      "quizPassNext": ${esc(v.quizPassNext)},\n` +
      `      "quizPassDone": ${esc(v.quizPassDone)},\n` +
      `      "quizFail": ${esc(v.quizFail)},\n` +
      `      "tryAgain": ${esc(v.tryAgain)},\n` +
      `      "retest": ${esc(v.retest)},\n` +
      `      "quizContinue": ${esc(v.quizContinue)},\n` +
      `      "closeQuiz": ${esc(v.closeQuiz)}\n`;
    const head8 = m8[1].replace(/([^,\n])\n$/, '$1,\n');
    txt = txt.replace(m8[0], head8 + add8 + m8[2]);
  }

  // sanity: still valid JSON
  JSON.parse(txt);
  fs.writeFileSync(p, txt);
  console.log(loc, 'ok');
}
