# Implementation Plan: The Last Commute (ลาออก)

## Architecture Summary
- **Engine & Build**: Phaser 3 (Arcade Physics tuned for crisp platformer action), TypeScript (`strict: true`), Vite static build with `base: '/the-last-commute/'`, Vitest for automated unit/data verification, Playwright-Core + local Chrome for automated visual playtesting of both localhost and live GitHub Pages.
- **Display & UI**:
  - Internal Phaser canvas at `480x270` (`pixelArt: true`, `roundPixels: true`, `Scale.FIT` with integer-friendly crisp CSS `image-rendering: pixelated`).
  - Crisp HTML/CSS overlay layer above the canvas for HUD, Title/Rename modal, Dialogue boxes with pixel portraits, Shop, Inventory/Attribute allocation, Quest Log, Random Event cards, Pause/Audio settings, Endings, Debug panel (`?debug=1`), and mobile On-Screen Touch Controls.
  - Open-license Thai + Latin web/local font (`Chakra Petch` / `Sarabun` via Google Fonts with self-contained fallback metrics and generous line-height `1.65` + top/bottom padding so Thai vowels and tone marks such as `ำ ิ ี ึ ื ่ ้ ๊ ๋` never clip), wrapped with `Intl.Segmenter('th', { granularity: 'word' })`.
- **Asset Pipeline (`scripts/generate-assets.mjs`)**:
  - Shared 64-colour Late-SNES Master Palette (`src/data/palette.ts` & `scripts/palette.mjs`).
  - Deterministic PNG generator creating real PNG sprite sheets and tilesets in `public/assets/`:
    - Hero sheet (`32x40` frames): `idle`, `walk`, `jump`, `fall`, `climb`, `attack`, `hurt`, `defeated`, `talk`, plus weapon overlays (`briefcase`, `umbrella`, `chair_leg`, `giant_stapler`) and soi-dog companion sprite.
    - Enemy & Boss sheets (each with `idle`, `move`, `attack`, `hurt`): Stage 1..7 regular monsters, 3 mini-bosses (Bag Snatcher Riders, Uncle Turbo + Tuk-Tuk escape vehicle, Madam Neon), Stage 6 boss (Governor Thick Envelope), Stage 7 3-phase final boss (The Director).
    - NPC sheet (big-head 16-bit Bangkok cast: Mum, Market Aunties, Win Motorbike Uncle, Lost Tourist, Street Chef, Office Receptionist, etc.) + quest markers (`!`, `?`), checkpoints (spirit house / BTS ticket shrine / water cooler), shops, portals, projectiles, loot, and VFX.
    - `16x16` master tileset covering Bang Khae soi, Phetkasem footpath/skytrain pillars, Old Town shophouses, Yaowarat neon rooftops, Silom park & nightlife, Khlong Toei flood & construction scaffolding, and Sukhumvit corporate tower, plus thin one-way platforms (awnings, footbridges, cables), ladders, and climbing power ropes.
    - 4-layer parallax PNG backdrops per stage (`480x270` tileable horizontal layers), combining AI-generated Bangkok concept art (via Nano Banana) downscaled to the pixel grid and quantized strictly to the 64-colour master palette with crisp pixel detailing.
- **Audio (`src/audio/SoundEngine.ts`)**:
  - Original Web Audio API 16-bit chiptune synthesizer with 9 distinct looping multi-channel BGM tracks (Title, 7 Stage themes, Boss theme, Ending theme) and full SFX bank (jump, land, swing, hit, crit, skill cast, coin/Baht pickup, level up, quest complete, shop buy, hurt, scam alert, dialogue blip), with BGM/SFX volume sliders and mute persisted in `localStorage`.
- **Data-Driven Content (`src/data/`)**:
  - `i18n/th.json` (default, natural Bangkok spoken Thai) and `i18n/en.json` with 100% key parity enforced by Vitest.
  - `items.ts` (4 weapons, 4 healing foods/items, quest key items), `enemies.ts`, `quests.ts` (1 main quest across 7 stages + 11 varied side quests: fetch, timed delivery, chase, escort, puzzle, and moral/smarts choice), `events.ts` (14 weighted random events with deck-style non-repeat history and Street Smarts interactions), `stages.ts` (7 wide multi-layer stages with 3-4 vertical tiers, ladders/ropes, hidden areas with rare loot/lore, shops, checkpoints, and >= 3 NPCs each), `endings.ts` (4 endings: Proud Resignation, Accidental Executive Promotion, Moo Ping Stall Mogul, plus Secret Ending: Soi Dog Union / Nirvana).

## Milestone Plan
1. **M1: Setup, Repo, CI/CD, Test Level Live**
   - Create `the-last-commute` public GitHub repo under `daidolife55`.
   - Scaffold Vite + TypeScript strict + Phaser 3 + Vitest + GitHub Actions (`deploy.yml` running `npm ci`, `npm run typecheck`, `npm test`, `npm run build`, and deploying to GitHub Pages).
   - Enable GitHub Pages (`build_type: workflow`), push M1 with a playable 480x270 pixel-art test level, verify CI passes and live URL loads cleanly with 0 errors.
2. **M2: Stage 1 Vertical Slice (Quality Bar)**
   - Build the full 64-colour PNG asset generator and Stage 1 parallax layers.
   - Implement tight platformer physics (variable jump, 100 ms coyote time, 120 ms jump buffer, Down+Jump drop-through, ladder/cable climbing) and juicy combat (hit pause, knockback, floating numbers, invincibility frames, non-lethal flee/surrender defeat).
   - Complete Stage 1 (Bang Khae Home & Soi): wide 4-layer map, hidden rooftop stash, Mum & neighbours, soi dogs / angry pigeons / squirting loose tiles, Lottery Ticket quest, Sudden Flood event, Auntie Shop, Spirit House save point, localStorage autosave + Continue/New Game. Push & playtest live.
3. **M3: Complete RPG Systems, Quests, Random Events, Full Bilingual Framework**
   - Attributes (`Strength`, `Hustle`, `Street Smarts`), level-up point allocation, 4 weapons, 3 active Patience skills (`Briefcase Spin`, `Overtime Rage`, `Passive-Aggressive Email`), 4 healing items, Inventory (`I`), Quest Log (`Q`), Pause/Settings (`Esc`), language toggle (`TH`/`EN`) with `Intl.Segmenter`, 14 weighted non-repeating random events (safe-gated away from jumps and bosses), main quest + 11 side quests data & state machine, and core Vitest test suite. Push & verify live.
4. **M4: Stages 2, 3, and 4**
   - Stage 2 (Phetkasem Road to Tha Phra) + Bag Snatcher Riders chase mini-boss that steals Baht until caught/defeated.
   - Stage 3 (Old Town) + Uncle Turbo scammer mini-boss + playable Tuk-Tuk escape ride section.
   - Stage 4 (Yaowarat at Night) + steam vents, neon rooftops, runaway woks, knock-off gadget sellers, hungry ghost, and timed noodle delivery / puzzle quests. Push & playtest live.
5. **M5: Stages 5, 6, 7, Final Bosses, and 4 Endings**
   - Stage 5 (Silom & Lumpini-style Park -> Neon Nightlife Street) + monitor lizards, Neon Hustlers with charm-heart pull mechanic, Madam Neon mini-boss.
   - Stage 6 (Khlong Toei in the Flood) + floating platforms, rising water hazards, unfinished construction pillars, Boss: Governor Thick Envelope.
   - Stage 7 (Sukhumvit Office Tower) + vertical floor-by-floor climb, zombie coworkers, endless meeting zones, HR traps, Final Boss: The Director (3 phases: Fake Kindness, Guilt Trip, Paperwork Kaiju).
   - 4 Endings (Proud Resignation, Promoted by Mistake, Moo Ping Stall, Secret Ending) with pixel epilogue scenes and stats summary. Push & playtest live.
6. **M6: Audio Polish, Gamepad & Touch, Balance, Automated & Live Browser QA**
   - Full chiptune soundtrack for all 7 stages + bosses + title/ending, gamepad polling + mobile touch overlay, `?debug=1` QA toolbar, full playthrough verification without debug mode, screenshot audit of every stage/boss/Thai UI, `README.md` with live link & screenshots, `CREDITS.md`, and final live GitHub Pages check.
