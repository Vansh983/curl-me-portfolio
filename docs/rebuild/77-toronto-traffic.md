# 77. Toronto traffic in Walk

The apartment has an optional traffic sound. In Walk, the speaker takes the place of the disabled text control. Click it or press M to toggle the sound. Every page load starts muted. The choice lasts while the page is open.

## The sound

[TRP recorded distant traffic on a Toronto rooftop](https://freesound.org/people/TRP/sounds/572530/) and released the recording under CC0. The loop uses seconds 19 to 59 of the high quality preview. It starts at second 23 and overlaps the last four seconds with the first four using an equal power crossfade. The mono mix cuts low rumble and lifts the midrange for laptop speakers. The 36 second MP3 is 180,601 bytes. Only the first request for sound loads it.

`stage-traffic.ts` places the sound just beyond the middle of the window. Turning changes the stereo balance. The sound gets quieter and loses high frequencies toward the back wall, fading out at both doors. Leaving the room, switching views or hiding the tab fades the sound and suspends the audio context. The same loop resumes on return if the visitor left it on.

## Review

Headless Chrome at 1440 × 900 made no audio request on entry. A failed request could be retried. Muting during a delayed download kept the output silent. The stereo meters switched sides when turning at the window. The measured gain was 0.62 at the glass, 0.22 at the opening position and below 0.03 at each doorway.

The audio context suspended in Scroll, Graphic and the Delhi bedroom, and on a simulated tab visibility change. It resumed in the apartment. The button, M and keyboard activation were checked. The regular Chrome window was not inspected. Local captures and the stereo sample `window-to-hall.mp3` are in `.cache/room77/`.
