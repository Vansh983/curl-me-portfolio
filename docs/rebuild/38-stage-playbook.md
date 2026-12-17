# 38. The stage: how it is built and how to work on it (2026-09-27)

Read this before touching the 3D journey. This is the current method. [The round index](README.md) holds the history.

## The five rules that save the most time

1. **Look before and after.** Capture the frames you will change, change, capture again. Never judge from code.
2. **Capture what he sees.** The desktop view has continuous text over the stage. Capture it with the text visible (`CARDS=1`).
3. **Move the thing, not the camera.** He reads extra head turns as the camera doing too much ("just walk").
4. **Nothing invented.** Every figure, photo, logo and date is his own and checked. If it is missing, find the real one or ask.
5. **Build only what he named.** A flaw found nearby: fix it if it is a plain defect in the thing he named, otherwise tell him in one line.

## What the stage is

- One scroll drives one camera through 13 sets. Walk mode lets the visitor move away from that path, with collision and doors. The camera is his eyes at 1.6 m.
- Stack: Astro page, three.js runtime, geometry written in TypeScript, a few licensed models, Blender Cycles lightmaps.
- Chapter `c` is the unit. Stage progress `q = c / STAGE_SPAN` (19.2). `window.__stage.yFor(q)` gives the scroll for a `q`.
- On desktop the apartment drawing reveals the opening picture while all 13 rooms, shaders and Walk collisions load. Scroll and Walk become available with the first live frame (doc 80). With `?debug`, `__stage.loaded` counts assembled rooms, `__stage.allMs` marks the end of preparation and `__stage.readyMs` marks the reveal.

| File | What it holds |
|---|---|
| `src/lib/stage/sets.ts` | The 13 sets: shell, light, fog, every placement. Named places (`CONDO`, `GOOGLE`, `DELHI`, `HOME`, `FLOQER`, `DOORS`) |
| `src/lib/stage/dolly.ts` | The camera's keys and the function from `q` to a frame |
| `src/lib/stage/walk.ts` | The walk's script: light by chapter, `MARKS`, `SIGNS`, `LAPTOP`, movers |
| `src/lib/stage/built.ts`, `walk-built.ts`, `door-built.ts`, `house-built.ts` | Every code-built prop, by name (`BUILT`) |
| `src/lib/stage/crowd.ts` | Who stands where in the hall; the runtime draws them as cards (`buildCrowd`) |
| `src/lib/stage/shell.ts` | A room's floor, walls and ceiling with holes cut for doors and windows |
| `src/lib/stage/materials.ts` | Every material by name (`MATS`) |
| `src/lib/stage/assets.ts` | Every downloaded model and texture, its licence, its `skin` |
| `src/lib/stage/bake.ts` + `scripts/stage-bake.py` | What is baked and what stays live. Keep the two lists the same |
| `src/scripts/stage-run.ts` | The runtime: loads, lights, moves, draws |
| `src/components/JourneyOpening.astro` | The apartment drawing, progress and loading controls. Check against the 1440 × 900 poster whenever the opening view changes. |
| `src/scripts/stage-paint.ts` | Everything drawn on a canvas: screens, signs, photos, posters |
| `src/data/about.ts`, `src/components/TextJourney.astro`, `src/scripts/journey-text.ts` | Shared home text and its motion over the stage |
| `src/data/timeline.ts` | Chapter sizing and timeline data for the plain-text routes |
| `src/data/things.ts` | The things he picks up or looks at in the Walk (`THINGS`), by the `thing` key on a placement; his words only |

## The sets

| i | id | What | Lit |
|---|---|---|---|
| 0 | now | The apartment, Toronto, night. Start and end: out by the front door, home by the brick door | baked |
| 1 | room | Delhi bedroom, 2010 | baked |
| 2 | lab | School lab, 2013 | baked |
| 3 | google | Googleplex lawn, 2019. No room | baked |
| 4 | delhi | The 2020 room, behind Google's door (`DELHI`; the aircraft hangs off it there) | baked |
| 5 | flight | Jet bridge, cabin, descent over Halifax | baked |
| 6 | halifax | Dalhousie auditorium | baked |
| 7 | sydney | Bean's hacker house | baked |
| 8, 9 | vancouver, toronto | The walk. Light changes by chapter | live, on purpose |
| 10 | halifaxVolta | The walk's end and Volta's coworking floor | baked, own panorama |
| 11 | convocation | The stage and the degree; the crowd is live cards | baked |
| 12 | floqer | Floqer's house, the stair up to his door: the brick passage's far end (`world.ts`) | baked, own panorama |

## Conventions that bite

- **Handedness.** Walking toward +z, +x is on the LEFT. Facing -x, right is -z. Check before placing anything "on the left".
- **Rooms are single-sided planes.** A wall seen from behind is invisible. Any line of sight that passes a wall on the outside shows nothing. This is the cause of most "gaps".
- **A prop faces +z** unless its comment says otherwise. `rot [0, 90, 0]` turns +z to +x.
- **Doors.** A case and a fitted leaf, from `DOORS`, placed with `doorway()`, `shutDoorway()` or `opening()`. Never a bare leaf.
- **One place per set.** `world.ts` places each set. Passages connect the rooms; do not move a set when its doorway comes into view.
- **Keys are written in chapters** (`ch(c)`), the first five rooms in raw `q` through `approach()`. Adding length means raising the span and moving only later keys.
- **The walk's keys are even** (36 over the walk). Do not pin extra keys between them: two keys 7 cm apart made the pace wobble. Put glance nodes on existing key chapters.
- **Text and chapter progress differ.** `journey-text.ts` scrolls the continuous text. The hidden chapter sizing copy and `.ch` spacers preserve stage timing. Query `section.journey` for stage state; `.journey` also matches the outer wrapper.

## Baked or live

- A baked set is drawn from `public/assets/stage/baked/set<i>.glb` with a lightmap. Code changes to it do nothing on screen until it is rebaked.
- Live in a baked set: anything painted (`paint:`), anything that moves (`live: 'door' | 'fan' | 'mover' ...`), backdrops (`DROP_PROP`), and `CONTEXT_PROP`.
- `CONTEXT_PROP`: built and lit by the runtime, present in Blender only to cast shadow. Use it for thin dark things on a lit wall (picture frames, door cases): baked, the lightmap smears them.
- A model's colour comes from its materials. Change it with `skin` in `assets.ts`, by material name, then rebake.
- Dark colours read darker than expected in a night room. `#4C4E54` read as black; `#6E7076` reads as grey.

### Bake commands

Dev server up. Do not run `npm run check` or `build` while the export step starts (first 30 s).

| Set | Command |
|---|---|
| 0 | `node scripts/stage-bake.mjs 0 256 2048` |
| 1 | `npm run stage:bake -- 1 128 2048 512` |
| 3, 4 | `node scripts/stage-bake.mjs <i> 256 2048 512` |
| 5 | `npm run stage:bake -- 5 128 2048 512 0` |
| 6, 7 | `npm run stage:bake -- <i> 128 2048 512 0.002` |
| 10 | `npm run stage:bake -- 10 128 2048 512 0`, then `blender -b -P scripts/stage-bake.py -- 10 256 2048 1 env` |
| 11 | `npm run stage:bake -- 11 128 2048 512 0` |

- About 5 minutes each. Copy the old `set<i>.glb` and `set<i>_lm.webp` to `.cache/` first.
- The driver may leave a stray `set<i>_env.webp` for a set that declares no panorama. Delete it (a test fails on it).
- After set 0 changes, remake the opening picture: `node scripts/look/poster.mjs`.

## The working loop

1. `npm run dev` on 4321. Restart it if captures look stale.
2. Frames before: `node scripts/look/shots.mjs <dir> <chapters...>`.
3. Change code.
4. Preview unbaked: `LIVE=1 node scripts/look/shots.mjs ...`. Light is rough; geometry and framing are true.
5. Bake what is baked.
6. Frames after, with and without cards. Put them on a sheet (`sheet.mjs`) and read them.
7. Audits that fit the change (below).
8. Run the checks in the root README. Build only when the owner asks.
9. His Chrome (the tab sits in a background window and loads only while screenshots nudge it). Say plainly what was seen there and what was seen headless only.
10. Follow `CLAUDE.md` for the round note and reporting rules.

## Tools (`scripts/look/`)

| Script | Use |
|---|---|
| `shots.mjs <dir> <chapters>` | Frames by chapter. `CARDS=1` as he sees it, `LIVE=1` unbaked |
| `pin.mjs <out> <set> "x,y,z,lx,ly,lz" [chapter]` | One frame from any camera |
| `sheet.mjs <out> <cols> <frames>` | Contact sheet |
| `void.mjs <dir> <from> <to> [step]` | What is not built, in magenta. After any wall, door or place change |
| `marks.mjs [from] [to] [step]` | Each mark of the walk: in frame, under the card, hidden by what, overlapping |
| `seams.mjs <dir> [step]` | Where the picture jumps between frames |
| `perf.mjs <from> <to> <steps>` | Frame rate through a stretch |
| `glb.mjs <files>` | A model's bounds, materials, nodes. Run it before placing any model |
| `rays.mjs <chapter> <x,y...>` | What the eye hits through screen points: names a stray shape, shows what lies beyond a window |
| `poster.mjs` | Remakes the opening picture |
| `photos.mjs <dir>` | Cuts his photographs to 4:3, strips EXIF |
| `collect.mjs` | Makes the slide on Volta's wall from Collect.'s banner and wordmark and Socratica's marks |
| `burst.mjs <out> <chapter> [x y w h] [gap] [n]` | A few frames a moment apart, side by side: what moves |
| `scripts/stage-skyline.mjs`, `scripts/stage-crowd.mjs` | Remake the Toronto skyline strip (the original lives in `.cache/toronto/`); the crowd's atlases |
| `crop.mjs` | Enlarges part of a frame |
| `roam.mjs <dir> <chapter> <steps>` | The Walk mode by hand: keys held or tapped (`w:1500,left:400,e`), a frame and his position after each |
| `roam-bot.mjs <dir> [from] [to]` | Walks the story in Walk mode. A forward walk succeeds when it comes home to set 0 after the final stair. Stops where it cannot get on. `BACK=1` the other way. After any wall, door or furniture change |
| `stream.mjs <dir> [kbit/s]` | A slow line and a skimmer: where the camera waits as the sets land, a frame at each landing |
| `leaks.mjs <dir> [set,set\|all]` | Where a set leaks from everywhere a walker stands: floods its floor, casts 96 rays a point, counts nothing hit and backs of one-sided faces; the six worst as frames. `LIVE=1` before a bake. After any wall, door, backdrop or place change (doc 50, 52) |
| `pins.mjs <dir> '<json>'` | Walk-mode frames from anywhere, several from one page: a chapter, where he stands, where he looks; `probe` names what the eye hits through screen points. For what the scan cannot see (a ground drawn over a floor, a wall baked black). `LIVE=1` unbaked |

URL flags: `?debug&tier=1` (audits), `&live`, `&void`, `&off=ao,bloom,vignette,smaa`, `&tm=`, `&set=i&cam=...`, `&export=i`.

## How to do the common jobs

| Job | Steps |
|---|---|
| Resize a room | Give it a named constant (`CONDO`). Derive shell, props and builders from it. Keep the walls that carry doors to other sets. Re-key the camera's first and last frames. Rebake. `void.mjs` |
| Recolour a model | `glb.mjs` for material names, `skin` in `assets.ts`, rebake |
| Change what a window shows | A view builder like `voltaView` or `torontoView`, live `city`; if the world there is the walk's, swap with `indoor: 'in'/'out'` at a chapter when the window's side is out of frame |
| Hang a photograph of a skyline | Cut the strip with `stage-skyline.mjs` (it prints the numbers), keep them in a constant (`TORONTO_SKYLINE`), add a `SKYLINES` entry in stage-run.ts: the window's centre and normal, the eye height, the tower's angle to the right of straight out, the eye line's drop, the u range. Build only what stays under the eye in front of it. Look from the window itself, not only from the keys. Ask first whether he wants a photograph at all (doc 51) |
| Hang his photograph | Real file, 4:3, no EXIF, in `photos/`. Image key in `Images`, a paint frame, a builder, a placement, the builder's name in `CONTEXT_PROP` (both lists). Credit line in `stage-assets.mjs` |
| Add or move a mark on the walk | `SIGNS` in `walk.ts`. Then `marks.mjs`: clear of the card, nothing across it, no overlap with the next. Trees keep 4.5 m before a mark and 2.4 m after |
| Add a door | `DOORS` entry, `doorway()`. Leaf open before the camera reaches the jamb |
| Retime the camera | Keys in `dolly.ts`. `npm test` holds step and turn bounds per scroll step: a failure there is a lurch or a head snap he will feel |
| Change light on the walk | Stations in `walk.ts`. Sets 8 and 9 need no bake |

## Traps met, so they are not met again

| Trap | What happened | What to do |
|---|---|---|
| Captures hid the card | Marks looked clear, were under the card in his Chrome | `CARDS=1`, `marks.mjs` |
| Local 3D fails before the first room | The dev server requested a missing cached version of Three.js and returned 504 | Inspect the first failed module request. Give concurrent dev servers distinct requested ports so each uses its own Vite cache (doc 66) |
| Trailing padding kept the text moving | After the final links reached the bottom, the 3D text kept rising through its blank bottom padding | Keep the reading pace but cap translation at the links' bottom; leave chapter spacers and stage timing unchanged (doc 64) |
| Model placed blind | The pendant stood on its rose, shade in the ceiling, for weeks | `glb.mjs` first |
| Books intersecting the shelf boards | Both rows of encyclopedias started about 15 cm below their shelves | Measure the broad upward-facing triangles at the model’s placed scale. Put the rows on those heights and look from the aisle (doc 68) |
| Lightmap on thin bars | Black picture frames came back white at the edges | `CONTEXT_PROP` |
| Fine details on a baked prop | The GLB already contains the larger forms. Baking a keycap into that lightmap would smear its edges. | Keep the fine geometry in the prop's `modelTrim` mesh. Both `LIVE_SURFACE` lists must agree. Leave picking and walking to the original mesh (doc 75). |
| Stale opening picture | First screen showed the old room while loading | `poster.mjs` |
| Hidden graphic at startup | The desktop page hid Graphic in CSS before its script saw the hidden attribute. Zero height produced invalid SVG coordinates. | Check the initial home view before measuring. Measure again on `graphic:show` (doc 80). |
| Late image requests on the dev server | Astro's toolbar fetched the preview and the two Google photos again during the audit. | Inspect the request initiators. Disable the toolbar on the test dev server when measuring site requests (doc 80). |
| Old loader styles after a local edit | The page contained the new CSS but the dev server's stylesheet module still put the card over the desk | Compare the computed rules with the server HTML. Restart the dev server if they differ (doc 79). |
| Walk slows down after pickup highlights | A focus change requested a frame inside `tick`, then the end of `tick` started another loop | Use `kick` for every frame request. Check that `roam-bot.mjs` reports `maxSteps` of 1 over a full walk (doc 78). |
| Delhi in the Toronto window | A pale triangle covered the city below the glass | Limit the neighbour's backdrop to sets 1 and 2 in both baked and live rooms. Probe the bottom of the window in Walk (doc 76). |
| A loaded room has an empty window | Sydney appeared only after crossing from the hall. The hall hid the backdrop and its fog ended before the Opera House. | Check the view through each opening from both sides. Keep distant scenery in its own haze and mask overlapping cities using the actual opening in `stage-views.ts` (doc 82). |
| A pause when looking at the first pickup | Cloning a material dropped the baked lighting shader and forced a fresh compile on focus. | Use `copyStageMaterial` for highlights. Trace a full Walk with pickups, since scrolling past them misses the problem (doc 82). |
| Returning to Walk from Graphic | A capture clicked the hidden journey section because it also had `data-mode="walk"` | Target `button[data-mode="walk"]` when switching views (doc 77). |
| Controls baked into the opening image | The old Scroll/Walk switch showed above the bed until the canvas faded in | An element screenshot includes overlays. Hide everything except the canvas during the poster capture (doc 67) |
| A set warmed alone | 284 programs, five stalls on the walk: the ring draws a set's neighbours with it, and their lamps change the programs | Warm the ring under the ring's lights once both neighbours are in (`warmSet`) |
| Lights cloned per batch | Shadow samplers without a map, `GL_INVALID_OPERATION` twenty times | One warm scene a set, its lights added once |
| Measured on the dev server | 76 s cold, 2 s warm: neither is the site | `npm run build`, `astro preview`, `stage:audit` |
| Corridor wider than the room it meets | A sliver of nothing past the room's wall | End wall round a door's hole (`passageDoor`) |
| Things in one line | Marks overlapped each other seen from far down the walk | Stagger `x` |
| Turning the whole flight to change window seats | The bridge looked right in a still, but slid toward the nose during the descent | Keep ground travel on the cabin’s fore-aft axis. Set the map heading separately and track a fixed landmark across successive frames (doc 70) |
| Street furniture on a sight line | A bench across Web Summit's mark | `marks.mjs` names what hides it. He wanted it removed, not moved |
| A sign near the track | Elevate's far end stood in the streetcar's side | Keep x at or below -5.5 for a 2 m mark |
| Removing a thing, then its ground | The boardroom went, then the block too: "now it is empty" | Take out the thing he named, leave what stood round it |
| Counting animations on honours | A place or a sum caught mid-count reads as a wrong claim | `still: true` |
| Extra keys for a glance | Pace wobbled 20 percent | Use the even keys |
| Faking height by moving the world | The walk sank 26 m under Volta as he walked in; he found it weird and Halifax unrecognisable from above | Keep the world still; rooms on the level he walked |
| A new window onto a hidden set | Volta's side window looked into the hall once the hall was drawn | Before adding a window, cast rays from every camera position through it (`scripts/look/rays.mjs`) |
| Weather that follows the eye | Snow fell inside rooms on the walk | `stage-weather.ts` keeps it out of Volta's room and the wing |
| A backdrop that never showed | A `live: 'city'` prop in a baked set was skipped both by the bake and by the runtime | `pieceIsLive` counts 'city'; for a new backdrop, look at it before anything else |
| A city across a field | Real blocks laid out as the map has them left open snow between the glass and the town: "too much snow, buildings need to be closer" | A window onto a city is a street: sidewalk, road, far sidewalk, a solid front row (`streetAlong`, `frontRow`) |
| A slide made up for a real event | Volta's screen said "Collect. Demo Day" in a navy template: "collect poster needs to be better" | Find the event's own artwork first (its public page), and build the slide from it |
| A real place built from memory | Volta was a white box with a coffee counter: "it doesn't seem like Volta... everything just looks kind of fake" | Collect photographs of the place first (`docs/rebuild/ref/`), list what makes it read as itself, build that (doc 40, 41) |
| People as rigged game figures | 72 copies of one mannequin in a wide stance: "the people underneath don't [look fine]" | A crowd is cards cut from renders of real figures, dense, in rows, lit by the room (`crowd.ts`, `stage-crowd.mjs`, doc 39) |
| A city of coded boxes out of a window | Every block one grid, the CN Tower a stick behind them: "it doesn't seem like Toronto" | A real photograph of the skyline on a curved wall far out (`buildSkyline`, `stage-skyline.mjs`), real-looking streets and blocks built in front of it, the landmark where he looks |
| A photograph where he wanted the close-up | The apartment's coded tower swapped for a night photograph hung like Floqer's: "too fake... very, very close to me... the same color as it was in the background... not the white" | "Make it similar" can mean one property (the colour). Change that on the thing he has before swapping the thing (doc 51; the degree, doc 44) |
| Things placed by rule, not by use | Monitors stood face to face, each chair looking at a back; the T's stem stopped short of its bar | Stand at each seat (a `pin.mjs` frame) and look: the screen must face it |
| A model placed unseen | A BlenderKit chair came without textures, black and faceted | Render each new model in Blender before placing it; `map: false` in its `skin` when the texture is missing |
| Big lamps overhead | Ring lights two metres across bloomed a pale veil over a black ceiling | Draw them dimmer than they light the bake (`bakePower`); a matt black takes `env: 0.04` |
| A set in two places | The 2020 room and the apartment each stood in two places; the scroll hid the move, a walker saw the world change outside a door | Every set stands in one place (`world.ts`, `POSES`); a passage takes up the slack; two sets drawn together must not overlap, two never drawn together may |
| Styles for what the runtime builds | The words beside a thing (`aside.thing`'s children) are made in `stage-run.ts`; Astro scopes `.thing h3` to the component, so nothing matched and the browser's defaults showed | Selectors for runtime-built elements take `:global()`, as `.cap` and `.veil` do |
| A wall turned inward across a door | The hall's south wall had no hole: unseen from Volta (its back is not drawn), a black panel from the wing, and solid to a walker both ways | A door is cut through every wall on its line, the far room's too; `roam-bot.mjs` both ways |
| Rays that miss what stops him | three's Raycaster skips the backs of faces; the walker's collision does not | Cast from both sides before saying nothing is there |
| A window view that the walk would see | Changing the world outside a room also changes the walk | Swap it only while the building fills the frame (`indoor` placements), and prove it with rays |
| A set built for one camera line | The blocks on the lawn had only the faces the scroll passes; off the path he looked through the block into the 2020 room | Every face, from everywhere a walker stands; `leaks.mjs` after every change, zero before a bake |
| A corridor's open end on a room's door | The passage's section is bigger than the door's hole: slivers of the room's wall seen from behind | `corridor()` with a wall round the door at that end (`passageBoth`, `passageNear`, `passageHome`); the hole the shell's size |
| A slab under a room | The Bean house's plinth filled its footprint, 14 cm proud of the room's floor: he walked on concrete | A plinth under the walls only; `leaks.mjs` reports floors on one plane and where the flood cannot start |
| A room seen through a neighbour's glass | Floqer's house stood outside the apartment's glass (it stands where the lawn is): seen from the bed at night | Sets that stand in one another's view are drawn only while a door between them is open: the door pairs are airlocks (`roomDoors()`, `exclusive`) |
| Removing the near leaf of an airlock | The far stair door belonged to hidden, later-loaded Floqer, leaving the apartment's newly open passage without its closing leaf | Keep the same stair leaf and case at their world pose, owned by the passage's startup set; gate Floqer on that remaining door (doc 62) |
| A thing in hand smeared by its lightmap | | A thing is built live for the hand (`pickUp`), its baked meshes hidden, under its own key light; the frame behind is one blurred still |
| Grass drawn over a floor | From the lab, the 2010 room's floor was grass: the lawn's material carried a `layer` (a polygon offset meant for the city's ground kilometres off), and 12 mm under the floor it won the depth test at a grazing angle; the lawn's low region also sloped, since its grid corners on the boundary took the level height | No `layer` on any ground a room stands on; a lowered region of a ground takes its own grid lines inclusively. `leaks.mjs` cannot see this (the grass is a front face): look from inside the room toward the next (`pins`, a walk frame) |
| A passage's end wall baked black | The wall round the door at a passage's end stood on the room's own wall plane; Cycles baked half of it black (the room's coplanar back face took the rays) | `corridor()` stands that wall as a partition about 2 cm inside the end (`END_IN`). Never two faces on one plane across a bake, even back to back |
| Closing each clipped coastline separately | A small inlet crossing the crop boundary filled Halifax Harbour as land | Fetch a coastline margin; join shared OSM endpoints before clipping; close only outside the drawing and check known sea points (`stage-halifax-map.mjs`, doc 63) |

## Rules and history

- [CLAUDE.md](../../CLAUDE.md) holds the owner's standing rules.
- [The round index](README.md) links all research and build notes.
