import * as THREE from "three";
import { Easing, between, interpolate, withFonts } from "@genmotion/three-engine";
import type { ThreeSceneContext, ThreeSceneUpdate } from "@genmotion/three-engine";

import { CLOUDS, COLOURS, WINDOW } from "../components/brand";
import { makeStage } from "../components/stage";
import { colourTexture, picture } from "../components/media";
import { buildMascot } from "../components/mascot";
import { buildBubble } from "../components/bubble";
import { FONTS } from "../components/type";

import skyUrl from "../assets/background.png";
import cloud1Url from "../assets/cloud-1-full.png";
import cloud2Url from "../assets/cloud-2.png";
import uiShotUrl from "../assets/curio-ui-shot.png";

/** How far the mascot drops to hide behind the window, in composition px. */
const DUCK = 170;

/**
 * The beat sheet, in frames at 30 fps. 300 frames = 10 s.
 *
 * The shape is a loop: the mascot is down at frame 0 and down again at the
 * last frame, so the cut back to the start is invisible. The line is up for
 * nearly six seconds of the ten — a link-preview card is a billboard, and the
 * billboard's message should be readable most of the time it is on screen.
 *
 * The length is not free. A cloud that drifts left and loops has to travel a
 * whole cycle — the frame plus its own width — in the time the card runs, so
 * the card's length is what sets the drift speed. At ten seconds and two
 * copies that is ~135 px/s, which reads as a slow sky. Halving the card would
 * double it into a timelapse; one copy instead of two would do the same.
 */
const BEAT = {
  rise: [3, 15],
  blink: [
    [20, 27],
    [100, 107],
    [160, 167],
    [215, 222],
  ],
  /** The three tail circles, smallest first, each 8 frames with a 5-frame stagger. */
  tailIn: [28, 33, 38],
  tailInLength: 8,
  cloudIn: [44, 58],
  copyIn: [52, 64],
  copyOut: [240, 252],
  cloudOut: [248, 258],
  /**
   * The exit runs the other way: the largest circle goes first, so the tail
   * retracts into the mascot's head instead of leaving stray circles floating
   * in the sky.
   */
  tailOut: [252, 258, 264],
  tailOutLength: 8,
  duck: [264, 280],
} as const;

export default function buildScene(ctx: ThreeSceneContext): ThreeSceneUpdate {
  // The face has to be there before anything is drawn: the capture machine
  // ships almost no fonts, and type rasterised in a fallback face is the one
  // mistake you cannot see until the export.
  return withFonts(ctx, FONTS, () => {
    const { scene, width, height, fps, durationInFrames: D } = ctx;
    const stage = makeStage(ctx);
    const u = stage.u;
    const loop = D / fps;

    // Nothing in this card is lit — it is a 2D composition — so there is no
    // light rig and every material is unlit. Every material also opts out of
    // tone mapping, which is what keeps the sky, the greens and the window on
    // their exact hexes.
    scene.background = new THREE.Color(COLOURS.skyFallback);

    // --- the sky -------------------------------------------------------------
    // `background.png` is 3379x1774 against a 1920x1008 frame: the same aspect
    // to within 0.03%, so it fills the frame with no crop and no stretch worth
    // naming.
    const sky = picture(colourTexture(ctx, skyUrl), width, height, "sky");
    sky.position.z = -10;
    sky.renderOrder = 0;
    sky.userData.pickable = false;

    // --- the clouds ----------------------------------------------------------
    // Placed at the rects they occupy in the user's own Figma frame, then run
    // on a conveyor: a cloud that drifts left cannot simply wrap, because the
    // wrap is a visible jump, so `copies` of it are spread evenly around one
    // cycle and each travels one cycle/copies per loop. That makes the pattern
    // land exactly where it started — and it is what sets the speed, which is
    // why there is more than one copy of each.
    const figma = width / CLOUDS.frame.width;
    const cloudTextures = [colourTexture(ctx, cloud1Url), colourTexture(ctx, cloud2Url)];
    const clouds = CLOUDS.items.flatMap((item, layer) => {
      const w = item.width * figma;
      const h = item.height * figma;
      const cycle = width + w;
      // So that copy 0 sits exactly on the Figma rect at frame 0.
      const phase = (width - item.x * figma) / cycle;
      const centreY = height / 2 - (item.y * figma + h / 2);
      return Array.from({ length: item.copies }, (_, copy) => {
        const mesh = picture(cloudTextures[layer], w, h, `cloud-${layer + 1}-${copy + 1}`);
        mesh.position.set(0, centreY, -8 + layer * 0.1);
        mesh.renderOrder = 1 + layer;
        mesh.userData.pickable = false;
        mesh.userData.drift = { cycle, phase, copy, copies: item.copies, half: w / 2 };
        return mesh;
      });
    });

    // --- the mascot ----------------------------------------------------------
    const mascot = buildMascot(ctx, stage);
    const mascotRestY = mascot.root.position.y;

    // --- the thought bubble --------------------------------------------------
    const bubble = buildBubble(stage);

    // --- the window ----------------------------------------------------------
    // The user's own screenshot of the whole window, chrome and all, scaled to
    // the reference window's width and parked on the reference window's
    // top-left corner. The frame cuts its bottom off, exactly as the reference
    // does — so the window is a portion of a larger shot, not a crop of one.
    const windowWidth = u(WINDOW.width);
    const windowHeight = windowWidth * (WINDOW.shot.height / WINDOW.shot.width);
    const windowMesh = picture(
      colourTexture(ctx, uiShotUrl),
      windowWidth,
      windowHeight,
      "curio-window",
    );
    windowMesh.renderOrder = 8;
    windowMesh.position.set(
      stage.x(WINDOW.x0) + windowWidth / 2,
      stage.y(WINDOW.top) - windowHeight / 2,
      0,
    );

    scene.add(sky, ...clouds, mascot.root, bubble.root, windowMesh);

    // --- per-frame -----------------------------------------------------------
    const bobOmega = (Math.PI * 2 * 3) / loop; // three full bobs per loop
    const blink = (frame: number, [start, end]: readonly [number, number]): number =>
      interpolate(
        frame,
        [start, start + (end - start) * 0.3, start + (end - start) * 0.55, end],
        [0, 1, 1, 0],
      );

    return ({ frame, time }) => {
      // --- mascot: rise, bob, duck ------------------------------------------
      // `outBack` overshoots past 1, which is the pop: the creature comes up a
      // little too far and settles back onto the window's edge.
      const rise = between(frame, BEAT.rise[0], BEAT.rise[1], Easing.outBack);
      const duck = between(frame, BEAT.duck[0], BEAT.duck[1], Easing.easeIn);
      const hidden = 1 - rise + duck; // 1 = fully behind the window
      const up = Math.max(0, 1 - hidden);
      mascot.root.position.y =
        mascotRestY - hidden * DUCK + Math.sin(time * bobOmega) * 2 * up;

      const lid = Math.max(...BEAT.blink.map((range) => blink(frame, range)));
      for (const eye of mascot.eyes) eye.scale.y = 1 - 0.94 * lid;

      // --- bubble: circles, then the cloud, then the line -------------------
      bubble.tails.forEach((tail, index) => {
        const start = BEAT.tailIn[index];
        const popIn = between(frame, start, start + BEAT.tailInLength, Easing.outBack);
        const outIndex = BEAT.tailIn.length - 1 - index;
        const outStart = BEAT.tailOut[outIndex];
        const popOut = between(frame, outStart, outStart + BEAT.tailOutLength, Easing.inCubic);
        const shown = popIn * (1 - popOut);
        tail.scale.setScalar(shown);
        bubble.tailMaterials[index].opacity = Math.min(1, shown * 1.4);
      });

      const cloudIn = between(frame, BEAT.cloudIn[0], BEAT.cloudIn[1], Easing.outBack);
      const cloudOut = between(frame, BEAT.cloudOut[0], BEAT.cloudOut[1], Easing.inCubic);
      // Grows out of the tail rather than from its own middle, which is what
      // makes it read as the thought forming — and it grows from zero, so it is
      // genuinely absent before its beat rather than sitting there small.
      // Scale, never opacity: the cloud is eight overlapping ellipses, and
      // partial alpha would compound at every overlap and show the lobes.
      bubble.bodyPivot.scale.setScalar(cloudIn * (1 - cloudOut));

      const copyIn = between(frame, BEAT.copyIn[0], BEAT.copyIn[1], Easing.outCubic);
      const copyOut = between(frame, BEAT.copyOut[0], BEAT.copyOut[1], Easing.inCubic);
      bubble.textMaterial.opacity = copyIn * (1 - copyOut);
      bubble.textPivot.position.y = u(TEXT_RISE) * ((1 - copyIn) - copyOut);

      // --- clouds: the conveyor --------------------------------------------
      // The plane's origin is its centre, so p = 0 puts the cloud just clear of
      // the right edge and p = 1 puts it just clear of the left one.
      for (const cloud of clouds) {
        const { cycle, phase, copy, copies, half } = cloud.userData.drift;
        const p = ((time / (copies * loop) + phase + copy / copies) % 1 + 1) % 1;
        cloud.position.x = width + half - p * cycle;
      }
    };
  });
}

/** How far the line lifts as it arrives, in reference px. */
const TEXT_RISE = 2.5;
