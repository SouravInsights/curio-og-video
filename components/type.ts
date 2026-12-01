import * as THREE from "three";
import type { FontFile } from "@genmotion/three-engine";
import interUrl from "../assets/inter-var.woff2";
import comicReliefUrl from "../assets/ComicRelief-Regular.woff2";

/**
 * The faces this card needs.
 *
 * The capture machine has almost no fonts installed, so all of them ship in
 * `assets/` and load through `withFonts`, which registers the load on the
 * frame barrier and only then builds the scene — otherwise the first frames
 * ship type drawn in a fallback face.
 *
 * - **Comic Relief Regular** sets the thought bubble, the user's own pick.
 * - **Inter** is kept for any UI-grade type the card ever needs.
 */
export const FONTS: FontFile[] = [
  { family: "Inter", url: interUrl },
  { family: "Comic Relief", url: comicReliefUrl },
];

export interface LabelOptions {
  /** Font size in composition px. */
  size: number;
  weight?: number;
  family?: string;
  colour: string;
  /** Tracking in em, e.g. -0.02. */
  tracking?: number;
  /**
   * Shrink the face until the line fits this width, in composition px.
   *
   * The reference sets its own line at 77% of the bubble's width; Nunito at
   * the reference's cap height runs ~13% wider than the face the reference was
   * drawn in, so the size is solved from the width rather than the other way
   * round. Without it the line crowds the cloud's edge.
   */
  maxWidth?: number;
  /** Texture pixels per composition px. 2 is plenty for this card. */
  resolution?: number;
  opacity?: number;
}

export interface Label {
  mesh: THREE.Mesh;
  /** The plane's size in composition px, for placing it. */
  width: number;
  height: number;
}

/**
 * One line of type as a flat plane.
 *
 * There is no DOM in a scene, so type has to be rasterised into a canvas and
 * shown on a plane — and it is drawn ONCE, in the builder, never per frame.
 * Everything that animates afterwards moves the mesh or fades its material.
 *
 * `MeshBasicMaterial` rather than a lit material: type should never be dimmed
 * or shaded by the scene, and `toneMapped: false` keeps the hex exact.
 */
export function label(text: string, options: LabelOptions): Label {
  const {
    size,
    weight = 500,
    family = "Comic Relief",
    colour,
    tracking = 0,
    resolution = 2,
    opacity = 1,
    maxWidth,
  } = options;

  const measure = new OffscreenCanvas(8, 8).getContext("2d")!;
  const widthOf = (fontSize: number) => {
    measure.font = `${weight} ${fontSize * resolution}px ${family}, sans-serif`;
    if (tracking) measure.letterSpacing = `${tracking}em`;
    return measure.measureText(text).width;
  };

  // Solve the size from the width when a width is given.
  let fontSize = size;
  if (maxWidth) {
    const natural = widthOf(fontSize);
    const limit = maxWidth * resolution;
    if (natural > limit) fontSize *= limit / natural;
  }

  const font = `${weight} ${fontSize * resolution}px ${family}, sans-serif`;
  const pad = Math.ceil(fontSize * resolution * 0.3);
  const textWidth = Math.ceil(widthOf(fontSize));

  const width = textWidth + pad * 2;
  const height = Math.ceil(fontSize * resolution * 1.45) + pad * 2;

  const canvas = new OffscreenCanvas(width, height);
  const g = canvas.getContext("2d")!;
  g.font = font;
  if (tracking) g.letterSpacing = `${tracking}em`;
  g.fillStyle = colour;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, width / 2, height / 2);

  // Crop to the ink and centre the plane on THAT.
  //
  // `textBaseline = "middle"` centres on the em box, which is not the middle
  // of the letters: it sits the caps a few pixels off centre, and by a
  // different amount in every face. Measuring the drawn ink and cropping to it
  // makes the mesh's centre the ink's centre, whatever font is loaded — which
  // is what lets a line be positioned by its cap height and stay there.
  const pixels = g.getImageData(0, 0, width, height).data;
  let minX = width, maxX = -1, minY = height, maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (pixels[(y * width + x) * 4 + 3] > 8) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) {
    minX = 0; maxX = width - 1; minY = 0; maxY = height - 1;
  }
  const inkW = maxX - minX + 1;
  const inkH = maxY - minY + 1;
  const cropped = new OffscreenCanvas(inkW, inkH);
  cropped.getContext("2d")!.drawImage(canvas, -minX, -minY);

  const texture = new THREE.CanvasTexture(cropped as unknown as HTMLCanvasElement);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;

  const w = inkW / resolution;
  const h = inkH / resolution;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      opacity,
    }),
  );
  mesh.name = `type-${text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24)}`;
  return { mesh, width: w, height: h };
}
