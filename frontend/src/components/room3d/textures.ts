"use client";

// Textures drawn in the browser (no image downloads): wood grain and linen weave.
// Light-grey textures are multiplied by each product's finish colour, so one texture serves every finish.
import { CanvasTexture, RepeatWrapping, SRGBColorSpace, type Texture } from "three";

let grain: Texture | null = null;
let grainBump: Texture | null = null;
let weave: Texture | null = null;

function rand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function drawGrain(bump: boolean) {
  const size = 512;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const r = rand(7);
  g.fillStyle = bump ? "#808080" : "#f2f2f2";
  g.fillRect(0, 0, size, size);
  // long wavy grain lines running along the board
  for (let i = 0; i < 140; i++) {
    const y0 = r() * size;
    const amp = 2 + r() * 10;
    const freq = 0.004 + r() * 0.01;
    const phase = r() * 10;
    const dark = bump ? 0.25 + r() * 0.35 : 0.1 + r() * 0.22;
    g.strokeStyle = bump ? `rgba(40,40,40,${dark})` : `rgba(70,45,25,${dark})`;
    g.lineWidth = 0.6 + r() * 2.2;
    g.beginPath();
    for (let x = 0; x <= size; x += 8) {
      const y = y0 + Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 3.1) * amp * 0.25;
      if (x === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
  }
  // a couple of soft knots / cathedral arches
  for (let k = 0; k < 3; k++) {
    const cx = r() * size;
    const cy = r() * size;
    for (let ring = 1; ring < 9; ring++) {
      g.strokeStyle = bump ? "rgba(40,40,40,0.25)" : "rgba(80,50,25,0.12)";
      g.lineWidth = 1.2;
      g.beginPath();
      g.ellipse(cx, cy, ring * 9, ring * 3, 0, 0, Math.PI * 2);
      g.stroke();
    }
  }
  // fine pores
  const img = g.getImageData(0, 0, size, size);
  for (let p = 0; p < img.data.length; p += 4) {
    const n = (r() - 0.5) * (bump ? 30 : 14);
    img.data[p] += n;
    img.data[p + 1] += n;
    img.data[p + 2] += n;
  }
  g.putImageData(img, 0, 0);
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.anisotropy = 8;
  if (!bump) t.colorSpace = SRGBColorSpace;
  return t;
}

export function woodGrain(): { map: Texture; bump: Texture } | null {
  if (typeof document === "undefined") return null;
  grain ??= drawGrain(false);
  grainBump ??= drawGrain(true);
  return { map: grain, bump: grainBump };
}

export function linenWeave(): Texture | null {
  if (typeof document === "undefined") return null;
  if (weave) return weave;
  const size = 256;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const r = rand(11);
  g.fillStyle = "#f4f4f4";
  g.fillRect(0, 0, size, size);
  for (let i = 0; i < size; i += 3) {
    g.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.05})`;
    g.fillRect(0, i, size, 1);
    g.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.05})`;
    g.fillRect(i, 0, 1, size);
  }
  weave = new CanvasTexture(c);
  weave.wrapS = weave.wrapT = RepeatWrapping;
  weave.repeat.set(4, 4);
  weave.colorSpace = SRGBColorSpace;
  return weave;
}
