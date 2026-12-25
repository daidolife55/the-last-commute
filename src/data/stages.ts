import { StageDef } from '../types';

export const STAGE_1_BANG_KHAE: StageDef = {
  id: 1,
  slug: 'bang_khae',
  nameKey: 'stages.s1.name',
  subtitleKey: 'stages.s1.subtitle',
  bgmTrack: 'stage1',
  width: 3200,
  height: 432,
  groundY: 392,
  groundTile: 1,
  subGroundTile: 2,
  parallaxKeys: ['bg_s1_0', 'bg_s1_1', 'bg_s1_2', 'bg_s1_3'],
  spawnX: 84,
  spawnY: 350,
  checkpoints: [
    { id: 's1_home', x: 120, y: 392 },
    { id: 's1_market_shrine', x: 1620, y: 392 }
  ],
  exitX: 3090,
  exitY: 392,
  hiddenZoneRect: {
    x: 1740,
    y: 72,
    w: 360,
    h: 105,
    labelKey: 'stages.s1.hiddenZone'
  },
  // 4 vertical layers:
  // Layer 1: Street level (y=392)
  // Layer 2: Shophouse awnings & market tarps (y=320..328)
  // Layer 3: Pedestrian steel footbridge & upper balconies (y=244..252)
  // Layer 4: High shophouse terracotta rooftops & hidden secret terrace (y=164..172)
  platforms: [
    // Tutorial crates & first red-striped awnings outside Somchai's house
    { x: 256, y: 376, tiles: 2, tileFrame: 6, thin: false },
    { x: 336, y: 324, tiles: 8, tileFrame: 3, thin: true },
    { x: 512, y: 320, tiles: 7, tileFrame: 4, thin: true },
    { x: 672, y: 252, tiles: 9, tileFrame: 7, thin: true },

    // Wet market stalls & multi-tier awnings
    { x: 896, y: 376, tiles: 2, tileFrame: 6, thin: false },
    { x: 960, y: 324, tiles: 10, tileFrame: 4, thin: true },
    { x: 1168, y: 320, tiles: 8, tileFrame: 3, thin: true },
    { x: 1072, y: 248, tiles: 12, tileFrame: 7, thin: true },
    { x: 1344, y: 252, tiles: 8, tileFrame: 3, thin: true },

    // Mid-stage market plaza + hidden Layer-4 shophouse rooftop terrace!
    { x: 1552, y: 324, tiles: 9, tileFrame: 4, thin: true },
    { x: 1728, y: 248, tiles: 11, tileFrame: 7, thin: true },
    { x: 1760, y: 168, tiles: 18, tileFrame: 10, thin: true }, // Layer 4 Hidden Rooftop!

    // East soi overpass & tangled cable crossing toward Phetkasem exit
    { x: 2112, y: 376, tiles: 2, tileFrame: 6, thin: false },
    { x: 2176, y: 320, tiles: 9, tileFrame: 3, thin: true },
    { x: 2352, y: 248, tiles: 13, tileFrame: 7, thin: true },
    { x: 2592, y: 176, tiles: 9, tileFrame: 10, thin: true },
    { x: 2640, y: 324, tiles: 10, tileFrame: 4, thin: true },
    { x: 2848, y: 256, tiles: 8, tileFrame: 7, thin: true }
  ],
  climbs: [
    // Bamboo ladder up to first market awning & footbridge
    { x: 368, yTop: 324, yBottom: 392, kind: 'ladder' },
    { x: 688, yTop: 252, yBottom: 320, kind: 'cable' },
    // Wet market ladder & power cable up to Hidden Layer 4 Rooftop!
    { x: 1088, yTop: 248, yBottom: 324, kind: 'ladder' },
    { x: 1584, yTop: 324, yBottom: 392, kind: 'ladder' },
    { x: 1744, yTop: 248, yBottom: 324, kind: 'ladder' },
    { x: 1888, yTop: 168, yBottom: 248, kind: 'cable' }, // Secret cable climb to Layer 4!
    // East footbridge climbs
    { x: 2368, yTop: 248, yBottom: 320, kind: 'ladder' },
    { x: 2608, yTop: 176, yBottom: 248, kind: 'cable' }
  ],
  npcs: [
    {
      id: 'npc_mum',
      nameKey: 'npcs.npc_mum.name',
      x: 190,
      y: 392,
      spriteFrame: 0,
      portraitFrame: 1,
      dialogueKeys: ['npcs.npc_mum.d1', 'npcs.npc_mum.d2'],
      afterQuestDialogueKeys: ['npcs.npc_mum.after'],
      questGiveId: 'sq01_mum_lottery',
      questTurnInId: 'sq01_mum_lottery'
    },
    {
      id: 'npc_neighbour_uncle',
      nameKey: 'npcs.npc_neighbour_uncle.name',
      x: 470,
      y: 392,
      spriteFrame: 2,
      portraitFrame: 2,
      dialogueKeys: ['npcs.npc_neighbour_uncle.d1', 'npcs.npc_neighbour_uncle.d2'],
      streetSmartsMin: 2,
      streetSmartsBonusKey: 'npcs.npc_neighbour_uncle.smarts'
    },
    {
      id: 'npc_auntie_noi',
      nameKey: 'npcs.npc_auntie_noi.name',
      x: 1490,
      y: 392,
      spriteFrame: 4,
      portraitFrame: 3,
      dialogueKeys: ['npcs.npc_auntie_noi.d1'],
      afterQuestDialogueKeys: ['npcs.npc_auntie_noi.after'],
      shopItems: ['moo_ping', 'thai_tea', 'herbal_inhaler', 'umbrella'],
      questGiveId: 'sq02_market_pigeons',
      questTurnInId: 'sq02_market_pigeons'
    },
    {
      id: 'npc_win_daeng',
      nameKey: 'npcs.npc_win_daeng.name',
      x: 2980,
      y: 392,
      spriteFrame: 6,
      portraitFrame: 4,
      dialogueKeys: ['npcs.npc_win_daeng.d1', 'npcs.npc_win_daeng.d2']
    }
  ],
  enemies: [
    // Street soi dogs & loose squirting pavement tiles
    { enemyId: 'soi_dog', x: 640, y: 368, patrolMinX: 540, patrolMaxX: 780 },
    { enemyId: 'loose_tile', x: 840, y: 376, patrolMinX: 810, patrolMaxX: 870 },
    { enemyId: 'soi_dog', x: 1120, y: 368, patrolMinX: 980, patrolMaxX: 1260 },
    { enemyId: 'loose_tile', x: 1350, y: 376, patrolMinX: 1320, patrolMaxX: 1380 },
    // Footbridge & awning angry pigeons
    { enemyId: 'angry_pigeon', x: 760, y: 224, patrolMinX: 680, patrolMaxX: 820 },
    { enemyId: 'angry_pigeon', x: 1180, y: 220, patrolMinX: 1080, patrolMaxX: 1270 },
    { enemyId: 'angry_pigeon', x: 1820, y: 220, patrolMinX: 1740, patrolMaxX: 1910 },
    // East soi enemies
    { enemyId: 'soi_dog', x: 1960, y: 368, patrolMinX: 1820, patrolMaxX: 2080 },
    { enemyId: 'loose_tile', x: 2260, y: 376, patrolMinX: 2220, patrolMaxX: 2300 },
    { enemyId: 'angry_pigeon', x: 2460, y: 220, patrolMinX: 2360, patrolMaxX: 2560 },
    { enemyId: 'soi_dog', x: 2740, y: 368, patrolMinX: 2620, patrolMaxX: 2880 }
  ],
  pickups: [
    // Mum's wind-blown lottery ticket perched on the high terrace!
    {
      id: 'p_s1_lottery',
      itemId: 'mum_lottery_ticket',
      x: 1980,
      y: 148,
      hiddenArea: true
    },
    // Hidden Bang Khae rooftop secret stash!
    {
      id: 'p_s1_rooftop_stash',
      itemId: 'herbal_inhaler',
      bahtAmount: 110,
      x: 1810,
      y: 148,
      hiddenArea: true
    },
    // High east rooftop bonus snack
    {
      id: 'p_s1_east_tea',
      itemId: 'thai_tea',
      bahtAmount: 35,
      x: 2690,
      y: 156
    }
  ]
};

export const STAGES: Record<number, StageDef> = {
  1: STAGE_1_BANG_KHAE
};

export function getStageDef(stageId: number): StageDef {
  return STAGES[stageId] ?? STAGE_1_BANG_KHAE;
}
