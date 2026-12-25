# Project Decisions Log (DECISIONS.md)

## D01. Workspace & Project Root Isolation
- **Context**: The active workspace folder (`GEMINI ANTIGRAVITY MASTER PROJECT`) holds multiple unrelated projects and personal files (matching `Asoke_Rush_Game`).
- **Decision**: Created dedicated subfolder `the-last-commute/` as the clean Git repository root so unrelated workspace files are never committed or published to the public GitHub repository.
- **ExFAT Handling**: Because `/Volumes/GRAPHIC UP3` is formatted as exFAT on macOS, `.gitignore` excludes `._*` AppleDouble files and `.DS_Store`, and `package.json` invokes Node CLI entrypoints directly (`node ./node_modules/...`) so builds and tests work reliably without POSIX symlinks locally while remaining standard `npm ci` compatible on Ubuntu GitHub Actions runners.

## D02. 64-Colour Late-SNES Pixel Art Pipeline
- **Context**: Spec requires `480x270` internal resolution, `16x16` tiles, `32x40` hero, 3 to 4 parallax background layers per stage, and a shared 64-colour master palette produced via a repeatable script with zero placeholder rectangles.
- **Decision**: Built `scripts/generate-assets.mjs` using deterministic pixel-art rasterization plus Bayer 4x4 ordered-dither quantization onto a single 64-colour Bangkok Late-SNES palette. AI-generated background vistas for the 7 districts and title screen were downscaled onto the `480x270` pixel grid in `assets-src/` and quantized strictly to the 64-colour table, paired with transparent scrolling foreground/midground pixel layers and sculpted sprite sheets (`hero.png`, `enemies.png`, `npcs.png`, `props.png`, `items.png`, `vfx.png`, `portraits.png`, `tileset.png`).

## D03. HTML/CSS Overlay, Thai Typography & Zero-Thrash DOM Updates
- **Context**: Canvas bitmap fonts often clip stacked Thai vowels and tone marks (`ำ`, `ิ`, `ี`, `ึ`, `ื`, `่`, `้`, `๊`, `๋`), and Thai lacks spaces between words.
- **Decision**: All menus, HUD bars, dialogue boxes, quest tracker/log, inventory, shops, random event modals, and endings live in a scaled HTML/CSS overlay above the Phaser canvas using SIL OFL Thai fonts (`Sarabun` and `Chakra Petch`) with `line-height: 1.75` and `Intl.Segmenter('th', { granularity: 'word' })` `<wbr>` insertion.
- **Performance Fix**: Added shallow state comparison on `setBossHud` and `setInteractHint` in `OverlayUI.ts` so the DOM never re-renders on idle frames, keeping click targets stable and holding a locked 60 FPS.

## D04. Sub-Frame Keyboard Latching & Tight Platformer Physics
- **Context**: Fast mechanical-keyboard taps (<16 ms) can press and release between two `requestAnimationFrame` ticks.
- **Decision**: Added an event-driven `keydown` latch set inside `InputManager.ts` alongside Phaser key polling, standard Gamepad API polling, and pointer-event virtual touch controls. Tuned jump physics to `720 px/s²` gravity and `-336 px/s` initial velocity (`78.4 px` max apex) with variable jump release, `100 ms` coyote time, `120 ms` jump buffer, and `220 ms` `Down + X` thin-platform drop-through.

## D05. Fair Hazard Recovery & Non-Lethal Comedy Tone
- **Context**: All human adversaries must flee or surrender with zero blood, and Stage 6's Khlong Toei floodwater should challenge platforming without trapping players in backward knockback loops.
- **Decision**: Defeated human enemies play a dizzy frame and sprint off-screen while dropping Baht and snacks; defeated Somchai slumps onto his knees holding his resignation envelope safe before respawning at the last Spirit House shrine (`-10%` Baht, capped at `60฿`, with all quest progress intact). Slipping into Stage 6 floodwater deals minor splash damage (`-8 HP`) and bounces Somchai straight upward (`-360 px/s`) back onto the floating pallet rafts.
