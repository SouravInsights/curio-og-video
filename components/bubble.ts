import * as THREE from "three";
import type { Stage } from "./stage";
import { BUBBLE, COLOURS, TAGLINE } from "./brand";
import { label } from "./type";

export interface Bubble {
  root: THREE.Group;
  /** The cloud, pivoted at its own bottom-centre so it grows up out of the tail. */
  bodyPivot: THREE.Group;
  /** The tail circles, bottom-up — the order they pop in. */
  tails: THREE.Mesh[];
  /** One material per tail, so each can pop on its own beat. */
  tailMaterials: THREE.MeshBasicMaterial[];
  textMaterial: THREE.MeshBasicMaterial;
  textPivot: THREE.Group;
}

/**
 * The thought bubble: the cloud, its three tail circles and the line.
 *
 * The cloud is eight overlapping ellipses — real geometry, not a raster. That
 * matters: a rasterised cloud is only as sharp as the canvas behind it, and at
 * DPR 2 the plane covers more device pixels than a 1x canvas has texels, so
 * the lobes come out stepped. Ellipses are curves all the way to the
 * framebuffer, so they stay smooth at any composition size.
 *
 * Overlap is free here because the fill is fully opaque: with `opacity: 1`
 * every ellipse replaces what is under it, so eight of them composite to the
 * same white as one. (Fading the cloud by opacity is what would break that —
 * partial alpha compounds at every overlap and the lobes would show as
 * brighter patches. So the cloud never fades: it arrives and leaves by scale,
 * which is also the truer read — a thought that grows out of the tail and
 * retracts into it.)
 *
 * The ellipses are only *visible* where they have not met. The notches between
 * the lobes are the shape, not decoration.
 */
export function buildBubble(stage: Stage): Bubble {
  const u = stage.u;
  const root = new THREE.Group();
  root.name = "thought-bubble";
  root.position.set(stage.x(BUBBLE.centreX), stage.y(BUBBLE.centreY), -2);
  root.renderOrder = 6;

  const fill = () =>
    new THREE.MeshBasicMaterial({
      color: COLOURS.bubbleFill,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    });

  // Pivot at the cloud's bottom edge (reference y 151), so the entrance grows
  // upward out of the tail instead of expanding from the middle.
  const bodyPivot = new THREE.Group();
  bodyPivot.name = "bubble-cloud-pivot";
  bodyPivot.position.y = -u(151 - BUBBLE.centreY);

  // One unit circle, reused by all eight; only the transform differs.
  const unitCircle = new THREE.CircleGeometry(1, 96);
  const cloudMaterial = fill();
  const cloud = new THREE.Group();
  cloud.name = "bubble-cloud";
  BUBBLE.cloud.forEach(([ex, ey, rx, ry], index) => {
    const mesh = new THREE.Mesh(unitCircle, cloudMaterial);
    mesh.name = `bubble-lobe-${index + 1}`;
    mesh.scale.set(u(rx), u(ry), 1);
    mesh.position.set(
      u(ex - BUBBLE.centreX),
      -u(ey - BUBBLE.centreY) + u(151 - BUBBLE.centreY),
      0,
    );
    cloud.add(mesh);
  });
  bodyPivot.add(cloud);

  // --- the tail -------------------------------------------------------------
  const tails = BUBBLE.tails.map((tail, index) => {
    const mesh = new THREE.Mesh(new THREE.CircleGeometry(u(tail.r), 64), fill());
    mesh.name = `bubble-tail-${index + 1}`;
    mesh.position.set(u(tail.x - BUBBLE.centreX), -u(tail.y - BUBBLE.centreY), 0);
    return mesh;
  });

  // --- the line -------------------------------------------------------------
  // Comic Relief's cap height is 1554/2048 em; the width then wins, because
  // the reference sets its own line at 77% of the cloud's width.
  const type = label(TAGLINE, {
    size: u(BUBBLE.textCapHeight) / 0.7588,
    maxWidth: u(BUBBLE.textWidth),
    weight: 400,
    family: "Comic Relief",
    colour: COLOURS.bubbleInk,
  });
  const textPivot = new THREE.Group();
  textPivot.name = "bubble-copy";
  textPivot.position.set(
    u(BUBBLE.textCentre.x - BUBBLE.centreX),
    -u(BUBBLE.textCentre.y - BUBBLE.centreY),
    0.01,
  );
  textPivot.add(type.mesh);

  root.add(bodyPivot, textPivot, ...tails);
  return {
    root,
    bodyPivot,
    tails,
    tailMaterials: tails.map((tail) => tail.material as THREE.MeshBasicMaterial),
    textMaterial: type.mesh.material as THREE.MeshBasicMaterial,
    textPivot,
  };
}
