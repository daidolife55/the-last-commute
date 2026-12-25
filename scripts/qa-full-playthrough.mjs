import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright-core';

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

async function startLocalPreview(port = 4185) {
  const proc = spawn(
    process.execPath,
    ['./node_modules/vite/bin/vite.js', 'preview', '--port', String(port), '--strictPort'],
    { stdio: 'pipe' }
  );
  await new Promise((resolve) => setTimeout(resolve, 1400));
  return proc;
}

async function readHudSummary(page) {
  return page.evaluate(() => {
    const card = document.querySelector('.hud-stats-card')?.textContent ?? '';
    const goal = document.querySelector('.goal-pill')?.textContent ?? '';
    const boss = document.querySelector('.boss-bar-wrap')?.textContent ?? '';
    const hintEl = document.getElementById('hud-interact-hint');
    const hint =
      hintEl && hintEl.style.display !== 'none' ? (hintEl.textContent ?? '').trim() : '';
    const ending = document.querySelector('#btn-ending-title') !== null;
    const finalChoice = document.querySelector('[data-final-choice]') !== null;
    const eventChoice = document.querySelector('[data-event-choice]:not([disabled])') !== null;
    const eventDone = document.querySelector('#btn-event-done') !== null;
    const dlgNext = document.querySelector('#btn-dlg-next') !== null;
    const modalClose = document.querySelector('#btn-modal-close') !== null;
    const hpMatch = card.match(/HP\s*(\d+)\/(\d+)/);
    const bahtMatch = card.match(/(\d+)฿/);
    return {
      hp: hpMatch ? Number(hpMatch[1]) : 100,
      maxHp: hpMatch ? Number(hpMatch[2]) : 100,
      baht: bahtMatch ? Number(bahtMatch[1]) : 0,
      hasStatPts: Boolean(document.querySelector('#btn-hud-inv')?.textContent?.includes('(+')),
      goal,
      boss,
      hint,
      ending,
      finalChoice,
      eventChoice,
      eventDone,
      dlgNext,
      modalClose
    };
  });
}

async function playFullGameWithoutDebug(baseUrl, outDir) {
  const browser = await chromium.launch({ executablePath: CHROME_PATH, headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });

  const errors = [];
  const failedRequests = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  });
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('response', (res) => {
    if (res.status() >= 400) failedRequests.push(`${res.status()} ${res.url()}`);
  });

  // Strict non-debug URL! Verify window.__TLC_DEBUG__ is undefined!
  await page.goto(baseUrl, { waitUntil: 'networkidle', timeout: 45000 });
  const hasDebugHook = await page.evaluate(() => Boolean(window.__TLC_DEBUG__));
  if (hasDebugHook) {
    throw new Error('Debug hook should NOT be active without ?debug=1!');
  }

  await page.waitForSelector('#btn-new-game', { timeout: 20000 });
  await page.click('#btn-new-game');
  await page.waitForSelector('#hero-name-input');
  await page.fill('#hero-name-input', 'สมชาย');
  await page.click('#btn-confirm-start');
  await page.waitForSelector('#btn-hud-inv');

  // Measure live FPS over 1 second of gameplay
  const measuredFps = await page.evaluate(
    () =>
      new Promise((resolve) => {
        let frames = 0;
        const start = performance.now();
        function step() {
          frames++;
          if (performance.now() - start >= 1000) {
            resolve(Math.round((frames * 1000) / (performance.now() - start)));
          } else {
            requestAnimationFrame(step);
          }
        }
        requestAnimationFrame(step);
      })
  );

  let reachedEnding = false;
  let currentStageGuess = 1;
  const stagesVisited = new Set([1]);
  const shoppedStages = new Set();
  const bossesSeen = new Set();
  let step = 0;

  while (step < 3200 && !reachedEnding) {
    step++;
    const hud = await readHudSummary(page);

    if (hud.goal.includes('บางแค') || hud.goal.includes('Bang Khae')) currentStageGuess = 1;
    else if (hud.goal.includes('ท่าพระ') || hud.goal.includes('Tha Phra')) currentStageGuess = 2;
    else if (hud.goal.includes('ลุงเทอร์โบ') || hud.goal.includes('Uncle Turbo')) currentStageGuess = 3;
    else if (hud.goal.includes('เยาวราช') || hud.goal.includes('Yaowarat')) currentStageGuess = 4;
    else if (hud.goal.includes('สีลม') || hud.goal.includes('Silom')) currentStageGuess = 5;
    else if (hud.goal.includes('คลองเตย') || hud.goal.includes('Khlong Toei')) currentStageGuess = 6;
    else if (hud.goal.includes('สุขุมวิท') || hud.goal.includes('Sukhumvit')) currentStageGuess = 7;
    if (!stagesVisited.has(currentStageGuess)) {
      console.log(`[Playthrough] Reached Stage ${currentStageGuess} at step ${step} (HP ${hud.hp}/${hud.maxHp}, ${hud.baht}฿)`);
    }
    stagesVisited.add(currentStageGuess);

    if (hud.boss) {
      const bossLabel = hud.boss.split(/\d/)[0].trim();
      if (!bossesSeen.has(bossLabel)) {
        console.log(`[Playthrough] Engaged Boss: ${ hud.boss } at step ${step}`);
      }
      bossesSeen.add(bossLabel);
    }

    if (hud.ending) {
      reachedEnding = true;
      break;
    }

    if (hud.finalChoice) {
      await page.keyboard.up('ArrowRight');
      await page.keyboard.up('ArrowLeft');
      await page.screenshot({ path: path.join(outDir, 'qa-final-choice.png') });
      await page.click('[data-final-choice="resign"]');
      await page.waitForTimeout(350);
      await page.screenshot({ path: path.join(outDir, 'qa-ending-proud.png') });
      const after = await readHudSummary(page);
      if (after.ending) {
        reachedEnding = true;
        break;
      }
    }

    if (hud.eventChoice) {
      await page.keyboard.up('ArrowRight');
      await page.keyboard.up('ArrowLeft');
      const btn = await page.$('[data-event-choice]:not([disabled])');
      if (btn) await btn.click();
      await page.waitForTimeout(70);
      continue;
    }
    if (hud.eventDone) {
      await page.click('#btn-event-done');
      await page.waitForTimeout(70);
      continue;
    }

    if (hud.dlgNext) {
      await page.keyboard.up('ArrowRight');
      const shopBtn = await page.$('#btn-dlg-shop');
      if (shopBtn) {
        shoppedStages.add(currentStageGuess);
        await shopBtn.click();
        await page.waitForTimeout(80);
        for (const wid of ['giant_stapler', 'chair_leg', 'umbrella']) {
          const wBtn = await page.$(`[data-buy-item="${wid}"]:not([disabled])`);
          if (wBtn) await wBtn.click();
        }
        for (let b = 0; b < 4; b++) {
          const fBtn =
            (await page.$('[data-buy-item="boat_noodles"]:not([disabled])')) ||
            (await page.$('[data-buy-item="moo_ping"]:not([disabled])')) ||
            (await page.$('[data-buy-item="herbal_inhaler"]:not([disabled])'));
          if (fBtn) await fBtn.click();
        }
        const closeBtn = await page.$('#btn-modal-close');
        if (closeBtn) await closeBtn.click();
        continue;
      }
      await page.click('#btn-dlg-next');
      await page.waitForTimeout(60);
      continue;
    }
    if (hud.modalClose) {
      await page.click('#btn-modal-close');
      continue;
    }

    // Spend stat points & heal via Inventory (I) when HP < 60% or unspent points exist
    if (hud.hp < hud.maxHp * 0.6 || hud.hasStatPts) {
      await page.keyboard.up('ArrowRight');
      await page.keyboard.up('ArrowLeft');
      await page.keyboard.press('KeyI');
      await page.waitForTimeout(80);
      for (let a = 0; a < 6; a++) {
        const strBtn = await page.$('[data-alloc-attr="strength"]:not([disabled])');
        if (strBtn) await strBtn.click();
        const husBtn = await page.$('[data-alloc-attr="hustle"]:not([disabled])');
        if (husBtn) await husBtn.click();
      }
      for (let h = 0; h < 2; h++) {
        const curHud = await readHudSummary(page);
        if (curHud.hp >= curHud.maxHp * 0.85) break;
        const healBtn =
          (await page.$('[data-use-item="boat_noodles"]')) ||
          (await page.$('[data-use-item="moo_ping"]')) ||
          (await page.$('[data-use-item="herbal_inhaler"]')) ||
          (await page.$('[data-use-item="thai_tea"]'));
        if (healBtn) await healBtn.click();
        else break;
      }
      const closeInv = await page.$('#btn-modal-close');
      if (closeInv) await closeInv.click();
    }

    // Check if standing right at Stage Exit or an unvisited Shopkeeper!
    if (hud.hint.includes('เขตถัดไป') || hud.hint.includes('Next District')) {
      await page.keyboard.up('ArrowRight');
      await page.keyboard.press('ArrowUp');
      await page.waitForTimeout(160);
      continue;
    }
    const isShopNpcHint =
      !shoppedStages.has(currentStageGuess) &&
      hud.baht >= 55 &&
      (hud.hint.includes('ป้าน้อย') ||
        hud.hint.includes('เจ๊หมวย') ||
        hud.hint.includes('เฮียชัย') ||
        hud.hint.includes('ป้าแจ๋ว') ||
        hud.hint.includes('ลุงชู') ||
        hud.hint.includes('เจ๊แหม่ม'));
    if (isShopNpcHint) {
      await page.keyboard.up('ArrowRight');
      await page.keyboard.press('ArrowUp');
      await page.waitForTimeout(140);
      continue;
    }

    if (hud.boss) {
      // Symmetric 18-step arena sweep left & right at floor level; drop through any thin platform!
      const goLeft = Math.floor(step / 18) % 2 === 1;
      if (goLeft) {
        await page.keyboard.up('ArrowRight');
        await page.keyboard.down('ArrowLeft');
      } else {
        await page.keyboard.up('ArrowLeft');
        await page.keyboard.down('ArrowRight');
      }
      if (step % 10 === 0) {
        await page.keyboard.down('ArrowDown');
        await page.keyboard.press('KeyX');
        await page.keyboard.up('ArrowDown');
      }
      await page.keyboard.press('KeyZ');
      await page.keyboard.press('KeyA');
      if (step % 2 === 0) await page.keyboard.press('KeyS');
      await page.keyboard.press('KeyD');
      await page.waitForTimeout(80);
    } else {
      await page.keyboard.up('ArrowLeft');
      await page.keyboard.down('ArrowRight');
      if (currentStageGuess === 6 || step % 4 === 0) {
        await page.keyboard.down('KeyX');
        await page.waitForTimeout(110);
        await page.keyboard.up('KeyX');
      }
      await page.keyboard.press('KeyZ');
      if (step % 3 === 0) await page.keyboard.press('KeyA');
      if (step % 2 === 0) await page.keyboard.press('KeyD');
      await page.waitForTimeout(80);
    }
  }

  await page.keyboard.up('ArrowRight');
  await page.keyboard.up('ArrowLeft');
  await browser.close();

  return {
    reachedEnding,
    measuredFps,
    stagesVisited: Array.from(stagesVisited).sort(),
    bossesSeen: Array.from(bossesSeen),
    stepsTaken: step,
    errors,
    failedRequests
  };
}

async function testTouchAndGamepadAndEndings(baseUrl, outDir) {
  const browser = await chromium.launch({ executablePath: CHROME_PATH, headless: true });

  // Mobile Touch Viewport Check (iPhone landscape 844x390, coarse pointer)
  const mobileCtx = await browser.newContext({
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true
  });
  const mPage = await mobileCtx.newPage();
  await mPage.goto(baseUrl, { waitUntil: 'networkidle', timeout: 45000 });
  await mPage.waitForSelector('#btn-new-game');
  await mPage.tap('#btn-new-game');
  await mPage.waitForSelector('#btn-confirm-start');
  await mPage.tap('#btn-confirm-start');
  await mPage.waitForSelector('[data-touch="right"]');
  await mPage.waitForTimeout(300);
  await mPage.screenshot({ path: path.join(outDir, 'qa-mobile-touch.png') });
  await mobileCtx.close();

  // Gamepad Mock Check + English Localization Screenshot
  const gpPage = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await gpPage.addInitScript(() => {
    navigator.getGamepads = () => [
      {
        id: 'Standard Mock Gamepad',
        index: 0,
        connected: true,
        mapping: 'standard',
        axes: [0.9, 0, 0, 0],
        buttons: Array.from({ length: 16 }, () => ({ pressed: false, touched: false, value: 0 })),
        timestamp: performance.now(),
        vibrationActuator: null
      }
    ];
  });
  await gpPage.goto(baseUrl, { waitUntil: 'networkidle', timeout: 45000 });
  await gpPage.waitForSelector('#btn-lang-toggle');
  await gpPage.click('#btn-lang-toggle'); // Switch to English!
  await gpPage.click('#btn-new-game');
  await gpPage.waitForSelector('#btn-confirm-start');
  await gpPage.click('#btn-confirm-start');
  await gpPage.waitForTimeout(700);
  await gpPage.screenshot({ path: path.join(outDir, 'qa-english-gamepad.png') });

  await browser.close();
}

async function main() {
  const outDir = path.resolve('.playwright-screenshots');
  fs.mkdirSync(outDir, { recursive: true });
  const target = process.argv[2];

  if (target) {
    const res = await playFullGameWithoutDebug(target, outDir);
    await testTouchAndGamepadAndEndings(target, outDir);
    console.log(JSON.stringify(res, null, 2));
    if (!res.reachedEnding || res.errors.length > 0 || res.failedRequests.length > 0) {
      process.exitCode = 1;
    }
  } else {
    const proc = await startLocalPreview(4185);
    try {
      const res = await playFullGameWithoutDebug('http://localhost:4185/the-last-commute/', outDir);
      await testTouchAndGamepadAndEndings('http://localhost:4185/the-last-commute/', outDir);
      console.log(JSON.stringify(res, null, 2));
      if (!res.reachedEnding || res.errors.length > 0 || res.failedRequests.length > 0) {
        process.exitCode = 1;
      }
    } finally {
      proc.kill();
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
