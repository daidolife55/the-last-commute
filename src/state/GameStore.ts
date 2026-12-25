import { ITEMS } from '../data/items';
import { QUESTS } from '../data/quests';
import { RANDOM_EVENTS } from '../data/events';
import {
  Attributes,
  ConsumableId,
  EventChoiceDef,
  GameState,
  ItemId,
  QuestDef,
  RandomEventDef,
  WeaponId
} from '../types';

export const SAVE_STORAGE_KEY = 'the_last_commute_save_v1';
const SAVE_VERSION = 1;

export function expRequiredForLevel(level: number): number {
  return Math.round(45 + (level - 1) * 35 + Math.pow(level - 1, 1.45) * 18);
}

export function createInitialState(playerName = 'สมชาย'): GameState {
  const cleanName = playerName.trim().slice(0, 18) || 'สมชาย';
  return {
    version: SAVE_VERSION,
    playerName: cleanName,
    stageId: 1,
    checkpointId: 's1_home',
    checkpointX: 84,
    checkpointY: 344,
    hp: 100,
    maxHp: 100,
    patience: 50,
    maxPatience: 50,
    level: 1,
    exp: 0,
    expToNext: expRequiredForLevel(1),
    baht: 65,
    statPoints: 0,
    attributes: {
      strength: 1,
      hustle: 1,
      streetSmarts: 1
    },
    equippedWeapon: 'briefcase',
    ownedWeapons: ['briefcase'],
    inventory: {
      resignation_letter: 1,
      moo_ping: 2,
      herbal_inhaler: 1
    },
    quests: {
      main_resign: { status: 'active', kills: 0 }
    },
    seenEvents: [],
    collectedPickups: [],
    flags: {},
    defeatedBosses: [],
    hasDogCompanion: false,
    playTimeSec: 0
  };
}

export class GameStore {
  private state: GameState;
  private listeners = new Set<(state: GameState) => void>();

  constructor(initial?: GameState) {
    this.state = initial ? structuredClone(initial) : createInitialState();
  }

  getState(): GameState {
    return this.state;
  }

  subscribe(fn: (state: GameState) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit(): void {
    this.listeners.forEach((fn) => fn(this.state));
  }

  resetNewGame(playerName: string): void {
    this.state = createInitialState(playerName);
    this.saveToStorage();
    this.emit();
  }

  saveToStorage(): boolean {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(this.state));
        return true;
      }
    } catch {
      // ignore quota errors
    }
    return false;
  }

  static hasSavedGame(): boolean {
    try {
      if (typeof localStorage === 'undefined') return false;
      const raw = localStorage.getItem(SAVE_STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw) as Partial<GameState>;
      return typeof parsed.version === 'number' && typeof parsed.stageId === 'number';
    } catch {
      return false;
    }
  }

  loadFromStorage(): boolean {
    try {
      if (typeof localStorage === 'undefined') return false;
      const raw = localStorage.getItem(SAVE_STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw) as Partial<GameState>;
      if (typeof parsed.stageId !== 'number' || typeof parsed.playerName !== 'string') {
        return false;
      }
      const fallback = createInitialState(parsed.playerName);
      this.state = {
        ...fallback,
        ...parsed,
        attributes: { ...fallback.attributes, ...(parsed.attributes ?? {}) },
        inventory: { ...fallback.inventory, ...(parsed.inventory ?? {}) },
        quests: { ...fallback.quests, ...(parsed.quests ?? {}) },
        flags: { ...(parsed.flags ?? {}) }
      };
      this.emit();
      return true;
    } catch {
      return false;
    }
  }

  getAttackPower(): number {
    const weapon = ITEMS[this.state.equippedWeapon];
    const weaponAtk = weapon?.attackBonus ?? 8;
    return weaponAtk + this.state.attributes.strength * 4 + (this.state.level - 1) * 2;
  }

  getMoveSpeed(): number {
    return 126 + (this.state.attributes.hustle - 1) * 8;
  }

  getCritChance(): number {
    const weapon = ITEMS[this.state.equippedWeapon];
    return Math.min(0.55, (weapon?.critBonus ?? 0.04) + (this.state.attributes.hustle - 1) * 0.04);
  }

  addPlayTime(sec: number): void {
    this.state.playTimeSec += sec;
  }

  addBaht(amount: number): void {
    this.state.baht = Math.max(0, Math.round(this.state.baht + amount));
    this.emit();
  }

  heal(hpAmount: number, patienceAmount = 0): void {
    this.state.hp = Math.max(1, Math.min(this.state.maxHp, this.state.hp + hpAmount));
    this.state.patience = Math.max(0, Math.min(this.state.maxPatience, this.state.patience + patienceAmount));
    this.emit();
  }

  spendPatience(cost: number): boolean {
    if (this.state.patience < cost) return false;
    this.state.patience -= cost;
    this.emit();
    return true;
  }

  takeDamage(amount: number): { died: boolean; actual: number } {
    const actual = Math.max(1, Math.round(amount));
    this.state.hp = Math.max(0, this.state.hp - actual);
    const died = this.state.hp <= 0;
    this.emit();
    return { died, actual };
  }

  /**
   * On defeat: return to the last checkpoint, restore HP/Patience, lose a little Baht (10%, capped at 60).
   * NEVER lose quest progress, items, or EXP.
   */
  respawnAtCheckpoint(): { lostBaht: number } {
    const lostBaht = Math.min(60, Math.floor(this.state.baht * 0.1));
    this.state.baht = Math.max(0, this.state.baht - lostBaht);
    this.state.hp = this.state.maxHp;
    this.state.patience = this.state.maxPatience;
    this.saveToStorage();
    this.emit();
    return { lostBaht };
  }

  setCheckpoint(stageId: number, checkpointId: string, x: number, y: number, fullRestore = true): void {
    this.state.stageId = stageId;
    this.state.checkpointId = checkpointId;
    this.state.checkpointX = x;
    this.state.checkpointY = y;
    if (fullRestore) {
      this.state.hp = this.state.maxHp;
      this.state.patience = this.state.maxPatience;
    }
    this.saveToStorage();
    this.emit();
  }

  gainExp(amount: number): { leveledUp: boolean; newLevel: number } {
    this.state.exp += Math.max(0, Math.round(amount));
    let leveledUp = false;
    while (this.state.exp >= this.state.expToNext) {
      this.state.exp -= this.state.expToNext;
      this.state.level += 1;
      this.state.statPoints += 2;
      this.state.maxHp += 16;
      this.state.maxPatience += 8;
      this.state.hp = this.state.maxHp;
      this.state.patience = this.state.maxPatience;
      this.state.expToNext = expRequiredForLevel(this.state.level);
      leveledUp = true;
    }
    this.emit();
    return { leveledUp, newLevel: this.state.level };
  }

  allocateAttribute(attr: keyof Attributes): boolean {
    if (this.state.statPoints <= 0) return false;
    this.state.statPoints -= 1;
    this.state.attributes[attr] += 1;
    if (attr === 'strength') {
      this.state.maxHp += 6;
      this.state.hp += 6;
    } else if (attr === 'streetSmarts') {
      this.state.maxPatience += 5;
      this.state.patience += 5;
    }
    this.emit();
    return true;
  }

  getItemCount(itemId: ItemId): number {
    return this.state.inventory[itemId] ?? 0;
  }

  giveItem(itemId: ItemId, count = 1): void {
    const def = ITEMS[itemId];
    if (def.category === 'weapon') {
      const wid = itemId as WeaponId;
      if (!this.state.ownedWeapons.includes(wid)) {
        this.state.ownedWeapons.push(wid);
      }
      this.state.equippedWeapon = wid;
    } else {
      this.state.inventory[itemId] = (this.state.inventory[itemId] ?? 0) + count;
    }
    this.refreshQuestReadiness();
    this.emit();
  }

  useConsumable(itemId: ConsumableId): boolean {
    const current = this.getItemCount(itemId);
    if (current <= 0) return false;
    const def = ITEMS[itemId];
    if (def.category !== 'consumable') return false;
    this.state.inventory[itemId] = current - 1;
    if ((this.state.inventory[itemId] ?? 0) <= 0) {
      delete this.state.inventory[itemId];
    }
    this.state.hp = Math.min(this.state.maxHp, this.state.hp + (def.healHp ?? 0));
    this.state.patience = Math.min(
      this.state.maxPatience,
      this.state.patience + (def.healPatience ?? 0)
    );
    this.emit();
    return true;
  }

  equipWeapon(weaponId: WeaponId): boolean {
    if (!this.state.ownedWeapons.includes(weaponId)) return false;
    this.state.equippedWeapon = weaponId;
    this.emit();
    return true;
  }

  buyItem(itemId: ItemId): { ok: boolean; reason?: 'no_baht' | 'owned' } {
    const def = ITEMS[itemId];
    if (def.category === 'weapon' && this.state.ownedWeapons.includes(itemId as WeaponId)) {
      return { ok: false, reason: 'owned' };
    }
    if (this.state.baht < def.price) {
      return { ok: false, reason: 'no_baht' };
    }
    this.state.baht -= def.price;
    this.giveItem(itemId, 1);
    this.saveToStorage();
    return { ok: true };
  }

  setFlag(flag: string, value = true): void {
    this.state.flags[flag] = value;
    if (flag === 'adopted_soi_dog' && value) {
      this.state.hasDogCompanion = true;
    }
    this.refreshQuestReadiness();
    this.emit();
  }

  hasFlag(flag: string): boolean {
    return Boolean(this.state.flags[flag]);
  }

  markPickupCollected(pickupId: string): void {
    if (!this.state.collectedPickups.includes(pickupId)) {
      this.state.collectedPickups.push(pickupId);
    }
  }

  isPickupCollected(pickupId: string): boolean {
    return this.state.collectedPickups.includes(pickupId);
  }

  markBossDefeated(bossId: string): void {
    if (!this.state.defeatedBosses.includes(bossId)) {
      this.state.defeatedBosses.push(bossId);
      this.saveToStorage();
      this.emit();
    }
  }

  isBossDefeated(bossId: string): boolean {
    return this.state.defeatedBosses.includes(bossId);
  }

  // ==========================================================================
  // QUEST LOGIC
  // ==========================================================================
  getQuestStatus(questId: string): 'available' | 'active' | 'ready' | 'completed' {
    return this.state.quests[questId]?.status ?? 'available';
  }

  acceptQuest(questId: string): boolean {
    const def = QUESTS[questId];
    if (!def) return false;
    const cur = this.getQuestStatus(questId);
    if (cur !== 'available') return false;
    this.state.quests[questId] = {
      status: 'active',
      kills: 0,
      timerRemainingSec: def.timeLimitSec
    };
    if (questId === 'sq07_hot_noodles') {
      this.state.inventory.hot_yaowarat_noodles = 1;
    }
    if (questId === 'sq05_lost_tourist') {
      this.state.inventory.tourist_flag = 1;
    }
    this.refreshQuestReadiness();
    this.saveToStorage();
    this.emit();
    return true;
  }

  recordEnemyDefeat(enemyId: string): void {
    let changed = false;
    for (const [qid, prog] of Object.entries(this.state.quests)) {
      if (prog.status !== 'active') continue;
      const def = QUESTS[qid];
      if (def?.requiredEnemyId === enemyId) {
        prog.kills += 1;
        changed = true;
      }
    }
    if (changed) {
      this.refreshQuestReadiness();
      this.emit();
    }
  }

  tickQuestTimers(dtSec: number): string[] {
    const expired: string[] = [];
    for (const [qid, prog] of Object.entries(this.state.quests)) {
      if (prog.status === 'active' && typeof prog.timerRemainingSec === 'number') {
        prog.timerRemainingSec = Math.max(0, prog.timerRemainingSec - dtSec);
        if (prog.timerRemainingSec <= 0) {
          // Allow retry from giver without permanent lock!
          delete this.state.quests[qid];
          if (qid === 'sq07_hot_noodles') {
            delete this.state.inventory.hot_yaowarat_noodles;
          }
          expired.push(qid);
        }
      }
    }
    if (expired.length > 0) this.emit();
    return expired;
  }

  refreshQuestReadiness(): void {
    for (const [qid, prog] of Object.entries(this.state.quests)) {
      if (prog.status !== 'active' && prog.status !== 'ready') continue;
      const def = QUESTS[qid];
      if (!def || def.type === 'main') continue;

      let ready = true;
      if (def.requiredItemId && this.getItemCount(def.requiredItemId) <= 0) {
        ready = false;
      }
      if (def.requiredEnemyId && prog.kills < (def.requiredEnemyCount ?? 1)) {
        ready = false;
      }
      if (def.requiredFlag && !this.hasFlag(def.requiredFlag)) {
        ready = false;
      }
      prog.status = ready ? 'ready' : 'active';
    }
  }

  completeQuest(questId: string): { ok: boolean; def?: QuestDef; leveledUp?: boolean } {
    const def = QUESTS[questId];
    const prog = this.state.quests[questId];
    if (!def || !prog) return { ok: false };
    this.refreshQuestReadiness();
    if (prog.status !== 'ready') return { ok: false };

    if (def.requiredItemId) {
      const cur = this.getItemCount(def.requiredItemId);
      if (cur > 1) {
        this.state.inventory[def.requiredItemId] = cur - 1;
      } else {
        delete this.state.inventory[def.requiredItemId];
      }
    }

    prog.status = 'completed';
    this.state.baht += def.rewardBaht;
    if (def.rewardItemId) {
      this.giveItem(def.rewardItemId, 1);
    }
    if (def.rewardFlag) {
      this.state.flags[def.rewardFlag] = true;
    }
    const { leveledUp } = this.gainExp(def.rewardExp);
    this.saveToStorage();
    this.emit();
    return { ok: true, def, leveledUp };
  }

  getCompletedSideQuestCount(): number {
    return Object.entries(this.state.quests).filter(
      ([qid, p]) => qid !== 'main_resign' && p.status === 'completed'
    ).length;
  }

  // ==========================================================================
  // WEIGHTED RANDOM EVENT SYSTEM (No repeat until >= 75% of eligible pool seen)
  // ==========================================================================
  pickNextRandomEvent(rng: () => number = Math.random): RandomEventDef | null {
    const stageId = this.state.stageId;
    const eligible = RANDOM_EVENTS.filter((ev) => {
      if (ev.minStage !== undefined && stageId < ev.minStage) return false;
      if (ev.maxStage !== undefined && stageId > ev.maxStage) return false;
      return true;
    });
    if (eligible.length === 0) return null;

    const resetThreshold = Math.max(1, Math.ceil(eligible.length * 0.75));
    const seenEligibleCount = eligible.filter((e) => this.state.seenEvents.includes(e.id)).length;
    if (seenEligibleCount >= resetThreshold) {
      // Keep only the very last event to prevent back-to-back duplicate on deck reset
      const last = this.state.seenEvents[this.state.seenEvents.length - 1];
      this.state.seenEvents = last ? [last] : [];
    }

    const unseen = eligible.filter((e) => !this.state.seenEvents.includes(e.id));
    const pool = unseen.length > 0 ? unseen : eligible;
    const totalWeight = pool.reduce((acc, ev) => acc + ev.weight, 0);
    let roll = rng() * totalWeight;
    let chosen = pool[pool.length - 1]!;
    for (const ev of pool) {
      roll -= ev.weight;
      if (roll <= 0) {
        chosen = ev;
        break;
      }
    }
    this.state.seenEvents.push(chosen.id);
    this.emit();
    return chosen;
  }

  canSelectEventChoice(choice: EventChoiceDef): boolean {
    if (
      choice.minStreetSmarts !== undefined &&
      this.state.attributes.streetSmarts < choice.minStreetSmarts
    ) {
      return false;
    }
    if (choice.minBaht !== undefined && this.state.baht < choice.minBaht) {
      return false;
    }
    return true;
  }

  applyEventChoice(choice: EventChoiceDef): string {
    const out = choice.outcome;
    if (out.bahtDelta) {
      this.state.baht = Math.max(0, this.state.baht + out.bahtDelta);
    }
    if (out.hpDelta) {
      // Event damage never insta-kills below 1 HP
      this.state.hp = Math.max(1, Math.min(this.state.maxHp, this.state.hp + out.hpDelta));
    }
    if (out.patienceDelta) {
      this.state.patience = Math.max(
        0,
        Math.min(this.state.maxPatience, this.state.patience + out.patienceDelta)
      );
    }
    if (out.giveItemId) {
      this.giveItem(out.giveItemId, 1);
    }
    if (out.setFlag) {
      this.setFlag(out.setFlag, true);
    }
    if (out.expDelta) {
      this.gainExp(out.expDelta);
    }
    this.saveToStorage();
    this.emit();
    return out.resultKey;
  }
}
