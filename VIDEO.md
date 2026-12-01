---
skill: brand-sting
aspect: "1.905:1 (1920x1008 — exactly 1.6x the 1200x630 OG card)"
length: 10s (300 frames at 30fps)
---

# Curio OG video

A looping link-preview card. It is the static OG image, alive: the app window
floats in the sky, the mascot peeks over its top edge and blinks, and a thought
bubble forms above it carrying the line.

The reference (`assets/curio-og-image.png`) is **never used as an asset** — it
is a measurement source only. Every position, size and colour in
`components/brand.ts` was measured off it.

## Direction

- **SMP:** Curio reads, retains and shares what you read.
- **Audience / placement / sound:** people who receive a curio.souravinsights.com
  link in Slack, Discord, X or iMessage · an autoplaying link-preview card ·
  **sound off**, and there is no audio track at all.
- **Feeling:** light, friendly, quietly confident — not corporate, not busy.
- **Idea:** We show a reading app as a window floating in the sky, with the
  mascot hanging off its top edge thinking the promise at the viewer.
- **Style family:** I (brand identity loop). The reference is the brand's own
  card, so its palette, layout and chrome are the style.
- **Palette:** sky `background.png` · bubble `#fffdf8` (the reference's cloud is
  not pure white) · bubble ink `#1c1c1e` · mascot green `#22c55e` · eye
  `#21201c`. Every value is sampled from the reference or the mascot file.
- **Type:** Comic Relief Regular for the bubble line, solved to the reference's
  own 245 px line width inside its 317 px cloud.
- **Motion:** rise 12 f `outBack` (the pop is the overshoot), blink 7 f, tail
  circles 8 f each on a 5 f stagger, cloud 14 f `outBack`, line 12 f `outCubic`,
  duck 16 f `easeIn`. Ambient: a 2 px bob on the mascot at three cycles per
  loop, and a constant leftward drift on the clouds.
- **Camera:** locked. This is a card, not a shot.
- **Transitions:** none — one scene, one loop. Frame 300 matches frame 0.
- **Energy curve:** anticipation 3 (mascot rising) → hit 9 at frame 64, when the
  line lands → settle 4 (hold, blinks, drift) → unbuild 2 (bubble retracts,
  mascot ducks).
- **Sound:** none, by placement. Link previews autoplay muted.
- **Memorable moment:** frames 44–64 — the three circles bubble up out of the
  mascot's head one at a time and the cloud grows out of the last one.
- **Safe zone:** the card is the whole frame; nothing is inset from it.

## Beats

| # | Frames | Job | On screen |
| --- | --- | --- | --- |
| 1 | 0–15 | Anticipation | Mascot rises from behind the window's top edge, overshoots, settles |
| 2 | 15–44 | Settle | Blink at 20–27; clouds drift |
| 3 | 28–46 | Build | Three circles pop bottom-up, 5 f apart |
| 4 | 44–64 | Build | The cloud grows out of the last circle, pivoted on its bottom edge |
| 5 | 52–64 | **Hit** | "Read. Retain. Share!" fades up and lifts 2.5 px |
| 6 | 64–240 | Hold | Blinks at 100, 160, 215; the mascot bobs; clouds drift |
| 7 | 240–264 | Unbuild | Line fades, cloud shrinks into the tail, tail retracts head-first |
| 8 | 264–300 | Exit | Mascot ducks behind the window; frame 300 = frame 0 |

## What is real and what is rebuilt

| Element | Source |
| --- | --- |
| Sky | `assets/background.png`, the user's file |
| Clouds | `assets/cloud-1-full.png`, `cloud-2.png`, the user's files (see below) |
| The whole browser window | `assets/curio-ui-shot.png` — the user's own screenshot, chrome and all. Nothing about the window is redrawn. |
| Mascot body, ears, legs | `assets/curio-mascot-body.png` — the user's `curio-mascot.png` with its eyes removed. The mark is never redrawn. |
| Mascot eyes and glints | Rebuilt as geometry at the exact boxes measured off the original, because a blink is impossible on a baked texture. |
| Thought bubble | Eight overlapping ellipses, fitted to the reference's mask (IoU 0.977), plus its three tail circles. |

## The window

The first pass rebuilt the browser chrome by hand from measurements. It read as
a reconstruction, because it was one. `curio-ui-shot.png` is the real window —
traffic lights, nav, URL pill, toolbar, app — so the scene now shows the
screenshot, scaled to the reference window's width (1036 reference px) and
parked on its top-left corner at (82, 244). The frame cuts its bottom off,
exactly as the reference does.

Its own proportions agree with the reference's window: the screenshot's chrome
bar is 3.80% of its width, the reference's is 3.67%.

## The cloud

Two wrong tools before the right one:

1. **A union of circles, fitted by hand** — the reference's cloud is not circles.
   Reading its silhouette row by row, its top edge resolves into *separate arcs*
   at y=67 and again at y=79; the notches are places two shapes have not met.
   The arcs' curvature is inconsistent with circles.
2. **A traced outline** — 400 points of staircase, and the lobes flattened under
   any smoothing strong enough to hide the facets. Also the wrong shape: a
   smooth trace cannot represent a notch that two lobes leave between them.

What works: **eight overlapping ellipses**, fitted to the reference's mask by
coordinate descent (IoU 0.977, and the residual is anti-aliasing at the edge).
The notches fall out of the geometry instead of being carved. They are drawn as
real `CircleGeometry` meshes, not a raster — a rasterised cloud is only as sharp
as its canvas, and at DPR 2 the plane covers more device pixels than a 1x canvas
has texels.

The cloud is never faded by opacity, only scaled. Eight overlapping ellipses at
partial alpha compound at every overlap and the lobes show as brighter patches;
at `opacity: 1` each one simply replaces what is under it, so eight composite to
the same fill as one. Scaling from zero is also the truer read — a thought that
grows out of the tail and retracts into it.

## The clouds' drift, and the one trade-off in this card

A cloud that drifts left and loops cannot simply wrap: the wrap is a visible
jump. It has to travel a whole cycle — the frame plus its own width — in the
time the card runs, so **the card's length and the number of copies are what set
the drift speed**:

```
speed = (frameWidth + cloudWidth) / (copies × loopSeconds)
```

At 10 s with one copy each that is ~280 px/s. On a card shown 500 px wide that
is 73 px/s on screen — a steady drift, not a sweep — but at full size it is
brisker than a real sky.

More copies slow it down (two copies halves the speed) and were tried. They were
rejected on composition: with two copies, the second cloud-1 sits behind the
thought bubble and the line loses its edge against it. The user's Figma frame
has two clouds and a sparse sky, and that is what one copy each preserves.

**The knobs**, both in `components/brand.ts` / `project.json`:

- `CLOUDS.items[].copies` — raise to slow the drift, at the cost of a fuller sky.
- `durationInFrames` in `project.json` — the drift is inversely proportional.
  20 s would halve it, and the beat sheet in `scenes/01-og-card.ts` would need
  stretching with it.

## `cloud-1` needed one repair

In the source file its ink runs to x = 0 with an alpha of 120 and stops — the
cloud is cut off by the image's own left edge. That is invisible in the Figma
frame because the node sits at x = -75, but a drifting cloud cannot rely on it:
as it enters from the right its leading edge is exactly that cut, and a 47%
alpha step in one pixel reads as a seam.

`cloud-1-full.png` is the same cloud with 90 px mirrored onto its left and the
alpha ramped to zero across them — the fade the original was clipped mid-way
through. That is why its rect starts 90 px further left than the Figma node.
`cloud-2.png` is untouched; it is not cut on any edge.

## I assumed

- **The line reads "Read. Retain. Share!"** as asked. The reference image reads
  "Read. Write. Share!"; the user's wording wins, and the bubble is sized to the
  reference's own text proportion so the longer word fits.
- **Comic Relief Regular** for the bubble, the user's pick, at weight 400.
  `label()` crops its canvas to the drawn ink before building the plane, because
  `textBaseline = "middle"` centres on the em box rather than on the caps — it
  sits type a few pixels high, by a different amount in every face.
- **10 seconds, silent, looping.** The length is set by the cloud trade-off
  above, not by the mascot beats.
- **One copy of each cloud**, for the sparse sky the Figma frame has.

## Deliverables

| File | Size | Notes |
| --- | --- | --- |
| `exports/curio-og-video.mp4` | 1920x1008, 1.27 MB | The master. |
| `exports/curio-og-video-1200x630.mp4` | 1200x630, 596 KB | The exact OG size. |

Both are 10 s, 30 fps, H.264, yuv420p, no audio track, and loop seamlessly
(frame 0 vs frame 299: mean pixel delta 1.2 of 765).

## Notes for the next session

- **The layout is resolution-independent.** Every measurement is quoted in the
  reference's 1200x630 pixels and converted through `makeStage`'s derived scale,
  so changing `width`/`height` in `project.json` re-lays-out the whole card.
  Both deliverables above came from the same scene with only those two numbers
  changed; at 1200x630 the mascot's ink lands on x 554–644 against the
  reference's 554–645, and the line on x 478–719 against 477–721.
- `curio-mascot.png` is kept beside the derived `curio-mascot-body.png` so the
  eye boxes in `brand.ts` can be re-measured if the mascot is ever replaced.
- `assets/curio-ui-shot-cropped.png` is unused. The uncropped shot is what the
  scene reads, so the window is a portion of a larger picture rather than a crop
  of one — the frame does the cropping.
- The ellipse fit lives in `/tmp` and is not committed. It is reproducible:
  threshold the reference's cloud, fill its interior, and run coordinate descent
  on `[cx, cy, rx, ry] × 8` against the symmetric difference.
