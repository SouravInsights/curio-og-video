---
skill: brand-sting
aspect: "1.905:1 (1920x1008 — exactly 1.6x the 1200x630 OG card)"
length: 5s (150 frames at 30fps)
---

# Curio OG video

A looping link-preview card. It is the static OG image, alive: the demo
recording plays inside the browser window, the mascot peeks over the window's
top edge and blinks, and a thought bubble forms above it carrying the line.

The reference (`assets/curio-og-image.png`) is **never used as an asset** — it
is a measurement source only. Every position, size and colour in
`components/brand.ts` was measured off it, and the whole card is rebuilt.

## Direction

- **SMP:** Curio reads, retains and shares what you read.
- **Audience / placement / sound:** people who receive a curio.souravinsights.com
  link in Slack, Discord, X or iMessage · an autoplaying link-preview card ·
  **sound off**, and there is no audio track at all.
- **Feeling:** light, friendly, quietly confident — not corporate, not busy.
- **Idea:** We show a reading app as a window floating in the sky, with the
  mascot hanging off its top edge thinking the promise at the viewer.
- **Style family:** I (brand identity loop). The reference is the brand's own
  card, so its palette, layout and chrome are the style; nothing was added to
  it. Not a family that brings its own stage — the sky plate is the stage.
- **Palette:** sky `background.png` · window `#ffffff` · chrome icons `#9e9e9e`
  · URL text `#5f5f5f` · mascot green `#22c55e` · eye `#21201c` · bubble ink
  `#1c1c1e` · traffic lights `#ee6a5f` / `#f5bd4f` / `#61c454` · indicator
  `#3a3aff`. Every one of these is sampled from the reference or the mascot
  file; none was invented.
- **Type:** Nunito 700 for the bubble line, solved to the reference's own
  245 px line width inside its 317 px cloud. Inter 400 for the URL, which is
  device chrome and deliberately below the 28 px floor — it is a browser
  mock-up, not something the viewer is asked to read.
- **Motion:** rise 10 f `outBack` (the pop is the overshoot), blink 7 f,
  tail circles 7 f each on a 5 f stagger, cloud 12 f `outBack`, line 10 f
  `outCubic`, duck 12 f `easeIn`. Ambient: a 2 px bob on the mascot at two
  cycles per loop, and a ±20/±15 px sine drift on the two clouds.
- **Camera:** locked. This is a card, not a shot.
- **Transitions:** none — one scene, one loop. Frame 150 matches frame 0.
- **Pacing:** calm, new information every ~20 f, no VO.
- **Energy curve:** anticipation 3 (mascot rising) → hit 9 at frame 56, when
  the line lands → settle 4 (hold, blink, drift) → unbuild 2 (bubble retracts,
  mascot ducks).
- **Sound:** none, by placement. Link previews autoplay muted.
- **Memorable moment:** frames 38–56 — the three circles bubble up out of the
  mascot's head one at a time and the cloud grows out of the last one.
- **Safe zone:** the card is the whole frame; nothing is inset from it.

## Beats

| # | Frames | Job | Focal point | On screen | Sound cue |
| --- | --- | --- | --- | --- | --- |
| 1 | 0–12 | Anticipation | mascot | Mascot rises from behind the window's top edge, overshoots, settles | — |
| 2 | 12–38 | Settle | mascot | Blink at 16–23; window's recording plays; clouds drift | — |
| 3 | 24–43 | Build | bubble tail | Three circles pop bottom-up, 5 f apart | — |
| 4 | 38–56 | Build | bubble cloud | The cloud grows out of the last circle, pivoted on its bottom edge | — |
| 5 | 46–56 | **Hit** | the line | "Read. Retain. Share!" fades up and lifts 2.5 px | — |
| 6 | 56–116 | Hold | the line | Blinks at 68 and 96; the mascot bobs; clouds drift | — |
| 7 | 116–136 | Unbuild | bubble | Line fades, cloud shrinks and fades, tail retracts head-first | — |
| 8 | 136–150 | Exit | mascot | Mascot ducks behind the window; frame 150 = frame 0 | — |

## What is real and what is rebuilt

| Element | Source |
| --- | --- |
| Sky | `assets/background.png`, the user's file |
| Clouds | `assets/cloud-1.png`, `cloud-2.png`, the user's files |
| Mascot body, ears, legs | `assets/curio-mascot-body.png` — the user's `curio-mascot.png` with its eyes removed (harmonic diffusion fill). The mark is never redrawn. |
| Mascot eyes and glints | Rebuilt as geometry at the exact boxes measured off the original, because a blink is impossible on a baked texture. |
| Browser window, chrome, icons | Rebuilt from measurements of the reference. Illustrative UI. |
| Thought bubble | The reference's own outline, traced (180 points) and lightly smoothed, plus its three tail circles. |
| The app on screen | `assets/curio-demo.webm` — the user's `curio-demo.mp4`, trimmed and transcoded. |

## I assumed

- **The line reads "Read. Retain. Share!"** as asked. The reference image
  actually reads "Read. Write. Share!" — the user's wording wins, and the
  bubble is sized to the reference's own text proportion, so the longer word
  fits without crowding the cloud.
- **Nunito 700** for the bubble. The reference's face is a rounded geometric
  sans with a double-storey `a`; six candidates were rendered and compared
  against the reference's own line by ink overlap, and Nunito scored highest.
  Swap `FONTS` in `components/type.ts` and the size solves itself.
- **Inter 400** for the URL bar, as house chrome.
- **5 seconds, silent, looping.** Link previews autoplay muted and loop; a
  longer card costs bytes for attention it will not get. The card is built to
  loop: frame 150 and frame 0 are the same picture.
- **The recording is clamped at 4.4 s.** Its first 4.4 s are static (measured
  frame to frame: mean luminance changes by 0.00–0.10 of a level) and it starts
  scrolling at 4.5 s. Playing into that scroll would cut the card back to the
  top of the article on every loop; stopping short of it makes the loop
  seamless and costs nothing, because the frames either side are the same
  picture. Raise `VIDEO_PLAYED` in the scene to let it run on.
- **A hairline, not a shadow.** Sampled across the window's top edge, the
  reference's sky is unbroken right up to it, so the window gets a 1 px
  `rgba(0,0,0,0.07)` edge and no cast shadow.
- **The clouds are composed, not matched.** The reference's sky is a different
  plate from `background.png`, so its clouds cannot be reproduced; the two
  cloud assets are placed to leave the sky behind the mascot and the bubble
  clean, which is what the reference's composition does.

## Deliverables

| File | Size | Notes |
| --- | --- | --- |
| `exports/curio-og-video.mp4` | 1920x1008, 855 KB | The master. |
| `exports/curio-og-video-1200x630.mp4` | 1200x630, 398 KB | The exact OG card size, 1:1 with the reference. |

Both are 5 s, 30 fps, H.264, yuv420p, no audio track, and loop seamlessly.

## Notes for the next session

- **The layout is resolution-independent.** Every measurement is quoted in the
  reference's 1200x630 pixels and converted through `makeStage`'s derived
  scale, so changing `width`/`height` in `project.json` re-lays-out the whole
  card. Both deliverables above were rendered from the same scene with only
  those two numbers changed; at 1200x630 the mascot's ink lands on x 554–644
  against the reference's 554–645, and the cloud on x 441–755 against 440–756.
- `curio-demo.webm` is the only footage file. It is VP9 because the CLI's
  headless Chromium cannot decode H.264 at all. Re-transcode with
  `three-assets`' command if the trim changes:
  `ffmpeg -ss 0 -t 7 -i curio-demo.mp4 -an -c:v libvpx-vp9 -b:v 4M -g 15 -row-mt 1
  -vf "crop=2880:1000:0:0,scale=1658:-2,fps=30" assets/curio-demo.webm`
- `curio-mascot.png` is kept beside the derived `curio-mascot-body.png` so the
  eye boxes in `brand.ts` can be re-measured if the mascot is ever replaced.
  The derivation is a harmonic-diffusion fill of the two eye ellipses; the
  command is not committed, so re-run it with any inpainting script and check
  for a seam before swapping the file.
- The two cloud PNGs are placed from `CLOUDS` in `brand.ts`. Their drift is a
  sine with the film's own length as its period, so it returns to zero at the
  loop point; changing `durationInFrames` keeps that true automatically.
