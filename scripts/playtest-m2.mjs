import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright-core';

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

async function startLocalPreview(port = 4179) {
  const proc = spawn(
    process.execPath,
    ['./node_modules/vite/bin/vite.js', 'preview', '--port', String(port), '--strictPort'],
    { stdio: 'pipe' }
  );
  await new Promise((resolve) => setTimeout(resolve, 1400));
  return proc;
}

async function runPlaytest(baseUrl, label) {
  const outDir = path.resolve('.playwright-screenshots');
  fs.mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true
  });

  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();

  const errors = [];
  const failedRequests = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  });
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('response', (res) => {
    if (res.status() >= 400) failedRequests.push(`${res.status()} ${res.url()}`);
  });

  await page.goto(baseUrl, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForSelector('#btn-new-game', { timeout: 20000 });
  await page.waitForTimeout(500);

  // 1. Title screen screenshot
  const sTitle = path.join(outDir, `${label}-01-title.png`);
  await page.screenshot({ path: sTitle });

  // 2. Click New Game -> Rename -> Start
  await page.click('#btn-new-game');
  await page.waitForSelector('#hero-name-input');
  const sRename = path.join(outDir, `${label}-02-rename.png`);
  await page.screenshot({ path: sRename });

  await page.click('#btn-confirm-start');
  await page.waitForSelector('#btn-hud-inv');
  await page.waitForTimeout(500);

  // 3. Walk right to Mum (x=190) and press Up to talk
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(820);
  await page.keyboard.up('ArrowRight');
  await page.waitForTimeout(150);

  const sStage1 = path.join(outDir, `${label}-03-stage1.png`);
  await page.screenshot({ path: sStage1 });

  await page.keyboard.press('ArrowUp');
  await page.waitForTimeout(300);
  const sDialogue = path.join(outDir, `${label}-04-dialogue.png`);
  await page.screenshot({ path: sDialogue });

  // Advance dialogue pages & accept Mum's lottery quest
  if (await page.$('#btn-dlg-next')) await page.click('#btn-dlg-next');
  await page.waitForTimeout(200);
  if (await page.$('#btn-dlg-next')) await page.click('#btn-dlg-next');
  await page.waitForTimeout(250);

  // 4. Open Quest Log (Q) to verify Thai typography & quest goal
  await page.keyboard.press('KeyQ');
  await page.waitForTimeout(250);
  const sQuestLog = path.join(outDir, `${label}-05-questlog.png`);
  await page.screenshot({ path: sQuestLog });
  await page.keyboard.press('KeyQ');
  await page.waitForTimeout(200);

  // 5. Walk into Bang Khae soi, jump over tutorial crate, reach Soi Dog, and attack!
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(450);
  await page.keyboard.down('KeyX');
  await page.waitForTimeout(220);
  await page.keyboard.up('KeyX');
  await page.waitForTimeout(2600);
  await page.keyboard.up('ArrowRight');
  await page.keyboard.press('KeyZ');
  await page.waitForTimeout(120);
  const sCombat = path.join(outDir, `${label}-06-combat.png`);
  await page.screenshot({ path: sCombat });

  // 6. Trigger a safe Bangkok random event via QA hook and screenshot
  await page.evaluate(() => {
    window.__TLC_DEBUG__?.triggerEvent();
  });
  await page.waitForTimeout(300);
  const sEvent = path.join(outDir, `${label}-07-event.png`);
  await page.screenshot({ path: sEvent });
  const firstChoice = await page.$('[data-event-choice]:not([disabled])');
  if (firstChoice) {
    await firstChoice.click();
    await page.waitForTimeout(200);
    if (await page.$('#btn-event-done')) await page.click('#btn-event-done');
  }

  // 7. Close page, open a fresh page in same browser storage context, verify Continue button works!
  await page.close();
  const page2 = await context.newPage();
  await page2.goto(baseUrl, { waitUntil: 'networkidle', timeout: 45000 });
  await page2.waitForSelector('#btn-continue-game', { timeout: 15000 });
  const sContinue = path.join(outDir, `${label}-08-continue.png`);
  await page2.screenshot({ path: sContinue });
  await page2.click('#btn-continue-game');
  await page2.waitForSelector('#btn-hud-inv');
  await page2.waitForTimeout(300);

  await browser.close();

  console.log(
    JSON.stringify(
      {
        baseUrl,
        errors,
        failedRequests,
        shots: [sTitle, sRename, sStage1, sDialogue, sQuestLog, sCombat, sEvent, sContinue]
      },
      null,
      2
    )
  );
  if (errors.length > 0 || failedRequests.length > 0) {
    process.exitCode = 1;
  }
}

async function main() {
  const target = process.argv[2];
  const label = process.argv[3] || 'm2-local';
  if (target) {
    await runPlaytest(target, label);
  } else {
    const proc = await startLocalPreview(4179);
    try {
      await runPlaytest('http://localhost:4179/the-last-commute/', label);
    } finally {
      proc.kill();
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
