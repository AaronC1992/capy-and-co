#!/usr/bin/env node
// Generates the living-room radio songs with the ElevenLabs Music API. Every generated song spends Music credits.
//
//   node --env-file=.env.local scripts/generate-radio-music.mjs [--force] [song-id ...]
//
// The key is read from ELEVENLABS_API_KEY and never written anywhere. Existing songs are kept unless --force is given,
// and naming song ids regenerates only those. After replacing a song, measure its loudness and update its lufs in src/game/radio.ts.
import { access, mkdir, writeFile } from 'node:fs/promises'

const SONGS = [
  {
    id: 'sunny-ukulele',
    prompt: "Instrumental only. Cheerful children's ukulele pop, 118 BPM in C major: bright strummed ukulele, glockenspiel and recorder melody, hand claps, light bouncy drums and warm acoustic bass. Sunny, silly and playful, clean modern family-film production, gentle mix with nothing harsh, tidy ending.",
  },
  {
    id: 'swing-parade',
    prompt: 'Instrumental only. Playful kid-friendly swing jazz, 160 BPM in F major: walking upright bass, brushed swing drums, bouncy stride piano, muted trumpet and clarinet trading a happy melody. Cartoon dance-party feel, warm 1940s big-band sound with a clean modern mix, tidy ending.',
  },
  {
    id: 'disco-sparkle',
    prompt: 'Instrumental only. Joyful family-friendly disco funk, 116 BPM in G major: four-on-the-floor kick, open hi-hats, funky muted rhythm guitar, bouncy slap bass, sweeping strings and glittery synth bells. Roller-rink party mood, 1970s disco with a polished modern mix, tidy ending.',
  },
  {
    id: 'barnyard-hoedown',
    prompt: 'Instrumental only. Happy bluegrass hoedown for kids, 138 BPM in D major: fast rolling banjo, bright fiddle melody, strummed acoustic guitar, upright bass, mandolin chops and light foot-stomp percussion. Sunny barn-dance energy, warm acoustic production, tidy ending.',
  },
  {
    id: 'pixel-party',
    prompt: 'Instrumental only. Cheerful 8-bit chiptune dance music for kids, 128 BPM in A major: bouncy square-wave lead, sparkly arpeggios, round triangle-wave bass and a punchy retro drum machine. Playful video-game level-select mood, clean bright mix that is never harsh, tidy ending.',
  },
]

const LENGTH_MS = 30_000
const OUTPUT = new URL('../src/assets/radio/', import.meta.url)

const args = process.argv.slice(2)
const force = args.includes('--force')
const wanted = args.filter(arg => arg !== '--force')
const unknown = wanted.filter(id => !SONGS.some(song => song.id === id))
if (unknown.length) throw new Error(`Unknown song: ${unknown.join(', ')}. Choose from ${SONGS.map(song => song.id).join(', ')}.`)
const key = process.env.ELEVENLABS_API_KEY?.trim()
if (!key) throw new Error('Set ELEVENLABS_API_KEY, for example in the Git-ignored .env.local.')

await mkdir(OUTPUT, { recursive: true })
for (const song of SONGS.filter(song => !wanted.length || wanted.includes(song.id))) {
  const file = new URL(`${song.id}.mp3`, OUTPUT)
  if (!force && await access(file).then(() => true, error => {
    if (error.code !== 'ENOENT') throw error
    return false
  })) {
    console.log(`Keeping ${song.id}.mp3`)
    continue
  }
  console.log(`Composing ${song.id}...`)
  const response = await fetch('https://api.elevenlabs.io/v1/music?output_format=mp3_48000_128', {
    method: 'POST',
    headers: { 'xi-api-key': key, 'content-type': 'application/json', accept: 'audio/mpeg' },
    body: JSON.stringify({ prompt: song.prompt, music_length_ms: LENGTH_MS, model_id: 'music_v2_5', force_instrumental: true }),
    signal: AbortSignal.timeout(240_000),
  })
  if (!response.ok) throw new Error(`ElevenLabs could not compose ${song.id} (${response.status}): ${(await response.text()).slice(0, 400)}`)
  const audio = Buffer.from(await response.arrayBuffer())
  // An MP3 starts with an ID3 tag or a frame sync; anything else is an error page, not a song.
  if (audio.length < 10_000 || !(audio.subarray(0, 3).toString('latin1') === 'ID3' || (audio[0] === 0xff && (audio[1] & 0xe0) === 0xe0))) {
    throw new Error(`ElevenLabs returned ${audio.length} bytes of ${response.headers.get('content-type') ?? 'unknown content'} for ${song.id}, not an MP3.`)
  }
  await writeFile(file, audio)
  console.log(`Saved ${song.id}.mp3 (${Math.round(audio.length / 1024)} KB)`)
}
