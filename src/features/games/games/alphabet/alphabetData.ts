// Bulgarian Cyrillic alphabet (азбука) — the standard kids'-primer word for
// each letter, paired with an emoji stand-in until real illustrations land.
// Ь never starts a Bulgarian word (soft sign is medial-only) — primers teach
// it inside "бульон", which is why its word starts with б.
//
// Each letter also carries one hand-authored sentence built on the pattern
// "The X is <adjective>" — deliberately reusing verb-table forms (е/са) so
// the topics reinforce each other. Glosses are authored per-locale (NOT
// machine-translated); like the verb tables they go through tester review.
export interface AlphabetLetter {
  upper: string
  lower: string
  word: string
  emoji: string
  sentence: string
  sentenceGloss: Record<string, string> // UI-lang → meaning; falls back to en
}

const g = (en: string, nl: string, de: string, es: string, fr: string): Record<string, string> =>
  ({ en, 'en-us': en, nl, de, es, fr })

export const BG_ALPHABET: AlphabetLetter[] = [
  { upper: 'А', lower: 'а', word: 'автобус', emoji: '🚌',
    sentence: 'Автобусът е жълт.',
    sentenceGloss: g('The bus is yellow.', 'De bus is geel.', 'Der Bus ist gelb.', 'El autobús es amarillo.', 'Le bus est jaune.') },
  { upper: 'Б', lower: 'б', word: 'банан', emoji: '🍌',
    sentence: 'Бананът е жълт.',
    sentenceGloss: g('The banana is yellow.', 'De banaan is geel.', 'Die Banane ist gelb.', 'El plátano es amarillo.', 'La banane est jaune.') },
  { upper: 'В', lower: 'в', word: 'влак', emoji: '🚂',
    sentence: 'Влакът е бърз.',
    sentenceGloss: g('The train is fast.', 'De trein is snel.', 'Der Zug ist schnell.', 'El tren es rápido.', 'Le train est rapide.') },
  { upper: 'Г', lower: 'г', word: 'гъба', emoji: '🍄',
    sentence: 'Гъбата е малка.',
    sentenceGloss: g('The mushroom is small.', 'De paddenstoel is klein.', 'Der Pilz ist klein.', 'La seta es pequeña.', 'Le champignon est petit.') },
  { upper: 'Д', lower: 'д', word: 'дърво', emoji: '🌳',
    sentence: 'Дървото е голямо.',
    sentenceGloss: g('The tree is big.', 'De boom is groot.', 'Der Baum ist groß.', 'El árbol es grande.', "L'arbre est grand.") },
  { upper: 'Е', lower: 'е', word: 'елен', emoji: '🦌',
    sentence: 'Еленът е бърз.',
    sentenceGloss: g('The deer is fast.', 'Het hert is snel.', 'Der Hirsch ist schnell.', 'El ciervo es rápido.', 'Le cerf est rapide.') },
  { upper: 'Ж', lower: 'ж', word: 'жаба', emoji: '🐸',
    sentence: 'Жабата е зелена.',
    sentenceGloss: g('The frog is green.', 'De kikker is groen.', 'Der Frosch ist grün.', 'La rana es verde.', 'La grenouille est verte.') },
  { upper: 'З', lower: 'з', word: 'заек', emoji: '🐰',
    sentence: 'Заекът е бял.',
    sentenceGloss: g('The rabbit is white.', 'Het konijn is wit.', 'Das Kaninchen ist weiß.', 'El conejo es blanco.', 'Le lapin est blanc.') },
  { upper: 'И', lower: 'и', word: 'игла', emoji: '🪡',
    sentence: 'Иглата е малка.',
    sentenceGloss: g('The needle is small.', 'De naald is klein.', 'Die Nadel ist klein.', 'La aguja es pequeña.', "L'aiguille est petite.") },
  { upper: 'Й', lower: 'й', word: 'йогурт', emoji: '🥛',
    sentence: 'Йогуртът е вкусен.',
    sentenceGloss: g('The yoghurt is tasty.', 'De yoghurt is lekker.', 'Der Joghurt ist lecker.', 'El yogur está rico.', 'Le yaourt est bon.') },
  { upper: 'К', lower: 'к', word: 'къща', emoji: '🏠',
    sentence: 'Къщата е голяма.',
    sentenceGloss: g('The house is big.', 'Het huis is groot.', 'Das Haus ist groß.', 'La casa es grande.', 'La maison est grande.') },
  { upper: 'Л', lower: 'л', word: 'лъв', emoji: '🦁',
    sentence: 'Лъвът е голям.',
    sentenceGloss: g('The lion is big.', 'De leeuw is groot.', 'Der Löwe ist groß.', 'El león es grande.', 'Le lion est grand.') },
  { upper: 'М', lower: 'м', word: 'мечка', emoji: '🐻',
    sentence: 'Мечката е кафява.',
    sentenceGloss: g('The bear is brown.', 'De beer is bruin.', 'Der Bär ist braun.', 'El oso es marrón.', "L'ours est brun.") },
  { upper: 'Н', lower: 'н', word: 'нос', emoji: '👃',
    sentence: 'Носът е малък.',
    sentenceGloss: g('The nose is small.', 'De neus is klein.', 'Die Nase ist klein.', 'La nariz es pequeña.', 'Le nez est petit.') },
  { upper: 'О', lower: 'о', word: 'очи', emoji: '👀',
    sentence: 'Очите са големи.',
    sentenceGloss: g('The eyes are big.', 'De ogen zijn groot.', 'Die Augen sind groß.', 'Los ojos son grandes.', 'Les yeux sont grands.') },
  { upper: 'П', lower: 'п', word: 'пеперуда', emoji: '🦋',
    sentence: 'Пеперудата е красива.',
    sentenceGloss: g('The butterfly is beautiful.', 'De vlinder is mooi.', 'Der Schmetterling ist schön.', 'La mariposa es bonita.', 'Le papillon est beau.') },
  { upper: 'Р', lower: 'р', word: 'риба', emoji: '🐟',
    sentence: 'Рибата е синя.',
    sentenceGloss: g('The fish is blue.', 'De vis is blauw.', 'Der Fisch ist blau.', 'El pez es azul.', 'Le poisson est bleu.') },
  { upper: 'С', lower: 'с', word: 'слънце', emoji: '☀️',
    sentence: 'Слънцето е горещо.',
    sentenceGloss: g('The sun is hot.', 'De zon is heet.', 'Die Sonne ist heiß.', 'El sol está caliente.', 'Le soleil est chaud.') },
  { upper: 'Т', lower: 'т', word: 'тигър', emoji: '🐯',
    sentence: 'Тигърът е бърз.',
    sentenceGloss: g('The tiger is fast.', 'De tijger is snel.', 'Der Tiger ist schnell.', 'El tigre es rápido.', 'Le tigre est rapide.') },
  { upper: 'У', lower: 'у', word: 'ухо', emoji: '👂',
    sentence: 'Ухото е малко.',
    sentenceGloss: g('The ear is small.', 'Het oor is klein.', 'Das Ohr ist klein.', 'La oreja es pequeña.', "L'oreille est petite.") },
  { upper: 'Ф', lower: 'ф', word: 'фламинго', emoji: '🦩',
    sentence: 'Фламингото е розово.',
    sentenceGloss: g('The flamingo is pink.', 'De flamingo is roze.', 'Der Flamingo ist rosa.', 'El flamenco es rosa.', 'Le flamant est rose.') },
  { upper: 'Х', lower: 'х', word: 'хляб', emoji: '🍞',
    sentence: 'Хлябът е топъл.',
    sentenceGloss: g('The bread is warm.', 'Het brood is warm.', 'Das Brot ist warm.', 'El pan está caliente.', 'Le pain est chaud.') },
  { upper: 'Ц', lower: 'ц', word: 'цвете', emoji: '🌸',
    sentence: 'Цветето е красиво.',
    sentenceGloss: g('The flower is beautiful.', 'De bloem is mooi.', 'Die Blume ist schön.', 'La flor es bonita.', 'La fleur est belle.') },
  { upper: 'Ч', lower: 'ч', word: 'чайка', emoji: '🐦',
    sentence: 'Чайката е бяла.',
    sentenceGloss: g('The seagull is white.', 'De meeuw is wit.', 'Die Möwe ist weiß.', 'La gaviota es blanca.', 'La mouette est blanche.') },
  { upper: 'Ш', lower: 'ш', word: 'шапка', emoji: '👒',
    sentence: 'Шапката е синя.',
    sentenceGloss: g('The hat is blue.', 'De hoed is blauw.', 'Der Hut ist blau.', 'El sombrero es azul.', 'Le chapeau est bleu.') },
  { upper: 'Щ', lower: 'щ', word: 'щур', emoji: '🪲',
    sentence: 'Щурът е малък.',
    sentenceGloss: g('The starling is small.', 'De spreeuw is klein.', 'Der Star ist klein.', 'El estornino es pequeño.', "L'étourneau est petit.") },
  { upper: 'Ъ', lower: 'ъ', word: 'ъгъл', emoji: '📐',
    sentence: 'Това е ъгъл.',
    sentenceGloss: g('This is an angle.', 'Dit is een hoek.', 'Das ist ein Winkel.', 'Esto es un ángulo.', "C'est un angle.") },
  { upper: 'Ь', lower: 'ь', word: 'бульон', emoji: '🍲',
    sentence: 'Бульонът е горещ.',
    sentenceGloss: g('The broth is hot.', 'De bouillon is heet.', 'Die Brühe ist heiß.', 'El caldo está caliente.', 'Le bouillon est chaud.') },
  { upper: 'Ю', lower: 'ю', word: 'юмрук', emoji: '✊',
    sentence: 'Юмрукът е силен.',
    sentenceGloss: g('The fist is strong.', 'De vuist is sterk.', 'Die Faust ist stark.', 'El puño es fuerte.', 'Le poing est fort.') },
  { upper: 'Я', lower: 'я', word: 'ябълка', emoji: '🍎',
    sentence: 'Ябълката е червена.',
    sentenceGloss: g('The apple is red.', 'De appel is rood.', 'Der Apfel ist rot.', 'La manzana es roja.', 'La pomme est rouge.') },
]
