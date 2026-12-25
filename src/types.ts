export type WeaponId = 'briefcase' | 'umbrella' | 'chair_leg' | 'giant_stapler';

export type SkillId = 'briefcase_spin' | 'overtime_rage' | 'passive_email';

export type ConsumableId = 'moo_ping' | 'thai_tea' | 'boat_noodles' | 'herbal_inhaler';

export type KeyItemId =
  | 'resignation_letter'
  | 'mum_lottery_ticket'
  | 'win_orange_vest'
  | 'hot_yaowarat_noodles'
  | 'tourist_flag'
  | 'audit_ledger'
  | 'golden_skewer_recipe'
  | 'vip_office_keycard';

export type ItemId = WeaponId | ConsumableId | KeyItemId;

export type ItemCategory = 'weapon' | 'consumable' | 'key';

export interface ItemDef {
  id: ItemId;
  category: ItemCategory;
  nameKey: string;
  descKey: string;
  iconFrame: number;
  price: number;
  attackBonus?: number;
  rangeBonus?: number;
  critBonus?: number;
  healHp?: number;
  healPatience?: number;
  cureSlow?: boolean;
}

export interface SkillDef {
  id: SkillId;
  nameKey: string;
  descKey: string;
  keyHint: 'A' | 'S' | 'D';
  patienceCost: number;
  cooldownMs: number;
  unlockLevel: number;
  damageMultiplier: number;
}

export interface Attributes {
  strength: number;
  hustle: number;
  streetSmarts: number;
}

export type QuestType = 'main' | 'fetch' | 'chase' | 'escort' | 'delivery' | 'puzzle' | 'choice';

export type QuestStatus = 'available' | 'active' | 'ready' | 'completed';

export interface QuestDef {
  id: string;
  type: QuestType;
  stageId: number;
  giverNpcId: string;
  turnInNpcId: string;
  titleKey: string;
  summaryKey: string;
  activeGoalKey: string;
  readyGoalKey: string;
  requiredItemId?: ItemId;
  requiredEnemyId?: string;
  requiredEnemyCount?: number;
  requiredFlag?: string;
  timeLimitSec?: number;
  rewardBaht: number;
  rewardExp: number;
  rewardItemId?: ItemId;
  rewardFlag?: string;
}

export interface QuestProgress {
  status: QuestStatus;
  kills: number;
  timerRemainingSec?: number;
  choiceTaken?: string;
}

export interface EventChoiceOutcome {
  resultKey: string;
  bahtDelta?: number;
  hpDelta?: number;
  patienceDelta?: number;
  expDelta?: number;
  giveItemId?: ItemId;
  setFlag?: string;
}

export interface EventChoiceDef {
  id: string;
  labelKey: string;
  minStreetSmarts?: number;
  minBaht?: number;
  outcome: EventChoiceOutcome;
}

export interface RandomEventDef {
  id: string;
  weight: number;
  minStage?: number;
  maxStage?: number;
  titleKey: string;
  bodyKey: string;
  portraitFrame: number;
  choices: EventChoiceDef[];
}

export type EnemyBehavior =
  | 'chaser'
  | 'swooper'
  | 'squirter'
  | 'rider'
  | 'thrower'
  | 'charmer'
  | 'ghost'
  | 'miniboss_snatcher'
  | 'miniboss_turbo'
  | 'miniboss_madam'
  | 'boss_governor'
  | 'boss_director';

export interface EnemyDef {
  id: string;
  nameKey: string;
  spriteRow: number;
  width: number;
  height: number;
  maxHp: number;
  attack: number;
  speed: number;
  expReward: number;
  bahtMin: number;
  bahtMax: number;
  behavior: EnemyBehavior;
  isHuman: boolean;
  isBoss?: boolean;
  dropItemId?: ConsumableId;
  dropChance?: number;
  stealsBaht?: number;
}

export interface PlatformSpec {
  x: number;
  y: number;
  tiles: number;
  tileFrame: number;
  thin?: boolean;
}

export interface ClimbSpec {
  x: number;
  yTop: number;
  yBottom: number;
  kind: 'ladder' | 'cable';
}

export interface NpcPlacement {
  id: string;
  nameKey: string;
  x: number;
  y: number;
  spriteFrame: number;
  portraitFrame: number;
  dialogueKeys: string[];
  afterQuestDialogueKeys?: string[];
  shopItems?: ItemId[];
  questGiveId?: string;
  questTurnInId?: string;
  setsFlagOnTalk?: string;
  streetSmartsBonusKey?: string;
  streetSmartsMin?: number;
  puzzleChoices?: {
    promptKey: string;
    options: { labelKey: string; correct: boolean; replyKey: string; setFlag?: string }[];
  };
}

export interface EnemySpawnSpec {
  enemyId: string;
  x: number;
  y: number;
  patrolMinX: number;
  patrolMaxX: number;
}

export interface PickupPlacement {
  id: string;
  itemId: ItemId;
  x: number;
  y: number;
  bahtAmount?: number;
  hiddenArea?: boolean;
  requiresQuestActive?: string;
}

export interface StageDef {
  id: number;
  slug: string;
  nameKey: string;
  subtitleKey: string;
  bgmTrack: string;
  width: number;
  height: number;
  groundY: number;
  groundTile: number;
  subGroundTile: number;
  parallaxKeys: [string, string, string, string];
  spawnX: number;
  spawnY: number;
  checkpoints: { id: string; x: number; y: number }[];
  exitX: number;
  exitY: number;
  hiddenZoneRect: { x: number; y: number; w: number; h: number; labelKey: string };
  platforms: PlatformSpec[];
  climbs: ClimbSpec[];
  npcs: NpcPlacement[];
  enemies: EnemySpawnSpec[];
  pickups: PickupPlacement[];
  bossSpawn?: EnemySpawnSpec;
  hasTukTukSection?: boolean;
  floodWaterY?: number;
}

export interface GameState {
  version: number;
  playerName: string;
  stageId: number;
  checkpointId: string;
  checkpointX: number;
  checkpointY: number;
  hp: number;
  maxHp: number;
  patience: number;
  maxPatience: number;
  level: number;
  exp: number;
  expToNext: number;
  baht: number;
  statPoints: number;
  attributes: Attributes;
  equippedWeapon: WeaponId;
  ownedWeapons: WeaponId[];
  inventory: Partial<Record<ItemId, number>>;
  quests: Record<string, QuestProgress>;
  seenEvents: string[];
  collectedPickups: string[];
  flags: Record<string, boolean>;
  defeatedBosses: string[];
  hasDogCompanion: boolean;
  playTimeSec: number;
}
