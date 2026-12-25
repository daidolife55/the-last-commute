import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';
import { MASTER_PALETTE_RGB, nearestPaletteColor } from './palette.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '../public/assets');
const SRC_DIR = path.resolve(__dirname, '../assets-src');

// 4x4 Bayer matrix for authentic 16-bit SNES ordered dithering on backgrounds
const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5]
];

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

  getAlpha(x, y) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    if (ix < 0 || iy < 0 || ix >= this.width || iy >= this.height) return 0;
    return this.png.data[(iy * this.width + ix) * 4 + 3];
  }

  rect(x, y, w, h, palIdx, alpha = 255) {
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        this.setIdx(x + dx, y + dy, palIdx, alpha);
      }
    }
  }

  roundedBox(x, y, w, h, fillIdx, borderIdx = 0, hiIdx = null, shadeIdx = null) {
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        const corner =
          (dx === 0 || dx === w - 1) && (dy === 0 || dy === h - 1);
        if (corner && w >= 5 && h >= 5) continue;
        const isEdge =
          dx === 0 ||
          dx === w - 1 ||
          dy === 0 ||
          dy === h - 1 ||
          (w >= 5 &&
            h >= 5 &&
            (dx === 1 || dx === w - 2) &&
            (dy === 1 || dy === h - 2) &&
            ((dx === 1 && dy === 1) ||
              (dx === w - 2 && dy === 1) ||
              (dx === 1 && dy === h - 2) ||
              (dx === w - 2 && dy === h - 2)));
        if (isEdge) {
          this.setIdx(x + dx, y + dy, borderIdx);
        } else if (hiIdx !== null && dy === 1) {
          this.setIdx(x + dx, y + dy, hiIdx);
        } else if (shadeIdx !== null && (dy === h - 2 || dx === w - 2)) {
          this.setIdx(x + dx, y + dy, shadeIdx);
        } else {
          this.setIdx(x + dx, y + dy, fillIdx);
        }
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

  circle(cx, cy, r, palIdx, outlineIdx = null) {
    const r2 = r * r;
    const inner2 = (r - 1) * (r - 1);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= r2) {
          if (outlineIdx !== null && d2 > inner2) {
            this.setIdx(cx + dx, cy + dy, outlineIdx);
          } else {
            this.setIdx(cx + dx, cy + dy, palIdx);
          }
        }
      }
    }
  }

  ellipse(cx, cy, rx, ry, fillIdx, outlineIdx = 0) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const n = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (n <= 1.0) {
          const edge =
            ((Math.abs(dx) + 1) * (Math.abs(dx) + 1)) / (rx * rx) +
              ((Math.abs(dy) + 1) * (Math.abs(dy) + 1)) / (ry * ry) >
            1.16;
          this.setIdx(cx + dx, cy + dy, edge && outlineIdx !== null ? outlineIdx : fillIdx);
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
    fs.writeFileSync(filename, PNG.sync.write(this.png));
  }
}

function loadAndQuantizeSourcePng(srcName, width = 480, height = 270, ditherStrength = 10) {
  const full = path.join(SRC_DIR, srcName);
  if (!fs.existsSync(full)) return null;
  const raw = PNG.sync.read(fs.readFileSync(full));
  const c = new PixelCanvas(width, height);
  for (let y = 0; y < height; y++) {
    const sy = Math.min(raw.height - 1, Math.floor((y / height) * raw.height));
    for (let x = 0; x < width; x++) {
      const sx = Math.min(raw.width - 1, Math.floor((x / width) * raw.width));
      const o = (sy * raw.width + sx) * 4;
      const bayer = (BAYER_4X4[y & 3][x & 3] / 15 - 0.5) * ditherStrength;
      const r = Math.max(0, Math.min(255, raw.data[o] + bayer));
      const g = Math.max(0, Math.min(255, raw.data[o + 1] + bayer));
      const b = Math.max(0, Math.min(255, raw.data[o + 2] + bayer));
      const [pr, pg, pb] = nearestPaletteColor(r, g, b);
      const doff = (y * width + x) * 4;
      c.png.data[doff] = pr;
      c.png.data[doff + 1] = pg;
      c.png.data[doff + 2] = pb;
      c.png.data[doff + 3] = 255;
    }
  }
  return c;
}

// ============================================================================
// 1. HERO SPRITESHEET (32x40, 30 frames covering all 9 required animations)
// Frames:
// 0-3: idle (4)
// 4-9: walk (6)
// 10-11: jump (2)
// 12-13: fall (2)
// 14-17: climb (4)
// 18-21: attack (4)
// 22-23: hurt (2)
// 24-26: defeated (3)
// 27-29: talk (3)
// ============================================================================
function drawSomchai(c, ox, oy, anim, subFrame) {
  if (anim === 'defeated') {
    // Funny exhausted salaryman collapse clutching resignation letter + spinning star
    const slump = subFrame === 0 ? 4 : 9;
    // Shadow
    c.ellipse(ox + 16, oy + 37, 10, 2, 1, null);
    // Kneeling trousers
    c.roundedBox(ox + 7, oy + 29 + Math.min(3, slump - 4), 17, 8, 2, 0, 3, 1);
    // Slumped shirt
    c.roundedBox(ox + 8, oy + 20 + Math.floor(slump / 2), 15, 10, 7, 0, 7, 6);
    c.rect(ox + 15, oy + 22 + Math.floor(slump / 2), 2, 6, 22);
    // Drooping head
    c.roundedBox(ox + 9, oy + 8 + Math.floor(slump / 2), 16, 14, 12, 0, 13, 11);
    c.roundedBox(ox + 8, oy + 6 + Math.floor(slump / 2), 18, 6, 0, 0, 2, 0);
    // Dizzy X eyes
    const ey = oy + 14 + Math.floor(slump / 2);
    c.setIdx(ox + 13, ey, 0);
    c.setIdx(ox + 15, ey + 1, 0);
    c.setIdx(ox + 15, ey, 0);
    c.setIdx(ox + 13, ey + 1, 0);
    c.setIdx(ox + 19, ey, 0);
    c.setIdx(ox + 21, ey + 1, 0);
    c.setIdx(ox + 21, ey, 0);
    c.setIdx(ox + 19, ey + 1, 0);
    // Resignation letter held safe in air!
    c.outlineRect(ox + 22, oy + 15, 7, 5, 19, 0, 7);
    c.setIdx(ox + 25, oy + 17, 22);
    // Spinning star overhead
    const starX = ox + 11 + ((subFrame * 5) % 11);
    c.setIdx(starX, oy + 4, 18);
    c.setIdx(starX - 1, oy + 5, 17);
    c.setIdx(starX + 1, oy + 5, 17);
    return;
  }

  if (anim === 'climb') {
    const reachL = subFrame % 2 === 0 ? -3 : 2;
    const reachR = subFrame % 2 === 0 ? 2 : -3;
    // Legs climbing
    c.roundedBox(ox + 10, oy + 30 + (reachR > 0 ? 2 : 0), 5, 8, 2, 0, 3, 1);
    c.roundedBox(ox + 17, oy + 30 + (reachL > 0 ? 2 : 0), 5, 8, 2, 0, 3, 1);
    // Back of office shirt + briefcase strap across back
    c.roundedBox(ox + 9, oy + 20, 14, 12, 7, 0, 7, 6);
    c.line(ox + 10, oy + 21, ox + 21, oy + 30, 51);
    c.roundedBox(ox + 12, oy + 23, 8, 6, 52, 0, 54, 51);
    // Arms reaching up ladder/cable
    c.roundedBox(ox + 6, oy + 15 + reachL, 4, 8, 12, 0, 13, 11);
    c.roundedBox(ox + 22, oy + 15 + reachR, 4, 8, 12, 0, 13, 11);
    // Back of head / hair
    c.roundedBox(ox + 7, oy + 5, 18, 16, 1, 0, 3, 0);
    c.rect(ox + 7, oy + 17, 18, 3, 12);
    return;
  }

  const walkCycle = [
    { l: -3, r: 3, bob: -1, arm: 2 },
    { l: -1, r: 1, bob: 0, arm: 1 },
    { l: 2, r: -2, bob: -1, arm: -2 },
    { l: 3, r: -3, bob: -1, arm: -3 },
    { l: 1, r: -1, bob: 0, arm: -1 },
    { l: -2, r: 2, bob: -1, arm: 2 }
  ];
  const w = anim === 'walk' ? walkCycle[subFrame % 6] : { l: 0, r: 0, bob: 0, arm: 0 };
  const bob =
    anim === 'idle'
      ? subFrame === 1 || subFrame === 2
        ? 1
        : 0
      : anim === 'walk'
        ? w.bob
        : anim === 'hurt'
          ? -1
          : 0;
  const leanX = anim === 'attack' ? (subFrame >= 1 && subFrame <= 2 ? 2 : -1) : anim === 'hurt' ? -2 : 0;

  // Ground drop shadow
  if (anim !== 'jump' && anim !== 'fall') {
    c.ellipse(ox + 16, oy + 38, 8, 1, 1, null);
  }

  // Trousers & dress shoes
  const legLY = anim === 'jump' ? oy + 30 : anim === 'fall' ? oy + 31 : oy + 31;
  const legRY = anim === 'jump' ? oy + 32 : anim === 'fall' ? oy + 30 : oy + 31;
  const legLX = ox + 10 + w.l + leanX;
  const legRX = ox + 17 + w.r + leanX;
  c.roundedBox(legLX, legLY, 5, 8, 2, 0, 3, 1);
  c.roundedBox(legRX, legRY, 5, 8, 2, 0, 3, 1);
  c.rect(legLX, legLY + 6, 6, 2, 0);
  c.rect(legRX, legRY + 6, 6, 2, 0);

  // Crisp white short-sleeve Bangkok salaryman shirt + belt + red power tie
  c.roundedBox(ox + 9 + leanX, oy + 20 + bob, 14, 12, 7, 0, 7, 6);
  c.rect(ox + 10 + leanX, oy + 30 + bob, 12, 2, 1); // leather belt
  c.setIdx(ox + 16 + leanX, oy + 30 + bob, 17); // gold belt buckle
  // Red tie (flutters on jump/fall/attack!)
  if (anim === 'fall' || anim === 'jump') {
    c.line(ox + 16 + leanX, oy + 22 + bob, ox + 12 + leanX, oy + 19 + bob, 22);
    c.line(ox + 16 + leanX, oy + 23 + bob, ox + 11 + leanX, oy + 20 + bob, 23);
  } else {
    c.rect(ox + 15 + leanX, oy + 22 + bob, 2, 7, 22);
    c.setIdx(ox + 15 + leanX, oy + 22 + bob, 23);
  }
  // Resignation letter with red seal peeking from shirt pocket
  c.rect(ox + 19 + leanX, oy + 24 + bob, 3, 3, 19);
  c.setIdx(ox + 20 + leanX, oy + 25 + bob, 22);

  // Expressive Late-SNES 16-bit big head with rounded jaw, ear, hair tufts & highlights
  const hx = ox + 7 + leanX;
  const hy = oy + 4 + bob;
  c.roundedBox(hx, hy + 2, 18, 16, 12, 0, 13, 11);
  // Left ear
  c.roundedBox(hx - 1, hy + 9, 3, 4, 12, 0, 13, 11);

  // Tousled spiky black-plum hair with glossy pixel highlight
  c.roundedBox(hx - 1, hy - 1, 20, 7, 1, 0, 3, 0);
  c.rect(hx + 1, hy + 4, 3, 4, 0); // sideburn
  c.rect(hx + 3, hy + 1, 6, 2, 3); // sheen highlight
  c.setIdx(hx + 17, hy - 2, 0); // unruly salaryman cowlick
  c.setIdx(hx + 18, hy - 1, 1);
  c.setIdx(hx + 14, hy - 2, 0);

  // Face expressions per state
  const blink = anim === 'idle' && subFrame === 3;
  if (anim === 'hurt') {
    // Wincing > < eyes + sweat drop
    c.line(hx + 5, hy + 8, hx + 7, hy + 9, 0);
    c.line(hx + 7, hy + 9, hx + 5, hy + 10, 0);
    c.line(hx + 14, hy + 8, hx + 12, hy + 9, 0);
    c.line(hx + 12, hy + 9, hx + 14, hy + 10, 0);
    c.rect(hx + 9, hy + 13, 4, 2, 21); // open shout mouth
    c.rect(hx + 2, hy + 6, 2, 3, 37); // sweat drop
  } else {
    if (blink) {
      c.rect(hx + 5, hy + 10, 3, 1, 0);
      c.rect(hx + 12, hy + 10, 3, 1, 0);
    } else {
      c.rect(hx + 5, hy + 8, 2, 3, 0);
      c.rect(hx + 13, hy + 8, 2, 3, 0);
      c.setIdx(hx + 5, hy + 8, 7);
      c.setIdx(hx + 13, hy + 8, 7);
    }
    // Signature tired salaryman eye bags + determined eyebrows
    c.rect(hx + 5, hy + 11, 2, 1, 10);
    c.rect(hx + 13, hy + 11, 2, 1, 10);
    c.rect(hx + 5, hy + 7, 3, 1, 0);
    c.rect(hx + 12, hy + 7, 3, 1, 0);

    if (anim === 'talk' && subFrame % 2 === 1) {
      c.rect(hx + 9, hy + 13, 3, 2, 21);
    } else if (anim === 'attack' && (subFrame === 1 || subFrame === 2)) {
      c.rect(hx + 9, hy + 13, 4, 2, 21); // battle cry!
    } else {
      c.rect(hx + 9, hy + 13, 3, 1, 9);
    }
  }

  // Arms & Briefcase
  const armY = oy + 21 + bob;
  if (anim === 'attack') {
    // Back arm
    c.roundedBox(ox + 5 + leanX, armY + 1, 4, 7, 12, 0, 13, 11);
    if (subFrame === 0) {
      // Wind-up behind shoulder
      c.roundedBox(ox + 3, armY - 3, 5, 7, 12, 0, 13, 11);
      c.roundedBox(ox + 1, armY - 8, 8, 6, 52, 0, 54, 51);
    } else if (subFrame === 1 || subFrame === 2) {
      // Forward smash!
      c.roundedBox(ox + 22 + leanX, armY - 1, 7, 4, 12, 0, 13, 11);
    } else {
      // Follow-through
      c.roundedBox(ox + 21 + leanX, armY + 2, 5, 6, 12, 0, 13, 11);
      c.roundedBox(ox + 22 + leanX, armY + 6, 8, 6, 52, 0, 54, 51);
    }
  } else if (anim === 'talk') {
    c.roundedBox(ox + 5, armY + 1, 4, 7, 12, 0, 13, 11);
    const lift = subFrame === 1 ? -3 : -1;
    c.roundedBox(ox + 22, armY + lift, 5, 7, 12, 0, 13, 11);
  } else {
    c.roundedBox(ox + 5 + leanX, armY + 1 - Math.floor(w.arm / 2), 4, 7, 12, 0, 13, 11);
    c.roundedBox(ox + 22 + leanX, armY + 1 + Math.floor(w.arm / 2), 4, 7, 12, 0, 13, 11);
    // Leather briefcase in hand
    const bY = armY + 6 + Math.floor(w.arm / 2);
    c.roundedBox(ox + 21 + leanX, bY, 8, 6, 52, 0, 54, 51);
    c.setIdx(ox + 25 + leanX, bY + 2, 17);
  }
}

function generateHeroSheet() {
  const sequence = [
    ['idle', 0], ['idle', 1], ['idle', 2], ['idle', 3],
    ['walk', 0], ['walk', 1], ['walk', 2], ['walk', 3], ['walk', 4], ['walk', 5],
    ['jump', 0], ['jump', 1],
    ['fall', 0], ['fall', 1],
    ['climb', 0], ['climb', 1], ['climb', 2], ['climb', 3],
    ['attack', 0], ['attack', 1], ['attack', 2], ['attack', 3],
    ['hurt', 0], ['hurt', 1],
    ['defeated', 0], ['defeated', 1], ['defeated', 2],
    ['talk', 0], ['talk', 1], ['talk', 2]
  ];
  const c = new PixelCanvas(32 * sequence.length, 40);
  sequence.forEach(([anim, sub], idx) => {
    drawSomchai(c, idx * 32, 0, anim, sub);
  });
  c.save(path.join(OUT_DIR, 'hero.png'));
}

// ============================================================================
// 2. ENEMIES & BOSSES SHEET (40x40 frames, 6 cols per row: idle0,idle1, move0,move1, attack, hurt)
// Row 0: Soi Dog (Stage 1)
// Row 1: Angry Footbridge Pigeon (Stage 1)
// Row 2: Loose Squirting Pavement Tile (Stage 1)
// Row 3: Motorbike Footpath Rider / Bag Snatcher (Stage 2)
// Row 4: Tuk-Tuk Scammer Uncle Turbo (Stage 3)
// Row 5: Runaway Flaming Wok (Stage 4)
// Row 6: Knock-off Gadget Hawker (Stage 4)
// Row 7: Hungry Yaowarat Ghost (Stage 4)
// Row 8: Lumpini Monitor Lizard (Stage 5)
// Row 9: Neon Hustler / Madam Neon (Stage 5)
// Row 10: Governor Thick Envelope (Stage 6 Boss)
// Row 11: Zombie Coworker / HR Drone (Stage 7)
// Row 12: The Director Final Boss (Stage 7)
// Row 13: Friendly Soi Dog Companion (with red scarf!)
// ============================================================================
function drawEnemyCell(c, row, col) {
  const ox = col * 40;
  const oy = row * 40;
  const isHurt = col === 5;
  const isAtk = col === 4;
  const step = col === 2 ? -2 : col === 3 ? 2 : 0;
  const bob = col === 1 || col === 3 ? 1 : 0;

  if (row === 0 || row === 13) {
    // Scruffy Bangkok Soi Dog (Row 13 = loyal companion wearing red Thai bandana)
    const fur = isHurt ? 7 : row === 13 ? 54 : 53;
    const furHi = row === 13 ? 55 : 54;
    const furLo = 51;
    const lunge = isAtk ? 3 : 0;
    c.ellipse(ox + 20, oy + 37, 11, 2, 1, null);
    // Legs
    c.roundedBox(ox + 11 + step, oy + 29, 4, 8, fur, 0, furHi, furLo);
    c.roundedBox(ox + 16 - step, oy + 30, 4, 7, furLo, 0);
    c.roundedBox(ox + 24 - step, oy + 29, 4, 8, fur, 0, furHi, furLo);
    c.roundedBox(ox + 28 + step, oy + 30, 4, 7, furLo, 0);
    // Torso & curled soi-dog tail
    c.roundedBox(ox + 11 + lunge, oy + 21 + bob, 19, 10, fur, 0, furHi, furLo);
    c.line(ox + 11 + lunge, oy + 22 + bob, ox + 7 + lunge, oy + 16 + bob, 0);
    c.line(ox + 12 + lunge, oy + 22 + bob, ox + 8 + lunge, oy + 16 + bob, furHi);
    if (row === 13) {
      // Friendly red bandana scarf!
      c.roundedBox(ox + 24, oy + 22 + bob, 6, 5, 23, 0, 24, 21);
    }
    // Head + snout + floppy ear
    c.roundedBox(ox + 23 + lunge, oy + 13 + bob, 12, 11, fur, 0, furHi, furLo);
    c.roundedBox(ox + 32 + lunge, oy + 17 + bob, 6, 6, 13, 0, 7, 11);
    c.setIdx(ox + 36 + lunge, oy + 18 + bob, 0); // wet nose
    c.roundedBox(ox + 24 + lunge, oy + 11 + bob, 4, 5, furLo, 0); // ear
    // Eye & bark mouth
    c.rect(ox + 29 + lunge, oy + 16 + bob, 2, 2, isHurt ? 22 : 0);
    if (isAtk) {
      c.rect(ox + 33 + lunge, oy + 21 + bob, 4, 2, 21);
      c.setIdx(ox + 34 + lunge, oy + 21 + bob, 7); // fang
    }
  } else if (row === 1) {
    // Angry Bangkok Footbridge Pigeon
    const wingY = col % 2 === 0 ? -4 : 2;
    const dive = isAtk ? 4 : 0;
    const bodyCol = isHurt ? 7 : 5;
    c.ellipse(ox + 20, oy + 36, 7, 1, 1, null);
    c.roundedBox(ox + 13 + dive, oy + 16 + bob + dive, 15, 12, bodyCol, 0, 6, 4);
    // Iridescent green/purple neck collar
    c.rect(ox + 22 + dive, oy + 17 + bob + dive, 4, 4, 29);
    c.rect(ox + 22 + dive, oy + 20 + bob + dive, 4, 2, 47);
    // Flapping wing
    c.roundedBox(ox + 14 + dive, oy + 13 + wingY + dive, 10, 8, 6, 0, 7, 4);
    // Head + sharp orange beak + furious red eye
    c.roundedBox(ox + 22 + dive, oy + 10 + bob + dive, 9, 9, 5, 0, 6, 3);
    c.roundedBox(ox + 30 + dive, oy + 13 + bob + dive, 6, 4, 60, 0, 18, 24);
    c.rect(ox + 26 + dive, oy + 12 + bob + dive, 2, 2, 23);
    c.line(ox + 25 + dive, oy + 11 + bob + dive, ox + 28 + dive, oy + 12 + bob + dive, 0);
  } else if (row === 2) {
    // Loose Pavement Tile (wobbles, pops open & squirts dirty khlong water!)
    const lift = isAtk ? -6 : col === 2 || col === 3 ? -1 : 0;
    // Murky puddle underneath
    c.roundedBox(ox + 6, oy + 33, 28, 6, 33, 0, 35, 32);
    if (isAtk) {
      // Squirting water geyser!
      c.rect(ox + 17, oy + 10, 6, 23, 35);
      c.rect(ox + 19, oy + 8, 2, 25, 37);
      c.circle(ox + 14, oy + 12, 2, 36);
      c.circle(ox + 26, oy + 14, 2, 36);
    }
    // Tilted cracked concrete slab with mischievous eyes peeking under!
    c.roundedBox(ox + 5, oy + 24 + lift, 30, 9, isHurt ? 7 : 5, 0, 6, 4);
    c.line(ox + 14, oy + 25 + lift, ox + 19, oy + 31 + lift, 2);
    c.line(ox + 19, oy + 29 + lift, ox + 25, oy + 26 + lift, 2);
    // Funny glowing eyes under the slab gap
    c.rect(ox + 14, oy + 32, 2, 2, 18);
    c.rect(ox + 24, oy + 32, 2, 2, 18);
  } else if (row === 3) {
    // Footpath Motorbike / Bag Snatcher Rider
    const rev = col % 2 === 1 ? -1 : 0;
    const wheelCol = 1;
    c.circle(ox + 11, oy + 33, 5, wheelCol, 0);
    c.circle(ox + 11, oy + 33, 2, 6, null);
    c.circle(ox + 29, oy + 33, 5, wheelCol, 0);
    c.circle(ox + 29, oy + 33, 2, 6, null);
    // Bike chassis
    c.roundedBox(ox + 11, oy + 24 + rev, 20, 8, isHurt ? 7 : 23, 0, 24, 21);
    // Rider in tinted helmet & jacket
    c.roundedBox(ox + 14, oy + 14 + rev, 11, 11, 2, 0, 3, 1);
    c.roundedBox(ox + 17, oy + 6 + rev, 11, 10, 46, 0, 48, 45);
    c.rect(ox + 22, oy + 9 + rev, 5, 4, 36); // visor
    if (isAtk) {
      // Grabbing arm lunging for Baht!
      c.roundedBox(ox + 26, oy + 16, 11, 4, 12, 0, 13, 11);
    }
  } else if (row === 4) {
    // Uncle Turbo (Tuk-Tuk Scammer Mini-Boss)
    const jacket = isHurt ? 7 : 35;
    c.roundedBox(ox + 13 + step, oy + 29, 5, 9, 2, 0);
    c.roundedBox(ox + 22 - step, oy + 29, 5, 9, 2, 0);
    c.roundedBox(ox + 11, oy + 19 + bob, 18, 12, jacket, 0, 36, 34);
    // Gold chain + flashy Hawaiian collar
    c.rect(ox + 17, oy + 20 + bob, 6, 4, 17);
    c.roundedBox(ox + 11, oy + 4 + bob, 18, 16, 12, 0, 13, 11);
    // Slick pompadour + aviator shades
    c.roundedBox(ox + 10, oy + 2 + bob, 20, 5, 0, 0, 2, 0);
    c.rect(ox + 14, oy + 10 + bob, 5, 3, 0);
    c.rect(ox + 22, oy + 10 + bob, 5, 3, 0);
    c.setIdx(ox + 15, oy + 10 + bob, 18);
    c.setIdx(ox + 23, oy + 10 + bob, 18);
    if (isAtk) {
      // Holding "CLOSED TODAY / GEM SHOP VIP" brochure!
      c.outlineRect(ox + 28, oy + 16, 9, 11, 18, 0, 19);
      c.rect(ox + 30, oy + 19, 5, 4, 56);
    }
  } else if (row === 5) {
    // Runaway Flaming Yaowarat Wok
    const hop = col === 2 || col === 4 ? -3 : 0;
    // Cooking flames underneath!
    c.roundedBox(ox + 11, oy + 29 + hop, 18, 8, 23, 0, 18, 22);
    c.rect(ox + 15, oy + 31 + hop, 10, 4, 18);
    // Iron wok bowl + handles + angry glowing chili eyes
    c.roundedBox(ox + 7, oy + 17 + hop, 26, 13, isHurt ? 7 : 2, 0, 4, 1);
    c.roundedBox(ox + 4, oy + 16 + hop, 5, 4, 0, 0, 3);
    c.roundedBox(ox + 31, oy + 16 + hop, 5, 4, 0, 0, 3);
    c.rect(ox + 14, oy + 21 + hop, 3, 3, 18);
    c.rect(ox + 23, oy + 21 + hop, 3, 3, 18);
  } else if (row === 6) {
    // Knock-off Gadget Seller
    c.roundedBox(ox + 13 + step, oy + 30, 5, 8, 2, 0);
    c.roundedBox(ox + 22 - step, oy + 30, 5, 8, 2, 0);
    // Trenchcoat flung open revealing fake powerbanks!
    c.roundedBox(ox + 9, oy + 18 + bob, 22, 13, isHurt ? 7 : 51, 0, 52, 50);
    if (isAtk) {
      c.rect(ox + 12, oy + 21, 3, 4, 36);
      c.rect(ox + 17, oy + 21, 3, 4, 57);
      c.rect(ox + 23, oy + 21, 3, 4, 18);
    }
    c.roundedBox(ox + 12, oy + 5 + bob, 16, 14, 12, 0, 13, 11);
    c.roundedBox(ox + 11, oy + 3 + bob, 18, 5, 22, 0, 23, 21); // cap
    c.rect(ox + 16, oy + 11 + bob, 2, 2, 0);
    c.rect(ox + 23, oy + 11 + bob, 2, 2, 0);
  } else if (row === 7) {
    // Hungry Yaowarat Ghost (floating jade spirit craving street food!)
    const floatY = col % 2 === 0 ? -2 : 2;
    c.roundedBox(ox + 11, oy + 9 + floatY, 18, 24, isHurt ? 7 : 58, 0, 59, 28);
    // Wispy ghost tail
    c.rect(ox + 13, oy + 32 + floatY, 4, 4, 58);
    c.rect(ox + 21, oy + 33 + floatY, 4, 4, 58);
    // Big hungry eyes & drooling mouth
    c.rect(ox + 15, oy + 15 + floatY, 3, 3, 0);
    c.rect(ox + 23, oy + 15 + floatY, 3, 3, 0);
    c.setIdx(ox + 15, oy + 15 + floatY, 19);
    c.setIdx(ox + 23, oy + 15 + floatY, 19);
    c.roundedBox(ox + 16, oy + 21 + floatY, 9, 6, 20, 0);
    if (isAtk) {
      c.rect(ox + 19, oy + 25 + floatY, 4, 4, 57); // long hungry tongue
    }
  } else if (row === 8) {
    // Giant Silom Park Monitor Lizard (ตัวเงินตัวทอง)
    const body = isHurt ? 7 : 27;
    c.roundedBox(ox + 4, oy + 26 + bob, 24, 9, body, 0, 29, 26);
    c.roundedBox(ox + 24, oy + 22 + bob, 13, 10, body, 0, 29, 26);
    c.rect(ox + 9 + step, oy + 33, 4, 5, 26);
    c.rect(ox + 22 - step, oy + 33, 4, 5, 26);
    c.rect(ox + 31, oy + 25 + bob, 2, 2, 18);
    if (isAtk) {
      // Forked pink tongue flick!
      c.line(ox + 36, oy + 28, ox + 39, oy + 27, 56);
      c.line(ox + 36, oy + 28, ox + 39, oy + 29, 56);
    }
  } else if (row === 9) {
    // Neon Hustler / Madam Neon (classy glamorous con artist in sequined evening blazer)
    const suit = isHurt ? 7 : 47;
    c.roundedBox(ox + 14 + step, oy + 29, 4, 9, 45, 0);
    c.roundedBox(ox + 22 - step, oy + 29, 4, 9, 45, 0);
    c.roundedBox(ox + 11, oy + 18 + bob, 18, 13, suit, 0, 48, 46);
    // Golden feather boa scarf (fully clothed, stylish retro jazz-club con artist!)
    c.roundedBox(ox + 9, oy + 17 + bob, 22, 5, 18, 0, 19, 17);
    c.roundedBox(ox + 12, oy + 4 + bob, 16, 14, 13, 0, 7, 12);
    c.roundedBox(ox + 10, oy + 2 + bob, 20, 7, 45, 0, 47, 0);
    c.rect(ox + 16, oy + 10 + bob, 2, 2, 0);
    c.rect(ox + 23, oy + 10 + bob, 2, 2, 0);
    if (isAtk) {
      // Blowing a neon bar-bill heart!
      c.circle(ox + 33, oy + 14, 4, 57, 0);
    }
  } else if (row === 10) {
    // Boss: Governor Thick Envelope (ผู้ว่าฯ ซองหนา)
    const suit = isHurt ? 7 : 62;
    c.roundedBox(ox + 11 + step, oy + 29, 7, 9, 1, 0);
    c.roundedBox(ox + 22 - step, oy + 29, 7, 9, 1, 0);
    // Pompous wide safari-suit belly stuffed with envelopes
    c.roundedBox(ox + 7, oy + 15 + bob, 26, 16, suit, 0, 54, 50);
    c.rect(ox + 19, oy + 17 + bob, 2, 12, 17); // gold buttons
    c.roundedBox(ox + 11, oy + 2 + bob, 18, 15, 12, 0, 13, 11);
    c.roundedBox(ox + 11, oy + 1 + bob, 18, 4, 5, 0, 6); // silver hair
    c.rect(ox + 15, oy + 8 + bob, 3, 2, 0);
    c.rect(ox + 23, oy + 8 + bob, 3, 2, 0);
    // Thick bulging white envelope in hand
    c.outlineRect(ox + (isAtk ? 29 : 26), oy + 18, 10, 7, 19, 0, 7);
    c.setIdx(ox + (isAtk ? 33 : 30), oy + 21, 17);
  } else if (row === 11) {
    // Zombie Coworker (pale caffeine-starved office worker carrying laptop/KPI binder)
    c.roundedBox(ox + 13 + step, oy + 29, 5, 9, 2, 0);
    c.roundedBox(ox + 22 - step, oy + 29, 5, 9, 2, 0);
    c.roundedBox(ox + 11, oy + 19 + bob, 18, 12, isHurt ? 7 : 43, 0, 7, 42);
    c.rect(ox + 19, oy + 21 + bob, 2, 7, 39); // navy tie
    // Pale exhausted greenish-grey zombie salaryman face
    c.roundedBox(ox + 11, oy + 5 + bob, 18, 15, 6, 0, 7, 5);
    c.roundedBox(ox + 10, oy + 3 + bob, 19, 5, 1, 0, 2);
    c.rect(ox + 15, oy + 11 + bob, 3, 3, 45);
    c.rect(ox + 23, oy + 11 + bob, 3, 3, 45);
    c.setIdx(ox + 16, oy + 12 + bob, 59);
    c.setIdx(ox + 24, oy + 12 + bob, 59);
    // Outstretched zombie arms
    c.roundedBox(ox + 26, oy + 20, 10, 4, 6, 0, 7);
  } else if (row === 12) {
    // Final Boss: The Director (executive power suit + glowing red-gold paperwork aura)
    const suit = isHurt ? 7 : 38;
    c.roundedBox(ox + 11 + step, oy + 29, 7, 9, 0, 0);
    c.roundedBox(ox + 22 - step, oy + 29, 7, 9, 0, 0);
    c.roundedBox(ox + 6, oy + 14 + bob, 28, 17, suit, 0, 40, 0);
    c.rect(ox + 19, oy + 16 + bob, 3, 12, 56); // power magenta-red tie
    // Floating paperwork wings when attacking!
    if (isAtk) {
      c.outlineRect(ox + 1, oy + 8, 7, 9, 7, 0);
      c.outlineRect(ox + 32, oy + 8, 7, 9, 7, 0);
    }
    c.roundedBox(ox + 11, oy + 2 + bob, 18, 14, 12, 0, 13, 11);
    c.roundedBox(ox + 10, oy + 0 + bob, 20, 5, 1, 0, 4);
    // Glowing glasses
    c.outlineRect(ox + 13, oy + 7 + bob, 6, 4, 37, 0);
    c.outlineRect(ox + 21, oy + 7 + bob, 6, 4, 37, 0);
  }
}

function generateEnemiesSheet() {
  const rows = 14;
  const cols = 6;
  const c = new PixelCanvas(cols * 40, rows * 40);
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      drawEnemyCell(c, r, col);
    }
  }
  c.save(path.join(OUT_DIR, 'enemies.png'));
}

// ============================================================================
// 3. NPCS, PROPS & ITEMS SHEET
// - npcs.png: 32x40 frames, 2 frames idle per NPC (12 NPC archetypes = 24 frames)
// - props.png: 32x40 interactive objects (Spirit House, Food Stall, Bus/BTS Exit, Stash Chest, Tuk-Tuk)
// - items.png: 16x16 icons (16 icons for weapons, foods, key items, Baht coins, ! and ? markers)
// ============================================================================
function generateNpcsSheet() {
  // 12 NPCs x 2 idle frames = 24 frames of 32x40
  const styles = [
    { shirt: 57, hair: 1, skin: 12, hat: null, apron: 7 },   // 0: Mum (floral pink shirt + white apron)
    { shirt: 7, hair: 5, skin: 12, hat: null, apron: null }, // 1: Neighbour Uncle (white singlet)
    { shirt: 24, hair: 1, skin: 12, hat: 17, apron: 54 },    // 2: Auntie Moo Ping Vendor (straw hat)
    { shirt: 60, hair: 0, skin: 11, hat: null, apron: null },// 3: Win Motorbike Uncle (bright orange vest!)
    { shirt: 36, hair: 17, skin: 13, hat: 23, apron: null }, // 4: Lost Foreign Tourist (blonde + red cap)
    { shirt: 18, hair: 1, skin: 12, hat: null, apron: null },// 5: Tour Guide / Student
    { shirt: 7, hair: 0, skin: 12, hat: 7, apron: 22 },      // 6: Yaowarat Noodle Master Chef
    { shirt: 29, hair: 1, skin: 12, hat: null, apron: null },// 7: Park Jogger / Herbalist Auntie
    { shirt: 48, hair: 0, skin: 13, hat: null, apron: null },// 8: Silom Saxophone / Club Bartender
    { shirt: 18, hair: 1, skin: 11, hat: 17, apron: null },  // 9: Khlong Toei Flood Volunteer / Engineer
    { shirt: 42, hair: 1, skin: 12, hat: null, apron: null },// 10: Exhausted Senior Dev / Intern
    { shirt: 40, hair: 0, skin: 13, hat: null, apron: null } // 11: Lobby Receptionist
  ];
  const c = new PixelCanvas(32 * styles.length * 2, 40);
  styles.forEach((st, idx) => {
    for (let f = 0; f < 2; f++) {
      const ox = (idx * 2 + f) * 32;
      const oy = 0;
      const bob = f === 1 ? 1 : 0;
      c.ellipse(ox + 16, oy + 38, 8, 1, 1, null);
      c.roundedBox(ox + 10, oy + 31, 5, 8, 2, 0);
      c.roundedBox(ox + 17, oy + 31, 5, 8, 2, 0);
      c.roundedBox(ox + 8, oy + 20 + bob, 16, 12, st.shirt, 0, 7, 1);
      if (st.apron !== null) {
        c.roundedBox(ox + 10, oy + 23 + bob, 12, 9, st.apron, 0);
      }
      if (idx === 3) {
        // Win motorbike number badge on orange vest
        c.rect(ox + 13, oy + 23 + bob, 6, 5, 7);
        c.setIdx(ox + 15, oy + 25 + bob, 0);
      }
      c.roundedBox(ox + 5, oy + 21 + bob, 4, 7, st.skin, 0);
      c.roundedBox(ox + 23, oy + 21 + bob, 4, 7, st.skin, 0);
      c.roundedBox(ox + 7, oy + 5 + bob, 18, 16, st.skin, 0, 13, 11);
      c.roundedBox(ox + 6, oy + 3 + bob, 20, 6, st.hair, 0);
      if (st.hat !== null) {
        c.roundedBox(ox + 4, oy + 1 + bob, 24, 5, st.hat, 0, 19);
      }
      c.rect(ox + 12, oy + 12 + bob, 2, 3, 0);
      c.rect(ox + 19, oy + 12 + bob, 2, 3, 0);
      c.setIdx(ox + 12, oy + 12 + bob, 7);
      c.setIdx(ox + 19, oy + 12 + bob, 7);
      c.rect(ox + 14, oy + 17 + bob, 4, 1, 22);
    }
  });
  c.save(path.join(OUT_DIR, 'npcs.png'));
}

function generatePropsSheet() {
  // 8 frames of 48x48:
  // 0-1: Golden Spirit House checkpoint (unlit / lit glowing garlands)
  // 2: Street Shop Cart (Moo Ping & Thai Tea cart with red umbrella)
  // 3: Stage Exit Signpost (Bangkok Bus / BTS Station entrance)
  // 4-5: Hidden Stash Chest (closed / opened)
  // 6-7: Playable Escape Tuk-Tuk (2 frames engine rumble!)
  const c = new PixelCanvas(48 * 8, 48);

  // 0 & 1: Spirit House (ศาลพระภูมิ)
  for (let f = 0; f < 2; f++) {
    const ox = f * 48;
    const glow = f === 1 ? 18 : 16;
    // Pedestal pillar
    c.roundedBox(ox + 16, 40, 16, 8, 6, 0, 7, 5);
    c.roundedBox(ox + 20, 26, 8, 15, 6, 0, 7, 5);
    c.roundedBox(ox + 11, 23, 26, 5, 17, 0, 18, 15);
    // Ornate Thai shrine house + tiered golden roof
    c.roundedBox(ox + 13, 12, 22, 12, 22, 0, 23, 21);
    c.rect(ox + 21, 15, 6, 8, glow); // inner sanctuary glow
    // Roof tiers & chofa finials
    c.line(ox + 9, 13, ox + 24, 3, 0);
    c.line(ox + 39, 13, ox + 24, 3, 0);
    for (let ry = 0; ry < 9; ry++) {
      c.rect(ox + 24 - ry * 1.5, 4 + ry, ry * 3 + 1, 1, ry % 2 === 0 ? 18 : 17);
    }
    // Marigold garland hanging
    c.circle(ox + 16, 25, 2, 60, 0);
    c.circle(ox + 32, 25, 2, 60, 0);
    if (f === 1) {
      c.circle(ox + 24, 2, 2, 19, null);
    }
  }

  // 2: Bangkok Street Shop Cart
  {
    const ox = 2 * 48;
    // Big striped market umbrella
    c.roundedBox(ox + 4, 4, 40, 10, 23, 0, 24, 22);
    for (let sx = 8; sx < 40; sx += 8) {
      c.rect(ox + sx, 5, 4, 8, 19);
    }
    c.rect(ox + 23, 14, 2, 14, 5);
    // Wooden vendor cart + glass display + glowing charcoal grill + wheel
    c.roundedBox(ox + 6, 26, 36, 15, 53, 0, 55, 51);
    c.outlineRect(ox + 9, 19, 14, 8, 37, 0, 7);
    c.roundedBox(ox + 27, 22, 12, 5, 2, 0, 23); // grill embers
    c.circle(ox + 14, 42, 5, 1, 0);
    c.circle(ox + 34, 42, 5, 1, 0);
  }

  // 3: Stage Exit Signpost (BTS / Bus Stop Green-Gold Sign)
  {
    const ox = 3 * 48;
    c.roundedBox(ox + 21, 16, 6, 32, 5, 0, 6, 4);
    c.roundedBox(ox + 8, 5, 32, 16, 29, 0, 30, 27);
    // Right arrow icon
    c.rect(ox + 15, 11, 14, 4, 19);
    c.line(ox + 26, 8, ox + 32, 13, 19);
    c.line(ox + 26, 18, ox + 32, 13, 19);
  }

  // 4 & 5: Hidden Rooftop Stash Crate/Chest
  for (let f = 0; f < 2; f++) {
    const ox = (4 + f) * 48;
    const lidY = f === 1 ? 14 : 22;
    c.roundedBox(ox + 10, 27, 28, 16, 52, 0, 54, 51);
    c.roundedBox(ox + 9, lidY, 30, 8, 17, 0, 18, 15);
    c.rect(ox + 22, 26, 4, 5, 18);
  }

  // 6 & 7: Classic Blue-Gold Bangkok Tuk-Tuk!
  for (let f = 0; f < 2; f++) {
    const ox = (6 + f) * 48;
    const ry = f === 1 ? -1 : 0;
    c.roundedBox(ox + 6, 10 + ry, 34, 6, 18, 0, 19, 17); // yellow canvas roof
    c.rect(ox + 9, 16 + ry, 2, 12, 6);
    c.rect(ox + 35, 16 + ry, 2, 12, 6);
    c.roundedBox(ox + 5, 25 + ry, 38, 14, 40, 0, 42, 39); // iconic royal-blue body
    c.rect(ox + 34, 18 + ry, 6, 8, 37); // windshield
    c.circle(ox + 42, 30 + ry, 3, 19, 0); // single front headlight
    c.circle(ox + 12, 41, 5, 1, 0);
    c.circle(ox + 37, 41, 5, 1, 0);
  }

  c.save(path.join(OUT_DIR, 'props.png'));
}

function generateItemsAndVfx() {
  // 16 icons of 16x16
  // 0 briefcase, 1 umbrella, 2 chair_leg, 3 giant_stapler,
  // 4 moo_ping, 5 thai_tea, 6 boat_noodles, 7 herbal_inhaler,
  // 8 resignation_letter, 9 lottery_ticket, 10 win_vest, 11 tourist_flag,
  // 12 audit_ledger, 13 vip_keycard, 14 baht_coin, 15 quest_markers (! / ?)
  const c = new PixelCanvas(16 * 17, 16);

  // 0: Briefcase
  c.roundedBox(2, 4, 12, 10, 52, 0, 54, 51);
  c.rect(6, 2, 4, 2, 0);
  c.setIdx(8, 8, 18);

  // 1: Umbrella
  c.line(16 + 3, 13, 16 + 13, 3, 23);
  c.roundedBox(16 + 6, 2, 8, 7, 35, 0, 36);
  c.rect(16 + 2, 12, 3, 3, 17);

  // 2: Office Chair Leg (with caster wheel!)
  c.line(32 + 3, 13, 32 + 12, 4, 6);
  c.line(32 + 4, 13, 32 + 13, 4, 5);
  c.circle(32 + 12, 4, 3, 1, 0);

  // 3: Giant Red Stapler
  c.roundedBox(48 + 2, 4, 12, 5, 23, 0, 24, 22);
  c.roundedBox(48 + 2, 10, 12, 4, 4, 0, 6);
  c.rect(48 + 4, 9, 8, 2, 7);

  // 4: Moo Ping Skewer
  c.line(64 + 3, 13, 64 + 13, 3, 18);
  c.roundedBox(64 + 5, 3, 8, 8, 52, 0, 54, 50);

  // 5: Iced Thai Tea Cup
  c.roundedBox(80 + 4, 5, 8, 10, 60, 0, 25, 53);
  c.rect(80 + 3, 4, 10, 2, 7);
  c.line(80 + 9, 1, 80 + 8, 5, 29); // green straw

  // 6: Boat Noodles Bowl
  c.roundedBox(96 + 2, 7, 12, 7, 35, 0, 7, 33);
  c.rect(96 + 4, 5, 8, 3, 52);
  c.line(96 + 9, 2, 96 + 13, 6, 18); // chopsticks

  // 7: Green Herbal Inhaler (ยาดม)
  c.roundedBox(112 + 5, 2, 6, 12, 29, 0, 30, 27);
  c.rect(112 + 5, 7, 6, 3, 7);

  // 8: Resignation Letter
  c.outlineRect(128 + 2, 3, 12, 10, 19, 0, 7);
  c.setIdx(128 + 8, 8, 22);

  // 9: Mum's Lottery Ticket
  c.outlineRect(144 + 1, 4, 14, 8, 37, 0, 7);
  c.rect(144 + 3, 6, 10, 2, 23);

  // 10: Win Orange Vest
  c.roundedBox(160 + 3, 2, 10, 12, 60, 0, 25, 24);
  c.rect(160 + 6, 6, 4, 4, 7);

  // 11: Tourist Group Flag
  c.rect(176 + 3, 2, 2, 13, 6);
  c.roundedBox(176 + 5, 2, 9, 7, 18, 0, 19);

  // 12: Secret Audit Ledger
  c.roundedBox(192 + 3, 2, 10, 12, 46, 0, 48);
  c.rect(192 + 6, 5, 4, 5, 18);

  // 13: VIP Executive Keycard
  c.roundedBox(208 + 2, 4, 12, 9, 18, 0, 19, 16);
  c.rect(208 + 4, 7, 8, 2, 0);

  // 14: Golden Baht Coin
  c.circle(224 + 8, 8, 6, 17, 0);
  c.circle(224 + 8, 8, 4, 18, null);
  c.rect(224 + 7, 5, 2, 6, 15);

  // 15: '!' Quest Available Marker
  c.roundedBox(240 + 4, 1, 8, 14, 18, 0, 19, 16);
  c.rect(240 + 7, 3, 2, 6, 0);
  c.rect(240 + 7, 11, 2, 2, 0);

  // 16: '?' Quest Turn-in Marker
  c.roundedBox(256 + 4, 1, 8, 14, 36, 0, 37, 35);
  c.rect(256 + 6, 3, 4, 2, 0);
  c.rect(256 + 8, 5, 2, 3, 0);
  c.rect(256 + 7, 7, 2, 2, 0);
  c.rect(256 + 7, 11, 2, 2, 0);

  c.save(path.join(OUT_DIR, 'items.png'));

  // Projectiles & Combat VFX sheet (24x24 x 6 frames):
  // 0: Melee slash arc, 1: Spin whirlwind, 2: Passive-Aggressive Email, 3: Dirty Water Glob,
  // 4: Neon Charm Heart, 5: Thick Bribe Envelope / Red Tape
  const vfx = new PixelCanvas(24 * 6, 24);
  // 0: Golden-white slash crescent
  for (let y = 3; y < 21; y++) {
    const x = Math.round(16 - Math.pow((y - 12) / 3.2, 2));
    vfx.rect(x, y, 5, 2, 19);
    vfx.setIdx(x + 5, y, 18);
  }
  // 1: Briefcase Spin whirlwind ring
  vfx.ellipse(24 + 12, 12, 10, 5, 37, 35);
  vfx.ellipse(24 + 12, 12, 7, 3, 19, null);
  // 2: Flying Email Envelope ("CC: ALL")
  vfx.outlineRect(48 + 3, 6, 18, 12, 7, 0, 37);
  vfx.line(48 + 4, 7, 48 + 12, 13, 35);
  vfx.line(48 + 20, 7, 48 + 12, 13, 35);
  vfx.setIdx(48 + 12, 12, 23);
  // 3: Dirty Khlong Water Glob
  vfx.circle(72 + 12, 12, 6, 35, 0);
  vfx.circle(72 + 10, 10, 2, 37, null);
  // 4: Neon Charm Heart
  vfx.circle(96 + 9, 10, 4, 57, 0);
  vfx.circle(96 + 15, 10, 4, 57, 0);
  vfx.roundedBox(96 + 8, 11, 8, 7, 57, 0);
  // 5: Corrupt Thick Envelope Projectile
  vfx.outlineRect(120 + 3, 6, 18, 12, 19, 0, 18);
  vfx.rect(120 + 10, 10, 4, 4, 23);

  vfx.save(path.join(OUT_DIR, 'vfx.png'));
}

// ============================================================================
// 4. DIALOGUE PORTRAITS SHEET (48x48 x 12 characters)
// 0 Somchai, 1 Mum, 2 Neighbour, 3 Auntie Shop, 4 Win Uncle,
// 5 Tourist, 6 Uncle Turbo, 7 Yaowarat Chef, 8 Madam Neon,
// 9 Governor Thick Envelope, 10 The Director, 11 Soi Dog / Event Alert
// ============================================================================
function generatePortraitsSheet() {
  const configs = [
    { bg: 40, skin: 12, hair: 1, shirt: 7, tie: 22, hat: null, glasses: false },
    { bg: 24, skin: 12, hair: 1, shirt: 57, tie: null, hat: null, glasses: false },
    { bg: 28, skin: 12, hair: 5, shirt: 7, tie: null, hat: null, glasses: false },
    { bg: 53, skin: 12, hair: 1, shirt: 24, tie: null, hat: 17, glasses: false },
    { bg: 60, skin: 11, hair: 0, shirt: 60, tie: null, hat: null, glasses: true },
    { bg: 35, skin: 13, hair: 17, shirt: 36, tie: null, hat: 23, glasses: false },
    { bg: 46, skin: 12, hair: 0, shirt: 35, tie: 18, hat: null, glasses: true },
    { bg: 22, skin: 12, hair: 0, shirt: 7, tie: 22, hat: 7, glasses: false },
    { bg: 45, skin: 13, hair: 47, shirt: 48, tie: 18, hat: null, glasses: false },
    { bg: 33, skin: 12, hair: 5, shirt: 62, tie: 17, hat: null, glasses: false },
    { bg: 38, skin: 12, hair: 1, shirt: 38, tie: 56, hat: null, glasses: true },
    { bg: 29, skin: 54, hair: 52, shirt: 23, tie: null, hat: null, glasses: false }
  ];
  const c = new PixelCanvas(48 * configs.length, 48);
  configs.forEach((cfg, idx) => {
    const ox = idx * 48;
    c.roundedBox(ox + 1, 1, 46, 46, cfg.bg, 0, 7, 1);
    // Shoulders
    c.roundedBox(ox + 8, 33, 32, 13, cfg.shirt, 0, 7);
    if (cfg.tie !== null) {
      c.rect(ox + 22, 35, 4, 10, cfg.tie);
    }
    // Face
    c.roundedBox(ox + 11, 10, 26, 25, cfg.skin, 0, 13, 11);
    // Hair
    c.roundedBox(ox + 9, 6, 30, 9, cfg.hair, 0, 3);
    if (cfg.hat !== null) {
      c.roundedBox(ox + 6, 4, 36, 7, cfg.hat, 0, 19);
    }
    if (cfg.glasses) {
      c.outlineRect(ox + 15, 19, 8, 5, 37, 0);
      c.outlineRect(ox + 25, 19, 8, 5, 37, 0);
      c.rect(ox + 23, 21, 2, 1, 0);
    } else {
      c.rect(ox + 17, 20, 3, 4, 0);
      c.rect(ox + 28, 20, 3, 4, 0);
      c.setIdx(ox + 17, 20, 7);
      c.setIdx(ox + 28, 20, 7);
    }
    if (idx === 0) {
      // Somchai eye bags
      c.rect(ox + 17, 25, 3, 1, 10);
      c.rect(ox + 28, 25, 3, 1, 10);
    }
    c.rect(ox + 21, 29, 6, 2, 9);
  });
  c.save(path.join(OUT_DIR, 'portraits.png'));
}

// ============================================================================
// 5. MASTER 16x16 TILESET (20 tiles across Bangkok districts)
// 0: empty
// 1: Sidewalk concrete top slab
// 2: Sub-street asphalt / deep soil
// 3: Striped red/cream shophouse awning (thin)
// 4: Green/gold market tarp awning (thin)
// 5: Concrete BTS / overpass pillar
// 6: Wooden market crate
// 7: Steel pedestrian footbridge deck (thin)
// 8: Bamboo / steel ladder (climbable)
// 9: Tangled vertical power-cable drop (climbable)
// 10: Shophouse terracotta roof ridge (thin)
// 11: Old Town golden-trim balcony (thin)
// 12: Yaowarat glowing neon sign beam (thin)
// 13: Silom park grass bank top
// 14: Silom neon club marquee platform (thin)
// 15: Khlong Toei floating wooden pallet / barrel raft (thin)
// 16: Unfinished orange construction girder (thin)
// 17: Sukhumvit polished corporate marble floor
// 18: Office cubicle partition desk (thin)
// 19: Monsoon teal floodwater surface
// ============================================================================
function generateMasterTileset() {
  const count = 20;
  const c = new PixelCanvas(16 * count, 16);

  // 1: Sidewalk concrete slab
  c.outlineRect(16, 0, 16, 16, 5, 0, 6);
  c.rect(17, 3, 14, 2, 6);
  c.rect(17, 12, 14, 3, 4);
  c.line(24, 1, 24, 14, 3);

  // 2: Sub-street asphalt
  c.rect(32, 0, 16, 16, 2);
  c.rect(32, 0, 16, 2, 3);
  c.setIdx(36, 6, 4);
  c.setIdx(43, 11, 1);

  // 3: Red/cream striped shop awning
  for (let x = 0; x < 16; x++) {
    const s = Math.floor(x / 4) % 2 === 0 ? 23 : 19;
    const sh = Math.floor(x / 4) % 2 === 0 ? 21 : 17;
    c.rect(48 + x, 0, 1, 6, s);
    c.rect(48 + x, 6, 1, 3, sh);
    c.setIdx(48 + x, 0, 0);
    c.setIdx(48 + x, 9, 0);
  }

  // 4: Green market tarp awning
  for (let x = 0; x < 16; x++) {
    const s = Math.floor(x / 4) % 2 === 0 ? 29 : 30;
    c.rect(64 + x, 0, 1, 7, s);
    c.setIdx(64 + x, 0, 0);
    c.setIdx(64 + x, 7, 27);
    c.setIdx(64 + x, 8, 0);
  }

  // 5: Concrete BTS pillar
  c.outlineRect(80, 0, 16, 16, 4, 0, 5);
  c.rect(82, 2, 3, 12, 5);
  c.rect(91, 2, 3, 12, 3);

  // 6: Wooden crate
  c.outlineRect(96, 0, 16, 16, 53, 0, 55);
  c.line(97, 5, 110, 5, 51);
  c.line(97, 10, 110, 10, 51);
  c.line(98, 2, 109, 13, 52);

  // 7: Steel pedestrian footbridge (with safety rail)
  c.outlineRect(112, 0, 16, 8, 63, 0, 7);
  c.rect(113, 5, 14, 2, 4);
  c.setIdx(115, 2, 2);
  c.setIdx(120, 2, 2);
  c.setIdx(125, 2, 2);

  // 8: Ladder
  c.rect(128 + 3, 0, 2, 16, 53);
  c.rect(128 + 11, 0, 2, 16, 53);
  c.setIdx(128 + 2, 0, 0);
  c.setIdx(128 + 13, 0, 0);
  for (let ry = 2; ry < 16; ry += 4) {
    c.outlineRect(128 + 3, ry, 10, 3, 55, 0);
  }

  // 9: Tangled Bangkok vertical power-cable bundle (climbable rope)
  for (let y = 0; y < 16; y++) {
    const ox = Math.round(Math.sin(y * 0.7) * 1.5);
    c.rect(144 + 6 + ox, y, 4, 1, 0);
    c.setIdx(144 + 7 + ox, y, 3);
    if (y % 5 === 0) {
      c.rect(144 + 5, y, 6, 2, 18); // yellow cable tie
    }
  }

  // 10: Shophouse terracotta roof tiles
  c.outlineRect(160, 0, 16, 8, 61, 0, 24);
  for (let x = 2; x < 15; x += 4) {
    c.line(160 + x, 1, 160 + x, 6, 21);
  }

  // 11: Old Town Sino-Portuguese mint/gold balcony
  c.outlineRect(176, 0, 16, 8, 18, 0, 19);
  c.rect(177, 3, 14, 4, 58);

  // 12: Yaowarat neon sign girder
  c.outlineRect(192, 0, 16, 8, 46, 0, 57);
  c.rect(194, 2, 12, 3, 37);

  // 13: Silom park grass bank
  c.outlineRect(208, 0, 16, 16, 52, 0, 30);
  c.rect(209, 1, 14, 4, 29);
  c.rect(209, 5, 14, 2, 28);

  // 14: Silom neon marquee platform
  c.outlineRect(224, 0, 16, 8, 45, 0, 49);
  for (let x = 2; x < 15; x += 4) {
    c.setIdx(224 + x, 3, 37);
  }

  // 15: Khlong Toei floating pallet raft
  c.outlineRect(240, 0, 16, 8, 54, 0, 55);
  c.rect(242, 5, 4, 3, 35);
  c.rect(250, 5, 4, 3, 35);

  // 16: Orange unfinished construction steel I-beam
  c.outlineRect(256, 0, 16, 8, 60, 0, 25);
  c.rect(257, 3, 14, 2, 61);

  // 17: Sukhumvit corporate marble tile
  c.outlineRect(272, 0, 16, 16, 63, 0, 7);
  c.line(274, 4, 285, 12, 6);

  // 18: Office cubicle desk platform
  c.outlineRect(288, 0, 16, 8, 42, 0, 43);
  c.rect(289, 4, 14, 3, 4);

  // 19: Monsoon floodwater tile
  c.rect(304, 0, 16, 16, 34);
  c.rect(304, 0, 16, 3, 36);
  c.rect(306, 1, 5, 1, 37);
  c.rect(313, 6, 4, 1, 35);

  c.save(path.join(OUT_DIR, 'tileset.png'));
}

// ============================================================================
// 6. PARALLAX BACKGROUNDS FOR ALL STAGES (4 layers each: 0 sky/base, 1 far, 2 mid, 3 near)
// Uses 64-colour Bayer-quantized art where available + transparent scrolling pixel layers!
// ============================================================================
function drawStageParallax(stageNum, cfg) {
  // Layer 0: Base sky / quantized scenic panorama
  let l0 = cfg.srcPng ? loadAndQuantizeSourcePng(cfg.srcPng, 480, 270, 9) : null;
  if (!l0) {
    l0 = new PixelCanvas(480, 270);
    for (let y = 0; y < 270; y++) {
      const idx =
        y < 60
          ? cfg.skyBands[0]
          : y < 125
            ? cfg.skyBands[1]
            : y < 190
              ? cfg.skyBands[2]
              : cfg.skyBands[3];
      l0.rect(0, y, 480, 1, idx);
    }
    // Sun or Moon
    l0.circle(384, 54, 20, cfg.celestial[0], null);
    l0.circle(384, 54, 14, cfg.celestial[1], null);
    // Pixel cloud bank with 2-tone shading
    const clouds = [
      [44, 48, 64],
      [172, 34, 78],
      [298, 66, 56],
      [410, 42, 52]
    ];
    for (const [cx, cy, cw] of clouds) {
      l0.roundedBox(cx, cy, cw, 12, cfg.cloud[0], cfg.cloud[1], cfg.cloud[0], cfg.cloud[1]);
      l0.roundedBox(cx + 10, cy - 7, cw - 22, 10, cfg.cloud[0], cfg.cloud[1]);
    }
  }
  l0.save(path.join(OUT_DIR, `bg_s${stageNum}_0.png`));

  // Layer 1: Far Bangkok skyline / Wat spires / cranes (transparent scrolling!)
  const l1 = new PixelCanvas(480, 270);
  // If Layer 0 is a full detailed scenic illustration, keep Layer 1 subtle sky clouds/birds/cranes so we don't occlude it,
  // while still providing genuine multi-plane parallax motion!
  if (cfg.srcPng) {
    // Delicate distant pixel birds gliding across the sky
    for (let bx = 54; bx < 450; bx += 130) {
      const by = 28 + (bx % 19);
      l1.setIdx(bx - 2, by - 1, 1);
      l1.setIdx(bx - 1, by, 1);
      l1.setIdx(bx, by + 1, 0);
      l1.setIdx(bx + 1, by, 1);
      l1.setIdx(bx + 2, by - 1, 1);
    }
  } else {
    const towers = [
      [10, 104, 44],
      [62, 86, 38],
      [112, 118, 52],
      [174, 78, 46],
      [230, 108, 40],
      [280, 92, 52],
      [342, 114, 44],
      [398, 82, 62]
    ];
    for (const [tx, ty, tw] of towers) {
      l1.roundedBox(tx, ty, tw, 250 - ty, cfg.farCol[0], 0, cfg.farCol[1], cfg.farCol[2]);
      for (let wy = ty + 8; wy < 226; wy += 11) {
        for (let wx = tx + 6; wx < tx + tw - 8; wx += 9) {
          if ((wx + wy) % 3 !== 0) {
            l1.rect(wx, wy, 4, 5, cfg.winCol);
          }
        }
      }
    }
  }
  l1.save(path.join(OUT_DIR, `bg_s${stageNum}_1.png`));

  // Layer 2: Midground district landmarks (BTS viaduct / shophouses / lanterns)
  const l2 = new PixelCanvas(480, 270);
  if (!cfg.srcPng) {
    if (cfg.hasViaduct) {
      l2.roundedBox(0, 146, 480, 14, 5, 0, 6, 4);
      for (let px = 36; px < 480; px += 120) {
        l2.roundedBox(px, 160, 18, 95, 4, 0, 5, 3);
      }
    }
    const buildings = [
      [8, 152, 82, cfg.midCols[0]],
      [98, 142, 88, cfg.midCols[1]],
      [194, 156, 78, cfg.midCols[2]],
      [280, 138, 92, cfg.midCols[0]],
      [380, 148, 92, cfg.midCols[1]]
    ];
    for (const [bx, by, bw, bcol] of buildings) {
      l2.roundedBox(bx, by, bw, 252 - by, bcol, 0, 7, 2);
      // Shaded pitched shophouse roof
      l2.roundedBox(bx - 2, by - 7, bw + 4, 9, cfg.roofCol, 0, 24);
      for (let wx = bx + 10; wx < bx + bw - 18; wx += 22) {
        l2.outlineRect(wx, by + 14, 14, 20, cfg.shutterCol, 0, 7);
      }
    }
  } else if (stageNum === 1) {
    // Festive market pennant flags gently scrolling in mid-air
    for (let x = 0; x < 480; x += 120) {
      for (let dx = 0; dx < 120; dx += 12) {
        const sag = Math.round(Math.sin((dx / 120) * Math.PI) * 8);
        l2.line(x + dx, 68 + sag, x + dx + 12, 68 + sag, 0);
        l2.rect(x + dx + 3, 69 + sag, 5, 6, (dx / 12) % 2 === 0 ? 23 : 18);
      }
    }
  }
  l2.save(path.join(OUT_DIR, `bg_s${stageNum}_2.png`));

  // Layer 3: Near-plane scrolling utility poles & overhead cables (or sleek atrium pillars in Stage 7!)
  const l3 = new PixelCanvas(480, 270);
  if (stageNum === 7) {
    for (let px = 96; px < 480; px += 160) {
      l3.roundedBox(px, 0, 8, 270, 39, 0, 42, 38);
      // Hanging fluorescent office ceiling fixture
      l3.rect(px + 36, 0, 1, 18, 4);
      l3.rect(px + 68, 0, 1, 18, 4);
      l3.roundedBox(px + 28, 18, 48, 5, 37, 0, 7);
    }
  } else {
    for (let px = 72; px < 480; px += 160) {
      l3.roundedBox(px, 84, 6, 186, 2, 0, 4, 1);
      l3.rect(px - 7, 96, 20, 3, 0);
      l3.rect(px - 5, 106, 16, 2, 0);
    }
    for (let x = 0; x < 480; x++) {
      const localX = ((x % 160) + 160) % 160;
      const sag = Math.round(Math.sin((localX / 160) * Math.PI) * 11);
      l3.setIdx(x, 97 + sag, 0);
      l3.setIdx(x, 102 + Math.round(sag * 1.25), 0);
    }
  }
  if (cfg.neonSigns && !cfg.srcPng) {
    const signs = [
      [24, 92, 26, 52, 56, 19],
      [186, 86, 28, 58, 36, 7],
      [348, 94, 26, 50, 48, 18]
    ];
    for (const [sx, sy, sw, sh, border, glow] of signs) {
      l3.roundedBox(sx, sy, sw, sh, 44, border, glow, 45);
      l3.rect(sx + 6, sy + 10, sw - 12, 4, glow);
      l3.rect(sx + 6, sy + 20, sw - 12, 4, border);
      l3.rect(sx + 8, sy + 30, sw - 16, 8, glow);
    }
  }
  l3.save(path.join(OUT_DIR, `bg_s${stageNum}_3.png`));
}

function generateAllBackgrounds() {
  drawStageParallax(1, {
    srcPng: 'stage1_base.png',
    skyBands: [36, 37, 19, 18],
    celestial: [19, 7],
    cloud: [7, 6],
    farCol: [42, 43, 40],
    winCol: 19,
    midCols: [13, 55, 30],
    roofCol: 61,
    shutterCol: 34,
    hasViaduct: false,
    neonSigns: false
  });
  drawStageParallax(2, {
    srcPng: 'stage2_base.png',
    skyBands: [35, 36, 37, 19],
    celestial: [18, 19],
    cloud: [7, 6],
    farCol: [41, 42, 39],
    winCol: 37,
    midCols: [6, 5, 55],
    roofCol: 22,
    shutterCol: 33,
    hasViaduct: true,
    neonSigns: false
  });
  drawStageParallax(3, {
    srcPng: 'stage3_base.png',
    skyBands: [36, 37, 7, 19],
    celestial: [18, 7],
    cloud: [7, 6],
    farCol: [17, 18, 15],
    winCol: 19,
    midCols: [18, 59, 13],
    roofCol: 22,
    shutterCol: 28,
    hasViaduct: false,
    neonSigns: false
  });
  drawStageParallax(4, {
    srcPng: 'stage4_base.png',
    skyBands: [44, 45, 38, 46],
    celestial: [18, 19],
    cloud: [46, 44],
    farCol: [38, 45, 0],
    winCol: 18,
    midCols: [21, 45, 51],
    roofCol: 22,
    shutterCol: 18,
    hasViaduct: false,
    neonSigns: true
  });
  drawStageParallax(5, {
    srcPng: 'stage5_base.png',
    skyBands: [39, 45, 46, 35],
    celestial: [57, 19],
    cloud: [49, 47],
    farCol: [39, 41, 38],
    winCol: 37,
    midCols: [28, 46, 39],
    roofCol: 47,
    shutterCol: 57,
    hasViaduct: true,
    neonSigns: true
  });
  drawStageParallax(6, {
    srcPng: 'stage6_base.png',
    skyBands: [32, 33, 3, 34],
    celestial: [6, 7],
    cloud: [4, 2],
    farCol: [3, 4, 2],
    winCol: 18,
    midCols: [34, 5, 52],
    roofCol: 60,
    shutterCol: 33,
    hasViaduct: true,
    neonSigns: false
  });
  drawStageParallax(7, {
    srcPng: 'stage7_base.png',
    skyBands: [38, 39, 40, 33],
    celestial: [37, 7],
    cloud: [42, 39],
    farCol: [39, 41, 38],
    winCol: 37,
    midCols: [40, 4, 39],
    roofCol: 3,
    shutterCol: 36,
    hasViaduct: false,
    neonSigns: false
  });

  // Title background (480x270)
  let titleBg = loadAndQuantizeSourcePng('title_base.png', 480, 270, 9);
  if (!titleBg) {
    // Rich golden morning Bangkok vista + evil Sukhumvit skyscraper on right
    titleBg = loadAndQuantizeSourcePng('stage1_base.png', 480, 270, 8) ?? new PixelCanvas(480, 270);
    // Looming corporate tower silhouette on distant horizon
    titleBg.roundedBox(358, 22, 64, 150, 38, 0, 40, 0);
    for (let wy = 32; wy < 160; wy += 9) {
      for (let wx = 366; wx < 414; wx += 8) {
        titleBg.rect(wx, wy, 4, 4, wy === 41 ? 56 : 36);
      }
    }
  }
  titleBg.save(path.join(OUT_DIR, 'bg_title.png'));
}

function generateFavicon() {
  const c = new PixelCanvas(16, 16);
  c.outlineRect(1, 3, 14, 10, 19, 0, 7);
  c.line(2, 4, 8, 9, 6);
  c.line(13, 4, 8, 9, 6);
  c.rect(7, 8, 3, 3, 22);
  c.setIdx(8, 9, 23);
  c.save(path.resolve(__dirname, '../public/favicon.png'));
}

generateFavicon();
generateHeroSheet();
generateEnemiesSheet();
generateNpcsSheet();
generatePropsSheet();
generateItemsAndVfx();
generatePortraitsSheet();
generateMasterTileset();
generateAllBackgrounds();
console.log('Generated full 64-colour Late-SNES PNG asset suite in public/assets/');
