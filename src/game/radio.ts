import type { RadioSong } from './audio'
import sunnyUkulele from '../assets/radio/sunny-ukulele.mp3'
import swingParade from '../assets/radio/swing-parade.mp3'
import discoSparkle from '../assets/radio/disco-sparkle.mp3'
import barnyardHoedown from '../assets/radio/barnyard-hoedown.mp3'
import pixelParty from '../assets/radio/pixel-party.mp3'

// Five 30-second instrumental songs composed with ElevenLabs Music; scripts/generate-radio-music.mjs keeps their prompts.
// lufs is each file's measured integrated loudness (FFmpeg ebur128), so every song plays at the same broadcast-style level.
const SONGS = [
  { url: sunnyUkulele, lufs: -13.4 }, // ukulele pop
  { url: swingParade, lufs: -11.3 }, // swing jazz
  { url: discoSparkle, lufs: -14.7 }, // disco funk
  { url: barnyardHoedown, lufs: -12.6 }, // bluegrass hoedown
  { url: pixelParty, lufs: -13.3 }, // 8-bit chiptune
]

const RADIO_LUFS = -24

export const RADIO_SONGS: readonly RadioSong[] = SONGS.map(({ url, lufs }) => ({ url, gain: 10 ** ((RADIO_LUFS - lufs) / 20) }))
