# 67. Open directly in the room

The homepage used to send the graphic story first. At 1440 pixels wide, holding back the home-view module left the drawing on screen and the desktop introduction inside an inert template. A refresh repeated the switch.

The HTML now places the stage template ahead of the drawing. An inline script at the start of the graphic view checks the shared 1025px breakpoint before the browser parses its artwork. On a laptop it reveals the room and its introduction immediately. The browser preloads the opening image and title font for that viewport. The live canvas fades in over the image as before.

The old opening image also contained a Scroll/Walk switch and part of the development toolbar. The poster tool now hides everything except the canvas during capture. The replacement is a 1440 × 900 WebP of the apartment.

Headless Chrome showed the room with the home-view module delayed at 1025 and 1440 pixels. No sampled frame showed the graphic story on either a fresh visit or a reload. At 390 and 1024 pixels the graphic view opened without fetching the poster, room models or renderer. Checks also covered crossing the breakpoint, switching back from Graphic to the same canvas, and reading the story with JavaScript disabled. Captures are in `.cache/home-first-paint/`.
