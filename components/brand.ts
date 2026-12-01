/**
 * The brand record for Curio.
 *
 * Every number here was measured off `curio-og-image.png` (the 1200x630
 * reference the layout is matched to) and is quoted in *reference pixels*.
 * Nothing is a guess about the brand: the greens are the mascot file's own
 * hexes, the chrome greys are sampled from the reference, and the cloud's
 * geometry is the reference's own bubble rebuilt as overlapping ellipses.
 *
 * The reference image is never used as an asset — it is a measurement source
 * only. The video rebuilds all of it.
 */

/** Mascot green, straight out of `curio-mascot.png` (its dominant colour). */
export const GREEN = "#22c55e";
/** Mascot eye colour — the mascot file's dark tone. */
export const EYE = "#21201c";

export const COLOURS = {
  /** The sky plate's own fallback, only seen if `background.png` fails to land. */
  skyFallback: "#7fb9e4",
  urlText: "#5f5f5f",
  icon: "#9e9e9e",
  trafficRed: "#ee6a5f",
  trafficYellow: "#f5bd4f",
  trafficGreen: "#61c454",
  /** The bubble's own type colour — the reference's near-black. */
  bubbleInk: "#1c1c1e",
  /** The bubble's own fill — the reference's cloud is (255,253,248), not pure white. */
  bubbleFill: "#fffdf8",
} as const;

/**
 * The browser window, measured off the reference: x 82..1117, top 244, chrome
 * bar 38 tall, top corners rounded ~8.
 *
 * What fills it is `curio-ui-shot.png` — the user's own screenshot of the whole
 * window, chrome and all — so nothing about the window is redrawn. The
 * screenshot's own proportions match the reference's window (its chrome bar is
 * 3.80% of its width against the reference's 3.67%), so scaling it to the
 * reference's width lands its chrome on the reference's chrome.
 */
export const WINDOW = {
  x0: 82,
  top: 244,
  /** Displayed width, in reference px — the reference's own window width. */
  width: 1036,
  /** `curio-ui-shot.png`'s pixel size. */
  shot: { width: 2920, height: 1937 },
} as const;

/**
 * The mascot, measured from `curio-mascot.png`.
 *
 * The file is 312x312 with transparent padding: the creature's own ink sits at
 * x 26..285, y 41..267. In the reference it peeks over the window's top edge at
 * 92 reference px wide, with that ink's top landing on y = 190.
 */
export const MASCOT = {
  asset: 312,
  ink: { x0: 26, x1: 285, y0: 41, y1: 267 },
  /** Shown width of the creature's ink, in reference px. */
  shownWidth: 92,
  /** Reference y of the top of that ink. */
  inkTop: 190,
  /** Reference x of the creature's centre. */
  centreX: 599.5,
  /** Eye boxes inside the file, in asset px. */
  eyes: [
    { x0: 86, x1: 142 },
    { x0: 169, x1: 225 },
  ],
  eyeY: { y0: 104, y1: 165 },
  /** The white glint: 17x17 asset px, centred at 30% / 29% of the eye box. */
  glint: { size: 17, atX: 0.3, atY: 0.29 },
} as const;

/**
 * The thought bubble.
 *
 * The cloud is eight overlapping ellipses, in reference px with y *down*.
 * That is what the reference is: reading its silhouette row by row, the top
 * edge resolves into separate arcs at y=67 and again at y=79 — the notches
 * between the lobes are places where two ellipses simply have not met yet.
 * Fitting ellipses to the reference's mask reproduces it at IoU 0.977, with
 * the notches falling out of the geometry instead of being carved into a
 * traced outline. (A traced outline was the first attempt and it is the wrong
 * tool: 400 points of staircase, and the lobes flatten out under any smoothing
 * strong enough to hide the facets.)
 */
export const BUBBLE = {
  /** Reference point the geometry below is centred on. */
  centreX: 598,
  centreY: 106.5,
  /** The line's centre and cap height, in reference px. */
  textCentre: { x: 599, y: 106 },
  textCapHeight: 21,
  /**
   * The width the line is solved to, in reference px. The reference's own line
   * measures 245 px inside a 317 px cloud — 37 px of clear space either side.
   */
  textWidth: 245,
  /**
   * The cloud, as ellipses: `[cx, cy, rx, ry]`, y down. Symmetric about the
   * bubble's centre — the fit's own asymmetry bought no accuracy (IoU 0.9772
   * either way) and a cloud drawn by hand in Figma would have been mirrored.
   *
   * The two widest are the rounded ends, the two at y 99.9 are the outer lobes,
   * the two at y 85.4 the inner ones, the one at y 82.7 the crown, and the one
   * at y 121.9 is the body every lobe sits on.
   */
  cloud: [
    [598.0, 82.7, 42.4, 20.3],
    [598.0, 121.9, 94.2, 31.1],
    [535.5, 85.4, 38.6, 19.1],
    [660.5, 85.4, 38.6, 19.1],
    [482.0, 99.9, 36.6, 20.3],
    [714.0, 99.9, 36.6, 20.3],
    [481.5, 108.2, 42.4, 29.2],
    [714.5, 108.2, 42.4, 29.2],
  ] as ReadonlyArray<readonly [number, number, number, number]>,
  /**
   * The canvas the cloud is rasterised into, in reference px. Slightly larger
   * than the cloud's own 440..756 x 62..151 so no ellipse is clipped.
   */
  canvas: { x: 434, y: 56, width: 328, height: 100 },
  /**
   * Tail circles, in reference px with y down: the smallest sits nearest the
   * mascot's head, which is also the order they pop in.
   */
  tails: [
    { x: 587.5, y: 185.5, r: 3.5 },
    { x: 591.0, y: 172.5, r: 6.5 },
    { x: 597.0, y: 154.5, r: 10.5 },
  ] as ReadonlyArray<{ x: number; y: number; r: number }>,
} as const;

/**
 * The two clouds, placed where they sit in the user's Figma frame
 * (3379.05 x 1774 — the same frame as `background.png`), and sized at the
 * size of the file, scaled by the Figma height.
 *
 * `cloud-1` needed one repair. In the file its ink runs to x = 0 with an alpha
 * of 120 and stops — the cloud is cut off by the image's own left edge, which
 * is invisible in the Figma frame because the node sits at x = -75. A drifting
 * cloud cannot rely on that: as it enters from the right its leading edge is
 * exactly that cut, and a 47%-alpha step in one pixel reads as a seam. So
 * `cloud-1-full.png` is the same cloud with 90 px mirrored onto its left and
 * the alpha ramped to zero across them — the fade the original was clipped
 * mid-way through. That is why its rect starts 90 px further left.
 *
 * `copies` is the conveyor. A cloud that drifts left and loops cannot simply
 * wrap, because the wrap is a visible jump; with `n` copies spread evenly
 * around one cycle, each travels one cycle/n per loop and the pattern lands
 * exactly where it started. It is also what sets the speed:
 * `speed = (frameWidth + cloudWidth) / (copies * loopSeconds)`. One copy each
 * keeps the sky as sparse as the Figma frame has it; more copies would slow
 * the drift but would also put cloud behind the thought bubble.
 */
export const CLOUDS = {
  /** The Figma frame these rects are measured in. */
  frame: { width: 3379.05, height: 1774 },
  items: [
    { x: -165, y: 317, width: 1543, height: 542, copies: 1 },
    { x: 2090, y: 51, width: 1262, height: 1006, copies: 1 },
  ] as ReadonlyArray<{ x: number; y: number; width: number; height: number; copies: number }>,
} as const;

/** The line in the bubble. */
export const TAGLINE = "Read. Retain. Share!";
