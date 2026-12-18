# 78. The dark apartment and a smoother Walk

The original night sky, lamp glow, desk lighting, ambient occlusion and scroll response are back. The apartment lightmap matches the file before round 76 byte for byte. The loading picture comes from the restored room. Scroll and Walk keep the finer models and material detail. The route, room layouts, story, 33 interactions and walking speed stay the same.

## Why Walk slowed down

When a pickup gained or lost its highlight, `setRim` could request another frame during `tick`. The end of `tick` then requested one more. Those loops accumulated through the rooms. The old route reached 15 updates in one display frame. Every active request now goes through `kick`. The Walk bot counts steps between display frames and fails if there is more than one.

Walk first prepares collision meshes for the rooms in view. It prepares the rest in order of distance while the visitor moves. A door waits for both floors. The aircraft and auditorium draw fixed seats and tiers together when the material and transform match. The original triangles and lightmap coordinates stay intact.

Large opaque WebP textures can stall the main thread during upload even after decoding. The texture worker now draws them onto an offscreen canvas and transfers a temporary bitmap. The renderer releases that extra copy on upload. Transparent images skip the canvas to keep their edge colours.

## Local review

Headless Chrome on an M2 Pro ran `scripts/look/roam-bot.mjs` from 0 to 19.2 on the dev server, at 1456 × 829 with all rooms loaded. The bot held Shift, used the doors, took the flight and returned home without a reset. Before the changes it recorded 976 frames in 71.22 seconds, with 682 gaps over 34 ms. The final run recorded 2,273 frames in 37.96 seconds, with two gaps of 50 ms and one step at most per frame.

At normal walking speed and a device pixel ratio of 2, the same route recorded 3,705 frames in 62.91 seconds. Six gaps exceeded 34 ms, the longest 133 ms. A separate test entered Walk when four rooms were ready and turned in the apartment until the remaining nine loaded. It averaged 58 fps over 8.56 seconds. Five gaps exceeded 34 ms, the longest 67 ms.

At 1440 × 900 the first switch to Walk with all rooms loaded took 230 ms, down from 1,215 ms. Reentry took 1 ms. A separate check changed pickup focus 16 times over 150 frames. Loading the remaining rooms can still cause short pauses. These measurements come from headless Chrome only.

The local captures are in `.cache/room78/entry3/` and `.cache/room78/check3.png`.
