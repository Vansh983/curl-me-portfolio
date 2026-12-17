# 82. Views through open doors

The first view of Sydney from the auditorium showed a blank window. All 13 rooms were already loaded. The room switch hid the harbour, and even with the harbour visible the auditorium's fog ended at 200 m. The Opera House stands 260 m away.

`stage-views.ts` uses the camera, the actual openings in the shells and the door positions. Scroll and Walk use the same check. Sydney keeps its harbour haze on the distant meshes. The nearby railing, lamp and pavement share the promenade geometry so they appear with the harbour without drawing the entire walk from the auditorium.

Two views can share a frame. The window separates Sydney Harbour from Vancouver through the south door. The apartment passage keeps Toronto's night sky separate from Delhi's daylight. From the convocation hall the door at either end can show Volta or Floqer. The rooms keep their own lighting and story cues.

## The pause inside Sydney

Turning toward the whiteboard was enough to draw hundreds of cubes in Vancouver's Digital Orca behind the wall. The model uses one cube geometry, four materials and 962 placements. The renderer now submits four instanced meshes and keeps every block's original transform and shadows. This cut the mean draw calls on the Vancouver leg from 1,569 to 461 in two local Walk runs.

Another pause remained. A WebGL trace caught three shader compilations as the air mattress gained focus and one on the whiteboard. Three's material clone drops the shader hooks. The highlight now keeps the baked shader and reuses its tinted material. The second trace saw no slow shader queries on the route.

## Checks in headless Chrome

Holding the Opera House file back left 12 rooms loaded, the blueprint visible at 31% and the page still locked after wheel and Page Down input. Releasing it brought all 13 rooms to the opening frame. No stage assets were requested after the reveal. The shader program count stayed constant across the sampled Scroll positions, including the approach to Sydney in both directions.

The captures in `.cache/round82/` include the view from 4.8 m back in the auditorium, the first gap as the door swings, the reverse view and the view through the passage. Check the near railing as well as the distant landmark. The exterior of the Bean house has a solid east wall, so keep that exterior out of the auditorium's view.

The final Walk bot run on an M2 Pro at 1456 × 829 returned to the apartment in 37.94 seconds with 2,275 frames. The longest interval in Sydney fell from 83.4 ms to 16.8 ms. One interval on the flight took 49.9 ms. These are local samples. The full run is in `.cache/round82/final82.log`.
