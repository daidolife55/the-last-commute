# Project Decisions Log (DECISIONS.md)

## D01. Workspace & Project Root Isolation
- **Context**: The active workspace folder (`GEMINI ANTIGRAVITY MASTER PROJECT`) holds multiple unrelated projects and personal files (matching `Asoke_Rush_Game`).
- **Decision**: Created dedicated subfolder `the-last-commute/` as the clean Git repository root so unrelated workspace files are never committed or published to the public GitHub repository.
- **ExFAT Handling**: Because `/Volumes/GRAPHIC UP3` is formatted as exFAT on macOS, `.gitignore` excludes `._*` AppleDouble files and `.DS_Store`, and `package.json` invokes Node CLI entrypoints directly (`node ./node_modules/...`) with `.npmrc` `bin-links=false` locally so builds and tests work reliably without POSIX symlinks on exFAT while remaining standard `npm ci` compatible on Linux GitHub Actions runners.

## D02. 64-Colour Late-SNES Pixel Art Pipeline
- **Context**: Spec requires `480x270` internal resolution, `16x16` tiles, ~`32x40` hero, 3-4 parallax background layers per stage, and a shared 64-colour master palette produced via a repeatable script with zero placeholder rectangles.
- **Decision**: Built `scripts/generate-assets.mjs` using deterministic pixel-art rasterization plus palette quantization onto a single 64-colour Bangkok Late-SNES palette (warm tropical sunlight, saturated shopfront awnings, BTS concrete greys, Yaowarat neon magentas/cyans, Khlong Toei flood teals, and dark plum-ink outlines). AI-generated background/portrait illustrations are downscaled to pixel resolution and quantized to the exact same 64-colour table so every sprite, tile, portrait, and parallax layer shares cohesive pixel density and colour harmony.

## D03. HTML/CSS Overlay & Thai Typography
- **Context**: Canvas bitmap fonts often clip stacked Thai vowels and tone marks (`ำ`, `ิ`, `ี`, `ึ`, `ื`, `่`, `้`, `๊`, `๋`), and Thai lacks spaces between words.
- **Decision**: All menus, HUD bars, dialogue boxes, quest tracker/log, inventory, shops, random event modals, and endings live in a crisp scaled HTML/CSS overlay above the Phaser canvas. We load open-license Thai fonts (`Sarabun` and `Chakra Petch`, OFL-1.1) with `line-height: 1.7`, generous vertical padding, and `Intl.Segmenter('th', { granularity: 'word' })` word-opportunity insertion (`<wbr>`) so Thai lines wrap naturally at word boundaries without clipping tone marks.

## D04. Original Web Audio Chiptune Engine
- **Context**: Each of the 7 stages needs its own music plus SFX, volume sliders, mute, and zero unlicensed assets.
- **Decision**: Built a custom zero-dependency Web Audio API 16-bit synthesizer/sequencer (`SoundEngine.ts`) featuring pulse, triangle, FM-bell, and noise percussion channels with distinct Thai-pentatonic and retro action-RPG arrangements for Title, Stages 1-7, Boss battles, Tuk-Tuk chase, and Endings.

## D05. Pacing & Playtime Target (45-60 Minutes First Playthrough)
- **Context**: Spec calls for a 45-60 minute first playthrough across 7 wide multi-layer stages, 1 main quest + >= 10 side quests, and >= 12 random events.
- **Decision**: Each stage spans `3200px` to `4400px` horizontally with 3-4 vertical layers (street, awning/footbridge, skytrain/rooftop, plus hidden bonus areas), respawnable patrol enemies for EXP/Baht grinding, 11 multi-step side quests integrated into NPC stories, 14 weighted random events, 3 mini-bosses (including an interactive Tuk-Tuk ride escape in Stage 3), and 2 multi-mechanic major bosses (Stage 6 & 3-phase Stage 7 final boss).
