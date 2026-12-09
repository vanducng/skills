# Insta360 Studio as the base for 360 shots

Insta360 Studio (macOS desktop app, checked on 6.0.8, 2026-12-09) stitches, stabilises and exports a `.insv` 360 clip better than a headless `v360` reframe of the fisheyes. It has no CLI, so you drive its window with guarded clicks. Studio makes the equirect: the stitch, FlowState with horizon level, and the native colour. This skill's tools then work on top of that file: the reframe (aims), the grade match, face light and denoise. Fall back to the `v360` route only when the Studio file shows a visible failure.

## What to export

| Setting | Value | Why |
|---|---|---|
| Export type | 360 Video, the built-in preset "Match source video parameters" | 5760x2880 at the source's 59.94 fps, bitrate "Original" (about 156-162 Mb/s), H.265. This is the maximum; there is nothing higher to set. |
| HDR, Bottom Stitching, APMP | off | |
| FlowState stabilisation | on | gyro stabilisation with horizon level |
| Direction Lock | on by default for these exports (a world-fixed heading, so aims stay put); off where the view should follow the camera's turn | A fresh clip starts with it OFF. |
| Tilt Recovery, Jitter restoration | off | |
| Range | the edit's window plus 1 s handles each side | Studio's trim handles land within about ±0.3 s, so find the real start (next section). |

- The preset is not stored: the export dialog needs one physical click on the 360 radio each time.
- Studio's Imaging toggles (Color Plus, Clarity Plus and the others) persist from one clip to the next, so a clip can open with an effect left on from the last one. Before each export, set every toggle on purpose, check it in a screenshot of the panel, and list the toggles in the export's `.settings.md`. Two exports that should differ but measure the same (luma, saturation, sharpness at one frame) mean a toggle never reached the export. Set a toggle with a physical mouse click on the control: an accessibility press flips the checkbox on screen and in the accessibility tree, but the export renders without it (measured 2026-12-09: Color Plus by AX press exported equal to plain, by click +9 luma on the same frame).
- Studio ignores the filename you type. It writes to its own Exports folder, so `mv` the file afterwards to `<clip>_<in>-<out>_<variant>_fs.mp4` beside a `.settings.md` that lists every setting above.
- Budget: about 1.2 GB per footage-minute; an export takes about 0.6x realtime on an idle Apple-silicon Mac, and 3-4 s per footage-second when the host is busy.

## Find the export's real start

Cross-correlate the export's audio with the source's camera audio (e.g. `_wave_lag` in `vlog.py`, or any 8 kHz waveform match) and record the offset to the millisecond: `export t 0 = source t <start>`. Every aim, cut and caption on that file is then in source time minus the offset.

## Driving the window safely

- Import from a copy of the clip in the work tree, one clip at a time, and delete the copy once its exports land. Studio may write sidecar files and catalogue entries beside what it imports; the originals stay read-only. Removing a clip that Studio still lists leaves a "Some footage cannot be found" banner: use "Remove from Studio" on the stale entry (it does not touch the file on disk).
- Keep Studio's data (catalogue, cache, Exports) on the work volume, never the system disk. Exports are temporary: delete each one after its bake passes review.
- Before each click: the person at the machine has been idle at least 10 s (HID idle time), `open -a "Insta360 Studio"`, and Studio's main window is frontmost. Check that it is still frontmost after the click. Set a value through the accessibility tree (AX SetValue) where you can, rather than with keystrokes. Take a screenshot of Studio's window only, and delete it after reading. Stop on anything unexpected.
- At a "New storage device detected / Import automatically?" prompt, answer Later.

## Blank right-hand panels: un-maximise the window

On 6.0.8, the Stabilization, Stitching and Imaging tabs open empty while Studio's window is maximised. The panel area is reserved, but the accessibility tree shows no FlowState, Direction Lock or Color Plus controls. Restore the window to its normal size (for example `agent-desktop restore --window-id <id>`; about 1440x932), and the panels render with every control reachable by AX. Neither the import route nor Studio's `workspace/view_state` file makes any difference. Studio remembers Direction Lock per clip, so read it back after each change.

## From the equirect to a flat shot

Bake each shot from the Studio equirect with keyed aims: yaw, pitch and fov at times, eased, then a gaussian low-pass of about 0.8 s, roll 0 (FlowState has levelled the horizon). Read every frame of a moving aim at 1:1: the subject stays whole, heads and feet, before anything else (lose a wing tip before a person). Keep the bake's keys in a json beside it.
