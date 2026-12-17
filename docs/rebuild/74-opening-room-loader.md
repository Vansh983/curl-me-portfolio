# 74. Open in the room while 3D loads

The published homepage painted the graphic walk on a laptop when the home-view script was delayed. The homepage now chooses the desktop view in the document head. It mounts the room before the graphic artwork is parsed. The opening image, introduction and loading indicator can paint while the renderer downloads.

A 104-pixel ring surrounds a doorway beside the introduction. A light travels around the ring while the progress arc follows the existing room preparation signal. When the room is ready, the indicator fades. Reduced motion keeps the light still. Skip works even before the controller arrives.

Headless Chrome recorded zero graphic frames during a desktop cold load and refresh. The Graphic button opened the drawing and Scroll brought back the room. At 390 and 1024 pixels wide the drawing loaded without a 3D request. Crossing to 1025 pixels opened the room. A missing room model showed the retry action, and a successful retry reached the live canvas. Captures are in `.cache/round74/`.
