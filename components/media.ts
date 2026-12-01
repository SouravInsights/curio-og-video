import * as THREE from "three";
import type { ThreeSceneContext } from "@genmotion/three-engine";

/**
 * A colour texture, loaded through the export's frame barrier.
 *
 * `ctx.manager` is the whole point: a loader that is not wired to it is
 * invisible to the barrier, so the frames that finish first ship as blank
 * planes and the video is exported with a hole in it.
 */
export function colourTexture(
  ctx: ThreeSceneContext,
  url: string,
  options: { wrap?: boolean } = {},
): THREE.Texture {
  const texture = new THREE.TextureLoader(ctx.manager).load(url);
  texture.colorSpace = THREE.SRGBColorSpace;
  // Everything here is drawn flat and unlit, so anisotropy only matters for the
  // sky plate, which is scaled down a long way.
  texture.anisotropy = 8;
  if (options.wrap) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
  }
  return texture;
}

/**
 * A flat plane showing an image at an exact pixel size.
 *
 * `MeshBasicMaterial` and `toneMapped: false`: this is a 2D card, and every
 * hex in it — the sky, the clouds, the window — has to land on the value the
 * reference uses. Tone mapping would move all of them.
 */
export function picture(
  texture: THREE.Texture,
  widthPx: number,
  heightPx: number,
  name: string,
): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(widthPx, heightPx),
    new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  mesh.name = name;
  return mesh;
}

/**
 * A flat colour plane, used for the shapes this card draws itself (the cloud
 * bubble, the mascot's eyes). Same rules as `picture`: unlit, untone-mapped.
 */
export function flat(
  colour: string,
  widthPx: number,
  heightPx: number,
  name: string,
): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(widthPx, heightPx),
    new THREE.MeshBasicMaterial({ color: colour, transparent: true, depthWrite: false, toneMapped: false }),
  );
  mesh.name = name;
  return mesh;
}

/**
 * The demo recording as a texture that is SEEKED from the frame, never played.
 *
 * A wall-clock `play()` cannot match an export, and the CLI's headless
 * Chromium cannot decode H.264 at all — hence the VP9 WebM in `assets/`. Every
 * seek is registered on `ctx.manager` so the barrier waits for the decoded
 * frame before the pixels are read; without that, frames that finish early are
 * captured showing a stale one.
 *
 * The frame is copied through a 2D canvas, which is also what makes the
 * texture update exactly when a seek lands.
 */
export function footage(
  ctx: ThreeSceneContext,
  url: string,
  size: [number, number],
  options: { from?: number } = {},
): { texture: THREE.Texture; seek: (time: number) => void } {
  const from = options.from ?? 0;
  const [cw, ch] = size;
  const doc = ctx.canvas.ownerDocument;
  const el = doc.createElement("video");
  el.muted = true;
  el.playsInline = true;
  el.preload = "auto";

  const canvas = new OffscreenCanvas(cw, ch);
  const g = canvas.getContext("2d")!;
  const texture = new THREE.CanvasTexture(canvas as unknown as HTMLCanvasElement);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;

  const grab = () => {
    g.drawImage(el, 0, 0, cw, ch);
    texture.needsUpdate = true;
  };

  const key = `video:${url}`;
  let busy = true;
  let pending: number | null = null;
  const done = () => {
    if (!busy) return;
    busy = false;
    ctx.manager.itemEnd(key);
  };
  const go = (t: number) => {
    if (Math.abs(el.currentTime - t) < 1e-3) return;
    if (!busy) {
      busy = true;
      ctx.manager.itemStart(key);
    }
    el.currentTime = t;
  };

  ctx.manager.itemStart(key);
  el.addEventListener("loadeddata", () => {
    grab();
    const t = pending;
    pending = null;
    if (t !== null && Math.abs(el.currentTime - t) >= 1e-3) el.currentTime = t;
    else done();
  });
  el.addEventListener("seeked", () => {
    grab();
    done();
  });
  el.addEventListener("error", done);
  el.src = url;

  return {
    texture,
    seek(time: number) {
      const end = Number.isFinite(el.duration) ? el.duration - 0.02 : Infinity;
      // A quarter frame in: container timestamps are rounded to 1 ms and a seek
      // that lands exactly on a frame boundary can show the previous frame.
      const t = Math.min(Math.max(0, from + time + 0.25 / ctx.fps), end);
      if (el.readyState < 2) pending = t;
      else go(t);
    },
  };
}
