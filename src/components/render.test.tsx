import { afterEach, describe, expect, it, vi } from 'vitest'
import { isValidElement } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import App from '../App'
import { Capybara } from './Capybara'
import type { Mood } from './Capybara'
import { DressUpPanel, FURNITURE_SHELVES, Wardrobe } from './DressUpPanel'
import type { Furniture } from './DressUpPanel'
import { WardrobeDoors } from './BedroomRoom'
import { BlushModal, MakeupPicker } from './BeautyPopups'
import { BRACELET_LABELS, CLIP_LABELS, GLASSES_LABELS, HAT_LABELS, HEADBAND_LABELS, NECKLACE_LABELS, WearableIcon } from './Accessories'
import { BLUSH_LABELS, BlushArt, EYESHADOW_LABELS, EyeshadowArt, LASH_LABELS, LashArt, LIPSTICK_LABELS, LipstickArt, MakeupIcon } from './Makeup'
import type { Lid, LipShape } from './Makeup'
import { OUTFIT_LABELS, OutfitIcon } from './Outfit'
import { SHOE_LABELS } from './Shoes'
import { mixColor } from '../game/color'
import { BLUSHES, BRACELETS, CHARACTERS, CLIP_KINDS, COLORS, COLOR_NAMES, createLook, createLooks, EYESHADOWS, GLASSES, GLITTER, HATS, HEADBANDS, LASHES, LIPSTICKS, MAKEUP, MAX_CLIPS, NECKLACES, OUTFITS, SHOES, STRAND_COUNT } from '../game/model'
import type { CharacterId, Clip, Look, MakeupSlot, Outfit } from '../game/model'
import { clipAt, hatBase, nextClipSpot, usualSpot } from '../game/accessories'
import { strandPoints } from '../game/hair'
import { MIN_LENGTH } from '../game/hairLayout'
import { BoothControls, BOOTH_TABS, StickerEditor } from './PhotoBooth'
import type { BoothTab } from './PhotoBooth'
import { BACKGROUND_LABELS, CAPTION_LABELS, EFFECT_LABELS, FACE_LABELS, FILTER_LABELS, FRAME_LABELS, PhotoScene, STICKER_LABELS } from './PhotoScene'
import { Gallery } from './Gallery'
import {
  BACKGROUNDS, CAPTION_STYLES, EFFECTS, FACES, FILTERS, flipSticker, FRAMES, freshScene, MAX_STICKERS, nextStickerSpot, placeSticker, raiseSticker, removeSticker, resizeSticker,
  setCaption, STICKER_KINDS, turnSticker,
} from '../game/photoBooth'
import type { Member, Scene, Sticker } from '../game/photoBooth'
import { addPhoto, freshSave } from '../game/storage'
import { DRINKS, FOODS, freshHome } from '../game/home'
import { REACTION_KINDS } from '../game/reactions'
import type { Reaction } from '../game/reactions'
import { RoomResidents } from './RoomResidents'
import { BathSupplies } from './ShelfItems'
import { SprayPicker } from './SprayPicker'
import { CharacterRoster } from './CharacterRoster'
import { ActivityStatus, RoomNavigation } from './HouseholdHome'

afterEach(() => vi.unstubAllGlobals())
const wardrobeShelves = ['Clips', 'Bracelets', 'Necklaces', 'Hats', 'Glasses', 'Headbands', 'Outfits', 'Shoes']
const shoePairs = SHOES.filter(pair => pair !== 'none')
describe('application initialization and artwork', () => {
  const count = (html: string, marker: string) => html.split(marker).length - 1
  it('reduces actual painted hair paths and effects, not editable strands or saved style, at lower graphics levels', () => {
    const look = createLook('mochi')
    look.hair = look.hair.map((strand) => ({ ...strand, curl: 1, soapy: true, glitter: true, wetness: 1, rainbow: true }))
    const original = JSON.stringify(look)
    const art = (graphics: 'low' | 'medium' | 'high') => renderToStaticMarkup(<Capybara look={look} graphics={graphics} />)
    const low = art('low')
    const medium = art('medium')
    const high = art('high')
    for (const html of [low, medium, high]) {
      expect(count(html, 'data-strand=')).toBe(65)
      expect(count(html, 'data-soap-strand=')).toBe(65)
      expect(count(html, 'data-glitter-dust=')).toBe(65)
      expect(count(html, 'data-wetness="1"')).toBe(65)
    }
    expect(count(low, '<path')).toBeLessThan(count(high, '<path') * 0.5)
    expect(count(medium, '<path')).toBeLessThan(count(high, '<path'))
    expect(count(low, 'data-glitter=')).toBe(0)
    expect(count(medium, 'data-glitter=')).toBeGreaterThan(0)
    expect(count(medium, 'data-glitter=')).toBeLessThan(count(high, 'data-glitter='))
    expect(count(high, 'data-glitter=')).toBeLessThan(STRAND_COUNT)
    expect(count(low, 'data-water-drop=')).toBe(0)
    expect(JSON.stringify(look)).toBe(original)
  })
  it('starts in the living room with the camera and sound on, and no sidebar or Picture perfect! button', () => {
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} })
    const html = renderToStaticMarkup(<App />)
    expect(html).toContain('data-room="living-room"')
    expect(html).toContain('aria-label="Rooms in the house"')
    expect(html).toContain('aria-label="Turn sound off"')
    expect(html).toContain('Sound on')
    expect(html).toContain('aria-label="Radio"')
    expect(html).toContain('class="disco" data-playing="false"')
    expect(html).toMatch(/class="camera-button"[^>]*aria-haspopup="dialog"[^>]*aria-label="Camera"|aria-label="Camera"[^>]*class="camera-button"/)
    expect(html).toContain('data-item="plush-bear"')
    expect(html).toContain('data-item="plush-bunny"')
    expect(html).not.toContain('data-item="plush-sleepy-capy"')
    for (const gone of ['Play with a plushie', 'Play music box', 'Turn music box off', 'Dance together']) expect(html).not.toContain(gone)
    expect(html).not.toContain('Picture perfect!')
    expect(html).not.toContain('photo-button')
    expect(html).not.toContain('Room tools and activities')
    expect(html).not.toContain('salon-layout')
    expect(html).toContain('data-testid="resident-canvas"')
    expect(html).not.toContain('Do all the hair')
    expect(html).not.toContain('aria-label="Clips"')
    expect(html).not.toContain('Kitchen food and drinks')
    expect(html).toContain('Character Select')
    expect(html).not.toContain('Select Mochi')
    expect(html).not.toContain('Biscuit')
    expect(html).not.toContain('Cocoa')
    expect(html).not.toMatch(/<img[^>]+https?:/)
  })
  it('shows the radio playing with everyone dancing, and a plushie in a friend\'s arms instead of where it rests', () => {
    const saved = freshSave()
    saved.active = 'cocoa'
    for (const { id } of CHARACTERS) saved.locations[id] = 'living-room'
    saved.home.musicPlaying = true
    saved.home.plushies = { bear: 'mochi' }
    vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(saved) })
    const html = renderToStaticMarkup(<App />)
    expect(html).toMatch(/aria-label="Radio"[^>]*aria-pressed="true"|aria-pressed="true"[^>]*aria-label="Radio"/)
    expect(html).toContain('class="disco" data-playing="true"')
    expect(count(html, 'dance dance-')).toBe(CHARACTERS.length)
    expect(new Set(html.match(/dance-(?:sway|bounce|twirl|shimmy|side-step|groove)(?=[" ])/g)).size).toBe(CHARACTERS.length)
    expect(count(html, 'class="held-plush-art"')).toBe(1)
    expect(html).toContain('data-item="held-bear"')
    expect(html).not.toContain('data-item="plush-bear"')
    expect(html).toContain('data-item="plush-bunny"')
  })
  it('lets a plushie go back to rest when its holder is not in the living room, and quiets the dancing with the radio off', () => {
    const saved = freshSave()
    saved.locations.cocoa = 'kitchen'
    saved.home.plushies = { bunny: 'cocoa' }
    vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(saved) })
    const html = renderToStaticMarkup(<App />)
    expect(html).toContain('data-item="plush-bunny"')
    expect(html).not.toContain('held-plush-art')
    expect(html).not.toContain('dance dance-')
    expect(html).toContain('aria-pressed="false"')
  })
  it('opens only the controls and canvas mode for the saved room', () => {
    const saved = freshSave()
    vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(saved) })
    for (const room of ['bathroom', 'bedroom', 'kitchen'] as const) {
      saved.home.room = room
      saved.locations.mochi = room
      const html = renderToStaticMarkup(<App />)
      expect(html).not.toContain('Pick a tool to style hair. Drag friends to move them.')
      expect(html).not.toContain('Take a bubble bath')
      expect(html).not.toMatch(/ title=|role="tooltip"/)
      expect(html).not.toContain('aria-label="Room tools and activities"')
      // Hands start empty, so every friend can be dragged until a tool or clip is picked up.
      expect(html).not.toContain('Do all the hair')
      expect(html).not.toContain('Put down')
      expect(html).toContain('data-movable="true"')
      expect(html).not.toContain('>Makeup</button>')
      expect(html).not.toContain('>Nails</button>')
      expect(html).not.toContain('role="tablist"')
      expect(html.includes('aria-label="Beauty cabinet"')).toBe(room === 'bathroom')
      expect(html.includes('aria-label="Makeup case"')).toBe(room === 'bathroom')
      expect(html.includes('aria-label="Start shower"')).toBe(room === 'bathroom')
      expect(html).not.toContain('Nail polish basket')
      // The blush brush and polish bottle always rest in the cabinet; the makeup tool comes out of its case when picked.
      expect(html.includes('data-item="blush-brush"')).toBe(room === 'bathroom')
      expect(html.includes('data-item="polish-bottle"')).toBe(room === 'bathroom')
      expect(html).not.toContain('data-item="makeup-tool"')
      expect(html.includes('data-item="shampoo"')).toBe(room === 'bathroom')
      expect(html.includes('data-item="soap-bar"')).toBe(room === 'bathroom')
      expect(html.includes('data-item="wash"')).toBe(room === 'bathroom')
      for (const [id, label] of [['grow', 'Grow'], ['curl', 'Curl'], ['blower', 'Blow-dry'], ['brush', 'Brush'], ['comb', 'Comb'], ['snip', 'Scissors']]) {
        expect(html.includes(`data-item="${id}"`)).toBe(room === 'bathroom')
        expect(count(html, `aria-label="${label}"`)).toBe(room === 'bathroom' ? 1 : 0)
      }
      expect(html.includes('aria-label="Styling tools by the sink"')).toBe(room === 'bathroom')
      expect(html.includes('aria-label="Color spray cans"')).toBe(room === 'bathroom')
      expect(html).not.toContain('aria-label="Spray colors"')
      expect(html).not.toContain('class="spray-can')
      expect(html).not.toContain('aria-label="Snip"')
      expect(html).not.toContain('aria-label="Wash"')
      expect(html).not.toContain('aria-label="Soap"')
      expect(html.includes('Take it all off')).toBe(room === 'bedroom')
      expect(html).not.toContain('data-testid="trash-can"')
      expect(html.includes('aria-label="Open wardrobe"')).toBe(room === 'bedroom')
      expect(html.includes('aria-label="Open dresser"')).toBe(room === 'bedroom')
      expect(html).not.toContain('>Outfits</h3>')
      expect(html).not.toContain('aria-label="Clips"')
      for (const snack of [...FOODS, ...DRINKS]) expect(html.includes(`data-item="${snack}"`)).toBe(room === 'kitchen')
      expect(html.includes('data-testid="resident-canvas"')).toBe(room === 'kitchen')
      expect(html).not.toContain('aria-label="Radio"')
      expect(html).not.toContain('class="disco"')
      expect(html).not.toContain('aria-label="Camera"')
      expect(html.includes('data-item="plush-sleepy-capy"')).toBe(room === 'bedroom')
      expect(html).not.toContain('data-item="plush-bear"')
      expect(html).not.toContain('data-item="plush-bunny"')
    }
  })
  it('restores the bedroom plush on a paw or next to its sleeping holder, never twice', () => {
    const saved = freshSave()
    saved.home.room = 'bedroom'
    saved.locations.mochi = 'bedroom'
    saved.home.plushies = { 'sleepy-capy': 'mochi' }
    vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(saved) })
    for (const napping of [false, true]) {
      saved.home.sleepers = napping ? ['mochi'] : []
      const html = renderToStaticMarkup(<App />)
      expect(html).not.toContain('data-item="plush-sleepy-capy"')
      expect(count(html, 'aria-label="Sleepy capybara plushie, held by Mochi"')).toBe(1)
      expect(html.includes('class="held-plush-art"')).toBe(!napping)
    }
  })
  it('shows only this room\'s lamps and lights only the ones left on in the save', () => {
    const saved = freshSave()
    saved.home.lampsOff = ['floor', 'bedside']
    vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(saved) })
    for (const [room, expected] of [
      ['living-room', [['Floor lamp', false], ['Table lamp', true]]], ['bedroom', [['Bedside lamp', false]]],
      ['bathroom', [['Bathroom mirror lamp', true]]], ['kitchen', [['Kitchen pendant lamp', true]]],
    ] as const) {
      saved.home.room = room
      const html = renderToStaticMarkup(<App />)
      const switches = [...html.matchAll(/<button[^>]*class="wardrobe-door lamp-switch"[^>]*aria-label="([^"]+)"[^>]*aria-pressed="(\w+)"[^>]*>(.*?)<\/button>/gs)]
      expect(switches.map(([, label, pressed, art]) => [label, pressed === 'true', art.includes('room-lamp-glow')])).toEqual(expected.map(([label, on]) => [label, on, on]))
    }
  })
  it('restores only residents of this room alongside the selected editable friend', () => {
    const saved = freshSave()
    saved.active = 'cocoa'
    saved.home.room = 'bathroom'
    saved.locations = { ...saved.locations, cocoa: 'bathroom', biscuit: 'bathroom', mochi: 'kitchen' }
    saved.looks.biscuit.hat = 'witch'
    vi.stubGlobal('localStorage', {
      getItem: () => JSON.stringify(saved),
      setItem: () => {},
    })
    const html = renderToStaticMarkup(<App />)
    expect(html).toContain('aria-label="Cocoa. Pick a tool to style the hair.')
    expect(html).not.toContain('data-resident="mochi"')
    expect(html).toContain('Choose Biscuit in the room')
    expect(html).toContain('data-hat="witch"')
    expect(html).not.toContain('Choose Cocoa in the room')
  })
  it('offers every saved friend in the roster, with their current look, location and appropriate actions', () => {
    const saved = freshSave()
    saved.looks.biscuit.hat = 'witch'
    saved.locations.biscuit = 'bedroom'
    const html = renderToStaticMarkup(<CharacterRoster room="living-room" active="mochi" locations={saved.locations} looks={saved.looks} onChoose={() => {}} onRemove={() => {}} />)
    for (const label of ['Select Mochi', 'Remove Mochi from this room', 'Bring Biscuit here', 'Bring Cocoa here', 'Bring Matcha here', 'Bring Truffle here']) expect(html).toContain(label)
    for (const marker of ['data-hat="witch"', 'Bedroom', 'Not in a room']) expect(html).toContain(marker)
    expect(html).not.toContain('Remove Biscuit')
  })
  it('shows an empty room without editing a friend who is elsewhere', () => {
    const saved = freshSave()
    saved.home.room = 'bathroom'
    vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(saved) })
    const html = renderToStaticMarkup(<App />)
    expect(html).toContain('Empty bathroom')
    expect(html).toMatch(/<button\b[^>]*aria-label="Start shower"[^>]*>/)
    expect(html).not.toContain('class="shower-water"')
    expect(html).toContain('Character Select')
    for (const marker of ['data-resident=', 'styling-canvas', 'Do all the hair', 'Room tools and activities']) expect(html).not.toContain(marker)
  })
  it('keeps the kitchen status quiet until a friend is fed, then announces the recipient', () => {
    const rooms = renderToStaticMarkup(<RoomNavigation room="kitchen" onRoom={() => {}} />)
    expect(rooms).toContain('aria-pressed="true"')
    expect(rooms).toContain('Kitchen')
    expect(rooms).toContain('Living room')
    const kitchen = renderToStaticMarkup(<ActivityStatus home={{ ...freshHome(), room: 'kitchen' }} resident="mochi" />)
    expect(kitchen).toContain('role="status"></p>')
    const fed = renderToStaticMarkup(<ActivityStatus
      home={{ ...freshHome(), room: 'kitchen', activity: { kind: 'feed', resident: 'mochi', snack: 'apple-slices' } }}
      resident="cocoa"
    />)
    expect(fed).toContain('Mochi enjoyed Apple slices!')
  })
  it('restores a sleeping friend under the quilt without putting the selected friend to sleep', () => {
    const saved = freshSave()
    saved.home = { ...saved.home, room: 'bedroom', sleepers: ['cocoa'], activity: { kind: 'nap', resident: 'cocoa' } }
    saved.locations.mochi = saved.locations.cocoa = 'bedroom'
    vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(saved) })
    const html = renderToStaticMarkup(<App />)
    expect(html).toContain('Cocoa is tucked in for a nap.')
    expect(html.match(/class="eyes eyes-asleep"/g)).toHaveLength(1)
    expect(html).toContain('clip-path="url(#bed-above-quilt)"')
    expect(html).not.toContain('Take a little nap')
    expect(html).not.toContain('Read a bedtime story')
  })
  it.each([
    ['bedroom', 'story', 'bedtime story'],
    ['bathroom', 'bath', 'bubble bath'],
  ] as const)('opens an older %s save without offering or announcing its retired %s activity', (room, kind, retiredText) => {
    const saved = freshSave()
    saved.home = { ...saved.home, room, activity: { kind, resident: 'cocoa' } }
    saved.active = 'cocoa'
    saved.locations.cocoa = room
    vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(saved) })
    const html = renderToStaticMarkup(<App />)
    expect(html).toContain(`data-room="${room}"`)
    expect(html).toContain('data-resident="cocoa"')
    expect(html).toContain('role="status"></p>')
    expect(html).not.toContain(retiredText)
  })
  it('shows the chosen snack and a replayable eating reaction only while feeding', () => {
    const look = createLook('mochi')
    const idle = renderToStaticMarkup(<Capybara look={look} className="studio-capy" />)
    expect(idle).not.toContain('data-eating=')
    for (const snack of FOODS) {
      const eating = renderToStaticMarkup(<Capybara look={look} className="studio-capy" eating={snack} eatBeat={1} />)
      expect(eating).toContain(`data-eating="${snack}"`)
      expect(eating).toContain('eat-beat-1')
      expect(eating).toContain('Yum!')
      expect(eating).toContain('munch-crumbs')
      expect(eating).toContain('feeding-spoon')
      expect(eating).not.toContain('cup-liquid')
    }
    for (const drink of DRINKS) {
      const sipping = renderToStaticMarkup(<Capybara look={look} className="studio-capy" eating={drink} />)
      expect(sipping).toContain(`data-eating="${drink}"`)
      expect(sipping).toContain('cup-liquid')
      expect(sipping).toContain('Aah!')
      expect(sipping).not.toContain('munch-crumbs')
    }
  })
  it('looks delighted to be carried, paddling both feet with their polish, and leaves its shadow on the floor', () => {
    const look = createLook('mochi')
    const standing = renderToStaticMarkup(<Capybara look={look} className="studio-capy" />)
    const carried = renderToStaticMarkup(<Capybara look={look} className="studio-capy" carried />)
    expect(standing).not.toContain('Wheee!')
    expect(standing).toContain('cy="483"')
    expect(carried).toContain('class="studio-capy mood-wheee carried"')
    expect(carried).toContain('>Wheee!</text>')
    expect(carried).toContain('mouth-giggle')
    expect(carried).not.toContain('cy="483"')
    // Each foot's fur and toenails share a paddling group.
    for (const side of ['left', 'right']) expect(carried.split(`class="foot foot-${side}"`).length - 1).toBe(2)
    // Near the right wall the bubble moves to the left of the head, mirrored so its tail still points at the face.
    expect(carried).not.toContain('bubble-left')
    const nearWall = renderToStaticMarkup(<Capybara look={look} carried bubbleSide="left" />)
    expect(nearWall).toContain('<g transform="translate(34 128)"><g class="reaction-bubble bubble-left"><path')
    expect(nearWall).toContain('transform="matrix(-1 0 0 1 108 0)"')
    const poked = renderToStaticMarkup(<Capybara look={look} className="studio-capy" carried mood="boop" />)
    expect(poked).toContain('>Boing!</text>')
    expect(poked).not.toContain('Wheee!')
  })
  it('keeps both residents visible in the compact room over the nail close-up, but not the away friend', () => {
    const html = renderToStaticMarkup(<RoomResidents active="cocoa" residents={['mochi', 'cocoa']} positions={undefined} movable looks={createLooks()} onSelect={() => {}} onMove={() => {}} />)
    expect(html).toContain('Choose Mochi in the room')
    expect(html).toContain('Choose Cocoa in the room')
    expect(html).not.toContain('Choose Biscuit in the room')
    for (const name of ['Cocoa', 'Mochi']) expect(html).toContain(`aria-description="Tap to choose. Use the arrow keys to move.">${name}</button>`)
  })
  it('keeps every friend still while a tool or clip is in hand, and says how to move them again', () => {
    const html = renderToStaticMarkup(<RoomResidents active="cocoa" residents={['mochi', 'cocoa']} positions={undefined} movable={false} looks={createLooks()} onSelect={() => {}} onMove={() => {}} />)
    expect(html).not.toContain('data-movable="true"')
    expect(html.split('Put down the tool or clip to move.').length - 1).toBe(2)
  })
  it('shows just the game: no welcome banner or footer, with help still one tap away in the header', () => {
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} })
    const html = renderToStaticMarkup(<App />)
    for (const extra of ['Good hair.', 'Made for little hands', 'No scores. No rush.', 'Your very own little salon', 'happy place', "Let's make some magic."]) {
      expect(html).not.toContain(extra)
    }
    expect(html).not.toContain('<footer')
    expect(html).not.toContain('class="studio-tip"')
    const help = html.indexOf('aria-label="How to play"')
    expect(help).toBeGreaterThan(0)
    expect(help).toBeLessThan(html.indexOf('</header>'))
  })
  it('renders each lock independently with the hat, glasses, headband and clips being worn, glasses under the hair and the rest on top', () => {
    const look = createLook('cocoa')
    const before = renderToStaticMarkup(<Capybara look={look} />)
    expect(before).not.toMatch(/data-(hat|glasses|headband|clip)=/)
    const clips: Clip[] = [{ kind: 'heart', x: 290, y: 150, strand: 4, step: 12 }, { kind: 'butterfly', x: 250, y: 400 }]
    Object.assign(look, { hat: 'crown', glasses: 'round', headband: 'flowers', clips })
    const after = renderToStaticMarkup(<Capybara look={look} />)
    expect((after.match(/data-strand=/g) ?? []).length).toBe(STRAND_COUNT)
    expect(after).toContain('#efd080')
    const firstStrand = after.indexOf('data-strand=')
    expect(after.indexOf('data-glasses="round"')).toBeLessThan(firstStrand)
    for (const worn of ['data-headband="flowers"', 'data-hat="crown"', 'data-clip="heart"', 'data-clip="butterfly"']) expect(after.indexOf(worn)).toBeGreaterThan(firstStrand)
    const grip = strandPoints(look.hair[4], 4)[12]
    expect(after).toContain(`data-clip="heart" class="clip" transform="translate(${Math.round(grip.x * 10) / 10} ${Math.round(grip.y * 10) / 10})`)
    expect(after).toContain('data-clip="butterfly" class="clip" transform="translate(250 400)')
    const carried = renderToStaticMarkup(<Capybara look={look} lifted={{ item: 1, x: 480, y: 30, away: true }} />)
    expect(carried).toContain('data-clip="butterfly" class="clip lifted away" transform="translate(480 30)')
  })
  it('draws the hat, glasses and headband where they were moved, glasses pushed up going over the hair, and whatever is carried on top', () => {
    const look: Look = { ...createLook('mochi'), hat: 'crown', glasses: 'round', headband: 'flowers', clips: [{ kind: 'heart', x: 250, y: 400 }] }
    const worn = (html: string, slot: string) => html.match(new RegExp(`data-${slot}="[a-z]+" class="([a-z ]+)" pointer-events="none"(?: transform="translate\\(([\\d.-]+) ([\\d.-]+)\\)")?>`))?.slice(1)
    const strands = (html: string) => html.indexOf('data-strand=')
    const usual = renderToStaticMarkup(<Capybara look={look} />)
    expect(worn(usual, 'hat')).toEqual(['worn', '250', String(hatBase(look))])
    expect(worn(usual, 'glasses')).toEqual(['worn', undefined, undefined])
    expect(worn(usual, 'headband')).toEqual(['worn', undefined, undefined])
    const band = usualSpot(look, 'headband')
    const moved = renderToStaticMarkup(<Capybara look={{ ...look, placed: { hat: { x: 320, y: 180 }, glasses: { x: 262, y: 280 }, headband: { x: 236, y: band.y + 10 } } }} />)
    expect(worn(moved, 'hat')).toEqual(['worn', '320', '180'])
    expect(worn(moved, 'glasses')).toEqual(['worn', '12', '15'])
    expect(worn(moved, 'headband')).toEqual(['worn', '-14', '10'])
    expect(moved.indexOf('data-glasses=')).toBeLessThan(strands(moved))
    const pushedUp = renderToStaticMarkup(<Capybara look={{ ...look, placed: { glasses: { x: 250, y: 170 } } }} />)
    expect(worn(pushedUp, 'glasses')).toEqual(['worn', '0', '-95'])
    expect(pushedUp.indexOf('data-glasses=')).toBeGreaterThan(strands(pushedUp))
    const carried = renderToStaticMarkup(<Capybara look={look} lifted={{ item: 'glasses', x: 470, y: 60, away: true }} />)
    expect(worn(carried, 'glasses')).toEqual(['worn lifted away', '220', '-205'])
    expect(carried.indexOf('data-glasses=')).toBeGreaterThan(carried.indexOf('data-clip='))
    expect(worn(renderToStaticMarkup(<Capybara look={look} lifted={{ item: 'hat', x: 300, y: 120, away: false }} />), 'hat')).toEqual(['worn lifted', '300', '120'])
  })
  it('renders persistent lather only on soaped locks, in the studio and in portraits', () => {
    const look = createLook('mochi')
    expect(renderToStaticMarkup(<Capybara look={look} />)).not.toContain('data-soap-strand=')
    look.hair[3] = { ...look.hair[3], bendX: 60, bendY: -40, soapy: true }
    look.hair[7].soapy = true
    for (const portrait of [false, true]) {
      const html = renderToStaticMarkup(<Capybara look={look} portrait={portrait} />)
      expect((html.match(/data-soap-strand=/g) ?? []).length).toBe(2)
      expect(html).toContain('data-soap-strand="3"')
      expect(html).toContain('data-soap-strand="7"')
      expect(html).not.toContain('data-soap-strand="2"')
    }
    look.hair[3].soapy = false
    expect(renderToStaticMarkup(<Capybara look={look} />)).not.toContain('data-soap-strand="3"')
  })
  it('shows damp hair and water drops, then removes them when dry without removing soap', () => {
    const look = createLook('mochi')
    look.hair[4] = { ...look.hair[4], wetness: 1, soapy: true }
    const wet = renderToStaticMarkup(<Capybara look={look} />)
    expect(wet).toContain('data-water-drop="4"')
    look.hair[4].wetness = 0
    const dry = renderToStaticMarkup(<Capybara look={look} />)
    expect(dry).not.toContain('data-water-drop="4"')
    expect(dry).toContain('data-soap-strand="4"')
  })
  it('paints a damp strand with no more strokes than a dry one, only cooler and shinier', () => {
    const look = createLook('mochi')
    const strand = (html: string) => /<g data-strand="1"[^>]*>(.*?)<\/g>/.exec(html)![1]
    const dry = strand(renderToStaticMarkup(<Capybara look={look} />))
    look.hair[1] = { ...look.hair[1], wetness: 1 }
    const wet = strand(renderToStaticMarkup(<Capybara look={look} />))
    expect(wet.match(/<path/g)).toHaveLength(dry.match(/<path/g)!.length)
    expect(wet).toContain(`stroke="${mixColor('#eb9c95', '#35546a', 0.4)}"`)
    expect(dry).not.toContain('#35546a')
  })
  it('draws a scalp cover under the strands that takes on the hair color, soap and dampness', () => {
    const look = createLook('mochi')
    const plain = renderToStaticMarkup(<Capybara look={look} />)
    expect(plain.indexOf('data-testid="scalp-cap"')).toBeGreaterThan(0)
    expect(plain.indexOf('data-testid="scalp-cap"')).toBeLessThan(plain.indexOf('class="hair"'))
    expect(plain).toContain('stop-color="#eb9c95"')
    expect(plain).not.toContain('data-soap-scalp=')
    expect(plain).not.toContain('scalp-wet')
    look.hair = look.hair.map((strand) => ({ ...strand, color: '#8cbfc4', wetness: 1, soapy: true }))
    const styled = renderToStaticMarkup(<Capybara look={look} />)
    expect(styled).toContain('stop-color="#8cbfc4"')
    expect(styled).not.toContain('stop-color="#eb9c95"')
    expect(styled).toContain('scalp-wet')
    expect((styled.match(/data-soap-scalp=/g) ?? []).length).toBe(11)
  })
  it('paints dipped, faded and rainbow locks with their own gradient and twinkles glitter on top', () => {
    const look = createLook('mochi')
    const strand = (html: string, index: number) => new RegExp(`<g data-strand="${index}"[^>]*>(.*?)</g>`).exec(html)![1]
    const plain = renderToStaticMarkup(<Capybara look={look} />)
    expect(plain).not.toContain('-dye-')
    expect(plain).not.toContain('data-glitter')
    look.hair[1] = { ...look.hair[1], color: '#abcdef', tip: '#f0d878' }
    look.hair[2] = { ...look.hair[2], tip: '#9fcb8b', fade: true }
    look.hair[3] = { ...look.hair[3], rainbow: true, glitter: true }
    const html = renderToStaticMarkup(<Capybara look={look} />)
    for (const index of [1, 2, 3]) expect(strand(html, index)).toMatch(new RegExp(`<linearGradient id="([^"]+-dye-${index})"[\\s\\S]*stroke="url\\(#\\1\\)"`))
    expect(strand(html, 1)).toContain('stop-color="#f0d878"')
    expect(strand(html, 2)).toContain('stop-color="#9fcb8b"')
    expect((strand(html, 3).match(/stop-color=/g) ?? []).length).toBe(6)
    expect((html.match(/data-glitter-dust=/g) ?? []).length).toBe(1)
    expect(strand(html, 3)).toContain('data-glitter')
    // The twinkle animates the sparkle's transform, which would throw away a position set on the sparkle itself.
    const glittered = renderToStaticMarkup(<Capybara look={{ ...look, hair: look.hair.map((s) => ({ ...s, glitter: true })) }} />)
    expect(glittered.match(/<[^>]*class="glitter"[^>]*>/g)!.filter((sparkle) => sparkle.includes('transform='))).toEqual([])
    expect(glittered).toMatch(/<g transform="translate\([\d.]+ [\d.]+\)"><path data-glitter="\d+" class="glitter"/)
    expect(strand(html, 4)).not.toContain('url(#')
  })
  it('draws curly hair as a longer, winding stroke than straight hair, with no extra strokes to paint', () => {
    const look = createLook('mochi')
    const strand = (html: string) => /<g data-strand="1"[^>]*>(.*?)<\/g>/.exec(html)![1]
    const segments = (html: string) => (/ d="([^"]*)"/.exec(html)![1].match(/L/g) ?? []).length
    const straight = strand(renderToStaticMarkup(<Capybara look={look} />))
    look.hair[1] = { ...look.hair[1], curl: 1 }
    const curly = strand(renderToStaticMarkup(<Capybara look={look} />))
    expect(segments(curly)).toBeGreaterThanOrEqual(segments(straight) * 2)
    expect(curly.match(/<path/g)).toHaveLength(straight.match(/<path/g)!.length)
  })
  it('draws a shaved lock as nothing and lets the head show only where the hair has been cut away', () => {
    const look = createLook('mochi')
    const full = renderToStaticMarkup(<Capybara look={look} />)
    expect(full).not.toContain('<mask')
    look.hair[4] = { length: MIN_LENGTH, color: look.hair[4].color, curl: 0, flow: 0.3 }
    const patchy = renderToStaticMarkup(<Capybara look={look} />)
    expect(patchy).not.toContain('data-strand="4"')
    expect((patchy.match(/data-strand=/g) ?? []).length).toBe(STRAND_COUNT - 1)
    expect(patchy).toContain('<mask')
    look.hair = look.hair.map((strand) => ({ length: MIN_LENGTH, color: strand.color, curl: 0, flow: strand.flow }))
    for (const portrait of [false, true]) {
      const shaved = renderToStaticMarkup(<Capybara look={look} portrait={portrait} />)
      expect(shaved).not.toContain('data-strand=')
      expect(shaved).toContain('data-testid="scalp-cap"')
    }
  })
  it('draws the dryer stream only while it is blowing, turned to face the way it blows', () => {
    const look = createLook('mochi')
    expect(renderToStaticMarkup(<Capybara look={look} />)).not.toContain('data-testid="airflow"')
    const right = renderToStaticMarkup(<Capybara look={look} airflow={{ nozzle: { x: 120, y: 200 }, direction: { x: 1, y: 0 } }} />)
    expect(right).toContain('data-testid="airflow"')
    expect(right).toContain('translate(120 200) rotate(0)')
    expect(right).not.toContain('scale(1 -1)')
    const left = renderToStaticMarkup(<Capybara look={look} airflow={{ nozzle: { x: 380, y: 200 }, direction: { x: -1, y: 0 } }} />)
    expect(left).toContain('translate(380 200) rotate(180)')
    expect(left).toContain('scale(1 -1)')
  })
  it('draws the spray only while spraying, with the bottle turned to face the way it sprays', () => {
    const look = createLook('mochi')
    expect(renderToStaticMarkup(<Capybara look={look} />)).not.toContain('data-testid="spray"')
    const right = renderToStaticMarkup(<Capybara look={look} spray={{ nozzle: { x: 120, y: 200 }, target: { x: 220, y: 200 } }} />)
    expect(right).toContain('data-testid="spray"')
    expect(right).toContain('translate(120 200) rotate(0)')
    expect(right).not.toContain('scale(1 -1)')
    const left = renderToStaticMarkup(<Capybara look={look} spray={{ nozzle: { x: 380, y: 200 }, target: { x: 280, y: 200 } }} />)
    expect(left).toContain('translate(380 200) rotate(180)')
    expect(left).toContain('scale(1 -1)')
  })
  it('shows how the capybara feels: blinking when calm, a new face for each mood, and water flying when it shakes off', () => {
    const look = createLook('mochi')
    const face = (mood?: Mood) => renderToStaticMarkup(<Capybara look={look} mood={mood} className="studio-capy" />)
    const calm = face()
    expect(calm).toContain('class="studio-capy"')
    expect(calm).toContain('eyes-open')
    expect(calm).not.toContain('joy-sparkles')
    const moods: Mood[] = ['happy', 'giggle', 'squint', 'shake', 'breeze', 'surprised']
    const faces = moods.map((mood) => face(mood))
    faces.forEach((markup, index) => {
      expect(markup).toContain(`class="studio-capy mood-${moods[index]}"`)
      expect(markup).not.toContain('eyes-open')
    })
    expect(new Set([calm, ...faces]).size).toBe(moods.length + 1)
    expect(face('giggle')).toContain('mouth-giggle')
    expect(face('surprised')).toContain('mouth-surprised')
    expect(face('squint')).not.toContain('shake-drops')
    expect(face('shake')).toContain('shake-drops')
    for (const mood of ['happy', 'giggle', 'breeze'] as const) expect(face(mood)).toContain('joy-sparkles')
    for (const side of ['ear-left', 'ear-right']) expect(calm).toContain(side)
  })
  it('flinches, sneezes, jiggles and giggles when poked or tickled, saying so in a speech bubble', () => {
    const look = createLook('mochi')
    const face = (mood: Mood, beat?: number) => renderToStaticMarkup(<Capybara look={look} mood={mood} beat={beat} className="studio-capy" />)
    const words: Record<Reaction, string> = { 'poked-left': 'Hey!', 'poked-right': 'Hey!', sneeze: 'Achoo!', boop: 'Boing!', ticklish: 'Hee hee!' }
    const faces = REACTION_KINDS.map((reaction) => face(reaction))
    faces.forEach((markup, index) => {
      const reaction = REACTION_KINDS[index]
      expect(markup).toContain(`class="studio-capy mood-${reaction} beat-0"`)
      expect(markup).toContain(`data-reaction="${reaction}"`)
      expect(markup).toContain(`>${words[reaction]}</text>`)
      expect(markup).not.toContain('eyes-open')
    })
    expect(new Set(faces).size).toBe(REACTION_KINDS.length)
    expect(face('sneeze')).toContain('sneeze-puffs')
    expect(face('poked-right')).toContain('poke-stars')
    // Poking again switches to the other copy of the animation so it starts over.
    expect(face('boop', 3)).toContain('class="studio-capy mood-boop beat-1"')
    expect(face('happy', 3)).toContain('class="studio-capy mood-happy"')
    expect(face('happy')).not.toContain('data-reaction')
  })
})

// Walks what a component returns, without rendering it, to find the buttons a child could tap.
function buttonsIn(node: ReactNode): ReactElement<{ onClick: () => void, 'aria-label'?: string }>[] {
  if (Array.isArray(node)) return node.flatMap(buttonsIn)
  if (!isValidElement<{ children?: ReactNode }>(node)) return []
  return node.type === 'button' ? [node as ReactElement<{ onClick: () => void, 'aria-label'?: string }>] : buttonsIn(node.props.children)
}

describe('dress-up outfits', () => {
  const wearing = (outfit: Outfit, character: CharacterId = 'mochi') => renderToStaticMarkup(<Capybara look={{ ...createLook(character), outfit }} />)
  const idsIn = (html: string, attribute: RegExp) => [...html.matchAll(attribute)].map(([, id]) => id)

  // 84 full drawings of the capybara take most of the default 5 seconds, so a busy machine needs longer.
  it('draws every outfit differently on every friend, with the same hair and head over the top', { timeout: 20_000 }, () => {
    for (const { id } of CHARACTERS) {
      const drawn = OUTFITS.map((outfit) => wearing(outfit, id))
      expect(new Set(drawn).size).toBe(OUTFITS.length)
      expect(drawn.filter((html) => (html.match(/data-strand=/g) ?? []).length === STRAND_COUNT && html.includes('data-testid="scalp-cap"'))).toHaveLength(OUTFITS.length)
    }
  })
  it('defines every gradient an outfit paints with, once, so no cloth is left unpainted', () => {
    for (const outfit of OUTFITS) {
      const html = wearing(outfit)
      const defined = idsIn(html, / id="([^"]+)"/g)
      expect(new Set(defined).size, `${outfit} repeats an id`).toBe(defined.length)
      expect(idsIn(html, /url\(#([^)]+)\)/g).filter((id) => !defined.includes(id)), `${outfit} paints with a missing id`).toEqual([])
    }
  })
  it('keeps the capes of different capybaras on the page apart, as in the studio and the friend cards', () => {
    const html = renderToStaticMarkup(<><Capybara look={createLook('mochi')} /><Capybara look={createLook('cocoa')} portrait /></>)
    const defined = idsIn(html, / id="([^"]+)"/g)
    expect(defined.filter((id) => id.endsWith('-cape'))).toHaveLength(2)
    expect(new Set(defined).size).toBe(defined.length)
  })
  it('draws a small picture of every outfit for its button, each with its own name', () => {
    const icons = OUTFITS.map((outfit) => renderToStaticMarkup(<OutfitIcon outfit={outfit} />))
    expect(new Set(icons).size).toBe(OUTFITS.length)
    expect(icons.filter((html) => html.includes('class="outfit-icon"') && html.includes('aria-hidden="true"'))).toHaveLength(OUTFITS.length)
    const names = OUTFITS.map((outfit) => OUTFIT_LABELS[outfit].trim())
    expect(names.every(Boolean)).toBe(true)
    expect(new Set(names).size).toBe(OUTFITS.length)
  })
  it('floats the halo just above the hair, or above the hat wherever it has been moved, without leaving the picture', () => {
    const haloAt = (hat: Look['hat'], length: number, placed?: Look['placed']) => {
      const look: Look = { ...createLook('cocoa'), headband: 'halo', hat, placed }
      look.hair = look.hair.map((strand) => ({ ...strand, length }))
      const shift = renderToStaticMarkup(<Capybara look={look} />).match(/data-headband="halo" class="worn" pointer-events="none"(?: transform="translate\((-?[\d.]+) (-?[\d.]+)\)")?>/)
      expect(shift).not.toBeNull()
      return shift?.[1] ? [Number(shift[1]), Number(shift[2])] : [0, 0]
    }
    expect(haloAt('none', MIN_LENGTH)).toEqual([0, 0])
    expect(haloAt('none', 1)[1]).toBeLessThan(0)
    expect(haloAt('party', MIN_LENGTH)[1]).toBeLessThan(haloAt('tiara', MIN_LENGTH)[1])
    expect(haloAt('tiara', MIN_LENGTH)[1]).toBeLessThan(0)
    expect(haloAt('chef', 1)).toEqual([0, 26 - 142])
    expect(haloAt('tiara', MIN_LENGTH, { hat: { x: 300, y: 260 } })).toEqual([50, 260 - 52 - 22 - 142])
    expect(haloAt('tiara', MIN_LENGTH, { hat: { x: 300, y: 260 }, headband: { x: 200, y: 100 } })).toEqual([-50, -42])
  })

  it('lists every clip, hat, pair of glasses, headband and outfit by name with its own picture, marking only what is being worn', () => {
    const look = { ...createLook('mochi'), outfit: 'wizard' as const, shoes: 'runners' as const, hat: 'party' as const, headband: 'bunny' as const, lashes: 'curly' as const, lipstick: 'gloss' as const }
    const html = wardrobeShelves.map(category => renderToStaticMarkup(<DressUpPanel category={category} look={look} name="Mochi" clip="daisy" onClip={() => {}} onWear={() => {}} dispatch={() => {}} />)).join('')
    expect(html).not.toContain('aria-label="Fake eyelashes"')
    const tiles = [...html.matchAll(/aria-pressed="(true|false)"[^>]*>[\s\S]*?<span class="tool-label">([^<]+)<\/span>/g)].map(([, pressed, label]) => [label, pressed === 'true'] as const)
    const wearables = [...BRACELETS, ...NECKLACES, ...HATS, ...GLASSES, ...HEADBANDS].filter((item) => item !== 'none')
    expect(tiles.map(([label]) => label)).toEqual([
      ...CLIP_KINDS.map((kind) => CLIP_LABELS[kind]),
      ...BRACELETS.slice(1).map(item => BRACELET_LABELS[item]), ...NECKLACES.slice(1).map(item => NECKLACE_LABELS[item]),
      ...HATS.slice(1).map((hat) => HAT_LABELS[hat]), ...GLASSES.slice(1).map((glasses) => GLASSES_LABELS[glasses]), ...HEADBANDS.slice(1).map((headband) => HEADBAND_LABELS[headband]),
      ...OUTFITS.map((outfit) => OUTFIT_LABELS[outfit]),
      ...shoePairs.map(pair => SHOE_LABELS[pair]),
    ])
    expect(new Set(tiles.map(([label]) => label)).size).toBe(CLIP_KINDS.length + wearables.length + OUTFITS.length + shoePairs.length)
    expect(tiles.filter(([, worn]) => worn).map(([label]) => label)).toEqual(['Daisy', 'Party hat', 'Bunny ears', 'Wizard robe', 'Mint runners'])
    const icons = [...CLIP_KINDS.map((kind) => renderToStaticMarkup(<WearableIcon slot="clip" item={kind} />)),
      ...BRACELETS.slice(1).map(item => renderToStaticMarkup(<WearableIcon slot="bracelet" item={item} />)),
      ...NECKLACES.slice(1).map(item => renderToStaticMarkup(<WearableIcon slot="necklace" item={item} />)),
      ...HATS.slice(1).map((hat) => renderToStaticMarkup(<WearableIcon slot="hat" item={hat} />)),
      ...GLASSES.slice(1).map((glasses) => renderToStaticMarkup(<WearableIcon slot="glasses" item={glasses} />)),
      ...HEADBANDS.slice(1).map((headband) => renderToStaticMarkup(<WearableIcon slot="headband" item={headband} />)),
      ...(Object.keys(MAKEUP) as MakeupSlot[]).flatMap((slot) => MAKEUP[slot].slice(1).map((item) => renderToStaticMarkup(<MakeupIcon slot={slot} item={item} />)))]
    expect(new Set(icons).size).toBe(icons.length)
  })
  it('offers every lash, eyeshadow and lipstick plus the remover in the makeup case, leaves blush to its brush, and hands back the one chosen', () => {
    const onPick = vi.fn()
    const picker = <MakeupPicker job={{ kind: 'apply', slot: 'lipstick', item: 'gloss' }} onPick={onPick} />
    const tiles = [...renderToStaticMarkup(picker).matchAll(/aria-pressed="(true|false)"[^>]*>[\s\S]*?<span class="tool-label">([^<]+)<\/span>/g)].map(([, pressed, label]) => [label, pressed === 'true'] as const)
    expect(tiles.map(([label]) => label)).toEqual([
      ...LASHES.slice(1).map((lashes) => LASH_LABELS[lashes]), ...EYESHADOWS.slice(1).map((shadow) => EYESHADOW_LABELS[shadow]),
      ...LIPSTICKS.slice(1).map((lipstick) => LIPSTICK_LABELS[lipstick]), 'Remover pad',
    ])
    expect(tiles.filter(([, held]) => held).map(([label]) => label)).toEqual([LIPSTICK_LABELS.gloss])
    const chosen = buttonsIn(MakeupPicker({ job: null, onPick }))
    chosen.forEach(tile => tile.props.onClick())
    expect(onPick.mock.calls.map(([job]) => job)).toEqual([
      ...LASHES.slice(1).map((item) => ({ kind: 'apply', slot: 'lashes', item })), ...EYESHADOWS.slice(1).map((item) => ({ kind: 'apply', slot: 'eyeshadow', item })),
      ...LIPSTICKS.slice(1).map((item) => ({ kind: 'apply', slot: 'lipstick', item })),
      { kind: 'remove' },
    ])
  })
  it('puts a chosen blush straight onto the friend in the blush studio, and takes it off again', () => {
    const dispatch = vi.fn()
    const onBlush = vi.fn()
    const look = { ...createLook('mochi'), blush: 'peach' as const }
    const html = renderToStaticMarkup(<BlushModal look={look} canUndo dispatch={dispatch} onBlush={onBlush} />)
    expect(html).toContain('aria-label="Blush studio"')
    expect(html).toContain('data-blush="peach"')
    const tiles = [...html.matchAll(/aria-pressed="(true|false)"[^>]*>[\s\S]*?(?:<span class="tool-label">([^<]+)<\/span>|(No blush)<\/button>)/g)].map(([, pressed, label, none]) => [label ?? none, pressed === 'true'] as const)
    expect(tiles).toEqual([...BLUSHES.slice(1).map(blush => [BLUSH_LABELS[blush], blush === 'peach'] as const), ['No blush', false]])
    // The undo button comes first, then a tile for every blush, then "No blush".
    const buttons = buttonsIn(BlushModal({ look, canUndo: true, dispatch, onBlush }))
    expect(buttons).toHaveLength(BLUSHES.length + 1)
    buttons.slice(1).forEach(button => button.props.onClick())
    expect(dispatch.mock.calls.map(([action]) => action)).toEqual([...BLUSHES.slice(1), 'none'].map(item => ({ type: 'wear', slot: 'blush', item })))
    expect(onBlush.mock.calls.map(([item]) => item)).toEqual([...BLUSHES.slice(1), 'none'])
    buttons[0].props.onClick()
    expect(dispatch).toHaveBeenLastCalledWith({ type: 'undo' })
  })
  it('keeps outfits, hats and shoes in the wardrobe and the accessories in the dresser, with every shelf on exactly one of them', () => {
    const look = { ...createLook('mochi'), outfit: 'wizard' as const, hat: 'party' as const, glasses: 'stars' as const }
    const props = { name: 'Mochi', look, clip: null, onClip: () => {}, onWear: () => {}, dispatch: () => {} }
    const html = (furniture: Furniture) => renderToStaticMarkup(<Wardrobe furniture={furniture} {...props} />)
    const options = (furniture: Furniture) => [...html(furniture).matchAll(/<option[^>]*>([^<]+)<\/option>/g)].map(([, title]) => title)
    const tiles = (furniture: Furniture) => [...html(furniture).matchAll(/<span class="tool-label">([^<]+)<\/span>/g)].map(([, label]) => label)
    expect(options('wardrobe')).toEqual(['Outfits', 'Hats', 'Shoes'])
    expect(options('dresser')).toEqual(['Clips', 'Bracelets', 'Necklaces', 'Glasses', 'Headbands'])
    expect([...options('wardrobe'), ...options('dresser')].sort()).toEqual([...wardrobeShelves].sort())
    expect(html('wardrobe')).toContain('aria-label="Wardrobe category"')
    expect(html('dresser')).toContain('aria-label="Dresser category"')
    // Each opens on its first shelf, so no clothes show in the dresser and no jewelry or clips show in the wardrobe.
    expect(tiles('wardrobe')).toEqual(OUTFITS.map(outfit => OUTFIT_LABELS[outfit]))
    expect(tiles('dresser')).toEqual(CLIP_KINDS.map(kind => CLIP_LABELS[kind]))
    expect(FURNITURE_SHELVES.wardrobe.categories.map(category => renderToStaticMarkup(<DressUpPanel category={category} {...props} />)).join('')).not.toMatch(/aria-label="(Clips|Bracelets|Necklaces|Glasses|Headbands)"/)
    for (const category of FURNITURE_SHELVES.dresser.categories) expect(renderToStaticMarkup(<DressUpPanel category={category} {...props} />)).not.toMatch(/outfit-grid|aria-label="Hats"/)
  })
  it('opens the wardrobe from the wardrobe door and the dresser from the mirrored dresser', () => {
    const onOpen = vi.fn()
    const doors = buttonsIn(WardrobeDoors({ onOpen }))
    expect(doors.map(door => door.props['aria-label'])).toEqual(['Open wardrobe', 'Open dresser'])
    doors.forEach(door => door.props.onClick())
    expect(onOpen.mock.calls.map(([furniture]) => furniture)).toEqual(['wardrobe', 'dresser'])
  })
  it('puts on whatever is tapped, takes off what is already worn, and adds a tapped clip on a free spot until there are too many', () => {
    const dispatch = vi.fn()
    const onClip = vi.fn()
    const onWear = vi.fn()
    const look = { ...createLook('mochi'), hat: 'crown' as const, shoes: 'daisy-sandals' as const }
    const tiles = buttonsIn(wardrobeShelves.map(category => DressUpPanel({ category, look, name: 'Mochi', clip: null, onClip, onWear, dispatch })))
    tiles.forEach((tile) => tile.props.onClick())
    expect(onClip.mock.calls.map(([kind]) => kind)).toEqual([...CLIP_KINDS])
    expect(dispatch.mock.calls.map(([action]) => action)).toEqual([
      ...CLIP_KINDS.map((kind) => ({ type: 'clips', clips: [clipAt(look, kind, nextClipSpot(look))] })),
      ...BRACELETS.slice(1).map(item => ({ type: 'wear', slot: 'bracelet', item })),
      ...NECKLACES.slice(1).map(item => ({ type: 'wear', slot: 'necklace', item })),
      ...HATS.slice(1).map((item) => ({ type: 'wear', slot: 'hat', item: item === 'crown' ? 'none' : item })),
      ...GLASSES.slice(1).map((item) => ({ type: 'wear', slot: 'glasses', item })),
      ...HEADBANDS.slice(1).map((item) => ({ type: 'wear', slot: 'headband', item })),
      ...OUTFITS.map((outfit) => ({ type: 'outfit', outfit })),
      ...shoePairs.map(item => ({ type: 'wear', slot: 'shoes', item: item === look.shoes ? 'none' : item })),
    ])
    expect(onWear).toHaveBeenCalledTimes(dispatch.mock.calls.length)
    // Tapping the clip in hand puts it down instead of adding another.
    dispatch.mockClear()
    buttonsIn(DressUpPanel({ category: 'Clips', look, name: 'Mochi', clip: 'bow', onClip, onWear, dispatch }))[0].props.onClick()
    expect(onClip).toHaveBeenLastCalledWith(null)
    expect(dispatch).not.toHaveBeenCalled()
    const full = { ...look, clips: Array.from({ length: MAX_CLIPS }, (): Clip => ({ kind: 'star', x: 250, y: 400 })) }
    dispatch.mockClear()
    buttonsIn(DressUpPanel({ category: 'Clips', look: full, name: 'Mochi', clip: 'bow', onClip, onWear, dispatch }))[1].props.onClick()
    expect(onClip).toHaveBeenLastCalledWith('daisy')
    expect(dispatch).not.toHaveBeenCalled()
    expect(renderToStaticMarkup(<DressUpPanel category="Clips" look={full} name="Mochi" clip="bow" onClip={onClip} onWear={onWear} dispatch={dispatch} />)).toContain('Mochi has reached the limit of 12 clips.')
  })
  it('offers every spray color, plus rainbow and glitter, and hands back the paint that was chosen', () => {
    const onPick = vi.fn()
    const sprays = buttonsIn(SprayPicker({ onPick }))
    expect(sprays.map(button => button.props['aria-label']))
      .toEqual([...COLOR_NAMES, 'Rainbow', 'Glitter'].map(name => `${name} spray`))
    sprays[1].props.onClick()
    sprays[9].props.onClick()
    expect(onPick.mock.calls).toEqual([[COLORS[1]], [GLITTER]])
  })
  it('shows the beauty cabinet, with no panel in the way, the blush brush and polish bottle always in it, and a makeup tool only once it is taken out', () => {
    const noop = () => {}
    const cabinet = (extra: Partial<Parameters<typeof BathSupplies>[0]> = {}) => renderToStaticMarkup(<BathSupplies active="mochi" onWork={noop} onFlutter={noop} looks={createLooks()} graphics="high" fps={60}
      onToggle={noop} heldTool={null} onOpenSprays={noop} makeupJob={null} polish="Peony" blush="rosy" onOpenMakeup={noop} onMakeup={noop} onUseMakeup={noop} onPaintNails={noop} onBlush={noop} {...extra} />)
    const closed = cabinet()
    expect(closed).toContain('aria-label="Makeup case"')
    expect(closed).not.toContain('Nail polish basket')
    expect(closed).toContain('aria-label="Blush brush"')
    expect(closed).toContain('aria-label="Peony nail polish"')
    expect(closed).not.toContain('data-item="makeup-tool"')
    expect(cabinet({ makeupJob: { kind: 'apply', slot: 'lipstick', item: 'gloss' } })).toContain('aria-label="Makeup tool: Lip gloss"')
    expect(cabinet({ polish: null })).toContain('aria-label="Polish remover"')
  })
})

describe('makeup and lashes', () => {
  it('paints every kind of lashes, eyeshadow, blush and lipstick differently, on every shape of eye and mouth', () => {
    for (const lid of ['calm', 'wide', 'shut', 'happy'] as const) {
      const lids = [lid, lid] as const
      expect(new Set(LASHES.map((lashes) => renderToStaticMarkup(<LashArt lashes={lashes} lids={lids} />))).size).toBe(LASHES.length)
      expect(new Set(EYESHADOWS.map((eyeshadow) => renderToStaticMarkup(<EyeshadowArt eyeshadow={eyeshadow} lids={lids} id="t" />))).size).toBe(EYESHADOWS.length)
    }
    for (const shape of ['smile', 'giggle', 'surprised', 'sneeze', 'poked'] as LipShape[]) {
      expect(new Set(LIPSTICKS.map((lipstick) => renderToStaticMarkup(<LipstickArt lipstick={lipstick} shape={shape} />))).size).toBe(LIPSTICKS.length)
    }
    expect(new Set(BLUSHES.map((blush) => renderToStaticMarkup(<BlushArt blush={blush} id="t" />))).size).toBe(BLUSHES.length)
  })
  it('grows lashes up out of each eye, with the outermost one flicking toward the outer corner', () => {
    const shapes: (readonly [Lid, Lid])[] = [['calm', 'calm'], ['wide', 'wide'], ['happy', 'happy'], ['shut', 'shut'], ['shut', 'wide'], ['wide', 'shut']]
    for (const lids of shapes) {
      const lashes = [...renderToStaticMarkup(<LashArt lashes="long" lids={lids} />).matchAll(/d="M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)"/g)].map((match) => match.slice(1).map(Number))
      expect(lashes).toHaveLength(6)
      for (const [, y, , tipY] of lashes) expect(tipY, lids.join()).toBeLessThan(y)
      expect(lashes[0][2], lids.join()).toBeLessThan(lashes[0][0])
      expect(lashes[3][2], lids.join()).toBeGreaterThan(lashes[3][0])
    }
  })
  it('wears its makeup in every mood, with the eyeshadow under the eyes and the lashes inside them so they blink along', () => {
    const plain = createLook('cocoa')
    const madeUp: Look = { ...plain, lashes: 'sparkle', eyeshadow: 'rainbow', blush: 'rosy', lipstick: 'glitter' }
    for (const mood of ['calm', 'happy', 'giggle', 'squint', 'surprised', 'sneeze', 'poked-left'] as const) {
      const html = renderToStaticMarkup(<Capybara look={madeUp} mood={mood} />)
      const eyes = html.indexOf('<g class="eyes ')
      expect(html.indexOf('data-eyeshadow="rainbow"'), mood).toBeGreaterThan(-1)
      expect(html.indexOf('data-eyeshadow="rainbow"'), mood).toBeLessThan(eyes)
      expect(html.indexOf('data-lashes="sparkle"'), mood).toBeGreaterThan(eyes)
      expect(html.indexOf('data-lashes="sparkle"'), mood).toBeLessThan(html.indexOf('d="m189 247 12-2'))
      expect(html, mood).toContain('data-blush="rosy"')
      expect(html, mood).toContain('data-lipstick="glitter"')
      const defined = [...html.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id)
      expect(new Set(defined).size).toBe(defined.length)
      expect([...html.matchAll(/url\(#([^)]+)\)/g)].map(([, id]) => id).filter((id) => !defined.includes(id))).toEqual([])
      expect(renderToStaticMarkup(<Capybara look={plain} mood={mood} />)).not.toMatch(/data-(lashes|eyeshadow|blush|lipstick)=/)
    }
  })
})

describe('photo booth', () => {
  const look = createLook('mochi')
  const cocoa = createLook('cocoa')
  const biscuit = createLook('biscuit')
  const base = freshScene()
  const shot = (scene: Partial<Scene> = {}, others: Look[] = []) => renderToStaticMarkup(<PhotoScene look={look} others={others} scene={{ ...base, ...scene }} />)
  const idsIn = (html: string, attribute: RegExp) => [...html.matchAll(attribute)].map(([, id]) => id)
  const times = (html: string, marker: string) => html.split(marker).length - 1
  const tilesIn = (html: string) => [...html.matchAll(/<button class="tool-button([^"]*)"([^>]*)>[\s\S]*?<span class="tool-label">([^<]+)<\/span>/g)]
    .map(([, classes, rest, label]) => ({ label: label.replace(/&amp;/g, '&'), chosen: classes.includes('selected'), disabled: rest.includes('disabled') }))
  const labelsIn = (html: string) => tilesIn(html).map(({ label }) => label)
  const chosenIn = (html: string) => tilesIn(html).filter(({ chosen }) => chosen).map(({ label }) => label)
  const controls = (tab: BoothTab, scene: Scene = base, extra: { selected?: number | null } = {}) => renderToStaticMarkup(
    <BoothControls looks={createLooks()} active="mochi" scene={scene} tab={tab} sticker="paw" selected={extra.selected ?? null}
      onTab={() => {}} onScene={() => {}} onSticker={() => {}} onSelect={() => {}} onSound={() => {}} />)
  const tapped = (tab: BoothTab, scene: Scene, selected: number | null = null) => {
    const calls = { onTab: vi.fn(), onScene: vi.fn(), onSticker: vi.fn(), onSelect: vi.fn(), onSound: vi.fn() }
    const buttons = buttonsIn(BoothControls({ looks: createLooks(), active: 'mochi', scene, tab, sticker: 'paw', selected, ...calls }))
    return { calls, tabs: buttons.slice(0, BOOTH_TABS.length), panel: buttons.slice(BOOTH_TABS.length) }
  }

  it('draws every background, frame, color look, effect and caption style differently, painting only with ids it defines', () => {
    const cast: Member[] = [{ id: 'mochi' }, { id: 'cocoa' }, { id: 'biscuit' }]
    const variants = {
      backgrounds: BACKGROUNDS.map((background) => shot({ background })),
      frames: FRAMES.map((frame) => shot({ frame })),
      filters: FILTERS.map((filter) => shot({ filter })),
      effects: EFFECTS.map((effect) => shot({ effect })),
      captions: CAPTION_STYLES.map((captionStyle) => shot({ caption: 'Best day', captionStyle })),
      group: [shot({ cast, filter: 'dreamy', effect: 'bokeh' }, [cocoa, biscuit])],
    }
    for (const [name, pictures] of Object.entries(variants)) {
      expect(new Set(pictures).size, name).toBe(pictures.length)
      for (const html of pictures) {
        const defined = idsIn(html, / id="([^"]+)"/g)
        expect(new Set(defined).size, name).toBe(defined.length)
        expect(idsIn(html, /url\(#([^)]+)\)/g).filter((id) => !defined.includes(id)), name).toEqual([])
      }
    }
  })
  it('poses the capybara with the chosen face, then paints the color look, effect, frame, words and stickers on top in that order', () => {
    expect(shot({ face: 'calm' })).not.toContain('mood-')
    for (const face of FACES.slice(1)) expect(shot({ face })).toContain(`mood-${face}`)
    expect(shot()).not.toMatch(/data-(filter|effect|caption)=/)
    const html = shot({ filter: 'vivid', effect: 'glitter', frame: 'gold', caption: 'Best day', stickers: [{ kind: 'paw', x: 50, y: 60 }, { kind: 'heart', x: 300, y: 400 }] })
    const order = ['data-filter="vivid"', 'data-strand=', 'data-effect="glitter"', 'data-frame="gold"', 'data-caption="script"', 'data-sticker="paw"', 'data-sticker="heart"'].map((marker) => html.indexOf(marker))
    expect(Math.min(...order)).toBeGreaterThan(-1)
    expect(order).toEqual([...order].sort((a, b) => a - b))
    expect(html).toContain('transform="translate(50 60)"')
  })
  it('seats a group side by side, each making their own face with the friend in the middle in front, and draws one friend when the rest are missing', () => {
    const cast: Member[] = [{ id: 'mochi' }, { id: 'cocoa', face: 'surprised' }, { id: 'biscuit', face: 'giggle' }]
    const group = shot({ face: 'calm', cast }, [cocoa, biscuit])
    expect(times(group, 'viewBox="40 0 420 500"')).toBe(3)
    expect(times(group, 'mood-surprised')).toBe(1)
    expect(times(group, 'mood-giggle')).toBe(1)
    expect(group.indexOf('mood-giggle')).toBeLessThan(group.indexOf('mood-surprised'))
    expect(times(shot({ cast }, []), 'viewBox="40 0 420 500"')).toBe(1)
    expect(times(shot({}, [cocoa]), 'viewBox="40 0 420 500"')).toBe(1)
  })
  it('draws stickers at their size, turn and flip, ringing only the one being edited', () => {
    const stickers: Sticker[] = [{ kind: 'paw', x: 50, y: 60 }, { kind: 'heart', x: 300, y: 400, size: 2, turn: 90, flip: true }]
    const html = shot({ stickers })
    expect(idsIn(html, /data-sticker="([^"]+)"/g)).toEqual(['paw', 'heart'])
    expect(html).toContain('data-sticker="heart" class="sticker" transform="translate(300 400)"><g transform="rotate(90) scale(-2 2)">')
    expect(html).not.toContain('data-sticker="paw" class="sticker" transform="translate(50 60)"><g transform=')
    expect(html).not.toContain('sticker-ring')
    const ringed = renderToStaticMarkup(<PhotoScene look={look} scene={{ ...base, stickers }} selected={1} />)
    expect(times(ringed, 'class="sticker-ring"')).toBe(1)
    expect(ringed).toContain('r="56"')
  })
  it('shows a sticker being dragged off the picture faded at the edge', () => {
    const scene: Scene = { ...freshScene(), stickers: [{ kind: 'star', x: 100, y: 100 }, { kind: 'cloud', x: 200, y: 200 }] }
    const html = renderToStaticMarkup(<PhotoScene look={look} scene={scene} lifted={{ index: 1, x: -50, y: 120, away: true }} />)
    expect(html).toContain('class="sticker" transform="translate(100 100)"')
    expect(html).toContain('class="sticker lifted away" transform="translate(0 120)"')
  })
  it('writes words in the chosen style, or in the label of the snapshot frame, and nothing when there are none', () => {
    for (const style of CAPTION_STYLES) expect(shot({ caption: 'Best day', captionStyle: style })).toMatch(new RegExp(`data-caption="${style}"[\\s\\S]*${style === 'bold' ? 'BEST DAY' : 'Best day'}`))
    expect(shot({ caption: 'Best day' })).toContain('data-caption="script"')
    expect(shot({ caption: 'Best day', captionStyle: 'bold' })).not.toContain('Best day')
    const snapshot = shot({ frame: 'polaroid', caption: 'Best day' })
    expect(snapshot).toContain('Best day')
    expect(snapshot).not.toContain('data-caption=')
    expect(shot({ frame: 'polaroid' })).toContain('Say capy!')
    expect(shot()).not.toContain('Best day')
  })
  it('lists the tabs as a tab list, with only the open one in the tab order', () => {
    const html = controls('stickers')
    const tabs = [...html.matchAll(/<button[^>]*role="tab"[^>]*>([^<]+)<\/button>/g)].map(([tag, label]) => [label, tag.includes('aria-selected="true"'), tag.includes('tabindex="0"')])
    expect(tabs).toEqual(BOOTH_TABS.map(({ id, label }) => [label, id === 'stickers', id === 'stickers']))
    expect(html).toMatch(/id="booth-panel"[^>]*role="tabpanel"[^>]*aria-labelledby="booth-tab-stickers"|role="tabpanel"[^>]*id="booth-panel"[^>]*aria-labelledby="booth-tab-stickers"|aria-labelledby="booth-tab-stickers"[^>]*id="booth-panel"/)
    const { calls, tabs: buttons } = tapped('friends', base)
    buttons.forEach((button) => button.props.onClick())
    expect(calls.onTab.mock.calls.map(([id]) => id)).toEqual(BOOTH_TABS.map(({ id }) => id))
  })
  it('lists every choice on each tab by name, marking only what is chosen', () => {
    const scene: Scene = { ...base, background: 'beach', frame: 'gold', face: 'giggle', filter: 'sepia', effect: 'bokeh', cast: [{ id: 'mochi' }, { id: 'biscuit' }] }
    const faces = FACES.map((item) => FACE_LABELS[item])
    expect(labelsIn(controls('friends', scene))).toEqual([...CHARACTERS.map(({ name }) => name), ...faces])
    expect(chosenIn(controls('friends', scene))).toEqual(['Mochi', 'Biscuit', FACE_LABELS.giggle])
    expect(labelsIn(controls('backdrops', scene))).toEqual(BACKGROUNDS.map((item) => BACKGROUND_LABELS[item]))
    expect(chosenIn(controls('backdrops', scene))).toEqual([BACKGROUND_LABELS.beach])
    expect(labelsIn(controls('stickers', scene))).toEqual(STICKER_KINDS.map((item) => STICKER_LABELS[item]))
    expect(chosenIn(controls('stickers', scene))).toEqual([STICKER_LABELS.paw])
    expect(labelsIn(controls('frames', scene))).toEqual(FRAMES.map((item) => FRAME_LABELS[item]))
    expect(chosenIn(controls('frames', scene))).toEqual([FRAME_LABELS.gold])
    expect(labelsIn(controls('filters', scene))).toEqual([...FILTERS.map((item) => FILTER_LABELS[item]), ...EFFECTS.map((item) => EFFECT_LABELS[item])])
    expect(chosenIn(controls('filters', scene))).toEqual([FILTER_LABELS.sepia, EFFECT_LABELS.bokeh])
    expect(labelsIn(controls('words', scene))).toEqual(CAPTION_STYLES.map((item) => CAPTION_LABELS[item]))
    expect(chosenIn(controls('words', scene))).toEqual([CAPTION_LABELS.script])
    expect(chosenIn(controls('filters'))).toEqual([FILTER_LABELS.none, EFFECT_LABELS.none])
  })
  it('keeps one friend in the picture and only offers the face choice and change of places to a group', () => {
    const alone = controls('friends', { ...base, cast: [{ id: 'mochi' }] })
    expect(tilesIn(alone).filter(({ disabled }) => disabled).map(({ label }) => label)).toEqual(['Mochi'])
    expect(alone).toMatch(/<button class="text-button" disabled="">.*Change places<\/button>/)
    expect(alone).not.toContain('Who makes the face')
    const group = controls('friends', { ...base, cast: [{ id: 'mochi' }, { id: 'cocoa' }] })
    expect(tilesIn(group).filter(({ disabled }) => disabled)).toEqual([])
    expect(group).not.toMatch(/<button class="text-button" disabled="">.*Change places<\/button>/)
    expect(group).toMatch(/aria-label="Who makes the face"[\s\S]*Everyone[\s\S]*Mochi[\s\S]*Cocoa/)
  })
  it('changes the scene with a chime for each background, frame, color look and effect tapped', () => {
    for (const [tab, key, items] of [['backdrops', 'background', BACKGROUNDS], ['frames', 'frame', FRAMES]] as const) {
      const { calls, panel } = tapped(tab, base)
      expect(panel).toHaveLength(items.length)
      panel.forEach((button) => button.props.onClick())
      expect(calls.onScene.mock.calls.map(([next]) => next)).toEqual(items.map((item) => ({ ...base, [key]: item })))
      expect(calls.onSound.mock.calls.map(([sound]) => sound)).toEqual(items.map(() => 'chime'))
    }
    const { calls, panel } = tapped('filters', base)
    panel.forEach((button) => button.props.onClick())
    expect(calls.onScene.mock.calls.map(([next]) => next)).toEqual([...FILTERS.map((filter) => ({ ...base, filter })), ...EFFECTS.map((effect) => ({ ...base, effect }))])
    expect(calls.onSound).toHaveBeenCalledTimes(FILTERS.length + EFFECTS.length)
  })
  it('sticks a tapped sticker on a free spot and selects it until the picture is full, and clears stickers', () => {
    const scene: Scene = { ...freshScene(), stickers: [{ kind: 'heart', x: 62, y: 62 }] }
    const { calls, panel } = tapped('stickers', scene)
    panel.forEach((button) => button.props.onClick())
    expect(calls.onSticker.mock.calls.map(([kind]) => kind)).toEqual([...STICKER_KINDS])
    expect(calls.onScene.mock.calls.map(([next]) => next)).toEqual([...STICKER_KINDS.map((kind) => placeSticker(scene, kind, nextStickerSpot(scene.stickers))), { ...scene, stickers: [] }])
    expect(calls.onScene.mock.calls[0][0].stickers[1]).toEqual({ kind: 'heart', x: 338, y: 62 })
    expect(calls.onSelect.mock.calls.map(([index]) => index)).toEqual([...STICKER_KINDS.map(() => 1), null])
    expect(calls.onSound.mock.calls.map(([sound]) => sound)).toEqual([...STICKER_KINDS.map(() => 'pop'), 'chime'])
    const full: Scene = { ...scene, stickers: Array.from({ length: MAX_STICKERS }, (): Sticker => ({ kind: 'star', x: 200, y: 200 })) }
    const crowded = tapped('stickers', full)
    crowded.panel[2].props.onClick()
    expect(crowded.calls.onSticker).toHaveBeenLastCalledWith('sparkle')
    expect(crowded.calls.onScene).not.toHaveBeenCalled()
    expect(crowded.calls.onSelect).not.toHaveBeenCalled()
    expect(crowded.calls.onSound).not.toHaveBeenCalled()
  })
  it('opens the sticker editor only while a sticker is chosen, and each button changes that sticker with a pop', () => {
    const scene: Scene = { ...base, stickers: [{ kind: 'star', x: 100, y: 100 }, { kind: 'cloud', x: 200, y: 200 }] }
    expect(controls('stickers', scene)).not.toContain('aria-label="Edit sticker"')
    expect(controls('stickers', scene, { selected: 7 })).not.toContain('aria-label="Edit sticker"')
    expect(controls('stickers', scene, { selected: 1 })).toMatch(/aria-label="Edit sticker"[^>]*>\s*<h3>Cloud<\/h3>/)
    const onScene = vi.fn()
    const onSelect = vi.fn()
    const onSound = vi.fn()
    const buttons = buttonsIn(StickerEditor({ scene, index: 0, onScene, onSelect, onSound }))
    expect(buttons).toHaveLength(7)
    buttons.forEach((button) => button.props.onClick())
    expect(onScene.mock.calls.map(([next]) => next)).toEqual([
      resizeSticker(scene, 0, 1.25), resizeSticker(scene, 0, 1 / 1.25), turnSticker(scene, 0, -15), turnSticker(scene, 0, 15), flipSticker(scene, 0), raiseSticker(scene, 0), removeSticker(scene, 0),
    ])
    expect(onSelect.mock.calls).toEqual([[1], [null]])
    expect(onSound.mock.calls.map(([sound]) => sound)).toEqual(Array<string>(7).fill('pop'))
  })
  it('limits and clears the words on the picture and says when the snapshot frame writes them', () => {
    const html = controls('words', { ...base, frame: 'polaroid', caption: 'Hi there' })
    expect(html).toMatch(/<input[^>]*maxLength="24"|<input[^>]*maxlength="24"/)
    expect(html).toContain('value="Hi there"')
    expect(html).toContain('placeholder="Write something sweet"')
    expect(html).toContain('The snapshot frame writes the words in its own label.')
    expect(html).not.toMatch(/<button class="text-button" disabled="">.*Clear words<\/button>/)
    const plain = controls('words')
    expect(plain).not.toContain('snapshot frame')
    expect(plain).toMatch(/<button class="text-button" disabled="">.*Clear words<\/button>/)
    const { calls, panel } = tapped('words', setCaption(base, 'Hi there'))
    panel[0].props.onClick()
    expect(calls.onScene).toHaveBeenCalledWith(base)
    panel.slice(1).forEach((button) => button.props.onClick())
    expect(calls.onScene.mock.calls.slice(1).map(([next]) => next)).toEqual(CAPTION_STYLES.map((captionStyle) => ({ ...setCaption(base, 'Hi there'), captionStyle })))
  })
  it('shows each saved picture in the scene it was taken in, groups by name, and shows older pictures plainly', () => {
    const scene: Scene = { background: 'party', frame: 'hearts', face: 'surprised', stickers: [{ kind: 'balloon', x: 40, y: 40 }], filter: 'warm', cast: [{ id: 'mochi' }] }
    const group: Scene = { ...scene, cast: [{ id: 'mochi' }, { id: 'cocoa', face: 'giggle' }] }
    let photos = addPhoto([], cocoa, 'old', '2026-01-01T12:00:00Z')
    photos = addPhoto(photos, look, 'booth', '2026-01-02T12:00:00Z', scene)
    photos = addPhoto(photos, look, 'group', '2026-01-03T12:00:00Z', group, [cocoa])
    const [together, booth, old] = renderToStaticMarkup(<Gallery photos={photos} onRemove={() => {}} onClose={() => {}} />).split('<article').slice(1)
    expect(booth).toContain('aria-label="Saved picture of Mochi"')
    expect(booth).toContain('aria-label="Delete Mochi picture"')
    expect(booth).toMatch(/data-background="party"[\s\S]*mood-surprised[\s\S]*data-frame="hearts"[\s\S]*data-sticker="balloon"/)
    expect(together).toContain('aria-label="Saved picture of Mochi &amp; Cocoa"')
    expect(together).toContain('aria-label="Delete Mochi &amp; Cocoa picture"')
    expect(together).toContain('Mochi &amp; Cocoa&#x27;s good hair day')
    expect(together).toContain('data-filter="warm"')
    expect(together).toContain('mood-surprised')
    expect(together).toContain('mood-giggle')
    expect(times(together, 'viewBox="40 0 420 500"')).toBe(2)
    expect(old).toContain('aria-label="Saved picture of Cocoa"')
    expect(old).toContain('data-background="studio"')
    expect(old).not.toMatch(/data-frame=|data-sticker=|data-filter=|mood-/)
  })
})
