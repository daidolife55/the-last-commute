import { GameState } from '../types';

export type EndingId =
  | 'secret_dog_union'
  | 'moo_ping_mogul'
  | 'promoted_by_mistake'
  | 'resign_proudly';

export interface EndingDef {
  id: EndingId;
  titleKey: string;
  subtitleKey: string;
  bodyKey: string;
  badgeColor: string;
}

export const ENDINGS: Record<EndingId, EndingDef> = {
  secret_dog_union: {
    id: 'secret_dog_union',
    titleKey: 'endings.secret_dog_union.title',
    subtitleKey: 'endings.secret_dog_union.subtitle',
    bodyKey: 'endings.secret_dog_union.body',
    badgeColor: '#5cffcc'
  },
  moo_ping_mogul: {
    id: 'moo_ping_mogul',
    titleKey: 'endings.moo_ping_mogul.title',
    subtitleKey: 'endings.moo_ping_mogul.subtitle',
    bodyKey: 'endings.moo_ping_mogul.body',
    badgeColor: '#ffe680'
  },
  promoted_by_mistake: {
    id: 'promoted_by_mistake',
    titleKey: 'endings.promoted_by_mistake.title',
    subtitleKey: 'endings.promoted_by_mistake.subtitle',
    bodyKey: 'endings.promoted_by_mistake.body',
    badgeColor: '#ff52a2'
  },
  resign_proudly: {
    id: 'resign_proudly',
    titleKey: 'endings.resign_proudly.title',
    subtitleKey: 'endings.resign_proudly.subtitle',
    bodyKey: 'endings.resign_proudly.body',
    badgeColor: '#57c7e3'
  }
};

export function evaluateEnding(state: GameState, finalChoice?: 'resign' | 'mooping' | 'accept_vp'): EndingDef {
  const completedSideQuests = Object.entries(state.quests).filter(
    ([qid, p]) => qid !== 'main_resign' && p.status === 'completed'
  ).length;

  // 1. Secret Ending: Adopted Soi Dog + Whistleblower + Freed Intern + >= 6 side quests
  if (
    state.hasDogCompanion &&
    state.flags.whistleblower_hero &&
    state.flags.freed_office_intern &&
    completedSideQuests >= 6 &&
    finalChoice !== 'accept_vp'
  ) {
    return ENDINGS.secret_dog_union;
  }

  // 2. Promoted by Mistake: Explicit VP trap choice OR low rebellion (0-1 side quests & low Street Smarts)
  if (
    finalChoice === 'accept_vp' ||
    (finalChoice !== 'mooping' && completedSideQuests <= 1 && state.attributes.streetSmarts <= 1)
  ) {
    return ENDINGS.promoted_by_mistake;
  }

  // 3. Moo Ping Stall Mogul: Player chooses Moo Ping dream OR has recipe + >= 450 Baht
  if (
    finalChoice === 'mooping' ||
    ((state.flags.learned_mooping_secret || state.flags.yaowarat_chef_partner) && state.baht >= 500)
  ) {
    return ENDINGS.moo_ping_mogul;
  }

  // 4. Resign Proudly
  return ENDINGS.resign_proudly;
}
