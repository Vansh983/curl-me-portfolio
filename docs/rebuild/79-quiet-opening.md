# 79. Open directly on the apartment

The animated doorway, progress ring and loading card are gone. The opening image and introduction stay visible while the live room loads. A small Read without 3D button sits in the bottom right until the room is ready. Screen readers still get status updates. The retry panel appears on failure.

Headless Chrome at 1440 × 900 showed the desk unobstructed with the renderer held back. Selecting Walk during that delay entered Walk when ready, then Scroll returned to the text. At 1025 pixels wide the keyboard could skip before the controller arrived. Blocking the apartment model showed the error, and retrying with it available opened the live room. Captures are in `.cache/round79/`.
