---
name: travel-vlog
description: "Turns a day of travel footage from a 360 or action camera (Insta360 X-series .insv/.lrv, GoPro, phone) into short topic videos for YouTube: index every clip into contact sheets and timestamped notes with starred moments, split the day into topics, write one edit list per video with a hook in the first seconds, reframe 360 shots headless with ffmpeg v360, cut, lay music under the camera sound with ducking, normalise to -14 LUFS, make a 1280x720 thumbnail with a face and two to four big words, name everything by one convention, and verify the render and thumbnail before upload. Use when the user says 'make a travel video', 'cut today's footage', 'day 1 video', 'vlog from my Insta360 clips', 'reframe this 360 clip', 'make the thumbnail', 'name the episodes' or 'is this video ready to upload'. Not for HTML motion graphics or explainers (video), AI-generated footage (omnimedia) or photo stitching with the Insta360 SDK."
license: MIT
metadata:
  author: vanducng
  version: "0.1.0"
---

# travel-vlog

A day of footage becomes short videos, one topic each. `scripts/vlog.py` runs the fragile steps. Sources: [research](references/research.md), [source repos](references/sources.md).

## Rules

1. **Originals are read-only.** Work files go outside the footage and any repo, and so does scratch: set `TMPDIR` to the work volume, never the system disk (`render` refuses under 20 GB free, `TRAVEL_VLOG_MIN_FREE_GB`).
2. **Look and listen before cutting.** `index` the proxies, open every sheet, then run `moments` on each clip: it finds where the content is (laughter, cheers and shouts by Apple SoundAnalysis; exclamations and names in the transcript; smiles by Vision; the subject's own motion with the camera's taken out; phone photos taken meanwhile), pairs each reaction with the action in the 6 s before it, ranks them and stars the top five that have a reaction (motion alone is often waves or a swinging camera) in `<clip>.moments.json` with a cause-then-reaction strip. Write each `<clip>.md`: one line per moment, `*` on key moments (every starred one you confirm on the strip), `!` on private ones.
3. **One topic per video, one arc:** arrive, explore, a moment, leave. Shots of 3 to 8 s. Aim for 3 to 6 minutes, but there is no minimum: a film is as long as its shots that pass, and a short calm film beats a long shaky one. Owner taste wins.
4. **Content first.** The story's key moments (the `*` lines: the throw and the win, a laugh, the arrival, the view) stay. The rules below decide how a key moment is shown, never whether: blur or crop the private detail, cut away and come back, hold a still frame, stabilise harder. Privacy is the one hard line: hide the detail, keep the moment. When no technique makes a key moment pass, ask the owner in `questions.md` (the moment, what fails, the options); never drop it quietly. A cause and its reaction are one moment: a laugh never goes in without what made it. `verify` fails a starred moment inside the film's source range that no shot holds, unless `dropped_moments` gives its id, the reason and `"approved_by": "operator"`.
5. **Meter before you list.** A shot goes on an edit list only once it has a shake number, an edge test and a level reading as it would render. Scan the clip for its calm stretches first, pick the picture from those, then list; list every dropped stretch over 5 s with its number and reason. A wish list counted from proxy frames is not a list.
6. **A taste of the place.** Open each scene on an establishing shot held 4 to 6 s with real ambient sound; the first seconds may tease the best moment.
7. **One name everywhere.** Stem `<series>-d<dd>-<nn>-<topic-slug>` (for example `tw26-d01-01-arrival`), title `<Series> · Day <d> · <Topic>`; the `.mp4`, the thumbnail `.jpg`, the edit list and the recipe share the stem. Check with `vlog.py name <stem> --title "..."`.
8. **Undistorted, level, one look.** 360 views at 75 to 90° (over 95° is refused); straighten flat clips with `lens` (`"x5"`); portrait clips fit over a blur. **Level within 2°**: `vlog.py level --apply` reads each flat Insta360 shot's tilt from the camera's own gravity and rolls it. Every other moving shot (360 views, clips stabilised or levelled by another tool, other cameras) is read by a person on the render: the lean of a true vertical (a post, a door frame, a standing person) at its start, middle and end, recorded as `level_read`. Line fitters lock onto perspective and facades, and a gravity roll applied with the wrong sign doubles the lean, so neither counts: never copy a tool's number into `level_read` (`verify` refuses one that names a tool); when nobody has looked, the answer is "not ready: shot N needs a reading". A levelled window keeps 1920 source px from 4K (1.08 zoom from 1080): the fit decides, not a fixed angle. A shot that cannot be levelled is cut, unless it is a key moment (rule 4); `verify` fails a shot leaning 2° or more, an unmeasured Insta360 one, and one with no reading. One `grade` and one `style` from the channel's written style guide. Look at a full-size still of every shot.
9. **No seam.** The two lenses meet at yaw ±90. A subject within 50° of it is shot with `view.stitch: "flow"` (the `.insv` master; aligns the join, then blends), aimed straight at it: aiming away cuts it. `verify` refuses an unstitched view on the join. Nobody nearer than about 1.5 m sits on the join: the blend doubles a near head.
10. **Eye level, at the people of the story.** Never up from under a chin, down onto a head, or the lens within about 1 m of a face; when someone talks, the view is on them, not a listener; the group beats a single. Cut rather than aim at the wrong person. **Point the view at the people of the story,** or a named `landmark` when nobody is there. On 360, follow them with `view.track`; on flat footage, pick the ranges `find-people` lists. **The camera holder stays behind the camera:** tag their few seconds `holder`; `verify` caps them. A map card is a `still` drawn by `vlog.py card`: real OpenStreetMap water, roads, metro and district lines around a pin checked against a search of the place's name, with the name in English and Chinese, the district, the city, the time and "from" on a journey. `verify` fails a map card with no drawn geography, an unchecked pin or a missing field. A `caption` names a place or a moment.
11. **Frame the whole subject.** Each shot names its `subject` (people, sign, object or `place`: a street, a crowd) and is aimed at its middle with fov = its width + 15% (`fit` on 360; a place by eye). No face or head touches an edge; a sign is whole, level and held 2 s + 0.3 s a word (max 5 s). Too wide: faces or text first, then a pan. `verify` fails an empty view, a cut subject and a short sign.
12. **Thumbnail: the place or the moment, not the camera holder, two to four big words,** the lower-right corner clear, one layout per series. Look at the phone-size preview.
13. **Sound.** Camera sound leads over a quiet, ducked music bed: about 10 dB under it and 18 dB under voices, about -14 LUFS. `verify` measures it; voices are the lines the transcript says are heard, so transcribe before rendering (on flat road or crowd noise the loudest windows are only noise). Music: unclaimed instrumental unless the owner accepts claims. Licence and credit in the edit list, title in the description.
14. **Privacy, picture.** Cut or `blur` any card, receipt, booking, passport, address, screen, live location or person who has not agreed, and keep it out of the title and description. Where you sleep is an address: nothing from the drop-off, the lobby or the room, and no lane, alley or door number near it.
15. **Privacy, sound.** `transcribe` every clip, run `sound` on each edit list and read every audible line, listening to the ones marked doubtful (`LISTEN`: Whisper invents words over music and water). `mute` or cut passwords, money, booking or passport numbers, the hotel or an address, names of people who have not agreed (`private_names`), calls, private or tense moments, strangers close to the mic. When unsure, cut.
16. **Steady and calm.** Stabilize before you aim (360: the camera's gyro with horizon lock; flat: gyro or a two-pass stabilizer with a modest crop) or leave the shot out; then hold it long enough to read. `verify` fails a shot whose fastest frame corner still moves 9 px RMS or more (1920 wide, after a 0.5 s high-pass, roll included) and any shot under 3 s; `min_hold_s` in the edit list may raise the floor, never lower it. A shaky shot keeps its steadiest 3 to 6 s or goes; a key moment goes nowhere (rule 4). A move (pan, slide, roll) stays inside the picture: `verify` fails a frame whose edge goes flat black while its middle is lit, which the shake meter cannot see; slide one crop over one tall render, never two pieces joined. Every shot's sound lasts exactly as long as its picture (its frame count over the fps), so the joined sound stays on its picture; `verify` finds each shot's own camera sound in the film and fails a lag over 20 ms. Each cut only de-clicks (10 ms in, 20 ms out) and `render` lays the incoming shot's own first 0.12 s under the cut, in sync, so the joins carry no V-dip; `verify` fails a cut where the sound still falls 10 dB or more within 0.1 s (a loud shot into a quiet one: lay an L-cut tail of the outgoing clip).
17. **A complete ending.** Close on a resolving shot (leaving, a wide, a laugh, a look back) held 4 to 6 s. The music ends on its own outro: `"end": "outro"` on the bed aligns it backwards so the track's ending lands on the last frame. The picture fades about 2 s and the sound about 3 s (`ending`); an end card of 2 to 3 s may follow (`"end_card": true`). `verify` fails a closing shot under 4 s, a picture fade under 1.5 s, sound above -30 dB in the last 0.5 s and music stopped more than 0.5 s from a phrase end.
18. **Verify pixels, then a 9/10 score.** `verify` must print `ok`; then open `<stem>.sheet.jpg` and the thumbnail. A reviewer who did not cut it scores it on [the ten checks](references/qa-score.md) in `<stem>.qa.md`; nothing uploads under 9, and `verify` fails a lower score.

## Workflow

```bash
V=scripts/vlog.py   # inside this skill
python3 $V index /footage/LRV_*.lrv --out WORK/index --every 8 --clock-offset-hours 1
python3 $V transcribe /footage/LRV_*.lrv --out WORK/index --language vi   # once per clip, cached
# read the sheets, fill WORK/index/<clip>.md, group the day into topics
# each edit list sets "transcripts": "WORK/index" so sound and verify find them
python3 $V moments /footage/VID_*.mp4 --out WORK/index --names Ben Mia   # starred moments, cause -> reaction
python3 $V card WORK/cards/nm.json --out WORK/cards/tw26-d04-nm-map.png    # a real map card, pin checked
python3 $V find-people /footage/VID_*.mp4             # source ranges with people, for picking shots
python3 $V name tw26-d01-01-arrival --title "Taiwan 2026 · Day 1 · Arrival"
python3 $V sound  WORK/tw26-d01-01-arrival.json            # every audible line; exit 1 on an unmuted flag
python3 $V people WORK/tw26-d01-01-arrival.json           # people, signs, cut subjects per view (Apple Vision)
python3 $V fit /footage/VID_x.insv 258 --yaw -110 --pitch -30   # a 360 view holding the whole subject
python3 $V level  WORK/tw26-d01-01-arrival.json --apply   # tilt from the camera's gravity -> roll per flat shot
python3 $V render WORK/tw26-d01-01-arrival.json --draft   # quick look, then without --draft
python3 $V thumb  WORK/tw26-d01-01-arrival.json
python3 $V verify WORK/tw26-d01-01-arrival.json           # exit 0 = ready to upload
```

Asked whether a render is ready, run `verify` on it and answer from its FAIL lines: stills cannot show shake or a 3° lean, and `verify` measures every shot (`shake`, `level`, the music bed and the reviewer's score are in `<stem>.verify.json`). It writes only reports beside the render.

`--clock-offset-hours` is local time minus the camera clock. Edit list fields: [references/edit-list.md](references/edit-list.md). 360 views (yaw, pitch, fov, pans, tiny planet) and the X5 file layout: [references/insta360-360.md](references/insta360-360.md).

## Upload

Use the `youtube-upload` skill. Confirm the signed-in account and channel first. Upload Private unless the owner says otherwise (Unlisted is public to anyone with the link), with the thumbnail, title, a short description (places, music credit) and the series playlist. Public, deleting and messages wait for the owner.

## Report

Per video: stem, length, loudness, music, privacy cuts, link.
