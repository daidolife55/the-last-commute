import { SkillDef, SkillId } from '../types';

export const SKILLS: Record<SkillId, SkillDef> = {
  briefcase_spin: {
    id: 'briefcase_spin',
    nameKey: 'skills.briefcase_spin.name',
    descKey: 'skills.briefcase_spin.desc',
    keyHint: 'A',
    patienceCost: 12,
    cooldownMs: 1800,
    unlockLevel: 1,
    damageMultiplier: 1.75
  },
  overtime_rage: {
    id: 'overtime_rage',
    nameKey: 'skills.overtime_rage.name',
    descKey: 'skills.overtime_rage.desc',
    keyHint: 'S',
    patienceCost: 20,
    cooldownMs: 6500,
    unlockLevel: 2,
    damageMultiplier: 1.6
  },
  passive_email: {
    id: 'passive_email',
    nameKey: 'skills.passive_email.name',
    descKey: 'skills.passive_email.desc',
    keyHint: 'D',
    patienceCost: 10,
    cooldownMs: 1200,
    unlockLevel: 1,
    damageMultiplier: 1.45
  }
};

export const SKILL_ORDER: SkillId[] = ['briefcase_spin', 'overtime_rage', 'passive_email'];
