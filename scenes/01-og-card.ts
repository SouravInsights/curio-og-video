import * as THREE from "three";
import { Easing, between, interpolate, withFonts } from "@genmotion/three-engine";
import type { ThreeSceneContext, ThreeSceneUpdate } from "@genmotion/three-engine";

import { CLOUDS, COLOURS, WINDOW } from "../components/brand";
import { makeStage } from "../components/stage";
import { colourTexture, footage, picture } from "../components/media";
import { buildMascot } from "../components/mascot";
import { buildBubble } from "../components/bubble";
import { buildChrome } from "../components/chrome";
import { FONTS } from "../components/type";

import skyUrl from "../assets/background.png";
import cloud1Url from "../assets/cloud-1.png";
import cloud2Url from "../assets/cloud-2.png";
import demoUrl from "../assets/curio-demo.webm";

/**
 * The demo recording, as encoded into `assets/curio-demo.webm`: the top 1000
 * rows of the 2880x1800 capture, scaled to 1658x576 at the project's 30 fps.
 * The crop is the part of the app the window actually shows — the window is
 * wider than it is tall and its bottom runs off the frame, so the recording's
 * lower half would never be seen.
 */
const VIDEO = { width: 1658, height: 576, sourceCrop: 1000, sourceWidth: 2880 } as const;

/** How far the mascot drops to hide behind the window, in composition px. */
const DUCK = 170;

/**
 * How much of the recording the window plays, in seconds.
 *
 * The capture is static for its first 4.4 s — measured frame to frame, its
 * mean luminance changes by 0.00–0.10 of a level — and starts scrolling at
 * 4.5 s. Playing into that scroll would leave the card cutting back to the top
 * of the article on every loop; stopping short of it makes the loop seamless
 * while costing nothing, because the frames either side are the same picture.
 */
const VIDEO_PLAYED = 4.4;

/**
 * The beat sheet, in frames at 30 fps. 150 frames = 5 s.
 *
 * The shape is a loop: the mascot is down at frame 0 and down again at the
 * last frame, so the cut back to the start is invisible.
 */
const BEAT = {
  rise: [2, 12],
  blink: [
    [16, 23],
    [68, 75],
    [96, 103],
  ],
  /** The three tail circles, smallest first, each 7 frames with a 5-frame stagger. */
  tailIn: [24, 29, 34],
  tailInLength: 7,
  cloudIn: [38, 50],
  copyIn: [46, 56],
  copyOut: [116, 124],
  cloudOut: [122, 130],
  /**
   * The exit runs the other way: the largest circle goes first, so the tail
   * retracts into the mascot's head instead of leaving stray circles floating
   * in the sky. Indexed against the tail list reversed.
   */
  tailOut: [126, 131, 136],
  tailOutLength: 7,
  duck: [136, 148],
} as const;

export default function buildScene(ctx: ThreeSceneContext): ThreeSceneUpdate {
  // The two faces have to be there before anything is drawn: the capture
  // machine ships almost no fonts, and type rasterised in a fallback face is
  // the one mistake you cannot see until the export.
  return withFonts(ctx, FONTS, () => {
    const { scene, width, height, fps, durationInFrames: D } = ctx;
    const stage = makeStage(ctx);
    const u = stage.u;

    // Nothing in this card is lit — it is a 2D composition — so there is no
    // light rig and every material is unlit. The pipeline is left at its
    // default; every material opts out of tone mapping individually, which is
    // what keeps the sky, the greens and the chrome on their exact hexes.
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
    // Drift is a sine whose period is the film's own length, so the loop point
    // lands exactly where it started and the clouds never jump.
    const cloudTextures = [colourTexture(ctx, cloud1Url), colourTexture(ctx, cloud2Url)];
    const cloudAspect = [
      { w: 1444, h: 501 },
      { w: 1249, h: 969 },
    ];
    const clouds = CLOUDS.map((spec, index) => {
      const widthPx = u(spec.width);
      const heightPx = widthPx * (cloudAspect[index].h / cloudAspect[index].w);
      const mesh = picture(cloudTextures[index], widthPx, heightPx, `cloud-${index + 1}`);
      mesh.position.set(stage.x(spec.x), stage.y(spec.y), -8 + index * 0.1);
      mesh.renderOrder = 1 + index;
      mesh.userData.pickable = false;
      return mesh;
    });

    // --- the mascot ----------------------------------------------------------
    const mascot = buildMascot(ctx, stage);
    const mascotRestY = mascot.root.position.y;

    // --- the thought bubble --------------------------------------------------
    const bubble = buildBubble(stage);

    // --- the window: the recording, then the chrome over it ------------------
    const innerWidthPx = (WINDOW.x1 - WINDOW.x0) * u(1);
    const contentTop = WINDOW.top + WINDOW.chromeH;
    const clip = footage(ctx, demoUrl, [VIDEO.width, VIDEO.height]);
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(
        innerWidthPx,
        innerWidthPx * (VIDEO.sourceCrop / VIDEO.sourceWidth),
      ),
      new THREE.MeshBasicMaterial({ map: clip.texture, toneMapped: false }),
    );
    screen.name = "demo-recording";
    screen.renderOrder = 6;
    screen.position.set(
      stage.x(WINDOW.x0) + innerWidthPx / 2,
      stage.y(contentTop) - (innerWidthPx * (VIDEO.sourceCrop / VIDEO.sourceWidth)) / 2,
      0,
    );

    const chrome = buildChrome(stage);

    scene.add(sky, ...clouds, mascot.root, bubble.root, screen, chrome.mesh);

    // --- per-frame -----------------------------------------------------------
    const loop = D / fps;
    const bobOmega = (Math.PI * 2 * 2) / loop; // two full bobs per loop
    const blink = (frame: number, [start, end]: readonly [number, number]): number =>
      interpolate(
        frame,
        [start, start + (end - start) * 0.3, start + (end - start) * 0.55, end],
        [0, 1, 1, 0],
      );

    return ({ frame, time }) => {
      // The recording is seeked, never played: the host asks for one frame at a
      // time and the export has to match the preview exactly.
      clip.seek(Math.min(time, VIDEO_PLAYED));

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
        // Reversed against the entrance, so the tail retracts toward the head.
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
      // makes it read as the thought forming rather than a shape appearing.
      bubble.bodyPivot.scale.setScalar((0.45 + 0.55 * cloudIn) * (1 - 0.4 * cloudOut));
      bubble.bodyMaterial.opacity = Math.min(1, cloudIn * 1.3) * (1 - cloudOut);

      const copyIn = between(frame, BEAT.copyIn[0], BEAT.copyIn[1], Easing.outCubic);
      const copyOut = between(frame, BEAT.copyOut[0], BEAT.copyOut[1], Easing.inCubic);
      bubble.textMaterial.opacity = copyIn * (1 - copyOut);
      bubble.textPivot.position.y = u(BUBBLE_TEXT_RISE) * ((1 - copyIn) - copyOut);

      // --- clouds -----------------------------------------------------------
      clouds.forEach((cloud, index) => {
        const spec = CLOUDS[index];
        const phase = (time / loop) * Math.PI * 2 + spec.phase;
        cloud.position.x = stage.x(spec.x) + u(spec.drift) * Math.sin(phase);
        cloud.position.y =
          stage.y(spec.y) + (index === 1 ? u(3) * Math.sin(phase + 1.2) : 0);
      });
    };
  });
}

/** How far the line lifts as it arrives, in reference px. */
const BUBBLE_TEXT_RISE = 2.5;
