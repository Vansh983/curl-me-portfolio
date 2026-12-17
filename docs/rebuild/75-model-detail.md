# 75. Model detail in Scroll and Walk

Both modes use the same models. The camera path, doors, object placements, 33 interactions, wording and default view remain as they were.

The keyboard caps have sloping shoulders and the laptops have a hinge, a rim and a separate trackpad. The monitors have a joint between the stand and panel. The books have page edges and binding bands. The cabin screens sit on stepped housings and the cup has a rolled lip and a recessed lid. The campus windows share one frame design. The redwoods carry overlapping sprays on the existing canopy.

The Toronto apartment picks up cool light from the glass along the desk and chair. The skyline keeps its original lit windows, with reflections on the dark panes. The tower has recessed observation deck glazing, elevator rails and shading down its legs. The close model uses 3,900 triangles within the existing 4,000 limit. The roof of Rogers Centre follows its original footprint with finer curves.

## Keeping the original objects

The old shapes still carry their lightmaps and control collisions and picking. A prop can have one extra mesh of small parts with vertex colours, built in the geometry worker. The runtime and Blender export both treat `mat:modelTrim` as live. The small parts follow the prop when picked up. Future changes to the large baked shapes still need a rebake.

The small repeating colour maps for wood, plaster, cloth, carpet, leather and paper share one source per finish. The renderer normalizes their average brightness and keeps existing colour textures. The surface normals modulate the baked light. These changes add no model or texture downloads.

## Review

Headless Chrome captures at 1440 × 900 are in `.cache/quality75/before/` and `.cache/quality75/final/`. The side-by-side crops are in `.cache/quality75/comparison.png`. This round covers visual quality. The captures came from the dev server and provide no production speed measurement.

The review covered 17 Scroll positions. The Walk bot completed the route through the flight and back into the apartment. Separate checks opened and closed the desk and laptop views and picked up and put back the figures. The opening picture was recaptured from the apartment.

The first Walk run used the return-to-path shortcut at Volta while another capture was running. The doorway passed in isolation. A second full run with no other captures completed without the shortcut. It recorded 1,103 frames in 46.23 seconds, with 522 intervals longer than 34 ms. The walk still has slow frames in this environment.
