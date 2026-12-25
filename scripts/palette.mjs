// 64-Colour Late-SNES Master Palette for "The Last Commute" (ลาออก)
export const MASTER_PALETTE_HEX = [
  // 0-7: Ink outlines, asphalt & concrete neutrals
  '#14101c', '#221e2b', '#363344', '#4d4a5e', '#6b687d', '#8f8c9e', '#bab7c7', '#ebe8f2',
  // 8-13: Warm skin, terracotta & wood
  '#3b201c', '#5e3226', '#8c4b34', '#bd6e4b', '#e09870', '#f7c49c',
  // 14-19: Gold, temple brass, lottery & tropical sunlight
  '#664918', '#996e22', '#cf9a32', '#f2c84b', '#ffe680', '#fff7cc',
  // 20-25: Awning reds, spicy chilli & taxi corals
  '#4a141c', '#7d1d27', '#b8292f', '#e84638', '#ff7547', '#ffa866',
  // 26-31: Tropical trees, banana leaves & park greens
  '#132e24', '#1d4d35', '#2b7547', `#48a359`, '#78cf6b', '#b2eb8a',
  // 32-37: Khlong floodwater, skytrain teals & electric cyan
  '#10263b', '#18415e', '#23658c', '#3294ba', '#57c7e3', '#9bf0ff',
  // 38-43: Corporate tower blues & twilight sky
  '#191d3d', '#273163', '#3a4c8f', '#536ec2', '#7b99eb', '#b5ccff',
  // 44-49: Yaowarat & Silom neon purples & magentas
  '#2b1233', '#4d1d59', '#7c2b8a', '#b33eb8', '#e864e0', '#ffa8f7',
  // 50-55: Moo ping, Thai tea, timber & cardboard browns
  '#2e1c14', '#4f301e', '#78492a', '#a66838', '#d48c46', '#f5b86e',
  // 56-63: Special Bangkok accents (neon rose, jade ghost, win vest orange, steel)
  '#ff2e63', '#ff52a2', '#00e0a4', '#5cffcc', '#ff8c1a', '#bd3b1e', '#594136', '#d6e0eb'
];

export const MASTER_PALETTE_RGB = MASTER_PALETTE_HEX.map((hex) => {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16)
  ];
});

export function nearestPaletteColor(r, g, b) {
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < MASTER_PALETTE_RGB.length; i++) {
    const [pr, pg, pb] = MASTER_PALETTE_RGB[i];
    const dr = r - pr;
    const dg = g - pg;
    const db = b - pb;
    // Perceptual redmean-weighted squared distance
    const dist = dr * dr * 2 + dg * dg * 4 + db * db * 3;
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }
  return MASTER_PALETTE_RGB[bestIdx];
}
