# 80. From blueprint to apartment

The chosen opening starts with a drawing of the Toronto apartment. A warm line reveals the existing night view from left to right. The notes fade just before the line reaches their letters. “Loading the journey” sits above the percentage in the lower right. The Graphic and Read without 3D controls stay available in the opposite corner.

`JourneyOpening.astro` draws the room in the poster's 1440 × 900 coordinates. The SVG and poster crop from the same centre. The line and the drawing share one progress value. If the apartment camera changes, check the tower, light and desk against the new poster halfway through the reveal.

## When the screen opens

The percentage counts 42 completed steps. Each of the 13 rooms counts once for assembly, once for warming the renderer and once for Walk collision geometry. The environments, phone and first live frame supply the other three steps. A glint travels down the line during longer steps. Reduced motion keeps the drawing still while the percentage updates.

The chapter spacers stay measurable while the text and controls are hidden. The page unlocks when the first frame has passed through the normal effects. Preparing every room up front adds to the opening wait. It removes room downloads and the first collision build from the walk. There is no minimum wait or change to the lighting, route or story.

## Local checks

Headless Chrome showed all 13 rooms and 33 interactions ready at the reveal. The keyboard and scroll wheel could not move the page under the drawing. Walk opened immediately and Scroll resumed afterwards. Graphic, returning to the loader, keyboard skip, reduced motion and retry after a missing model worked. Phones and tablets at 390 and 1024 pixels opened Graphic without downloading the 3D poster or models.

The first dev audit found that Graphic could measure a zero-height SVG before the home view script applied its hidden attribute. It now checks the desktop view before measuring. Chrome also traced repeated fetches of the poster and Google photos to Astro's dev toolbar. The same scroll audit with the toolbar disabled logged no late assets, page errors or context loss. It did log occasional long tasks after the reveal. Local dev timing varies with machine load.

The audit took 12 seconds to reach the live frame on a local dev server. In a separate scroll run at 1600 × 1000, 21 of 25 samples had a longest frame interval of 22 ms or less. The largest gap was 103 ms around chapter 6.4. The full Walk run on the preloaded rooms took 38.25 seconds for 2,253 frames with seven intervals above 34 ms and at most one movement step per display frame. The run is in `.cache/room78/preloaded80.log`. Loading states and audits are in `.cache/round80/`.
