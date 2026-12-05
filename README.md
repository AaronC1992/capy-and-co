<p align="center">
  <a href="https://aaronc1992.github.io/capy-and-co/">
    <img src="docs/play-now.svg" alt="Play now!" width="360" />
  </a>
</p>

<p align="center">
  <a href="https://aaronc1992.github.io/capy-and-co/"><strong>https://aaronc1992.github.io/capy-and-co/</strong></a><br />
  Free in any modern browser on desktop, phone, or tablet. Play in your browser or install for offline play.
</p>

# Capy & Co.

A happy little capybara home and hair studio for desktop, phone, and tablet browsers.

Open **Character Select** to bring a saved friend into the room. Play, dance, and take photos in the living room; style hair and makeup and paint nails in the bathroom; try on clothes and accessories in the bedroom; prepare and eat snacks in the kitchen. The room has its own gentle idle animation: a breathing lamp and swaying plant, a bobbing bath duck, twinkling fairy lights, a flickering fireplace, or a ticking kitchen clock. Friends stay where you leave them and bring their latest look when you move them. There are no scores, advertisements, accounts, purchases, or analytics.

This is an original 2D game inspired by the open-ended animal-salon genre. It does not use Pony Style Box artwork, code, characters, or branding. The earlier fantasy RPG/VR direction has been replaced.

## Run locally

Use Node.js 22.12+ (or a current supported LTS) and npm.

```powershell
npm ci
npm run dev
```

Open the local URL printed by Vite, normally **http://localhost:5173**.

If an older npm version fails with an `edgesOut` dependency resolver error, use `npx --yes npm@11 ci`. Development here used Node 22.14 and the npm 11 resolver.

### Play on a phone or tablet

1. Keep the development server running on your PC.
2. Connect the device to the same trusted Wi-Fi network.
3. Open the **Network** URL printed by Vite in Chrome, Edge, or Safari, e.g. `http://192.168.1.100:5173`. Use your PC's actual address, not this example.
4. If necessary, allow Node through the PC firewall on **private networks only**. Guest-network isolation can prevent the connection.

`localhost` on a tablet refers to the tablet, not your PC. The development server is not a public hosting service; do not expose it to the internet.

### Production

```powershell
npm run build
npm run preview
```

The build produces a static `dist` directory with relative asset URLs (`base: './'` in `vite.config.ts`), so it can be hosted at a site root or under a subpath. No backend is required.

### Hosting on GitHub Pages

The game is published at **https://aaronc1992.github.io/capy-and-co/**. `.github/workflows/deploy.yml` runs on every push to `main`: it installs with `npm ci`, runs `npm test` and `npm run build`, then publishes `dist` with the official GitHub Pages actions. A failing test stops the deployment, so the live game only updates from a passing build. You can also start it manually from the repository's **Actions** tab (**Run workflow**).

Pages must be set to **Settings → Pages → Source: GitHub Actions**. Saved pictures and hairstyles live in each visitor's own browser storage, so nothing is shared between people or devices.

## Performance, installation, and offline play

Open **Settings** in the header to choose **Auto**, **Low**, **Medium**, or **High** graphics. Auto uses the processor, memory, and data-saving hints the browser shares; missing hints select Medium. Low is chosen for at most four reported processor threads, at most 4 GB of reported memory, or data-saving mode. High requires at least eight threads and 8 GB of memory. These are estimates, not hardware benchmarks; you can always override them.

- **Low:** up to 30 FPS, one main hair stroke instead of three, fewer bubbles and spray effects, no decorative animation, and reduced shadows. All 65 strands, tools, colors, soap, outfits, and saved styles remain available.
- **Medium:** up to 60 FPS with fewer highlights and particles.
- **High:** up to 60 FPS with the full artwork.
- **30 FPS mode** can also limit Medium or High to save power. It disables CSS animation so effects do not keep painting at the screen's full refresh rate.
- Pointer movements are processed together on rendering frames. Growth, curling, and drying still use elapsed time rather than frame counts. The existing safety cap after a long stall is unchanged.
- The studio stops rendering when offscreen, behind a dialog, or in a hidden tab. Active gestures end on hiding so tools do not keep running in the background.
- Small friend portraits use lightweight static artwork. Photo booth/gallery code loads on demand, and offscreen gallery cards and dress-up grids skip painting where supported. Exported photos retain full detail regardless of graphics settings.

To install, visit the game **online once**, open Settings, and wait for **Ready to play offline**. Use **Install game** when offered, or the browser's install menu. On iPhone/iPad, open Safari and use **Share → Add to Home Screen**. Browser support varies; the normal web game remains available without installation.

The production build caches the complete game, including images and unopened photo booth/gallery screens. Offline play needs HTTPS or localhost; plain HTTP on a Wi-Fi address and the Vite development server do not enable offline installation. Test with `npm run build` then `npm run preview`. The manifest, icons, and worker use relative paths for GitHub Pages.

Updates download in the background and wait until every game tab/window is closed. Settings reports when an update is ready; close and reopen the game to apply it without interrupting a hairstyle. Browser storage pressure or clearing site data can remove cached files and saves; revisit online if offline launch stops working. There is no cloud backup.

## How to play

- Start in the **Living room**. Use the room buttons to visit the **Bathroom**, **Bedroom**, and **Kitchen**; the selected room is remembered on this device. Play instructions are available from **How to play** instead of appearing over the game.
- Tap the **two capybara faces** on **Character Select** to meet Mochi, Biscuit, Cocoa, Matcha, and Truffle. The roster shows each friend in their current look and tells you where they are. Choose **Bring here** to move a friend into the room and select them. Choose someone already here to make them the one you style. **Remove** takes a friend out of the room without deleting their look. Rooms can be empty.
- Each room fits from ceiling to floor. If the room is wider than your screen, drag or swipe the floor or walls to look around; a quick flick glides to a stop. The room opens on the selected friend, and choosing a friend from the roster scrolls them into view.
- Visiting another room doesn't move anyone. When your hands are free, press on any friend and drag them anywhere in the room, right up to its edges. Carry a friend to the left or right side of the screen and the room scrolls along with them. A picked-up friend springs off the floor and dangles happily with a “Wheee!”, leaning back as you carry them, kicking their feet and flapping their ears while their shadow and ring stay on the floor. Let go and they land with a squash and a puff of dust. Near the right side of the screen the “Wheee!” bubble moves to the other side of their head so it stays in view. Tap a friend or their name tag to select them. The selected friend stands on a small green ring under their feet and has a filled name tag. Picking up a hair tool, spray can, or clip keeps every friend still, so styling never drags anyone away; tap its tile again to free your hands. With the keyboard, focus a name tag and use the arrow keys while nothing is in hand. Only the friend's own shape responds to a press, so the empty space around them doesn't grab anyone. Selecting a friend doesn't change their size or position.
- Tap a lamp to turn it off or on, or focus it and press Enter or Space. The two living-room lamps, bedside lamp, bathroom mirror lamp, and kitchen pendant each remember their own setting.
- In the **Living room**, drag the teddy from the window bench or the bunny from the toy basket onto a friend. They hug it, give it a kiss, and keep holding it in one paw until you drag it away (to another friend, or onto the floor to put it back). Tap the **radio** on the mantel: a mirrored disco ball lowers from the ceiling, spins and twinkles while everyone dances. Tap the radio again and the ball rises out of sight. With Sound on (the default), the radio plays five kid-friendly instrumental songs made with ElevenLabs Music — ukulele pop, swing jazz, disco funk, a bluegrass hoedown, and 8-bit chiptune — picking one at random each time it is turned on and never the same song twice in a row. Tap the **camera** on its tripod beside the floor lamp to start picture mode (see **Picture perfect!** below).
- In the **Kitchen**, drag food or a drink from the table or shelves onto any friend, not just the selected one. Hold it near the screen edge to reach a friend farther away. Drop it elsewhere to put it back; there's always another portion. The six foods include apple slices, berries, oat bites, watermelon, carrots and cucumber. Drinks are water, apple juice and strawberry smoothies. Friends chew or sip with matching sounds if Sound is on. With a keyboard, select a friend, Tab to an item and press Enter or Space to serve it.
- In the **Bedroom**, drag the **sleepy capybara plushie** from the pillow onto a friend. They hug and kiss it, then hold it in one paw. Drag it to another friend to share or onto the floor to return it to the pillow. Release a friend on the mattress to tuck them under the quilt with their toy beside them. Drag them out to wake them, or focus their name and use the arrow keys to move onto the bed or get up. Friends can share the bed. There are no hunger meters, timers, or penalties.
- Choose any resident who is at home. Each friend keeps a separate hairstyle and look.
- Pick up a tool, then drag the hair using a finger, mouse, or pen. Nothing is in hand when you arrive; tap the tool again or press **Put down** to put it down.
- **Vanity rack:** Brush, Comb, and Scissors sit on the little wooden rack beside the bathroom mirror. Carry a tool to a friend's hair and move it to brush, trace a combed line, or cut exactly where the blades cross. Holding still does not keep cutting or moving the hair. Pull clear or release to stop; dropping never styles the whole head. Tap a tool (or press Enter or Space on it) to equip it instead.
- **Storage shelf:** pan to the far left of the bathroom for Grow, Curl, and Blow-dry. Hold the Grow bottle near the hair (bare scalp included) to keep lengthening that patch, carry the wand near a lock to curl it over time, or sweep the dryer near the hair to steer its airflow. Pull away to pause and release to return the tool; dropping one does not finish the rest of the head. Tap a tool (or Tab to it and press Enter or Space) to equip it for the selected friend instead. The crate of colored spray cans on the shelf below is the color sprays dispenser (see **Color sprays**).
- **Brush:** straighten curls and bend the hair right where your finger touches. Only the strands under the brush move; nearby strands follow a little and the rest stay put. Each strand bends in a smooth arc along its length with its root fixed, trails the finger, and swings softly into place, so you can sweep, part, and flick sections of hair. Pushing hair toward the scalp folds it over sideways instead of squashing it. A strand follows the finger until it has been carried a fair distance, then slips free so hair is never plowed into a pile. The bent shape stays when you let go, including after reloading or saving a picture. Further strokes start from that saved shape. The hair grows from a hairline that follows the curve of the head, over a scalp cover in the same color, so brushing hair aside never leaves a bald patch.
- **Comb:** a gel comb with much more control than the brush. Touch the hair and drag: the strands under the comb are held, and everything from where you touched out to the tip is laid along the exact line your finger draws, side by side with its neighbors. The hair between the scalp and where you touched stays put. The hair stays held until you lift your finger, and the style stays after that. A tap or a wobble moves nothing, and combing smooths curls out.
- **Snip:** keep your finger down and draw the cut line across specific locks. Pass lower to shorten the same area again without lifting. Holding still does not automatically shave the hair away. Cut right down to the scalp and the lock is gone, leaving a bare head (its color is remembered); Grow brings it back.
- **Grow:** touch and hold a patch of hair to steadily lengthen it; under two seconds is enough to take a lock from short to full length, or from a bare scalp all the way back. Keep holding and it keeps growing: the hair tips over at full height, falls past the shoulders, and about four seconds later reaches the floor and lies along it. Drag to move growth to another patch; locks left behind stop growing. Release to stop. Hair stops growing once it reaches the floor, and Snip cuts it back wherever the scissors cross it.
- **Curl:** hold your finger on a lock and it gets curlier the longer you hold: a gentle wave first, then loops, then tight ringlets after about two seconds. Drag to curl more locks; locks you leave behind stop curling. Brush, comb, and wash straighten curls again.
- **Soap and shampoo:** rub the pink bar from the tub tray or the citrus shampoo from the shower shelf along a friend's hair. Only nearby locks lather, and the foam stays until rinsed. Release to put the item back. You can also tap the item (or press Enter or Space with a keyboard) to equip it for the selected friend. Popping a floating bubble doesn't remove the lather or use an undo step.
- **Shower and sprayer:** drag a friend into the shower on the right, or use the arrow keys on their name to walk in for a whole-head rinse. Tap the round handle (or focus it and press Enter or Space) to run the shower again. The water also runs in an empty stall and stops on its own. For a smaller patch, drag the aqua spray bottle from the sink and hold it near a friend's hair. The mist starts on approach; move along the locks to rinse more, pull away to pause, or release to return the bottle. Dropping it doesn't rinse the rest of the head. You can also tap the bottle (Enter or Space with a keyboard) to equip the hand sprayer. Wet hair hangs until brushed, combed, or blow-dried.
- **Blow-dry:** hold the dryer near the hair and swipe the way you want the air to go. A visible stream of air blows every strand inside it: the hair streams out in that direction from the root, flaps along its length while the air is on it, and dries as it goes. Hair behind or beside the stream is left alone, and hair the air hits head-on folds outward. Swing the dryer around to blow different patches in different directions. The blown shape stays when you let go, including after reloading. It does not remove soap. "Do all the hair" dries and fluffs the whole head.
- **Color sprays:** on the bathroom storage shelf, tap the crate of spray cans (or Tab to it and press Enter or Space) to open a popup of eight colors, Rainbow, and Glitter. Picking one closes the popup and a can in that color drops from the crate to the floor. Drag a can to a friend's hair and it sprays only while it is near the hair; pull away or let go to stop. A can you let go of falls to the floor and stays there. You can tap a can (or press Enter or Space on it) to equip it instead, then tap or drag a streak across the hair as usual, and tap it again to put it down. Up to five cans can be out at once; a sixth makes the oldest one disappear. Cans are not saved, so they are gone after a reload. Only the sections under the mist change, so the roots, middle, and tips of a lock can all be different colors. Spray Glitter over any section for pearly flecks and small twinkles without hiding the color. Undo removes one spray stroke; Wash rinses the sprayed locks clean. Older dyed looks and pictures keep their colors.
- **Dress up (bedroom):** pan left and tap the wardrobe or mirrored dresser (or Tab to either and press Enter). The popup previews the selected friend. The wardrobe holds outfits, hats, and ten pairs of shoes and sandals. Choose **Shoes** and tap a pair to wear it with any outfit; tap it again to go barefoot. The dresser holds clips, bracelets, necklaces, glasses, and headbands. Picking a clip returns you to the room; tap your friend to add more, up to 12. Open the dresser and pick the same clip to stop adding it. Drag a worn accessory and release it on your friend to place it and free your hands. While you hold it, **Take it all off** in the bottom-right becomes **Drop here to remove**. Dropping there removes just that accessory. When nothing is held, clicking **Take it all off** removes all accessories without changing clothes, shoes, or makeup.
- **Makeup (bathroom):** the beauty cabinet on the wall beside the mirror has a pink makeup case. Tap it (or Tab to it and press Enter or Space) to open a popup of fake eyelashes, eyeshadow, lipstick, and a remover pad. Picking one closes the popup and puts that tool in the dish below the case. Drag it to a friend's face and hold it on the matching spot: the lash wand to the eyelids, the shadow brush to the eyelids, the lipstick to the lips. A ring around the tip fills while you hold it there, and the makeup goes on when it is full. Pull away early and the ring resets. The remover pad wipes whatever is under it. Letting go puts the tool back in its dish, ready for another go. With a keyboard, Enter or Space on the tool in the dish applies it to the selected friend. Makeup follows each expression and stays on across rooms and in photos.
- **Blush:** the cabinet's upper compartment holds a blush brush. Drop it on a friend, or press Enter on it, to open a blush popup with a close-up of their face and six blushes (Rosy, Peach, Berry, Heart cheeks, Star cheeks, and Freckles) plus No blush. Tapping one puts it on straight away, Undo steps back, and the brush takes the color of the last blush picked.
- **Nails:** the cabinet's upper compartment also holds a bottle of nail polish. Drop it on a friend, or press Enter on it, to open the nail studio close-up for the paws, where you pick one of 18 polish colors (or the remover). Choose a paw, then tap for a dot or drag to draw a stripe; switch colors to layer a design on the same nail. Pick Fine, Round, or Broad and use the View menu to zoom in on one nail for detail. Polish remover erases only under the brush. Undo reverses a whole stroke. With the keyboard, Tab to a nail, move the brush with the arrow keys, and press Enter or Space to dab.
- **Jewelry:** in **Dress up**, choose a bracelet and a necklace to wear together. Drag a bracelet to the other wrist, reposition a necklace, or tap its selected tile to remove it. **Take it all off** removes jewelry but keeps nail polish. Each friend's polish and jewelry appear in saved photos.
- **Do all the hair:** apply the hair tool in hand to every lock. It appears once a tool is picked up.
- **Undo and Reset:** undo a stroke, styling choice, or reset during the current room visit. Reset in the bathroom restores hair, makeup, and nails without changing clothes or accessories. Reset in the bedroom restores the cozy cape and clears accessories, keeping all grooming.
- **Picture perfect! (picture mode):** tap the living-room **camera** to open the **Say capy!** photo booth. It has six tabs:
  - **Friends:** choose up to three of the five friends for a picture. Use **Change places** to shuffle the seats. Each friend can make their own face (Smile, Happy, Giggle, or Wow!), or everyone can make the same one. The last friend can't be removed.
  - **Backdrops:** 18 scenes: Studio, Beach day, Starry night, Garden, Rainbow, Party, Sunset, Forest, Snowy day, Outer space, Under the sea, Autumn, Cozy café, Hot springs, Big stage, Candy land, City lights, and Fireside.
  - **Stickers:** 22 stickers, up to 24 on a picture. Picking one puts it on a free spot, and tapping the picture adds more of it. Drag a sticker to move it, or drag it off the picture to peel it off. Tap a sticker to select it, then make it **Bigger** or **Smaller**, **Turn** it left or right, **Flip** it, bring it **To front**, or **Remove** it.
  - **Frames:** No frame, Snapshot, Hearts, Flowers, Fancy gold, Film strip, Starry, Scalloped, or Paw prints.
  - **Filters:** nine looks (Original, Sunny, Chilly, Vintage, Black & white, Old photo, Vivid, Dreamy, Rosy) for the backdrop and friends, plus an effect over the top (Cozy edges, Sunbeams, Glow dots, Snowfall, Petals, or Glitter).
  - **Words:** write a caption of up to 24 characters in a Script, Banner, Bold, or Pill style.

  **Snap!** flashes and saves the picture to My gallery, with everyone in it. Tapping the empty picture adds a sticker only on the Stickers tab. The booth keeps your backdrop, frame, stickers, and other choices for the next picture until you reload, but starts with the friends who are in the living room.
- **Download:** export an 800 x 1000 PNG of the picture with its caption, including the filter, frame, stickers, and every friend in the picture. Use a full browser; embedded IDE previews can block downloads.
- **Reactions:** the capybara reacts to what you do: a happy smile for brushing, combing, growing, curling, coloring, and clipping on clips, a surprised look at a snip, giggles from soap, a squint under the sprayer and a shake to dry off after, and a breezy look in the blow-dryer. It also reacts to being touched anywhere the hair isn't: tap an eye and it flinches and squeezes that eye shut ("Hey!"), tap the nose and it sneezes ("Achoo!"), tap the belly and it jiggles ("Boing!"), and rub back and forth on an armpit or the belly to tickle it into a squirmy giggle ("Hee hee!"). Touching the hair always styles it instead. In Dress up, tapping an eye or the nose gets a reaction rather than a clip.
- **Sound:** on by default for new games; the header **Sound** button turns it off and the choice is remembered in this browser. Every tool has its own gentle synthesized sound (growing climbs a little scale), plus a pop for dressing up and stickers, a chime for choosing a friend or a booth background, frame, or face, and a camera shutter for **Snap!**, and a squeak, an achoo, a boing, and giggles for the reactions. Held tools are spaced out so they hum along instead of buzzing. The radio's songs are real recordings, played at an even volume beneath these sounds. They stop while the game is hidden or Sound is off; returning to the game or turning Sound back on starts another random song if the radio is still on.

Keyboard support: Tab through controls, Enter/Space to activate. On the character, Enter/Space applies the current bathroom hair tool, adds a bedroom clip, or gives a boop when no tool is active. Tab to the room and use the left and right arrow keys to look around it; moving a friend with the arrow keys keeps them in view. Escape closes a dialog.

Swipe sideways on the room background to look around the room, or up and down (on the room or outside the scene) to scroll the page, without moving or styling a friend. How to play is the **?** button at the top of every screen.

## Saving and privacy

Each friend's look (including hair, nails, makeup, clothes, and accessories), room and position, the selected friend and current room, last household activity, whether the radio is on, which friend holds which plushie, sound preference, graphics settings, and the 12 newest pictures are saved in this browser's local storage. Moves and removals change only a friend's location, never their saved appearance. Existing three-friend saves gain Matcha and Truffle in the roster without moving anyone or changing saved pictures. Saves from before the wider rooms keep friends in the equivalent spot, and older households are placed together in their last saved room. Saves from before households start with the selected friend in the living room. Graphics settings use a separate key. Undo history resets when changing rooms or friends or when reloading. Data does not leave the device.

Older 13-lock saves and gallery pictures are automatically expanded into 65 finer strands, retaining their colors, lengths, styling, accessories, and soap. Dryness and blown shapes are saved too. Saves from before outfits existed open in the cozy cape, and saves from when curls were simply on or off open with moderately curly hair that you can curl tighter. Saves from when each friend wore a single accessory keep it: the crown becomes a hat, and the bow, flower, cherries, or star becomes a clip in the same spot. Pictures taken before the photo booth show the plain studio background, and pictures taken before group photos show one friend. Saves from before makeup open with a bare face.

- Clearing browser data removes these saves.
- Private browsing may not retain them.
- A different browser, device, URL origin, or port has its own gallery.
- Storage errors are shown visibly; gameplay remains available in memory.
- Download favorite pictures to keep them independently of browser storage.
- There are no remote fonts, image downloads, or game API calls. The radio songs are bundled with the game, so they also play offline.

## Project map

```text
src/
  main.tsx                 Bootstrap and render error boundary
  App.tsx                  Salon orchestration and persistence lifecycle
  styles.css               Responsive interface and reduced-motion support
  assets/radio/            The five ElevenLabs Music radio songs (30-second instrumental MP3s)
  components/
    Capybara.tsx           Original scalable character, its faces and reactions, outfits, and accessories
    Accessories.tsx        Hats, glasses, headbands, and clips, and their picker icons
    Makeup.tsx             Fake eyelashes, eyeshadow, blush, and lipstick for every face, and their picker icons
    Outfit.tsx             Original flat-pastel art for the 28 outfits, drawn around the paws
    SalonRoom.tsx          Shared room canvas that picks each room's illustration
    LivingRoom.tsx         Panoramic living room with a bookcase, window seat, sofa and gallery wall, and a fireplace
    LivingItems.tsx        The living room's radio, disco ball, and camera
    Plushies.tsx           Plushie art and the plushie a friend holds in one paw, with its hug and kiss animation
    BedroomRoom.tsx        Panoramic bedroom with a dressing corner, canopy bed, and moonlit story nook
    KitchenRoom.tsx        Panoramic kitchen with a produce shelf, breakfast island, and drink hutch
    RoomView.tsx           The wide room's scrolling window: drag-to-pan, glide, and centering on friends
    HouseholdHome.tsx      Room navigation and room-specific play activities
    Studio.tsx             Mouse/touch/pen strokes and keyboard interaction
    useHairMotion.ts       Frame-scheduled animation and reduced-motion handling
    usePerformance.ts      Capability-based settings and page/viewport visibility
    Settings.tsx           Graphics, power-saving, install, and offline status
    usePwa.ts              Production worker registration and install prompt
    AirStream.tsx          The visible stream of air that follows the dryer
    SprayStream.tsx        The spray bottle and mist that follow the sprayer
    SprayPicker.tsx        The color popup opened from the storage-shelf spray crate
    BeautyPopups.tsx       The makeup picker popup and the nail-painting modal opened from the beauty cabinet
    CarriedMakeup.tsx      The makeup tool in hand, with the progress ring that fills on the face
    ShelfItems.tsx         Draggable furniture items, room plushies, the spray crate, the beauty cabinet, and the floor spray cans
    DressUpPanel.tsx       The wardrobe (outfits, hats, shoes) and dresser (accessories) popups and their pickers
    PhotoBooth.tsx         The Say capy! booth: the six picture-mode tabs, sticker dragging and editing, and Snap!
    PhotoScene.tsx         Composes a picture: backdrop, seated friends, filter, stickers, effect, frame, and caption
    PhotoBackdrops.tsx     The 18 booth backdrops
    PhotoDecor.tsx         Frames, stickers, color filters, effects, and caption styles
    photoArt.ts            Shared picture-size constants and drawing helpers for the booth artwork
    Gallery.tsx            Local pictures (single and group), deletion, and picture downloads
    CharacterRoster.tsx    Popup roster with saved looks and room selection, transfer, and removal
    RoomResidents.tsx      Equal-size residents, body dragging with pick-up, carry and landing animation, edge scrolling, and keyboard movement
    Modal.tsx              Focus-contained native dialogs
    Icon.tsx               Original local SVG icons
  game/
    model.ts               Pure gameplay state, actions, and bounded undo
    home.ts                Pure household rooms and child-friendly activity state, including who holds which plushie
    dances.ts              The six radio dances and the random, distinct-per-friend assignment
    hair.ts                Shared drawing geometry, curls, hair lying on the floor, and stroke hit testing
    hairLayout.ts          Strand/point constants, bald length, how far each length reaches, and saved-shape helpers
    hairline.ts            Head-curve roots and the color-matched scalp cover
    headShape.ts           The drawn head outline, used to keep wet hair out of the face
    hairBrush.ts           Local brush contact and per-point strand bending
    hairComb.ts            Gel comb: holds the touched hair and lays it along the traced line
    hairCurl.ts            Hold-to-curl timing
    hairMotion.ts          Per-point drag targets and root-anchored spring motion
    hairEditing.ts         Position-based cutting (down to bald) and timed, localized growth
    hairBlower.ts          Aimed dryer: swipe-direction wind, flapping, drying, and the swept pose
    hairWind.ts            Pure wind geometry: stream cone, strength, and per-segment hair bending
    hairSprayer.ts         Water sprayer: where the mist lands, how wet each point gets, rinsing
    hairDroop.ts           How soaked hair hangs: a segment-by-segment fall that lies over the head
    color.ts               Hex color blending for the wet tint
    sprayCans.ts           Floor spray cans: the five-can cap, landing spots, and drop and settle state
    makeupApply.ts         Makeup contact: which face spots each tool reaches and how long it must be held
    dye.ts                 Dipped tips, fades, and rainbow colors along a lock
    accessories.ts         Where clips go, clips riding on the hair, and where worn things sit and can be moved to
    reactions.ts           Ticklish spots and telling a poke or a tickle apart from styling
    photoBooth.ts          Booth scenes: backdrops, frames, faces, stickers, filters, effects, captions, and who sits where
    storage.ts             Versioned save validation and local persistence
    exportPhoto.ts         Self-contained SVG to PNG export of a booth picture and its caption
    audio.ts               Lazy Web Audio lifecycle, each tool's synthesized sound, and the radio's song player
    radio.ts               The radio's song list and the loudness that evens out their volume
    performance.ts         Graphics selection, preference validation, and frame pacing
pwa/
  plugin.ts                Build-time versioned precache generation
  service-worker.js        Scope-isolated, complete-release offline caching
public/
  manifest.webmanifest     Install metadata and relative icon/start URLs
scripts/
  generate-radio-music.mjs Composes the radio songs with the ElevenLabs Music API (keeps their prompts)
docs/
  ARCHITECTURE.md
  DEVELOPMENT_STATUS.md
  play-now.svg             The Play now! button at the top of this page
.github/workflows/
  deploy.yml               Runs the tests and build, then publishes to GitHub Pages
```

## Tests

```powershell
npm run typecheck
npm test
npm run build
```

Room tests cover the popup roster, selected-only editing, empty rooms, multiple residents, movement bounds, legacy household migration, saved room assignments and looks, and invalid save rejection. The suite also checks the snack-specific feeding animation. It also covers styling, nails, reactions, photo booth/gallery, and offline play.

Browser verification and the real-device checklist are recorded in [Development status](docs/DEVELOPMENT_STATUS.md). See [Architecture](docs/ARCHITECTURE.md) for the interaction and persistence design.

## Radio songs

The songs in `src/assets/radio/` were composed once with the ElevenLabs Music API (`music_v2_5`, 30 seconds, instrumental only, 128 kbps MP3) and ship with the game; playing needs no key or network. To replace them, put `ELEVENLABS_API_KEY=...` in a Git-ignored `.env.local` (never in a `VITE_` variable) and run:

```powershell
node --env-file=.env.local scripts/generate-radio-music.mjs --force            # all five songs
node --env-file=.env.local scripts/generate-radio-music.mjs --force pixel-party # just one
```

Each song uses ElevenLabs Music credits. Then measure the new file's loudness (for example `ffmpeg -i song.mp3 -af ebur128 -f null -`) and update its `lufs` in `src/game/radio.ts`, so it plays as loud as the others.

## Current boundaries

This is an installable 2D web prototype, not a native app. Kitchen portions restock; there is no cooking mini-game, ingredient inventory, or automatic need decay. The radio plays its five 30-second songs only while Sound is enabled; the dancing does not depend on Sound. Hair is a set of bendable strands driven by a simple spring model, not a full physical simulation, so strands do not collide or tangle with each other. A head where every strand is curly and the blow-dryer is sweeping across it is the heaviest thing the game draws; Low graphics reduces painting work, but cannot guarantee 30 FPS on every device or hairstyle. There is no cloud gallery or multiplayer. Actual iPad/Android hardware testing is still needed before calling it device-certified.

Suggested next milestone: try the live game with the intended player on a real tablet, then adjust tool sizing and feedback from that playtest.
