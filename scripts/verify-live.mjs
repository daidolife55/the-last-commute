import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

async function main() {
  const url = process.argv[2] || 'https://daidolife55.github.io/the-last-commute/';
  const label = process.argv[3] || 'live-m1';
  const outDir = path.resolve('.playwright-screenshots');
  fs.mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true
  });

  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 }
  });

  const errors = [];
  const failedRequests = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      errors.push(`console.error: ${msg.text()}`);
    }
  });
  page.on('pageerror', (err) => {
    errors.push(`pageerror: ${err.message}`);
  });
  page.on('response', (res) => {
    if (res.status() >= 400) {
      failedRequests.push(`${res.status()} ${res.url()}`);
    }
  });

  page.on('requestfailed', (req) => {
    failedRequests.push(`FAILED ${req.url()} (${req.failure()?.errorText ?? 'unknown'})`);
  });

  await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForSelector('#btn-lang-toggle', { timeout: 20000 });
  await page.waitForTimeout(600);

  // Screenshot 1: initial Thai view
  const shot1 = path.join(outDir, `${label}-th.png`);
  await page.screenshot({ path: shot1 });

  // Simulate moving right & jumping onto awnings
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(600);
  await page.keyboard.down('KeyX');
  await page.waitForTimeout(260);
  await page.keyboard.up('KeyX');
  await page.waitForTimeout(650);
  await page.keyboard.up('ArrowRight');

  const shot2 = path.join(outDir, `${label}-play.png`);
  await page.screenshot({ path: shot2 });

  // Toggle language to English if toggle exists
  const langBtn = await page.$('#btn-lang-toggle');
  if (langBtn) {
    await langBtn.click();
    await page.waitForTimeout(300);
  }
  const shot3 = path.join(outDir, `${label}-en.png`);
  await page.screenshot({ path: shot3 });

  await browser.close();

  console.log(JSON.stringify({ url, errors, failedRequests, shots: [shot1, shot2, shot3] }, null, 2));
  if (errors.length > 0 || failedRequests.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
