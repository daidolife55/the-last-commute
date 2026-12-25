import { RandomEventDef } from '../types';

export const RANDOM_EVENTS: RandomEventDef[] = [
  {
    id: 'ev01_sudden_flood',
    weight: 12,
    titleKey: 'events.ev01_sudden_flood.title',
    bodyKey: 'events.ev01_sudden_flood.body',
    portraitFrame: 11,
    choices: [
      {
        id: 'wade',
        labelKey: 'events.ev01_sudden_flood.c1',
        outcome: { resultKey: 'events.ev01_sudden_flood.r1', hpDelta: -10, expDelta: 20 }
      },
      {
        id: 'buy_sandals',
        labelKey: 'events.ev01_sudden_flood.c2',
        minBaht: 20,
        outcome: { resultKey: 'events.ev01_sudden_flood.r2', bahtDelta: -20, patienceDelta: 15 }
      },
      {
        id: 'shortcut_crate',
        labelKey: 'events.ev01_sudden_flood.c3',
        minStreetSmarts: 2,
        outcome: { resultKey: 'events.ev01_sudden_flood.r3', bahtDelta: 35, expDelta: 25 }
      }
    ]
  },
  {
    id: 'ev02_songkran_ambush',
    weight: 10,
    titleKey: 'events.ev02_songkran_ambush.title',
    bodyKey: 'events.ev02_songkran_ambush.body',
    portraitFrame: 2,
    choices: [
      {
        id: 'shield_letter',
        labelKey: 'events.ev02_songkran_ambush.c1',
        outcome: { resultKey: 'events.ev02_songkran_ambush.r1', hpDelta: -8, patienceDelta: 20 }
      },
      {
        id: 'dance_along',
        labelKey: 'events.ev02_songkran_ambush.c2',
        outcome: { resultKey: 'events.ev02_songkran_ambush.r2', patienceDelta: 35, giveItemId: 'thai_tea' }
      }
    ]
  },
  {
    id: 'ev03_fake_collector',
    weight: 11,
    titleKey: 'events.ev03_fake_collector.title',
    bodyKey: 'events.ev03_fake_collector.body',
    portraitFrame: 6,
    choices: [
      {
        id: 'pay_envelope',
        labelKey: 'events.ev03_fake_collector.c1',
        minBaht: 30,
        outcome: { resultKey: 'events.ev03_fake_collector.r1', bahtDelta: -30, patienceDelta: -5 }
      },
      {
        id: 'politely_decline',
        labelKey: 'events.ev03_fake_collector.c2',
        outcome: { resultKey: 'events.ev03_fake_collector.r2', expDelta: 15 }
      },
      {
        id: 'spot_sneakers',
        labelKey: 'events.ev03_fake_collector.c3',
        minStreetSmarts: 3,
        outcome: { resultKey: 'events.ev03_fake_collector.r3', bahtDelta: 50, expDelta: 35, setFlag: 'busted_fake_charity' }
      }
    ]
  },
  {
    id: 'ev04_call_centre_scam',
    weight: 12,
    titleKey: 'events.ev04_call_centre_scam.title',
    bodyKey: 'events.ev04_call_centre_scam.body',
    portraitFrame: 0,
    choices: [
      {
        id: 'panic_transfer',
        labelKey: 'events.ev04_call_centre_scam.c1',
        minBaht: 40,
        outcome: { resultKey: 'events.ev04_call_centre_scam.r1', bahtDelta: -40, patienceDelta: -10 }
      },
      {
        id: 'hang_up',
        labelKey: 'events.ev04_call_centre_scam.c2',
        outcome: { resultKey: 'events.ev04_call_centre_scam.r2', patienceDelta: 10, expDelta: 18 }
      },
      {
        id: 'reverse_troll',
        labelKey: 'events.ev04_call_centre_scam.c3',
        minStreetSmarts: 2,
        outcome: { resultKey: 'events.ev04_call_centre_scam.r3', patienceDelta: 35, expDelta: 40 }
      }
    ]
  },
  {
    id: 'ev05_checkpoint_fee',
    weight: 10,
    titleKey: 'events.ev05_checkpoint_fee.title',
    bodyKey: 'events.ev05_checkpoint_fee.body',
    portraitFrame: 9,
    choices: [
      {
        id: 'pay_fine',
        labelKey: 'events.ev05_checkpoint_fee.c1',
        minBaht: 35,
        outcome: { resultKey: 'events.ev05_checkpoint_fee.r1', bahtDelta: -35 }
      },
      {
        id: 'ask_official_receipt',
        labelKey: 'events.ev05_checkpoint_fee.c2',
        minStreetSmarts: 3,
        outcome: { resultKey: 'events.ev05_checkpoint_fee.r2', expDelta: 45, patienceDelta: 20 }
      },
      {
        id: 'detour_alley',
        labelKey: 'events.ev05_checkpoint_fee.c3',
        outcome: { resultKey: 'events.ev05_checkpoint_fee.r3', hpDelta: -6, expDelta: 20 }
      }
    ]
  },
  {
    id: 'ev06_queue_fight',
    weight: 10,
    titleKey: 'events.ev06_queue_fight.title',
    bodyKey: 'events.ev06_queue_fight.body',
    portraitFrame: 3,
    choices: [
      {
        id: 'mediate_queue',
        labelKey: 'events.ev06_queue_fight.c1',
        outcome: { resultKey: 'events.ev06_queue_fight.r1', giveItemId: 'moo_ping', expDelta: 25 }
      },
      {
        id: 'sneak_front',
        labelKey: 'events.ev06_queue_fight.c2',
        outcome: { resultKey: 'events.ev06_queue_fight.r2', hpDelta: -12, giveItemId: 'boat_noodles' }
      }
    ]
  },
  {
    id: 'ev07_mystery_lottery',
    weight: 9,
    titleKey: 'events.ev07_mystery_lottery.title',
    bodyKey: 'events.ev07_mystery_lottery.body',
    portraitFrame: 4,
    choices: [
      {
        id: 'buy_pair',
        labelKey: 'events.ev07_mystery_lottery.c1',
        minBaht: 40,
        outcome: { resultKey: 'events.ev07_mystery_lottery.r1', bahtDelta: 110, setFlag: 'won_street_lottery' }
      },
      {
        id: 'skip_lottery',
        labelKey: 'events.ev07_mystery_lottery.c2',
        outcome: { resultKey: 'events.ev07_mystery_lottery.r2', patienceDelta: 12 }
      }
    ]
  },
  {
    id: 'ev08_train_breakdown',
    weight: 10,
    titleKey: 'events.ev08_train_breakdown.title',
    bodyKey: 'events.ev08_train_breakdown.body',
    portraitFrame: 0,
    choices: [
      {
        id: 'wait_ac',
        labelKey: 'events.ev08_train_breakdown.c1',
        outcome: { resultKey: 'events.ev08_train_breakdown.r1', patienceDelta: -15, hpDelta: 15 }
      },
      {
        id: 'take_stairs',
        labelKey: 'events.ev08_train_breakdown.c2',
        outcome: { resultKey: 'events.ev08_train_breakdown.r2', hpDelta: -8, expDelta: 35, bahtDelta: 25 }
      }
    ]
  },
  {
    id: 'ev09_soi_dog_companion',
    weight: 13,
    titleKey: 'events.ev09_soi_dog_companion.title',
    bodyKey: 'events.ev09_soi_dog_companion.body',
    portraitFrame: 11,
    choices: [
      {
        id: 'share_mooping',
        labelKey: 'events.ev09_soi_dog_companion.c1',
        outcome: {
          resultKey: 'events.ev09_soi_dog_companion.r1',
          expDelta: 40,
          patienceDelta: 25,
          setFlag: 'adopted_soi_dog'
        }
      },
      {
        id: 'pat_head',
        labelKey: 'events.ev09_soi_dog_companion.c2',
        outcome: {
          resultKey: 'events.ev09_soi_dog_companion.r2',
          patienceDelta: 15,
          setFlag: 'adopted_soi_dog'
        }
      }
    ]
  },
  {
    id: 'ev10_herbal_inhaler_auntie',
    weight: 9,
    titleKey: 'events.ev10_herbal_inhaler_auntie.title',
    bodyKey: 'events.ev10_herbal_inhaler_auntie.body',
    portraitFrame: 1,
    choices: [
      {
        id: 'help_carry_bags',
        labelKey: 'events.ev10_herbal_inhaler_auntie.c1',
        outcome: { resultKey: 'events.ev10_herbal_inhaler_auntie.r1', giveItemId: 'herbal_inhaler', expDelta: 25 }
      },
      {
        id: 'bow_and_rush',
        labelKey: 'events.ev10_herbal_inhaler_auntie.c2',
        outcome: { resultKey: 'events.ev10_herbal_inhaler_auntie.r2', patienceDelta: 8 }
      }
    ]
  },
  {
    id: 'ev11_mlm_classmate',
    weight: 9,
    titleKey: 'events.ev11_mlm_classmate.title',
    bodyKey: 'events.ev11_mlm_classmate.body',
    portraitFrame: 10,
    choices: [
      {
        id: 'drink_free_coffee',
        labelKey: 'events.ev11_mlm_classmate.c1',
        minStreetSmarts: 2,
        outcome: { resultKey: 'events.ev11_mlm_classmate.r1', hpDelta: 20, patienceDelta: 20, expDelta: 30 }
      },
      {
        id: 'buy_starter_pack',
        labelKey: 'events.ev11_mlm_classmate.c2',
        minBaht: 50,
        outcome: { resultKey: 'events.ev11_mlm_classmate.r2', bahtDelta: -50, giveItemId: 'thai_tea' }
      },
      {
        id: 'fake_phone_call',
        labelKey: 'events.ev11_mlm_classmate.c3',
        outcome: { resultKey: 'events.ev11_mlm_classmate.r3', expDelta: 20 }
      }
    ]
  },
  {
    id: 'ev12_broken_footbridge_vendor',
    weight: 8,
    titleKey: 'events.ev12_broken_footbridge_vendor.title',
    bodyKey: 'events.ev12_broken_footbridge_vendor.body',
    portraitFrame: 7,
    choices: [
      {
        id: 'catch_rolling_limes',
        labelKey: 'events.ev12_broken_footbridge_vendor.c1',
        outcome: { resultKey: 'events.ev12_broken_footbridge_vendor.r1', bahtDelta: 45, expDelta: 25 }
      },
      {
        id: 'vault_over_basket',
        labelKey: 'events.ev12_broken_footbridge_vendor.c2',
        outcome: { resultKey: 'events.ev12_broken_footbridge_vendor.r2', expDelta: 18 }
      }
    ]
  },
  {
    id: 'ev13_boss_line_message',
    weight: 10,
    titleKey: 'events.ev13_boss_line_message.title',
    bodyKey: 'events.ev13_boss_line_message.body',
    portraitFrame: 10,
    choices: [
      {
        id: 'mute_group_chat',
        labelKey: 'events.ev13_boss_line_message.c1',
        outcome: { resultKey: 'events.ev13_boss_line_message.r1', patienceDelta: 30, setFlag: 'muted_work_chat' }
      },
      {
        id: 'send_passive_sticker',
        labelKey: 'events.ev13_boss_line_message.c2',
        outcome: { resultKey: 'events.ev13_boss_line_message.r2', expDelta: 30, patienceDelta: 15 }
      }
    ]
  },
  {
    id: 'ev14_ice_cream_jingle',
    weight: 9,
    titleKey: 'events.ev14_ice_cream_jingle.title',
    bodyKey: 'events.ev14_ice_cream_jingle.body',
    portraitFrame: 3,
    choices: [
      {
        id: 'coconut_bun_cone',
        labelKey: 'events.ev14_ice_cream_jingle.c1',
        minBaht: 20,
        outcome: { resultKey: 'events.ev14_ice_cream_jingle.r1', bahtDelta: -20, hpDelta: 40, patienceDelta: 25 }
      },
      {
        id: 'hum_jingle',
        labelKey: 'events.ev14_ice_cream_jingle.c2',
        outcome: { resultKey: 'events.ev14_ice_cream_jingle.r2', patienceDelta: 12 }
      }
    ]
  }
];
