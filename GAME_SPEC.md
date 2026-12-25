You are the lead game developer, pixel artist, level designer and QA tester on this project. Build a complete, playable browser game and publish it to GitHub Pages through my linked GitHub account. Work on your own from start to finish. Make sensible decisions yourself and record them in DECISIONS.md. Only stop if you are blocked by a login or permission that I must handle.

FIRST STEP
Save this whole brief as GAME_SPEC.md in the project root. Write a short implementation plan, then start building. Re-read GAME_SPEC.md before every milestone.

=== 1. THE GAME ===
Working title: "The Last Commute" (Thai: ลาออก)
Genre: side-scrolling action RPG with towns, NPCs, quests, monsters, levels and loot, in the spirit of classic 2D side-scrolling MMORPGs, but single player and offline.
Tone: absurd dark comedy about daily life in Bangkok. Funny, warm and a little surreal.
Length: 45 to 60 minutes for a first playthrough.

Story: Somchai, a tired salaryman, wakes up at home in Bang Khae and decides that today he resigns. He must carry his resignation letter across Bangkok to his evil office tower on Sukhumvit Road. The city does everything it can to stop him. The player can rename him.

=== 2. TECH ===
- Phaser 3 (latest stable 3.x), TypeScript in strict mode, Vite.
- Static site only. No backend, no API keys, no paid services.
- Internal resolution 480x270, scaled with nearest-neighbour, no blurry pixels. Target 60 FPS.
- Dialogue, menus and quest log are an HTML/CSS overlay above the canvas, so Thai text stays sharp and tone marks are never cut off.
- Languages: Thai and English with a toggle, default Thai. All text lives in th.json and en.json. Write natural, funny, spoken Bangkok Thai, not literal translation. Use an open-license font with full Thai support, and Intl.Segmenter for Thai line breaks.
- Keep content in data files (stages, enemies, items, quests, events, dialogue) so new content needs little new code.
- Autosave to localStorage at checkpoints and stage changes, with Continue and New Game.

=== 3. CONTROLS AND FEEL ===
- Keyboard: arrows to move and climb, X jump, Z attack, A/S/D skills, Up to talk or enter doors, I inventory, Q quest log, Esc pause. Do not use Ctrl or Alt, because they clash with browser shortcuts.
- Support standard gamepads, plus on-screen touch buttons on phones.
- Jumping must feel tight: variable jump height, about 100 ms coyote time, about 120 ms jump buffer, drop through thin platforms with Down + Jump.
- Combat feedback: floating damage numbers, knockback, brief hit pause, short invincibility after damage.

=== 4. RPG SYSTEMS ===
- Stats: HP, Patience (used like MP), EXP, Level, Baht.
- Three attributes to raise on level up: Strength, Hustle (speed and critical hits), Street Smarts (scam detection and better dialogue choices).
- Weapon upgrades: briefcase, umbrella, office chair leg, giant stapler.
- Skills: Briefcase Spin, Overtime Rage, Passive-Aggressive Email (ranged).
- Healing items: moo ping with sticky rice, iced Thai tea, boat noodles, herbal inhaler.
- Enemies drop Baht, items and EXP. Each main area has a shop and a save point.
- On defeat, return to the last checkpoint and lose a little Baht. Never lose quest progress.

=== 5. STAGES ===
Each stage is wide, with 3 to 4 vertical layers of platforms, ladders and ropes, at least 3 NPCs, a hidden area and its own music. Use footbridges, shop awnings, train pillars and tangled power cables as platforms and climbing ropes.

1. Bang Khae home and soi: tutorial, wet market, Mum, neighbours. Enemies: soi dogs, angry pigeons, loose pavement tiles that squirt dirty water.
2. Phetkasem Road to Tha Phra: traffic chaos and motorbikes on the footpath. Mini-boss: the Bag Snatcher Riders, a motorbike gang that steals your Baht. Chase them to get it back.
3. Old Town: tourist streets. Mini-boss: Uncle Turbo, a tuk-tuk scammer who says "it's closed today" and drives you to gem and suit shops. A short tuk-tuk ride section where you escape.
4. Yaowarat at night: neon signs, street food, steam and rooftops. Enemies: runaway woks, knock-off gadget sellers, a hungry ghost.
5. Silom and the park: giant monitor lizards by day, then a neon nightlife street. Enemies: the Neon Hustlers, glamorous adult bar touts who throw charm hearts that pull you toward the bar and hit you with an absurd bar bill. Mini-boss: Madam Neon.
6. Khlong Toei in the flood: flooded roads, floating platforms, unfinished construction. Boss: Governor Thick Envelope (ผู้ว่าฯ ซองหนา), a fictional corrupt governor who throws envelopes, summons red tape and hides behind unfinished projects.
7. Sukhumvit office tower: climb floor by floor past zombie coworkers, endless meetings and HR traps. Final boss: The Director, in 3 phases: fake kindness, guilt trip, full monster made of paperwork.

=== 6. QUESTS AND RANDOM EVENTS ===
- 1 main quest line and at least 10 side quests, with a mix of fetch, chase, escort, puzzle and choice quests. NPCs show "!" for new and "?" for ready to complete. The quest log always shows the next goal.
- Examples: find Mum's lost lottery ticket, deliver noodles before they get cold, help a motorbike taxi uncle win back his vest, reunite a lost tourist with his tour group.
- At least 12 random events from a weighted table, with no repeat until most have been seen. Each has a short scene, 2 to 3 choices and real results on Baht, HP, items or later dialogue.
- Examples: sudden flood, Songkran water ambush, fake monk asking for donations, call-centre scam, police checkpoint "fee", street-food queue fight, a lottery seller with a mysterious number, a train breakdown, a soi dog that becomes your companion.
- Never trigger an event in the middle of a boss fight or a jump.

ENDINGS: at least 3, based on choices, side quests and Baht: resign proudly, get promoted by mistake, or open a moo ping stall. Add one secret ending.

=== 7. ART AND SOUND ===
- Late-SNES 16-bit pixel art: bright saturated colours, clean dark outlines, chunky readable shapes, cheerful platformer look, with slightly richer 32-bit-style lighting and backgrounds. Small characters with big heads and expressive faces.
- 16x16 tiles, hero about 32x40 px. One shared master palette of up to 64 colours.
- Hero animations: idle, walk, jump, fall, climb, attack, hurt, defeated, talk. Every enemy needs at least idle, move, attack, hurt.
- 3 to 4 parallax background layers per stage that clearly look like that part of Bangkok.
- Asset pipeline: create sprites and tiles as real PNG sheets with a repeatable script, so frame size, palette and alignment stay consistent. You may use image generation for backgrounds and portraits, but then downscale them to the pixel grid and reduce them to the master palette. Final build must have no plain rectangles or placeholder art.
- Sound: original chiptune-style music and effects, made in code or from CC0 sources, with volume sliders and mute. List any outside asset and its license in CREDITS.md.

=== 8. CONTENT RULES ===
- Everything is original. Do not copy characters, sprites, music, maps or names from Nintendo, MapleStory or any other game.
- All people, companies and politicians are fictional. No real names, faces, logos or political parties. No jokes about the monarchy or religion itself.
- Comedy targets scams, greed and bad systems. Nightlife characters are clever adult con artists, fully clothed, with no sexual content. Defeated human enemies run away or give up. No blood.

=== 9. MILESTONES ===
Commit and push after each one. The live site must work at every milestone.
M1. Project setup, GitHub repo, automatic deploy, and a simple test level live online.
M2. Stage 1 fully finished with final-quality art, combat, one quest, one event, shop and save. This sets the quality bar for everything after it.
M3. All RPG systems, quest log, random event system, both languages.
M4. Stages 2 to 4.
M5. Stages 5 to 7, all bosses and endings.
M6. Balance, polish, audio, touch and gamepad, performance, full QA.
If you run low on time or quota, finish fewer stages at full quality. Never leave a broken build.

=== 10. GITHUB PUBLISHING ===
- Use the GitHub account already linked here. Create a new PUBLIC repo named "the-last-commute". If that name exists, add a number. Never touch my other repos.
- Set the Vite base path to match the repo name, so assets do not return 404 on GitHub Pages.
- Add a GitHub Actions workflow: on every push to main, install, type check, test, build, then deploy to GitHub Pages. Enable Pages with GitHub Actions as the source.
- If you lack permission to push workflow files or enable Pages, try deploying the build to a gh-pages branch. If that also fails, tell me the exact setting to click. Never ask me to paste a token or password in chat, and never commit secrets.
- Add a README with the live link, screenshots, controls and how to run locally.

=== 11. TESTING ===
- Play the game yourself in the browser after every milestone. Take screenshots and look at them critically: art quality, text overflow, cut-off Thai marks, floating objects, unreachable platforms.
- Add automated tests for quest logic, save/load, event weighting and matching keys in th.json and en.json.
- Add a debug mode, using ?debug=1 in the URL, with stage warp, level up and invincibility.
- Test the LIVE GitHub Pages URL, not only localhost.

DONE MEANS ALL OF THESE ARE TRUE
[ ] The live URL loads with no console errors and no 404s
[ ] The game can be finished from the title screen to an ending without debug mode
[ ] Every stage, boss, quest and ending has been reached and checked
[ ] Save and Continue work after closing the browser
[ ] Thai and English are both complete
[ ] No placeholder art, no dead ends, stable 60 FPS on a normal laptop
[ ] A new push to main updates the live site automatically

FINAL REPORT
Give me the live URL, the repo URL, what is finished, what is not, known bugs, and 5 ideas to improve the game. Be honest: do not mark anything as done unless you tested it.

Start now with GAME_SPEC.md, then M1.
