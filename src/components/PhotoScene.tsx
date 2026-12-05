import { memo, useId } from 'react'
import type { Ref, SVGProps } from 'react'
import { CHARACTERS } from '../game/model'
import type { Look } from '../game/model'
import { seatsFor, stickerReach } from '../game/photoBooth'
import type { Background, CaptionStyle, Effect, Face, Filter, Frame, Scene, StickerKind } from '../game/photoBooth'
import { Capybara } from './Capybara'
import { CaptionArt, EffectArt, FilterDefs, FrameArt, StickerArt } from './PhotoDecor'
import { BackgroundArt } from './PhotoBackdrops'
import { H, W } from './photoArt'

export const BACKGROUND_LABELS: Record<Background, string> = {
  studio: 'Studio', beach: 'Beach day', stars: 'Starry night', garden: 'Garden', rainbow: 'Rainbow', party: 'Party',
  sunset: 'Sunset', forest: 'Forest', snow: 'Snowy day', space: 'Outer space', underwater: 'Under the sea', autumn: 'Autumn',
  cafe: 'Cozy café', springs: 'Hot springs', stage: 'Big stage', candy: 'Candy land', city: 'City lights', fireside: 'Fireside',
}
export const FRAME_LABELS: Record<Frame, string> = {
  none: 'No frame', polaroid: 'Snapshot', hearts: 'Hearts', flowers: 'Flowers', gold: 'Fancy gold',
  film: 'Film strip', stars: 'Starry', scallop: 'Scalloped', paws: 'Paw prints',
}
export const FACE_LABELS: Record<Face, string> = { calm: 'Smile', happy: 'Happy', giggle: 'Giggle', surprised: 'Wow!' }
export const STICKER_LABELS: Record<StickerKind, string> = {
  heart: 'Heart', star: 'Star', sparkle: 'Sparkle', flower: 'Flower', rainbow: 'Rainbow', cloud: 'Cloud', balloon: 'Balloon', paw: 'Paw print',
  crown: 'Crown', partyhat: 'Party hat', sunglasses: 'Sunglasses', bow: 'Bow', butterfly: 'Butterfly', moon: 'Moon', sun: 'Sunshine', note: 'Music note',
  icecream: 'Ice cream', cupcake: 'Cupcake', yuzu: 'Yuzu', leaf: 'Leaf', bubbles: 'Bubbles', burst: 'Starburst',
}
export const FILTER_LABELS: Record<Filter, string> = {
  none: 'Original', warm: 'Sunny', cool: 'Chilly', vintage: 'Vintage', mono: 'Black & white', sepia: 'Old photo', vivid: 'Vivid', dreamy: 'Dreamy', rose: 'Rosy',
}
export const EFFECT_LABELS: Record<Effect, string> = {
  none: 'Clear', vignette: 'Cozy edges', sunbeams: 'Sunbeams', bokeh: 'Glow dots', snowfall: 'Snowfall', petals: 'Petals', glitter: 'Glitter',
}
export const CAPTION_LABELS: Record<CaptionStyle, string> = { script: 'Script', banner: 'Banner', bold: 'Bold', pill: 'Pill' }

// Where the words sit on a picture without a snapshot frame.
const CAPTION_Y = 413
// The friends who are in the picture, in their seats. Pictures from before group photos have just the one.
function lineUp(scene: Scene, look: Look, others: readonly Look[]) {
  const pool = [look, ...others]
  const cast = (scene.cast ?? []).flatMap((member) => {
    const found = pool.find((candidate) => candidate.character === member.id)
    return found ? [{ look: found, face: member.face ?? scene.face }] : []
  })
  return cast.length ? cast : [{ look, face: scene.face }]
}

export interface LiftedSticker { index: number; x: number; y: number; away: boolean }

interface PhotoSceneProps extends SVGProps<SVGSVGElement> {
  look: Look
  // The rest of the group, when more than one friend is in the picture.
  others?: readonly Look[]
  scene: Scene
  svgRef?: Ref<SVGSVGElement>
  // A sticker being dragged to a new spot.
  lifted?: LiftedSticker
  // The sticker being edited, ringed so it can be found.
  selected?: number
}

// A whole photo: the background and the friends making their faces under a color look, then effects, the frame, words and stickers on top.
export const PhotoScene = memo(function PhotoScene({ look, others, scene, svgRef, lifted, selected, className, ...props }: PhotoSceneProps) {
  const id = useId().replace(/:/g, '')
  const tint = CHARACTERS.find((c) => c.id === look.character)!.backdrop
  const friends = lineUp(scene, look, others ?? [])
  const seats = seatsFor(friends.length)
  // The friends in the middle stand in front of the ones at the sides.
  const middle = (friends.length - 1) / 2
  const order = friends.map((_, seat) => seat).sort((a, b) => Math.abs(b - middle) - Math.abs(a - middle))
  const filter = scene.filter ?? 'none'
  return <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${W} ${H}`} ref={svgRef} className={className ? `photo-scene ${className}` : 'photo-scene'} {...props}>
    <defs>
      <clipPath id={`${id}-card`}><rect width={W} height={H} rx="20" /></clipPath>
      <FilterDefs id={`${id}-filter`} kind={filter} />
    </defs>
    <g clipPath={`url(#${id}-card)`}>
      <g filter={filter === 'none' ? undefined : `url(#${id}-filter)`} data-filter={filter === 'none' ? undefined : filter}>
        <BackgroundArt kind={scene.background} tint={tint} />
        {/* Tall hats and hair may poke out of these boxes, so the scene's own edge does the cropping. */}
        {order.map((seat) => {
          const { x, scale } = seats[seat]
          return <Capybara key={friends[seat].look.character} look={friends[seat].look} mood={friends[seat].face} viewBox="40 0 420 500"
            x={x - 190 * scale} y={H - 452 * scale} width={380 * scale} height={452 * scale} overflow="visible" aria-hidden="true" />
        })}
      </g>
      <EffectArt kind={scene.effect ?? 'none'} />
      <FrameArt kind={scene.frame} caption={scene.caption} />
      {scene.caption && scene.frame !== 'polaroid' && <CaptionArt text={scene.caption} style={scene.captionStyle ?? 'script'} y={CAPTION_Y} />}
      {scene.stickers.map((sticker, index) => {
        const held = lifted?.index === index ? lifted : undefined
        // A sticker dragged off the picture waits at the edge, faded, to show it will peel off.
        const x = held ? Math.max(0, Math.min(W, held.x)) : sticker.x
        const y = held ? Math.max(0, Math.min(H, held.y)) : sticker.y
        const size = sticker.size ?? 1
        const turn = sticker.turn ?? 0
        const plain = size === 1 && turn === 0 && !sticker.flip
        return <g key={index} data-sticker={sticker.kind} className={held ? `sticker lifted${held.away ? ' away' : ''}` : 'sticker'} transform={`translate(${x} ${y})`}>
          {selected === index && <g fill="none" strokeLinecap="round" strokeDasharray="7 6" className="sticker-ring">
            <circle r={stickerReach(sticker) + 4} stroke="#4d5a45" strokeOpacity=".55" strokeWidth="5" />
            <circle r={stickerReach(sticker) + 4} stroke="#fff" strokeWidth="2.5" />
          </g>}
          {plain ? <StickerArt kind={sticker.kind} /> : <g transform={`rotate(${turn}) scale(${sticker.flip ? -size : size} ${size})`}><StickerArt kind={sticker.kind} /></g>}
        </g>
      })}
    </g>
  </svg>
})

export function BackgroundIcon({ kind, tint }: { kind: Background; tint: string }) {
  return <svg className="booth-icon" viewBox={`0 0 ${W} ${H}`} aria-hidden="true"><BackgroundArt kind={kind} tint={tint} /></svg>
}

export function FrameIcon({ kind }: { kind: Frame }) {
  return <svg className="booth-icon" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
    <rect width={W} height={H} fill="#e9ecdf" />
    {kind === 'none' ? <rect x="34" y="34" width={W - 68} height={H - 68} rx="16" fill="none" stroke="#b8bdaa" strokeWidth="12" strokeDasharray="34 24" /> : <FrameArt kind={kind} />}
  </svg>
}

export function StickerIcon({ kind }: { kind: StickerKind }) {
  return <svg className="booth-icon sticker-icon" viewBox="-30 -30 60 60" aria-hidden="true"><StickerArt kind={kind} /></svg>
}

// A small made-up picture, so each color look can be seen on its own tile.
export function FilterIcon({ kind }: { kind: Filter }) {
  const id = useId().replace(/:/g, '')
  return <svg className="booth-icon" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
    <defs><FilterDefs id={`${id}-filter`} kind={kind} /></defs>
    <g filter={kind === 'none' ? undefined : `url(#${id}-filter)`}>
      <BackgroundArt kind="garden" tint="#f4ecd8" />
      <ellipse cx="200" cy="360" rx="130" ry="100" fill="#c99a6b" />
      <ellipse cx="200" cy="270" rx="86" ry="74" fill="#d9ab7b" />
      <g fill="#4a3a2e"><circle cx="170" cy="262" r="9" /><circle cx="230" cy="262" r="9" /></g>
      <ellipse cx="200" cy="296" rx="22" ry="14" fill="#8a6446" />
    </g>
  </svg>
}

export function EffectIcon({ kind }: { kind: Effect }) {
  return <svg className="booth-icon" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
    <rect width={W} height={H} fill="#d9c7a8" />
    {kind === 'none' ? <rect x="34" y="34" width={W - 68} height={H - 68} rx="16" fill="none" stroke="#a89878" strokeWidth="12" strokeDasharray="34 24" /> : <EffectArt kind={kind} />}
  </svg>
}

export function CaptionIcon({ style }: { style: CaptionStyle }) {
  return <svg className="booth-icon" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
    <rect width={W} height={H} fill="#d6dfc9" />
    <CaptionArt text="Capy!" style={style} y={230} />
  </svg>
}
