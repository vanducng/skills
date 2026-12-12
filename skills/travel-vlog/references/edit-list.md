# Edit list

One JSON file per video, named `<stem>.json`. `render`, `thumb` and `verify` read it.

```json
{
  "stem": "tw26-d01-01-arrival",
  "title": "Taiwan 2026 · Day 1 · Arrival",
  "description": "Landing at Taoyuan on our first morning in Taiwan.\n\nMusic: <title> by <artist> (YouTube Audio Library)",
  "output_dir": "/path/to/work/day1/out",
  "transcripts": "/path/to/work/day1/index",
  "size": [1920, 1080],
  "fps": 25,
  "length_s": [0, 360],
  "loudness_lufs": -14,
  "fade_s": 0.8,
  "music": [
    {"file": "/path/to/work/music/track.mp3", "title": "Track", "artist": "Artist",
     "licence": "YouTube Audio Library licence", "credit": "",
     "from": 0, "at": 0, "gain_db": -16, "fade_in": 1.5, "fade_out": 2.5}
  ],
  "duck": {"threshold": 0.03, "ratio": 6, "attack": 80, "release": 600},
  "thumbnail": {"src": "/footage/clip.mp4", "t": 31.2, "words": ["FIRST", "TIME", "TAIWAN"],
                "side": "left", "view": {"x": 0.6}, "badge": "DAY 1"},
  "shots": [
    {"src": "/footage/LRV_..._083.lrv", "in": 48.0, "out": 52.5,
     "view": {"yaw": 0, "pitch": 5, "fov": 90, "yaw_end": 40},
     "hook": "First time in Taiwan"},
    {"src": "/footage/VID_..._084.mp4", "in": 12.0, "out": 15.0,
     "title": {"text": "Taoyuan Airport", "sub": "06:40"}, "audio": 0.8},
    {"src": "/footage/VID_..._089.mp4", "in": 60, "out": 300, "speed": 20, "audio": 0,
     "blur": [{"x": 0.62, "y": 0.70, "w": 0.15, "h": 0.12}]}
  ]
}
```

| Field | Notes |
|---|---|
| `stem`, `title` | Must pass `vlog.py name`. The day in the title matches the stem. |
| `output_dir` | Never the footage folder. Defaults to the edit list's folder. |
| `fps` | 25 for 50p sources (clean halving); 30 when most shots are 29.97 or 60. |
| `shots[].in/out` | Seconds on the source. `speed` above 1 makes a time-lapse (audio is sped up between 0.5 and 2, otherwise set `audio: 0`). `out` may not pass the source's end by more than one frame: `render` and `verify` fail it, because the render would hold the last frame (a frozen hold). Take an out point from the baked file's length, not the window you asked for. |
| `shots[].view` | See [insta360-360.md](insta360-360.md). 360 `fov` defaults to 90 and may not exceed 95. `projection` forces `flat` or `dfisheye` when the frame shape misleads. |
| `shots[].view.fit` | `blur` places a portrait (or rotated) clip whole over a blurred copy of itself; `crop` fills 16:9 by cropping. Portrait defaults to `blur`. Clips stored with non-square pixels (an X5 portrait clip is 1920x1080 at SAR 81:256, really 608x1080) are resampled to square pixels first, always. With `roll`, a blur fit keeps the largest upright rectangle of the turned frame, so no black wedges show. |
| `style` | The channel look from its written style guide: `font` (a .ttf path), `text`, `accent`, `rule`, `badge`, `shade`, `stroke` as `#RRGGBB`. Titles, hooks and the thumbnail draw with it; without it they draw white and yellow on black. |
| `lens`, `shots[].lens` | Straighten a barrel-distorted flat clip before the view: `"x5"` (Insta360 X5 single-lens: k1 0.12, k2 0.015, 14% crop) or `{"k1", "k2", "crop"}`. Off by default; the shot's value wins. The edit's `lens` never reaches a `still` or a `card` shot; `verify` flags an unmarked clip that looks like a rendered card (a `cards/` folder, `card` or `.clip` in its name). |
| `shots[].card` | `true` on a rendered card clip (an MP4 title or map card): no lens correction, and no join fill out of it. |
| `grade` | One ffmpeg filter chain applied to every footage shot and the thumbnail (not to a `still` card), from the channel style guide. |
| `shots[].still`, `dur`, `fade_in`, `fade_out` | A card instead of footage: `{"still": "map.png", "dur": 3}` (or `{"kind": "still", "src": ...}`). The PNG (send it at the output size) is fitted, held `dur` s, ungraded, silent, faded in and out through `style.card_fade` (0.4 s); the music plays on. One card per video, 2.5 to 4 s; a map card is drawn by `vlog.py card` (see `shots[].map`). |
| `shots[].caption` | A short line low in the frame: `"caption": "Lanterns up"` or `{"text": "...", "at": 0.5, "dur": 2.5}`. `dur` defaults to 0.6 s + 0.07 s per character, 2 to 3 s (to 4 s on two lines). `render` and `verify` fail a caption on shot 1, on a shot with a title or hook, over two lines (`\n` breaks a line) or a line over `style.caption.max_chars` (42), ending after its shot, or less than 10 s after the last one (`shots[].caption_gap_s` lowers that gap for one shot, for a run of photo notes the owner allows). A Chinese name in a caption renders in `style.caption.font_cjk` (default a system CJK font), since the Latin caption fonts carry no CJK. |
| `style.title_shade` | Opacity (0 to 1, default 0) of a `style.shade` gradient in the lower-left corner behind place titles, gone at 60 % of the width and 45 % of the height; it fades with the title. Use it when titles wash out over pale ground. |
| `style.caption`, `style.card_fade` | Caption look in 1080p pixels: `font`, `size` (54), `color`, `box`, `box_alpha`, `radius`, `pad` [x, y], `bottom` (box bottom above the frame edge), `fade` (0.2), `max_chars`. `card_fade`: the colour a card fades through (default black). |
| `shots[].view.track` | A 360 view that follows its subject: `[[t, yaw, pitch], ...]`, `t` in seconds from the shot's `in`, eased between keys, the short way round. Take the yaw and pitch from `vlog.py people` (the `sphere` positions of each sample). Replaces `yaw`, `yaw_end`, `pitch`, `pitch_end`. |
| `shots[].view.stitch` | `"flow"` renders a 360 shot from the `.insv` master through `scripts/stitch.py` before the cut: each lens is reframed alone, dense optical flow aligns them in a ±7° band around the join, then they blend, so a face or the horizon on the join does not split. About 4 s of work per second of footage, cached by its inputs in `~/.cache/travel-vlog/stitch/`; needs `uv` (numpy, opencv). Without it, `verify` refuses a view that holds the join. |
| `shots[].edge_checked` | Why a shot whose subject the detector sees cut at the edge is fine, after a person looked at it at full size: `"a stranger at the next table; the family is whole"`. The detector cannot tell the family from a stranger; this records the look instead of recutting. The sign read time is still checked. |
| `shots[].view.roll_track` | With `stitch`: `[[t, roll], ...]` to keep a tilting horizon level through the shot. |
| `shots[].subject` | What the shot is about: `"people"` (default), `"sign"`, `"object"`, or `"place"` for a street, a crowd or a view, where strangers, shop signs and stalls at the edge belong to the scene; a place shot is not checked for cuts and is framed by eye (`fit` takes people, sign or object). `people` and `verify` fail when the frame edge cuts it in two or more samples (a face at any edge, a person at the top or the sides, text, the largest object), and a `sign` held under 2 s + 0.3 s a word (max 5 s). Find a 360 view that holds it with `vlog.py fit <src> <t> --yaw --pitch --subject`. |
| `shots[].landmark` | What a shot shows when nobody is in it on purpose (`"waterfall"`, `"lanterns"`, `"barrels"`). Without it, `verify` fails a view with nobody in it for over 3 s: on 360, while people are elsewhere in the sphere; on flat footage, at all. |
| `shots[].holder`, `thumbnail.holder` | `true` when the camera holder's face is in the frame (a 360 selfie view, a turned-around flat clip). `verify` and `render` fail when tagged shots run over 4 s in a row (`holder_stretch_s`), over `holder_max_s` in all (default 10 % of the length, at least 4 s), or the thumbnail is tagged. |
| `min_real_px` | The fewest source pixels a shot may hold across the output width; default 3/4 of it (1440 for 1920). `verify` fails a shot under it: a 360 view holds `fov` x the source's px per degree, a flat crop what is left after lens crop, roll and zoom, a portrait fit its height across the frame height. A 360 move of 2 s or less may tighten to a 1.5x upscale at one end. |
| `length_s` | Allowed length in seconds for `verify`; default `[0, 360]`: no minimum (a film is as long as its shots that pass), six minutes at most. |
| `min_hold_s` | The shortest shot `verify` accepts; default and minimum 3. A shot with `tag: "ACTION"` (one beat of a run, a crossing, a throw, cut to the music) is exempt. Raise it for a calmer film. `verify` also measures each shot's shake (the fastest frame corner after a 0.5 s high-pass, roll included) and fails 9 px RMS or more; `verify.json` lists every shot's number under `shake`. |
| `shots[].tilt_deg`, `kept_px`, `kept_min_px` | Written by `vlog.py level` for Insta360 flat clips (its sensor map is the X5's): the source's tilt from the camera's own gravity (`null` when the file has none), and the source pixels a levelled landscape window keeps across (at least 1920 from 4K, at most a 1.08 zoom from 1080). `verify` fails a flat shot whose `tilt_deg + view.roll` is 2° or more, one under its `kept_min_px`, and an Insta360 flat clip with no `tilt_deg`. `level --apply` sets `view.roll = -tilt_deg`. |
| `shots[].level_read` | `{"deg": -0.4, "on": "the rail posts at 0.5, 2.0, 3.5 s"}`: a person's reading of the lean on the render, for every moving shot gravity does not measure (360 views, clips stabilised or levelled by another tool, other cameras, a file with no gravity). Read a true vertical at the start, middle and end and give the worst. `verify` fails a shot with no reading, one with no `on`, and one leaning 2° or more. Line fitters lock onto perspective and facades: they are not a reading. |
| `shots[].hook` | Big centred words over the first seconds of the shot. Use on shot 1. |
| `shots[].title` | Lower-left place and time; `at` and `hold` in seconds. |
| `shots[].audio` | Camera sound gain, 0 to mute. The shot plays the first audio stream ffmpeg can decode, so an iPhone `.mov` whose first stream is spatial audio (`apple_apac`) plays its AAC stream; a clip with no decodable audio is silent. The sound starts at the shot's first frame even when `in` is a hair below 0. |
| `shots[].afade_in`, `shots[].join_fill` | Seconds the shot's camera sound fades in after the cut (default 0.01, a de-click). `render` lays the shot's own first 0.12 s at -4 dB under the cut into it, in sync, so the two de-click fades leave no V-dip; `"join_fill": false` on a shot (or on the edit list) skips it. No fill goes into a still, a speed change, a flow-stitched or silent shot, a shot muted at its start, or a cut an `inserts[]` entry already covers. The recipe lists the fills under `join_fills`. |
| `shots[].afade_out` | Seconds the shot's camera sound fades out before the cut (default 0.02, a de-click). Use 0.5-1 s when the next shot is silent (a still, a card), so the sound does not stop dead. Each shot's sound is padded with silence to the shot's length, so a baked clip whose audio runs short cannot pull the later shots early. |
| `shots[].mute` | `[[a, b], ...]` source seconds where the camera sound is silenced (the music keeps playing). |
| `transcripts` | Folder of `<clip>.transcript.json` from `transcribe`; default `<output_dir>/index` when it exists, else the output folder. |
| `private_names` | Names that must not be heard; `sound` and `verify` flag them. |
| `shots[].blur` | Boxes as fractions of the frame, blurred for the whole shot. Prefer cutting the shot. |
| `music[]` | `at` is where it starts in the video, `from` where in the track, `length` how long (default to the end). Several entries mix. `licence` and `credit` are required by `verify`. |
| `music[].end` | `"outro"` aligns the bed backwards: `from` becomes the track's own ending minus the bed's length, so the outro lands on the last frame (the recipe records the `from` used). `verify` fails a last bed that stops more than 0.5 s from a phrase end (a dip 10 dB under the 2 s before it) or the track's ending. |
| `ending` | `{"picture_fade": 2.0, "sound_fade": 3.0}`, the defaults: the picture fades out over 2 s and the mix over 3 s. `verify` fails a closing shot (the last one that is not an `end_card`) under 4 s, a picture fade under 1.5 s and sound above -30 dB in the last 0.5 s. `fade_s` is now only the fade in. |
| `shots[].end_card` | `true` on an optional 2 to 3 s card after the closing shot (series title, day). |
| `shots[].source` | For a clip baked elsewhere (a blur pass, a stitch): `{"src", "in", "out"}` on the camera clip it came from, so `verify` can match it to the clip's moments. |
| `moments_dir` | Folder of `<clip>.moments.json` from `vlog.py moments`; default `transcripts`, then `<output_dir>/index`. `verify` fails a clip with no moments file, a starred moment inside the film's source range that no shot holds, and a shot that keeps a reaction but not its cause. |
| `dropped_moments` | `[{"id": "m59", "reason": "...", "approved_by": "operator"}]`: a starred moment left out on the owner's word. Any other approver fails. |
| `moments` | Ids of moments the list claims to hold (`["m59"]`); `verify` fails one no shot holds. |
| `shots[].map` | `true` on a map card whose file name lacks "map"; `verify` reads the `.card.json` that `vlog.py card` writes beside the PNG (drawn geography, the pin check, name, name_zh, district, city, time). A pin with no search match within 1 km needs `pin_check.checked_by` (for example "phone GPS EXIF") in the card JSON. |
| `duck` | Sidechain from the camera sound's speech band; `false` turns it off. |
| `inserts[]` | Extra sound laid over the film: a line spoken off camera, a J-cut. `{"src", "ss", "dur", "at", "gain_db", "fade", "cam_duck", "mus_duck"}`: `ss` and `dur` in the source's seconds, `at` in the film's, `fade` the in and out fade (default 0.05 s). `cam_duck` and `mus_duck` (`{"from", "to", "db", "ramp"}`, film seconds) lower the camera sound and the bed under it. Put the line where nobody on screen is talking. |
| `music[].gain_db` | The bed's level before ducking (default -14). `render` measures how far the ducked bed sits under the camera sound (`music_bed` in the recipe: the median gap where the camera is audible, and where it is loudest); `verify` fails a bed less than about 10 dB under the camera or 18 dB under voices (2 dB slack). Voices are the transcript's heard lines (not muted, not doubtful); with no transcript, the loudest fifth of the windows (`voices_from` says which). Gaps and cards, where the bed may rise, are left out. |
| `thumbnail` | `src` and `t` pick the frame; `view` as for a shot; `lines` overrides how the words break; `colors` per line; `y` the top of the first line (share of the height); `width` the most a line may span (share of the width, default 0.5, so the face side stays clear). |
