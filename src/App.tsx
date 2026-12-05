import { lazy, Suspense, useEffect, useReducer, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { CHARACTERS, salonReducer } from './game/model'
import type { Blush, CharacterId, ClipKind, HandTool, Spot } from './game/model'
import type { ShelfEdit } from './game/shelfHair'
import { wholeHeadRinse } from './game/hairSprayer'
import { homeReducer, isDrink, ROOM_PLUSHIES, releasePlushies, residentsInRoom, wakeResident } from './game/home'
import type { BedSide, PlushieId, Snack } from './game/home'
import { danceAssignments, newDanceSeed } from './game/dances'
import { addPhoto, loadGame, SAVE_VERSION, saveGame } from './game/storage'
import type { StoragePort } from './game/storage'
import { SalonAudio } from './game/audio'
import type { Sound } from './game/audio'
import { RADIO_SONGS } from './game/radio'
import { castOf, freshScene, MAX_CAST } from './game/photoBooth'
import { Icon } from './components/Icon'
import { Studio } from './components/Studio'
import { Wardrobe } from './components/DressUpPanel'
import { WardrobeDoors } from './components/BedroomRoom'
import { ShowerHandle, ShowerWater } from './components/BathroomRoom'
import { Modal } from './components/Modal'
import { Settings } from './components/Settings'
import { CharacterRoster } from './components/CharacterRoster'
import { RoomResidents } from './components/RoomResidents'
import type { Dances, Holdings, Hugs, Servings } from './components/RoomResidents'
import { BathSupplies, KitchenItems, RoomPlushies, SprayCans } from './components/ShelfItems'
import { LivingItems } from './components/LivingItems'
import { RoomLamps } from './components/RoomLamps'
import type { ShelfToolId } from './components/ShelfItems'
import { SprayPicker } from './components/SprayPicker'
import { BlushModal, MakeupPicker, NailModal } from './components/BeautyPopups'
import { directChange } from './game/makeupApply'
import type { MakeupChange, MakeupJob } from './game/makeupApply'
import type { Polish } from './game/nails'
import { addCan, dropCan, settleCan } from './game/sprayCans'
import type { SprayCan } from './game/sprayCans'
import type { ShelfFlutter } from './components/CarriedHairTool'
import type { BubbleSide } from './components/Capybara'
import { revealInRoom, RoomView } from './components/RoomView'
import { ActivityStatus, ROOM_LABELS, RoomNavigation } from './components/HouseholdHome'
import { useGraphics, usePageVisible } from './components/usePerformance'
import { usePwa } from './components/usePwa'

const Gallery = lazy(() => import('./components/Gallery').then((module) => ({ default: module.Gallery })))
const PhotoBooth = lazy(() => import('./components/PhotoBooth').then((module) => ({ default: module.PhotoBooth })))
const MODAL_TITLES = { roster: 'Character House Roster', wardrobe: 'Bedroom wardrobe', dresser: 'Bedroom dresser', spray: 'Choose a spray color', makeup: 'Pick your makeup.', nails: 'Paint those paws.', blush: 'Brush on some blush.', gallery: 'A gallery of good hair days.', help: 'Small paws. Endless possibilities.', booth: 'Say capy!', settings: 'Make yourself comfortable.' }

const browserStorage: StoragePort = {
  getItem: (key) => localStorage.getItem(key),
  setItem: (key, value) => localStorage.setItem(key, value),
}

export default function App() {
  const graphics = useGraphics(browserStorage)
  const visible = usePageVisible()
  const pwa = usePwa()
  const [initial] = useState(() => loadGame(browserStorage))
  const [state, dispatch] = useReducer(salonReducer, { active: initial.data.active, looks: initial.data.looks, history: [] })
  const [photos, setPhotos] = useState(initial.data.photos)
  const [locations, setLocations] = useState(initial.data.locations)
  const [home, setHome] = useState(initial.data.home)
  const [danceSeed, setDanceSeed] = useState(newDanceSeed)
  const [hugs, setHugs] = useState<Hugs>({})
  const [servings, setServings] = useState<Servings>({})
  const [sound, setSound] = useState(initial.data.sound)
  // Hands start empty: friends can be dragged until a hair tool or a clip is picked up.
  const [tool, setTool] = useState<HandTool | null>(null)
  const [shampooBeat, setShampooBeat] = useState(0)
  const [soapSource, setSoapSource] = useState<'soap-bar' | 'shampoo'>('soap-bar')
  const [shelfFlutter, setShelfFlutter] = useState<ShelfFlutter>(null)
  const [rinse, setRinse] = useState<{ recipient: CharacterId | null } | null>(null)
  const [color, setColor] = useState<string>('#b5a0d8')
  // Cans taken from the bathroom caddy stay for this visit only; they are not part of the saved game.
  const [cans, setCans] = useState<SprayCan[]>([])
  const [canInHand, setCanInHand] = useState<number | null>(null)
  const nextCan = useRef(1)
  // The makeup tool taken out of the beauty cabinet's case stays out for this visit. The polish bottle and blush brush always rest there,
  // loaded with the last polish and blush that were chosen.
  const [makeupJob, setMakeupJob] = useState<MakeupJob | null>(null)
  const [polish, setPolish] = useState<Polish | null>('Peony')
  const [blush, setBlush] = useState<Blush>('rosy')
  const [clip, setClip] = useState<ClipKind | null>(null)
  const [modal, setModal] = useState<keyof typeof MODAL_TITLES | null>(null)
  const playArea = useRef<HTMLDivElement>(null)
  const placingClip = useRef(false)
  // The booth remembers its background, frame, stickers and words for the next picture.
  const [scene, setScene] = useState(freshScene)
  const [storageError, setStorageError] = useState(initial.error)
  const [audioError, setAudioError] = useState<string | null>(null)
  const [audio] = useState(() => new SalonAudio())
  const hugTimers = useRef(new Map<CharacterId, ReturnType<typeof setTimeout>>())
  const hugCount = useRef(0)
  const feedingTimers = useRef(new Map<CharacterId, ReturnType<typeof setTimeout>>())
  const residents = residentsInRoom(locations, home.room)
  // A toy stays on its shelf or pillow unless its holder is still in the same room.
  const holdings: Holdings = {}
  const heldBy: Partial<Record<PlushieId, CharacterId>> = {}
  for (const plush of ROOM_PLUSHIES[home.room]) {
    const holder = home.plushies?.[plush]
    if (holder && locations[holder] === home.room) {
      holdings[holder] = plush
      heldBy[plush] = holder
    }
  }
  const dances: Dances = {}
  if (home.musicPlaying && home.room === 'living-room') {
    const assigned = danceAssignments(danceSeed)
    for (const id of residents) dances[id] = assigned[id]
  }
  const friend = CHARACTERS.find((item) => item.id === state.active)
  const look = friend ? state.looks[friend.id] : null
  // The camera works with nobody selected, so the booth always has a friend to start from.
  const boothHost: CharacterId = state.active ?? CHARACTERS[0].id
  const toolInHand = (home.room === 'bathroom' && tool !== null) || (home.room === 'bedroom' && clip !== null)
  const heldShelfTool = home.room !== 'bathroom' || !toolInHand ? null : tool === 'soap' ? soapSource
    : tool === 'wash' || tool === 'grow' || tool === 'curl' || tool === 'blower' || tool === 'brush' || tool === 'comb' || tool === 'snip' ? tool : null
  const heldCan = toolInHand && tool === 'color' && cans.some(can => can.id === canInHand) ? canInHand : null
  const save = useRef(initial.data)

  useEffect(() => {
    if (!heldShelfTool && heldCan === null) return
    const canvas = playArea.current?.querySelector<SVGSVGElement>('.studio-capy')
    canvas?.focus({ preventScroll: true })
    revealInRoom(canvas?.closest('.room-resident') ?? null)
  }, [heldShelfTool, heldCan])

  useEffect(() => {
    if (!rinse) return
    const timer = setTimeout(() => setRinse(null), 2800)
    return () => clearTimeout(timer)
  }, [rinse])

  useEffect(() => {
    if (modal || !placingClip.current) return
    placingClip.current = false
    const resident = playArea.current?.querySelector('.room-resident[data-selected="true"]')
    resident?.querySelector<SVGSVGElement>('.studio-capy')?.focus({ preventScroll: true })
    revealInRoom(resident ?? null)
  }, [modal])

  useEffect(() => () => {
    feedingTimers.current.forEach(timer => clearTimeout(timer))
    hugTimers.current.forEach(timer => clearTimeout(timer))
  }, [])

  useEffect(() => {
    save.current = { version: SAVE_VERSION, active: state.active, locations, home, looks: state.looks, photos, sound }
    const timer = setTimeout(() => {
      const error = saveGame(browserStorage, save.current)
      if (error) setStorageError(error)
    }, 250)
    return () => clearTimeout(timer)
  }, [state.active, locations, home, state.looks, photos, sound])

  useEffect(() => {
    const flush = () => {
      const error = saveGame(browserStorage, save.current)
      if (error) setStorageError(error)
    }
    const hidden = () => { if (document.visibilityState === 'hidden') flush() }
    window.addEventListener('pagehide', flush)
    document.addEventListener('visibilitychange', hidden)
    return () => {
      window.removeEventListener('pagehide', flush)
      document.removeEventListener('visibilitychange', hidden)
      void audio.dispose().catch((error: unknown) => console.warn('Could not close salon audio:', error))
    }
  }, [audio])

  function soundFailure(error: unknown) {
    console.warn('Salon sound is unavailable:', error)
    setSound(false)
    setAudioError('Sound could not start in this browser. The salon still works without it.')
  }

  function playSound(effect: Sound = 'chime') {
    if (sound) void audio.play(effect).catch(soundFailure)
  }

  function toggleSound() {
    setAudioError(null)
    if (!sound) void audio.play().catch(soundFailure)
    setSound(!sound)
  }

  function radioFailure(error: unknown) {
    console.warn('The radio could not play a song:', error)
    setAudioError('The radio songs could not play in this browser. Everyone can still dance.')
  }

  // The radio plays real songs while it is on, Sound is on and the game is on screen.
  useEffect(() => {
    if (!home.musicPlaying || !sound || !visible) return
    void audio.startRadio(RADIO_SONGS, radioFailure)
    // A saved radio can come back on before the first tap, and phones keep it quiet until one.
    const wake = () => { void audio.wake().catch(radioFailure) }
    const events = ['pointerdown', 'pointerup', 'keydown'] as const
    for (const event of events) window.addEventListener(event, wake, true)
    return () => {
      for (const event of events) window.removeEventListener(event, wake, true)
      audio.stopRadio()
    }
  }, [audio, home.musicPlaying, sound, visible])

  // The photo shoot starts with whoever is in the living room, the selected friend first; the booth lets the player change who is in it.
  function openBooth() {
    const inRoom = residentsInRoom(locations, 'living-room')
    const lead = state.active && inRoom.includes(state.active) ? state.active : inRoom[0] ?? boothHost
    const cast = [lead, ...inRoom.filter((id) => id !== lead)].slice(0, MAX_CAST).map((id) => ({ id }))
    setScene((previous) => ({ ...previous, cast }))
    setModal('booth')
  }

  function takePhoto() {
    const [lead, ...others] = castOf(scene, boothHost).map((member) => state.looks[member.id])
    setPhotos((previous) => addPhoto(previous, lead, `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`, new Date().toISOString(), scene, others))
    setModal('gallery')
  }

  function changeRoom(room: typeof home.room) {
    if (room === home.room) return
    feedingTimers.current.forEach(timer => clearTimeout(timer))
    feedingTimers.current.clear()
    setServings({})
    setRinse(null)
    dispatch({ type: 'leaveRoom' })
    dispatch({ type: 'select', character: residentsInRoom(locations, room)[0] ?? null })
    setHome((previous) => homeReducer(previous, { type: 'room', room }, state.active))
    endAllHugs()
  }

  function endHug(character: CharacterId) {
    clearTimeout(hugTimers.current.get(character))
    hugTimers.current.delete(character)
    setHugs(previous => {
      const next = { ...previous }
      delete next[character]
      return next
    })
  }

  function endAllHugs() {
    hugTimers.current.forEach(timer => clearTimeout(timer))
    hugTimers.current.clear()
    setHugs({})
  }

  function letGoPlush(plush: PlushieId, to: CharacterId | null) {
    if (!ROOM_PLUSHIES[home.room].some(id => id === plush)) return
    if (to !== null && locations[to] !== home.room) to = null
    if (to === null) {
      setHome(previous => homeReducer(previous, { type: 'release', plushie: plush }, null))
      return
    }
    const holder = to
    setHome(previous => homeReducer(previous, { type: 'hold', plushie: plush }, holder))
    playSound('pop')
    clearTimeout(hugTimers.current.get(holder))
    setHugs(previous => ({ ...previous, [holder]: ++hugCount.current }))
    hugTimers.current.set(holder, setTimeout(() => endHug(holder), 2400))
  }

  // The radio turns the music on or off for the whole living room; nobody needs to be selected.
  function toggleRadio() {
    if (home.room !== 'living-room') return
    if (!home.musicPlaying) {
      setDanceSeed(newDanceSeed())
      if (sound) void audio.wake().catch(radioFailure)
    }
    setHome(previous => homeReducer(previous, { type: 'music' }, state.active ?? null))
  }

  function endServing(recipient: CharacterId) {
    clearTimeout(feedingTimers.current.get(recipient))
    feedingTimers.current.delete(recipient)
    setServings(previous => {
      const next = { ...previous }
      delete next[recipient]
      return next
    })
  }

  function serve(snack: Snack, recipient: CharacterId) {
    if (home.room !== 'kitchen' || locations[recipient] !== 'kitchen') return
    setHome(previous => homeReducer(previous, { type: 'feed', snack }, recipient))
    playSound(isDrink(snack) ? 'sip' : 'munch')
    clearTimeout(feedingTimers.current.get(recipient))
    setServings(previous => ({ ...previous, [recipient]: { snack, beat: (previous[recipient]?.beat ?? 0) + 1 } }))
    feedingTimers.current.set(recipient, setTimeout(() => endServing(recipient), 2300))
  }

  function startShower(recipient: CharacterId | null) {
    if (home.room !== 'bathroom' || (recipient !== null && locations[recipient] !== 'bathroom')) return
    if (recipient !== null) {
      dispatch({ type: 'select', character: recipient })
      dispatch({ type: 'air', edits: wholeHeadRinse(state.looks[recipient]), checkpoint: true })
      setTool(null)
    }
    setRinse({ recipient })
    playSound('wash')
  }

  function turnShowerHandle() {
    const room = playArea.current
    const stall = room?.querySelector('[data-shower-stall]')?.getBoundingClientRect()
    // The top center of the name tag is where the friend's feet meet the floor.
    const bathers = room && stall ? residents.filter(id => {
      const tag = room.querySelector(`[data-resident="${id}"] .resident-tag`)?.getBoundingClientRect()
      if (!tag) return false
      const x = (tag.left + tag.right) / 2
      return x >= stall.left && x <= stall.right && tag.top >= stall.top && tag.top <= stall.bottom
    }) : []
    startShower(bathers.find(id => id === state.active) ?? bathers[0] ?? null)
  }

  function workOnHair(recipient: CharacterId, edit: ShelfEdit, checkpoint: boolean) {
    if (home.room !== 'bathroom' || locations[recipient] !== 'bathroom') return
    dispatch({ type: 'select', character: recipient })
    switch (edit.tool) {
      case 'soap':
        dispatch({ type: 'style', tool: 'soap', strands: edit.strands, color, direction: 0, checkpoint })
        if (checkpoint) setShampooBeat(beat => beat + 1)
        break
      case 'curl':
        dispatch({ type: 'curl', edits: edit.edits, checkpoint })
        break
      case 'grow': case 'snip':
        dispatch({ type: 'lengths', edits: edit.edits, checkpoint })
        break
      case 'brush': case 'comb':
        dispatch({ type: 'pose', locks: edit.locks, checkpoint })
        break
      case 'blower': case 'wash':
        dispatch({ type: 'air', edits: edit.edits, checkpoint })
        break
      case 'color':
        dispatch({ type: 'spray', edits: edit.edits, checkpoint })
        break
    }
    setTool(null)
    playSound(edit.tool)
  }

  function toggleShelfTool(id: ShelfToolId) {
    if (id === 'soap-bar' || id === 'shampoo') setSoapSource(id)
    setTool(heldShelfTool === id ? null : id === 'soap-bar' || id === 'shampoo' ? 'soap' : id)
  }

  // Choosing a color takes a new can out of the caddy. Only five stay out: a sixth sends the oldest away.
  function spawnCan(paint: string) {
    const added = addCan(cans, nextCan.current++, paint)
    setCans(added.cans)
    if (heldCan !== null && added.evicted.some(can => can.id === heldCan)) setTool(null)
    setModal(null)
    playSound('pop')
  }

  // Tapping a can (or pressing Enter on it) holds it for spraying with the capybara's own drag, tapping it again puts it down.
  function toggleCan(can: SprayCan) {
    if (heldCan === can.id) return setTool(null)
    setColor(can.paint)
    setCanInHand(can.id)
    setTool('color')
  }

  function pickMakeup(job: MakeupJob) {
    setMakeupJob(job)
    setModal(null)
    playSound('pop')
  }

  // The tool's own timer decides when makeup goes on (or comes off), so a friend's look only changes while it is held to their face.
  function applyMakeup(recipient: CharacterId, { slot, item }: MakeupChange) {
    if (home.room !== 'bathroom' || locations[recipient] !== 'bathroom') return
    dispatch({ type: 'select', character: recipient })
    dispatch({ type: 'wear', slot, item })
    playSound('pop')
  }

  // Without a hand to hold it there, Enter on the makeup tool does its job for the selected friend.
  function touchUpMakeup(recipient: CharacterId) {
    const change = makeupJob && directChange(makeupJob, state.looks[recipient])
    if (change) applyMakeup(recipient, change)
  }

  // A bottle brought to a friend, or Enter on it, opens the close-up where their nails are painted.
  function paintNails(recipient: CharacterId) {
    if (home.room !== 'bathroom' || locations[recipient] !== 'bathroom') return
    dispatch({ type: 'select', character: recipient })
    setModal('nails')
    playSound('pop')
  }

  // The blush brush works the same way: brought to a friend, or Enter on it, it opens the close-up where their cheeks are brushed.
  function brushBlush(recipient: CharacterId) {
    if (home.room !== 'bathroom' || locations[recipient] !== 'bathroom') return
    dispatch({ type: 'select', character: recipient })
    setModal('blush')
    playSound('pop')
  }

  function moveResident(character: CharacterId, position: Spot, surface: BedSide | 'shower' | null) {
    setHome(previous => homeReducer(previous, { type: 'move', position, bedSide: surface === 'shower' ? null : surface }, character))
    if (surface === 'shower') startShower(character)
    else if (rinse?.recipient === character) setRinse(null)
  }

  function chooseResident(character: CharacterId) {
    if (locations[character] !== home.room) {
      setHome(previous => releasePlushies(wakeResident(previous, character), character))
      endHug(character)
      setLocations(previous => ({ ...previous, [character]: home.room }))
    }
    if (state.active !== character) playSound()
    dispatch({ type: 'select', character })
    setModal(null)
  }

  function removeResident(character: CharacterId) {
    if (rinse?.recipient === character) setRinse(null)
    setHome(previous => releasePlushies(wakeResident(previous, character), character))
    endHug(character)
    if (feedingTimers.current.has(character)) endServing(character)
    setLocations(previous => ({ ...previous, [character]: null }))
    if (state.active === character) {
      const next = residents.find(id => id !== character) ?? null
      dispatch({ type: 'select', character: next })
      if (!next) setHome(previous => ({ ...previous, activity: null }))
    }
    setModal(null)
  }

  const roomItems = home.room === 'kitchen' ? <KitchenItems active={state.active} onServe={serve} />
    : home.room === 'bathroom' ? <><BathSupplies active={state.active} onWork={workOnHair} onFlutter={setShelfFlutter} looks={state.looks} graphics={graphics.quality} fps={graphics.fps}
      heldTool={heldShelfTool} onToggle={toggleShelfTool} onOpenSprays={() => setModal('spray')}
      makeupJob={makeupJob} polish={polish} blush={blush} onOpenMakeup={() => setModal('makeup')}
      onMakeup={applyMakeup} onUseMakeup={touchUpMakeup} onPaintNails={paintNails} onBlush={brushBlush} />
      <ShowerHandle running={rinse !== null} onStart={turnShowerHandle} />{rinse && <ShowerWater />}</>
    : home.room === 'bedroom' ? <WardrobeDoors onOpen={furniture => setModal(look ? furniture : 'roster')} />
    : home.room === 'living-room' ? <LivingItems playing={home.musicPlaying} onRadio={toggleRadio} onCamera={openBooth} /> : null
  const furniture = <><RoomLamps room={home.room} off={home.lampsOff} onToggle={lamp => setHome(previous => homeReducer(previous, { type: 'lamp', lamp }, null))} />
    <RoomPlushies room={home.room} active={state.active} held={heldBy} onTake={letGoPlush} />{roomItems}</>
  // Above the friends, so a can stays within reach wherever it falls.
  const sprayCans = home.room === 'bathroom' && cans.length > 0 ? <SprayCans cans={cans} active={state.active} held={heldCan} looks={state.looks}
    graphics={graphics.quality} fps={graphics.fps} onWork={workOnHair} onFlutter={setShelfFlutter} onToggle={toggleCan}
    onDrop={(id, base) => setCans(previous => dropCan(previous, id, base))} onSettle={id => setCans(previous => settleCan(previous, id))} /> : null
  const serving = state.active ? servings[state.active] : undefined
  const activeRinse = state.active !== null && rinse?.recipient === state.active
  function renderResidents(picture?: (carried: boolean, bubbleSide: BubbleSide, sleeping: boolean) => ReactNode) {
    return <>{furniture}<RoomResidents active={state.active} residents={residents} looks={state.looks} positions={home.positions}
      movable={!toolInHand} onSelect={chooseResident} onMove={moveResident} picture={picture} servings={servings}
      sleepers={home.room === 'bedroom' ? home.sleepers : undefined} holdings={holdings} hugs={hugs} dances={dances} onLetGoPlush={(plush, _from, to) => letGoPlush(plush, to)} />
      {sprayCans}</>
  }

  return <div className="game" data-graphics={graphics.quality} data-low-power={graphics.fps === 30}>
    <header className="site-header">
      <a className="brand" href="./" aria-label="Capy and Co home"><span className="brand-mark"><svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M9 20C1 7 15 5 17 15m14 0C35 4 47 9 40 21" fill="#c6a77c" stroke="#56644c" strokeWidth="2" /><rect x="8" y="14" width="33" height="28" rx="12" fill="#dbbc93" stroke="#56644c" strokeWidth="2" /><path d="M16 29h17v8H16Z" fill="#ecd4ad" /><path d="M17 25h.1m15 0h.1m-12 7h.1m7 0h.1m-4 4h3" stroke="#56644c" strokeWidth="3" strokeLinecap="round" /><path d="M19 15c-5-8 4-11 5-4 1-9 10-7 6 2" fill="#99af8a" stroke="#56644c" strokeWidth="2" /></svg></span><span>capy <span className="brand-amp">&</span> co<span className="brand-period">.</span><small>A HAPPY LITTLE CAPY HOME &amp; STUDIO</small></span></a>
      <nav aria-label="Studio navigation">
        <button className="nav-button sound-button" onClick={toggleSound} aria-label={sound ? 'Turn sound off' : 'Turn sound on'} aria-pressed={sound}><Icon name={sound ? 'sound' : 'muted'} size={20} /><span>Sound {sound ? 'on' : 'off'}</span></button>
        <span className="nav-divider" />
        <button className="nav-button gallery-button" aria-label="My gallery" onClick={() => setModal('gallery')}><Icon name="gallery" size={20} /><span>My gallery</span>{photos.length > 0 && <span className="gallery-count">{photos.length}</span>}</button>
        <button className="nav-button settings-button" onClick={() => setModal('settings')} aria-label="Settings and install"><Icon name="settings" size={20} /><span>Settings</span></button>
        <button className="help-button" onClick={() => setModal('help')} aria-label="How to play"><Icon name="help" size={23} /></button>
      </nav>
    </header>
    <main className="main-shell">
      {(storageError || audioError) && <div className="error-banner" role="alert"><span>{storageError || audioError}</span><button className="round-button" aria-label="Dismiss message" onClick={() => { setStorageError(null); setAudioError(null) }}><Icon name="close" size={18} /></button></div>}
      <div className="house-navigation">
        <RoomNavigation room={home.room} onRoom={changeRoom} />
        <button className="room-button character-select" aria-haspopup="dialog" onClick={() => setModal('roster')}><Icon name="friends" size={28} />Character Select</button>
      </div>
      <div className="play-column" ref={playArea}>
        {!look ? <section className="studio-panel empty-room" aria-label={`Empty ${ROOM_LABELS[home.room].toLowerCase()}`}>
          <RoomView room={home.room}>{furniture}{sprayCans}</RoomView><p>No one is here yet.</p>
        </section> : <Studio key={home.room} look={look} tool={tool} color={color} clip={clip} dispatch={dispatch} onStyle={playSound} onPutDown={() => { if (home.room === 'bedroom') setClip(null); else setTool(null) }} canUndo={state.history.length > 0} graphics={graphics.quality} fps={graphics.fps} active={visible && modal === null} room={home.room} dance={dances[look.character]} holding={holdings[look.character]} hugBeat={hugs[look.character]} eating={serving?.snack} eatBeat={serving?.beat} shampooBeat={shampooBeat} rinsing={activeRinse} shelfFlutter={shelfFlutter?.recipient === look.character ? shelfFlutter.offsets : undefined} renderResidents={renderResidents} />}
        {friend && look && <ActivityStatus home={home} resident={friend.id}
          rinseMessage={activeRinse ? `${friend.name} is rinsing under the shower!` : undefined} />}
      </div>
    </main>
    {modal && <Modal title={MODAL_TITLES[modal]} onClose={() => setModal(null)}><Suspense fallback={<p className="gallery-note" role="status">Opening your salon...</p>}>
      {modal === 'gallery' ? <Gallery photos={photos} onRemove={(id) => setPhotos((previous) => previous.filter((photo) => photo.id !== id))} onClose={() => setModal(null)} />
        : modal === 'roster' ? <CharacterRoster active={state.active} room={home.room} locations={locations} looks={state.looks} onChoose={chooseResident} onRemove={removeResident} />
        : (modal === 'wardrobe' || modal === 'dresser') && look && friend ? <Wardrobe furniture={modal} name={friend.name} look={look} clip={clip} onClip={kind => {
          setClip(kind)
          placingClip.current = kind !== null
          setModal(null)
        }} onWear={() => playSound('pop')} dispatch={dispatch} />
        : modal === 'spray' ? <SprayPicker onPick={spawnCan} />
        : modal === 'makeup' ? <MakeupPicker job={makeupJob} onPick={pickMakeup} />
        : modal === 'nails' && look ? <NailModal look={look} color={polish} canUndo={state.history.length > 0} dispatch={dispatch} onColor={setPolish} onPaint={() => playSound('pop')} />
        : modal === 'blush' && look ? <BlushModal look={look} canUndo={state.history.length > 0} dispatch={dispatch} onBlush={item => {
          if (item !== 'none') setBlush(item)
          playSound('pop')
        }} />
        : modal === 'booth' ? <PhotoBooth looks={state.looks} active={boothHost} scene={scene} onScene={setScene} onSound={playSound} onSnap={takePhoto} />
        : modal === 'settings' ? <Settings graphics={graphics} pwa={pwa} />
        : <div className="help-content">
          <div className="help-step"><span>1</span><div><h3>Make yourself at home.</h3><p>Open <strong>Character Select</strong> to see every saved friend. Choose one to bring them here or select someone already in the room. Tools work on the selected friend, who stands on a green ring with a filled name tag. When your hands are free, drag any friend to move them anywhere in the room. They lift off the floor with a happy “Wheee!”, kick their feet while you carry them, and land with a little bounce. Picking up a hair tool or a clip keeps everyone still while you style; tap its tile again to free your hands. Friends stay where you leave them. Removing one from a room never erases their look. If part of the room is off to one side, drag or swipe the floor or walls to look around, or carry a friend to the edge to take them farther along.</p></div></div>
          <div className="help-step"><span>2</span><div><h3>Visit the bathroom mirror.</h3><p>Pick up Brush, Comb, or Scissors from the wooden rack beside the mirror. Move the bristles or teeth through the hair to style it, or slide the blades across a lock to cut there. Rub the tub soap or shower shampoo over the locks you want to lather. Rinse a patch with the sink sprayer or move your friend into the shower on the right for a full rinse. Tap the round shower handle to start the water, even when the stall is empty. Pan left for Grow, Curl, and Blow-dry. Hold Grow by the hair, or bare scalp, to make it longer. Hold the curling wand by a lock for a wave, or linger for a ringlet. Sweep the dryer to send warm air along the hair. Pull away to pause or release to put the tool back. You can also tap a tool, or focus it and press Enter, to equip it. Pan left to the cabinet and press the crate of spray cans to choose a color. A can drops to the floor; carry it to the hair and hold it close to spray color there, or let go and it falls to the floor. Up to five cans stay out, and the oldest one disappears when you take a sixth. Beside the mirror, the beauty cabinet holds the makeup case: press it to pick a lash, eyeshadow, lipstick or the remover, then hold the tool on the matching spot of your friend's face until the ring fills. Bring the blush brush to a friend to choose their blush.</p></div></div>
          <div className="help-step"><span>3</span><div><h3>Dress up in the bedroom.</h3><p>Pan left and tap the wardrobe for outfits, hats, and shoes, or the mirrored dresser for clips, jewelry, glasses, and headbands. Tap a pair of shoes to try them on, or tap the same pair to go barefoot. Picking a clip returns you to your friend so you can tap to add more. Drag an accessory and release it on your friend to place it. While you hold it, <strong>Take it all off</strong> becomes a bin: drop it there to remove just that accessory. Otherwise the button removes all accessories but keeps the outfit, shoes, and makeup. Undo works until you change rooms or friends.</p></div></div>
          <div className="help-step"><span>4</span><div><h3>Polish their paws.</h3><p>In the bathroom, carry the nail polish bottle from the beauty cabinet to a friend to open a close-up of their paws. Pick a color beside it, then tap for a dot or drag for a stripe, and switch colors to draw on the same nail. Choose a fine brush and zoom in for details. Polish remover erases only where you brush.</p></div></div>
          <div className="help-step"><span>5</span><div><h3>Say capy!</h3><p>In the living room, tap the camera on its tripod to start picture mode. Choose who is in the picture, up to three friends, then pick a backdrop, a frame, a color look and an effect. Add stickers by tapping the picture, drag them around, and make them bigger, turn them or flip them. Write a few words under it, then Snap! Open My gallery from any room to see or download it.</p></div></div>
          <div className="help-step"><span>6</span><div><h3>Play around the house.</h3><p>Tap any lamp to turn it off or on. In the living room, tap the radio on the mantel: a disco ball lowers from the ceiling and everyone dances. Tap the radio again to stop the music and send the ball back up. Drag the teddy from the window bench, the bunny from the basket, or the sleepy capybara from the bedroom pillow onto a friend for a cuddle. Awake friends hug and kiss their toy, then hold it in one paw. A sleeping friend keeps it beside their pillow. Drag it to another friend to share, or onto the floor to put it back. In the bedroom, drag a friend onto the mattress for a nap. Drag them out to wake them, or use the arrow keys on their name to move into or out of bed. In the kitchen, drag food or a drink from a shelf or the table onto any friend. With a keyboard, choose a friend, Tab to a toy, food or drink, and press Enter or Space. There are no meters, countdowns or penalties.</p></div></div>
          <div className="parent-note"><h3>A note for grown-ups</h3><p>No ads, accounts, purchases, or tracking. Looks stay on this device and browser, not in the cloud. Clearing browser data clears the gallery. Download favorites first. Sound is optional; with Sound on, the radio plays five kid-friendly instrumental songs, made with ElevenLabs Music, in random order.</p><p>Keyboard: Tab to controls, Enter or Space to use them. Tab to the room and use the left and right arrow keys to look around it. On a name tag, use the arrow keys to move that friend when no tool or clip is in hand. On the capybara, Enter applies the hair tool in hand, adds the clip in hand, or gives a playful boop when your hands are free. On a makeup tool, the blush brush or the polish bottle, Enter uses it on the selected friend. Escape closes this window.</p></div>
          <button className="primary-button" onClick={() => setModal(null)}>Let's play <Icon name="arrow" size={19} /></button>
        </div>}
    </Suspense></Modal>}
  </div>
}
