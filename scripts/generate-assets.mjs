import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';
import { MASTER_PALETTE_RGB, nearestPaletteColor } from './palette.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '../public/assets');

export class PixelCanvas {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.png = new PNG({ width, height });
    this.png.data.fill(0);
  }

  setIdx(x, y, palIdx, alpha = 255) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    if (ix < 0 || iy < 0 || ix >= this.width || iy >= this.height) return;
    const [r, g, b] = MASTER_PALETTE_RGB[palIdx] ?? MASTER_PALETTE_RGB[0];
    const o = (iy * this.width + ix) * 4;
    this.png.data[o] = r;
    this.png.data[o + 1] = g;
    this.png.data[o + 2] = b;
    this.png.data[o + 3] = alpha;
  }

  setRGB(x, y, r, g, b, alpha = 255) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    if (ix < 0 || iy < 0 || ix >= this.width || iy >= this.height) return;
    const [pr, pg, pb] = nearestPaletteColor(r, g, b);
    const o = (iy * this.width + ix) * 4;
    this.png.data[o] = pr;
    this.png.data[o + 1] = pg;
    this.png.data[o + 2] = pb;
    this.png.data[o + 3] = alpha;
  }

  rect(x, y, w, h, palIdx, alpha = 255) {
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        this.setIdx(x + dx, y + dy, palIdx, alpha);
      }
    }
  }

  outlineRect(x, y, w, h, fillIdx, borderIdx = 0, hiIdx = null) {
    this.rect(x, y, w, h, borderIdx);
    if (w > 2 && h > 2) {
      this.rect(x + 1, y + 1, w - 2, h - 2, fillIdx);
      if (hiIdx !== null && w > 3) {
        this.rect(x + 1, y + 1, w - 2, 1, hiIdx);
      }
    }
  }

  circle(cx, cy, r, palIdx) {
    const r2 = r * r;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r2) {
          this.setIdx(cx + dx, cy + dy, palIdx);
        }
      }
    }
  }

  line(x0, y0, x1, y1, palIdx) {
    let ix0 = Math.round(x0);
    let iy0 = Math.round(y0);
    const ix1 = Math.round(x1);
    const iy1 = Math.round(y1);
    const dx = Math.abs(ix1 - ix0);
    const dy = Math.abs(iy1 - iy0);
    const sx = ix0 < ix1 ? 1 : -1;
    const sy = iy0 < iy1 ? 1 : -1;
    let err = dx - dy;
    while (true) {
      this.setIdx(ix0, iy0, palIdx);
      if (ix0 === ix1 && iy0 === iy1) break;
      const e2 = 2 * err;
      if (e2 > -dy) {
        err -= dy;
        ix0 += sx;
      }
      if (e2 < dx) {
        err += dx;
        iy0 += sy;
      }
    }
  }

  save(filename) {
    fs.mkdirSync(path.dirname(filename), { recursive: true });
    const buf = PNG.sync.write(this.png);
    fs.writeFileSync(filename, buf);
  }
}

function drawHeroFrame(c, ox, oy, pose) {
  // 32x40 big-head Late-SNES salaryman Somchai with dark outline (#14101c = idx 0)
  const bob = pose === 'walk1' || pose === 'walk3' ? -1 : pose === 'idle2' ? 1 : 0;
  const legL = pose === 'walk1' ? -2 : pose === 'walk2' ? 2 : pose === 'jump' ? -2 : 0;
  const legR = pose === 'walk1' ? 2 : pose === 'walk2' ? -2 : pose === 'jump' ? 2 : 0;

  // Shoes & trousers
  c.outlineRect(ox + 10 + legL, oy + 32, 5, 7, 1, 0, 3);
  c.outlineRect(ox + 17 + legR, oy + 32, 5, 7, 1, 0, 3);
  c.rect(ox + 9 + legL, oy + 37, 6, 2, 0);
  c.rect(ox + 17 + legR, oy + 37, 6, 2, 0);

  // White short-sleeve office shirt + red tie + resignation envelope in pocket
  c.outlineRect(ox + 9, oy + 21 + bob, 14, 12, 7, 0, 7);
  c.rect(ox + 10, oy + 29 + bob, 12, 3, 6); // shirt shade
  c.rect(ox + 15, oy + 22 + bob, 2, 8, 22); // red salaryman tie
  c.rect(ox + 15, oy + 22 + bob, 2, 2, 23);
  // Resignation letter peeking from pocket
  c.rect(ox + 19, oy + 24 + bob, 3, 3, 19);
  c.setIdx(ox + 20, oy + 25 + bob, 22);

  // Big expressive 16-bit head (skin idx 12/13, tired salaryman eye bags, spiky hair)
  c.outlineRect(ox + 7, oy + 5 + bob, 18, 17, 12, 0, 13);
  c.rect(ox + 8, oy + 6 + bob, 16, 4, 13);
  // Hair (dark ink/plum 0 & 1 with highlight 3)
  c.rect(ox + 6, oy + 3 + bob, 20, 6, 0);
  c.rect(ox + 7, oy + 4 + bob, 17, 4, 1);
  c.rect(ox + 9, oy + 4 + bob, 6, 2, 3);
  c.setIdx(ox + 24, oy + 2 + bob, 0); // cowlick
  c.setIdx(ox + 25, oy + 3 + bob, 0);

  // Eyes + tired under-eye bags + determined brow
  c.rect(ox + 12, oy + 12 + bob, 2, 3, 0);
  c.rect(ox + 19, oy + 12 + bob, 2, 3, 0);
  c.setIdx(ox + 12, oy + 12 + bob, 7);
  c.setIdx(ox + 19, oy + 12 + bob, 7);
  c.rect(ox + 12, oy + 15 + bob, 2, 1, 10); // eye bag
  c.rect(ox + 19, oy + 15 + bob, 2, 1, 10);
  // Mouth
  c.rect(ox + 15, oy + 18 + bob, 4, 1, 9);

  // Arms + trusty brown leather briefcase
  const armY = oy + 23 + bob;
  c.outlineRect(ox + 5, armY, 4, 8, 12, 0, 13);
  c.outlineRect(ox + 23, armY, 4, 8, 12, 0, 13);
  // Briefcase in right hand
  c.outlineRect(ox + 22, armY + 6, 8, 6, 52, 0, 54);
  c.setIdx(ox + 25, armY + 8, 17); // gold clasp
}

function generateHeroSheet() {
  const poses = ['idle1', 'idle2', 'walk1', 'walk2', 'walk3', 'jump'];
  const c = new PixelCanvas(32 * poses.length, 40);
  poses.forEach((p, idx) => drawHeroFrame(c, idx * 32, 0, p));
  c.save(path.join(OUT_DIR, 'hero_m1.png'));
}

function generateTilesetM1() {
  // 8 tiles of 16x16: 0 empty, 1 soi pavement, 2 asphalt deep, 3 red/white shop awning (one-way),
  // 4 green/gold awning (one-way), 5 concrete train pillar, 6 wooden crate, 7 metal footbridge
  const c = new PixelCanvas(16 * 8, 16);

  // Tile 1: Bangkok sidewalk concrete slabs with dark top mortar & cracks
  c.outlineRect(0 + 16, 0, 16, 16, 5, 0, 6);
  c.rect(16 + 1, 3, 14, 2, 6);
  c.rect(16 + 1, 12, 14, 3, 4);
  c.line(16 + 8, 1, 16 + 8, 14, 3);
  c.setIdx(16 + 4, 7, 3);
  c.setIdx(16 + 12, 9, 3);

  // Tile 2: Deep asphalt roadbed
  c.rect(32, 0, 16, 16, 2);
  c.rect(32, 0, 16, 2, 3);
  c.setIdx(32 + 3, 5, 4);
  c.setIdx(32 + 11, 10, 1);
  c.setIdx(32 + 7, 13, 3);

  // Tile 3: Classic Thai shophouse striped red/cream awning (thin platform)
  for (let x = 0; x < 16; x++) {
    const stripe = Math.floor(x / 4) % 2 === 0 ? 23 : 19;
    const shade = Math.floor(x / 4) % 2 === 0 ? 21 : 17;
    c.rect(48 + x, 0, 1, 6, stripe);
    c.rect(48 + x, 6, 1, 3, shade);
    c.setIdx(48 + x, 0, 0);
    c.setIdx(48 + x, 9, 0);
  }

  // Tile 4: Tropical green market tarp awning (thin platform)
  for (let x = 0; x < 16; x++) {
    const stripe = Math.floor(x / 4) % 2 === 0 ? 29 : 30;
    c.rect(64 + x, 0, 1, 7, stripe);
    c.setIdx(64 + x, 0, 0);
    c.setIdx(64 + x, 7, 27);
    c.setIdx(64 + x, 8, 0);
  }

  // Tile 5: Concrete BTS pillar block
  c.outlineRect(80, 0, 16, 16, 4, 0, 5);
  c.rect(82, 2, 3, 12, 5);
  c.rect(91, 2, 3, 12, 3);

  // Tile 6: Market wooden crate
  c.outlineRect(96, 0, 16, 16, 53, 0, 55);
  c.line(97, 4, 110, 4, 51);
  c.line(97, 9, 110, 9, 51);
  c.line(98, 2, 109, 13, 52);

  // Tile 7: Steel overpass walkway (thin platform)
  c.outlineRect(112, 0, 16, 7, 63, 0, 7);
  c.rect(113, 4, 14, 2, 4);
  c.setIdx(115, 2, 2);
  c.setIdx(120, 2, 2);
  c.setIdx(125, 2, 2);

  c.save(path.join(OUT_DIR, 'tiles_m1.png'));
}

function generateParallaxM1() {
  // Sky & distant Bangkok morning haze (480x270)
  const sky = new PixelCanvas(480, 270);
  for (let y = 0; y < 270; y++) {
    const band = y < 55 ? 36 : y < 110 ? 37 : y < 165 ? 19 : 18;
    sky.rect(0, y, 480, 1, band);
  }
  // Morning tropical sun + pixelated clouds
  sky.circle(390, 58, 22, 19);
  sky.circle(390, 58, 16, 7);
  const clouds = [
    [70, 52, 54],
    [210, 38, 68],
    [320, 74, 48]
  ];
  for (const [cx, cy, cw] of clouds) {
    sky.rect(cx, cy, cw, 10, 7);
    sky.rect(cx + 8, cy - 6, cw - 16, 8, 7);
    sky.rect(cx + 4, cy + 8, cw - 6, 3, 6);
  }
  sky.save(path.join(OUT_DIR, 'bg_m1_sky.png'));

  // Midground Bangkok skyline + BTS viaduct silhouette (480x270)
  const mid = new PixelCanvas(480, 270);
  const towers = [
    [12, 118, 42, 42],
    [60, 96, 36, 41],
    [112, 130, 50, 42],
    [176, 88, 44, 40],
    [232, 114, 38, 42],
    [284, 102, 48, 41],
    [346, 122, 44, 42],
    [404, 92, 56, 40]
  ];
  for (const [tx, ty, tw, col] of towers) {
    mid.outlineRect(tx, ty, tw, 240 - ty, col, 38, 43);
    for (let wy = ty + 8; wy < 220; wy += 10) {
      for (let wx = tx + 6; wx < tx + tw - 8; wx += 8) {
        mid.rect(wx, wy, 4, 5, (wx + wy) % 3 === 0 ? 18 : 39);
      }
    }
  }
  // Distant BTS concrete beam
  mid.outlineRect(0, 174, 480, 10, 5, 0, 6);
  for (let px = 30; px < 480; px += 96) {
    mid.outlineRect(px, 184, 14, 65, 4, 0);
  }
  mid.save(path.join(OUT_DIR, 'bg_m1_city.png'));

  // Near shophouses & tangled Bangkok power poles (480x270)
  const near = new PixelCanvas(480, 270);
  const shops = [
    [10, 146, 76, 13],
    [92, 138, 84, 55],
    [184, 150, 74, 19],
    [266, 136, 88, 30],
    [362, 144, 104, 25]
  ];
  for (const [sx, sy, sw, wallIdx] of shops) {
    near.outlineRect(sx, sy, sw, 242 - sy, wallIdx, 0, 7);
    // Shophouse shutters
    for (let wx = sx + 10; wx < sx + sw - 16; wx += 22) {
      near.outlineRect(wx, sy + 14, 14, 20, 33, 0, 35);
    }
    // Ground shop rolling shutter
    near.outlineRect(sx + 8, 202, sw - 16, 38, 3, 0, 5);
  }
  // Utility poles + iconic tangled black cables
  for (let px = 84; px < 480; px += 160) {
    near.outlineRect(px, 108, 5, 132, 3, 0, 5);
    near.rect(px - 6, 118, 17, 3, 0);
  }
  for (let x = 0; x < 479; x++) {
    const sag = Math.round(Math.sin((x / 160) * Math.PI) * 9);
    near.setIdx(x, 120 + sag, 0);
    near.setIdx(x, 124 + Math.round(sag * 1.2), 0);
  }
  near.save(path.join(OUT_DIR, 'bg_m1_soi.png'));
}

function generateFavicon() {
  const c = new PixelCanvas(16, 16);
  // Resignation envelope icon with red wax seal
  c.outlineRect(1, 3, 14, 10, 19, 0, 7);
  c.line(2, 4, 8, 9, 6);
  c.line(13, 4, 8, 9, 6);
  c.rect(7, 8, 3, 3, 22);
  c.setIdx(8, 9, 23);
  c.save(path.resolve(__dirname, '../public/favicon.png'));
}

generateFavicon();
generateHeroSheet();
generateTilesetM1();
generateParallaxM1();
console.log('Generated M1 pixel assets in public/assets/');
