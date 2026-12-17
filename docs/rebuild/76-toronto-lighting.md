# 76. Toronto at dusk

The apartment is the first room to get a full lighting pass. Scroll and Walk share the room. The camera keys, furniture positions, words, 33 interactions and default view stay the same.

## Inside the room

Blender bakes warm light around the reading lamp, desk and ceiling fixtures and cool light from the window. The bake includes contact shadows, so the renderer skips the extra ambient occlusion pass in the baked apartment. Other rooms keep their existing settings. Looking at the desk up close keeps its baked light.

The desk has a brass edge and supports. The window has inset frames and a sill. The bedding and rug share a blue palette with a woven stripe and a fine border. The glass draws reflections of the lights that move with the viewpoint. It stays out of picking and collision checks.

The sky gradient now puts the horizon at the equator of the sky sphere. Haze softens the line between the lake and the sky. A pale triangle below the skyline turned out to be the Delhi neighbour's ground. Both the baked and live versions of that backdrop now show only in sets 1 and 2.

## Assets and movement

All 132 primitives matched the previous bake in material, positions, indices and lightmap coordinates. The existing compressed model stayed in place. The new lightmap adds 4,426 bytes. The refreshed opening picture adds 18,992 bytes.

Short scrolls in the apartment use a faster, critically damped spring. On the local dev server, a scroll from chapter 0 to 0.47 reached 90% of its target in 375 ms, down from 647 ms. This was one run each in headless Chrome at 1440 × 900 with the world loaded. It measures camera response only.

## Review

The comparison is in `.cache/room76/comparison.png`. Headless Chrome checks covered the opening with and without text, a narrower window, the bed, desk, shelving, glass, both doorways and the return home. The desk still opens in Walk.

The Walk bot completed the route without a reset or a shortcut. It recorded 974 frames over 59.11 seconds, with 677 intervals longer than 34 ms. Slow frames remain across the wider journey. The regular Chrome window was not checked.
