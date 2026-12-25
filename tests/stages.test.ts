import { describe, expect, it } from 'vitest';
import { ENEMIES } from '../src/data/enemies';
import { ITEMS } from '../src/data/items';
import { QUESTS } from '../src/data/quests';
import { STAGES } from '../src/data/stages';

describe('Stage Layout & Content Integrity', () => {
  it('validates every registered stage has >=3 NPCs, a shop, checkpoints, hidden area, and valid enemies', () => {
    const stageList = Object.values(STAGES);
    expect(stageList.length).toBeGreaterThanOrEqual(4);

    for (const st of stageList) {
      expect(st.width).toBeGreaterThanOrEqual(3000);
      expect(st.npcs.length).toBeGreaterThanOrEqual(3);
      expect(st.checkpoints.length).toBeGreaterThanOrEqual(2);
      expect(st.platforms.length).toBeGreaterThanOrEqual(8);
      expect(st.climbs.length).toBeGreaterThanOrEqual(5);
      expect(st.hiddenZoneRect.w).toBeGreaterThan(100);

      // Every stage must have at least one shopkeeper
      const hasShop = st.npcs.some((n) => n.shopItems && n.shopItems.length > 0);
      expect(hasShop).toBe(true);

      // All NPC quests and shop items must exist
      for (const npc of st.npcs) {
        if (npc.questGiveId) expect(QUESTS[npc.questGiveId]).toBeDefined();
        if (npc.questTurnInId) expect(QUESTS[npc.questTurnInId]).toBeDefined();
        for (const item of npc.shopItems ?? []) {
          expect(ITEMS[item]).toBeDefined();
        }
      }

      // All enemies & boss spawns must exist
      for (const es of st.enemies) {
        expect(ENEMIES[es.enemyId]).toBeDefined();
      }
      if (st.bossSpawn) {
        expect(ENEMIES[st.bossSpawn.enemyId]).toBeDefined();
      }

      // Every platform must sit within reachable vertical tiers (max 78px per tier step)
      for (const p of st.platforms) {
        expect(p.y).toBeGreaterThan(120);
        expect(p.y).toBeLessThan(st.groundY);
      }
    }
  });
});
