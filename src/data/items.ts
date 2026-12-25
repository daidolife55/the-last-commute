import { ItemDef, ItemId, WeaponId } from '../types';

export const ITEMS: Record<ItemId, ItemDef> = {
  // Weapons
  briefcase: {
    id: 'briefcase',
    category: 'weapon',
    nameKey: 'items.briefcase.name',
    descKey: 'items.briefcase.desc',
    iconFrame: 0,
    price: 0,
    attackBonus: 8,
    rangeBonus: 0,
    critBonus: 0.04
  },
  umbrella: {
    id: 'umbrella',
    category: 'weapon',
    nameKey: 'items.umbrella.name',
    descKey: 'items.umbrella.desc',
    iconFrame: 1,
    price: 110,
    attackBonus: 14,
    rangeBonus: 10,
    critBonus: 0.08
  },
  chair_leg: {
    id: 'chair_leg',
    category: 'weapon',
    nameKey: 'items.chair_leg.name',
    descKey: 'items.chair_leg.desc',
    iconFrame: 2,
    price: 260,
    attackBonus: 22,
    rangeBonus: 6,
    critBonus: 0.12
  },
  giant_stapler: {
    id: 'giant_stapler',
    category: 'weapon',
    nameKey: 'items.giant_stapler.name',
    descKey: 'items.giant_stapler.desc',
    iconFrame: 3,
    price: 480,
    attackBonus: 34,
    rangeBonus: 14,
    critBonus: 0.18
  },

  // Healing consumables
  moo_ping: {
    id: 'moo_ping',
    category: 'consumable',
    nameKey: 'items.moo_ping.name',
    descKey: 'items.moo_ping.desc',
    iconFrame: 4,
    price: 25,
    healHp: 35,
    healPatience: 0
  },
  thai_tea: {
    id: 'thai_tea',
    category: 'consumable',
    nameKey: 'items.thai_tea.name',
    descKey: 'items.thai_tea.desc',
    iconFrame: 5,
    price: 30,
    healHp: 15,
    healPatience: 30
  },
  boat_noodles: {
    id: 'boat_noodles',
    category: 'consumable',
    nameKey: 'items.boat_noodles.name',
    descKey: 'items.boat_noodles.desc',
    iconFrame: 6,
    price: 55,
    healHp: 75,
    healPatience: 20
  },
  herbal_inhaler: {
    id: 'herbal_inhaler',
    category: 'consumable',
    nameKey: 'items.herbal_inhaler.name',
    descKey: 'items.herbal_inhaler.desc',
    iconFrame: 7,
    price: 40,
    healHp: 20,
    healPatience: 45,
    cureSlow: true
  },

  // Key / Quest items
  resignation_letter: {
    id: 'resignation_letter',
    category: 'key',
    nameKey: 'items.resignation_letter.name',
    descKey: 'items.resignation_letter.desc',
    iconFrame: 8,
    price: 0
  },
  mum_lottery_ticket: {
    id: 'mum_lottery_ticket',
    category: 'key',
    nameKey: 'items.mum_lottery_ticket.name',
    descKey: 'items.mum_lottery_ticket.desc',
    iconFrame: 9,
    price: 0
  },
  win_orange_vest: {
    id: 'win_orange_vest',
    category: 'key',
    nameKey: 'items.win_orange_vest.name',
    descKey: 'items.win_orange_vest.desc',
    iconFrame: 10,
    price: 0
  },
  hot_yaowarat_noodles: {
    id: 'hot_yaowarat_noodles',
    category: 'key',
    nameKey: 'items.hot_yaowarat_noodles.name',
    descKey: 'items.hot_yaowarat_noodles.desc',
    iconFrame: 6,
    price: 0
  },
  tourist_flag: {
    id: 'tourist_flag',
    category: 'key',
    nameKey: 'items.tourist_flag.name',
    descKey: 'items.tourist_flag.desc',
    iconFrame: 11,
    price: 0
  },
  audit_ledger: {
    id: 'audit_ledger',
    category: 'key',
    nameKey: 'items.audit_ledger.name',
    descKey: 'items.audit_ledger.desc',
    iconFrame: 12,
    price: 0
  },
  golden_skewer_recipe: {
    id: 'golden_skewer_recipe',
    category: 'key',
    nameKey: 'items.golden_skewer_recipe.name',
    descKey: 'items.golden_skewer_recipe.desc',
    iconFrame: 4,
    price: 0
  },
  vip_office_keycard: {
    id: 'vip_office_keycard',
    category: 'key',
    nameKey: 'items.vip_office_keycard.name',
    descKey: 'items.vip_office_keycard.desc',
    iconFrame: 13,
    price: 0
  }
};

export const WEAPON_ORDER: WeaponId[] = ['briefcase', 'umbrella', 'chair_leg', 'giant_stapler'];
