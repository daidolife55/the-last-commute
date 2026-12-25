import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright-core';

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

async function main() {
  const outDir = path.resolve('.playwright-screenshots');
  fs.mkdirSync(outDir, { recursive: true });

  const proc = spawn(
    process.execPath,
    ['./node_modules/vite/bin/vite.js', 'preview', '--port', '4187', '--strictPort'],
    { stdio: 'pipe' }
  );
  await new Promise((r) => setTimeout(r, 1400));

  try {
    const browser = await chromium.launch({ executablePath: CHROME_PATH, headless: true });

    const scenarios = [
      {
        name: 'ending-1-proud',
        choice: 'resign',
        mutate: (st) => {
          st.attributes.streetSmarts = 3;
          st.quests.sq01_mum_lottery = { status: 'completed', kills: 0 };
          st.quests.sq02_market_pigeons = { status: 'completed', kills: 3 };
        }
      },
      {
        name: 'ending-2-promoted',
        choice: 'accept_vp',
        mutate: () => {}
      },
      {
        name: 'ending-3-mooping',
        choice: 'mooping',
        mutate: (st) => {
          st.baht = 680;
          st.flags.learned_mooping_secret = true;
        }
      },
      {
        name: 'ending-4-secret-dog',
        choice: 'resign',
        mutate: (st) => {
          st.hasDogCompanion = true;
          st.flags.adopted_soi_dog = true;
          st.flags.whistleblower_hero = true;
          st.flags.freed_office_intern = true;
          for (const qid of [
            'sq01_mum_lottery',
            'sq02_market_pigeons',
            'sq03_win_vest',
            'sq04_bus_puzzle',
            'sq05_lost_tourist',
            'sq06_gem_scam_choice',
            'sq10_flood_ledger',
            'sq11_free_intern'
          ]) {
            st.quests[qid] = { status: 'completed', kills: 3 };
          }
        }
      }
    ];

    const shots = [];
    for (const sc of scenarios) {
      const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
      await page.goto('http://localhost:4187/the-last-commute/?debug=1', {
        waitUntil: 'networkidle'
      });
      await page.waitForSelector('#btn-new-game');
      await page.click('#btn-new-game');
      await page.waitForSelector('#btn-confirm-start');
      await page.click('#btn-confirm-start');
      await page.waitForSelector('[data-debug-warp="7"]');

      // Prepare save state in localStorage, reload, Continue, warp to Stage 7 Penthouse Exit (with Director marked defeated) and trigger final choice!
      await page.evaluate(
        ({ choiceName }) => {
          const st = window.__TLC_DEBUG__.getState();
          st.defeatedBosses.push('director_boss');
          st.stageId = 7;
          st.checkpointX = 3515;
          st.checkpointY = 392;
          if (choiceName === 'ending-1-proud') {
            st.attributes.streetSmarts = 3;
            st.quests.sq01_mum_lottery = { status: 'completed', kills: 0 };
            st.quests.sq02_market_pigeons = { status: 'completed', kills: 3 };
          } else if (choiceName === 'ending-3-mooping') {
            st.baht = 680;
            st.flags.learned_mooping_secret = true;
          } else if (choiceName === 'ending-4-secret-dog') {
            st.hasDogCompanion = true;
            st.flags.adopted_soi_dog = true;
            st.flags.whistleblower_hero = true;
            st.flags.freed_office_intern = true;
            for (const qid of [
              'sq01_mum_lottery',
              'sq02_market_pigeons',
              'sq03_win_vest',
              'sq04_bus_puzzle',
              'sq05_lost_tourist',
              'sq06_gem_scam_choice',
              'sq10_flood_ledger',
              'sq11_free_intern'
            ]) {
              st.quests[qid] = { status: 'completed', kills: 3 };
            }
          }
          localStorage.setItem('the_last_commute_save_v1', JSON.stringify(st));
        },
        { choiceName: sc.name }
      );

      await page.reload({ waitUntil: 'networkidle' });
      await page.waitForSelector('#btn-continue-game');
      await page.click('#btn-continue-game');
      await page.waitForTimeout(350);
      await page.keyboard.press('ArrowUp'); // Interact with Stage 7 Penthouse Exit -> opens Final Choice!
      await page.waitForSelector(`[data-final-choice="${sc.choice}"]`);
      await page.click(`[data-final-choice="${sc.choice}"]`);
      await page.waitForSelector('#btn-ending-title');
      const p = path.join(outDir, `qa-${sc.name}.png`);
      await page.screenshot({ path: p });
      shots.push(p);
      await page.close();
    }

    await browser.close();
    console.log(JSON.stringify({ verifiedEndings: shots }, null, 2));
  } finally {
    proc.kill();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
