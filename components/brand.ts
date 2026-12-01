/**
 * The brand record for Curio.
 *
 * Every number here was measured off `curio-og-image.png` (the 1200x630
 * reference the layout is matched to) and is quoted in *reference pixels*.
 * Nothing in this file is a guess about the brand: the greens are the mascot
 * file's own hexes, the chrome greys are sampled from the reference, and the
 * bubble outline is traced from the reference's own bubble.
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
  windowFill: "#ffffff",
  chromeBar: "#ffffff",
  chromeHairline: "rgba(0,0,0,0.07)",
  urlPill: "#f2f2f2",
  urlText: "#5f5f5f",
  icon: "#9e9e9e",
  trafficRed: "#ee6a5f",
  trafficYellow: "#f5bd4f",
  trafficGreen: "#61c454",
  /** The bubble's own type colour — the reference's near-black. */
  bubbleInk: "#1c1c1e",
  bubbleFill: "#ffffff",
} as const;

/** The browser window: measured x 82..1117, top 244, chrome bar 38 tall. */
export const WINDOW = {
  x0: 82,
  x1: 1118,
  top: 244,
  chromeH: 38,
  /** The reference's top corners are barely rounded — about 8 reference px. */
  radius: 8,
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

/** The thought bubble, measured from the reference. */
export const BUBBLE = {
  /** Reference point the outline below is centred on. */
  centreX: 598,
  centreY: 106.5,
  /** The line's centre and cap height, in reference px. */
  textCentre: { x: 599, y: 106 },
  textCapHeight: 21,
  /**
   * The width the line is solved to, in reference px.
   *
   * The reference's own line measures 245 px inside a 317 px cloud — 37 px of
   * clear space either side. Matching that proportion is what keeps the type
   * off the cloud's edge.
   */
  textWidth: 245,
  /**
   * Tail circles, in the same local space as `outline` (origin at the bubble's
   * centre, y up), radii in reference px. Listed bottom-up: the smallest sits
   * nearest the mascot's head, which is also the order they pop in.
   */
  tails: [
    { x: -10.5, y: -79, r: 3.5 },
    { x: -7, y: -66, r: 6.5 },
    { x: -1, y: -48, r: 10.5 },
  ],
  /**
   * The cloud outline, traced from the reference's own bubble and lightly
   * smoothed (3 passes of a 3-point circular average) so the lobes read as one
   * drawn shape rather than a staircase. Local space: origin at the outline's
   * bounding-box centre, y up, units in reference px. 180 points.
   */
  outline: [
    [-4.3, 43.9], [-11.1, 43.4], [-17.2, 42.5], [-25.5, 41.5], [-39.8, 40.5], [-57.6, 39.5], [-72, 38.5], [-79.7, 37.5],
    [-83.5, 36.5], [-86.2, 35.5], [-88.5, 34.5], [-90.5, 33.5], [-92.2, 32.5], [-93.8, 31.5], [-95.7, 30.5], [-99.6, 29.5],
    [-107.5, 28.5], [-118.1, 27.5], [-127.3, 26.5], [-133, 25.5], [-136.4, 24.5], [-138.8, 23.5], [-140.9, 22.5], [-142.6, 21.5],
    [-144.2, 20.5], [-145.6, 19.5], [-146.9, 18.5], [-148, 17.5], [-149, 16.5], [-150, 15.5], [-151, 14.5], [-152, 13.5],
    [-152.9, 12.5], [-153.6, 11.5], [-154.2, 10.5], [-154.8, 9.5], [-155.2, 8.5], [-155.8, 7.5], [-156.2, 6.5], [-156.6, 5.5],
    [-156.9, 4.5], [-157, 3.5], [-157, 2.5], [-157.1, 1.5], [-157.3, 0.5], [-157.6, -0.5], [-157.8, -1.5], [-157.6, -2.5],
    [-157.3, -3.5], [-157.1, -4.5], [-157, -5.5], [-156.9, -6.5], [-156.7, -7.5], [-156.3, -8.5], [-156, -9.5], [-155.7, -10.5],
    [-155.2, -11.5], [-154.7, -12.5], [-154, -13.5], [-153.3, -14.5], [-152.7, -15.5], [-151.9, -16.5], [-151, -17.5], [-150, -18.5],
    [-148.9, -19.5], [-147.7, -20.5], [-146.3, -21.5], [-145, -22.5], [-143.5, -23.5], [-141.9, -24.5], [-139.9, -25.5], [-137.5, -26.5],
    [-134.7, -27.5], [-130.5, -28.5], [-122.4, -29.5], [-108.3, -30.5], [-91.8, -31.5], [-79.9, -32.5], [-74.6, -33.5], [-72.6, -34.5],
    [-71.2, -35.5], [-69.6, -36.5], [-67.9, -37.5], [-66, -38.5], [-63.9, -39.5], [-61.4, -40.5], [-58.3, -41.5], [-52.9, -42.5],
    [-39.8, -43.4], [-14.5, -43.9], [17.5, -43.9], [42.8, -43.4], [55.9, -42.5], [61.3, -41.5], [64.4, -40.5], [66.9, -39.5],
    [69, -38.5], [70.9, -37.5], [72.6, -36.5], [74.2, -35.5], [75.6, -34.5], [77.5, -33.5], [82.7, -32.5], [94.1, -31.5],
    [110, -30.5], [123.6, -29.5], [131.5, -28.5], [135.4, -27.5], [137.9, -26.5], [140, -25.5], [141.9, -24.5], [143.6, -23.5],
    [145.2, -22.5], [146.6, -21.5], [147.9, -20.5], [149, -19.5], [150, -18.5], [151, -17.5], [152, -16.5], [152.9, -15.5],
    [153.6, -14.5], [154.2, -13.5], [154.8, -12.5], [155.2, -11.5], [155.8, -10.5], [156.2, -9.5], [156.6, -8.5], [156.9, -7.5],
    [157.1, -6.5], [157.3, -5.5], [157.7, -4.5], [157.9, -3.5], [158, -2.5], [158, -1.5], [158, -0.5], [158, 0.5],
    [157.9, 1.5], [157.7, 2.5], [157.3, 3.5], [157, 4.5], [156.7, 5.5], [156.3, 6.5], [156, 7.5], [155.7, 8.5],
    [155.2, 9.5], [154.6, 10.5], [153.9, 11.5], [153.1, 12.5], [152.3, 13.5], [151.7, 14.5], [150.9, 15.5], [149.9, 16.5],
    [148.7, 17.5], [147.3, 18.5], [146, 19.5], [144.5, 20.5], [142.9, 21.5], [141, 22.5], [138.9, 23.5], [136.5, 24.5],
    [133.3, 25.5], [127.6, 26.5], [118.3, 27.5], [107.6, 28.5], [99.7, 29.5], [95.6, 30.5], [93.6, 31.5], [91.9, 32.5],
    [90, 33.5], [88, 34.5], [85.9, 35.5], [83.4, 36.5], [79.6, 37.5], [71.6, 38.5], [57, 39.5], [39, 40.5],
    [24.8, 41.5], [16.5, 42.5], [10.4, 43.4], [3.4, 43.9],
  ] as ReadonlyArray<readonly [number, number]>,
} as const;

/**
 * The clouds' placement and drift, in reference px.
 *
 * The reference image's sky is a different plate from `background.png`, so the
 * clouds cannot be matched to it pixel for pixel; they are composed against
 * the plate that is actually used. What is matched is their role: two soft
 * masses in the upper half, behind everything, never crossing the mascot's
 * silhouette at its centre.
 *
 * Drift is a sine with the film's own length as its period, so the loop point
 * lands where it started and the clouds never jump.
 */
export const CLOUDS = [
  { x: 148, y: 58, width: 560, drift: 20, phase: 0 },
  { x: 1188, y: 104, width: 700, drift: 15, phase: 2.1 },
] as const;

/** The wordmark line in the bubble. */
export const TAGLINE = "Read. Retain. Share!";
