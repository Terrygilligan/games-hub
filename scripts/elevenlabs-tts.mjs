#!/usr/bin/env node
// Generates pre-rendered ElevenLabs audio for every Bulgarian string the
// Learn pages pass to speak(). Output: public/audio/bg/<sha1>.mp3 plus
// manifest.json ({ bgText -> filename }) which speech.ts lazy-loads at
// runtime — anything not in the manifest falls back to SpeechSynthesis.
//
// Why files, not a live API proxy: the corpus is static, ~270 clips render
// once inside the free credit tier, the API key never ships to the client,
// and audio keeps working offline on flaky connections.
//
//   node scripts/elevenlabs-tts.mjs --list           enumerate items + char count
//   node scripts/elevenlabs-tts.mjs --voices         list account voices (pick one)
//   node scripts/elevenlabs-tts.mjs --lang nl        render that lang's clips
//   node scripts/elevenlabs-tts.mjs --lang bg --corpus   render pairs.json corpus
//   node scripts/elevenlabs-tts.mjs --max-chars 400  stop after N chars (budget cap)
//
// Env (.env.local, gitignored):
//   ELEVENLABS_API_KEY=…            required for generation
//   ELEVENLABS_VOICE_ID=…           default voice (also used for bg)
//   ELEVENLABS_VOICE_ID_<LANG>=…    per-lang override (e.g. _NL, _DE)

import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const argVal = (flag) => {
  const i = process.argv.indexOf(flag)
  return i !== -1 ? process.argv[i + 1] : undefined
}
const LANG = argVal('--lang') || 'bg'
const MAX_CHARS = argVal('--max-chars') ? parseInt(argVal('--max-chars'), 10) : Infinity

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT_DIR = join(ROOT, 'public', 'audio', LANG)
const MANIFEST_PATH = join(OUT_DIR, 'manifest.json')
const OUTPUT_FORMAT = 'mp3_44100_64'
const PAUSE_MS = 300

// ── .env.local (no dotenv dep — same convention as the other scripts) ──
const env = { ...process.env }
if (existsSync(join(ROOT, '.env.local'))) {
  for (const line of readFileSync(join(ROOT, '.env.local'), 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)
    if (m && !(m[1] in env)) env[m[1]] = m[2].replace(/^["']|["']$/g, '')
  }
}

// eleven_multilingual_v2 renders Bulgarian reliably; override via env for
// newer models (e.g. ELEVENLABS_MODEL_ID=eleven_v3).
const MODEL_ID = env.ELEVENLABS_MODEL_ID || 'eleven_multilingual_v2'

const sha = (s) => createHash('sha1').update(s).digest('hex').slice(0, 12)

// ── Item enumeration ──
// Every string here must match, byte-for-byte, what the views pass to
// speak(text, 'bg') — the manifest is keyed on the exact text.

const collectBg = () => {
  const items = new Map() // text -> source label

  const add = (text, src) => {
    if (text && !items.has(text)) items.set(text, src)
  }

  // 1. Alphabet primer words + example sentences (alphabetData.ts)
  const alphabet = readFileSync(
    join(ROOT, 'src/features/games/games/alphabet/alphabetData.ts'), 'utf8')
  for (const m of alphabet.matchAll(/\b(?:word|sentence):\s*'([^']+)'/g)) add(m[1], 'alphabet')

  // 2. Small words + phrases (generated pair JSONs — the .bg value)
  const vocabDir = join(ROOT, 'src/i18n/vocab')
  for (const f of readdirSync(vocabDir)) {
    if (!/^(function-words|phrases)-.*\.json$/.test(f)) continue
    const { pairs } = JSON.parse(readFileSync(join(vocabDir, f), 'utf8'))
    for (const p of Object.values(pairs)) add(p.bg, f.replace(/\.json$/, ''))
  }

  // 3. Verbs: infinitive + the six spoken "person form" rows
  //    (VerbsView speaks `${person} ${form}` with 3pl 'той · тя · то' → 'той')
  const verbs = readFileSync(
    join(ROOT, 'src/features/games/learn/verbsData.ts'), 'utf8')
  const persons = ['аз', 'ти', 'той', 'ние', 'вие', 'те']
  for (const m of verbs.matchAll(/inf:\s*'([^']+)'/g)) add(m[1], 'verbs')
  for (const m of verbs.matchAll(
    /table\(\s*'([^']+)',\s*'([^']+)',\s*'([^']+)',\s*'([^']+)',\s*'([^']+)',\s*'([^']+)'\s*\)/g)) {
    m.slice(1, 7).forEach((form, i) => add(`${persons[i]} ${form}`, 'verbs'))
  }

  return items
}

// --corpus = the Memory/Lexicon learn-deck corpus (pairs.json values for the
// lang — what speak() receives in learn decks). Corpus order = JSON key order.
const collectPairs = (lang) => {
  const { pairs } = JSON.parse(
    readFileSync(join(ROOT, 'src/i18n/vocab/pairs.json'), 'utf8'))
  const items = new Map()
  for (const p of Object.values(pairs)) {
    if (p[lang] && !items.has(p[lang])) items.set(p[lang], 'pairs')
  }
  return items
}

const collect = () => {
  if (process.argv.includes('--corpus')) return collectPairs(LANG)
  return LANG === 'bg' ? collectBg() : collectPairs(LANG)
}

const loadManifest = () =>
  existsSync(MANIFEST_PATH) ? JSON.parse(readFileSync(MANIFEST_PATH, 'utf8')) : {}

// ── CLI ──
const args = process.argv.slice(2)
const items = collect()

if (args.includes('--list')) {
  const bySrc = {}
  let chars = 0
  for (const [text, src] of items) {
    bySrc[src] = (bySrc[src] || 0) + 1
    chars += text.length
  }
  console.log('items by source:', bySrc)
  console.log(`total: ${items.size} strings, ${chars} chars to render`)
  process.exit(0)
}

const apiKey = env.ELEVENLABS_API_KEY

if (args.includes('--voices')) {
  if (!apiKey) { console.error('ELEVENLABS_API_KEY missing in .env.local'); process.exit(1) }
  const r = await fetch('https://api.elevenlabs.io/v1/voices', {
    headers: { 'xi-api-key': apiKey },
  })
  if (!r.ok) { console.error(`voices API ${r.status}: ${await r.text()}`); process.exit(1) }
  const { voices } = await r.json()
  for (const v of voices) console.log(`${v.voice_id}  ${v.name}  (${v.category})`)
  process.exit(0)
}

if (!apiKey) { console.error('ELEVENLABS_API_KEY missing in .env.local'); process.exit(1) }
const voiceId = env[`ELEVENLABS_VOICE_ID_${LANG.toUpperCase()}`] || env.ELEVENLABS_VOICE_ID
if (!voiceId) {
  console.error(`ELEVENLABS_VOICE_ID(_${LANG.toUpperCase()}) missing — run --voices to pick one`)
  process.exit(1)
}

mkdirSync(OUT_DIR, { recursive: true })
const manifest = loadManifest()
let rendered = 0, skipped = 0, failed = 0, chars = 0

for (const [text] of items) {
  const file = `${sha(text)}.mp3`
  if (manifest[text] === file && existsSync(join(OUT_DIR, file))) { skipped++; continue }
  if (chars + text.length > MAX_CHARS) {
    console.log(`  budget cap ${MAX_CHARS} chars reached — stopping`)
    break
  }

  const render = async () => fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=${OUTPUT_FORMAT}`,
    {
      method: 'POST',
      headers: { 'xi-api-key': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, model_id: MODEL_ID }),
    })

  let r = await render()
  if (r.status === 429 || r.status >= 500) {
    console.warn(`  retry after ${r.status}: "${text}"`)
    await new Promise((res) => setTimeout(res, 3000))
    r = await render()
  }
  if (!r.ok) {
    console.error(`  FAIL ${r.status}: "${text}" — ${(await r.text()).slice(0, 200)}`)
    failed++
    continue
  }
  writeFileSync(join(OUT_DIR, file), Buffer.from(await r.arrayBuffer()))
  manifest[text] = file
  rendered++
  chars += text.length
  await new Promise((res) => setTimeout(res, PAUSE_MS))
}

// Deterministic manifest write (sorted keys — same convention as writeJson)
const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)))
writeFileSync(MANIFEST_PATH, JSON.stringify(sorted, null, 2) + '\n')

console.log(`done: ${rendered} rendered (${chars} chars), ${skipped} existing, ${failed} failed`)
console.log(`manifest: ${Object.keys(manifest).length} entries → ${MANIFEST_PATH}`)
if (failed) process.exit(1)
