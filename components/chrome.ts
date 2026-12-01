import * as THREE from "three";
import type { Stage } from "./stage";
import { COLOURS, WINDOW } from "./brand";
import { label } from "./type";

/** How far below the bar the blue indicator dot sits, in reference px. */
const DOT_Y = 288;
/** The canvas reaches this far down; everything past the bar is transparent. */
const CANVAS_BOTTOM = 296;
const RES = 2;

export interface WindowChrome {
  mesh: THREE.Mesh;
  widthPx: number;
  heightPx: number;
  /** Reference y of the plane's top edge. */
  top: number;
}

/**
 * The browser window's chrome, drawn once into a canvas.
 *
 * The reference's window is a real browser: traffic lights, a sidebar toggle,
 * a pair of nav chevrons, a URL pill reading `curio.souravinsights.com` with a
 * padlock and a reload, and four toolbar icons with a blue indicator dot.
 * Rebuilding it is the only option — the reference image may not be used as an
 * asset — and drawing it as one canvas keeps it to a single texture and a
 * single draw call.
 *
 * This is illustrative UI, in the sense `three-assets` means it: it is generic
 * chrome standing in for a browser, and the URL's type sits below the 28 px
 * floor deliberately, because it is part of a device mock-up rather than
 * something the viewer is asked to read. The one line this card wants read is
 * in the thought bubble, and it is set at 47 px.
 */
export function buildChrome(stage: Stage): WindowChrome {
  const width = (WINDOW.x1 - WINDOW.x0) * stage.u(1) * RES;
  const height = (CANVAS_BOTTOM - WINDOW.top) * stage.u(1) * RES;
  const canvas = new OffscreenCanvas(Math.ceil(width), Math.ceil(height));
  const g = canvas.getContext("2d")!;

  const x = (rx: number) => (rx - WINDOW.x0) * stage.u(1) * RES;
  const y = (ry: number) => (ry - WINDOW.top) * stage.u(1) * RES;
  const len = (v: number) => v * stage.u(1) * RES;

  const barBottom = y(WINDOW.top + WINDOW.chromeH);
  const radius = len(WINDOW.radius);

  // --- the bar: rounded on top, square where the page starts -----------------
  g.beginPath();
  g.moveTo(0, barBottom);
  g.lineTo(0, radius);
  g.quadraticCurveTo(0, 0, radius, 0);
  g.lineTo(width - radius, 0);
  g.quadraticCurveTo(width, 0, width, radius);
  g.lineTo(width, barBottom);
  g.closePath();
  g.fillStyle = COLOURS.chromeBar;
  g.fill();

  // A hairline along the top and sides only. The reference's window sits on the
  // sky with a crisp edge and no cast shadow, so this is all the separation
  // there is.
  g.save();
  g.clip();
  g.strokeStyle = COLOURS.chromeHairline;
  g.lineWidth = Math.max(1, len(0.5));
  g.beginPath();
  g.moveTo(0, barBottom);
  g.lineTo(0, radius);
  g.quadraticCurveTo(0, 0, radius, 0);
  g.lineTo(width - radius, 0);
  g.quadraticCurveTo(width, 0, width, radius);
  g.lineTo(width, barBottom);
  g.stroke();
  g.restore();

  // --- traffic lights -------------------------------------------------------
  const lights: ReadonlyArray<readonly [number, string]> = [
    [101.5, COLOURS.trafficRed],
    [116, COLOURS.trafficYellow],
    [131, COLOURS.trafficGreen],
  ];
  for (const [cx, colour] of lights) {
    g.beginPath();
    g.arc(x(cx), y(262.5), len(4.5), 0, Math.PI * 2);
    g.fillStyle = colour;
    g.fill();
  }

  // --- sidebar toggle -------------------------------------------------------
  const toggle = { x: 155, y: 256, w: 13, h: 13, r: 2.5 };
  roundRect(g, x(toggle.x), y(toggle.y), len(toggle.w), len(toggle.h), len(toggle.r));
  g.fillStyle = "#ffffff";
  g.fill();
  g.strokeStyle = COLOURS.icon;
  g.lineWidth = len(1.2);
  g.stroke();
  g.save();
  roundRect(g, x(toggle.x), y(toggle.y), len(toggle.w), len(toggle.h), len(toggle.r));
  g.clip();
  g.fillStyle = "#d8d8d8";
  g.fillRect(x(toggle.x), y(toggle.y), len(toggle.w * 0.34), len(toggle.h));
  g.restore();
  g.beginPath();
  g.moveTo(x(toggle.x + toggle.w * 0.34), y(toggle.y));
  g.lineTo(x(toggle.x + toggle.w * 0.34), y(toggle.y + toggle.h));
  g.strokeStyle = COLOURS.icon;
  g.lineWidth = len(1.1);
  g.stroke();

  // --- nav chevrons ---------------------------------------------------------
  chevron(g, x(192), y(262.5), len(3.4), len(5.5), -1, COLOURS.icon, len(1.5));
  chevron(g, x(219), y(262.5), len(3.4), len(5.5), 1, "#c4c4c4", len(1.5));

  // --- the URL pill ---------------------------------------------------------
  const pill = { x: 425, y: 253, w: 350, h: 20 };
  roundRect(g, x(pill.x), y(pill.y), len(pill.w), len(pill.h), len(pill.h / 2));
  g.fillStyle = COLOURS.urlPill;
  g.fill();

  padlock(g, x(547), y(262.5), len(5.4), len(4.4), len(1.1), "#9a9a9a");
  const url = label("curio.souravinsights.com", {
    size: stage.u(11),
    weight: 400,
    family: "Inter",
    colour: COLOURS.urlText,
    resolution: RES,
  });
  // Canvas 2D has no "draw this mesh", so the URL is rasterised separately and
  // blitted in at its measured position inside the pill.
  g.drawImage(
    (url.mesh.material as THREE.MeshBasicMaterial).map!.image as unknown as CanvasImageSource,
    x(553),
    y(262.5) - (url.height * RES) / 2,
    url.width * RES,
    url.height * RES,
  );

  reload(g, x(767.5), y(262.5), len(5.4), "#9a9a9a", len(1.3));

  // --- toolbar icons --------------------------------------------------------
  download(g, x(1005.5), y(262.5), len(5.5), COLOURS.icon, len(1.4));
  share(g, x(1036), y(262.5), len(5.5), COLOURS.icon, len(1.4));
  plus(g, x(1066.5), y(262.5), len(5.5), COLOURS.icon, len(1.4));
  copy(g, x(1096.5), y(262.5), len(5.6), COLOURS.icon, len(1.4));

  // --- the indicator dot, which sits just past the bar's bottom edge --------
  g.beginPath();
  g.arc(x(1112), y(DOT_Y), len(3.6), 0, Math.PI * 2);
  g.fillStyle = "#3a3aff";
  g.fill();

  const texture = new THREE.CanvasTexture(canvas as unknown as HTMLCanvasElement);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;

  const widthPx = width / RES;
  const heightPx = height / RES;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(widthPx, heightPx),
    new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  mesh.name = "browser-chrome";
  mesh.renderOrder = 7;
  // The plane's origin is its centre, so place it from the bar's top-left.
  mesh.position.set(
    stage.x(WINDOW.x0) + widthPx / 2,
    stage.y(WINDOW.top) - heightPx / 2,
    0.5,
  );
  return { mesh, widthPx, heightPx, top: WINDOW.top };
}

// --- small drawing helpers ---------------------------------------------------

function roundRect(
  g: OffscreenCanvasRenderingContext2D,
  px: number,
  py: number,
  w: number,
  h: number,
  r: number,
): void {
  const rr = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(px + rr, py);
  g.lineTo(px + w - rr, py);
  g.quadraticCurveTo(px + w, py, px + w, py + rr);
  g.lineTo(px + w, py + h - rr);
  g.quadraticCurveTo(px + w, py + h, px + w - rr, py + h);
  g.lineTo(px + rr, py + h);
  g.quadraticCurveTo(px, py + h, px, py + h - rr);
  g.lineTo(px, py + rr);
  g.quadraticCurveTo(px, py, px + rr, py);
  g.closePath();
}

function chevron(
  g: OffscreenCanvasRenderingContext2D,
  cx: number,
  cy: number,
  halfWidth: number,
  halfHeight: number,
  direction: 1 | -1,
  colour: string,
  lineWidth: number,
): void {
  g.beginPath();
  g.moveTo(cx - halfWidth * direction, cy - halfHeight);
  g.lineTo(cx + halfWidth * direction, cy);
  g.lineTo(cx - halfWidth * direction, cy + halfHeight);
  g.strokeStyle = colour;
  g.lineWidth = lineWidth;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.stroke();
}

function padlock(
  g: OffscreenCanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  lineWidth: number,
  colour: string,
): void {
  g.strokeStyle = colour;
  g.fillStyle = colour;
  g.lineWidth = lineWidth;
  // shackle
  g.beginPath();
  g.arc(cx, cy - h * 0.45, w * 0.36, Math.PI, 0);
  g.stroke();
  // body
  g.fillRect(cx - w / 2, cy - h * 0.25, w, h);
}

function reload(
  g: OffscreenCanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  colour: string,
  lineWidth: number,
): void {
  g.strokeStyle = colour;
  g.fillStyle = colour;
  g.lineWidth = lineWidth;
  g.beginPath();
  g.arc(cx, cy, r, Math.PI * 0.35, Math.PI * 1.75);
  g.stroke();
  g.beginPath();
  g.moveTo(cx + r * 0.15, cy - r * 1.15);
  g.lineTo(cx + r * 0.75, cy - r * 0.42);
  g.lineTo(cx - r * 0.25, cy - r * 0.42);
  g.closePath();
  g.fill();
}

function download(
  g: OffscreenCanvasRenderingContext2D,
  cx: number,
  cy: number,
  s: number,
  colour: string,
  lineWidth: number,
): void {
  g.strokeStyle = colour;
  g.lineWidth = lineWidth;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(cx, cy - s);
  g.lineTo(cx, cy + s * 0.25);
  g.stroke();
  g.beginPath();
  g.moveTo(cx - s * 0.5, cy - s * 0.3);
  g.lineTo(cx, cy + s * 0.25);
  g.lineTo(cx + s * 0.5, cy - s * 0.3);
  g.stroke();
  g.beginPath();
  g.moveTo(cx - s, cy + s * 0.85);
  g.lineTo(cx + s, cy + s * 0.85);
  g.stroke();
}

function share(
  g: OffscreenCanvasRenderingContext2D,
  cx: number,
  cy: number,
  s: number,
  colour: string,
  lineWidth: number,
): void {
  g.strokeStyle = colour;
  g.lineWidth = lineWidth;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(cx, cy + s * 0.6);
  g.lineTo(cx, cy - s);
  g.stroke();
  g.beginPath();
  g.moveTo(cx - s * 0.5, cy - s * 0.4);
  g.lineTo(cx, cy - s);
  g.lineTo(cx + s * 0.5, cy - s * 0.4);
  g.stroke();
  g.beginPath();
  g.moveTo(cx - s, cy + s * 0.2);
  g.lineTo(cx - s, cy + s);
  g.lineTo(cx + s, cy + s);
  g.lineTo(cx + s, cy + s * 0.2);
  g.stroke();
}

function plus(
  g: OffscreenCanvasRenderingContext2D,
  cx: number,
  cy: number,
  s: number,
  colour: string,
  lineWidth: number,
): void {
  g.strokeStyle = colour;
  g.lineWidth = lineWidth;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(cx - s, cy);
  g.lineTo(cx + s, cy);
  g.moveTo(cx, cy - s);
  g.lineTo(cx, cy + s);
  g.stroke();
}

function copy(
  g: OffscreenCanvasRenderingContext2D,
  cx: number,
  cy: number,
  s: number,
  colour: string,
  lineWidth: number,
): void {
  const box = s * 1.35;
  const r = box * 0.28;
  g.fillStyle = "#e6e6e6";
  g.strokeStyle = colour;
  g.lineWidth = lineWidth;
  roundRect(g, cx - box, cy - box, box * 2, box * 2, r);
  g.fill();
  g.stroke();
  g.fillStyle = "#ffffff";
  roundRect(g, cx - box * 0.55, cy - box * 0.55, box * 2, box * 2, r);
  g.fill();
  g.stroke();
}
