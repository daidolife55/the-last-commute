import { beforeEach, describe, expect, it } from 'vitest';
import { evaluateEnding } from '../src/data/endings';
import { RANDOM_EVENTS } from '../src/data/events';
import { QUEST_LIST } from '../src/data/quests';
import enData from '../src/i18n/en.json';
import { flattenKeys } from '../src/i18n/i18n';
import thData from '../src/i18n/th.json';
import { GameStore, SAVE_STORAGE_KEY } from '../src/state/GameStore';

// Simple in-memory localStorage mock for Node test environment
const memStore = new Map<string, string>();
(globalThis as unknown as { localStorage: Storage }).localStorage = {
  get length() {
    return memStore.size;
  },
  clear() {
    memStore.clear();
  },
  getItem(k: string) {
    return memStore.get(k) ?? null;
  },
  key(i: number) {
    return Array.from(memStore.keys())[i] ?? null;
  },
  removeItem(k: string) {
    memStore.delete(k);
  },
  setItem(k: string, v: string) {
    memStore.set(k, v);
  }
};

describe('RPG Systems, Quests, Save/Load, Events & Localization', () => {
  beforeEach(() => {
    memStore.clear();
  });

  it('maintains 100% matching localization keys across th.json and en.json', () => {
    const thKeys = flattenKeys(thData as Record<string, unknown>);
    const enKeys = flattenKeys(enData as Record<string, unknown>);
    expect(thKeys).toEqual(enKeys);
    expect(thKeys.length).toBeGreaterThan(220);
  });

  it('defines 1 main quest and at least 10 side quests', () => {
    const main = QUEST_LIST.filter((q) => q.type === 'main');
    const side = QUEST_LIST.filter((q) => q.type !== 'main');
    expect(main.length).toBe(1);
    expect(side.length).toBeGreaterThanOrEqual(10);
  });

  it('completes fetch and chase quests properly and never loses quest progress on defeat', () => {
    const store = new GameStore();
    store.resetNewGame('สมชาย');

    expect(store.getQuestStatus('sq01_mum_lottery')).toBe('available');
    expect(store.acceptQuest('sq01_mum_lottery')).toBe(true);
    expect(store.getQuestStatus('sq01_mum_lottery')).toBe('active');

    // Pick up Mum's lottery ticket -> automatically becomes ready!
    store.giveItem('mum_lottery_ticket', 1);
    expect(store.getQuestStatus('sq01_mum_lottery')).toBe('ready');

    // Simulate defeat before turning in: loses 10% Baht, NEVER loses quest readiness or ticket!
    store.addBaht(135); // 65 + 135 = 200 Baht
    store.takeDamage(999);
    const { lostBaht } = store.respawnAtCheckpoint();
    expect(lostBaht).toBe(20);
    expect(store.getState().baht).toBe(180);
    expect(store.getState().hp).toBe(store.getState().maxHp);
    expect(store.getQuestStatus('sq01_mum_lottery')).toBe('ready');

    const res = store.completeQuest('sq01_mum_lottery');
    expect(res.ok).toBe(true);
    expect(store.getQuestStatus('sq01_mum_lottery')).toBe('completed');
    expect(store.getItemCount('mum_lottery_ticket')).toBe(0);
    expect(store.hasFlag('helped_mum_lottery')).toBe(true);
  });

  it('saves to localStorage and restores full state on Continue', () => {
    const storeA = new GameStore();
    storeA.resetNewGame('ก้องเกียรติ');
    storeA.addBaht(250);
    storeA.buyItem('umbrella');
    storeA.setCheckpoint(1, 's1_market_shrine', 1620, 392);
    storeA.acceptQuest('sq02_market_pigeons');
    storeA.recordEnemyDefeat('angry_pigeon');
    storeA.recordEnemyDefeat('angry_pigeon');
    storeA.saveToStorage();

    expect(GameStore.hasSavedGame()).toBe(true);
    expect(memStore.has(SAVE_STORAGE_KEY)).toBe(true);

    const storeB = new GameStore();
    expect(storeB.loadFromStorage()).toBe(true);
    const st = storeB.getState();
    expect(st.playerName).toBe('ก้องเกียรติ');
    expect(st.equippedWeapon).toBe('umbrella');
    expect(st.checkpointId).toBe('s1_market_shrine');
    expect(st.quests.sq02_market_pigeons?.kills).toBe(2);
  });

  it('draws at least 10 unique random events without repeating until 75% of the pool is seen', () => {
    expect(RANDOM_EVENTS.length).toBeGreaterThanOrEqual(12);
    const store = new GameStore();
    const firstTen = new Set<string>();
    let seed = 0.13;
    const rng = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };

    for (let i = 0; i < 10; i++) {
      const ev = store.pickNextRandomEvent(rng);
      expect(ev).not.toBeNull();
      firstTen.add(ev!.id);
    }
    expect(firstTen.size).toBe(10);
  });

  it('evaluates all 4 endings accurately based on choices, flags, quests, and Baht', () => {
    const store = new GameStore();
    store.allocateAttribute('streetSmarts'); // ensure test checks attributes cleanly
    store.gainExp(500);
    store.allocateAttribute('streetSmarts');

    // 1. Proud Resignation
    expect(evaluateEnding(store.getState(), 'resign').id).toBe('resign_proudly');

    // 2. Promoted by Mistake
    expect(evaluateEnding(store.getState(), 'accept_vp').id).toBe('promoted_by_mistake');

    // 3. Moo Ping Mogul
    store.setFlag('learned_mooping_secret', true);
    store.addBaht(600);
    expect(evaluateEnding(store.getState(), 'mooping').id).toBe('moo_ping_mogul');

    // 4. Secret Ending: Soi Dog + Whistleblower + Freed Intern + >= 6 side quests
    store.setFlag('adopted_soi_dog', true);
    store.setFlag('whistleblower_hero', true);
    store.setFlag('freed_office_intern', true);
    const sideIds = [
      'sq01_mum_lottery',
      'sq02_market_pigeons',
      'sq03_win_vest',
      'sq04_bus_puzzle',
      'sq05_lost_tourist',
      'sq06_gem_scam_choice'
    ];
    for (const qid of sideIds) {
      store.getState().quests[qid] = { status: 'completed', kills: 0 };
    }
    expect(evaluateEnding(store.getState(), 'resign').id).toBe('secret_dog_union');
  });

  it('completes every single one of the 11 side quests cleanly through its real objective', () => {
    const store = new GameStore();
    const sideQuests = QUEST_LIST.filter((q) => q.type !== 'main');
    expect(sideQuests.length).toBe(11);

    for (const q of sideQuests) {
      expect(store.acceptQuest(q.id)).toBe(true);
      if (q.requiredItemId && store.getItemCount(q.requiredItemId) === 0) {
        store.giveItem(q.requiredItemId, 1);
      }
      if (q.requiredEnemyId && q.requiredEnemyCount) {
        for (let i = 0; i < q.requiredEnemyCount; i++) {
          store.recordEnemyDefeat(q.requiredEnemyId);
        }
      }
      if (q.requiredFlag) {
        store.setFlag(q.requiredFlag, true);
      }
      expect(store.getQuestStatus(q.id)).toBe('ready');
      const done = store.completeQuest(q.id);
      expect(done.ok).toBe(true);
      expect(store.getQuestStatus(q.id)).toBe('completed');
    }
    expect(store.getCompletedSideQuestCount()).toBe(11);
  });
});
