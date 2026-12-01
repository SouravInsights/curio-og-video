import * as THREE from "three";
import type { ThreeSceneContext } from "@genmotion/three-engine";

/**
 * The reference design (`curio-og-image.png`) is 1200x630, and every
 * measurement in `brand.ts` is quoted in its pixels. The scale is derived from
 * the composition's width rather than hard-coded, so changing `width`/`height`
 * in `project.json` re-lays-out the whole card at the new size and nothing else
 * needs touching.
 */
export const REFERENCE = { width: 1200, height: 630 } as const;

/**
 * A camera whose world unit is one composition pixel, origin at the frame's
 * centre, +y up.
 *
 * This is a flat 2D card, so an orthographic camera is the honest tool: it
 * makes the layout arithmetic exact (no perspective divide to reason about)
 * and lets a plane be sized in pixels. `x()`/`y()` are the only bridge between
 * the reference image's top-left origin and three's centre origin.
 */
export interface Stage {
  W: number;
  H: number;
  /** Reference px -> world x. */
  x: (referenceX: number) => number;
  /** Reference px -> world y. */
  y: (referenceY: number) => number;
  /** Reference px length -> world length. */
  u: (referenceLength: number) => number;
}

export function makeStage(ctx: ThreeSceneContext): Stage {
  const hw = ctx.width / 2;
  const hh = ctx.height / 2;
  const scale = ctx.width / REFERENCE.width;
  ctx.setCamera(new THREE.OrthographicCamera(-hw, hw, hh, -hh, -1000, 1000));
  return {
    W: ctx.width,
    H: ctx.height,
    x: (referenceX) => referenceX * scale - hw,
    y: (referenceY) => hh - referenceY * scale,
    u: (referenceLength) => referenceLength * scale,
  };
}
