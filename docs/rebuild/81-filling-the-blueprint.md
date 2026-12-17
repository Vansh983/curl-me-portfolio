# 81. Filling the blueprint

The moving gold line and the trial soft edge are gone. The blueprint fills with the actual apartment colours, one object at a time. A fine blue stroke traces each shape while colour fills it. The skyline starts first, then the windowpanes, lamp, books and screens. The bed, floor, wall and ceiling finish the picture.

`JourneyOpening.astro` draws 31 regions over the existing sketch. Each has a start, end, direction and outline. The regions share one SVG pattern in the poster's 1440 × 900 coordinates. Every fill uses the same crop, so the tower and furniture stay in place. The existing stage progress drives both the outlines and fills. The live frame takes over as soon as the stage is ready. Reduced motion keeps the blueprint still.

The label uses sentence case and the existing Inter font. Its [tabular figures](https://rsms.me/inter/) keep the percentage stable as the digits change. The pale blue text comes from the blueprint palette. The [R–K portfolio case study](https://tympanus.net/codrops/2026/04/07/r-k-26-the-thinking-and-code-behind-a-portfolio-led-by-presence/) shows how a portfolio can prepare the scene behind the opening artwork. Here, the outlines follow the apartment itself.

Headless Chrome captures at 1025, 1280, 1440 and 1536 pixels wide are in `.cache/round81/` and `.cache/round80/fill81/`. The live check reached 100% with all 13 rooms loaded and 33 interactions available. Walk and Scroll both worked after the reveal.
