import { QuestDef } from '../types';

export const QUESTS: Record<string, QuestDef> = {
  // MAIN QUEST LINE
  main_resign: {
    id: 'main_resign',
    type: 'main',
    stageId: 1,
    giverNpcId: 'npc_mum',
    turnInNpcId: 'director_defeated',
    titleKey: 'quests.main_resign.title',
    summaryKey: 'quests.main_resign.summary',
    activeGoalKey: 'quests.main_resign.goal_s1',
    readyGoalKey: 'quests.main_resign.ready',
    rewardBaht: 0,
    rewardExp: 300
  },

  // 11 SIDE QUESTS (Fetch, Chase, Escort, Delivery, Puzzle, Choice)
  // SQ1 (Stage 1 - Fetch): Mum's Lost Lottery Ticket
  sq01_mum_lottery: {
    id: 'sq01_mum_lottery',
    type: 'fetch',
    stageId: 1,
    giverNpcId: 'npc_mum',
    turnInNpcId: 'npc_mum',
    titleKey: 'quests.sq01_mum_lottery.title',
    summaryKey: 'quests.sq01_mum_lottery.summary',
    activeGoalKey: 'quests.sq01_mum_lottery.activeGoal',
    readyGoalKey: 'quests.sq01_mum_lottery.readyGoal',
    requiredItemId: 'mum_lottery_ticket',
    rewardBaht: 90,
    rewardExp: 55,
    rewardItemId: 'moo_ping',
    rewardFlag: 'helped_mum_lottery'
  },

  // SQ2 (Stage 1 - Chase/Clear): Clear Angry Pigeons from Auntie Noi's Grill
  sq02_market_pigeons: {
    id: 'sq02_market_pigeons',
    type: 'chase',
    stageId: 1,
    giverNpcId: 'npc_auntie_noi',
    turnInNpcId: 'npc_auntie_noi',
    titleKey: 'quests.sq02_market_pigeons.title',
    summaryKey: 'quests.sq02_market_pigeons.summary',
    activeGoalKey: 'quests.sq02_market_pigeons.activeGoal',
    readyGoalKey: 'quests.sq02_market_pigeons.readyGoal',
    requiredEnemyId: 'angry_pigeon',
    requiredEnemyCount: 3,
    rewardBaht: 75,
    rewardExp: 50,
    rewardItemId: 'golden_skewer_recipe',
    rewardFlag: 'learned_mooping_secret'
  },

  // SQ3 (Stage 2 - Chase/Fetch): Help Motorbike Taxi Uncle Win Back His Orange Vest
  sq03_win_vest: {
    id: 'sq03_win_vest',
    type: 'chase',
    stageId: 2,
    giverNpcId: 'npc_win_tha_phra',
    turnInNpcId: 'npc_win_tha_phra',
    titleKey: 'quests.sq03_win_vest.title',
    summaryKey: 'quests.sq03_win_vest.summary',
    activeGoalKey: 'quests.sq03_win_vest.activeGoal',
    readyGoalKey: 'quests.sq03_win_vest.readyGoal',
    requiredItemId: 'win_orange_vest',
    rewardBaht: 120,
    rewardExp: 80,
    rewardItemId: 'thai_tea',
    rewardFlag: 'win_brotherhood_ally'
  },

  // SQ4 (Stage 2 - Puzzle): Decode the Tha Phra Bus Route Sign Riddle
  sq04_bus_puzzle: {
    id: 'sq04_bus_puzzle',
    type: 'puzzle',
    stageId: 2,
    giverNpcId: 'npc_commuter_student',
    turnInNpcId: 'npc_commuter_student',
    titleKey: 'quests.sq04_bus_puzzle.title',
    summaryKey: 'quests.sq04_bus_puzzle.summary',
    activeGoalKey: 'quests.sq04_bus_puzzle.activeGoal',
    readyGoalKey: 'quests.sq04_bus_puzzle.readyGoal',
    requiredFlag: 'solved_bus_riddle',
    rewardBaht: 100,
    rewardExp: 75,
    rewardItemId: 'herbal_inhaler'
  },

  // SQ5 (Stage 3 - Escort): Reunite Lost Backpacker Kevin with His Tour Group Flag
  sq05_lost_tourist: {
    id: 'sq05_lost_tourist',
    type: 'escort',
    stageId: 3,
    giverNpcId: 'npc_lost_tourist',
    turnInNpcId: 'npc_tour_guide',
    titleKey: 'quests.sq05_lost_tourist.title',
    summaryKey: 'quests.sq05_lost_tourist.summary',
    activeGoalKey: 'quests.sq05_lost_tourist.activeGoal',
    readyGoalKey: 'quests.sq05_lost_tourist.readyGoal',
    requiredItemId: 'tourist_flag',
    rewardBaht: 150,
    rewardExp: 105,
    rewardItemId: 'boat_noodles',
    rewardFlag: 'saved_tourist_from_scam'
  },

  // SQ6 (Stage 3 - Choice): Expose or Troll the Fake Gem Shop Tout
  sq06_gem_scam_choice: {
    id: 'sq06_gem_scam_choice',
    type: 'choice',
    stageId: 3,
    giverNpcId: 'npc_oldtown_tailor',
    turnInNpcId: 'npc_oldtown_tailor',
    titleKey: 'quests.sq06_gem_scam_choice.title',
    summaryKey: 'quests.sq06_gem_scam_choice.summary',
    activeGoalKey: 'quests.sq06_gem_scam_choice.activeGoal',
    readyGoalKey: 'quests.sq06_gem_scam_choice.readyGoal',
    requiredEnemyId: 'gem_tout',
    requiredEnemyCount: 3,
    rewardBaht: 140,
    rewardExp: 95,
    rewardFlag: 'exposed_gem_ring'
  },

  // SQ7 (Stage 4 - Timed Delivery): Deliver Piping-Hot Yaowarat Noodles Before They Get Cold!
  sq07_hot_noodles: {
    id: 'sq07_hot_noodles',
    type: 'delivery',
    stageId: 4,
    giverNpcId: 'npc_yaowarat_chef',
    turnInNpcId: 'npc_rooftop_watchman',
    titleKey: 'quests.sq07_hot_noodles.title',
    summaryKey: 'quests.sq07_hot_noodles.summary',
    activeGoalKey: 'quests.sq07_hot_noodles.activeGoal',
    readyGoalKey: 'quests.sq07_hot_noodles.readyGoal',
    requiredItemId: 'hot_yaowarat_noodles',
    timeLimitSec: 75,
    rewardBaht: 190,
    rewardExp: 130,
    rewardItemId: 'boat_noodles',
    rewardFlag: 'yaowarat_chef_partner'
  },

  // SQ8 (Stage 4 - Choice/Ghost): Appease the Hungry Ghost of Soi Texas
  sq08_hungry_spirit: {
    id: 'sq08_hungry_spirit',
    type: 'chase',
    stageId: 4,
    giverNpcId: 'npc_incense_granny',
    turnInNpcId: 'npc_incense_granny',
    titleKey: 'quests.sq08_hungry_spirit.title',
    summaryKey: 'quests.sq08_hungry_spirit.summary',
    activeGoalKey: 'quests.sq08_hungry_spirit.activeGoal',
    readyGoalKey: 'quests.sq08_hungry_spirit.readyGoal',
    requiredEnemyId: 'hungry_ghost',
    requiredEnemyCount: 2,
    rewardBaht: 170,
    rewardExp: 125,
    rewardItemId: 'herbal_inhaler'
  },

  // SQ9 (Stage 5 - Puzzle/Choice): Audit the Absurd 48,000-Baht Neon Bar Bill
  sq09_bar_bill_puzzle: {
    id: 'sq09_bar_bill_puzzle',
    type: 'puzzle',
    stageId: 5,
    giverNpcId: 'npc_broke_expat',
    turnInNpcId: 'npc_broke_expat',
    titleKey: 'quests.sq09_bar_bill_puzzle.title',
    summaryKey: 'quests.sq09_bar_bill_puzzle.summary',
    activeGoalKey: 'quests.sq09_bar_bill_puzzle.activeGoal',
    readyGoalKey: 'quests.sq09_bar_bill_puzzle.readyGoal',
    requiredFlag: 'solved_bar_bill_math',
    rewardBaht: 220,
    rewardExp: 155,
    rewardFlag: 'silom_bill_auditor'
  },

  // SQ10 (Stage 6 - Fetch): Recover the Waterproof Civic Budget Ledger in the Flood
  sq10_flood_ledger: {
    id: 'sq10_flood_ledger',
    type: 'fetch',
    stageId: 6,
    giverNpcId: 'npc_civic_reporter',
    turnInNpcId: 'npc_civic_reporter',
    titleKey: 'quests.sq10_flood_ledger.title',
    summaryKey: 'quests.sq10_flood_ledger.summary',
    activeGoalKey: 'quests.sq10_flood_ledger.activeGoal',
    readyGoalKey: 'quests.sq10_flood_ledger.readyGoal',
    requiredItemId: 'audit_ledger',
    rewardBaht: 260,
    rewardExp: 190,
    rewardFlag: 'whistleblower_hero'
  },

  // SQ11 (Stage 7 - Choice/Fetch): Free the Unpaid Intern from Endless Meeting Room B
  sq11_free_intern: {
    id: 'sq11_free_intern',
    type: 'fetch',
    stageId: 7,
    giverNpcId: 'npc_trapped_intern',
    turnInNpcId: 'npc_trapped_intern',
    titleKey: 'quests.sq11_free_intern.title',
    summaryKey: 'quests.sq11_free_intern.summary',
    activeGoalKey: 'quests.sq11_free_intern.activeGoal',
    readyGoalKey: 'quests.sq11_free_intern.readyGoal',
    requiredItemId: 'vip_office_keycard',
    rewardBaht: 300,
    rewardExp: 230,
    rewardItemId: 'boat_noodles',
    rewardFlag: 'freed_office_intern'
  }
};

export const QUEST_LIST: QuestDef[] = Object.values(QUESTS);
