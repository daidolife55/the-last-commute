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
    h: 108,
    labelKey: 'stages.s1.hiddenZone'
  },
  platforms: [
    { x: 256, y: 376, tiles: 2, tileFrame: 6, thin: false },
    { x: 336, y: 324, tiles: 8, tileFrame: 3, thin: true },
    { x: 512, y: 322, tiles: 7, tileFrame: 4, thin: true },
    { x: 672, y: 252, tiles: 9, tileFrame: 7, thin: true },

    { x: 896, y: 376, tiles: 2, tileFrame: 6, thin: false },
    { x: 960, y: 324, tiles: 10, tileFrame: 4, thin: true },
    { x: 1168, y: 322, tiles: 8, tileFrame: 3, thin: true },
    { x: 1072, y: 250, tiles: 12, tileFrame: 7, thin: true },
    { x: 1344, y: 252, tiles: 8, tileFrame: 3, thin: true },

    { x: 1552, y: 324, tiles: 9, tileFrame: 4, thin: true },
    { x: 1728, y: 250, tiles: 11, tileFrame: 7, thin: true },
    { x: 1760, y: 176, tiles: 18, tileFrame: 10, thin: true },

    { x: 2112, y: 376, tiles: 2, tileFrame: 6, thin: false },
    { x: 2176, y: 322, tiles: 9, tileFrame: 3, thin: true },
    { x: 2352, y: 250, tiles: 13, tileFrame: 7, thin: true },
    { x: 2592, y: 178, tiles: 9, tileFrame: 10, thin: true },
    { x: 2640, y: 324, tiles: 10, tileFrame: 4, thin: true },
    { x: 2848, y: 256, tiles: 8, tileFrame: 7, thin: true }
  ],
  climbs: [
    { x: 368, yTop: 324, yBottom: 392, kind: 'ladder' },
    { x: 688, yTop: 252, yBottom: 322, kind: 'cable' },
    { x: 1088, yTop: 250, yBottom: 324, kind: 'ladder' },
    { x: 1584, yTop: 324, yBottom: 392, kind: 'ladder' },
    { x: 1744, yTop: 250, yBottom: 324, kind: 'ladder' },
    { x: 1888, yTop: 176, yBottom: 250, kind: 'cable' },
    { x: 2368, yTop: 250, yBottom: 322, kind: 'ladder' },
    { x: 2608, yTop: 178, yBottom: 250, kind: 'cable' }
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
    { enemyId: 'soi_dog', x: 640, y: 368, patrolMinX: 540, patrolMaxX: 780 },
    { enemyId: 'loose_tile', x: 840, y: 376, patrolMinX: 810, patrolMaxX: 870 },
    { enemyId: 'soi_dog', x: 1120, y: 368, patrolMinX: 980, patrolMaxX: 1260 },
    { enemyId: 'loose_tile', x: 1350, y: 376, patrolMinX: 1320, patrolMaxX: 1380 },
    { enemyId: 'angry_pigeon', x: 760, y: 224, patrolMinX: 680, patrolMaxX: 820 },
    { enemyId: 'angry_pigeon', x: 1180, y: 222, patrolMinX: 1080, patrolMaxX: 1270 },
    { enemyId: 'angry_pigeon', x: 1820, y: 222, patrolMinX: 1740, patrolMaxX: 1910 },
    { enemyId: 'soi_dog', x: 1960, y: 368, patrolMinX: 1820, patrolMaxX: 2080 },
    { enemyId: 'loose_tile', x: 2260, y: 376, patrolMinX: 2220, patrolMaxX: 2300 },
    { enemyId: 'angry_pigeon', x: 2460, y: 222, patrolMinX: 2360, patrolMaxX: 2560 },
    { enemyId: 'soi_dog', x: 2740, y: 368, patrolMinX: 2620, patrolMaxX: 2880 }
  ],
  pickups: [
    { id: 'p_s1_lottery', itemId: 'mum_lottery_ticket', x: 1980, y: 156, hiddenArea: true },
    { id: 'p_s1_rooftop_stash', itemId: 'herbal_inhaler', bahtAmount: 110, x: 1810, y: 156, hiddenArea: true },
    { id: 'p_s1_east_tea', itemId: 'thai_tea', bahtAmount: 35, x: 2690, y: 158 }
  ]
};

export const STAGE_2_PHETKASEM: StageDef = {
  id: 2,
  slug: 'phetkasem_tha_phra',
  nameKey: 'stages.s2.name',
  subtitleKey: 'stages.s2.subtitle',
  bgmTrack: 'stage2',
  width: 3400,
  height: 432,
  groundY: 392,
  groundTile: 1,
  subGroundTile: 2,
  parallaxKeys: ['bg_s2_0', 'bg_s2_1', 'bg_s2_2', 'bg_s2_3'],
  spawnX: 84,
  spawnY: 350,
  checkpoints: [
    { id: 's2_start', x: 120, y: 392 },
    { id: 's2_tha_phra_shrine', x: 1820, y: 392 }
  ],
  exitX: 3280,
  exitY: 392,
  hiddenZoneRect: {
    x: 1880,
    y: 72,
    w: 380,
    h: 112,
    labelKey: 'stages.s2.hiddenZone'
  },
  platforms: [
    // Bus shelter roofs & skytrain viaduct support beams
    { x: 320, y: 324, tiles: 9, tileFrame: 7, thin: true },
    { x: 512, y: 252, tiles: 11, tileFrame: 7, thin: true },
    { x: 752, y: 324, tiles: 8, tileFrame: 3, thin: true },
    { x: 960, y: 252, tiles: 10, tileFrame: 7, thin: true },
    { x: 1200, y: 324, tiles: 9, tileFrame: 4, thin: true },
    { x: 1408, y: 252, tiles: 12, tileFrame: 7, thin: true },
    // Tha Phra intersection viaduct catwalk + Secret Layer 4 Cable Beam!
    { x: 1712, y: 324, tiles: 10, tileFrame: 3, thin: true },
    { x: 1856, y: 250, tiles: 14, tileFrame: 7, thin: true },
    { x: 1904, y: 176, tiles: 18, tileFrame: 7, thin: true }, // Layer 4 Hidden Viaduct Catwalk!
    // East overpass toward Bag Snatcher arena
    { x: 2272, y: 324, tiles: 9, tileFrame: 4, thin: true },
    { x: 2448, y: 254, tiles: 10, tileFrame: 7, thin: true },
    { x: 2720, y: 324, tiles: 8, tileFrame: 7, thin: true }
  ],
  climbs: [
    { x: 352, yTop: 324, yBottom: 392, kind: 'ladder' },
    { x: 544, yTop: 252, yBottom: 324, kind: 'cable' },
    { x: 992, yTop: 252, yBottom: 392, kind: 'ladder' },
    { x: 1440, yTop: 252, yBottom: 324, kind: 'cable' },
    { x: 1760, yTop: 324, yBottom: 392, kind: 'ladder' },
    { x: 1888, yTop: 250, yBottom: 324, kind: 'ladder' },
    { x: 2016, yTop: 176, yBottom: 250, kind: 'cable' }, // Secret cable climb to Win Vest #12!
    { x: 2304, yTop: 324, yBottom: 392, kind: 'ladder' }
  ],
  npcs: [
    {
      id: 'npc_win_tha_phra',
      nameKey: 'npcs.npc_win_tha_phra.name',
      x: 220,
      y: 392,
      spriteFrame: 6,
      portraitFrame: 4,
      dialogueKeys: ['npcs.npc_win_tha_phra.d1'],
      afterQuestDialogueKeys: ['npcs.npc_win_tha_phra.after'],
      questGiveId: 'sq03_win_vest',
      questTurnInId: 'sq03_win_vest'
    },
    {
      id: 'npc_commuter_student',
      nameKey: 'npcs.npc_commuter_student.name',
      x: 1120,
      y: 392,
      spriteFrame: 10,
      portraitFrame: 5,
      dialogueKeys: ['npcs.npc_commuter_student.d1'],
      afterQuestDialogueKeys: ['npcs.npc_commuter_student.after'],
      questGiveId: 'sq04_bus_puzzle',
      questTurnInId: 'sq04_bus_puzzle',
      puzzleChoices: {
        promptKey: 'npcs.npc_commuter_student.puzzlePrompt',
        options: [
          { labelKey: 'npcs.npc_commuter_student.opt1', correct: false, replyKey: 'npcs.npc_commuter_student.wrong' },
          {
            labelKey: 'npcs.npc_commuter_student.opt2',
            correct: true,
            replyKey: 'npcs.npc_commuter_student.correct',
            setFlag: 'solved_bus_riddle'
          },
          { labelKey: 'npcs.npc_commuter_student.opt3', correct: false, replyKey: 'npcs.npc_commuter_student.wrong' }
        ]
      }
    },
    {
      id: 'npc_tha_phra_vendor',
      nameKey: 'npcs.npc_tha_phra_vendor.name',
      x: 1660,
      y: 392,
      spriteFrame: 4,
      portraitFrame: 3,
      dialogueKeys: ['npcs.npc_tha_phra_vendor.d1'],
      shopItems: ['moo_ping', 'thai_tea', 'boat_noodles', 'herbal_inhaler', 'chair_leg']
    }
  ],
  enemies: [
    { enemyId: 'footpath_rider', x: 560, y: 364, patrolMinX: 420, patrolMaxX: 740 },
    { enemyId: 'traffic_cone_bot', x: 860, y: 372, patrolMinX: 830, patrolMaxX: 900 },
    { enemyId: 'angry_pigeon', x: 640, y: 224, patrolMinX: 520, patrolMaxX: 720 },
    { enemyId: 'footpath_rider', x: 1340, y: 364, patrolMinX: 1180, patrolMaxX: 1520 },
    { enemyId: 'angry_pigeon', x: 1520, y: 224, patrolMinX: 1420, patrolMaxX: 1600 },
    { enemyId: 'traffic_cone_bot', x: 2040, y: 372, patrolMinX: 1980, patrolMaxX: 2100 },
    { enemyId: 'footpath_rider', x: 2380, y: 364, patrolMinX: 2200, patrolMaxX: 2540 }
  ],
  bossSpawn: {
    enemyId: 'bag_snatcher_boss',
    x: 2920,
    y: 360,
    patrolMinX: 2640,
    patrolMaxX: 3140
  },
  pickups: [
    { id: 'p_s2_win_vest', itemId: 'win_orange_vest', x: 2110, y: 156, hiddenArea: true },
    { id: 'p_s2_viaduct_stash', itemId: 'boat_noodles', bahtAmount: 135, x: 1940, y: 156, hiddenArea: true }
  ]
};

export const STAGE_3_OLD_TOWN: StageDef = {
  id: 3,
  slug: 'old_town',
  nameKey: 'stages.s3.name',
  subtitleKey: 'stages.s3.subtitle',
  bgmTrack: 'stage3',
  width: 3400,
  height: 432,
  groundY: 392,
  groundTile: 1,
  subGroundTile: 2,
  parallaxKeys: ['bg_s3_0', 'bg_s3_1', 'bg_s3_2', 'bg_s3_3'],
  spawnX: 84,
  spawnY: 350,
  checkpoints: [
    { id: 's3_start', x: 120, y: 392 },
    { id: 's3_avenue_shrine', x: 1740, y: 392 }
  ],
  exitX: 3280,
  exitY: 392,
  hasTukTukSection: true,
  hiddenZoneRect: {
    x: 1460,
    y: 70,
    w: 360,
    h: 112,
    labelKey: 'stages.s3.hiddenZone'
  },
  platforms: [
    { x: 336, y: 324, tiles: 8, tileFrame: 3, thin: true },
    { x: 528, y: 252, tiles: 10, tileFrame: 11, thin: true },
    { x: 768, y: 324, tiles: 9, tileFrame: 11, thin: true },
    { x: 960, y: 252, tiles: 9, tileFrame: 11, thin: true },
    // Mid-town Sino-Portuguese mansion balconies + Hidden Layer 4 Terrace!
    { x: 1248, y: 324, tiles: 10, tileFrame: 3, thin: true },
    { x: 1440, y: 250, tiles: 13, tileFrame: 11, thin: true },
    { x: 1488, y: 176, tiles: 17, tileFrame: 10, thin: true },
    // East tourist avenue
    { x: 1920, y: 324, tiles: 9, tileFrame: 11, thin: true },
    { x: 2112, y: 252, tiles: 10, tileFrame: 11, thin: true },
    { x: 2560, y: 324, tiles: 8, tileFrame: 3, thin: true }
  ],
  climbs: [
    { x: 368, yTop: 324, yBottom: 392, kind: 'ladder' },
    { x: 560, yTop: 252, yBottom: 324, kind: 'ladder' },
    { x: 1280, yTop: 324, yBottom: 392, kind: 'ladder' },
    { x: 1472, yTop: 250, yBottom: 324, kind: 'ladder' },
    { x: 1600, yTop: 176, yBottom: 250, kind: 'cable' },
    { x: 1952, yTop: 324, yBottom: 392, kind: 'ladder' }
  ],
  npcs: [
    {
      id: 'npc_lost_tourist',
      nameKey: 'npcs.npc_lost_tourist.name',
      x: 230,
      y: 392,
      spriteFrame: 8,
      portraitFrame: 5,
      dialogueKeys: ['npcs.npc_lost_tourist.d1'],
      afterQuestDialogueKeys: ['npcs.npc_lost_tourist.after'],
      questGiveId: 'sq05_lost_tourist'
    },
    {
      id: 'npc_oldtown_tailor',
      nameKey: 'npcs.npc_oldtown_tailor.name',
      x: 1120,
      y: 392,
      spriteFrame: 2,
      portraitFrame: 2,
      dialogueKeys: ['npcs.npc_oldtown_tailor.d1'],
      afterQuestDialogueKeys: ['npcs.npc_oldtown_tailor.after'],
      questGiveId: 'sq06_gem_scam_choice',
      questTurnInId: 'sq06_gem_scam_choice',
      shopItems: ['thai_tea', 'boat_noodles', 'herbal_inhaler', 'umbrella', 'chair_leg']
    },
    {
      id: 'npc_tour_guide',
      nameKey: 'npcs.npc_tour_guide.name',
      x: 2430,
      y: 392,
      spriteFrame: 10,
      portraitFrame: 5,
      dialogueKeys: ['npcs.npc_tour_guide.d1'],
      afterQuestDialogueKeys: ['npcs.npc_tour_guide.after'],
      questTurnInId: 'sq05_lost_tourist'
    }
  ],
  enemies: [
    { enemyId: 'gem_tout', x: 540, y: 364, patrolMinX: 430, patrolMaxX: 700 },
    { enemyId: 'temple_pigeon_flock', x: 640, y: 224, patrolMinX: 540, patrolMaxX: 720 },
    { enemyId: 'gem_tout', x: 920, y: 364, patrolMinX: 800, patrolMaxX: 1040 },
    { enemyId: 'gem_tout', x: 1540, y: 364, patrolMinX: 1380, patrolMaxX: 1680 },
    { enemyId: 'temple_pigeon_flock', x: 1580, y: 222, patrolMinX: 1450, patrolMaxX: 1680 },
    { enemyId: 'gem_tout', x: 2080, y: 364, patrolMinX: 1940, patrolMaxX: 2260 }
  ],
  bossSpawn: {
    enemyId: 'uncle_turbo_boss',
    x: 2820,
    y: 360,
    patrolMinX: 2620,
    patrolMaxX: 3060
  },
  pickups: [
    { id: 'p_s3_balcony_stash', itemId: 'boat_noodles', bahtAmount: 160, x: 1660, y: 156, hiddenArea: true }
  ]
};

export const STAGE_4_YAOWARAT: StageDef = {
  id: 4,
  slug: 'yaowarat_night',
  nameKey: 'stages.s4.name',
  subtitleKey: 'stages.s4.subtitle',
  bgmTrack: 'stage4',
  width: 3520,
  height: 432,
  groundY: 392,
  groundTile: 1,
  subGroundTile: 2,
  parallaxKeys: ['bg_s4_0', 'bg_s4_1', 'bg_s4_2', 'bg_s4_3'],
  spawnX: 84,
  spawnY: 350,
  checkpoints: [
    { id: 's4_start', x: 120, y: 392 },
    { id: 's4_dragon_shrine', x: 1780, y: 392 }
  ],
  exitX: 3400,
  exitY: 392,
  hiddenZoneRect: {
    x: 1380,
    y: 68,
    w: 360,
    h: 112,
    labelKey: 'stages.s4.hiddenZone'
  },
  platforms: [
    // Neon sign beams & street-food canopies
    { x: 352, y: 324, tiles: 9, tileFrame: 3, thin: true },
    { x: 544, y: 250, tiles: 11, tileFrame: 12, thin: true },
    { x: 800, y: 322, tiles: 9, tileFrame: 12, thin: true },
    { x: 992, y: 248, tiles: 10, tileFrame: 12, thin: true },
    // Dragon Neon Rooftops + Secret Tea Merchant Attic (Layer 4)
    { x: 1264, y: 324, tiles: 9, tileFrame: 3, thin: true },
    { x: 1392, y: 248, tiles: 14, tileFrame: 12, thin: true },
    { x: 1408, y: 174, tiles: 18, tileFrame: 10, thin: true },
    // East neon rooftop expressway to Watchman Perm!
    { x: 1920, y: 322, tiles: 10, tileFrame: 12, thin: true },
    { x: 2144, y: 248, tiles: 12, tileFrame: 12, thin: true },
    { x: 2432, y: 178, tiles: 12, tileFrame: 10, thin: true },
    { x: 2720, y: 322, tiles: 10, tileFrame: 3, thin: true },
    { x: 2912, y: 248, tiles: 12, tileFrame: 12, thin: true }
  ],
  climbs: [
    { x: 384, yTop: 324, yBottom: 392, kind: 'ladder' },
    { x: 576, yTop: 250, yBottom: 324, kind: 'cable' },
    { x: 1296, yTop: 324, yBottom: 392, kind: 'ladder' },
    { x: 1424, yTop: 248, yBottom: 324, kind: 'ladder' },
    { x: 1536, yTop: 174, yBottom: 248, kind: 'cable' },
    { x: 1952, yTop: 322, yBottom: 392, kind: 'ladder' },
    { x: 2752, yTop: 322, yBottom: 392, kind: 'ladder' },
    { x: 2944, yTop: 248, yBottom: 322, kind: 'cable' }
  ],
  npcs: [
    {
      id: 'npc_yaowarat_chef',
      nameKey: 'npcs.npc_yaowarat_chef.name',
      x: 250,
      y: 392,
      spriteFrame: 12,
      portraitFrame: 7,
      dialogueKeys: ['npcs.npc_yaowarat_chef.d1'],
      afterQuestDialogueKeys: ['npcs.npc_yaowarat_chef.after'],
      questGiveId: 'sq07_hot_noodles',
      shopItems: ['moo_ping', 'thai_tea', 'boat_noodles', 'herbal_inhaler', 'chair_leg']
    },
    {
      id: 'npc_incense_granny',
      nameKey: 'npcs.npc_incense_granny.name',
      x: 1200,
      y: 392,
      spriteFrame: 0,
      portraitFrame: 1,
      dialogueKeys: ['npcs.npc_incense_granny.d1'],
      afterQuestDialogueKeys: ['npcs.npc_incense_granny.after'],
      questGiveId: 'sq08_hungry_spirit',
      questTurnInId: 'sq08_hungry_spirit'
    },
    {
      id: 'npc_rooftop_watchman',
      nameKey: 'npcs.npc_rooftop_watchman.name',
      x: 3040,
      y: 248,
      spriteFrame: 2,
      portraitFrame: 2,
      dialogueKeys: ['npcs.npc_rooftop_watchman.d1'],
      afterQuestDialogueKeys: ['npcs.npc_rooftop_watchman.after'],
      questTurnInId: 'sq07_hot_noodles'
    }
  ],
  enemies: [
    { enemyId: 'runaway_wok', x: 560, y: 368, patrolMinX: 430, patrolMaxX: 740 },
    { enemyId: 'gadget_seller', x: 920, y: 364, patrolMinX: 800, patrolMaxX: 1080 },
    { enemyId: 'hungry_ghost', x: 1060, y: 218, patrolMinX: 980, patrolMaxX: 1180 },
    { enemyId: 'runaway_wok', x: 1560, y: 368, patrolMinX: 1400, patrolMaxX: 1700 },
    { enemyId: 'hungry_ghost', x: 1540, y: 216, patrolMinX: 1400, patrolMaxX: 1680 },
    { enemyId: 'gadget_seller', x: 2100, y: 364, patrolMinX: 1960, patrolMaxX: 2260 },
    { enemyId: 'hungry_ghost', x: 2260, y: 216, patrolMinX: 2150, patrolMaxX: 2380 },
    { enemyId: 'runaway_wok', x: 2620, y: 368, patrolMinX: 2460, patrolMaxX: 2820 },
    { enemyId: 'gadget_seller', x: 3160, y: 364, patrolMinX: 3000, patrolMaxX: 3280 }
  ],
  pickups: [
    { id: 'p_s4_tea_attic', itemId: 'herbal_inhaler', bahtAmount: 185, x: 1620, y: 154, hiddenArea: true },
    { id: 'p_s4_rooftop_noodles', itemId: 'boat_noodles', bahtAmount: 60, x: 2540, y: 158 }
  ]
};

export const STAGE_5_SILOM: StageDef = {
  id: 5,
  slug: 'silom_park_neon',
  nameKey: 'stages.s5.name',
  subtitleKey: 'stages.s5.subtitle',
  bgmTrack: 'stage5',
  width: 3480,
  height: 432,
  groundY: 392,
  groundTile: 13,
  subGroundTile: 2,
  parallaxKeys: ['bg_s5_0', 'bg_s5_1', 'bg_s5_2', 'bg_s5_3'],
  spawnX: 84,
  spawnY: 350,
  checkpoints: [
    { id: 's5_park_gate', x: 120, y: 392 },
    { id: 's5_neon_entrance', x: 1760, y: 392 }
  ],
  exitX: 3360,
  exitY: 392,
  hiddenZoneRect: {
    x: 1500,
    y: 68,
    w: 360,
    h: 112,
    labelKey: 'stages.s5.hiddenZone'
  },
  platforms: [
    // Park wooden bridges & palm pavilions
    { x: 336, y: 324, tiles: 9, tileFrame: 4, thin: true },
    { x: 544, y: 252, tiles: 10, tileFrame: 7, thin: true },
    { x: 800, y: 324, tiles: 9, tileFrame: 4, thin: true },
    { x: 1024, y: 252, tiles: 10, tileFrame: 7, thin: true },
    // Mid-stage Skytrain Transition + Hidden Skyline Pavilion (Layer 4)
    { x: 1344, y: 324, tiles: 9, tileFrame: 14, thin: true },
    { x: 1488, y: 250, tiles: 13, tileFrame: 7, thin: true },
    { x: 1520, y: 176, tiles: 18, tileFrame: 14, thin: true },
    // East Neon Nightlife Marquees
    { x: 1952, y: 322, tiles: 10, tileFrame: 14, thin: true },
    { x: 2176, y: 250, tiles: 11, tileFrame: 14, thin: true },
    { x: 2496, y: 324, tiles: 9, tileFrame: 14, thin: true },
    { x: 2768, y: 254, tiles: 9, tileFrame: 14, thin: true }
  ],
  climbs: [
    { x: 368, yTop: 324, yBottom: 392, kind: 'ladder' },
    { x: 576, yTop: 252, yBottom: 324, kind: 'cable' },
    { x: 1376, yTop: 324, yBottom: 392, kind: 'ladder' },
    { x: 1520, yTop: 250, yBottom: 324, kind: 'ladder' },
    { x: 1648, yTop: 176, yBottom: 250, kind: 'cable' },
    { x: 1984, yTop: 322, yBottom: 392, kind: 'ladder' },
    { x: 2208, yTop: 250, yBottom: 322, kind: 'cable' }
  ],
  npcs: [
    {
      id: 'npc_park_auntie',
      nameKey: 'npcs.npc_park_auntie.name',
      x: 240,
      y: 392,
      spriteFrame: 14,
      portraitFrame: 1,
      dialogueKeys: ['npcs.npc_park_auntie.d1'],
      shopItems: ['moo_ping', 'thai_tea', 'boat_noodles', 'herbal_inhaler', 'chair_leg']
    },
    {
      id: 'npc_broke_expat',
      nameKey: 'npcs.npc_broke_expat.name',
      x: 1290,
      y: 392,
      spriteFrame: 8,
      portraitFrame: 5,
      dialogueKeys: ['npcs.npc_broke_expat.d1'],
      afterQuestDialogueKeys: ['npcs.npc_broke_expat.after'],
      questGiveId: 'sq09_bar_bill_puzzle',
      questTurnInId: 'sq09_bar_bill_puzzle',
      puzzleChoices: {
        promptKey: 'npcs.npc_broke_expat.puzzlePrompt',
        options: [
          {
            labelKey: 'npcs.npc_broke_expat.opt1',
            correct: true,
            replyKey: 'npcs.npc_broke_expat.correct',
            setFlag: 'solved_bar_bill_math'
          },
          { labelKey: 'npcs.npc_broke_expat.opt2', correct: false, replyKey: 'npcs.npc_broke_expat.wrong' },
          { labelKey: 'npcs.npc_broke_expat.opt3', correct: false, replyKey: 'npcs.npc_broke_expat.wrong' }
        ]
      }
    },
    {
      id: 'npc_silom_sax',
      nameKey: 'npcs.npc_silom_sax.name',
      x: 2450,
      y: 392,
      spriteFrame: 16,
      portraitFrame: 8,
      dialogueKeys: ['npcs.npc_silom_sax.d1']
    }
  ],
  enemies: [
    { enemyId: 'monitor_lizard', x: 560, y: 372, patrolMinX: 430, patrolMaxX: 740 },
    { enemyId: 'monitor_lizard', x: 960, y: 372, patrolMinX: 820, patrolMaxX: 1140 },
    { enemyId: 'angry_pigeon', x: 1100, y: 224, patrolMinX: 1030, patrolMaxX: 1180 },
    { enemyId: 'neon_hustler', x: 1980, y: 360, patrolMinX: 1860, patrolMaxX: 2140 },
    { enemyId: 'neon_hustler', x: 2280, y: 360, patrolMinX: 2160, patrolMaxX: 2400 },
    { enemyId: 'neon_hustler', x: 2640, y: 360, patrolMinX: 2520, patrolMaxX: 2780 }
  ],
  bossSpawn: {
    enemyId: 'madam_neon_boss',
    x: 3020,
    y: 358,
    patrolMinX: 2800,
    patrolMaxX: 3240
  },
  pickups: [
    { id: 'p_s5_skyline_stash', itemId: 'boat_noodles', bahtAmount: 210, x: 1680, y: 156, hiddenArea: true }
  ]
};

export const STAGE_6_KHLONG_TOEI: StageDef = {
  id: 6,
  slug: 'khlong_toei_flood',
  nameKey: 'stages.s6.name',
  subtitleKey: 'stages.s6.subtitle',
  bgmTrack: 'stage6',
  width: 3600,
  height: 432,
  groundY: 392,
  floodWaterY: 392,
  groundTile: 1,
  subGroundTile: 2,
  parallaxKeys: ['bg_s6_0', 'bg_s6_1', 'bg_s6_2', 'bg_s6_3'],
  spawnX: 84,
  spawnY: 350,
  checkpoints: [
    { id: 's6_pier_start', x: 120, y: 392 },
    { id: 's6_flood_island', x: 1640, y: 392 }
  ],
  exitX: 3480,
  exitY: 392,
  hiddenZoneRect: {
    x: 1720,
    y: 66,
    w: 380,
    h: 114,
    labelKey: 'stages.s6.hiddenZone'
  },
  platforms: [
    // Continuous chain of floating wooden pallet rafts & unfinished orange steel construction girders over the flood!
    { x: 336, y: 352, tiles: 8, tileFrame: 15, thin: true },
    { x: 496, y: 320, tiles: 8, tileFrame: 15, thin: true },
    { x: 656, y: 268, tiles: 9, tileFrame: 16, thin: true },
    { x: 832, y: 336, tiles: 8, tileFrame: 15, thin: true },
    { x: 992, y: 280, tiles: 9, tileFrame: 16, thin: true },
    { x: 1168, y: 340, tiles: 8, tileFrame: 15, thin: true },
    { x: 1328, y: 288, tiles: 9, tileFrame: 16, thin: true },
    { x: 1488, y: 348, tiles: 7, tileFrame: 15, thin: true },

    // Crane Scaffolding above mid-stage island + Hidden Layer-4 Audit Ledger Girder!
    { x: 1632, y: 322, tiles: 9, tileFrame: 16, thin: true },
    { x: 1728, y: 248, tiles: 12, tileFrame: 16, thin: true },
    { x: 1744, y: 172, tiles: 18, tileFrame: 16, thin: true },

    // East flood rafts leading onto Governor Thick Envelope's concrete overpass arena (x > 2660)
    { x: 1840, y: 348, tiles: 8, tileFrame: 15, thin: true },
    { x: 2000, y: 300, tiles: 9, tileFrame: 16, thin: true },
    { x: 2176, y: 344, tiles: 8, tileFrame: 15, thin: true },
    { x: 2336, y: 288, tiles: 9, tileFrame: 16, thin: true },
    { x: 2512, y: 344, tiles: 10, tileFrame: 15, thin: true },
    { x: 2880, y: 322, tiles: 10, tileFrame: 16, thin: true }
  ],
  climbs: [
    { x: 688, yTop: 268, yBottom: 352, kind: 'cable' },
    { x: 1664, yTop: 322, yBottom: 392, kind: 'ladder' },
    { x: 1760, yTop: 248, yBottom: 322, kind: 'ladder' },
    { x: 1872, yTop: 172, yBottom: 248, kind: 'cable' },
    { x: 2912, yTop: 322, yBottom: 392, kind: 'ladder' }
  ],
  npcs: [
    {
      id: 'npc_civic_reporter',
      nameKey: 'npcs.npc_civic_reporter.name',
      x: 230,
      y: 392,
      spriteFrame: 10,
      portraitFrame: 5,
      dialogueKeys: ['npcs.npc_civic_reporter.d1'],
      afterQuestDialogueKeys: ['npcs.npc_civic_reporter.after'],
      questGiveId: 'sq10_flood_ledger',
      questTurnInId: 'sq10_flood_ledger'
    },
    {
      id: 'npc_flood_boatman',
      nameKey: 'npcs.npc_flood_boatman.name',
      x: 1720,
      y: 392,
      spriteFrame: 18,
      portraitFrame: 4,
      dialogueKeys: ['npcs.npc_flood_boatman.d1'],
      shopItems: ['thai_tea', 'boat_noodles', 'herbal_inhaler', 'chair_leg', 'giant_stapler']
    },
    {
      id: 'npc_crane_worker',
      nameKey: 'npcs.npc_crane_worker.name',
      x: 2740,
      y: 392,
      spriteFrame: 18,
      portraitFrame: 2,
      dialogueKeys: ['npcs.npc_crane_worker.d1']
    }
  ],
  enemies: [
    { enemyId: 'flood_croc_toy', x: 540, y: 298, patrolMinX: 500, patrolMaxX: 610 },
    { enemyId: 'red_tape_clerk', x: 1040, y: 252, patrolMinX: 1000, patrolMaxX: 1120 },
    { enemyId: 'angry_pigeon', x: 1380, y: 240, patrolMinX: 1300, patrolMaxX: 1470 },
    { enemyId: 'red_tape_clerk', x: 2040, y: 272, patrolMinX: 2005, patrolMaxX: 2125 },
    { enemyId: 'flood_croc_toy', x: 2380, y: 264, patrolMinX: 2340, patrolMaxX: 2460 }
  ],
  bossSpawn: {
    enemyId: 'governor_boss',
    x: 3160,
    y: 356,
    patrolMinX: 2840,
    patrolMaxX: 3380
  },
  pickups: [
    { id: 'p_s6_audit_ledger', itemId: 'audit_ledger', x: 1960, y: 152, hiddenArea: true },
    { id: 'p_s6_crane_stash', itemId: 'boat_noodles', bahtAmount: 240, x: 1790, y: 152, hiddenArea: true }
  ]
};

export const STAGE_7_SUKHUMVIT_TOWER: StageDef = {
  id: 7,
  slug: 'sukhumvit_office_tower',
  nameKey: 'stages.s7.name',
  subtitleKey: 'stages.s7.subtitle',
  bgmTrack: 'stage7',
  width: 3640,
  height: 432,
  groundY: 392,
  groundTile: 17,
  subGroundTile: 5,
  parallaxKeys: ['bg_s7_0', 'bg_s7_1', 'bg_s7_2', 'bg_s7_3'],
  spawnX: 84,
  spawnY: 350,
  checkpoints: [
    { id: 's7_lobby', x: 120, y: 392 },
    { id: 's7_exec_floor', x: 1780, y: 392 }
  ],
  exitX: 3520,
  exitY: 392,
  hiddenZoneRect: {
    x: 1720,
    y: 66,
    w: 380,
    h: 114,
    labelKey: 'stages.s7.hiddenZone'
  },
  platforms: [
    // Multi-story office cubicle decks & executive glass mezzanines
    { x: 336, y: 324, tiles: 10, tileFrame: 18, thin: true },
    { x: 544, y: 252, tiles: 11, tileFrame: 18, thin: true },
    { x: 800, y: 180, tiles: 10, tileFrame: 7, thin: true },
    { x: 1024, y: 324, tiles: 10, tileFrame: 18, thin: true },
    { x: 1216, y: 252, tiles: 10, tileFrame: 18, thin: true },
    // Mid-tower IT Server Mezzanine + Hidden Gold Keycard Vault (Layer 4)
    { x: 1600, y: 324, tiles: 10, tileFrame: 18, thin: true },
    { x: 1728, y: 250, tiles: 13, tileFrame: 7, thin: true },
    { x: 1744, y: 174, tiles: 18, tileFrame: 18, thin: true },
    // Executive Escalator & Boardroom Approach
    { x: 2144, y: 324, tiles: 10, tileFrame: 18, thin: true },
    { x: 2352, y: 252, tiles: 11, tileFrame: 7, thin: true },
    { x: 2816, y: 324, tiles: 9, tileFrame: 18, thin: true }
  ],
  climbs: [
    { x: 368, yTop: 324, yBottom: 392, kind: 'ladder' },
    { x: 576, yTop: 252, yBottom: 324, kind: 'ladder' },
    { x: 832, yTop: 180, yBottom: 252, kind: 'cable' },
    { x: 1632, yTop: 324, yBottom: 392, kind: 'ladder' },
    { x: 1760, yTop: 250, yBottom: 324, kind: 'ladder' },
    { x: 1872, yTop: 174, yBottom: 250, kind: 'cable' },
    { x: 2176, yTop: 324, yBottom: 392, kind: 'ladder' },
    { x: 2848, yTop: 324, yBottom: 392, kind: 'ladder' }
  ],
  npcs: [
    {
      id: 'npc_pantry_barista',
      nameKey: 'npcs.npc_pantry_barista.name',
      x: 240,
      y: 392,
      spriteFrame: 22,
      portraitFrame: 3,
      dialogueKeys: ['npcs.npc_pantry_barista.d1'],
      shopItems: ['moo_ping', 'thai_tea', 'boat_noodles', 'herbal_inhaler', 'chair_leg', 'giant_stapler']
    },
    {
      id: 'npc_trapped_intern',
      nameKey: 'npcs.npc_trapped_intern.name',
      x: 1380,
      y: 392,
      spriteFrame: 20,
      portraitFrame: 0,
      dialogueKeys: ['npcs.npc_trapped_intern.d1'],
      afterQuestDialogueKeys: ['npcs.npc_trapped_intern.after'],
      questGiveId: 'sq11_free_intern',
      questTurnInId: 'sq11_free_intern'
    },
    {
      id: 'npc_senior_dev',
      nameKey: 'npcs.npc_senior_dev.name',
      x: 2660,
      y: 392,
      spriteFrame: 20,
      portraitFrame: 10,
      dialogueKeys: ['npcs.npc_senior_dev.d1']
    }
  ],
  enemies: [
    { enemyId: 'zombie_coworker', x: 560, y: 360, patrolMinX: 430, patrolMaxX: 740 },
    { enemyId: 'hr_trap_drone', x: 680, y: 224, patrolMinX: 550, patrolMaxX: 740 },
    { enemyId: 'zombie_coworker', x: 1120, y: 360, patrolMinX: 980, patrolMaxX: 1280 },
    { enemyId: 'hr_trap_drone', x: 1320, y: 224, patrolMinX: 1220, patrolMaxX: 1390 },
    { enemyId: 'zombie_coworker', x: 2020, y: 360, patrolMinX: 1880, patrolMaxX: 2180 },
    { enemyId: 'hr_trap_drone', x: 2460, y: 224, patrolMinX: 2360, patrolMaxX: 2540 },
    { enemyId: 'zombie_coworker', x: 2380, y: 360, patrolMinX: 2220, patrolMaxX: 2560 }
  ],
  bossSpawn: {
    enemyId: 'director_boss',
    x: 3200,
    y: 356,
    patrolMinX: 2820,
    patrolMaxX: 3440
  },
  pickups: [
    { id: 'p_s7_vip_keycard', itemId: 'vip_office_keycard', x: 1960, y: 154, hiddenArea: true },
    { id: 'p_s7_server_stash', itemId: 'boat_noodles', bahtAmount: 300, x: 1790, y: 154, hiddenArea: true }
  ]
};

export const STAGES: Record<number, StageDef> = {
  1: STAGE_1_BANG_KHAE,
  2: STAGE_2_PHETKASEM,
  3: STAGE_3_OLD_TOWN,
  4: STAGE_4_YAOWARAT,
  5: STAGE_5_SILOM,
  6: STAGE_6_KHLONG_TOEI,
  7: STAGE_7_SUKHUMVIT_TOWER
};

export function getStageDef(stageId: number): StageDef {
  return STAGES[stageId] ?? STAGE_1_BANG_KHAE;
}
