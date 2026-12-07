// Café da Esquina — jednorazowa generacja nagrań pt-PT (Microsoft Edge neural voices).
// Użycie: node tools/generate-tts.mjs   (albo: just tts)
// Wyciąga wszystkie wypowiadane teksty z game/data.js, syntetyzuje je przez
// `uvx edge-tts` do game/audio/tts/*.mp3 i zapisuje manifest game/audio/tts.js.
import { readFileSync, writeFileSync, mkdirSync, statSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT_DIR = path.join(ROOT, 'game', 'audio', 'tts');
const MANIFEST = path.join(ROOT, 'game', 'audio', 'tts.js');
const EDGE_TTS = ['uvx', ['edge-tts==7.3.1']]; // 7.3.x = v2 Sec-MS-GEC token (403 fix)
const RATE = '-12%'; // lekko zwolnione dla uczącego się

// --- wyciągnięcie korpusu z data.js -------------------------------------------
globalThis.window = {};
(0, eval)(readFileSync(path.join(ROOT, 'game', 'data.js'), 'utf8'));
const { CUSTOMERS, ASKS } = globalThis.window.CAFE_DATA;

const MALE_AVATARS = new Set(['manuel', 'tiago', 'joao', 'rui']);
const voiceOf = (avatar) => (MALE_AVATARS.has(avatar) ? 'pt-PT-DuarteNeural' : 'pt-PT-RaquelNeural');

const entries = new Map(); // text -> voice
for (const c of CUSTOMERS) entries.set(c.text, voiceOf(c.avatar));
const askOwner = new Map();
for (const c of CUSTOMERS) if (c.ask && !askOwner.has(c.ask)) askOwner.set(c.ask, c);
for (const [key, ask] of Object.entries(ASKS)) {
  const owner = askOwner.get(key);
  entries.set(ask.pt, owner ? voiceOf(owner.avatar) : 'pt-PT-RaquelNeural');
}

// --- synteza -------------------------------------------------------------------
mkdirSync(OUT_DIR, { recursive: true });
const manifest = {};
let ok = 0, kept = 0, failed = 0;
const OTHER = { 'pt-PT-DuarteNeural': 'pt-PT-RaquelNeural', 'pt-PT-RaquelNeural': 'pt-PT-DuarteNeural' };

function synthesize(abs, voice, text) {
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    try {
      execFileSync(EDGE_TTS[0], [...EDGE_TTS[1], '--voice', voice, `--rate=${RATE}`,
        '--text', text, '--write-media', abs], { stdio: ['ignore', 'ignore', 'pipe'] });
      if (statSync(abs, { throwIfNoEntry: false })?.size > 1024) return true;
      rmSync(abs, { force: true });
    } catch {
      rmSync(abs, { force: true });
    }
    // sleep 2.5s — limity Microsoftu bywają kapryśne (NoAudioReceived)
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 2500);
  }
  return false;
}

for (const [text, voice] of entries) {
  const hash = createHash('sha1').update(`${voice}|${text}`).digest('hex').slice(0, 12);
  const file = `${hash}.mp3`;
  const abs = path.join(OUT_DIR, file);
  manifest[text] = `audio/tts/${file}`;
  if (statSync(abs, { throwIfNoEntry: false })?.size > 1024) { kept += 1; continue; }
  let done = synthesize(abs, voice, text);
  if (!done) {
    // Raquel czasem odmawia konkretnych zdań (NoAudioReceived) → próba drugim głosem
    const fallback = OTHER[voice];
    const file2 = `${createHash('sha1').update(`${fallback}|${text}`).digest('hex').slice(0, 12)}.mp3`;
    const abs2 = path.join(OUT_DIR, file2);
    done = synthesize(abs2, fallback, text);
    if (done) manifest[text] = `audio/tts/${file2}`;
    else console.error(`FAIL: ${text}`);
  }
  if (done) { ok += 1; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 1200); } // pauza 1.2s między żądaniami
  else failed += 1;
}

// --- manifest (bez fetch — działa też z file://) --------------------------------
const js = `/* Café da Esquina — mapa tekstu → pregenerowane nagranie pt-PT (edge-tts).
   Generowane przez tools/generate-tts.mjs — nie edytuj ręcznie. */\n`
  + `window.CAFE_TTS = ${JSON.stringify(manifest, null, 2)};\n`;
writeFileSync(MANIFEST, js);

console.log(`TTS: ${ok} wygenerowanych, ${kept} już było, ${failed} nieudanych → ${path.relative(ROOT, MANIFEST)}`);
process.exitCode = failed ? 1 : 0;
