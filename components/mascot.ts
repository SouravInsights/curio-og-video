import * as THREE from "three";
import type { ThreeSceneContext } from "@genmotion/three-engine";
import type { Stage } from "./stage";
import { COLOURS, EYE, MASCOT } from "./brand";
import { colourTexture, picture } from "./media";
import bodyUrl from "../assets/curio-mascot-body.png";

export interface Mascot {
  root: THREE.Group;
  /** One per eye, bottom-up; scaling `y` is the blink. */
  eyes: THREE.Group[];
}

/**
 * The mascot: the real artwork, with its eyes rebuilt.
 *
 * `curio-mascot-body.png` is the user's own file with the two eye ellipses
 * removed (filled by harmonic diffusion from the surrounding pixels — the file
 * is a flat green with a gentle gradient, so the fill is invisible at any size
 * this card shows). That is what makes a blink possible: the real artwork's
 * eyes are baked into its texture and cannot close, so the eyes are drawn as
 * their own geometry on top, at the exact boxes measured off the original.
 *
 * The mark itself is never redrawn — the body, ears and legs are the user's
 * pixels, loaded through the frame barrier.
 */
export function buildMascot(ctx: ThreeSceneContext, stage: Stage): Mascot {
  const u = stage.u;
  const inkWidth = MASCOT.ink.x1 - MASCOT.ink.x0 + 1;
  const scale = MASCOT.shownWidth / inkWidth;

  const root = new THREE.Group();
  root.name = "mascot";

  // The file carries transparent padding, so the plane is the whole 312x312 and
  // its centre is derived from where the creature's ink actually sits.
  const plane = u(MASCOT.asset * scale);
  const assetCentre = MASCOT.asset / 2;
  const inkCentreX = (MASCOT.ink.x0 + MASCOT.ink.x1) / 2;
  const centreX = MASCOT.centreX + (assetCentre - inkCentreX) * scale;
  const centreY = MASCOT.inkTop + (assetCentre - MASCOT.ink.y0) * scale;
  root.position.set(stage.x(centreX), stage.y(centreY), -4);

  const body = picture(colourTexture(ctx, bodyUrl), plane, plane, "mascot-body");
  body.renderOrder = 3;
  root.add(body);

  const eyeW = u((MASCOT.eyes[0].x1 - MASCOT.eyes[0].x0 + 1) * scale);
  const eyeH = u((MASCOT.eyeY.y1 - MASCOT.eyeY.y0 + 1) * scale);
  const eyeShape = roundedRect(eyeW, eyeH, eyeW * 0.46);
  const eyeMaterial = new THREE.MeshBasicMaterial({
    color: EYE,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
  const glintMaterial = new THREE.MeshBasicMaterial({
    color: "#ffffff",
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
  const glintSize = u(MASCOT.glint.size * scale);

  const eyes = MASCOT.eyes.map((box, index) => {
    const group = new THREE.Group();
    group.name = index === 0 ? "mascot-eye-left" : "mascot-eye-right";
    // Asset px are y-down; the plane's local space is y-up, so the vertical
    // term is measured from the asset's centre downwards.
    group.position.set(
      u((((box.x0 + box.x1) / 2) - assetCentre) * scale),
      u((assetCentre - ((MASCOT.eyeY.y0 + MASCOT.eyeY.y1) / 2)) * scale),
      0.01,
    );

    const iris = new THREE.Mesh(new THREE.ShapeGeometry(eyeShape), eyeMaterial);
    iris.name = `mascot-iris-${index + 1}`;
    iris.renderOrder = 4;

    const glint = new THREE.Mesh(new THREE.CircleGeometry(glintSize / 2, 32), glintMaterial);
    glint.name = `mascot-glint-${index + 1}`;
    glint.position.set(
      u((MASCOT.glint.atX - 0.5) * (box.x1 - box.x0 + 1) * scale),
      u((0.5 - MASCOT.glint.atY) * (MASCOT.eyeY.y1 - MASCOT.eyeY.y0 + 1) * scale),
      0.01,
    );
    glint.renderOrder = 5;

    group.add(iris, glint);
    root.add(group);
    return group;
  });

  return { root, eyes };
}

/** A centred rounded rectangle — the eye's own silhouette in the artwork. */
function roundedRect(width: number, height: number, radius: number): THREE.Shape {
  const r = Math.min(radius, width / 2, height / 2);
  const hw = width / 2;
  const hh = height / 2;
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  s.closePath();
  return s;
}

/** Kept beside the mascot so the eye colour's provenance is one line away. */
export const MASCOT_GREEN = COLOURS.trafficGreen;
