# Reviewer score: 9/10 before upload

A person who did not cut the video scores it out of 10 and writes `<stem>.qa.md` beside the render: the score on the first line (`8/10`), then every miss with its shot and second. `verify` reads the first `N/10` in that file: under 9 fails, and no file is a note that the upload waits. From an owner's review of live videos, 2026-11-29: shake, tilt, cuts too fast, a lens under a chin, the view on the wrong person.

## Hard checks (one point each; any miss caps the score at 8)

1. **Level.** Horizon level and verticals vertical within about 2°. A shot that cannot be levelled cleanly is cut. Measured: `verify` (from `vlog.py level`); a disputed shot is settled by numbers on the film, a line fit on the centre verticals every few frames, not by eye. Verticals leaning together at the top of a frame looking up are keystone, not roll. A camera that rolls on through a calm shot, further than a crop can level with the subject whole, cannot be levelled: cut it, or ask the owner when it is a key moment.
2. **Steady.** The camera meter under 9 px. Measured: `verify` (`shake`). A swinging arm is not shake.
3. **Pace.** Every shot, card and freeze at least 3 s (`min_hold_s` may raise it). Measured: `verify`.
4. **Eye level.** Never up from under a chin, down onto the top of a head, or the lens close to a face (about 1 m at least). By eye, full size.
5. **Aim.** The group when it fits; the person talking, not a listener; nobody who is not part of the moment. Cut rather than aim at the wrong person. By eye, with the sound. A voice laid over another shot plays over its speaker or the group it belongs to, in frame for the whole line; read the frames under the line, not the shot's name.
6. **Whole.** The person or thing the shot rests on is whole. Measured in part: `verify` (`subject`); the rest by eye.
7. **Privacy.** No phone number, plate, payment code, screen, door or room number, or a private name heard. A number that reads in an enlarged crop counts.

## Soft checks (one point each, no cap)

8. **Sound.** The real sound leads; the music bed sits about 10 dB under it and about 18 dB under voices (`verify`: `music_bed`), rising only in gaps and under cards.
9. **Earns its place.** Each shot does work; the same empty scene held past about 8 s loses the point.
10. **Story.** A good moment dropped that could have been reframed, steadied or cropped loses the point.

9 means all seven hard checks and at most one soft miss; 10 is everything. A check that cannot be measured (no shake number) blocks the score.
