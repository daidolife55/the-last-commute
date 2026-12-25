# ลาออก | The Last Commute

A 16-bit side-scrolling Bangkok action RPG built with Phaser 3, TypeScript (strict mode), and Vite. Single-player, 100% static, and playable offline in Thai or English.

- **Play Live (GitHub Pages)**: https://daidolife55.github.io/the-last-commute/
- **GitHub Repository**: https://github.com/daidolife55/the-last-commute
- **QA Debug Mode**: https://daidolife55.github.io/the-last-commute/?debug=1

## Screenshots

| Title Screen | Stage 1: Bang Khae Wet Market & Dialogue |
|---|---|
| ![Title Screen](docs/screenshots/title.png) | ![Stage 1 Bang Khae](docs/screenshots/stage1-bang-khae.png) |

| Stage 4: Yaowarat at Night | Stage 7: Sukhumvit Corporate Tower |
|---|---|
| ![Stage 4 Yaowarat](docs/screenshots/stage4-yaowarat.png) | ![Stage 7 Sukhumvit](docs/screenshots/stage7-sukhumvit.png) |

## Story
Somchai, an exhausted salaryman in Bang Khae, wakes up and decides that today is the day he resigns. Armed with his battered leather briefcase and a crisp white resignation envelope, he must fight, climb, and outsmart his way across 7 chaotic Bangkok districts to reach the penthouse of his evil office tower on Sukhumvit Road. Players can rename Somchai before starting.

## Features
- **7 Multi-Layer Bangkok Districts**:
  1. **Bang Khae Home & Morning Soi**: Wet market, Mum, angry footbridge pigeons, soi dogs, and squirting loose pavement tiles.
  2. **Phetkasem Road to Tha Phra**: Viaduct pillars, footpath motorbikes, and the Baht-stealing **Bag Snatcher Riders** mini-boss.
  3. **Old Town Tourist Avenue**: Sino-Portuguese shophouses, **Uncle Turbo** ("It's closed today!"), and an interactive **Tuk-Tuk escape** ride.
  4. **Yaowarat at Night**: Glowing neon rooftops, runaway flaming woks, knock-off gadget sellers, and hungry ghosts.
  5. **Silom Park to Neon Street**: Giant monitor lizards by day, charm-heart **Neon Hustlers** by night, and **Madam Neon**.
  6. **Khlong Toei in the Flood**: Floating pallet rafts, unfinished highway cranes, and **Governor Thick Envelope (ผู้ว่าฯ ซองหนา)**.
  7. **Sukhumvit Office Tower**: Zombie coworkers, HR evaluation drones, and **The Director** in 3 phases (Fake Kindness, Guilt Trip, Paperwork Kaiju).
- **RPG Progression**: Level up `Strength`, `Hustle`, and `Street Smarts`; upgrade from Briefcase to Golf Umbrella, Office Chair Leg, and Legendary Giant Stapler; unleash 3 Patience skills (`Briefcase Spin`, `Overtime Rage`, `Passive-Aggressive Email`); heal with Moo Ping, Iced Thai Tea, Boat Noodles, and Herbal Inhalers.
- **Quests, Random Events & 4 Endings**: 1 main quest, 11 side quests (fetch, chase, escort, timed delivery, puzzle, and choice), 14 weighted Bangkok random events (including a loyal red-scarf Soi Dog companion), and 4 distinct endings (including a secret ending).
- **Sharp Bilingual Thai & English UI**: HTML/CSS overlay above a `480x270` nearest-neighbour pixel canvas using SIL OFL Thai fonts (`Chakra Petch` & `Sarabun`) and `Intl.Segmenter` word wrapping so Thai tone marks never clip.
- **Original Web Audio Chiptune Soundtrack**: 10 looping 16-bit synth tracks and full SFX bank with volume sliders and mute persisted in `localStorage`.

## Controls
*(Note: Ctrl and Alt are intentionally unused so they never clash with browser shortcuts.)*

| Action | Keyboard | Standard Gamepad | Phone / Touch |
|---|---|---|---|
| Move / Climb Ladders & Power Cables | `Arrow Keys` | D-Pad / Left Stick | Virtual D-Pad |
| Jump (hold for higher jump) | `X` | `A` / Cross | `X` Button |
| Drop Through Thin Platform / Awning | `Down + X` | `Down + A` | `▼ + X` |
| Melee Attack | `Z` | `X` / Square | `Z` Button |
| Skill 1: Briefcase Spin | `A` | `Y` / Triangle | `A` Button |
| Skill 2: Overtime Rage | `S` | `LB` | `S` Button |
| Skill 3: Passive-Aggressive Email | `D` | `RB` | `D` Button |
| Talk / Shop / Pray at Shrine / Exit | `Up` | `Up` / `B` | `▲` Button |
| Inventory, Equipment & Attributes | `I` | `Select` | `Bag (I)` HUD Button |
| Quest Log | `Q` | `R3` | `Quests (Q)` HUD Button |
| Pause & Audio Settings | `Esc` | `Start` | `Pause (Esc)` HUD Button |

## Run Locally
```bash
npm install
npm run assets
npm run dev
```

## Typecheck, Test & Production Build
```bash
npm run typecheck
npm test
npm run build
```
