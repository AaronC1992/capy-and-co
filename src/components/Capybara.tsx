import { memo, useId } from 'react'
import type { Ref, SVGProps } from 'react'
import { CHARACTERS } from '../game/model'
import type { Lashes, Lipstick, Look, Strand } from '../game/model'
import { mixColor } from '../game/color'
import { dyeStops, SPRAY_STEP } from '../game/dye'
import type { DyeStop } from '../game/dye'
import { drawStrand, pointOnLine, sectionPath, strandPoints } from '../game/hair'
import type { HairOffsets, Point } from '../game/hair'
import { isBald, strandReach } from '../game/hairLayout'
import type { HairShape } from '../game/hairLayout'
import { headTopY, SCALP_CAP_PATH, SCALP_SHEEN_PATHS, scalpTints } from '../game/hairline'
import { HEAD_PATH } from '../game/headShape'
import type { AirJet } from '../game/hairWind'
import { isReaction } from '../game/reactions'
import type { Reaction } from '../game/reactions'
import type { SprayJet } from '../game/hairSprayer'
import { isDrink } from '../game/home'
import type { PlushieId, Snack } from '../game/home'
import type { DanceId } from '../game/dances'
import { KitchenServing } from './KitchenServing'
import { HELD_PAW, HeldPlush } from './Plushies'
import { FaceWear, HairWear, Jewelry } from './Accessories'
import { StyledPaws } from './NailArt'
import type { Lifted } from './Accessories'
import { AirStream } from './AirStream'
import { BlushArt, EyeshadowArt, LashArt, LipstickArt } from './Makeup'
import type { Lid } from './Makeup'
import { OutfitBack, OutfitFront, Paws } from './Outfit'
import { WornShoes } from './Shoes'
import { SprayStream } from './SprayStream'
import type { GraphicsQuality } from '../game/performance'

interface CapybaraProps extends SVGProps<SVGSVGElement> {
  look: Look
  svgRef?: Ref<SVGSVGElement>
  mood?: Mood
  portrait?: boolean
  graphics?: GraphicsQuality
  hairOffsets?: HairOffsets
  airflow?: AirJet
  spray?: SprayJet
  // A clip, hat, pair of glasses or headband being dragged to a new spot.
  lifted?: Lifted
  // Counts reactions, so poking the same spot again plays its reaction again.
  beat?: number
  eating?: Snack
  eatBeat?: number
  // Picked up and carried around the room: a delighted face, flapping ears and paddling feet.
  carried?: boolean
  sleeping?: boolean
  // A plush held against the chest. A hug beat plays the squeeze and kiss; each new one plays it again.
  holding?: PlushieId
  hugBeat?: number
  // Dancing to the radio, until the music stops.
  dance?: DanceId
  // Which side of the head the carried "Wheee!" bubble goes, so it stays inside the room.
  bubbleSide?: BubbleSide
}

export type BubbleSide = 'left' | 'right'

interface StrandProps {
  strand: Strand
  index: number
  offsets?: HairShape
  graphics: GraphicsQuality
}

// How the capybara feels about what's happening to its hair right now, or about being poked or tickled.
export type Mood = 'calm' | 'happy' | 'giggle' | 'squint' | 'shake' | 'breeze' | 'surprised' | Reaction
// The face that is drawn: a mood, or the delight of being carried around.
type Face = Mood | 'wheee' | 'asleep'

const WET_TINT = '#35546a'
const round1 = (value: number) => Math.round(value * 10) / 10

// Every strand is its own memoized piece: a frame only redraws the strands whose style or motion changed.
const SoapStrand = memo(function SoapStrand({ strand, index, offsets, graphics }: StrandProps) {
  const { line, stride, path } = drawStrand(strand, index, strandPoints(strand, index, offsets))
  const tip = line[line.length - 1]
  return <g data-soap-strand={index}>
    <path d={path} fill="none" stroke="#f2fffb" strokeWidth="9" strokeLinecap="round" opacity=".8" />
    {(graphics === 'low' ? [] : graphics === 'medium' ? [10, 22] : [4, 10, 16, 22]).map((step, bubble) => {
      const point = line[step * stride]
      const x = point.x + (bubble % 2 ? 3 : -3)
      const radius = 3.5 + (index + bubble) % 4 * 0.6
      return <g key={step}>
        <circle cx={x} cy={point.y} r={radius} fill={bubble % 3 ? '#fafffc' : '#e4f5f6'} fillOpacity=".94" stroke="#b8d9da" strokeWidth=".65" />
        <path d={`M${x - radius * 0.48} ${point.y - radius * 0.15}q0 ${-radius * 0.48} ${radius * 0.48} ${-radius * 0.48}`} fill="none" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" />
      </g>
    })}
    {graphics !== 'low' && <circle cx={tip.x + (index % 2 ? 7 : -7)} cy={tip.y - 6} r="2.5" fill="#effcff" fillOpacity=".8" stroke="#b8d9da" strokeWidth=".65" />}
  </g>
})

function SoapFoam({ look, offsets, graphics }: { look: Look; offsets?: HairOffsets; graphics: GraphicsQuality }) {
  return <g className="soap-foam" pointerEvents="none" aria-hidden="true">
    {look.hair.map((strand, index) => strand.soapy ? <SoapStrand key={index} strand={strand} index={index} offsets={offsets?.[index]} graphics={graphics} /> : null)}
  </g>
}

// Dyed tips, fades and rainbows run along the lock, from its root toward wherever the hair reaches farthest.
function DyeGradient({ id, line, stops, wet }: { id: string; line: readonly Point[]; stops: DyeStop[]; wet: number }) {
  const root = line[0]
  let end = line[line.length - 1]
  if (Math.hypot(end.x - root.x, end.y - root.y) < 6) {
    for (const point of line) if (Math.hypot(point.x - root.x, point.y - root.y) > Math.hypot(end.x - root.x, end.y - root.y)) end = point
  }
  return <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={round1(root.x)} y1={round1(root.y)} x2={round1(end.x)} y2={round1(end.y + (end === root ? 1 : 0))}>
    {stops.map((stop, index) => <stop key={index} offset={stop.offset} stopColor={wet > 0 ? mixColor(stop.color, WET_TINT, wet * 0.4) : stop.color} />)}
  </linearGradient>
}

function SprayColor({ cells, line, reach, wet }: { cells: readonly (string | null)[]; line: readonly Point[]; reach: number; wet: number }) {
  const paths = []
  for (let start = 0; start < cells.length;) {
    const color = cells[start]
    let end = start + 1
    while (end < cells.length && cells[end] === color) end++
    if (color) paths.push(<path key={start} d={sectionPath(line, start * SPRAY_STEP / reach, Math.min(1, end * SPRAY_STEP / reach))}
      stroke={wet ? mixColor(color, WET_TINT, wet * 0.4) : color} strokeWidth="5.2" />)
    start = end
  }
  return <g data-spray-color="">{paths}</g>
}

const PEARLS = ['#ffe6a5', '#ffe1f8', '#c4faff', '#fffbed']
// Stable for this bit of hair: flecks move with a curl instead of jumping to new places on every frame.
function glitterNoise(seed: number) {
  const value = Math.sin(seed * 78.233) * 43758.5453
  return value - Math.floor(value)
}

function Glitter({ strand, index, line, reach, graphics }: StrandProps & { line: readonly Point[]; reach: number }) {
  const flecks = []
  const glints = new Map<number, { slot: number; x: number; y: number; noise: number }>()
  const accent = graphics !== 'low' && index % (graphics === 'high' ? 3 : 4) === 0
  const count = strand.glitter ? Math.ceil(reach / SPRAY_STEP) : strand.glitterMask?.length ?? 0
  for (let slot = 0; slot < count; slot++) {
    if (!strand.glitter && !strand.glitterMask?.[slot]) continue
    const seed = index * 257 + slot + 1
    const noise = glitterNoise(seed)
    const start = slot * SPRAY_STEP
    const at = start + (0.15 + noise * 0.7) * Math.min(SPRAY_STEP, reach - start)
    const point = pointOnLine(line, at / reach)
    const x = round1(point.x + (glitterNoise(seed + 317) - 0.5) * 3)
    const y = round1(point.y)
    const size = round1(0.55 + noise * 1.05)
    flecks.push(`M${x} ${round1(y - size)}l${size} ${size} -${size} ${size} -${size} -${size}Z`)
    // Let one fleck catch the light per patch, rather than lining up identical stars on adjacent locks.
    const patch = Math.floor(slot / 18)
    if (accent && noise > (glints.get(patch)?.noise ?? -1)) glints.set(patch, { slot, x, y, noise })
  }
  return <><path data-glitter-dust={index} d={flecks.join('')} fill={PEARLS[index % PEARLS.length]} stroke="#99734d" strokeWidth=".35" />
    {Array.from(glints.values(), ({ slot, x, y, noise }) => {
      const height = round1(3.8 + glitterNoise(index + slot + 11) * 2.4)
      const width = round1(height * 0.75)
      return <g key={slot} transform={`translate(${x} ${y})`}><path data-glitter={index} className="glitter"
        style={{ animationDelay: `${round1(-3 * glitterNoise(index + slot) - noise)}s` }}
        d={`M0 -${height}Q.6 -.8 ${width} 0Q.6 .8 0 ${height}Q-.6 .8 -${width} 0Q-.6 -.8 0 -${height}Z`}
        fill="#fffdf5" stroke="#9e704d" strokeOpacity=".7" strokeWidth=".65" /></g>
    })}
  </>
}

const HairStrand = memo(function HairStrand({ strand, index, offsets, paintId, graphics }: StrandProps & { paintId: string }) {
  const { line, path } = drawStrand(strand, index, strandPoints(strand, index, offsets))
  const wetness = strand.wetness ?? 0
  const tip = graphics !== 'low' && wetness > 0 && index % (graphics === 'medium' ? 8 : 4) === 0 ? line[line.length - 1] : null
  const stops = dyeStops(strand)
  const reach = strandReach(strand.length, index)
  // Wet hair paints no extra strokes: the cool tint is mixed into the color and the gloss strengthens the highlight.
  return <g data-strand={index} data-wetness={wetness}>
    {stops && <DyeGradient id={paintId} line={line} stops={stops} wet={wetness} />}
    {graphics !== 'low' && <path d={path} stroke="#6a4b3a" strokeOpacity=".48" strokeWidth="6.4" />}
    <path d={path} stroke={stops ? `url(#${paintId})` : wetness > 0 ? mixColor(strand.color, WET_TINT, wetness * 0.4) : strand.color} strokeWidth="5.2" />
    {strand.spray && <SprayColor cells={strand.spray} line={line} reach={reach} wet={wetness} />}
    {graphics === 'high' && <path d={path} stroke={wetness > 0 ? '#e9f8ff' : '#fff8e9'} strokeOpacity={Math.round((0.35 + wetness * 0.4) * 100) / 100} strokeWidth={Math.round((1 + wetness * 0.6) * 10) / 10} transform="translate(-1 -.3)" />}
    {(strand.glitter || strand.glitterMask) && <Glitter strand={strand} index={index} line={line} reach={reach} graphics={graphics} />}
    {tip && <g transform={`translate(${tip.x} ${tip.y})`}><path data-water-drop={index} className="water-drip" style={{ animationDelay: `${-(index % 7) * 0.31}s` }} d="M0 2q-7 9 0 10q7-1 0-10Z" fill="#afdce9" fillOpacity={wetness} stroke="#79b6ce" strokeWidth=".8" strokeOpacity={wetness} /></g>}
  </g>
})

function ScalpCap({ look, id }: { look: Look; id: string }) {
  const tints = scalpTints(look.hair)
  const first = tints[0].x
  const span = tints[tints.length - 1].x - first
  const gradient = (name: string, stop: (tint: (typeof tints)[number]) => { color: string; opacity: number }) =>
    <linearGradient id={`${id}-${name}`} gradientUnits="userSpaceOnUse" x1={first} y1="0" x2={first + span} y2="0">
      {tints.map((tint) => { const { color, opacity } = stop(tint); return <stop key={tint.x} offset={(tint.x - first) / span} stopColor={color} stopOpacity={opacity} /> })}
    </linearGradient>
  const wet = tints.some((tint) => tint.wetness > 0)
  const soapy = tints.filter((tint) => tint.soap >= 0.5)
  // Where the hair has been cut right down, the band lets the head show through instead of looking like hair.
  const bare = tints.some((tint) => tint.cover < 1)
  return <g className="scalp-cap" data-testid="scalp-cap" pointerEvents="none" aria-hidden="true">
    <defs>
      {gradient('scalp', (tint) => ({ color: tint.color, opacity: 1 }))}
      {wet && gradient('scalp-wet', (tint) => ({ color: WET_TINT, opacity: tint.wetness * 0.28 }))}
      {soapy.length > 0 && gradient('scalp-soap', (tint) => ({ color: '#f2fffb', opacity: tint.soap * 0.8 }))}
      {bare && <>
        {gradient('scalp-cover', (tint) => ({ color: '#fff', opacity: tint.cover }))}
        <mask id={`${id}-bare`} maskUnits="userSpaceOnUse" x="0" y="0" width="500" height="520">
          <rect width="500" height="520" fill={`url(#${id}-scalp-cover)`} />
        </mask>
      </>}
    </defs>
    <g mask={bare ? `url(#${id}-bare)` : undefined}>
      <path d={SCALP_CAP_PATH} fill={`url(#${id}-scalp)`} stroke="#6a4b3a" strokeOpacity=".4" strokeWidth="2.2" strokeLinejoin="round" />
      {wet && <path d={SCALP_CAP_PATH} fill={`url(#${id}-scalp-wet)`} />}
      <g fill="none" strokeLinecap="round">
        {SCALP_SHEEN_PATHS.map((path, index) => <path key={path} d={path} stroke={index === 1 ? '#fff8e9' : '#6a4b3a'} strokeOpacity={index === 1 ? 0.3 : 0.18} strokeWidth={index === 1 ? 1.2 : 1.6} />)}
      </g>
      {soapy.length > 0 && <>
        <path d={SCALP_CAP_PATH} fill={`url(#${id}-scalp-soap)`} />
        {soapy.map((tint, index) => {
          const y = headTopY(tint.x) + 9
          return <g key={tint.x} data-soap-scalp={index}>
            <circle cx={tint.x} cy={y} r="4.4" fill="#fafffc" fillOpacity=".94" stroke="#b8d9da" strokeWidth=".65" />
            <circle cx={tint.x + 6} cy={y + 8} r="3" fill="#e4f5f6" fillOpacity=".94" stroke="#b8d9da" strokeWidth=".65" />
          </g>
        })}
      </>}
    </g>
  </g>
}

const DROPS = [[128, 200, -40], [372, 194, 40], [106, 270, -70], [394, 264, 70], [92, 330, -100], [408, 324, 100]]

// The shape of each upper lid (left eye, right eye), which the lashes and eyeshadow follow.
function lidsFor(mood: Face): [Lid, Lid] {
  if (mood === 'calm') return ['calm', 'calm']
  if (mood === 'surprised') return ['wide', 'wide']
  if (mood === 'poked-left') return ['shut', 'wide']
  if (mood === 'poked-right') return ['wide', 'shut']
  if (mood === 'squint' || mood === 'shake' || mood === 'sneeze' || mood === 'asleep') return ['shut', 'shut']
  return ['happy', 'happy']
}

// Lashes are drawn inside each pair of eyes, so they blink along with them.
function Eyes({ mood, lashes }: { mood: Face; lashes: Lashes }) {
  const lash = <LashArt lashes={lashes} lids={lidsFor(mood)} />
  if (mood === 'asleep') return <g className="eyes eyes-asleep" fill="none" stroke="#604a3c" strokeWidth="4" strokeLinecap="round">
    <path d="M187 262q10 10 22 1m82 0q12 9 22-1" />{lash}
  </g>
  if (mood === 'calm') return <g className="eyes eyes-open" stroke="#503e33" strokeWidth="5" strokeLinecap="round">
    <ellipse cx="198" cy="265" rx="5" ry="7" fill="#503e33" /><ellipse cx="302" cy="265" rx="5" ry="7" fill="#503e33" /><path d="m200 262 .1-.1m100 .1 .1-.1" stroke="#fff5e4" strokeWidth="3" />{lash}
  </g>
  if (mood === 'surprised') return <g className="eyes eyes-wide" stroke="#503e33" strokeWidth="3" strokeLinecap="round">
    <ellipse cx="198" cy="263" rx="7.5" ry="10" fill="#503e33" /><ellipse cx="302" cy="263" rx="7.5" ry="10" fill="#503e33" /><path d="m201 258 .1-.1m100 .1 .1-.1" stroke="#fff5e4" strokeWidth="4" />{lash}
  </g>
  if (mood === 'poked-left' || mood === 'poked-right') {
    // The poked eye shuts tight and the other one goes wide.
    const left = mood === 'poked-left'
    const open = left ? 302 : 198
    return <g className="eyes eyes-poked" stroke="#503e33" strokeLinecap="round" strokeLinejoin="round">
      <path d={left ? 'M190 258l14 7-14 7' : 'M310 258l-14 7 14 7'} fill="none" strokeWidth="5" />
      <ellipse cx={open} cy="263" rx="7.5" ry="10" fill="#503e33" strokeWidth="3" /><path d={`m${open + 3} 258 .1-.1`} stroke="#fff5e4" strokeWidth="4" />{lash}
    </g>
  }
  if (mood === 'squint' || mood === 'shake' || mood === 'sneeze') return <g className="eyes eyes-squint" fill="none" stroke="#503e33" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M190 258l14 7-14 7M310 258l-14 7 14 7" />{lash}
  </g>
  return <g className="eyes eyes-happy" fill="none" stroke="#503e33" strokeWidth="5" strokeLinecap="round"><path d="M188 268q10-10 20 0M292 268q10-10 20 0" />{lash}</g>
}

function Mouth({ mood, lipstick }: { mood: Face; lipstick: Lipstick }) {
  if (mood === 'giggle' || mood === 'boop' || mood === 'ticklish' || mood === 'wheee') return <g className="mouth-giggle" stroke="#805b45" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
    <LipstickArt lipstick={lipstick} shape="giggle" /><path d="M250 307v9" fill="none" /><path d="M233 316q17 24 34 0Z" fill="#8a5242" />
  </g>
  if (mood === 'surprised') return <g className="mouth-surprised" stroke="#805b45" strokeLinecap="round">
    <LipstickArt lipstick={lipstick} shape="surprised" /><path d="M250 307v8" fill="none" strokeWidth="3.5" /><ellipse cx="250" cy="325" rx="6" ry="7.5" fill="#8a5242" strokeWidth="3" />
  </g>
  if (mood === 'sneeze') return <g className="mouth-sneeze" stroke="#805b45" strokeLinecap="round">
    <LipstickArt lipstick={lipstick} shape="sneeze" /><path d="M250 307v5" fill="none" strokeWidth="3.5" /><ellipse cx="250" cy="324" rx="11" ry="10" fill="#8a5242" strokeWidth="3" />
  </g>
  if (mood === 'poked-left' || mood === 'poked-right') return <>
    <LipstickArt lipstick={lipstick} shape="poked" />
    <path className="mouth-poked" d="M250 307v9m-14 6q3.5-4 7 0t7 0 7 0 7 0" fill="none" stroke="#805b45" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
  </>
  return <>
    <LipstickArt lipstick={lipstick} shape="smile" />
    <path d="M250 307v12m-17-2q17 17 34 0" fill="none" stroke="#805b45" strokeWidth="3.5" strokeLinecap="round" />
  </>
}

const BUBBLE_WORDS: Record<Reaction, string> = { 'poked-left': 'Hey!', 'poked-right': 'Hey!', sneeze: 'Achoo!', boop: 'Boing!', ticklish: 'Hee hee!' }
const PUFFS = [[222, 340, 9], [250, 350, 11], [278, 340, 9], [204, 354, 6], [296, 354, 6]]

// A speech bubble by the friend's head that pops in when it appears. On the left, the outline is mirrored so the tail
// still points at the face, while the words still read forwards.
function SpeechBubble({ words, side = 'right' }: { words: string; side?: BubbleSide }) {
  const width = 30 + words.length * 13
  const left = side === 'left'
  return <g transform={left ? `translate(${142 - width} 128)` : 'translate(358 128)'}>
    <g className={left ? 'reaction-bubble bubble-left' : 'reaction-bubble'}>
      <path d={`M14 0h${width - 28}a14 14 0 0 1 14 14v18a14 14 0 0 1-14 14H30l-18 22 4-22h-2A14 14 0 0 1 0 32V14A14 14 0 0 1 14 0Z`} transform={left ? `matrix(-1 0 0 1 ${width} 0)` : undefined} fill="#fffdf6" stroke="#a17b58" strokeWidth="3" strokeLinejoin="round" />
      <text x={width / 2} y="31" textAnchor="middle" fontSize="21" fontWeight="700" fill="#6a4b3a">{words}</text>
    </g>
  </g>
}

// What the capybara says and does when it is poked or tickled.
function ReactionArt({ reaction }: { reaction: Reaction }) {
  return <g className="reaction" data-reaction={reaction} pointerEvents="none" aria-hidden="true">
    {(reaction === 'poked-left' || reaction === 'poked-right') && <g className="poke-stars" fill="#fff3a8" stroke="#9a6a3c" strokeWidth="2" strokeLinejoin="round">
      {[[-40, -16, 1.8], [-38, 20, 1.2], [24, -34, 1.4]].map(([dx, dy, size]) => {
        const x = (reaction === 'poked-left' ? 198 : 302) + (reaction === 'poked-left' ? dx : -dx)
        return <path key={dx} d={`M${x} ${265 + dy - 9 * size}l${2.5 * size} ${6.5 * size} ${6.5 * size} ${2.5 * size}-${6.5 * size} ${2.5 * size}-${2.5 * size} ${6.5 * size}-${2.5 * size}-${6.5 * size}-${6.5 * size}-${2.5 * size} ${6.5 * size}-${2.5 * size}Z`} />
      })}
    </g>}
    {reaction === 'sneeze' && <g className="sneeze-puffs" fill="#fbfdff" stroke="#a9bccb" strokeWidth="2.5">
      {PUFFS.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}
    </g>}
    {reaction === 'boop' && <path className="boop-lines" d="M122 350q-10 24 0 48M106 360q-7 14 0 28M378 350q10 24 0 48M394 360q7 14 0 28" fill="none" stroke="#8a6448" strokeWidth="5" strokeLinecap="round" />}
    {reaction === 'ticklish' && <path className="tickle-lines" d="M126 336l-14-9M122 354h-17M126 372l-14 9M374 336l14-9M378 354h17M374 372l14 9" fill="none" stroke="#8a6448" strokeWidth="5" strokeLinecap="round" />}
    <SpeechBubble words={BUBBLE_WORDS[reaction]} />
  </g>
}

export const Capybara = memo(function Capybara({ look, svgRef, mood = 'calm', portrait = false, graphics = 'high', hairOffsets, airflow, spray, lifted, beat = 0, eating, eatBeat = 0, carried = false, sleeping = false, holding, hugBeat, dance, bubbleSide = 'right', className, ...props }: CapybaraProps) {
  const id = useId().replace(/:/g, '')
  const friend = CHARACTERS.find((c) => c.id === look.character)!
  const ear = <>
    <path d="M184 227c-45-49-55 25-21 32" fill={friend.fur} stroke="#89664e" strokeWidth="3.5" />
    <path d="M170 239q-16-21-14 2" fill="none" stroke="#b47b69" strokeWidth="9" strokeLinecap="round" />
  </>
  // A poke or a styling mood shows over the joy of being carried, which shows over a contented snack or a hug.
  const carrying = sleeping ? undefined : holding
  const hugging = carrying !== undefined && hugBeat !== undefined
  const visualMood: Face = sleeping ? 'asleep' : mood !== 'calm' ? mood : carried ? 'wheee' : eating || hugging ? 'happy' : 'calm'
  const glad = visualMood === 'happy' || visualMood === 'giggle' || visualMood === 'breeze' || visualMood === 'boop' || visualMood === 'ticklish' || visualMood === 'wheee'
  const reaction = !sleeping && isReaction(mood) ? mood : null
  const drinking = eating !== undefined && isDrink(eating)
  const dancing = dance !== undefined && !carried && !sleeping
  // Body reactions take turns between two copies of their animation, so the same reaction can start over.
  const classes = [className, visualMood !== 'calm' && `mood-${visualMood}`, reaction && `beat-${beat % 2}`, eating && 'eating', eating && `eat-beat-${eatBeat % 2}`, carried && 'carried', dancing && `dance dance-${dance}`].filter(Boolean).join(' ') || undefined
  return <svg xmlns="http://www.w3.org/2000/svg" viewBox={portrait ? '80 55 340 355' : '0 0 500 520'} ref={svgRef} className={classes} {...props}>
    <defs>
      <linearGradient id={`${id}-fur`} x1="0" y1="0" x2="1" y2="1"><stop stopColor={friend.light} /><stop offset="1" stopColor={friend.fur} /></linearGradient>
      <radialGradient id={`${id}-cheek`}><stop stopColor="#d88879" stopOpacity=".65" /><stop offset="1" stopColor="#d88879" stopOpacity="0" /></radialGradient>
    </defs>
    {/* Off the ground, the friend's shadow stays on the floor below them instead of travelling with their feet. */}
    {!carried && !sleeping && <ellipse cx="250" cy="483" rx="126" ry="15" fill="#6c6850" opacity=".1" pointerEvents="none" />}
    <OutfitBack outfit={look.outfit} id={id} fur={friend.fur} light={friend.light} />
    <Paws fur={friend.fur} />
    <StyledPaws nails={look.nails} fur={friend.fur} light={friend.light} feet />
    {look.shoes && look.shoes !== 'none' && <WornShoes pair={look.shoes} />}
    <OutfitFront outfit={look.outfit} id={id} fur={friend.fur} light={friend.light} />
    <StyledPaws nails={look.nails} fur={friend.fur} light={friend.light} skip={carrying ? HELD_PAW : undefined} />
    <Jewelry look={look} lifted={lifted} />
    <g className="ear ear-left">{ear}</g>
    <g className="ear ear-right"><g transform="translate(500 0) scale(-1 1)">{ear}</g></g>
    <path d={HEAD_PATH} fill={`url(#${id}-fur)`} stroke="#89664e" strokeWidth="3.5" />
    <path d="M181 233c-4-23 9-40 27-47" fill="none" stroke="#f6d5a6" strokeWidth="5" strokeLinecap="round" opacity=".5" />
    <ellipse cx="183" cy="293" rx="24" ry="18" fill={`url(#${id}-cheek)`} />
    <ellipse cx="317" cy="293" rx="24" ry="18" fill={`url(#${id}-cheek)`} />
    <BlushArt blush={look.blush} id={id} />
    <EyeshadowArt eyeshadow={look.eyeshadow} lids={lidsFor(visualMood)} id={id} />
    <Eyes mood={visualMood} lashes={look.lashes} />
    <path d="m189 247 12-2m99 0 12 2" stroke="#89664e" strokeWidth="3" strokeLinecap="round" />
    <path d="M213 280c-38 0-48 18-36 43 15 29 127 29 143 0 12-25 2-43-35-43Z" fill={friend.light} stroke="#a17b58" strokeWidth="2.5" />
    <ellipse cx="234" cy="293" rx="7" ry="5" fill="#75513e" transform="rotate(-12 234 293)" />
    <ellipse cx="266" cy="293" rx="7" ry="5" fill="#75513e" transform="rotate(12 266 293)" />
    <g key={`mouth-${eatBeat}`} className={eating ? drinking ? 'sipping-mouth' : 'eating-mouth' : undefined}>
      <Mouth mood={eating && visualMood === 'happy' ? drinking ? 'surprised' : 'giggle' : visualMood} lipstick={look.lipstick} />
    </g>
    {hugging && <g key={`kiss-${hugBeat}`} className="kiss-mouth" pointerEvents="none" aria-hidden="true">
      <ellipse cx="250" cy="320" rx="22" ry="17" fill={friend.light} />
      <g stroke="#805b45" strokeLinecap="round">
        <LipstickArt lipstick={look.lipstick} shape="surprised" /><path d="M250 307v8" fill="none" strokeWidth="3.5" /><ellipse cx="250" cy="325" rx="6" ry="7.5" fill="#8a5242" strokeWidth="3" />
      </g>
    </g>}
    <g fill="#ac805e" opacity=".7"><circle cx="191" cy="305" r="2" /><circle cx="199" cy="316" r="2" /><circle cx="309" cy="305" r="2" /><circle cx="301" cy="316" r="2" /></g>
    <FaceWear look={look} lifted={lifted} />
    <ScalpCap look={look} id={id} />
    {/* Mitred joins paint far faster than round ones and look the same on hair this smooth. */}
    <g className="hair" fill="none" strokeLinecap="round" strokeLinejoin="miter">
      {look.hair.map((strand, index) => isBald(strand.length) ? null : <HairStrand key={index} strand={strand} index={index} offsets={hairOffsets?.[index]} paintId={`${id}-dye-${index}`} graphics={graphics} />)}
    </g>
    <SoapFoam look={look} offsets={hairOffsets} graphics={graphics} />
    <HairWear look={look} offsets={hairOffsets} lifted={lifted} />
    {carrying && <HeldPlush plush={carrying} fur={friend.fur} light={friend.light} nails={look.nails} hugBeat={hugging ? hugBeat : undefined} />}
    {hugging && !eating && <g key={`kiss-bubble-${hugBeat}`} className="kiss-bubble" pointerEvents="none" aria-hidden="true"><SpeechBubble words="Mwah!" side={bubbleSide} /></g>}
    {eating && <g key={eatBeat} className="eating-art" data-eating={eating} pointerEvents="none" aria-hidden="true">
      <KitchenServing snack={eating} />
      <SpeechBubble words={drinking ? 'Aah!' : 'Yum!'} side={bubbleSide} />
    </g>}
    {airflow && <AirStream jet={airflow} id={id} graphics={graphics} />}
    {spray && <SprayStream jet={spray} id={id} graphics={graphics} />}
    {mood === 'shake' && graphics !== 'low' && <g className="shake-drops" fill="#cdeef8" stroke="#5f9fbd" strokeWidth="2">
      {DROPS.map(([x, y, turn]) => <path key={x} d="M0-13q10 13 0 20q-10-7 0-20Z" transform={`translate(${x} ${y}) rotate(${turn})`} />)}
    </g>}
    {/* A new poke (`beat`) draws the stars, puffs and speech bubble afresh, so they pop again. */}
    {reaction && <ReactionArt key={beat} reaction={reaction} />}
    {visualMood === 'wheee' && !eating && <g className="wheee" pointerEvents="none" aria-hidden="true"><SpeechBubble words="Wheee!" side={bubbleSide} /></g>}
    {glad && <g className="joy-sparkles" fill="#e4b361" pointerEvents="none"><path d="m123 245 4 10 11 3-11 4-4 10-3-10-11-4 11-3Zm247-90 3 8 9 3-9 3-3 8-3-8-8-3 8-3Z" /></g>}
  </svg>
})
