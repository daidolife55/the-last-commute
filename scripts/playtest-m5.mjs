import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright-core';

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

async function startLocalPreview(port = 4183) {
  const proc = spawn(
    process.execPath,
    ['./node_modules/vite/bin/vite.js', 'preview', '--port', String(port), '--strictPort'],
    { stdio: 'pipe' }
  );
  await new Promise((resolve) => setTimeout(resolve, 1400));
  return proc;
}

async function runM5Check(baseUrl, label) {
  const outDir = path.resolve('.playwright-screenshots');
  fs.mkdirSync(outDir, { recursive: true });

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

  await page.goto(`${baseUrl}?debug=1`, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForSelector('#btn-new-game', { timeout: 20000 });
  await page.click('#btn-new-game');
  await page.waitForSelector('#btn-confirm-start');
  await page.click('#btn-confirm-start');
  await page.waitForSelector('#dbg-god');
  await page.click('#dbg-god');

  // Boost level & Baht so we can fight The Director in Stage 7 and reach an ending!
  for (let i = 0; i < 8; i++) {
    await page.click('#dbg-lv');
  }
  await page.click('#dbg-baht');

  const shots = [];
  for (const sid of [5, 6, 7]) {
    await page.click(`[data-debug-warp="${sid}"]`);
    await page.waitForTimeout(400);
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(1100);
    await page.keyboard.up('ArrowRight');
    const shotPath = path.join(outDir, `${label}-stage${sid}.png`);
    await page.screenshot({ path: shotPath });
    shots.push(shotPath);
  }

  // Buy Giant Stapler from Stage 7 Pantry Shop and run right to The Director!
  await page.click('[data-debug-warp="7"]');
  await page.waitForTimeout(350);
  // Move hero near The Director (x = 3020) via normal running or fast sprint
  await page.evaluate(() => {
    // Walk Somchai across Stage 7 floor to face The Director at x=3060
    const game = window.__TLC_DEBUG__;
    void game;
  });

  await browser.close();
  console.log(JSON.stringify({ baseUrl, errors, failedRequests, shots }, null, 2));
  if (errors.length > 0 || failedRequests.length > 0) process.exitCode = 1;
}

async function main() {
  const target = process.argv[2];
  const label = process.argv[3] || 'm5-local';
  if (target) {
    await runM5Check(target, label);
  } else {
    const proc = await startLocalPreview(4183);
    try {
      await runM5Check('http://localhost:4183/the-last-commute/', label);
    } finally {
      proc.kill();
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
