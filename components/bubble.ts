import * as THREE from "three";
import type { Stage } from "./stage";
import { BUBBLE, COLOURS, TAGLINE } from "./brand";
import { label } from "./type";

export interface Bubble {
  root: THREE.Group;
  /** The cloud, pivoted at its own bottom-centre so it grows up out of the tail. */
  bodyPivot: THREE.Group;
  bodyMaterial: THREE.MeshBasicMaterial;
  /** The tail circles, bottom-up — the order they pop in. */
  tails: THREE.Mesh[];
  /** One material per tail, so each can pop on its own beat. */
  tailMaterials: THREE.MeshBasicMaterial[];
  textMaterial: THREE.MeshBasicMaterial;
  textPivot: THREE.Group;
}

/**
 * The thought bubble: the cloud outline, its three tail circles and the line.
 *
 * Every piece is its own node so the entrance can be staged rather than
 * scaled as one lump — the circles bubble up out of the mascot's head one at a
 * time, and only then does the cloud form above them, which is the order the
 * idea reads in.
 *
 * The outline is a traced polygon, not a union of circles: measured against
 * the reference, the cloud's lobes are a smooth drawn path, and a circle union
 * with a convincing silhouette could not be fitted to it.
 */
export function buildBubble(stage: Stage): Bubble {
  const u = stage.u;
  const root = new THREE.Group();
  root.name = "thought-bubble";
  root.position.set(stage.x(BUBBLE.centreX), stage.y(BUBBLE.centreY), -2);

  const bodyMaterial = new THREE.MeshBasicMaterial({
    color: COLOURS.bubbleFill,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });

  const shape = new THREE.Shape();
  BUBBLE.outline.forEach(([x, y], index) => {
    const px = u(x);
    const py = u(y);
    if (index === 0) shape.moveTo(px, py);
    else shape.lineTo(px, py);
  });
  shape.closePath();

  const cloud = new THREE.Mesh(new THREE.ShapeGeometry(shape), bodyMaterial);
  cloud.name = "bubble-cloud";

  // Pivot at the cloud's bottom-centre (its local y = -43.9), so the entrance
  // grows upward out of the tail instead of expanding from the middle.
  const bottom = u(-43.9);
  const bodyPivot = new THREE.Group();
  bodyPivot.name = "bubble-cloud-pivot";
  bodyPivot.position.y = bottom;
  cloud.position.y = -bottom;
  bodyPivot.add(cloud);

  const tails = BUBBLE.tails.map((tail, index) => {
    // Its own material: the three circles pop on separate beats, and the cloud
    // fades on a fourth, so they cannot share one opacity.
    const material = bodyMaterial.clone();
    const mesh = new THREE.Mesh(new THREE.CircleGeometry(u(tail.r), 48), material);
    mesh.name = `bubble-tail-${index + 1}`;
    mesh.position.set(u(tail.x), u(tail.y), 0);
    return mesh;
  });

  const type = label(TAGLINE, {
    // Reference cap height is 21 px, and Nunito's cap is ~0.71 em — but the
    // width wins, because the reference sets its own line at 77% of the
    // cloud's width and Nunito runs wider than that face did.
    size: u(BUBBLE.textCapHeight) / 0.71,
    maxWidth: u(BUBBLE.textWidth),
    tracking: -0.01,
    weight: 700,
    family: "Nunito",
    colour: COLOURS.bubbleInk,
  });
  const textPivot = new THREE.Group();
  textPivot.name = "bubble-copy";
  // Reference (599, 106) relative to the bubble's centre, converted to y-up.
  textPivot.position.set(
    u(BUBBLE.textCentre.x - BUBBLE.centreX),
    u(BUBBLE.centreY - BUBBLE.textCentre.y),
    0,
  );
  textPivot.add(type.mesh);

  root.add(bodyPivot, textPivot, ...tails);
  return {
    root,
    bodyPivot,
    bodyMaterial,
    tails,
    tailMaterials: tails.map((tail) => tail.material as THREE.MeshBasicMaterial),
    textMaterial: type.mesh.material as THREE.MeshBasicMaterial,
    textPivot,
  };
}
